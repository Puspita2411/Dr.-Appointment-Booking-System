const Review = require('../models/Review');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// @POST /api/reviews
const addReview = async (req, res) => {
  try {
    const { doctorId, appointmentId, rating, comment } = req.body;

    const existing = await Review.findOne({ patient: req.user._id, appointment: appointmentId });
    if (existing) return res.status(400).json({ message: 'You have already reviewed this appointment' });

    const review = await Review.create({
      patient: req.user._id,
      doctor: doctorId,
      appointment: appointmentId,
      rating,
      comment
    });

    // Update doctor's rating
    const reviews = await Review.find({ doctor: doctorId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Doctor.findByIdAndUpdate(doctorId, { rating: avgRating.toFixed(1), reviewCount: reviews.length });

    await review.populate('patient', 'name profileImage');
    res.status(201).json({ review, message: 'Review submitted successfully!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @GET /api/reviews/:doctorId
const getDoctorReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ doctor: req.params.doctorId })
      .populate('patient', 'name profileImage')
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { addReview, getDoctorReviews };
