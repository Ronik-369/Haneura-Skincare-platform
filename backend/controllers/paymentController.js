const crypto = require('crypto');
const Consultation = require('../models/Consultation');
const Doctor = require('../models/Doctor');

const getRazorpay = () => {
    const Razorpay = require('razorpay');
    return new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
    });
};

// @desc    Create Razorpay order
// @route   POST /api/payments/create-order
// @access  Private/User
const createOrder = async (req, res) => {
    try {
        const { consultationId } = req.body;

        const consultation = await Consultation.findById(consultationId).populate('doctorId', 'name consultationFee');
        if (!consultation) return res.status(404).json({ message: 'Consultation not found' });

        if (consultation.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (consultation.paymentStatus === 'paid') {
            return res.status(400).json({ message: 'Already paid' });
        }

        const amount = (consultation.doctorId.consultationFee || 500) * 100; // paise

        const razorpay = getRazorpay();
        const order = await razorpay.orders.create({
            amount,
            currency: 'INR',
            receipt: `receipt_${consultationId}`,
            notes: {
                consultationId: consultationId.toString(),
                doctorName: consultation.doctorId.name,
                userId: req.user._id.toString()
            }
        });

        res.json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            consultationId,
            doctorName: consultation.doctorId.name,
            keyId: process.env.RAZORPAY_KEY_ID
        });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ message: error.message || 'Failed to create payment order' });
    }
};

// @desc    Verify payment signature and mark paid
// @route   POST /api/payments/verify
// @access  Private/User
const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, consultationId } = req.body;

        // Verify signature
        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest('hex');

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({ message: 'Payment verification failed. Invalid signature.' });
        }

        // Mark consultation as paid
        const consultation = await Consultation.findByIdAndUpdate(
            consultationId,
            {
                paymentStatus: 'paid',
                'payment.provider': 'razorpay',
                'payment.transactionId': razorpay_payment_id,
                'payment.orderId': razorpay_order_id,
                'payment.amount': undefined, // will be set below
                'payment.paidAt': new Date()
            },
            { new: true }
        ).populate('doctorId', 'name consultationFee');

        // Set amount separately
        consultation.payment.amount = consultation.doctorId.consultationFee || 500;
        await consultation.save();

        res.json({ success: true, message: 'Payment successful!', consultation });
    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({ message: error.message || 'Payment verification failed' });
    }
};

// @desc    Get payment status for a consultation
// @route   GET /api/payments/status/:consultationId
// @access  Private
const getPaymentStatus = async (req, res) => {
    try {
        const consultation = await Consultation.findById(req.params.consultationId)
            .populate('doctorId', 'name consultationFee');

        if (!consultation) return res.status(404).json({ message: 'Consultation not found' });

        res.json({
            paymentStatus: consultation.paymentStatus,
            payment: consultation.payment,
            consultationFee: consultation.doctorId?.consultationFee || 500
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createOrder, verifyPayment, getPaymentStatus };
