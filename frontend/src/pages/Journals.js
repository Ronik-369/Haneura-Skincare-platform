import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import API from '../services/api';
import '../styles/Journals.css';
import '../styles/LuxuryBackground.css';

const JournalsPage = () => {
    const [journals, setJournals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedJournal, setSelectedJournal] = useState(null);

    useEffect(() => {
        const fetchJournals = async () => {
            try {
                const { data } = await API.get('/journals');
                setJournals(data);
                setLoading(false);
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };
        fetchJournals();
    }, []);

    const openJournal = (journal) => {
        setSelectedJournal(journal);
        document.body.style.overflow = 'hidden';
    };

    const closeJournal = () => {
        setSelectedJournal(null);
        document.body.style.overflow = 'auto';
    };

    return (
        <div className="journals-page luxury-bg-page">
            <Navbar />
            
            {/* Single Luxury Background Orb */}
            <div className="luxury-bg-orb"></div>
            
            <div className="container">
                <header className="page-header">
                    <h4 className="luxury-text">CLINICAL INSIGHTS</h4>
                    <h1>Skincare <span>Journals</span></h1>
                    <p>Expert articles and research insights from our dermatology specialists.</p>
                </header>

                {loading ? (
                    <div className="loading">Retrieving medical archives...</div>
                ) : (
                    <div className="journals-grid">
                        {journals.length === 0 ? (
                            <div className="no-data premium-card">No clinical journals published yet.</div>
                        ) : (
                            journals.map((journal) => (
                                <div key={journal._id} className="journal-card premium-card">
                                    <div className="journal-meta">
                                        <span className="date">{new Date(journal.createdAt).toLocaleDateString()}</span>
                                        <span className="author">By {journal.author?.name || 'Clinical Expert'}</span>
                                    </div>
                                    <h3>{journal.title}</h3>
                                    <p>{journal.content.substring(0, 150)}...</p>
                                    <button
                                        className="read-more"
                                        onClick={() => openJournal(journal)}
                                    >
                                        Read Full Journal
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>

            {selectedJournal && (
                <div className="journal-modal-overlay" onClick={closeJournal}>
                    <div className="journal-modal premium-card" onClick={e => e.stopPropagation()}>
                        <button className="close-modal" onClick={closeJournal}>&times;</button>
                        <div className="modal-content">
                            <h4 className="luxury-text">{new Date(selectedJournal.createdAt).toLocaleDateString()}</h4>
                            <h2>{selectedJournal.title}</h2>
                            <p className="modal-author">Published by {selectedJournal.author?.name || 'Clinical Expert'}</p>
                            <hr />
                            <div className="journal-body">
                                {selectedJournal.content}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
};

export default JournalsPage;
