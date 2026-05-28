const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { items, paymentMethod, tableNumber } = req.body;

    if (items && items.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    let totalPrice = 0;
    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (menuItem) {
        totalPrice += menuItem.price * item.quantity;
        // Increment ordered count for AI recommendations
        menuItem.orderedCount += item.quantity;
        await menuItem.save();
      }
    }

    const order = new Order({
      user: req.user._id,
      items,
      totalPrice,
      paymentMethod,
      tableNumber,
      isPaid: paymentMethod !== 'Cash'
    });

    const createdOrder = await order.save();
    
    // Emit socket event for new order
    req.io.emit('newOrder', createdOrder);

    res.status(201).json(createdOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new takeaway order by admin
// @route   POST /api/orders/takeaway
// @access  Private/Admin
exports.createTakeawayOrder = async (req, res) => {
  try {
    const { items, paymentMethod, customerName } = req.body;

    if (items && items.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    let totalPrice = 0;
    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (menuItem) {
        totalPrice += menuItem.price * item.quantity;
        menuItem.orderedCount += item.quantity;
        await menuItem.save();
      }
    }

    const order = new Order({
      customerName: customerName || 'Walk-in Customer',
      orderType: 'takeaway',
      items,
      totalPrice,
      paymentMethod,
      isPaid: paymentMethod !== 'Cash'
    });

    const createdOrder = await order.save();
    
    // Emit socket event for new order
    req.io.emit('newOrder', createdOrder);

    res.status(201).json(createdOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user orders
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).populate('items.menuItem');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders (Admin/Staff)
// @route   GET /api/orders
// @access  Private/Admin/Staff
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate('user', 'id name').populate('items.menuItem');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status (Admin/Staff)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin/Staff
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (order) {
      order.status = status;
      const updatedOrder = await order.save();
      
      // Emit socket event for order status update
      req.io.emit('orderStatusUpdate', updatedOrder);

      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
