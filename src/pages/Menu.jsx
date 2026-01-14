import React, { useState, useEffect } from 'react';
import { Plus, Loader } from 'lucide-react';
import { useCart } from '../context/CartContext';
import './Menu.css';

const Menu = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/products');
                const data = await response.json();
                setProducts(data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching products:', error);
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const filteredProducts = filter === 'all'
        ? products
        : products.filter(product => product.category === filter);

    return (
        <div className="menu-page">
            <div className="menu-header">
                <div className="container">
                    <h1>Our Menu</h1>
                    <p>Carefully curated for every palate.</p>
                </div>
            </div>

            <div className="container menu-content">
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
                        <Loader className="animate-spin" size={48} color="var(--color-accent-gold)" />
                    </div>
                ) : (
                    <>
                        <div className="filter-tabs">
                            <button
                                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                                onClick={() => setFilter('all')}
                            >
                                All
                            </button>
                            <button
                                className={`filter-btn ${filter === 'hot' ? 'active' : ''}`}
                                onClick={() => setFilter('hot')}
                            >
                                Hot Coffee
                            </button>
                            <button
                                className={`filter-btn ${filter === 'iced' ? 'active' : ''}`}
                                onClick={() => setFilter('iced')}
                            >
                                Iced Coffee
                            </button>
                            <button
                                className={`filter-btn ${filter === 'food' ? 'active' : ''}`}
                                onClick={() => setFilter('food')}
                            >
                                Food
                            </button>
                        </div>

                        <div className="menu-grid">
                            {filteredProducts.map(product => (
                                <div key={product.id} className="menu-card">
                                    <div className="card-image" style={{ backgroundImage: `url(${product.image})` }}></div>
                                    <div className="card-details">
                                        <div className="card-header">
                                            <h3>{product.name}</h3>
                                            <span className="card-price">${product.price.toFixed(2)}</span>
                                        </div>
                                        <p className="card-desc">{product.description}</p>
                                        <button className="add-to-cart-btn" onClick={() => addToCart(product)}>
                                            <span>Add to Cart</span>
                                            <Plus size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Menu;
