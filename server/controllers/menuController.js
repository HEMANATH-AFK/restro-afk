const MenuItem = require('../models/MenuItem');

// @desc    Get all menu items
// @route   GET /api/menu
// @access  Public
exports.getMenu = async (req, res) => {
  try {
    const { category, cuisine, search } = req.query;
    let query = {};

    if (category) query.category = category;
    if (cuisine) query.cuisine = cuisine;
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const menu = await MenuItem.find(query);
    res.json(menu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get popular items (AI Recommendation simple logic)
// @route   GET /api/menu/popular
// @access  Public
exports.getPopularItems = async (req, res) => {
  try {
    const popular = await MenuItem.find().sort({ orderedCount: -1 }).limit(4);
    res.json(popular);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create menu item (Admin)
// @route   POST /api/menu
// @access  Private/Admin
exports.createMenuItem = async (req, res) => {
  try {
    const itemData = { ...req.body, createdBy: req.user._id };
    const item = await MenuItem.create(itemData);
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update menu item
// @route   PUT /api/menu/:id
// @access  Private/Admin/Staff
exports.updateMenuItem = async (req, res) => {
  try {
    let updateData = req.body;
    
    // Staff can only update availability and prep time
    if (req.user.role === 'staff') {
      updateData = {};
      if (req.body.isAvailable !== undefined) updateData.isAvailable = req.body.isAvailable;
      if (req.body.preparationTime !== undefined) updateData.preparationTime = req.body.preparationTime;
    }

    const item = await MenuItem.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete menu item
// @route   DELETE /api/menu/:id
// @access  Private/Admin
exports.deleteMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json({ message: 'Item deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk action: Update menu items
// @route   PUT /api/menu/bulk/update
// @access  Private/Admin
exports.bulkUpdateMenuItems = async (req, res) => {
  try {
    const { ids, updateData } = req.body;
    await MenuItem.updateMany({ _id: { $in: ids } }, { $set: updateData });
    res.json({ message: 'Items updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk action: Delete menu items
// @route   POST /api/menu/bulk/delete
// @access  Private/Admin
exports.bulkDeleteMenuItems = async (req, res) => {
  try {
    const { ids } = req.body;
    await MenuItem.deleteMany({ _id: { $in: ids } });
    res.json({ message: 'Items deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
