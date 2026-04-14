import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { postSkinAnalysis } from '../../services/api';
import '../../styles/Questionnaire.css';
import '../../styles/LuxuryBackground.css';

const Questionnaire = () => {
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [selectedOption, setSelectedOption] = useState(null);
    const navigate = useNavigate();

    const questions = [
        {
            id: 'q1',
            question: 'How would you describe your skin\'s natural texture?',
            options: ['Smooth and even', 'Rough and flaky', 'Greasy or slick', 'Uneven with enlarged pores'],
            icon: '✨'
        },
        {
            id: 'q2',
            question: 'How does your skin react to a new clinical product?',
            options: ['Rarely reacts', 'Frequently red or irritated', 'Slight tingling initially', 'Extremely sensitive'],
            icon: '🧪'
        },
        {
            id: 'q3',
            question: 'What is your primary skin health concern?',
            options: ['Active Acne/Breakouts', 'Fine lines and aging', 'Hyperpigmentation/Dark spots', 'Dehydration and dullness'],
            icon: '🎯'
        },
        {
            id: 'q4',
            question: 'How often do you apply professional-grade SPF?',
            options: ['Multiple times daily', 'Once daily', 'Occasionally', 'Rarely'],
            icon: '☀️'
        },
        {
            id: 'q5',
            question: 'How does your skin feel by mid-afternoon?',
            options: ['Tight and uncomfortable', 'Oily all over', 'Oily only in the T-zone', 'Balanced and comfortable'],
            icon: '⏰'
        },
        {
            id: 'q6',
            question: 'Do you currently use any prescription-strength retinoids?',
            options: ['Yes, daily', 'Yes, few times a week', 'No, never', 'I used to in the past'],
            icon: '💊'
        },
        {
            id: 'q7',
            question: 'How would you describe your pore size around the nose and forehead?',
            options: ['Nearly invisible', 'Visible but not enlarged', 'Enlarged and prone to congestion', 'Very large and visible'],
            icon: '🔍'
        },
        {
            id: 'q8',
            question: 'How quickly does your skin heal from a minor blemish?',
            options: ['Within 2-3 days', 'Takes a week or more', 'Leaves a dark mark for weeks', 'Heals but remains red'],
            icon: '⚡'
        },
        {
            id: 'q9',
            question: 'Which environment describes your typical daily exposure?',
            options: ['Air-conditioned office', 'High humidity/Outdoors', 'Dry/Cold climate', 'High pollution urban area'],
            icon: '🌍'
        },
        {
            id: 'q10',
            question: 'What is your current level of skin hydration?',
            options: ['Very hydrated', 'Slightly dehydrated', 'Chronically dry', 'Oily surface but feels tight'],
            icon: '💧'
        }
    ];

    const handleOption = async (option, index) => {
        setSelectedOption(index);
        
        // Add a small delay for visual feedback
        setTimeout(async () => {
            const newAnswers = { ...answers, [questions[step].id]: option };
            setAnswers(newAnswers);

            if (step < questions.length - 1) {
                setStep(step + 1);
                setSelectedOption(null);
            } else {
                setLoading(true);
                setError(null);
                try {
                    const { data } = await postSkinAnalysis(newAnswers);
                    navigate('/skin-result', {
                        state: {
                            skinProfile: data.skinProfile,
                            recommendations: data.recommendations,
                        },
                    });
                } catch (err) {
                    const message =
                        err.response?.data?.message || 'Failed to analyse your skin. Please try again.';
                    setError(message);
                    setLoading(false);
                    setSelectedOption(null);
                }
            }
        }, 300);
    };

    const goBack = () => {
        if (step > 0) {
            setStep(step - 1);
            setSelectedOption(null);
        }
    };

    return (
        <div className="questionnaire-page luxury-bg-page">
            <div className="luxury-bg-orb"></div>
            <Navbar />
            
            <div className="questionnaire-container">
                <div className="question-card premium-card">
                    {/* Enhanced Progress Section */}
                    <div className="progress-section">
                        <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${((step + 1) / questions.length) * 100}%` }}>
                                <div className="progress-glow"></div>
                            </div>
                        </div>
                        <div className="progress-info">
                            <span className="step-counter">STEP {step + 1} OF {questions.length}</span>
                            <span className="progress-percentage">{Math.round(((step + 1) / questions.length) * 100)}%</span>
                        </div>
                    </div>

                    {/* Enhanced Header */}
                    <header className="question-header">
                        <div className="header-icon">
                            <span className="question-emoji">{questions[step]?.icon}</span>
                        </div>
                        <div className="header-badge">
                            <span>CLINICAL EXCELLENCE</span>
                        </div>
                        <h1 className="assessment-title">Clinical Skin Assessment</h1>
                        <p className="assessment-subtitle">
                            Our specialists use these metrics to determine your optimal dermatological regimen.
                        </p>
                    </header>

                    {/* Enhanced Question Body */}
                    <div className="question-body">
                        {loading ? (
                            <div className="loading-state">
                                <div className="loading-spinner">
                                    <div className="spinner-ring"></div>
                                    <div className="spinner-ring"></div>
                                    <div className="spinner-ring"></div>
                                </div>
                                <h3>Analysing Your Skin Profile</h3>
                                <p>Processing your responses with clinical precision...</p>
                            </div>
                        ) : (
                            <>
                                {error && (
                                    <div className="error-state">
                                        <div className="error-icon">⚠️</div>
                                        <p className="error-text">{error}</p>
                                        <button onClick={() => setError(null)} className="retry-btn">Try Again</button>
                                    </div>
                                )}
                                
                                <div className="question-content">
                                    <h2 className="question-text">{questions[step].question}</h2>
                                    
                                    <div className="options-container">
                                        {questions[step].options.map((opt, i) => (
                                            <button 
                                                key={i} 
                                                onClick={() => handleOption(opt, i)} 
                                                className={`option-btn ${selectedOption === i ? 'selected' : ''}`}
                                                disabled={selectedOption !== null}
                                            >
                                                <div className="option-content">
                                                    <span className="option-text">{opt}</span>
                                                    <div className="option-indicator">
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                            <polyline points="9,18 15,12 9,6"></polyline>
                                                        </svg>
                                                    </div>
                                                </div>
                                                <div className="option-ripple"></div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Navigation */}
                                <div className="question-navigation">
                                    {step > 0 && (
                                        <button onClick={goBack} className="nav-btn back-btn">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <polyline points="15,18 9,12 15,6"></polyline>
                                            </svg>
                                            Previous
                                        </button>
                                    )}
                                    <div className="nav-spacer"></div>
                                    <div className="question-indicator">
                                        Question {step + 1} of {questions.length}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Questionnaire;
