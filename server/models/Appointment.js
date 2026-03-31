const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'confirmed'
  },
  symptoms: { type: String, default: '' },
  notes: { type: String, default: '' },
  type: { type: String, enum: ['regular', 'emergency'], default: 'regular' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'paid' },
  paymentId: { type: String, default: '' },
  fees: { type: Number, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
