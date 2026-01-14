import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Menu as MenuIcon, X, MapPin } from 'lucide-react';
import './Navbar.css';

import { useCart } from '../context/CartContext';

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const location = useLocation();
    const { toggleCart, cartItems } = useCart();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
            <div className="container navbar-content">
                <Link to="/" className="logo">
                    AURUM
                </Link>

                {/* Desktop Menu */}
                <div className="nav-links desktop-only">
                    <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Home</Link>
                    <Link to="/menu" className={location.pathname === '/menu' ? 'active' : ''}>Menu</Link>
                    <Link to="/locations" className={location.pathname === '/locations' ? 'active' : ''}>Locations</Link>
                </div>

                <div className="nav-actions">
                    <button className="icon-btn" aria-label="Locations">
                        <MapPin size={20} />
                    </button>
                    <button className="icon-btn cart-btn" aria-label="Cart" onClick={toggleCart}>
                        <ShoppingBag size={20} />
                        {cartItems.length > 0 && <span className="cart-badge">{cartItems.length}</span>}
                    </button>

                    <button
                        className="icon-btn mobile-only"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <X size={24} /> : <MenuIcon size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="mobile-menu">
                    <Link to="/" onClick={() => setMobileMenuOpen(false)}>Home</Link>
                    <Link to="/menu" onClick={() => setMobileMenuOpen(false)}>Menu</Link>
                    <Link to="/locations" onClick={() => setMobileMenuOpen(false)}>Locations</Link>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
