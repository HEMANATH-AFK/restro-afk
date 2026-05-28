import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, reset } from '../redux/slices/authSlice';
import { ShoppingBag, LogOut, User, Menu as MenuIcon, UtensilsCrossed } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { cartTotalQuantity } = useSelector((state) => state.cart);

  const onLogout = () => {
    dispatch(logout());
    dispatch(reset());
    navigate('/');
  };

  return (
    <nav className="glass-nav sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold flex items-center gap-2 text-primary">
          <UtensilsCrossed className="text-accent h-8 w-8" />
          AFK Restro
        </Link>

        <div className="hidden md:flex items-center gap-8 font-medium">
          <Link to="/" className="hover:text-accent transition-colors">Home</Link>
          <Link to="/menu" className="hover:text-accent transition-colors">Menu</Link>

          {user ? (
            <>
              {user.role === 'customer' && (
                <Link to="/orders" className="hover:text-accent transition-colors">My Orders</Link>
              )}
              {user.role === 'admin' && (
                <Link to="/admin" className="hover:text-accent transition-colors">Admin Panel</Link>
              )}
              {user.role === 'staff' && (
                <div className="flex gap-4">
                  <Link to="/staff/kitchen" className="hover:text-accent transition-colors">Kitchen</Link>
                  <Link to="/staff/delivery" className="hover:text-accent transition-colors">Delivery</Link>
                </div>
              )}
              <button onClick={onLogout} className="flex items-center gap-1 text-red-500 hover:text-red-600 transition-colors">
                <LogOut size={18} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-accent transition-colors">Login</Link>
              <Link to="/register" className="btn-primary text-sm px-4 py-2">Sign Up</Link>
            </>
          )}

          <Link to="/cart" className="relative p-2 bg-soft-gray bg-opacity-50 rounded-full hover:bg-opacity-100 transition-colors">
            <ShoppingBag size={24} className="text-primary" />
            {cartTotalQuantity > 0 && (
              <span className="absolute -top-1 -right-1 bg-accent text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {cartTotalQuantity}
              </span>
            )}
          </Link>
        </div>

        {/* Mobile menu button (Simplified for now) */}
        <div className="md:hidden">
          <MenuIcon size={28} />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
