import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import API from '../../services/api';
import '../../styles/Dashboard.css';
import '../../styles/LuxuryBackground.css';

const DoctorDashboard = () => {
    const [consultations, setConsultations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [meetLinks, setMeetLinks] = useState({});
    const [rejectNotes, setRejectNotes] = useState({});
    const [journals, setJournals] = useState([]);
    const [journalForm, setJournalForm] = useState({ title: '', content: '', category: 'General' });
    const [journalLoading, setJournalLoading] = useState(true);
    const [journalError, setJournalError] = useState('');
    const [activeTab, setActiveTab] = useState('consultations');
    const [unavailableDate, setUnavailableDate] = useState('');
    const [unavailableReason, setUnavailableReason] = useState('');
    const [unavailableDates, setUnavailableDates] = useState([]);
    const [availabilitySlots, setAvailabilitySlots] = useState([]);
    const [availMsg, setAvailMsg] = useState('');
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    useEffect(() => {
        fetchConsultations();
        fetchJournals();
        fetchDoctorProfile();
    }, []);

    const fetchDoctorProfile = async () => {
        try {
            const doctors = await API.get('/doctors');
            const me = doctors.data.find(d => d._id === userInfo?._id);
            if (me) {
                setUnavailableDates(me.availability?.unavailableDates || []);
                setAvailabilitySlots(me.availability?.slots || []);
            }
        } catch (e) {}
    };

    const fetchConsultations = async () => {
        try {
            const { data } = await API.get('/consultations');
            setConsultations(data);
        } catch (error) {
            console.error('Error fetching consultations:', error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchJournals = async () => {
        try {
            const { data } = await API.get('/journals');
            const myJournals = data.filter(j => (j.author?._id || j.author)?.toString() === userInfo?._id?.toString());
            setJournals(myJournals);
        } catch (error) {
            console.error(error);
        } finally {
            setJournalLoading(false);
        }
    };

    const updateStatus = async (id, status, extra = {}) => {
        try {
            await API.put(`/consultations/${id}`, { status, ...extra });
            fetchConsultations();
        } catch (error) {
            alert('Failed to update status: ' + (error.response?.data?.message || error.message));
        }
    };

    const submitMeetLink = async (id) => {
        const link = meetLinks[id];
        if (!link) return alert('Please enter a Google Meet link');
        try {
            await API.put(`/consultations/${id}`, { status: 'approved', meetLink: link });
            setMeetLinks(prev => ({ ...prev, [id]: '' }));
            fetchConsultations();
        } catch (error) {
            alert('Failed to save meet link');
        }
    };

    const handleReject = async (id) => {
        const note = rejectNotes[id] || '';
        await updateStatus(id, 'rejected', { rejectionNote: note });
        setRejectNotes(prev => ({ ...prev, [id]: '' }));
    };

    const handleMarkUnavailable = async () => {
        if (!unavailableDate) return alert('Please select a date');
        try {
            await API.post('/doctors/availability/unavailable', { date: unavailableDate, reason: unavailableReason });
            setAvailMsg('Date marked as unavailable. Patients will be notified when they try to book.');
            setUnavailableDate('');
            setUnavailableReason('');
            fetchDoctorProfile();
            setTimeout(() => setAvailMsg(''), 4000);
        } catch (error) {
            alert('Failed to mark unavailable: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleJournalSubmit = async (e) => {
        e.preventDefault();
        setJournalError('');
        try {
            await API.post('/journals', journalForm);
            setJournalForm({ title: '', content: '', category: 'General' });
            fetchJournals();
        } catch (error) {
            setJournalError(error.response?.data?.message || 'Failed to create journal.');
        }
    };

    const deleteJournal = async (id) => {
        if (!window.confirm('Delete this journal?')) return;
        try {
            await API.delete(`/journals/${id}`);
            fetchJournals();
        } catch (error) {
            alert('Failed to delete journal');
        }
    };

    const statusColor = { pending: '#f59e0b', approved: '#10b981', rejected: '#ef4444', completed: '#3b82f6', cancelled: '#6b7280' };

    return (
        <div className="dashboard-page luxury-bg-page">
            <div className="luxury-bg-orb"></div>
            <Navbar />
            <div className="container dashboard-content">
                <header className="dashboard-header">
                    <h4 className="luxury-text">Provider Portal</h4>
                    <h1>Welcome, <span>{userInfo?.name}</span></h1>
                    <p>Clinical management and appointment queue.</p>
                </header>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: 12, marginBottom: 24, borderBottom: '2px solid var(--border)', paddingBottom: 0 }}>
                    {['consultations', 'availability', 'journals'].map(tab => (
                        <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: '10px 20px', background: 'none', border: 'none', borderBottom: activeTab === tab ? '2px solid var(--gold)' : '2px solid transparent', color: activeTab === tab ? 'var(--gold)' : 'var(--light-text)', fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize', marginBottom: -2 }}>
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Consultations Tab */}
                {activeTab === 'consultations' && (
                    <div className="premium-card full-width">
                        <h3>Consultation Requests</h3>
                        {loading ? <p>Loading...</p> : consultations.length === 0 ? (
                            <p className="no-data">No consultation requests yet.</p>
                        ) : (
                            <div className="consultation-table">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Patient</th>
                                            <th>Type</th>
                                            <th>Date</th>
                                            <th>Time</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {consultations.map(c => (
                                            <tr key={c._id}>
                                                <td>{c.userId?.name || 'Patient'}</td>
                                                <td className="capitalize">{c.consultationType}</td>
                                                <td>{c.date}</td>
                                                <td>{c.time}</td>
                                                <td>
                                                    <span className="status-badge" style={{ background: (statusColor[c.status] || '#888') + '22', color: statusColor[c.status] || '#888', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                                                        {c.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    {c.status === 'pending' && (
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                            {c.patientNote && (
                                                                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 6, padding: '6px 10px', fontSize: 12, color: '#475569', marginBottom: 4 }}>
                                                                    💬 <strong>Patient note:</strong> {c.patientNote}
                                                                </div>
                                                            )}
                                                            <div style={{ display: 'flex', gap: 6 }}>
                                                                <button onClick={() => updateStatus(c._id, 'approved')} className="btn-success" style={{ fontSize: 12, padding: '4px 10px' }}>Accept</button>
                                                                <button onClick={() => handleReject(c._id)} className="btn-error" style={{ fontSize: 12, padding: '4px 10px' }}>Reject</button>
                                                            </div>
                                                            <input
                                                                type="text"
                                                                placeholder="Rejection reason (shown to patient)"
                                                                value={rejectNotes[c._id] || ''}
                                                                onChange={e => setRejectNotes(p => ({ ...p, [c._id]: e.target.value }))}
                                                                style={{ fontSize: 12, padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 4, width: '100%' }}
                                                            />
                                                        </div>
                                                    )}
                                                    {c.status === 'approved' && c.consultationType === 'online' && (
                                                        <div>
                                                            {c.meetLink ? (
                                                                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                                    <a href={c.meetLink} target="_blank" rel="noopener noreferrer" className="btn-meet" style={{ fontSize: 12 }}>Open Meet</a>
                                                                    <button onClick={() => updateStatus(c._id, 'completed')} style={{ fontSize: 11, padding: '3px 8px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>Mark Completed</button>
                                                                </div>
                                                            ) : (
                                                                <div style={{ display: 'flex', gap: 4 }}>
                                                                    <input type="url" placeholder="Paste Google Meet link" value={meetLinks[c._id] || ''} onChange={e => setMeetLinks(p => ({ ...p, [c._id]: e.target.value }))} style={{ fontSize: 12, padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 4, flex: 1 }} />
                                                                    <button onClick={() => submitMeetLink(c._id)} className="btn-primary" style={{ fontSize: 12, padding: '4px 10px' }}>Save</button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                    {c.status === 'approved' && c.consultationType === 'clinic' && (
                                                        <button onClick={() => updateStatus(c._id, 'completed')} style={{ fontSize: 11, padding: '4px 10px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>Mark Completed</button>
                                                    )}
                                                    {c.status === 'rejected' && c.rejectionNote && (
                                                        <span style={{ fontSize: 11, color: '#ef4444' }}>Note: {c.rejectionNote}</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* Availability Tab */}
                {activeTab === 'availability' && (
                    <div className="premium-card full-width">
                        <h3>Manage Availability</h3>
                        <p style={{ color: 'var(--light-text)', marginBottom: 20 }}>Mark dates when you are not available. Patients will see a message when they try to book on these dates.</p>

                        {availMsg && <div style={{ background: '#ecfdf5', border: '1px solid #d1fae5', color: '#065f46', padding: '12px 16px', borderRadius: 8, marginBottom: 16 }}>{availMsg}</div>}

                        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 24 }}>
                            <div className="form-group" style={{ margin: 0 }}>
                                <label>Date *</label>
                                <input type="date" value={unavailableDate} onChange={e => setUnavailableDate(e.target.value)} min={new Date().toISOString().split('T')[0]} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6 }} />
                            </div>
                            <div className="form-group" style={{ margin: 0, flex: 1 }}>
                                <label>Reason (shown to patients)</label>
                                <input type="text" value={unavailableReason} onChange={e => setUnavailableReason(e.target.value)} placeholder="e.g. On leave, Conference, Personal" style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, width: '100%' }} />
                            </div>
                            <button onClick={handleMarkUnavailable} className="btn-primary">Mark Unavailable</button>
                        </div>

                        {unavailableDates.length > 0 && (
                            <div>
                                <h4 style={{ marginBottom: 12 }}>Marked Unavailable Dates</h4>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                    {unavailableDates.map((ud, i) => (
                                        <div key={i} style={{ background: '#fef2f2', border: '1px solid #fee2e2', borderRadius: 8, padding: '8px 14px', fontSize: 13 }}>
                                            <strong>{new Date(ud.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
                                            {ud.reason && <span style={{ color: '#ef4444', marginLeft: 6 }}>— {ud.reason}</span>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Journals Tab */}
                {activeTab === 'journals' && (
                    <div className="premium-card full-width">
                        <h3>My Journals</h3>
                        <form onSubmit={handleJournalSubmit} className="journal-form" style={{ marginBottom: 24 }}>
                            <h4>Publish New Journal</h4>
                            {journalError && <p className="form-error">{journalError}</p>}
                            <div className="form-group">
                                <label>Title</label>
                                <input type="text" value={journalForm.title} onChange={e => setJournalForm(p => ({ ...p, title: e.target.value }))} placeholder="Journal title" required />
                            </div>
                            <div className="form-group">
                                <label>Category</label>
                                <select value={journalForm.category} onChange={e => setJournalForm(p => ({ ...p, category: e.target.value }))}>
                                    {['General', 'Acne', 'Sensitivity', 'Pigmentation', 'Dehydration'].map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Content</label>
                                <textarea value={journalForm.content} onChange={e => setJournalForm(p => ({ ...p, content: e.target.value }))} placeholder="Write your journal content..." rows={5} required />
                            </div>
                            <button type="submit" className="btn-primary">Publish Journal</button>
                        </form>

                        <div className="journal-list">
                            {journalLoading ? <p>Loading...</p> : journals.length === 0 ? (
                                <p className="no-data">No journals published yet.</p>
                            ) : journals.map(j => (
                                <div key={j._id} className="journal-item">
                                    <div className="journal-item-info">
                                        <strong>{j.title}</strong>
                                        <span className="journal-category">{j.category}</span>
                                        <span className={`status-badge ${j.isApproved ? 'accepted' : 'pending'}`}>{j.isApproved ? 'Approved' : 'Pending Approval'}</span>
                                    </div>
                                    <button onClick={() => deleteJournal(j._id)} className="btn-error">Delete</button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <Footer />
        </div>
    );
};

export default DoctorDashboard;
