const express = require('express');
const router = express.Router();
const { bookAppointment, getAppointments, cancelAppointment, rescheduleAppointment, completeAppointment } = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, bookAppointment);
router.get('/', protect, getAppointments);
router.put('/:id/cancel', protect, cancelAppointment);
router.put('/:id/reschedule', protect, rescheduleAppointment);
router.put('/:id/complete', protect, completeAppointment);

module.exports = router;
