import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { ChefHat, Utensils } from 'lucide-react';

const defaultImage = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600";
const getImg = (url) => { if (!url) return defaultImage; return url.startsWith('http') ? url : `http://localhost:5000${url}`; };

const KitchenDashboard = () => {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const { user } = useSelector((state) => state.auth);

  const config = { headers: { Authorization: `Bearer ${user.token}` } };

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/orders', config);
      setOrders(data.filter(o => ['Pending', 'Confirmed', 'Preparing'].includes(o.status)));
    } catch (error) { console.error(error); }
  };

  const fetchMenu = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/menu');
      setMenuItems(data);
    } catch (error) { console.error(error); }
  }

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
      const socket = io('http://localhost:5000');
      
      socket.on('newOrder', (order) => setOrders(prev => [order, ...prev]));
      socket.on('orderStatusUpdate', (updatedOrder) => {
        setOrders(prev => {
          if (!['Pending', 'Confirmed', 'Preparing'].includes(updatedOrder.status)) {
            return prev.filter(o => o._id !== updatedOrder._id);
          }
          return prev.map(o => o._id === updatedOrder._id ? updatedOrder : o);
        });
      });
      return () => socket.disconnect();
    } else {
      fetchMenu();
    }
  }, [activeTab]);

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`http://localhost:5000/api/orders/${id}/status`, { status }, config);
    } catch (error) { console.error('Error updating status', error); }
  };

  const updateMenuItem = async (id, updateData) => {
    try {
      await axios.put(`http://localhost:5000/api/menu/${id}`, updateData, config);
      fetchMenu();
    } catch (error) { alert('Failed to update item'); }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end border-b pb-4">
        <h1 className="text-3xl font-bold flex items-center gap-3">Kitchen <span className="text-accent">Control</span></h1>
        <div className="flex bg-gray-100 rounded-full p-1">
          <button onClick={() => setActiveTab('orders')} className={`px-4 py-2 rounded-full font-semibold flex items-center gap-2 transition-all ${activeTab === 'orders' ? 'bg-white shadow text-primary' : 'text-gray-500 hover:text-gray-700'}`}>
            <ChefHat size={18}/> Live Orders
          </button>
          <button onClick={() => setActiveTab('menu')} className={`px-4 py-2 rounded-full font-semibold flex items-center gap-2 transition-all ${activeTab === 'menu' ? 'bg-white shadow text-primary' : 'text-gray-500 hover:text-gray-700'}`}>
            <Utensils size={18}/> Menu Availability
          </button>
        </div>
      </div>
      
      {activeTab === 'orders' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {orders.map(order => (
            <div key={order._id} className="pebble-card border-l-4 border-accent">
              <div className="flex justify-between items-start mb-4 border-b pb-4">
                <div>
                  <h3 className="font-bold">Order #{order._id.substring(order._id.length - 6)}</h3>
                  <span className="text-sm font-medium px-2 py-1 bg-yellow-100 text-yellow-800 rounded mt-1 inline-block">
                    {order.status}
                  </span>
                </div>
                <span className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleTimeString()}</span>
              </div>
              
              <ul className="space-y-2 mb-6 min-h-[100px]">
                {order.items.map((item, idx) => (
                  <li key={idx} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                    <span className="font-medium text-gray-700">{item.quantity}x</span>
                    <span className="flex-1 ml-3">{item.menuItem?.name || 'Unknown'}</span>
                  </li>
                ))}
              </ul>

              <div className="flex gap-2">
                {order.status === 'Pending' || order.status === 'Confirmed' ? (
                  <button onClick={() => updateStatus(order._id, 'Preparing')} className="btn-accent w-full">Start Preparing</button>
                ) : order.status === 'Preparing' ? (
                  <button onClick={() => updateStatus(order._id, 'Out for Delivery')} className="btn-secondary w-full">Ready for Delivery</button>
                ) : null}
              </div>
            </div>
          ))}
          {orders.length === 0 && <div className="col-span-full text-center text-gray-500 py-20">No active kitchen orders.</div>}
        </div>
      )}

      {activeTab === 'menu' && (
        <div className="pebble-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-gray-100">
                <th className="pb-3 text-gray-500 font-semibold">Dish</th>
                <th className="pb-3 text-gray-500 font-semibold">Stock Status</th>
                <th className="pb-3 text-gray-500 font-semibold">Prep Time (mins)</th>
              </tr>
            </thead>
            <tbody>
              {menuItems.map(item => (
                <tr key={item._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-4 font-bold flex items-center gap-3">
                     <img src={getImg(item.image)} onError={e=>e.target.src=defaultImage} className="w-10 h-10 object-cover rounded-md" alt="dish" />
                     {item.name}
                  </td>
                  <td className="py-4">
                    <button 
                      onClick={() => updateMenuItem(item._id, { isAvailable: !item.isAvailable })}
                      className={`px-3 py-1 rounded text-xs font-bold transition-all ${item.isAvailable ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}
                    >
                      {item.isAvailable ? 'In Stock' : 'Out of Stock'}
                    </button>
                  </td>
                  <td className="py-4">
                    <input 
                      type="number" 
                      defaultValue={item.preparationTime} 
                      className="pebble-input w-24 py-1"
                      onBlur={(e) => updateMenuItem(item._id, { preparationTime: Number(e.target.value) })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default KitchenDashboard;
