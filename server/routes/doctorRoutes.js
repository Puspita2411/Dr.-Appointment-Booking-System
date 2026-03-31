const express = require('express');
const router = express.Router();
const { getDoctors, getDoctorById, getAvailableSlots, updateDoctorProfile } = require('../controllers/doctorController');
const { protect, doctorOnly } = require('../middleware/authMiddleware');

router.get('/', getDoctors);
router.get('/:id', getDoctorById);
router.get('/:id/slots/:date', getAvailableSlots);
router.put('/:id', protect, doctorOnly, updateDoctorProfile);

module.exports = router;
