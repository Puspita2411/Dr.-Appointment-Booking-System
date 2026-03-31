const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// @POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, role, phone, gender, specialization, experience, fees, location, hospital, bio } = req.body;

    if (role === 'doctor') {
      const exists = await Doctor.findOne({ email });
      if (exists) return res.status(400).json({ message: 'Doctor already registered with this email' });
      const doctor = await Doctor.create({ name, email, password, phone, gender, specialization, experience, fees, location, hospital, bio, isVerified: false });
      return res.status(201).json({ token: generateToken(doctor._id), user: { ...doctor.toObject(), password: undefined } });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'User already registered with this email' });
    const user = await User.create({ name, email, password, phone, gender });
    res.status(201).json({ token: generateToken(user._id), user: { ...user.toObject(), password: undefined } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (role === 'doctor') {
      const doctor = await Doctor.findOne({ email });
      if (!doctor || !(await doctor.comparePassword(password)))
        return res.status(401).json({ message: 'Invalid credentials' });
      return res.json({ token: generateToken(doctor._id), user: { ...doctor.toObject(), password: undefined } });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });
    res.json({ token: generateToken(user._id), user: { ...user.toObject(), password: undefined } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ user: req.user });
};

// @PUT /api/auth/update-profile
const updateProfile = async (req, res) => {
  try {
    const { name, phone, dob, gender, address, bloodGroup } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name, phone, dob, gender, address, bloodGroup }, { new: true }).select('-password');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { register, login, getMe, updateProfile };
