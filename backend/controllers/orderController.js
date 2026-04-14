const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');

const getRazorpay = () => {
    const Razorpay = require('razorpay');
    return new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
    });
};

// POST /api/orders/create  — create order + Razorpay order
const createOrder = async (req, res) => {
    try {
        const { items, shippingAddress } = req.body;
        if (!items || !items.length) return res.status(400).json({ message: 'Cart is empty' });

        // Fetch products and calculate total
        let totalAmount = 0;
        const orderItems = [];
        for (const item of items) {
            const product = await Product.findById(item.productId);
            if (!product) return res.status(404).json({ message: `Product not found: ${item.productId}` });
            orderItems.push({
                productId: product._id,
                productName: product.productName,
                price: product.price,
                quantity: item.quantity || 1,
                image: product.image
            });
            totalAmount += product.price * (item.quantity || 1);
        }

        // Create Razorpay order
        const razorpay = getRazorpay();
        const rzpOrder = await razorpay.orders.create({
            amount: totalAmount * 100,
            currency: 'INR',
            receipt: `order_${Date.now()}`,
            notes: { userId: req.user._id.toString() }
        });

        // Save order in DB
        const order = await Order.create({
            userId: req.user._id,
            items: orderItems,
            totalAmount,
            shippingAddress,
            payment: { provider: 'razorpay', orderId: rzpOrder.id }
        });

        res.json({
            orderId: order._id,
            razorpayOrderId: rzpOrder.id,
            amount: rzpOrder.amount,
            currency: rzpOrder.currency,
            keyId: process.env.RAZORPAY_KEY_ID
        });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ message: error.message });
    }
};

// POST /api/orders/verify — verify payment
const verifyOrder = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSig = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');

        if (expectedSig !== razorpay_signature) {
            return res.status(400).json({ message: 'Payment verification failed' });
        }

        const order = await Order.findByIdAndUpdate(orderId, {
            status: 'paid',
            'payment.transactionId': razorpay_payment_id,
            'payment.paidAt': new Date()
        }, { new: true });

        res.json({ success: true, order });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/orders/my — get user's orders
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/orders/all — admin: all orders
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('userId', 'name email').sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createOrder, verifyOrder, getMyOrders, getAllOrders };
