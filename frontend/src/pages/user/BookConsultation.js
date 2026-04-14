import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import API from '../../services/api';
import '../../styles/BookConsultation.css';
import '../../styles/LuxuryBackground.css';

const BookConsultation = () => {
    const { doctorId } = useParams();
    const navigate = useNavigate();
    const [doctor, setDoctor] = useState(null);
    const [type, setType] = useState('online');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [note, setNote] = useState('');
    const [unavailableMsg, setUnavailableMsg] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        API.get(`/doctors/details/${doctorId}`)
            .then(({ data }) => { setDoctor(data); setLoading(false); })
            .catch(() => { setError('Failed to load doctor details.'); setLoading(false); });
    }, [doctorId]);

    // Check unavailability when date changes
    useEffect(() => {
        if (!date || !doctor) { setUnavailableMsg(''); return; }
        const dateObj = new Date(date);
        const isUnavailable = (doctor.availability?.unavailableDates || []).some(
            ud => new Date(ud.date).toDateString() === dateObj.toDateString()
        );
        if (isUnavailable) {
            const entry = doctor.availability.unavailableDates.find(
                ud => new Date(ud.date).toDateString() === dateObj.toDateString()
            );
            setUnavailableMsg(`Dr. ${doctor.name} is not available on this date. ${entry?.reason ? `Reason: ${entry.reason}` : ''}`);
        } else {
            setUnavailableMsg('');
        }
    }, [date, doctor]);

    const handleBooking = async (e) => {
        e.preventDefault();
        if (unavailableMsg) return;
        setSubmitting(true);
        try {
            await API.post('/consultations', {
                doctorId,
                consultationType: type,
                date,
                time: time || 'Flexible',
                note
            });
            setSuccess(true);
            setTimeout(() => navigate('/user/dashboard'), 3000);
        } catch (err) {
            const msg = err.response?.data?.message || 'Booking failed.';
            const reason = err.response?.data?.reason;
            alert(reason ? `${msg}\n\n${reason}` : msg);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div><Navbar /><div style={{ padding: '120px 20px', textAlign: 'center' }}><p>Loading...</p></div><Footer /></div>;
    if (error) return <div><Navbar /><div style={{ padding: '120px 20px', textAlign: 'center' }}><p>{error}</p><button onClick={() => navigate('/doctors')} className="btn-primary">Back to Doctors</button></div><Footer /></div>;

    return (
        <div className="booking-page luxury-bg-page">
            <div className="luxury-bg-orb"></div>
            <Navbar />
            <div className="container">
                <div className="booking-card premium-card">
                    {success ? (
                        <div style={{ textAlign: 'center', padding: 40 }}>
                            <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
                            <h2>Request Sent!</h2>
                            <p>Your consultation request has been sent to <strong>Dr. {doctor?.name}</strong>.</p>
                            <p style={{ color: '#64748b', fontSize: 14 }}>Once the doctor accepts, you'll be able to pay and confirm your appointment.</p>
                            <p style={{ color: '#94a3b8', fontSize: 13 }}>Redirecting to dashboard...</p>
                        </div>
                    ) : (
                        <>
                            <header className="booking-header">
                                <h4 className="luxury-text">Book Consultation</h4>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                                    {doctor?.profileImage && (
                                        <img src={doctor.profileImage} alt={doctor.name} style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--gold)' }} />
                                    )}
                                    <div>
                                        <h1 style={{ marginBottom: 4, fontSize: 24 }}>Dr. {doctor?.name}</h1>
                                        <p style={{ margin: 0, color: '#64748b' }}>{doctor?.specialization}</p>
                                        <p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>📍 {doctor?.clinicAddress}</p>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                                    <span style={{ background: '#fef9ec', border: '1px solid var(--gold)', padding: '4px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600, color: '#92400e' }}>
                                        💰 ₹{doctor?.consultationFee || 500} fee
                                    </span>
                                    <span style={{ background: '#ecfdf5', padding: '4px 14px', borderRadius: 20, fontSize: 13, color: '#065f46' }}>
                                        🏥 {doctor?.experience} yrs experience
                                    </span>
                                </div>
                            </header>

                            {/* How it works */}
                            <div style={{ background: '#f8fafc', borderRadius: 10, padding: 16, marginBottom: 24, fontSize: 13 }}>
                                <p style={{ margin: 0, fontWeight: 600, marginBottom: 8 }}>📋 How it works:</p>
                                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                    {['1. Submit request', '2. Doctor reviews & accepts', '3. You pay to confirm', '4. Attend consultation'].map((step, i) => (
                                        <span key={i} style={{ background: '#fff', border: '1px solid #e2e8f0', padding: '4px 10px', borderRadius: 6, fontSize: 12 }}>{step}</span>
                                    ))}
                                </div>
                            </div>

                            <form onSubmit={handleBooking} className="booking-form">
                                {/* Type */}
                                <div className="form-section">
                                    <h3>Consultation Type</h3>
                                    <div className="type-options">
                                        {[
                                            { key: 'online', icon: '🎥', title: 'Online', desc: 'Video call via Google Meet' },
                                            { key: 'clinic', icon: '🏥', title: 'Clinic Visit', desc: `In-person at ${doctor?.clinicAddress}` }
                                        ].map(t => (
                                            <div key={t.key} className={`type-card ${type === t.key ? 'active' : ''}`} onClick={() => setType(t.key)}>
                                                <h4>{t.icon} {t.title}</h4>
                                                <p>{t.desc}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Date */}
                                <div className="form-group">
                                    <label>Preferred Date *</label>
                                    <input type="date" value={date} onChange={e => setDate(e.target.value)} required min={new Date().toISOString().split('T')[0]} />
                                </div>

                                {/* Unavailability warning */}
                                {unavailableMsg && (
                                    <div style={{ background: '#fef2f2', border: '1px solid #fee2e2', borderRadius: 8, padding: '12px 16px', marginBottom: 16, fontSize: 13, color: '#7f1d1d' }}>
                                        ⚠️ {unavailableMsg}
                                        <p style={{ margin: '8px 0 0', color: '#9f1239' }}>Please choose a different date.</p>
                                    </div>
                                )}

                                {/* Time — optional */}
                                <div className="form-group">
                                    <label>Preferred Time <span style={{ color: '#94a3b8', fontWeight: 400 }}>(optional — doctor will confirm)</span></label>
                                    <input type="time" value={time} onChange={e => setTime(e.target.value)} />
                                    <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>Leave blank if you're flexible. The doctor will suggest a time when accepting.</p>
                                </div>

                                {/* Note */}
                                <div className="form-group">
                                    <label>Describe your concern <span style={{ color: '#94a3b8', fontWeight: 400 }}>(optional)</span></label>
                                    <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. I have acne on my forehead for 3 months..." rows={3} style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 14, resize: 'vertical' }} />
                                </div>

                                <button type="submit" className="btn-primary w-100" disabled={submitting || !!unavailableMsg} style={{ marginTop: 8, opacity: unavailableMsg ? 0.5 : 1 }}>
                                    {submitting ? 'Sending Request...' : 'Send Consultation Request'}
                                </button>
                                <p style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8', marginTop: 10 }}>
                                    Payment of ₹{doctor?.consultationFee || 500} will be collected after the doctor accepts your request.
                                </p>
                            </form>
                        </>
                    )}
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default BookConsultation;
