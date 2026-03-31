const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');

// @GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const [totalPatients, totalDoctors, totalAppointments, totalRevenue, pendingDoctors] = await Promise.all([
      User.countDocuments({ role: 'patient' }),
      Doctor.countDocuments({ isActive: true }),
      Appointment.countDocuments(),
      Appointment.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$fees' } } }]),
      Doctor.countDocuments({ isVerified: false }),
    ]);
    const recentAppointments = await Appointment.find()
      .populate('patient', 'name email')
      .populate('doctor', 'name specialization')
      .sort({ createdAt: -1 }).limit(10);

    res.json({
      stats: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        totalRevenue: totalRevenue[0]?.total || 0,
        pendingDoctors
      },
      recentAppointments
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'patient' }).select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @GET /api/admin/doctors
const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find().select('-password').sort({ createdAt: -1 });
    res.json({ doctors });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @PUT /api/admin/doctors/:id/verify
const verifyDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, { isVerified: true, isActive: true }, { new: true }).select('-password');
    res.json({ doctor, message: 'Doctor verified successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @DELETE /api/admin/doctors/:id
const deleteDoctor = async (req, res) => {
  try {
    await Doctor.findByIdAndDelete(req.params.id);
    res.json({ message: 'Doctor removed successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @GET /api/admin/appointments
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('patient', 'name email')
      .populate('doctor', 'name specialization')
      .sort({ createdAt: -1 });
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getStats, getAllUsers, getAllDoctors, verifyDoctor, deleteDoctor, getAllAppointments };
