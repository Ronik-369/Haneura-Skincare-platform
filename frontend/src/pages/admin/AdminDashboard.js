import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import API from '../../services/api';
import '../../styles/Dashboard.css';
import '../../styles/LuxuryBackground.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [products, setProducts] = useState([]);
    const [journals, setJournals] = useState([]);
    const [faqs, setFaqs] = useState([]);
    const [consultations, setConsultations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [doctorForm, setDoctorForm] = useState({ name: '', email: '', password: '', specialization: '', clinicAddress: '', experience: '', consultationFee: '', profileImage: '' });
    const [productForm, setProductForm] = useState({ productName: '', description: '', skinType: '', price: '', image: '' });
    const [faqForm, setFaqForm] = useState({ question: '', answer: '' });
    const [formError, setFormError] = useState('');
    const [uploadingFor, setUploadingFor] = useState(null);
    const fileInputRef = useRef();
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    useEffect(() => {
        fetchAll();
    }, []);

    const [orders, setOrders] = useState([]);

    const fetchAll = async () => {
        try {
            const [statsRes, doctorsRes, productsRes, journalsRes, faqsRes, consultRes, ordersRes] = await Promise.all([
                API.get('/admin/stats'),
                API.get('/doctors'),
                API.get('/products'),
                API.get('/journals'),
                API.get('/faqs'),
                API.get('/consultations/all'),
                API.get('/orders/all')
            ]);
            setStats(statsRes.data);
            setDoctors(doctorsRes.data);
            setProducts(productsRes.data);
            setJournals(journalsRes.data.filter(j => !j.isApproved));
            setFaqs(faqsRes.data);
            setConsultations(consultRes.data);
            setOrders(ordersRes.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };
    const handleDoctorSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        try {
            await API.post('/admin/doctors', doctorForm);
            setDoctorForm({ name: '', email: '', password: '', specialization: '', clinicAddress: '', experience: '', consultationFee: '', profileImage: '' });
            fetchAll();
        } catch (error) {
            setFormError(error.response?.data?.message || 'Failed to create doctor.');
        }
    };

    const handleImageUpload = async (doctorId, file) => {
        if (!file) return;
        setUploadingFor(doctorId);
        try {
            const formData = new FormData();
            formData.append('image', file);
            await API.post(`/admin/doctors/${doctorId}/upload-image`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            fetchAll();
        } catch (error) {
            // If multer not installed, show URL input fallback
            alert('Image upload failed. Please enter an image URL in the form instead.');
        } finally {
            setUploadingFor(null);
        }
    };

    const deleteDoctor = async (id) => {
        if (!window.confirm('Delete this doctor?')) return;
        try {
            await API.delete(`/admin/doctors/${id}`);
            fetchAll();
        } catch (error) {
            alert('Failed to delete doctor');
        }
    };

    const handleProductSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        try {
            await API.post('/products', productForm);
            setProductForm({ productName: '', description: '', skinType: '', price: '', image: '' });
            fetchAll();
        } catch (error) {
            setFormError(error.response?.data?.message || 'Failed to create product.');
        }
    };

    const deleteProduct = async (id) => {
        if (!window.confirm('Delete this product?')) return;
        try {
            await API.delete(`/products/${id}`);
            fetchAll();
        } catch (error) {
            alert('Failed to delete product');
        }
    };

    const approveJournal = async (id) => {
        try {
            await API.put(`/journals/${id}/approve`);
            fetchAll();
        } catch (error) {
            alert('Failed to approve journal');
        }
    };

    const deleteJournal = async (id) => {
        if (!window.confirm('Delete this journal?')) return;
        try {
            await API.delete(`/journals/${id}`);
            fetchAll();
        } catch (error) {
            alert('Failed to delete journal');
        }
    };

    const handleFaqSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        try {
            await API.post('/faqs', faqForm);
            setFaqForm({ question: '', answer: '' });
            fetchAll();
        } catch (error) {
            setFormError(error.response?.data?.message || 'Failed to create FAQ.');
        }
    };

    const deleteFaq = async (id) => {
        if (!window.confirm('Delete this FAQ?')) return;
        try {
            await API.delete(`/faqs/${id}`);
            fetchAll();
        } catch (error) {
            alert('Failed to delete FAQ');
        }
    };

    const statusColor = { pending: '#f59e0b', approved: '#10b981', rejected: '#ef4444', completed: '#3b82f6', cancelled: '#6b7280' };

    return (
        <div className="dashboard-page luxury-bg-page">
            <div className="luxury-bg-orb"></div>
            <Navbar />
            <div className="container dashboard-content">
                <header className="dashboard-header">
                    <h4 className="luxury-text">Administrative Oversight</h4>
                    <h1>Haneura <span>Executive Panel</span></h1>
                    <p>Welcome, <strong>{userInfo?.name}</strong>.</p>
                </header>

                {/* Stats */}
                <div className="dashboard-grid">
                    {[
                        { label: 'Specialists', value: stats?.totalDoctors ?? '—' },
                        { label: 'Patients', value: stats?.totalUsers ?? '—' },
                        { label: 'Products', value: stats?.totalProducts ?? '—' },
                        { label: 'Consultations', value: stats?.totalConsultations ?? '—' }
                    ].map(s => (
                        <div key={s.label} className="premium-card stats-mini">
                            <h3>{s.label}</h3>
                            <p className="big-number">{loading ? '...' : s.value}</p>
                        </div>
                    ))}

                    {/* Doctor Management */}
                    <div className="premium-card full-width">
                        <h3>Doctor Management</h3>
                        <form onSubmit={handleDoctorSubmit} className="admin-form">
                            {formError && <p className="form-error">{formError}</p>}
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Full Name *</label>
                                    <input type="text" value={doctorForm.name} onChange={e => setDoctorForm(p => ({ ...p, name: e.target.value }))} placeholder="Dr. Full Name" required />
                                </div>
                                <div className="form-group">
                                    <label>Email *</label>
                                    <input type="email" value={doctorForm.email} onChange={e => setDoctorForm(p => ({ ...p, email: e.target.value }))} placeholder="doctor@haneura.com" required />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Password *</label>
                                    <input type="password" value={doctorForm.password} onChange={e => setDoctorForm(p => ({ ...p, password: e.target.value }))} placeholder="Min 8 characters" required />
                                </div>
                                <div className="form-group">
                                    <label>Specialization *</label>
                                    <input type="text" value={doctorForm.specialization} onChange={e => setDoctorForm(p => ({ ...p, specialization: e.target.value }))} placeholder="e.g. Cosmetic Dermatology" required />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Clinic Address *</label>
                                    <input type="text" value={doctorForm.clinicAddress} onChange={e => setDoctorForm(p => ({ ...p, clinicAddress: e.target.value }))} placeholder="Clinic address" required />
                                </div>
                                <div className="form-group">
                                    <label>Experience (years) *</label>
                                    <input type="number" value={doctorForm.experience} onChange={e => setDoctorForm(p => ({ ...p, experience: e.target.value }))} placeholder="Years of experience" required />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Consultation Fee (₹)</label>
                                    <input type="number" value={doctorForm.consultationFee} onChange={e => setDoctorForm(p => ({ ...p, consultationFee: e.target.value }))} placeholder="e.g. 500" />
                                </div>
                                <div className="form-group">
                                    <label>Profile Image URL</label>
                                    <input type="url" value={doctorForm.profileImage} onChange={e => setDoctorForm(p => ({ ...p, profileImage: e.target.value }))} placeholder="https://... (or upload after adding)" />
                                </div>
                            </div>
                            <button type="submit" className="btn-primary">Add Doctor</button>
                        </form>

                        <div className="admin-list" style={{ marginTop: '20px' }}>
                            {doctors.map(d => (
                                <div key={d._id} className="admin-item">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        {d.profileImage ? (
                                            <img src={d.profileImage} alt={d.name} style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--gold)' }} />
                                        ) : (
                                            <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--gold-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, color: 'var(--gold)' }}>
                                                {d.name?.charAt(0)}
                                            </div>
                                        )}
                                        <div>
                                            <strong>{d.name}</strong>
                                            <div style={{ fontSize: 13, color: 'var(--light-text)' }}>{d.specialization} · ₹{d.consultationFee || 500}</div>
                                            <div style={{ fontSize: 12, color: 'var(--light-text)' }}>{d.email}</div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                        <label style={{ cursor: 'pointer', fontSize: 12, padding: '6px 12px', background: 'var(--gold-light)', borderRadius: 6, color: 'var(--dark)' }}>
                                            {uploadingFor === d._id ? 'Uploading...' : '📷 Upload Photo'}
                                            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleImageUpload(d._id, e.target.files[0])} />
                                        </label>
                                        <button onClick={() => deleteDoctor(d._id)} className="btn-error">Delete</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Product Management */}
                    <div className="premium-card full-width">
                        <h3>Product Management</h3>
                        <form onSubmit={handleProductSubmit} className="admin-form">
                            {formError && <p className="form-error">{formError}</p>}
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Product Name *</label>
                                    <input type="text" value={productForm.productName} onChange={e => setProductForm(p => ({ ...p, productName: e.target.value }))} placeholder="Product name" required />
                                </div>
                                <div className="form-group">
                                    <label>Skin Type *</label>
                                    <select value={productForm.skinType} onChange={e => setProductForm(p => ({ ...p, skinType: e.target.value }))} required>
                                        <option value="">Select skin type</option>
                                        {['Oily', 'Dry', 'Combination', 'Normal', 'Sensitive', 'Acne', 'Pigmentation', 'Dehydration'].map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Description *</label>
                                    <textarea value={productForm.description} onChange={e => setProductForm(p => ({ ...p, description: e.target.value }))} placeholder="Product description" rows={3} required />
                                </div>
                                <div className="form-group">
                                    <label>Price (₹) *</label>
                                    <input type="number" value={productForm.price} onChange={e => setProductForm(p => ({ ...p, price: e.target.value }))} placeholder="Price" required />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Image URL</label>
                                <input type="url" value={productForm.image} onChange={e => setProductForm(p => ({ ...p, image: e.target.value }))} placeholder="https://images.unsplash.com/..." />
                            </div>
                            <button type="submit" className="btn-primary">Add Product</button>
                        </form>
                        <div className="admin-list" style={{ marginTop: 20 }}>
                            {products.map(p => (
                                <div key={p._id} className="admin-item">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        {p.image && <img src={p.image} alt={p.productName} style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }} />}
                                        <div>
                                            <strong>{p.productName}</strong>
                                            <div style={{ fontSize: 13, color: 'var(--light-text)' }}>{p.skinType} · ₹{p.price}</div>
                                        </div>
                                    </div>
                                    <button onClick={() => deleteProduct(p._id)} className="btn-error">Delete</button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Journal Approval */}
                    <div className="premium-card full-width">
                        <h3>Journal Approval Queue</h3>
                        {journals.length === 0 ? (
                            <p className="no-data">No pending journals.</p>
                        ) : (
                            <div className="admin-list">
                                {journals.map(j => (
                                    <div key={j._id} className="admin-item">
                                        <div>
                                            <strong>{j.title}</strong>
                                            <div style={{ fontSize: 13, color: 'var(--light-text)' }}>by {j.author?.name || 'Unknown'} · {j.category}</div>
                                        </div>
                                        <div className="admin-actions">
                                            <button onClick={() => approveJournal(j._id)} className="btn-success">Approve</button>
                                            <button onClick={() => deleteJournal(j._id)} className="btn-error">Delete</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* FAQ Management */}
                    <div className="premium-card full-width">
                        <h3>FAQ Management</h3>
                        <form onSubmit={handleFaqSubmit} className="admin-form">
                            <div className="form-group">
                                <label>Question *</label>
                                <input type="text" value={faqForm.question} onChange={e => setFaqForm(p => ({ ...p, question: e.target.value }))} placeholder="Enter question" required />
                            </div>
                            <div className="form-group">
                                <label>Answer *</label>
                                <textarea value={faqForm.answer} onChange={e => setFaqForm(p => ({ ...p, answer: e.target.value }))} placeholder="Enter answer" rows={3} required />
                            </div>
                            <button type="submit" className="btn-primary">Add FAQ</button>
                        </form>
                        <div className="admin-list" style={{ marginTop: 20 }}>
                            {faqs.map(f => (
                                <div key={f._id} className="admin-item">
                                    <div><strong>{f.question}</strong></div>
                                    <button onClick={() => deleteFaq(f._id)} className="btn-error">Delete</button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* All Orders */}
                    <div className="premium-card full-width">
                        <h3>Product Orders</h3>
                        <div className="consultation-table">
                            <table>
                                <thead>
                                    <tr><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th></tr>
                                </thead>
                                <tbody>
                                    {orders.length === 0 ? (
                                        <tr><td colSpan={5} style={{ textAlign: 'center', color: '#94a3b8', padding: 20 }}>No orders yet</td></tr>
                                    ) : orders.map(o => (
                                        <tr key={o._id}>
                                            <td>{o.userId?.name || 'Customer'}<br /><span style={{ fontSize: 11, color: '#94a3b8' }}>{o.userId?.email}</span></td>
                                            <td style={{ fontSize: 12 }}>{o.items.map(i => `${i.productName} ×${i.quantity}`).join(', ')}</td>
                                            <td style={{ fontWeight: 700, color: '#C6A76A' }}>₹{o.totalAmount?.toLocaleString('en-IN')}</td>
                                            <td><span style={{ fontSize: 12, padding: '3px 8px', borderRadius: 12, background: o.status === 'paid' ? '#d1fae5' : '#fef3c7', color: o.status === 'paid' ? '#065f46' : '#78350f', fontWeight: 600 }}>{o.status}</span></td>
                                            <td style={{ fontSize: 12 }}>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* All Consultations */}
                    <div className="premium-card full-width">
                        <h3>All Consultations</h3>                        <div className="consultation-table">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Patient</th>
                                        <th>Doctor</th>
                                        <th>Type</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                        <th>Status</th>
                                        <th>Payment</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {consultations.map(c => (
                                        <tr key={c._id}>
                                            <td>{c.userId?.name || 'Patient'}</td>
                                            <td>{c.doctorId?.name || 'Doctor'}</td>
                                            <td className="capitalize">{c.consultationType}</td>
                                            <td>{c.date}</td>
                                            <td>{c.time}</td>
                                            <td><span className={`status-badge ${c.status}`} style={{ background: statusColor[c.status] + '22', color: statusColor[c.status] }}>{c.status}</span></td>
                                            <td><span style={{ fontSize: 12, color: c.paymentStatus === 'paid' ? '#10b981' : '#f59e0b' }}>{c.paymentStatus}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default AdminDashboard;
