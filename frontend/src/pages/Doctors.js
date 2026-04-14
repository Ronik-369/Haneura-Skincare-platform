import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API from '../services/api';
import '../styles/Doctors.css';
import '../styles/LuxuryBackground.css';

const DoctorsPage = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const { data } = await API.get('/doctors');
                setDoctors(data);
                setLoading(false);
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };
        fetchDoctors();
    }, []);

    return (
        <div className="doctors-page luxury-bg-page">
            <Navbar />
            
            {/* Single Luxury Background Orb */}
            <div className="luxury-bg-orb"></div>
            
            <div className="container">
                <header className="page-header">
                    <h4 className="luxury-text">EXPERT DERMATOLOGISTS</h4>
                    <h1>Our <span>Specialists</span></h1>
                    <p>Consult with certified dermatologists for personalized skincare guidance and treatment plans.</p>
                </header>

                {loading ? (
                    <div className="loading">Consulting our medical directory...</div>
                ) : (
                    <div className="doctors-grid">
                        {doctors.map((doctor) => (
                            <div key={doctor._id} className="doctor-card premium-card">
                                <div className="doctor-image">
                                    <img src={doctor.profileImage} alt={doctor.name} />
                                </div>
                                <div className="doctor-info">
                                    <h3>{doctor.name}</h3>
                                    <p className="specialization">{doctor.specialization}</p>
                                    <div className="doctor-details">
                                        <span><strong>Exp:</strong> {doctor.experience} Years</span>
                                        <span><strong>Location:</strong> {doctor.clinicAddress}</span>
                                    </div>
                                    <Link to={`/user/book-consultation/${doctor._id}`} className="btn-primary w-100 text-center" style={{ display: 'block' }}>
                                        Book Consultation
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <Footer />
        </div>
    );
};

export default DoctorsPage;
