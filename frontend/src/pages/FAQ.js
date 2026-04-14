import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API from '../services/api';
import '../styles/FAQ.css';
import '../styles/LuxuryBackground.css';

const FAQPage = () => {
    const [faqs, setFaqs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFaqs = async () => {
            try {
                const { data } = await API.get('/faqs');
                setFaqs(data);
                setLoading(false);
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };
        fetchFaqs();
    }, []);

    const [activeIndex, setActiveIndex] = useState(null);

    return (
        <div className="faq-page luxury-bg-page">
            <Navbar />
            
            {/* Single Luxury Background Orb */}
            <div className="luxury-bg-orb"></div>
            
            <div className="container">
                <header className="page-header">
                    <h4 className="luxury-text">SUPPORT CENTER</h4>
                    <h1>Frequently Asked <span>Questions</span></h1>
                    <p>Find answers to common questions about our skincare products and services.</p>
                </header>

                {loading ? (
                    <div className="loading">Locating records...</div>
                ) : (
                    <div className="faq-list">
                        {faqs.map((faq, index) => (
                            <div
                                key={faq._id}
                                className={`faq-item premium-card ${activeIndex === index ? 'active' : ''}`}
                                onClick={() => setActiveIndex(activeIndex === index ? null : index)}
                            >
                                <div className="faq-question">
                                    <h3>{faq.question}</h3>
                                    <span className="icon">{activeIndex === index ? '−' : '+'}</span>
                                </div>
                                {activeIndex === index && (
                                    <div className="faq-answer">
                                        <p>{faq.answer}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <Footer />
        </div>
    );
};

export default FAQPage;
