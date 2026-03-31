const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  phone: { type: String, default: '' },
  dob: { type: Date },
  gender: { type: String, enum: ['male', 'female', 'other'], default: 'other' },
  address: { type: String, default: '' },
  bloodGroup: { type: String, default: '' },
  profileImage: { type: String, default: '' },
  medicalHistory: [{ condition: String, year: String, notes: String }],
  role: { type: String, enum: ['patient', 'admin'], default: 'patient' },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
