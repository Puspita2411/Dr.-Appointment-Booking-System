const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

// @POST /api/appointments
const bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot, symptoms, notes, type } = req.body;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    // Check slot availability
    const existing = await Appointment.findOne({
      doctor: doctorId, date: new Date(date), timeSlot, status: { $ne: 'cancelled' }
    });
    if (existing) return res.status(400).json({ message: 'This time slot is already booked' });

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      date: new Date(date),
      timeSlot,
      symptoms,
      notes,
      type: type || 'regular',
      fees: doctor.fees
    });

    await Doctor.findByIdAndUpdate(doctorId, { $inc: { totalAppointments: 1 } });
    await appointment.populate('doctor', 'name specialization profileImage fees hospital');
    await appointment.populate('patient', 'name email phone');
    res.status(201).json({ appointment, message: 'Appointment booked successfully!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @GET /api/appointments (for patient or doctor)
const getAppointments = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'patient') filter.patient = req.user._id;
    else if (req.user.role === 'doctor') filter.doctor = req.user._id;

    const appointments = await Appointment.find(filter)
      .populate('doctor', 'name specialization profileImage fees hospital')
      .populate('patient', 'name email phone gender')
      .sort({ date: -1 });
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @PUT /api/appointments/:id/cancel
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    if (appointment.patient.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });
    appointment.status = 'cancelled';
    await appointment.save();
    res.json({ message: 'Appointment cancelled', appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @PUT /api/appointments/:id/reschedule
const rescheduleAppointment = async (req, res) => {
  try {
    const { date, timeSlot } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    // Check new slot
    const conflict = await Appointment.findOne({
      doctor: appointment.doctor, date: new Date(date), timeSlot, status: { $ne: 'cancelled' }, _id: { $ne: appointment._id }
    });
    if (conflict) return res.status(400).json({ message: 'New time slot is already booked' });

    appointment.date = new Date(date);
    appointment.timeSlot = timeSlot;
    appointment.status = 'confirmed';
    await appointment.save();
    res.json({ message: 'Appointment rescheduled', appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @PUT /api/appointments/:id/complete (doctor only)
const completeAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id, { status: 'completed' }, { new: true }
    );
    res.json({ appointment, message: 'Appointment marked as completed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { bookAppointment, getAppointments, cancelAppointment, rescheduleAppointment, completeAppointment };
