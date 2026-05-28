import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { io } from 'socket.io-client';
import { updateOrderStatusLocal } from './redux/slices/orderSlice';

// Components
import Navbar from './components/Navbar';

// Pages
import Home from './pages/Home';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import Orders from './pages/Orders';
import Reservations from './pages/Reservations';

// Role-based Layouts
import AdminDashboard from './pages/admin/AdminDashboard';
import KitchenDashboard from './pages/staff/KitchenDashboard';
import DeliveryDashboard from './pages/staff/DeliveryDashboard';

function App() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    // Socket connection for real-time updates
    const socket = io('http://localhost:5000');

    socket.on('orderStatusUpdate', (updatedOrder) => {
      // Update local state if the order belongs to the current user or is viewed by staff
      dispatch(updateOrderStatusLocal(updatedOrder));
    });

    return () => {
      socket.disconnect();
    };
  }, [dispatch]);

  // Protected Route Wrapper
  const ProtectedRoute = ({ children, allowedRoles }) => {
    if (!user) {
      return <Navigate to="/login" />;
    }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return <Navigate to="/" />;
    }
    return children;
  };

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-background text-primary transition-colors duration-300">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Customer Protected */}
            <Route path="/orders" element={
              <ProtectedRoute allowedRoles={['customer']}>
                <Orders />
              </ProtectedRoute>
            } />
            <Route path="/reservations" element={
              <ProtectedRoute allowedRoles={['customer']}>
                <Reservations />
              </ProtectedRoute>
            } />

            {/* Admin Protected */}
            <Route path="/admin/*" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />

            {/* Staff Protected */}
            <Route path="/staff/kitchen" element={
              <ProtectedRoute allowedRoles={['staff']}>
                <KitchenDashboard />
              </ProtectedRoute>
            } />
            <Route path="/staff/delivery" element={
              <ProtectedRoute allowedRoles={['staff']}>
                <DeliveryDashboard />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
