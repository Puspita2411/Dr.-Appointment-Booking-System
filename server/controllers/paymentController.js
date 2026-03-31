const Appointment = require('../models/Appointment');
const crypto = require('crypto');

// Mock payment controller (simulates Razorpay flow)
// To use real Razorpay: install razorpay package and replace mock with real SDK

// @POST /api/payment/create-order
// Creates a payment order (mock: just returns a fake order_id)
const createOrder = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    // Mock Razorpay order creation
    const mockOrderId = `order_${crypto.randomBytes(8).toString('hex')}`;

    res.json({
      orderId: mockOrderId,
      amount: appointment.fees * 100, // Razorpay uses paise (1 INR = 100 paise)
      currency: 'INR',
      appointmentId,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock_key',
      doctorName: appointment.doctor?.name,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @POST /api/payment/verify
// Verifies payment signature and marks appointment as paid
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, appointmentId } = req.body;

    // In production, verify HMAC signature:
    // const body = razorpay_order_id + '|' + razorpay_payment_id;
    // const expectedSig = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');
    // if (expectedSig !== razorpay_signature) return res.status(400).json({ message: 'Invalid payment signature' });

    // Mock: accept all payments in dev mode
    const isMock = !process.env.RAZORPAY_KEY_SECRET || razorpay_order_id.startsWith('order_mock') || razorpay_order_id.startsWith('mock_');

    if (!isMock && process.env.RAZORPAY_KEY_SECRET) {
      const body = razorpay_order_id + '|' + razorpay_payment_id;
      const expectedSig = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');
      if (expectedSig !== razorpay_signature) {
        return res.status(400).json({ message: 'Invalid payment signature' });
      }
    }

    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      {
        paymentStatus: 'paid',
        paymentId: razorpay_payment_id || `mock_pay_${Date.now()}`,
        status: 'confirmed'
      },
      { new: true }
    ).populate('doctor', 'name specialization fees hospital')
     .populate('patient', 'name email phone');

    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    res.json({ appointment, message: '✅ Payment successful! Appointment confirmed.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @POST /api/payment/mock-pay
// Instantly marks an appointment as paid (for demo/testing without Razorpay)
const mockPay = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      {
        paymentStatus: 'paid',
        paymentId: `mock_pay_${Date.now()}`,
        status: 'confirmed'
      },
      { new: true }
    ).populate('doctor', 'name specialization').populate('patient', 'name email');

    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ appointment, message: '✅ Mock payment successful!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createOrder, verifyPayment, mockPay };
