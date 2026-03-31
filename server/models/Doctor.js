const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  phone: { type: String, default: '' },
  specialization: {
    type: String,
    required: true,
    enum: [
      'General Physician', 'Cardiologist', 'Dermatologist', 'Neurologist',
      'Orthopedist', 'Pediatrician', 'Psychiatrist', 'Gynecologist',
      'Ophthalmologist', 'ENT Specialist', 'Dentist', 'Oncologist',
      'Endocrinologist', 'Gastroenterologist', 'Pulmonologist', 'Urologist',
      'Nephrologist', 'Rheumatologist', 'Physiotherapist', 'Radiologist'
    ]
  },
  experience: { type: Number, default: 0 },
  fees: { type: Number, required: true },
  bio: { type: String, default: '' },
  location: { type: String, default: '' },
  hospital: { type: String, default: '' },
  profileImage: { type: String, default: '' },
  timing: {
    morning: { from: { type: String, default: '09:00' }, to: { type: String, default: '13:00' } },
    evening: { from: { type: String, default: '17:00' }, to: { type: String, default: '20:00' } }
  },
  availableDays: {
    type: [String],
    default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
  },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  totalAppointments: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  role: { type: String, default: 'doctor' },
}, { timestamps: true });

doctorSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

doctorSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Doctor', doctorSchema);
