import React from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero">
                <div className="hero-content container">
                    <span className="hero-subtitle">The Art of Coffee</span>
                    <h1 className="hero-title">Experience <br /> <span className="text-gold">Perfection</span> in Every Cup</h1>
                    <p className="hero-description">
                        Artisan roasted beans, passionately brewed for the coffee connoisseur.
                        Discover the taste of true craftsmanship.
                    </p>
                    <div className="hero-actions">
                        <Link to="/menu" className="btn btn-primary">
                            Order Now
                        </Link>
                        <Link to="/story" className="btn btn-outline">
                            Our Story
                        </Link>
                    </div>
                </div>
                <div className="hero-image">
                    {/* We'll use a placeholder or decorative background here */}
                </div>
            </section>

            {/* Bestsellers Preview */}
            <section className="section bestsellers">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">Curated Favorites</h2>
                        <Link to="/menu" className="view-all">View Menu <ArrowRight size={16} /></Link>
                    </div>

                    <div className="products-grid">
                        {[1, 2, 3].map((item) => (
                            <div key={item} className="product-card">
                                <div className="product-image-placeholder"></div>
                                <div className="product-info">
                                    <h3>Signature Latte</h3>
                                    <p>Rich espresso with velvety microfoam</p>
                                    <div className="product-bottom">
                                        <span className="price">$4.50</span>
                                        <button className="add-btn">+</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
