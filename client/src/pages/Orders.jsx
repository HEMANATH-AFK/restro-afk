import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getMyOrders } from '../redux/slices/orderSlice';
import { CheckCircle2, Clock, ChefHat, Bike, Coffee } from 'lucide-react';

const Orders = () => {
  const dispatch = useDispatch();
  const { orders = [], isLoading } = useSelector((state) => state.order || {});

  useEffect(() => {
    dispatch(getMyOrders());
  }, [dispatch]);

  const getStatusIconAndColor = (status) => {
    switch(status) {
      case 'Pending': return { icon: <Clock size={20}/>, color: 'text-yellow-500', bg: 'bg-yellow-100' };
      case 'Confirmed': return { icon: <CheckCircle2 size={20}/>, color: 'text-blue-500', bg: 'bg-blue-100' };
      case 'Preparing': return { icon: <ChefHat size={20}/>, color: 'text-orange-500', bg: 'bg-orange-100' };
      case 'Out for Delivery': return { icon: <Bike size={20}/>, color: 'text-purple-500', bg: 'bg-purple-100' };
      case 'Delivered': return { icon: <Coffee size={20}/>, color: 'text-secondary', bg: 'bg-green-100' };
      case 'Cancelled': return { icon: <Clock size={20}/>, color: 'text-red-500', bg: 'bg-red-100' };
      default: return { icon: <Clock size={20}/>, color: 'text-gray-500', bg: 'bg-gray-100' };
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">My <span className="text-accent">Orders</span></h1>
      
      {isLoading ? (
        <div className="text-center">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-10 pebble-card">No orders found.</div>
      ) : (
        <div className="space-y-6">
          {/* Sorting orders descending by date */}
          {[...orders].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).map(order => {
            const statusConfig = getStatusIconAndColor(order.status);
            return (
              <div key={order._id} className="pebble-card">
                <div className="flex flex-wrap justify-between items-center border-b pb-4 mb-4 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Order #{order._id.substring(order._id.length - 8)}</p>
                    <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${statusConfig.bg} ${statusConfig.color} font-semibold`}>
                    {statusConfig.icon}
                    {order.status}
                  </div>
                </div>
                
                <div className="space-y-3">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-sm">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-gray-400">{item.quantity}x</span>
                        <span>{item.menuItem?.name || 'Unknown Item'}</span>
                      </div>
                      <span className="font-medium">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
                
                <div className="border-t pt-4 mt-4 flex justify-between items-center">
                  <div className="text-sm text-gray-500">
                    Paid via <span className="font-bold text-primary">{order.paymentMethod}</span>
                  </div>
                  <div className="text-xl font-bold text-primary">
                    Total: ₹{order.totalPrice}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Orders;
