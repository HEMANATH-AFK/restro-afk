import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';

const Reservations = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    guests: 2
  });
  const [myReservations, setMyReservations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=reservations');
      return;
    }
    fetchReservations();
  }, [user, navigate]);

  const fetchReservations = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get('http://localhost:5000/api/reservations/myreservations', config);
      setMyReservations(data);
    } catch (error) {
      console.error(error);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post('http://localhost:5000/api/reservations', formData, config);
      alert('Reservation requested successfully! Wait for confirmation.');
      fetchReservations();
      setFormData({ date: '', time: '', guests: 2 });
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating reservation');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Book a <span className="text-accent">Table</span></h1>
        <p className="text-gray-500 max-w-lg mx-auto">Reserve your spot at AFK Restro to enjoy an authentic dining experience. You will receive a confirmation once reviewed.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="pebble-card">
          <h2 className="text-2xl font-bold mb-6">Reservation Details</h2>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block mb-2 text-sm font-medium">Date</label>
              <input 
                type="date" 
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                className="pebble-input w-full"
                required
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div>
              <label className="block mb-2 text-sm font-medium">Time</label>
              <input 
                type="time" 
                value={formData.time}
                onChange={(e) => setFormData({...formData, time: e.target.value})}
                className="pebble-input w-full"
                required
              />
            </div>
            <div>
              <label className="block mb-2 text-sm font-medium">Number of Guests</label>
              <input 
                type="number" 
                value={formData.guests}
                onChange={(e) => setFormData({...formData, guests: e.target.value})}
                className="pebble-input w-full"
                min="1"
                max="20"
                required
              />
            </div>
            <button type="submit" className="btn-secondary w-full py-3" disabled={isLoading}>
              {isLoading ? 'Booking...' : 'Request Reservation'}
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Your Reservations</h2>
          {myReservations.length === 0 ? (
            <div className="pebble-card text-center text-gray-500 py-10">
              No reservations found.
            </div>
          ) : (
            <div className="space-y-4">
              {myReservations.map(res => (
                <div key={res._id} className="pebble-card flex gap-4 items-center">
                  <div className="flex-1">
                    <p className="font-bold">{new Date(res.date).toLocaleDateString()} at {res.time}</p>
                    <p className="text-sm text-gray-500">{res.guests} Guests</p>
                    <span className={`text-xs px-2 py-1 rounded inline-block mt-2 ${
                      res.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                      res.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {res.status.toUpperCase()}
                    </span>
                  </div>
                  {res.status === 'confirmed' && (
                    <div className="text-center">
                      <QRCodeSVG value={`https://AFK-restro.app/reservation/${res._id}`} size={64} />
                      <p className="text-[10px] text-gray-400 mt-1">Show at desk</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reservations;
