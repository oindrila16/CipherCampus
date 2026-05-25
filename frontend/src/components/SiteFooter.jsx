import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import StickerIcon from './StickerIcon';

const SiteFooter = ({ variant = 'auth' }) => {
    const year = new Date().getFullYear();
    const location = useLocation();
    const path = location.pathname;

    const authExtraLink =
        path === '/login'
            ? { to: '/register', label: 'Register' }
            : path === '/register'
              ? { to: '/login', label: 'Login' }
              : { to: '/login', label: 'Login' };

    return (
        <footer className={`site-footer site-footer--${variant}`}>
            <div className="site-footer__inner">
                <div className="site-footer__brand">
                    <StickerIcon type="security" size={18} className="sticker-icon--badge" decorative />
                    <span>CipherCampus</span>
                </div>
                <p className="site-footer__tagline">Secure academic collaboration · Encrypted vault · AI study help</p>
                <nav className="site-footer__links" aria-label="Footer">
                    <Link to="/privacy">Privacy</Link>
                    <span className="site-footer__dot" aria-hidden="true">·</span>
                    <Link to="/terms">Terms</Link>
                    <span className="site-footer__dot" aria-hidden="true">·</span>
                    <Link to="/help">Help</Link>
                    <span className="site-footer__dot" aria-hidden="true">·</span>
                    {variant === 'auth' ? (
                        <Link to={authExtraLink.to}>{authExtraLink.label}</Link>
                    ) : (
                        <Link to="/profile">Profile</Link>
                    )}
                </nav>
                <p className="site-footer__copy">© {year} CipherCampus. Built for safe campus teamwork.</p>
            </div>
        </footer>
    );
};

export default SiteFooter;
