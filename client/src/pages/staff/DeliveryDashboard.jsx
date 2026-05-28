import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';

const DeliveryDashboard = () => {
  const [orders, setOrders] = useState([]);
  const { user } = useSelector((state) => state.auth);

  const fetchOrders = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get('http://localhost:5000/api/orders', config);
      // Filter for delivery relevant statuses
      setOrders(data.filter(o => ['Out for Delivery'].includes(o.status)));
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchOrders();

    const socket = io('http://localhost:5000');
    
    socket.on('orderStatusUpdate', (updatedOrder) => {
      fetchOrders(); // Refresh to catch new "Out for Delivery" or remove "Delivered"
    });

    return () => socket.disconnect();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`http://localhost:5000/api/orders/${id}/status`, { status }, config);
    } catch (error) {
      console.error('Error updating status', error);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Delivery <span className="text-secondary">Dashboard</span></h1>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {orders.map(order => (
          <div key={order._id} className="pebble-card border-l-4 border-secondary">
            <div className="flex justify-between items-start mb-4 border-b pb-4">
              <div>
                <h3 className="font-bold">Order #{order._id.substring(order._id.length - 6)}</h3>
                <p className="text-sm text-gray-500 mt-1">Customer: {order.user?.name || 'Guest'}</p>
              </div>
              <span className="font-bold text-lg">₹{order.totalPrice}</span>
            </div>
            
            <div className="mb-6">
               <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Payment</p>
               <div className="bg-gray-50 p-3 rounded-lg flex justify-between items-center">
                 <span>{order.paymentMethod}</span>
                 <span className={`text-sm font-bold ${order.isPaid ? 'text-secondary' : 'text-accent'}`}>
                   {order.isPaid ? 'PAID' : 'TO COLLECT'}
                 </span>
               </div>
            </div>

            <button 
              onClick={() => updateStatus(order._id, 'Delivered')}
              className="btn-secondary w-full"
            >
              Mark as Delivered
            </button>
          </div>
        ))}
        {orders.length === 0 && (
          <div className="col-span-full text-center text-gray-500 py-20">No orders out for delivery.</div>
        )}
      </div>
    </div>
  );
};

export default DeliveryDashboard;
