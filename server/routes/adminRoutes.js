const express = require('express');
const router = express.Router();
const { getStats, getAllUsers, getAllDoctors, verifyDoctor, deleteDoctor, getAllAppointments } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.get('/doctors', getAllDoctors);
router.put('/doctors/:id/verify', verifyDoctor);
router.delete('/doctors/:id', deleteDoctor);
router.get('/appointments', getAllAppointments);

module.exports = router;
