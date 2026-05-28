const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  category: { 
    type: String, 
    enum: ['Starters', 'Main Course', 'Desserts', 'Beverages'], 
    required: true 
  },
  cuisine: { 
    type: String, 
    enum: ['Indian', 'Chinese', 'Continental'], 
    required: true 
  },
  image: { type: String },
  rating: { type: Number, default: 4.5 },
  isAvailable: { type: Boolean, default: true },
  orderedCount: { type: Number, default: 0 }, // For AI Recommendation logic
  preparationTime: { type: Number, default: 15 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

module.exports = mongoose.model('MenuItem', menuItemSchema);
