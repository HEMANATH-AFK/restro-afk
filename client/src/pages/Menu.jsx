import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMenu } from '../redux/slices/menuSlice';
import { addToCart } from '../redux/slices/cartSlice';
import { motion } from 'framer-motion';
import { Search, Plus, Clock, Flame, Star, Edit3, CheckCircle } from 'lucide-react';
import axios from 'axios';

const defaultImage = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600";
const getImg = (url) => { if (!url) return defaultImage; return url.startsWith('http') ? url : `http://localhost:5000${url}`; };

const Menu = () => {
  const dispatch = useDispatch();
  const { items, isLoading } = useSelector((state) => state.menu);
  const { user } = useSelector((state) => state.auth);
  const isStaffControls = user?.role === 'staff';
  
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeCuisine, setActiveCuisine] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = ['All', 'Starters', 'Main Course', 'Desserts', 'Beverages'];
  const cuisines = ['All', 'Indian', 'Chinese', 'Continental'];

  useEffect(() => {
    dispatch(fetchMenu());
  }, [dispatch]);

  const handleAddToCart = (item) => {
    dispatch(addToCart(item));
  };

  const updatePrepTime = async (id, time) => {
    try {
      if(!time || isNaN(time)) return;
      await axios.put(`http://localhost:5000/api/menu/${id}`, { preparationTime: Number(time) }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      dispatch(fetchMenu());
    } catch(err) {}
  };

  const toggleStatus = async (item) => {
    try {
      await axios.put(`http://localhost:5000/api/menu/${item._id}`, { isAvailable: !item.isAvailable }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      dispatch(fetchMenu());
    } catch(err) {}
  };

  const filteredItems = items.filter(item => {
    const matchCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchCuisine = activeCuisine === 'All' || item.cuisine === activeCuisine;
    const matchSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchCuisine && matchSearch;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <h1 className="text-4xl font-bold">Our <span className="text-accent">Menu</span></h1>
        
        {/* Search */}
        <div className="relative w-full md:w-auto">
          <input 
            type="text" 
            placeholder="Search tasty food..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pebble-input w-full md:w-80 pl-12"
          />
          <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex gap-2 overflow-x-auto pb-2 flex-1 scrollbar-hide">
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2 rounded-full whitespace-nowrap transition-colors ${activeCategory === cat ? 'bg-primary text-white' : 'bg-soft-gray bg-opacity-50 hover:bg-opacity-100'}`}
            >
              {cat}
            </button>
          ))}
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-2">
          {cuisines.map(cui => (
            <button 
              key={cui}
              onClick={() => setActiveCuisine(cui)}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors text-sm ${activeCuisine === cui ? 'bg-secondary text-white' : 'bg-white border border-soft-gray hover:border-secondary'}`}
            >
              {cui}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      {isLoading ? (
        <div className="text-center py-20">Loading menu...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.length > 0 ? filteredItems.map((item, index) => (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              key={item._id} 
              className="pebble-card flex flex-col gap-4 relative group"
            >
              {!item.isAvailable && (
                <div className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded z-10">Out of Stock</div>
              )}
              <div className="overflow-hidden rounded-xl h-48 bg-gray-100 flex items-center justify-center">
                <img src={getImg(item.image)} onError={e => e.target.src=defaultImage} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              </div>
              
              <div className="flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg leading-tight w-2/3">{item.name}
                    {item.orderedCount > 10 && <span className="inline-flex items-center gap-1 text-[10px] bg-orange-100 text-orange-600 px-1.5 py-0.5 rounded ml-2 align-top"><Flame size={12}/> Popular</span>}
                  </h3>
                  <span className="font-bold text-secondary text-lg">₹{item.price}</span>
                </div>
                <div className="flex flex-wrap gap-2 mb-2 text-xs">
                  <span className="bg-gray-100 px-2 py-1 rounded">{item.cuisine}</span>
                  <span className="bg-gray-100 px-2 py-1 rounded">{item.category}</span>
                  <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded flex items-center gap-1"><Clock size={12}/> {item.preparationTime || 15} min</span>
                  <span className="bg-yellow-50 text-yellow-600 px-2 py-1 rounded flex items-center gap-1"><Star size={12} fill="currentColor" /> {item.rating || 4.5}</span>
                </div>
                <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">{item.description}</p>
                
                {isStaffControls ? (
                  <div className="flex gap-2">
                    <button onClick={() => toggleStatus(item)} className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1 text-sm font-bold transition-all ${item.isAvailable ? 'bg-orange-100 text-orange-700 hover:bg-orange-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}>
                      <CheckCircle size={16}/> {item.isAvailable ? 'Mark Out of Stock' : 'Mark Available'}
                    </button>
                    <button onClick={() => {
                      const t = window.prompt("Enter new prep time in mins:", item.preparationTime);
                      updatePrepTime(item._id, t);
                    }} className="flex-1 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-sm font-bold flex items-center justify-center gap-1">
                      <Edit3 size={16}/> Edit Time
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => handleAddToCart(item)}
                    disabled={!item.isAvailable}
                    className={`w-full py-2 rounded-full flex items-center justify-center gap-2 transition-colors ${item.isAvailable ? 'bg-primary text-white hover:bg-opacity-90 active:scale-95' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                  >
                    <Plus size={18} /> Add to Cart
                  </button>
                )}
              </div>
            </motion.div>
          )) : (
             <div className="col-span-full text-center py-20 text-gray-500">No dishes found matching your criteria.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default Menu;
