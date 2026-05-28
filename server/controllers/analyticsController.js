const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');

// @desc    Get menu analytics
// @route   GET /api/analytics/menu
// @access  Private/Admin
exports.getMenuAnalytics = async (req, res) => {
  try {
    const { timeRange } = req.query; // 'today', '7', '30'
    
    let dateFilter = {};
    if (timeRange === 'today') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      dateFilter = { createdAt: { $gte: today } };
    } else if (timeRange === '7' || timeRange === '30') {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - parseInt(timeRange));
      dateFilter = { createdAt: { $gte: pastDate } };
    }

    const orders = await Order.find({ status: { $ne: 'Cancelled' }, ...dateFilter }).populate('items.menuItem');
    const menuItems = await MenuItem.find({});

    let totalOrders = orders.length;
    let totalRevenue = 0;
    
    // Dish stats
    const dishStats = {};
    const categoryStats = {};

    orders.forEach(order => {
      totalRevenue += order.totalPrice;
      order.items.forEach(item => {
        if (!item.menuItem) return;
        const id = item.menuItem._id.toString();
        const name = item.menuItem.name;
        const category = item.menuItem.category;
        
        // Dish specific
        if (!dishStats[id]) {
          dishStats[id] = { name, count: 0, revenue: 0 };
        }
        dishStats[id].count += item.quantity;
        dishStats[id].revenue += item.price * item.quantity;
        
        // Category specific
        if (!categoryStats[category]) {
          categoryStats[category] = { category, count: 0 };
        }
        categoryStats[category].count += item.quantity;
      });
    });

    const dishArray = Object.values(dishStats);
    
    const topDishes = [...dishArray].sort((a, b) => b.count - a.count).slice(0, 5);
    const leastDishes = [...dishArray].sort((a, b) => a.count - b.count).slice(0, 5);
    const revenuePerDish = [...dishArray].sort((a, b) => b.revenue - a.revenue);

    // Insights
    const bestSellingItem = topDishes.length > 0 ? topDishes[0].name : 'N/A';
    const lowPerformingItem = leastDishes.length > 0 ? leastDishes[0].name : 'N/A';
    const highestRevenueDish = revenuePerDish.length > 0 ? revenuePerDish[0].name : 'N/A';

    const itemWiseSales = dishArray;
    const ordersPerCategory = Object.values(categoryStats);
    
    const avgOrderValue = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : 0;

    res.json({
      totalOrders,
      totalRevenue,
      avgOrderValue,
      insights: {
        bestSellingItem,
        lowPerformingItem,
        highestRevenueDish
      },
      topDishes,
      leastDishes,
      revenuePerDish,
      ordersPerCategory,
      itemWiseSales
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
