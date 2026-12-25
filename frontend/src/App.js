import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './styles/global.css';
import API from './services/api';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ProductsPage from './pages/Products';
import JournalsPage from './pages/Journals';
import FAQPage from './pages/FAQ';
import DoctorsPage from './pages/Doctors';
import SkinResult from './pages/SkinResult';

// User pages
import UserDashboard from './pages/user/UserDashboard';
import Questionnaire from './pages/user/Questionnaire';
import BookConsultation from './pages/user/BookConsultation';

// Doctor pages
import DoctorDashboard from './pages/doctor/DoctorDashboard';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';

// Ping the backend as soon as the app loads so Render's free-tier
// server starts waking up before the user even reaches the login page.
// Runs once silently — errors are ignored (server may still be cold).
API.get('/').catch(() => {});

const ProtectedRoute = ({ children }) => {
    const userInfo = localStorage.getItem('userInfo');
    return userInfo ? children : <Navigate to="/login" replace />;
};

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/doctors" element={<DoctorsPage />} />
                <Route path="/journals" element={<JournalsPage />} />
                <Route path="/faq" element={<FAQPage />} />
                <Route path="/skin-result" element={<SkinResult />} />
                <Route path="/user/book-consultation/:doctorId" element={<BookConsultation />} />

                {/* Protected User Routes */}
                <Route path="/user/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
                <Route path="/user/questionnaire" element={<ProtectedRoute><Questionnaire /></ProtectedRoute>} />

                {/* Protected Doctor Routes */}
                <Route path="/doctor/dashboard" element={<ProtectedRoute><DoctorDashboard /></ProtectedRoute>} />

                {/* Protected Admin Routes */}
                <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            </Routes>
        </Router>
    );
}

export default App;
