import React, { useState } from 'react';
import API from '../services/api';

const PaymentModal = ({ consultation, onSuccess, onClose }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handlePay = async () => {
        setLoading(true);
        setError('');
        try {
            // 1. Create order on backend
            const { data } = await API.post('/payments/create-order', {
                consultationId: consultation._id
            });

            // 2. Open Razorpay checkout
            const options = {
                key: data.keyId,
                amount: data.amount,
                currency: data.currency,
                name: 'Haneura Skin',
                description: `Consultation with ${data.doctorName}`,
                order_id: data.orderId,
                handler: async (response) => {
                    try {
                        // 3. Verify payment on backend
                        await API.post('/payments/verify', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            consultationId: consultation._id
                        });
                        onSuccess();
                    } catch (err) {
                        setError('Payment verification failed. Contact support.');
                    }
                },
                prefill: {
                    name: JSON.parse(localStorage.getItem('userInfo'))?.name || '',
                    email: JSON.parse(localStorage.getItem('userInfo'))?.email || ''
                },
                theme: { color: '#C6A76A' },
                modal: { ondismiss: () => setLoading(false) }
            };

            if (!window.Razorpay) {
                setError('Razorpay SDK not loaded. Please refresh the page.');
                setLoading(false);
                return;
            }

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', (response) => {
                setError(`Payment failed: ${response.error.description}`);
                setLoading(false);
            });
            rzp.open();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to initiate payment');
            setLoading(false);
        }
    };

    const fee = consultation?.doctorId?.consultationFee || 500;

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
            <div style={{ background: '#fff', borderRadius: 16, padding: 32, maxWidth: 420, width: '90%', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
                <h2 style={{ marginBottom: 8, color: '#0F172A' }}>Complete Payment</h2>
                <p style={{ color: '#64748b', marginBottom: 24 }}>Pay to confirm your consultation booking</p>

                <div style={{ background: '#f8fafc', borderRadius: 10, padding: 16, marginBottom: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ color: '#64748b' }}>Doctor</span>
                        <strong>{consultation?.doctorId?.name || 'Specialist'}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ color: '#64748b' }}>Date</span>
                        <strong>{consultation?.date}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ color: '#64748b' }}>Time</span>
                        <strong>{consultation?.time}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ color: '#64748b' }}>Type</span>
                        <strong style={{ textTransform: 'capitalize' }}>{consultation?.consultationType}</strong>
                    </div>
                    <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12, marginTop: 8, display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 700 }}>Total</span>
                        <span style={{ fontWeight: 700, color: '#C6A76A', fontSize: 20 }}>₹{fee}</span>
                    </div>
                </div>

                {error && (
                    <div style={{ background: '#fef2f2', border: '1px solid #fee2e2', color: '#7f1d1d', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: 14 }}>
                        {error}
                    </div>
                )}

                <div style={{ display: 'flex', gap: 12 }}>
                    <button onClick={onClose} style={{ flex: 1, padding: '12px', border: '1px solid #e2e8f0', borderRadius: 8, background: '#fff', cursor: 'pointer', fontWeight: 600 }}>
                        Cancel
                    </button>
                    <button onClick={handlePay} disabled={loading} style={{ flex: 2, padding: '12px', background: '#C6A76A', color: '#fff', border: 'none', borderRadius: 8, cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: 15, opacity: loading ? 0.7 : 1 }}>
                        {loading ? 'Processing...' : `Pay ₹${fee}`}
                    </button>
                </div>

                <p style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8', marginTop: 16 }}>
                    🔒 Secured by Razorpay · UPI, Cards, Net Banking accepted
                </p>
            </div>
        </div>
    );
};

export default PaymentModal;
