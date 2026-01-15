import React, { useState, useEffect } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './Home.css';

const Home = () => {
    const [bestsellers, setBestsellers] = useState([]);
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchBestsellers = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/products');
                const data = await response.json();
                setBestsellers(data.slice(0, 3));
            } catch (error) {
                console.error('Error fetching bestsellers:', error);
            }
        };

        fetchBestsellers();
    }, []);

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
                    </div>
                </div>
                <div className="hero-image">
                    { }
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
                        {bestsellers.map((product) => (
                            <div key={product._id} className="product-card">
                                <div
                                    className="product-image-placeholder"
                                    style={{ backgroundImage: `url(${product.image})`, backgroundColor: 'transparent' }}
                                ></div>
                                <div className="product-info">
                                    <h3>{product.name}</h3>
                                    <p>{product.description}</p>
                                    <div className="product-bottom">
                                        <span className="price">${product.price.toFixed(2)}</span>
                                        <button
                                            className="home-add-btn"
                                            onClick={() => addToCart(product)}
                                            disabled={product.stock <= 0 || !product.isActive}
                                        >
                                            <Plus size={18} />
                                        </button>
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
