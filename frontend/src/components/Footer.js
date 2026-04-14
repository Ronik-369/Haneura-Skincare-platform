import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container footer-grid">
                <div className="footer-info">
                    <Link to="/" className="nav-logo">Haneura <span>Skin</span></Link>
                    <p>Luxury digital dermatology platforms for clinical results at home. Redefining your skin health journey.</p>
                </div>
                <div className="footer-links">
                    <h4>Platform</h4>
                    <Link to="/products">Clinical Products</Link>
                    <Link to="/doctors">Our Specialists</Link>
                    <Link to="/journals">Medical Journals</Link>
                </div>
                <div className="footer-links">
                    <h4>Support</h4>
                    <Link to="/faq">FAQ</Link>
                    <Link to="/contact">Contact Us</Link>
                    <Link to="/privacy">Privacy Policy</Link>
                </div>
                <div className="footer-contact">
                    <h4>Visit Us</h4>
                    <p>123 Luxury Avenue<br />Beverly Hills, CA 90210</p>
                    <p>contact@haneura.com</p>
                    <div className="footer-subscribe">
                        <span>Stay informed on clinical launches</span>
                        <form onSubmit={(e) => e.preventDefault()}>
                            <input type="email" placeholder="Enter your email" />
                            <button type="submit">Subscribe</button>
                        </form>
                    </div>
                </div>
            </div>
            <div className="footer-bottom container">
                <p>&copy; {new Date().getFullYear()} Haneura. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;
