import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { Activity, Users, ShoppingBag, LayoutDashboard, ListOrdered, Utensils, CalendarCheck, XCircle, Plus, Upload, Trash2, PieChart as PieChartIcon, Download, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { jsPDF } from 'jspdf';
import { motion, AnimatePresence } from 'framer-motion';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];
const defaultImage = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600";
const getImg = (url) => { if (!url) return defaultImage; return url.startsWith('http') ? url : `http://localhost:5000${url}`; };

const AdminDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);

  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [reservations, setReservations] = useState([]);
  
  const [analytics, setAnalytics] = useState(null);
  const [timeRange, setTimeRange] = useState('30');

  // Modals specific state
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [menuFormData, setMenuFormData] = useState({ _id: null, name: '', description: '', price: 0, category: 'Main Course', cuisine: 'Indian', image: '', preparationTime: 15 });
  
  const [showTakeawayModal, setShowTakeawayModal] = useState(false);
  const [takeawayCart, setTakeawayCart] = useState([]);
  const [takeawayName, setTakeawayName] = useState('Walk-in Customer');
  const [takeawayPayment, setTakeawayPayment] = useState('Cash');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  const [showResModal, setShowResModal] = useState(false);
  const [resFormData, setResFormData] = useState({ customerName: '', date: '', time: '', guests: 2 });
  const [isSubmittingRes, setIsSubmittingRes] = useState(false);

  const [selectedMenuIds, setSelectedMenuIds] = useState([]);

  const config = { headers: { Authorization: `Bearer ${user?.token}` } };

  // Fetchers
  const fetchOrders = async () => {
    try { const { data } = await axios.get('http://localhost:5000/api/orders', config); setOrders(data.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt))); } catch (error) {}
  };
  const fetchMenu = async () => {
    try { const { data } = await axios.get('http://localhost:5000/api/menu'); setMenuItems(data); } catch (error) {}
  };
  const fetchReservations = async () => {
    try { const { data } = await axios.get('http://localhost:5000/api/reservations', config); setReservations(data.sort((a,b) => new Date(b.date) - new Date(a.date))); } catch (error) {}
  };
  const fetchAnalytics = async () => {
    try { const { data } = await axios.get(`http://localhost:5000/api/analytics/menu?timeRange=${timeRange}`, config); setAnalytics(data); } catch (error) {}
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      if(activeTab === 'overview') await fetchAnalytics();
      if(activeTab === 'orders') await fetchOrders();
      if(activeTab === 'menu') await fetchMenu();
      if(activeTab === 'reservations') await fetchReservations();
      if(activeTab === 'takeaway') await fetchMenu();
      setIsLoading(false);
    };
    if (user?.token) loadData();
  }, [activeTab, user?.token, timeRange]);

  const updateOrderStatus = async (id, status) => {
    try { await axios.put(`http://localhost:5000/api/orders/${id}/status`, { status }, config); fetchOrders(); } catch (error) { alert('Failed to update order'); }
  };
  const updateReservationStatus = async (id, status) => {
    try { await axios.put(`http://localhost:5000/api/reservations/${id}/status`, { status }, config); fetchReservations(); } catch (error) { alert('Failed to update reservation'); }
  };

  // Menu Handling
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('image', file);
    setUploadingImage(true);
    try {
      const { data } = await axios.post('http://localhost:5000/api/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMenuFormData({ ...menuFormData, image: data });
    } catch (error) { alert('Upload failed'); } finally { setUploadingImage(false); }
  };

  const openMenuModal = (item = null) => {
    if (item) setMenuFormData(item);
    else setMenuFormData({ _id: null, name: '', description: '', price: 0, category: 'Main Course', cuisine: 'Indian', image: '', preparationTime: 15 });
    setShowMenuModal(true);
  };

  const saveMenuItem = async (e) => {
    e.preventDefault();
    try {
      if (menuFormData._id) { await axios.put(`http://localhost:5000/api/menu/${menuFormData._id}`, menuFormData, config); } 
      else { await axios.post('http://localhost:5000/api/menu', menuFormData, config); }
      setShowMenuModal(false);
      fetchMenu();
    } catch (error) { alert('Failed to save item'); }
  };

  const toggleMenuAvailability = async (item) => {
    try { await axios.put(`http://localhost:5000/api/menu/${item._id}`, { isAvailable: !item.isAvailable }, config); fetchMenu(); } catch (error) { alert('Failed to toggle'); }
  };
  
  const deleteMenuItem = async (id) => {
    if(!window.confirm('Are you sure?')) return;
    try { await axios.delete(`http://localhost:5000/api/menu/${id}`, config); fetchMenu(); } catch (error) { alert('Failed to delete item'); }
  };

  // Bulk Actions
  const handleBulkUpdate = async (updateData) => {
    if (selectedMenuIds.length === 0) return alert('Select items first');
    try { await axios.put('http://localhost:5000/api/menu/bulk/update', { ids: selectedMenuIds, updateData }, config); setSelectedMenuIds([]); fetchMenu(); } catch (error) { alert('Failed to bulk update'); }
  };
  const handleBulkDelete = async () => {
    if (selectedMenuIds.length === 0) return alert('Select items first');
    if(!window.confirm(`Delete ${selectedMenuIds.length} items?`)) return;
    try { await axios.post('http://localhost:5000/api/menu/bulk/delete', { ids: selectedMenuIds }, config); setSelectedMenuIds([]); fetchMenu(); } catch (error) { alert('Failed to bulk delete'); }
  };
  const toggleSelection = (id) => setSelectedMenuIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  // Takeaway Logics
  const handleCreateTakeaway = async (e) => {
    e.preventDefault();
    if (takeawayCart.length === 0) return alert('Add items to order');
    setIsSubmittingOrder(true);
    try {
      const items = takeawayCart.map(i => ({ menuItem: i._id, quantity: i.qty, price: i.price }));
      await axios.post('http://localhost:5000/api/orders/takeaway', { items, paymentMethod: takeawayPayment, customerName: takeawayName }, config);
      setTakeawayCart([]);
      setActiveTab('orders');
    } catch (error) { alert('Failed to place order'); } finally { setIsSubmittingOrder(false); }
  };

  // Reservation Logics
  const handleCreateReservation = async (e) => {
    e.preventDefault();
    setIsSubmittingRes(true);
    try {
      await axios.post('http://localhost:5000/api/reservations/admin', resFormData, config);
      setShowResModal(false);
      fetchReservations();
    } catch (error) { alert('Failed to create reservation'); } finally { setIsSubmittingRes(false); }
  };

  // Invoice Logic
  const generateInvoice = (order) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text("AFK Restro - Invoice", 20, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Order ID: #${order._id.substring(8, 14)}`, 20, 32);
    doc.text(`Date: ${new Date(order.createdAt).toLocaleString()}`, 20, 40);
    doc.text(`Customer: ${order.customerName || order.user?.name || 'Walk-in Customer'}`, 20, 48);
    doc.text(`Payment Method: ${order.paymentMethod}`, 20, 56);
    doc.text(`Status: ${order.status}`, 20, 64);
    
    doc.setLineWidth(0.5);
    doc.setDrawColor(200, 200, 200);
    doc.line(20, 72, 190, 72);
    
    let yPos = 82;
    doc.setFontSize(13);
    doc.setTextColor(40, 40, 40);
    doc.text("Item Name", 20, yPos);
    doc.text("Qty", 130, yPos);
    doc.text("Price", 160, yPos);
    
    doc.line(20, 86, 190, 86);
    yPos += 10;
    
    doc.setFontSize(11);
    doc.setTextColor(80, 80, 80);
    order.items.forEach(item => {
      doc.text(item.menuItem?.name || 'Unknown Item', 20, yPos);
      doc.text(item.quantity.toString(), 130, yPos);
      doc.text(`INR ${item.price}`, 160, yPos);
      yPos += 10;
    });
    
    doc.line(20, yPos, 190, yPos);
    yPos += 15;
    
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text(`Total Amount: INR ${order.totalPrice}`, 130, yPos);
    
    doc.save(`Invoice_${order._id.substring(8, 14)}.pdf`);
  };

  const tabVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
    exit: { opacity: 0, y: -15, transition: { duration: 0.2, ease: "easeIn" } }
  };

  return (
    <div className="flex flex-col md:flex-row gap-8 bg-gray-50/50 min-h-screen">
      {/* Sidebar Navigation */}
      <div className="w-full md:w-64 space-y-4 shrink-0">
        <h2 className="text-xl font-bold mb-6 pl-2 hidden md:block text-gray-500 uppercase tracking-widest text-xs">Admin Panel</h2>
        {['overview', 'orders', 'menu', 'reservations', 'takeaway'].map(tab => (
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} key={tab} onClick={() => setActiveTab(tab)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all capitalize ${activeTab === tab ? 'bg-primary text-white shadow-lg' : 'hover:bg-gray-100 bg-white text-gray-700 shadow-sm border border-transparent hover:border-gray-200'}`}>
            {tab === 'overview' && <PieChartIcon size={20} />}
            {tab === 'orders' && <ListOrdered size={20} />}
            {tab === 'menu' && <Utensils size={20} />}
            {tab === 'reservations' && <CalendarCheck size={20} />}
            {tab === 'takeaway' && <ShoppingBag size={20} />}
            <span className="font-medium">{tab === 'overview' ? 'Analytics' : tab === 'takeaway' ? 'Pos / Takeaway' : tab}</span>
          </motion.button>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 w-full overflow-hidden">
        {isLoading ? (
          <div className="w-full h-[60vh] flex flex-col items-center justify-center text-gray-400 gap-3">
             <Loader2 className="animate-spin text-primary" size={48} />
             <p className="font-medium animate-pulse">Loading {activeTab} data...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} variants={tabVariants} initial="hidden" animate="visible" exit="exit" className="w-full">
              
              {/* OVERVIEW / ANALYTICS TAB */}
              {activeTab === 'overview' && analytics && (
                <div className="space-y-8">
                  <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">Advanced <span className="text-primary">Analytics</span></h1>
                    <select value={timeRange} onChange={(e)=>setTimeRange(e.target.value)} className="pebble-input bg-white shadow-sm border-gray-200">
                      <option value="today">Today</option>
                      <option value="7">Last 7 Days</option>
                      <option value="30">Last 30 Days</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <motion.div whileHover={{ y: -5 }} className="pebble-card bg-gradient-to-br from-blue-500 to-blue-700 text-white border-0 shadow-xl shadow-blue-500/20">
                      <p className="text-blue-100 font-medium">Total Orders</p><h3 className="text-3xl font-bold">{analytics.totalOrders}</h3>
                    </motion.div>
                    <motion.div whileHover={{ y: -5 }} className="pebble-card bg-gradient-to-br from-green-500 to-green-700 text-white border-0 shadow-xl shadow-green-500/20">
                      <p className="text-green-100 font-medium">Total Revenue</p><h3 className="text-3xl font-bold">₹{analytics.totalRevenue}</h3>
                    </motion.div>
                    <motion.div whileHover={{ y: -5 }} className="pebble-card bg-gradient-to-br from-purple-500 to-purple-700 text-white border-0 shadow-xl shadow-purple-500/20">
                      <p className="text-purple-100 font-medium">Avg Order Value</p><h3 className="text-3xl font-bold">₹{analytics.avgOrderValue}</h3>
                    </motion.div>
                    <motion.div whileHover={{ y: -5 }} className="pebble-card bg-gradient-to-br from-orange-500 to-orange-700 text-white border-0 shadow-xl shadow-orange-500/20">
                      <p className="text-orange-100 font-medium">Best Selling</p><h3 className="text-xl font-bold mt-1 max-w-full truncate">{analytics.insights.bestSellingItem}</h3>
                    </motion.div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     <div className="pebble-card border-l-4 border-l-green-500 bg-white">
                        <h4 className="text-gray-500 font-bold mb-1">Highest Revenue Dish</h4>
                        <p className="text-xl font-bold text-gray-800">{analytics.insights.highestRevenueDish}</p>
                     </div>
                     <div className="pebble-card border-l-4 border-l-blue-500 bg-white">
                        <h4 className="text-gray-500 font-bold mb-1">Best Selling Item</h4>
                        <p className="text-xl font-bold text-gray-800">{analytics.insights.bestSellingItem}</p>
                     </div>
                     <div className="pebble-card border-l-4 border-l-red-500 bg-white">
                        <h4 className="text-gray-500 font-bold mb-1">Low Performing Item</h4>
                        <p className="text-xl font-bold text-gray-800">{analytics.insights.lowPerformingItem}</p>
                     </div>
                  </div>

                  {/* Delaying Chart Rendering slightly helps with RespoonsiveContainer width calculation bugs */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="pebble-card bg-white min-h-[350px] w-full flex flex-col">
                      <h3 className="text-xl font-bold mb-6 text-gray-700">Top 5 Most Ordered Dishes</h3>
                      <div className="flex-1 w-full h-full min-h-[250px]">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.topDishes}>
                              <XAxis dataKey="name" tick={{fontSize: 10}} interval={0} />
                              <YAxis />
                              <Tooltip cursor={{fill: '#f3f4f6'}} />
                              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                         </ResponsiveContainer>
                      </div>
                    </div>
                    
                    <div className="pebble-card bg-white min-h-[350px] w-full flex flex-col">
                      <h3 className="text-xl font-bold mb-6 text-gray-700">Revenue per Dish</h3>
                      <div className="flex-1 w-full h-full min-h-[250px]">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.revenuePerDish.slice(0,5)}>
                              <XAxis dataKey="name" tick={{fontSize: 10}} interval={0} />
                              <YAxis />
                              <Tooltip cursor={{fill: '#f3f4f6'}} />
                              <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                            </BarChart>
                         </ResponsiveContainer>
                      </div>
                    </div>
                    
                    <div className="pebble-card bg-white min-h-[350px] w-full flex flex-col">
                      <h3 className="text-xl font-bold mb-6 text-gray-700">Orders per Category</h3>
                      <div className="flex-1 w-full h-full min-h-[250px]">
                         <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie data={analytics.ordersPerCategory} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={80} label>
                                {analytics.ordersPerCategory.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                              </Pie>
                              <Tooltip/>
                              <Legend />
                            </PieChart>
                         </ResponsiveContainer>
                      </div>
                    </div>
                    
                    <div className="pebble-card bg-white min-h-[350px] w-full flex flex-col">
                      <h3 className="text-xl font-bold mb-6 text-gray-700">Least Ordered Dishes</h3>
                      <div className="flex-1 w-full h-full min-h-[250px]">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.leastDishes}>
                              <XAxis dataKey="name" tick={{fontSize: 10}} interval={0} />
                              <YAxis />
                              <Tooltip cursor={{fill: '#f3f4f6'}} />
                              <Bar dataKey="count" fill="#ef4444" radius={[4, 4, 0, 0]} />
                            </BarChart>
                         </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ORDERS TAB */}
              {activeTab === 'orders' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                     <h1 className="text-3xl font-bold">Order <span className="text-primary">Management</span></h1>
                     <motion.button whileHover={{scale: 1.05}} whileTap={{scale: 0.95}} onClick={() => setActiveTab('takeaway')} className="btn-primary flex items-center gap-2"><Plus size={18}/> Create Takeaway</motion.button>
                  </div>
                  <div className="pebble-card bg-white overflow-x-auto shadow-sm">
                    {orders.length === 0 ? <p className="text-center py-10 text-gray-500">No orders found.</p> : (
                    <table className="w-full text-left border-collapse whitespace-nowrap">
                      <thead><tr className="border-b-2 border-gray-100"><th className="pb-3 text-gray-500 font-semibold px-4">Order ID</th><th className="pb-3 text-gray-500 font-semibold px-4">Type</th><th className="pb-3 text-gray-500 font-semibold px-4">Customer</th><th className="pb-3 text-gray-500 font-semibold px-4">Status</th><th className="pb-3 text-gray-500 font-semibold px-4 text-right">Actions</th></tr></thead>
                      <tbody>
                        {orders.map(order => 
                          <tr key={order._id} className="border-b border-gray-50 hover:bg-gray-50/80 transition-colors">
                            <td className="py-4 px-4 font-medium text-gray-700">#{order._id.substring(8, 14)}</td>
                            <td className="py-4 px-4">
                              <span className={`px-2 py-1 rounded text-xs font-bold ${order.orderType === 'takeaway' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>{order.orderType || 'delivery'}</span>
                            </td>
                            <td className="py-4 px-4 text-sm font-medium">{order.customerName || order.user?.name || '-'}</td>
                            <td className="py-4 px-4 text-sm">
                               <span className={`px-2 py-1 rounded-full text-xs font-bold border ${order.status === 'Delivered' ? 'bg-green-50 text-green-600 border-green-200' : order.status === 'Cancelled' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-yellow-50 text-yellow-600 border-yellow-200'}`}>{order.status}</span>
                            </td>
                            <td className="py-4 px-4 text-right flex items-center justify-end gap-3">
                              <button onClick={() => generateInvoice(order)} className="text-gray-500 hover:text-primary flex items-center gap-1 text-xs font-bold px-2 py-1 bg-gray-100 rounded-md transition-colors" title="Download Invoice"><Download size={14} /> PDF</button>
                              {order.status !== 'Delivered' && order.status !== 'Cancelled' && <button onClick={() => updateOrderStatus(order._id, 'Cancelled')} className="text-red-500 hover:text-red-700 text-sm font-semibold transition-colors">Cancel</button>} 
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                    )}
                  </div>
                </div>
              )}

              {/* TAKEAWAY POS SYSTEM */}
              {activeTab === 'takeaway' && (
                <div className="space-y-6">
                   <h1 className="text-3xl font-bold">Takeaway <span className="text-primary">POS</span></h1>
                   <div className="flex flex-col lg:flex-row gap-6">
                      <div className="flex-1 overflow-y-auto max-h-[75vh] pebble-card bg-white shadow-sm p-4">
                        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                           {menuItems.filter(i=>i.isAvailable).map(item => (
                             <motion.div whileHover={{y:-3, shadow:"md"}} whileTap={{scale:0.97}} key={item._id} onClick={() => setTakeawayCart(prev => {
                                const ex = prev.find(i => i._id === item._id);
                                if(ex) return prev.map(i => i._id === item._id ? {...i, qty: i.qty+1} : i);
                                return [...prev, {...item, qty: 1}];
                             })} className="border border-gray-100 bg-gray-50/50 rounded-xl p-2 cursor-pointer hover:border-primary transition-all shadow-sm flex flex-col group">
                                <div className="overflow-hidden rounded-lg mb-2 h-28 bg-gray-200 w-full">
                                  <img src={getImg(item.image)} onError={e=>e.target.src=defaultImage} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                                </div>
                                <p className="font-semibold text-sm leading-tight text-gray-800 flex-1">{item.name}</p>
                                <p className="text-secondary font-bold text-sm mt-1">₹{item.price}</p>
                             </motion.div>
                           ))}
                        </div>
                      </div>

                      <div className="w-full lg:w-[350px] pebble-card bg-white shadow-sm flex flex-col h-fit sticky top-4">
                         <h3 className="font-bold text-xl mb-4 text-gray-800 flex items-center justify-between border-b pb-3">Current Order <span className="bg-primary/10 text-primary text-sm px-2 py-1 rounded-md">{takeawayCart.length} items</span></h3>
                         <div className="flex-1 overflow-y-auto mb-4 space-y-3 min-h-[250px] max-h-[40vh] pr-2 custom-scrollbar">
                            {takeawayCart.length === 0 && <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-70 mt-10"><ShoppingBag size={48} className="mb-2"/><p>Cart is empty</p></div>}
                            <AnimatePresence>
                              {takeawayCart.map(item => (
                                <motion.div layout initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} exit={{opacity:0, scale:0.9}} key={item._id} className="flex justify-between items-center bg-gray-50 border border-gray-100 p-3 rounded-xl shadow-sm">
                                   <div className="flex-1 min-w-0 pr-3">
                                      <p className="text-sm font-bold truncate text-gray-800">{item.name}</p>
                                      <div className="flex items-center gap-3 mt-2 bg-white w-fit px-2 py-1 rounded-md border border-gray-200">
                                        <button onClick={() => setTakeawayCart(prev => prev.map(i => i._id === item._id ? {...i, qty: Math.max(1, i.qty-1)} : i))} className="text-gray-500 hover:text-primary font-bold">-</button>
                                        <span className="text-xs font-bold w-4 text-center">{item.qty}</span>
                                        <button onClick={() => setTakeawayCart(prev => prev.map(i => i._id === item._id ? {...i, qty: i.qty+1} : i))} className="text-gray-500 hover:text-primary font-bold">+</button>
                                      </div>
                                   </div>
                                   <div className="flex flex-col items-end gap-2">
                                     <button onClick={() => setTakeawayCart(prev => prev.filter(i => i._id !== item._id))} className="text-gray-300 hover:text-red-500 transition-colors"><XCircle size={18}/></button>
                                     <p className="font-bold text-sm text-secondary">₹{item.price * item.qty}</p>
                                   </div>
                                </motion.div>
                              ))}
                            </AnimatePresence>
                         </div>
                         <div className="border-t pt-5 space-y-4">
                            <div className="flex justify-between text-xl font-bold items-center text-gray-800"><span>Total:</span> <span className="text-secondary text-2xl">₹{takeawayCart.reduce((a,b)=>a+(b.price*b.qty), 0)}</span></div>
                            <input type="text" placeholder="Customer Name (Walk-in)" value={takeawayName} onChange={e=>setTakeawayName(e.target.value)} className="pebble-input bg-gray-50 w-full py-2.5 text-sm" />
                            <select value={takeawayPayment} onChange={e=>setTakeawayPayment(e.target.value)} className="pebble-input w-full py-2.5 text-sm bg-gray-50 text-gray-700">
                              <option value="Cash">💵 Cash</option><option value="Card">💳 Card</option><option value="UPI">📱 UPI</option>
                            </select>
                            <motion.button whileHover={{scale: 1.02}} whileTap={{scale: 0.98}} onClick={handleCreateTakeaway} disabled={takeawayCart.length===0 || isSubmittingOrder} className="btn-primary w-full py-3 m-0 shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">
                              {isSubmittingOrder ? <><Loader2 className="animate-spin" size={18}/> Processing...</> : 'Complete Order'}
                            </motion.button>
                         </div>
                      </div>
                   </div>
                </div>
              )}

              {/* MENU TAB */}
              {activeTab === 'menu' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                     <h1 className="text-3xl font-bold">Food <span className="text-primary">Management</span></h1>
                     <motion.button whileHover={{scale: 1.05}} whileTap={{scale: 0.95}} onClick={() => openMenuModal()} className="btn-primary flex items-center gap-2 shadow-md"><Plus size={18}/> Add Food</motion.button>
                  </div>
                  
                  {selectedMenuIds.length > 0 && (
                    <motion.div initial={{opacity:0, y:-10}} animate={{opacity:1, y:0}} className="bg-primary/5 border border-primary/20 p-3 rounded-xl flex items-center gap-4 flex-wrap shadow-sm">
                      <span className="font-bold text-primary px-2">{selectedMenuIds.length} items selected</span>
                      <button onClick={() => handleBulkUpdate({ isAvailable: true })} className="btn-secondary text-xs px-3 py-1.5 rounded-lg shadow-sm">Mark Available</button>
                      <button onClick={() => handleBulkUpdate({ isAvailable: false })} className="bg-gray-600 text-white hover:bg-gray-700 transition font-semibold text-xs px-3 py-1.5 rounded-lg shadow-sm">Mark Out of Stock</button>
                      <button onClick={handleBulkDelete} className="bg-red-500 text-white rounded-lg font-semibold text-xs px-3 py-1.5 flex items-center gap-1 hover:bg-red-600 shadow-sm"><Trash2 size={14}/> Delete Selected</button>
                    </motion.div>
                  )}

                  <div className="pebble-card bg-white overflow-x-auto shadow-sm">
                    {menuItems.length === 0 ? <p className="text-center py-10 text-gray-500">No menu items found.</p> : (
                    <table className="w-full text-left border-collapse whitespace-nowrap">
                      <thead>
                        <tr className="border-b-2 border-gray-100">
                          <th className="pb-3 w-10 px-4">
                             <input type="checkbox" onChange={(e) => setSelectedMenuIds(e.target.checked ? menuItems.map(i=>i._id) : [])} checked={selectedMenuIds.length === menuItems.length && menuItems.length > 0} className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer accent-primary" />
                          </th>
                          <th className="pb-3 text-gray-500 font-semibold px-2">Image</th>
                          <th className="pb-3 text-gray-500 font-semibold px-4">Name</th>
                          <th className="pb-3 text-gray-500 font-semibold px-4">Category</th>
                          <th className="pb-3 text-gray-500 font-semibold px-4">Price</th>
                          <th className="pb-3 text-gray-500 font-semibold px-4">Status</th>
                          <th className="pb-3 text-gray-500 font-semibold px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {menuItems.map(item => (
                          <tr key={item._id} className={`border-b border-gray-50 hover:bg-gray-50/80 transition-colors ${!item.isAvailable ? 'opacity-50 bg-gray-50' : ''}`}>
                            <td className="py-2 px-4">
                               <input type="checkbox" checked={selectedMenuIds.includes(item._id)} onChange={() => toggleSelection(item._id)} className="w-4 h-4 rounded cursor-pointer accent-primary" />
                            </td>
                            <td className="py-2 px-2"><img src={getImg(item.image)} onError={e => e.target.src=defaultImage} alt={item.name} className="w-12 h-12 object-cover rounded-lg shadow-sm border border-gray-100" /></td>
                            <td className="py-2 px-4 font-bold text-gray-800">{item.name}</td>
                            <td className="py-2 px-4 text-sm text-gray-600">{item.category} <span className="text-[10px] bg-gray-100 border px-1.5 py-0.5 rounded ml-1 font-semibold">{item.cuisine}</span></td>
                            <td className="py-2 px-4 font-bold text-secondary">₹{item.price}</td>
                            <td className="py-2 px-4">
                              <button onClick={() => toggleMenuAvailability(item)} className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all border ${item.isAvailable ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'}`}>
                                {item.isAvailable ? 'In Stock' : 'Out of Stock'}
                              </button>
                            </td>
                            <td className="py-2 px-4 text-right">
                              <button onClick={() => openMenuModal(item)} className="text-blue-500 hover:text-blue-700 mr-4 font-semibold text-sm transition-colors">Edit</button>
                              <button onClick={() => deleteMenuItem(item._id)} className="text-red-500 hover:text-red-700 font-semibold text-sm transition-colors">Delete</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    )}
                  </div>
                </div>
              )}

              {/* RESERVATIONS TAB */}
              {activeTab === 'reservations' && (
                 <div className="space-y-6">
                    <div className="flex justify-between items-center">
                       <h1 className="text-3xl font-bold">Manage <span className="text-primary">Reservations</span></h1>
                       <motion.button whileHover={{scale: 1.05}} whileTap={{scale: 0.95}} onClick={() => setShowResModal(true)} className="btn-primary flex items-center gap-2"><Plus size={18}/> Create Reservation</motion.button>
                    </div>
                    <div className="pebble-card bg-white overflow-x-auto shadow-sm">
                      {reservations.length === 0 ? <p className="text-center py-10 text-gray-500">No reservations found.</p> : (
                      <table className="w-full text-left border-collapse whitespace-nowrap">
                        <thead><tr className="border-b-2 border-gray-100"><th className="pb-3 text-gray-500 font-semibold px-4">Date & Time</th><th className="pb-3 text-gray-500 font-semibold px-4">Customer</th><th className="pb-3 text-gray-500 font-semibold px-4">Guests</th><th className="pb-3 text-gray-500 font-semibold px-4">Status</th><th className="pb-3 text-gray-500 font-semibold px-4 text-right">Actions</th></tr></thead>
                        <tbody>
                          {reservations.map(res => 
                            <tr key={res._id} className="border-b border-gray-50 hover:bg-gray-50/80 transition-colors">
                              <td className="py-4 px-4 font-medium text-gray-700">{new Date(res.date).toLocaleDateString()} at {res.time}</td>
                              <td className="py-4 px-4 text-sm font-bold">{res.customerName || res.user?.name || '-'}</td>
                              <td className="py-4 px-4 text-sm font-medium">{res.guests} people</td>
                              <td className="py-4 px-4">
                                <span className={`px-2 py-1 rounded-full text-xs font-bold border ${res.status==='confirmed' ? 'bg-green-50 text-green-600 border-green-200' : res.status==='cancelled' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-yellow-50 text-yellow-600 border-yellow-200'}`}>{res.status}</span>
                              </td>
                              <td className="py-4 px-4 text-right">
                                {res.status === 'pending' && <button onClick={() => updateReservationStatus(res._id, 'confirmed')} className="text-green-600 hover:text-green-800 font-semibold text-sm mr-3">Confirm</button>}
                                {res.status !== 'cancelled' && <button onClick={() => updateReservationStatus(res._id, 'cancelled')} className="text-red-500 hover:text-red-700 font-semibold text-sm">Cancel</button>}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                      )}
                    </div>
                 </div>
              )}

            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Menu Modal Form */}
      <AnimatePresence>
        {showMenuModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
             <motion.div initial={{opacity:0, scale:0.95, y:20}} animate={{opacity:1, scale:1, y:0}} exit={{opacity:0, scale:0.95, y:20}} className="bg-white rounded-2xl w-full max-w-2xl my-auto pebble-card shadow-2xl relative">
                <button type="button" onClick={() => setShowMenuModal(false)} className="absolute top-5 right-5 text-gray-400 hover:text-gray-800 transition bg-gray-100 rounded-full p-1"><XCircle size={24}/></button>
                <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-4">{menuFormData._id ? 'Edit Food Item' : 'Add New Food Item'}</h2>
                
                <form onSubmit={saveMenuItem} className="space-y-5">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                         <label className="block text-sm font-bold text-gray-700 mb-1.5">Food Name *</label>
                         <input type="text" value={menuFormData.name} onChange={e => setMenuFormData({...menuFormData, name: e.target.value})} className="pebble-input bg-gray-50 border-gray-200 w-full" required />
                      </div>
                      <div>
                         <label className="block text-sm font-bold text-gray-700 mb-1.5">Price (₹) *</label>
                         <input type="number" value={menuFormData.price} onChange={e => setMenuFormData({...menuFormData, price: e.target.value})} className="pebble-input bg-gray-50 border-gray-200 w-full" required />
                      </div>
                   </div>
                   
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div>
                         <label className="block text-sm font-bold text-gray-700 mb-1.5">Category</label>
                         <select value={menuFormData.category} onChange={e => setMenuFormData({...menuFormData, category: e.target.value})} className="pebble-input bg-gray-50 border-gray-200 w-full text-gray-700">
                            {['Starters', 'Main Course', 'Desserts', 'Beverages'].map(c => <option key={c} value={c}>{c}</option>)}
                         </select>
                      </div>
                      <div>
                         <label className="block text-sm font-bold text-gray-700 mb-1.5">Cuisine</label>
                         <select value={menuFormData.cuisine} onChange={e => setMenuFormData({...menuFormData, cuisine: e.target.value})} className="pebble-input bg-gray-50 border-gray-200 w-full text-gray-700">
                            {['Indian', 'Chinese', 'Continental'].map(c => <option key={c} value={c}>{c}</option>)}
                         </select>
                      </div>
                      <div>
                         <label className="block text-sm font-bold text-gray-700 mb-1.5">Prep Time (mins)</label>
                         <input type="number" value={menuFormData.preparationTime} onChange={e => setMenuFormData({...menuFormData, preparationTime: e.target.value})} className="pebble-input bg-gray-50 border-gray-200 w-full" />
                      </div>
                   </div>

                   <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1.5">Description</label>
                      <textarea value={menuFormData.description} onChange={e => setMenuFormData({...menuFormData, description: e.target.value})} className="pebble-input bg-gray-50 border-gray-200 w-full resize-none" rows="3"></textarea>
                   </div>

                   <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Food Image</label>
                      <div className="flex flex-col md:flex-row items-center gap-6">
                         {menuFormData.image && <img src={getImg(menuFormData.image)} onError={e=>e.target.src=defaultImage} alt="Preview" className="w-24 h-24 object-cover rounded-xl shadow-sm border border-gray-200" />}
                         <label className="cursor-pointer border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-6 rounded-xl flex-1 w-full text-center hover:bg-gray-100 hover:border-gray-400 transition flex flex-col items-center gap-2 group">
                            <Upload className="text-gray-400 group-hover:text-primary transition-colors" size={28} />
                            <span className="text-sm font-semibold text-gray-600">{uploadingImage ? 'Uploading...' : 'Click to Upload Image'}</span>
                            <input type="file" className="hidden" onChange={handleImageUpload} accept="image/*" disabled={uploadingImage} />
                         </label>
                      </div>
                   </div>

                   <div className="pt-6 flex justify-end gap-3 border-t mt-6">
                      <button type="button" onClick={() => setShowMenuModal(false)} className="px-6 py-2.5 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition shadow-sm">Cancel</button>
                      <motion.button whileHover={{scale: 1.02}} whileTap={{scale: 0.98}} type="submit" disabled={uploadingImage} className="btn-primary shadow-md flex items-center gap-2 m-0 px-8 disabled:opacity-50">
                        {menuFormData._id ? 'Update Food' : 'Save Food'}
                      </motion.button>
                   </div>
                </form>
             </motion.div>
          </div>
        )}

        {/* Reservation Admin Form Modal */}
        {showResModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
             <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} exit={{opacity:0, scale:0.95}} className="bg-white rounded-2xl w-full max-w-md pebble-card shadow-2xl relative">
                <button type="button" onClick={() => setShowResModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition"><XCircle size={24}/></button>
                <h2 className="text-2xl font-bold mb-6 text-gray-800">New Reservation</h2>
                <form onSubmit={handleCreateReservation} className="space-y-4">
                   <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1.5">Customer Name</label>
                      <input type="text" value={resFormData.customerName} onChange={e=>setResFormData({...resFormData, customerName: e.target.value})} className="pebble-input w-full bg-gray-50 border-gray-200" required placeholder="John Doe" />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Date</label>
                        <input type="date" value={resFormData.date} onChange={e=>setResFormData({...resFormData, date: e.target.value})} min={new Date().toISOString().split('T')[0]} className="pebble-input w-full bg-gray-50 border-gray-200" required />
                     </div>
                     <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Time</label>
                        <input type="time" value={resFormData.time} onChange={e=>setResFormData({...resFormData, time: e.target.value})} className="pebble-input w-full bg-gray-50 border-gray-200" required />
                     </div>
                   </div>
                   <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1.5">Number of Guests</label>
                      <input type="number" min="1" max="20" value={resFormData.guests} onChange={e=>setResFormData({...resFormData, guests: e.target.value})} className="pebble-input w-full bg-gray-50 border-gray-200" required />
                   </div>
                   <div className="pt-4 flex justify-end gap-3 mt-6">
                      <button type="button" onClick={() => setShowResModal(false)} className="px-5 py-2.5 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition">Cancel</button>
                      <motion.button whileHover={{scale: 1.02}} whileTap={{scale: 0.98}} type="submit" disabled={isSubmittingRes} className="btn-primary shadow-md flex items-center gap-2 m-0 disabled:opacity-50 px-6">
                        {isSubmittingRes ? <><Loader2 className="animate-spin" size={16}/> Saving...</> : 'Confirm Table'}
                      </motion.button>
                   </div>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
