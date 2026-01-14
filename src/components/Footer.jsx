import React from 'react';
import { Instagram, Facebook, Twitter, MapPin, Mail, Phone } from 'lucide-react';
import './Footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-content">
                    <div className="footer-brand">
                        <h2 className="footer-logo">AURUM</h2>
                        <p className="footer-desc">
                            Experience the art of coffee. Ethically sourced, carefully roasted, and passionately brewed.
                        </p>
                        <div className="social-links">
                            <a href="#" aria-label="Instagram"><Instagram size={20} /></a>
                            <a href="#" aria-label="Facebook"><Facebook size={20} /></a>
                            <a href="#" aria-label="Twitter"><Twitter size={20} /></a>
                        </div>
                    </div>

                    <div className="footer-links">
                        <h3>Explore</h3>
                        <ul>
                            <li><a href="/">Home</a></li>
                            <li><a href="/menu">Our Menu</a></li>
                            <li><a href="/story">Our Story</a></li>
                            <li><a href="/locations">Locations</a></li>
                        </ul>
                    </div>

                    <div className="footer-contact">
                        <h3>Visit Us</h3>
                        <ul>
                            <li>
                                <MapPin size={16} />
                                <span>123 Roast Ave, Coffee City</span>
                            </li>
                            <li>
                                <Phone size={16} />
                                <span>(555) 123-4567</span>
                            </li>
                            <li>
                                <Mail size={16} />
                                <span>hello@aurumcoffee.com</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>&copy; {new Date().getFullYear()} Aurum Coffee. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
