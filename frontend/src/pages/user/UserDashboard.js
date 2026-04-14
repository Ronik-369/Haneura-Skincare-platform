import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import API from '../../services/api';
import PaymentModal from '../../components/PaymentModal';
import '../../styles/Dashboard.css';
import '../../styles/LuxuryBackground.css';

const statusColor = { pending: '#f59e0b', approved: '#10b981', rejected: '#ef4444', completed: '#3b82f6', cancelled: '#6b7280' };

const UserDashboard = () => {
    const [consultations, setConsultations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [payingConsultation, setPayingConsultation] = useState(null);
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    const fetchConsultations = async () => {
        try {
            const { data } = await API.get('/consultations/user');
            setConsultations(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchConsultations(); }, []);

    const handlePaymentSuccess = () => {
        setPayingConsultation(null);
        fetchConsultations();
        alert('Payment successful! Your consultation is confirmed.');
    };

    return (
        <div className="dashboard-page luxury-bg-page">
            <div className="luxury-bg-orb"></div>
            <Navbar />
            <div className="container dashboard-content">
                <header className="dashboard-header">
                    <h4 className="luxury-text">Dashboard</h4>
                    <h1>Welcome back, <span>{userInfo?.name}</span></h1>
                    <p>Your clinical journey and skin health summary.</p>
                </header>

                <div className="dashboard-grid">
                    <div className="premium-card status-card">
                        <h3>Skin Profile</h3>
                        <div className="profile-indicator">
                            <span className="label">Analysis Result:</span>
                            <span className="value">{userInfo?.skinType || 'Pending Analysis'}</span>
                        </div>
                        {userInfo?.skinConcerns?.length > 0 && (
                            <div className="profile-indicator">
                                <span className="label">Concerns:</span>
                                <span className="value skin-concerns">{userInfo.skinConcerns.join(', ')}</span>
                            </div>
                        )}
                        {userInfo?.skinConfidence != null && (
                            <div className="profile-indicator">
                                <span className="label">Confidence:</span>
                                <span className="value">{userInfo.skinConfidence}%</span>
                            </div>
                        )}
                        <Link to="/user/questionnaire" className="btn-secondary">
                            {userInfo?.skinType ? 'Retake Analysis' : 'Start Assessment'}
                        </Link>
                    </div>

                    <div className="premium-card actions-card">
                        <h3>Quick Actions</h3>
                        <div className="action-btns">
                            <Link to="/doctors" className="btn-primary">Book Specialist</Link>
                            <Link to="/products" className="btn-secondary">Shop Formulations</Link>
                        </div>
                    </div>

                    <div className="premium-card history-card full-width">
                        <h3>My Consultations</h3>
                        {loading ? (
                            <p>Loading...</p>
                        ) : consultations.length === 0 ? (
                            <p className="no-data">No consultations yet. Book a specialist to get started.</p>
                        ) : (
                            <div className="consultation-list">
                                {consultations.map(c => (
                                    <div key={c._id} className="consultation-item">
                                        <div className="item-info">
                                            <strong>{c.doctorId?.name || 'Specialist'}</strong>
                                            <span>{c.doctorId?.specialization}</span>
                                            <span>{c.date} at {c.time}</span>
                                            <span className="type capitalize">{c.consultationType === 'online' ? '🎥 Online' : '🏥 Clinic Visit'}</span>
                                            {c.doctorId?.consultationFee && (
                                                <span style={{ color: 'var(--gold)', fontWeight: 600, fontSize: 13 }}>₹{c.doctorId.consultationFee}</span>
                                            )}
                                        </div>
                                        <div className="item-status">
                                            <span className="status-badge" style={{ background: (statusColor[c.status] || '#888') + '22', color: statusColor[c.status] || '#888', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                                                {c.status}
                                            </span>

                                            {/* Payment badge */}
                                            <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 12, background: c.paymentStatus === 'paid' ? '#d1fae5' : '#fef3c7', color: c.paymentStatus === 'paid' ? '#065f46' : '#78350f', fontWeight: 600, marginTop: 4, display: 'inline-block' }}>
                                                {c.paymentStatus === 'paid' ? '✅ Paid' : '⏳ Payment Pending'}
                                            </span>

                                            {/* Pay Now button — show when approved/accepted and not yet paid */}
                                            {(c.status === 'approved' || c.status === 'accepted') && c.paymentStatus !== 'paid' && (
                                                <button
                                                    onClick={() => setPayingConsultation(c)}
                                                    style={{ marginTop: 8, padding: '8px 16px', background: '#C6A76A', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13, display: 'block' }}
                                                >
                                                    💳 Pay Now · ₹{c.doctorId?.consultationFee || 500}
                                                </button>
                                            )}

                                            {/* Join Meet — only after payment */}
                                            {(c.status === 'approved' || c.status === 'accepted') && c.consultationType === 'online' && c.meetLink && c.paymentStatus === 'paid' && (
                                                <a href={c.meetLink} target="_blank" rel="noopener noreferrer" className="btn-meet" style={{ marginTop: 8, display: 'inline-block' }}>
                                                    🎥 Join Meet
                                                </a>
                                            )}

                                            {/* Clinic visit — show address after payment */}
                                            {(c.status === 'approved' || c.status === 'accepted') && c.consultationType === 'clinic' && c.paymentStatus === 'paid' && (
                                                <div style={{ marginTop: 8, fontSize: 12, color: '#10b981', fontWeight: 600 }}>
                                                    ✅ Visit confirmed — {c.doctorId?.clinicAddress}
                                                </div>
                                            )}

                                            {/* Rejection note */}
                                            {c.status === 'rejected' && c.rejectionNote && (
                                                <span style={{ fontSize: 12, color: '#ef4444', display: 'block', marginTop: 4 }}>
                                                    Note: {c.rejectionNote}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <Footer />

            {/* Payment Modal */}
            {payingConsultation && (
                <PaymentModal
                    consultation={payingConsultation}
                    onSuccess={handlePaymentSuccess}
                    onClose={() => setPayingConsultation(null)}
                />
            )}
        </div>
    );
};

export default UserDashboard;
