import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Navbar.css';

const Navbar = () => {
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const [menuOpen, setMenuOpen] = useState(false);

    const logoutHandler = () => {
        localStorage.removeItem('userInfo');
        setMenuOpen(false);
        navigate('/');
    };

    const closeMenu = () => setMenuOpen(false);

    const dashboardPath = userInfo ? `/${userInfo.role.toLowerCase()}/dashboard` : '/login';

    return (
        <>
            <nav className="navbar glass-effect">
                <div className="container nav-content">
                    <Link to="/" className="nav-logo" onClick={closeMenu}>
                        Haneura <span>Skin</span>
                    </Link>

                    {/* Desktop links */}
                    <div className="nav-links">
                        <Link to="/" className="nav-link-item">Home</Link>
                        <Link to="/products" className="nav-link-item">Products</Link>
                        <Link to="/doctors" className="nav-link-item">Doctors</Link>
                        <Link to="/journals" className="nav-link-item">Journals</Link>
                        <Link to="/faq" className="nav-link-item">FAQ</Link>
                        {userInfo ? (
                            <>
                                <Link to={dashboardPath} className="btn-dashboard">Dashboard</Link>
                                <button onClick={logoutHandler} className="btn-logout">Logout</button>
                            </>
                        ) : (
                            <Link to="/login" className="btn-login">Login</Link>
                        )}
                    </div>

                    {/* Hamburger */}
                    <button
                        className={`nav-hamburger ${menuOpen ? 'open' : ''}`}
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Toggle menu"
                    >
                        <span /><span /><span />
                    </button>
                </div>
            </nav>

            {/* Mobile menu */}
            <div className={`nav-mobile-menu ${menuOpen ? 'open' : ''}`}>
                <Link to="/" onClick={closeMenu}>Home</Link>
                <Link to="/products" onClick={closeMenu}>Products</Link>
                <Link to="/doctors" onClick={closeMenu}>Doctors</Link>
                <Link to="/journals" onClick={closeMenu}>Journals</Link>
                <Link to="/faq" onClick={closeMenu}>FAQ</Link>
                {userInfo ? (
                    <>
                        <Link to={dashboardPath} className="mobile-dashboard" onClick={closeMenu}>Dashboard</Link>
                        <button onClick={logoutHandler} className="mobile-logout">Logout</button>
                    </>
                ) : (
                    <Link to="/login" onClick={closeMenu}>Login</Link>
                )}
            </div>

            {/* Overlay to close menu */}
            {menuOpen && (
                <div
                    onClick={closeMenu}
                    style={{ position: 'fixed', inset: 0, zIndex: 998, background: 'transparent' }}
                />
            )}
        </>
    );
};

export default Navbar;
