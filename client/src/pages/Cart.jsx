import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { removeFromCart, decreaseCart, addToCart, getTotals, clearCart } from '../redux/slices/cartSlice';
import { createOrder } from '../redux/slices/orderSlice';
import { Trash2, Minus, Plus, CreditCard, Banknote, SmartphoneNfc } from 'lucide-react';

const Cart = () => {
  const { cartItems, cartTotalAmount } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [tableNumber, setTableNumber] = useState('');

  useEffect(() => {
    dispatch(getTotals());
  }, [cartItems, dispatch]);

  const handleCheckout = () => {
    if (!user) {
      navigate('/login?redirect=cart');
      return;
    }

    const orderData = {
      items: cartItems.map(item => ({
        menuItem: item._id,
        quantity: item.cartQuantity,
        price: item.price
      })),
      paymentMethod,
      tableNumber: tableNumber ? Number(tableNumber) : undefined
    };

    dispatch(createOrder(orderData)).then((res) => {
      if(!res.error) {
        dispatch(clearCart());
        navigate('/orders');
      }
    });
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Shopping <span className="text-accent">Cart</span></h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 pebble-card">
          <p className="text-xl mb-4">Your cart is currently empty</p>
          <Link to="/menu" className="btn-primary inline-flex">Browse Menu</Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div key={item._id} className="pebble-card flex items-center gap-4 py-4">
                <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded-xl" />
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{item.name}</h3>
                  <p className="text-gray-500 text-sm">{item.cuisine}</p>
                </div>
                <div className="flex items-center gap-3 bg-soft-gray bg-opacity-30 rounded-full px-3 py-1">
                  <button onClick={() => dispatch(decreaseCart(item))} className="p-1 hover:text-accent"><Minus size={16} /></button>
                  <span className="w-4 text-center font-medium">{item.cartQuantity}</span>
                  <button onClick={() => dispatch(addToCart(item))} className="p-1 hover:text-secondary"><Plus size={16} /></button>
                </div>
                <div className="font-bold w-20 text-right">₹{item.price * item.cartQuantity}</div>
                <button onClick={() => dispatch(removeFromCart(item))} className="text-red-400 hover:text-red-600 p-2">
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </div>

          <div className="pebble-card h-fit flex flex-col gap-6">
            <h2 className="text-xl font-bold border-b pb-4">Order Summary</h2>
            
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-bold">₹{cartTotalAmount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Taxes (5%)</span>
              <span className="font-bold">₹{Math.round(cartTotalAmount * 0.05)}</span>
            </div>
            
            <div className="border-t pt-4 flex justify-between text-xl">
              <span className="font-bold">Total</span>
              <span className="font-bold text-secondary">₹{Math.round(cartTotalAmount * 1.05)}</span>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-gray-500 uppercase tracking-wider">Payment Method</h3>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={()=>setPaymentMethod('UPI')} className={`flex flex-col items-center gap-1 p-2 rounded-xl border ${paymentMethod === 'UPI' ? 'border-secondary bg-secondary/10 text-secondary' : 'border-gray-200'}`}>
                  <SmartphoneNfc size={20}/> <span className="text-xs">UPI</span>
                </button>
                <button onClick={()=>setPaymentMethod('Card')} className={`flex flex-col items-center gap-1 p-2 rounded-xl border ${paymentMethod === 'Card' ? 'border-secondary bg-secondary/10 text-secondary' : 'border-gray-200'}`}>
                  <CreditCard size={20}/> <span className="text-xs">Card</span>
                </button>
                <button onClick={()=>setPaymentMethod('Cash')} className={`flex flex-col items-center gap-1 p-2 rounded-xl border ${paymentMethod === 'Cash' ? 'border-secondary bg-secondary/10 text-secondary' : 'border-gray-200'}`}>
                  <Banknote size={20}/> <span className="text-xs">Cash</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Table Number (if dine-in)</label>
              <input 
                type="number" 
                value={tableNumber} 
                onChange={e => setTableNumber(e.target.value)} 
                className="pebble-input w-full"
                placeholder="e.g. 5"
              />
            </div>

            <button onClick={handleCheckout} className="btn-secondary w-full py-4 text-lg">
              Place Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
