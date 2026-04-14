import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import '../styles/Landing.css';
import heroImage from '../assets/images/main-hero-image.jpeg';

const Landing = () => {
    useEffect(() => {
        const reveal = () => {
            const reveals = document.querySelectorAll('.reveal-scroll');
            for (let i = 0; i < reveals.length; i++) {
                const windowHeight = window.innerHeight;
                const elementTop = reveals[i].getBoundingClientRect().top;
                if (elementTop < windowHeight - 150) {
                    reveals[i].classList.add('active');
                }
            }
        };
        window.addEventListener('scroll', reveal);
        reveal();
        return () => window.removeEventListener('scroll', reveal);
    }, []);

    return (
        <div className="landing-page">
            <Navbar />

            <header className="hero-section">
                <div className="container hero-grid">
                    <div className="hero-left">
                        <h1 className="hero-title">
                            Radiate of <br />
                            <span className="highlight-gold">Confidence</span> in <br />
                            Your Skin
                        </h1>
                        <p className="hero-description">
                            Feel confident with healthy, radiant skin. Our approach enhances your natural beauty.
                        </p>

                        <div className="hero-members">
                            <div className="avatars">
                                <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&auto=format&fit=crop&q=80" alt="Member" className="avatar" />
                                <img src="https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80&h=80&auto=format&fit=crop&q=80" alt="Member" className="avatar" />
                                <img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&auto=format&fit=crop&q=80" alt="Member" className="avatar" />
                            </div>
                            <span className="members-text">5.6K Members</span>
                        </div>

                        <div className="hero-cta-group">
                            <Link to="/products" className="btn-explore">EXPLORE MORE</Link>
                            <span className="icon-btn dark-btn">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>
                            </span>
                        </div>
                    </div>

                    <div className="hero-right">
                        <div className="hero-image-shell">
                            <div className="hero-image-container">
                                <img src={heroImage} alt="Radiant skin beauty" className="hero-main-image" />
                                <div className="hero-pills">
                                    <span className="pill">BEAUTY &amp; CARE</span>
                                    <span className="pill">SUN CARE &amp; HAIR CARE</span>
                                    <span className="pill">PRODUCT &amp; REVIEW</span>
                                </div>
                            </div>
                        </div>
                        <Link to="/products" className="floating-card">
                            <div className="floating-card-content">
                                <h4>Top-Selling Product</h4>
                                <p>Our most loved product, trusted for visible results.</p>
                            </div>
                            <span className="floating-card-arrow">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline>
                                </svg>
                            </span>
                        </Link>
                    </div>
                </div>
            </header>

            <section className="features container">
                <div className="features-header reveal-scroll">
                    <h2 className="section-title">Our <span className="highlight-gold">Premium</span> Features</h2>
                    <div className="features-divider"></div>
                    <p className="section-subtitle">Precision dermatology meets personalized skincare intelligence</p>
                </div>

                <div className="features-grid">
                    <div className="feature-card reveal-scroll delay-1">
                        <div className="card-inner">
                            <div className="icon">
                                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
                                </svg>
                            </div>
                            <h3>Skin Intelligence</h3>
                            <p>Advanced skin analysis using detailed questionnaires to identify your unique skin profile.</p>
                        </div>
                        <div className="card-footer"><p>Precision begins with understanding.</p></div>
                    </div>

                    <div className="feature-card reveal-scroll delay-2">
                        <div className="card-inner">
                            <div className="icon">
                                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                                </svg>
                            </div>
                            <h3>Dermatologist Care</h3>
                            <p>Consult certified dermatologists online or visit their clinic for expert treatment guidance.</p>
                        </div>
                        <div className="card-footer"><p>Expert care. Trusted science.</p></div>
                    </div>

                    <div className="feature-card reveal-scroll delay-3">
                        <div className="card-inner">
                            <div className="icon">
                                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
                                </svg>
                            </div>
                            <h3>Personalized Routine</h3>
                            <p>Receive skincare recommendations and products tailored specifically to your skin.</p>
                        </div>
                        <div className="card-footer"><p>Your skin. Your protocol.</p></div>
                    </div>
                </div>
            </section>

            <section className="luxury-experience container reveal-scroll">
                <div className="luxury-content">
                    <h4 className="luxury-text">THE HANEURA PHILOSOPHY</h4>
                    <h2>Restoring Your <span>Skin's Legacy</span></h2>
                    <p>We believe skin health is a lifelong investment. Our specialized protocols are designed to reverse chronological damage and fortify your skin's natural resilience.</p>
                    <ul className="luxury-list">
                        <li><span>01</span> Expert-validated clinical protocols</li>
                        <li><span>02</span> Personalized prescription-grade regimens</li>
                        <li><span>03</span> Professional-grade diagnostic accuracy</li>
                    </ul>
                </div>
                <div className="luxury-image">
                    <img src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&auto=format&fit=crop&q=80" alt="Clinical Luxury Treatment" />
                </div>
            </section>

            <section className="trending-products container reveal-scroll">
                <h4 className="luxury-text text-center">CURATED COLLECTION</h4>
                <h2 className="text-center">Featured <span>Formulations</span></h2>
                <div className="products-grid">
                    <Link to="/products" className="product-card">
                        <div className="product-image-wrapper">
                            <img src="https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop&q=80" alt="Vitamin C Serum" />
                            <div className="product-overlay">
                                <span className="view-product">View Product</span>
                            </div>
                        </div>
                        <div className="product-content">
                            <h3>Haneura Elixir</h3>
                            <p>15% Vitamin C + Polypeptide Complex</p>
                            <div className="product-footer">
                                <span className="price">₹7,500</span>
                                <div className="product-arrow">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="7" y1="17" x2="17" y2="7"></line>
                                        <polyline points="7 7 17 7 17 17"></polyline>
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </Link>
                    <Link to="/products" className="product-card">
                        <div className="product-image-wrapper">
                            <img src="https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=800&auto=format&fit=crop&q=80" alt="Night Repair Cream" />
                            <div className="product-overlay">
                                <span className="view-product">View Product</span>
                            </div>
                        </div>
                        <div className="product-content">
                            <h3>Midnight Restore</h3>
                            <p>Plant-derived Retinol + Ceramide III</p>
                            <div className="product-footer">
                                <span className="price">₹10,200</span>
                                <div className="product-arrow">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="7" y1="17" x2="17" y2="7"></line>
                                        <polyline points="7 7 17 7 17 17"></polyline>
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </Link>
                    <Link to="/products" className="product-card">
                        <div className="product-image-wrapper">
                            <img src="https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80" alt="Balancing Cleanser" />
                            <div className="product-overlay">
                                <span className="view-product">View Product</span>
                            </div>
                        </div>
                        <div className="product-content">
                            <h3>Purified Essence</h3>
                            <p>Clinical Microbiome Balancing Cleanser</p>
                            <div className="product-footer">
                                <span className="price">₹5,800</span>
                                <div className="product-arrow">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="7" y1="17" x2="17" y2="7"></line>
                                        <polyline points="7 7 17 7 17 17"></polyline>
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </Link>
                </div>
            </section>

            <section className="expert-panel container reveal-scroll">
                <div className="specialist-access-card">
                    <div className="specialist-background">
                        <div className="floating-elements">
                            <div className="element element-1"></div>
                            <div className="element element-2"></div>
                            <div className="element element-3"></div>
                        </div>
                    </div>
                    
                    <div className="specialist-content">
                        <div className="specialist-badge">
                            <span className="badge-icon">✨</span>
                            <span>CLINICAL EXCELLENCE</span>
                        </div>
                        
                        <h2 className="specialist-title">
                            Direct Specialist <span className="gradient-text">Access</span>
                        </h2>
                        
                        <p className="specialist-description">
                            Bypass traditional wait times. Consult directly with the industry's leading 
                            dermatologists for personalized medical guidance and prescription regimens.
                        </p>
                        
                        <div className="specialist-features">
                            <div className="feature-item">
                                <div className="feature-icon">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                                    </svg>
                                </div>
                                <span>Instant Consultations</span>
                            </div>
                            <div className="feature-item">
                                <div className="feature-icon">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M9 12l2 2 4-4"/>
                                        <circle cx="12" cy="12" r="10"/>
                                    </svg>
                                </div>
                                <span>Certified Experts</span>
                            </div>
                            <div className="feature-item">
                                <div className="feature-icon">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                                    </svg>
                                </div>
                                <span>Premium Care</span>
                            </div>
                        </div>
                        
                        <div className="specialist-cta">
                            <Link to="/doctors" className="btn-specialist">
                                <span>Explore Directory</span>
                                <div className="btn-arrow">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <line x1="7" y1="17" x2="17" y2="7"></line>
                                        <polyline points="7 7 17 7 17 17"></polyline>
                                    </svg>
                                </div>
                            </Link>
                            
                            <div className="specialist-stats">
                                <div className="stat">
                                    <span className="stat-number">50+</span>
                                    <span className="stat-label">Specialists</span>
                                </div>
                                <div className="stat">
                                    <span className="stat-number">24/7</span>
                                    <span className="stat-label">Available</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="specialist-visual">
                        <div className="visual-container">
                            <div className="doctor-avatar">
                                <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&auto=format&fit=crop&q=80" alt="Dr. Sarah Johnson" />
                                <div className="avatar-badge">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M9 12l2 2 4-4"/>
                                        <circle cx="12" cy="12" r="10"/>
                                    </svg>
                                </div>
                            </div>
                            
                            <div className="consultation-card">
                                <div className="card-header">
                                    <div className="status-indicator"></div>
                                    <span>Live Consultation</span>
                                </div>
                                <div className="card-content">
                                    <p>Dr. Sarah Johnson</p>
                                    <span>Cosmetic Dermatology</span>
                                </div>
                            </div>
                            
                            <div className="floating-stats">
                                <div className="stat-card">
                                    <span className="stat-value">98%</span>
                                    <span className="stat-text">Success Rate</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default Landing;
