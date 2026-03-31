const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// @GET /api/doctors
const getDoctors = async (req, res) => {
  try {
    const { specialization, location, search, page = 1, limit = 12 } = req.query;
    const filter = { isActive: true };
    if (specialization && specialization !== 'All') filter.specialization = specialization;
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { specialization: { $regex: search, $options: 'i' } },
      { hospital: { $regex: search, $options: 'i' } }
    ];
    const total = await Doctor.countDocuments(filter);
    const doctors = await Doctor.find(filter)
      .select('-password')
      .sort({ rating: -1, experience: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ doctors, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @GET /api/doctors/:id
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).select('-password');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json({ doctor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @GET /api/doctors/:id/slots/:date
const getAvailableSlots = async (req, res) => {
  try {
    const { id, date } = req.params;
    const doctor = await Doctor.findById(id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const allSlots = [
      '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
      '12:00 PM', '12:30 PM', '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM',
      '07:00 PM', '07:30 PM'
    ];

    const bookedAppointments = await Appointment.find({
      doctor: id,
      date: new Date(date),
      status: { $ne: 'cancelled' }
    });

    const bookedSlots = bookedAppointments.map(a => a.timeSlot);
    const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot));
    res.json({ slots: availableSlots, bookedSlots });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @PUT /api/doctors/:id
const updateDoctorProfile = async (req, res) => {
  try {
    const { name, phone, bio, location, hospital, fees, timing, availableDays } = req.body;
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { name, phone, bio, location, hospital, fees, timing, availableDays },
      { new: true }
    ).select('-password');
    res.json({ doctor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getDoctors, getDoctorById, getAvailableSlots, updateDoctorProfile };
