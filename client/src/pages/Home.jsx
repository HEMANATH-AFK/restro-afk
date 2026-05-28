import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPopular } from '../redux/slices/menuSlice';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Home = () => {
  const dispatch = useDispatch();
  const { popularItems } = useSelector((state) => state.menu);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchPopular());
  }, [dispatch]);

  return (
    <div className="flex flex-col gap-16">
      {/* Hero Section */}
      <section className="flex flex-col md:flex-row items-center justify-between gap-10 mt-8">
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex-1 space-y-6"
        >
          {user && (
            <div className="inline-block bg-accent/10 text-accent font-medium px-4 py-2 rounded-full mb-4">
              👋 Welcome back, {user.name}
            </div>
          )}
          {!user && (
            <div className="inline-block bg-primary/10 text-primary font-medium px-4 py-2 rounded-full mb-4">
              👋 Welcome, Guest
            </div>
          )}
          <h1 className="text-5xl md:text-6xl font-bold leading-tight">
            Savor the <span className="text-accent">Authentic</span> Taste of Culture
          </h1>
          <p className="text-lg text-gray-600 max-w-md">
            Experience the finest Indian, Chinese, and Continental cuisines crafted with passion and fresh ingredients at AFK Restro.
          </p>
          <div className="flex gap-4">
            <Link to="/menu" className="btn-primary">Explore Menu</Link>
            <Link to="/reservations" className="btn-secondary">Book a Table</Link>
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex-1 relative"
        >
          <img 
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=800" 
            alt="Delicious food spread" 
            className="rounded-pebble-lg shadow-2xl object-cover h-[400px] w-full"
          />
        </motion.div>
      </section>

      {/* Popular Items (AI Recommendation mock) */}
      <section className="space-y-8 mb-16">
        <div className="text-center">
          <h2 className="text-3xl font-bold">Popular Choices</h2>
          <p className="text-gray-500 mt-2">Loved by our customers</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularItems.map((item, index) => (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              key={item._id || index} 
              className="pebble-card flex flex-col gap-4 hover:-translate-y-2"
            >
              <img src={item.image} alt={item.name} className="h-48 w-full object-cover rounded-xl" />
              <div>
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-lg">{item.name}</h3>
                  <span className="font-bold text-secondary">₹{item.price}</span>
                </div>
                <p className="text-sm text-gray-500 line-clamp-2 mt-1">{item.description}</p>
              </div>
              <Link to="/menu" className="mt-auto text-primary font-medium hover:text-accent text-center bg-soft-gray bg-opacity-30 rounded-full py-2">
                Order Now
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
