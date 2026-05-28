const Reservation = require('../models/Reservation');

// @desc    Create a reservation
// @route   POST /api/reservations
// @access  Private
exports.createReservation = async (req, res) => {
  try {
    const { date, time, guests } = req.body;

    const reservation = await Reservation.create({
      user: req.user._id,
      date,
      time,
      guests
    });

    res.status(201).json(reservation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a reservation by Admin for walk in
// @route   POST /api/reservations/admin
// @access  Private/Admin
exports.createAdminReservation = async (req, res) => {
  try {
    const { customerName, date, time, guests } = req.body;
    
    const reservation = await Reservation.create({
      customerName: customerName || 'Walk-in Guest',
      date,
      time,
      guests,
      status: 'confirmed'
    });

    res.status(201).json(reservation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user reservations
// @route   GET /api/reservations/myreservations
// @access  Private
exports.getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: req.user._id });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all reservations (Admin)
// @route   GET /api/reservations
// @access  Private/Admin
exports.getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({}).populate('user', 'id name email');
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update reservation status (Admin)
// @route   PUT /api/reservations/:id/status
// @access  Private/Admin
exports.updateReservationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const reservation = await Reservation.findById(req.params.id);

    if (reservation) {
      reservation.status = status;
      const updatedReservation = await reservation.save();
      res.json(updatedReservation);
    } else {
      res.status(404).json({ message: 'Reservation not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
