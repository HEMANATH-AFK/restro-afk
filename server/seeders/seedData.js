const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const MenuItem = require('../models/MenuItem');
const connectDB = require('../config/db');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') }); // Make sure path is correct

const users = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password123',
    role: 'admin'
  },
  {
    name: 'Customer User',
    email: 'user@example.com',
    password: 'password123',
    role: 'customer'
  },
  {
    name: 'Kitchen Staff',
    email: 'kitchen@example.com',
    password: 'password123',
    role: 'staff'
  }
];

const menuItems = [
  // Indian Starters
  { name: 'Paneer Tikka', category: 'Starters', cuisine: 'Indian', price: 250, description: 'Grilled cottage cheese cubes marinated in spices.', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883bf6d6?w=800&q=80', rating: 4.6, isAvailable: true, orderedCount: 85, preparationTime: 15 },
  { name: 'Samosa Chaat', category: 'Starters', cuisine: 'Indian', price: 120, description: 'Crushed samosas topped with yogurt and chutneys.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80', rating: 4.8, isAvailable: true, orderedCount: 150, preparationTime: 10 },
  { name: 'Chicken Tikka', category: 'Starters', cuisine: 'Indian', price: 300, description: 'Smoky, charred boneless chicken chunks.', image: 'https://images.unsplash.com/photo-1599487405620-6eb5268c15dc?w=800&q=80', rating: 4.9, isAvailable: true, orderedCount: 220, preparationTime: 20 },
  
  // Indian Main Course
  { name: 'Butter Chicken', category: 'Main Course', cuisine: 'Indian', price: 350, description: 'Creamy tomato gravy with tender chicken pieces.', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b6ae398?w=800&q=80', rating: 4.9, isAvailable: true, orderedCount: 310, preparationTime: 25 },
  { name: 'Palak Paneer', category: 'Main Course', cuisine: 'Indian', price: 280, description: 'Fresh spinach puree with soft paneer cubes.', image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800&q=80', rating: 4.5, isAvailable: true, orderedCount: 75, preparationTime: 20 },
  { name: 'Mutton Biryani', category: 'Main Course', cuisine: 'Indian', price: 450, description: 'Aromatic basmati rice cooked with tender mutton and spices.', image: 'https://images.unsplash.com/photo-1633383718081-22ac93e3db65?w=800&q=80', rating: 4.9, isAvailable: true, orderedCount: 400, preparationTime: 35 },
  { name: 'Dal Makhani', category: 'Main Course', cuisine: 'Indian', price: 220, description: 'Slow-cooked black lentils flavored with butter and cream.', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80', rating: 4.7, isAvailable: true, orderedCount: 120, preparationTime: 20 },

  // Chinese Starters
  { name: 'Spring Rolls', category: 'Starters', cuisine: 'Chinese', price: 150, description: 'Crispy rolls stuffed with seasoned vegetables.', image: 'https://images.unsplash.com/photo-1536511132770-e5058c7e8c46?w=800&q=80', rating: 4.7, isAvailable: true, orderedCount: 150, preparationTime: 12 },
  { name: 'Chilli Chicken', category: 'Starters', cuisine: 'Chinese', price: 280, description: 'Spicy, sweet, and tangy chicken bites.', image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800&q=80', rating: 4.8, isAvailable: true, orderedCount: 200, preparationTime: 18 },
  { name: 'Dim Sums', category: 'Starters', cuisine: 'Chinese', price: 240, description: 'Steamed dumplings filled with vegetables or chicken.', image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=800&q=80', rating: 4.6, isAvailable: true, orderedCount: 110, preparationTime: 15 },

  // Chinese Main Course
  { name: 'Hakka Noodles', category: 'Main Course', cuisine: 'Chinese', price: 200, description: 'Wok-tossed noodles with fresh vegetables and soy sauce.', image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&q=80', rating: 4.5, isAvailable: true, orderedCount: 95, preparationTime: 15 },
  { name: 'Kung Pao Chicken', category: 'Main Course', cuisine: 'Chinese', price: 320, description: 'Stir-fried chicken with peanuts, vegetables, and chili peppers.', image: 'https://images.unsplash.com/photo-1564834724105-918b73d1b9e0?w=800&q=80', rating: 4.7, isAvailable: true, orderedCount: 85, preparationTime: 20 },
  
  // Continental Starters
  { name: 'Caesar Salad', category: 'Starters', cuisine: 'Continental', price: 220, description: 'Classic salad with romaine lettuce, croutons, and parmesan.', image: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=800&q=80', rating: 4.4, isAvailable: true, orderedCount: 60, preparationTime: 10 },
  { name: 'Garlic Bread', category: 'Starters', cuisine: 'Continental', price: 150, description: 'Toasted baguette slices topped with garlic butter and herbs.', image: 'https://images.unsplash.com/photo-1619531040523-b18360f08967?w=800&q=80', rating: 4.8, isAvailable: true, orderedCount: 250, preparationTime: 8 },

  // Continental Main Course
  { name: 'Grilled Salmon', category: 'Main Course', cuisine: 'Continental', price: 550, description: 'Fresh salmon fillet grilled with lemon butter sauce.', image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&q=80', rating: 4.9, isAvailable: true, orderedCount: 45, preparationTime: 25 },
  { name: 'Alfredo Pasta', category: 'Main Course', cuisine: 'Continental', price: 380, description: 'Pasta in a rich and creamy parmesan cheese sauce.', image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=800&q=80', rating: 4.7, isAvailable: true, orderedCount: 140, preparationTime: 20 },
  { name: 'Wood-Fired Margherita Pizza', category: 'Main Course', cuisine: 'Continental', price: 400, description: 'Classic pizza with fresh tomatoes, basil, and mozzarella.', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80', rating: 4.9, isAvailable: true, orderedCount: 300, preparationTime: 20 },

  // Desserts
  { name: 'Chocolate Lava Cake', category: 'Desserts', cuisine: 'Continental', price: 180, description: 'Warm chocolate cake with a gooey center.', image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=800&q=80', rating: 4.8, isAvailable: true, orderedCount: 200, preparationTime: 12 },
  { name: 'Gulab Jamun', category: 'Desserts', cuisine: 'Indian', price: 120, description: 'Sweet dumplings soaked in rose-flavored sugar syrup.', image: 'https://images.unsplash.com/photo-1605197148512-8178e5f8f8b8?w=800&q=80', rating: 4.7, isAvailable: true, orderedCount: 130, preparationTime: 5 },
  { name: 'Tiramisu', category: 'Desserts', cuisine: 'Continental', price: 250, description: 'Coffee-flavored Italian dessert.', image: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=800&q=80', rating: 4.9, isAvailable: true, orderedCount: 90, preparationTime: 10 },

  // Beverages
  { name: 'Mojito', category: 'Beverages', cuisine: 'Continental', price: 150, description: 'Refreshing mocktail with lime and mint.', image: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=800&q=80', rating: 4.5, isAvailable: true, orderedCount: 110, preparationTime: 5 },
  { name: 'Mango Lassi', category: 'Beverages', cuisine: 'Indian', price: 100, description: 'Sweet yogurt drink blended with fresh mango pulp.', image: 'https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?w=800&q=80', rating: 4.9, isAvailable: true, orderedCount: 180, preparationTime: 5 },
  { name: 'Cold Coffee', category: 'Beverages', cuisine: 'Continental', price: 140, description: 'Chilled iced coffee with a scoop of vanilla ice cream.', image: 'https://images.unsplash.com/photo-1517701550927-30cfcb64cf45?w=800&q=80', rating: 4.8, isAvailable: true, orderedCount: 160, preparationTime: 8 }
];


const importData = async () => {
  try {
    await connectDB();

    await User.deleteMany();
    await MenuItem.deleteMany();

    // Hash passwords before seeding
    const hashedUsers = await Promise.all(users.map(async (user) => {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(user.password, salt);
      return user;
    }));

    await User.insertMany(hashedUsers);
    await MenuItem.insertMany(menuItems);

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

importData();
