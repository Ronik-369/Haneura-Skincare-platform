import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './styles/global.css';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/user/UserDashboard';
import Questionnaire from './pages/user/Questionnaire';
import DoctorDashboard from './pages/doctor/DoctorDashboard';

import ProductsPage from './pages/Products';
import JournalsPage from './pages/Journals';
import FAQPage from './pages/FAQ';
import DoctorsPage from './pages/Doctors';
import BookConsultation from './pages/user/BookConsultation';
import SkinResult from './pages/SkinResult';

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

                {/* User Routes */}
                <Route path="/user/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
                <Route path="/user/questionnaire" element={<ProtectedRoute><Questionnaire /></ProtectedRoute>} />

                {/* Doctor Routes */}
                <Route path="/doctor/dashboard" element={<ProtectedRoute><DoctorDashboard /></ProtectedRoute>} />

                {/* Admin Routes */}
                <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            </Routes>
        </Router>
    );
}



export default App;
