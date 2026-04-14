import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import '../styles/SkinResult.css';
import '../styles/LuxuryBackground.css';

const SkinResult = () => {
    const location = useLocation();
    const navigate = useNavigate();

    if (!location.state) {
        navigate('/user/questionnaire', { replace: true });
        return null;
    }

    const { skinProfile, recommendations } = location.state;
    const { skinType, concerns = [], confidence = 0 } = skinProfile || {};
    const { products = [], doctors = [], journals = [] } = recommendations || {};

    const topDoctors = doctors.slice(0, 3);
    const topJournals = journals.slice(0, 3);

    return (
        <div className="skin-result-page luxury-bg-page">
            <div className="luxury-bg-orb"></div>
            <Navbar />
            <div className="container">

                {/* Hero */}
                <header className="result-header">
                    <h4 className="luxury-text">Your Analysis</h4>
                    <h1>Skin Intelligence <span className="highlight-gold">Report</span></h1>
                    <p>Based on your clinical assessment, here is your personalised skin profile and recommendations.</p>
                </header>

                {/* Skin Profile Card */}
                <section className="skin-profile-card">
                    <div className="profile-card-inner">
                        <div className="profile-main">
                            <div className="skin-type-badge">
                                <span className="skin-type-label">Skin Type</span>
                                <span className="skin-type-value">{skinType}</span>
                            </div>

                            {concerns.length > 0 && (
                                <div className="concerns-section">
                                    <h4>Detected Concerns</h4>
                                    <div className="concern-tags">
                                        {concerns.map((concern, i) => (
                                            <span key={i} className="concern-pill">{concern}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="confidence-section">
                            <div className="confidence-header">
                                <span className="confidence-label">Analysis Confidence</span>
                                <span className="confidence-value">{confidence}%</span>
                            </div>
                            <div className="confidence-track">
                                <div
                                    className="confidence-fill"
                                    style={{ width: `${confidence}%` }}
                                    role="progressbar"
                                    aria-valuenow={confidence}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-label={`Analysis confidence: ${confidence}%`}
                                />
                            </div>
                            <p className="confidence-note">
                                Confidence reflects the consistency of your answers across related clinical indicators.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Recommended Products */}
                {products.length > 0 && (
                    <section className="result-section">
                        <div className="section-heading">
                            <h4 className="luxury-text">Formulated For You</h4>
                            <h2>Recommended <span className="highlight-gold">Products</span></h2>
                        </div>
                        <div className="products-result-grid">
                            {products.map((product) => (
                                <div key={product._id} className="result-product-card premium-card">
                                    {product.image && (
                                        <div className="result-product-image">
                                            <img src={product.image} alt={product.productName} />
                                        </div>
                                    )}
                                    <div className="result-product-info">
                                        <span className="result-skin-tag">{product.skinType}</span>
                                        <h3>{product.productName}</h3>
                                        <p>{product.description}</p>
                                        <span className="result-price">
                                            ₹{new Intl.NumberFormat('en-IN').format(product.price)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Recommended Doctors */}
                {topDoctors.length > 0 && (
                    <section className="result-section">
                        <div className="section-heading">
                            <h4 className="luxury-text">Matched Specialists</h4>
                            <h2>Recommended <span className="highlight-gold">Doctors</span></h2>
                        </div>
                        <div className="doctors-result-grid">
                            {topDoctors.map((doctor) => (
                                <div key={doctor._id} className="result-doctor-card premium-card">
                                    {doctor.profileImage && (
                                        <div className="result-doctor-image">
                                            <img src={doctor.profileImage} alt={doctor.name} />
                                        </div>
                                    )}
                                    <div className="result-doctor-info">
                                        <h3>{doctor.name}</h3>
                                        <p className="result-specialization">{doctor.specialization}</p>
                                        <div className="result-doctor-meta">
                                            <span>{doctor.experience} yrs experience</span>
                                            {doctor.clinicAddress && <span>{doctor.clinicAddress}</span>}
                                        </div>
                                        <Link
                                            to={`/user/book-consultation/${doctor._id}`}
                                            className="btn-book-consultation"
                                        >
                                            Book Consultation
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Recommended Journals */}
                {topJournals.length > 0 && (
                    <section className="result-section">
                        <div className="section-heading">
                            <h4 className="luxury-text">Clinical Reading</h4>
                            <h2>Recommended <span className="highlight-gold">Journals</span></h2>
                        </div>
                        <div className="journals-result-grid">
                            {topJournals.map((journal) => (
                                <div key={journal._id} className="result-journal-card premium-card">
                                    <div className="result-journal-info">
                                        {journal.category && (
                                            <span className="journal-category-tag">{journal.category}</span>
                                        )}
                                        <h3>{journal.title}</h3>
                                        <p className="journal-excerpt">
                                            {journal.content?.slice(0, 160)}{journal.content?.length > 160 ? '…' : ''}
                                        </p>
                                        <div className="journal-meta">
                                            <span className="journal-author">
                                                {journal.author?.name || 'Haneura Specialist'}
                                            </span>
                                            <span className="journal-date">
                                                {new Date(journal.createdAt).toLocaleDateString('en-IN', {
                                                    year: 'numeric', month: 'short', day: 'numeric'
                                                })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* CTA */}
                <div className="result-cta">
                    <Link to="/user/questionnaire" className="btn-retake">Retake Assessment</Link>
                    <Link to="/doctors" className="btn-browse-doctors">Browse All Specialists</Link>
                </div>

            </div>
            <Footer />
        </div>
    );
};

export default SkinResult;
