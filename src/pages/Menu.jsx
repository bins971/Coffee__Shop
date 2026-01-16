import React, { useState, useEffect } from 'react';
import { Plus, Loader, Info } from 'lucide-react';
import { useCart } from '../context/CartContext';
import './Menu.css';

import CustomizationModal from '../components/CustomizationModal';

const Menu = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/products', { cache: 'no-store' });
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

    const handleAddClick = (product) => {
        if (product.category === 'hot' || product.category === 'iced') {
            setSelectedProduct(product);
            setIsCustomModalOpen(true);
        } else {
            addToCart(product);
        }
    };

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
                            {filteredProducts.map(product => {
                                const isUnavailable = !product.isActive || product.stock <= 0;

                                return (
                                    <div key={product.id} className={`menu-card ${isUnavailable ? 'unavailable' : ''}`}>
                                        <div className="card-image" style={{ backgroundImage: `url(${product.image})` }}>
                                            {isUnavailable && <div className="unavailable-overlay">Unavailable</div>}
                                        </div>
                                        <div className="card-details">
                                            <div className="card-header">
                                                <h3>{product.name}</h3>
                                                <span className="card-price">${product.price.toFixed(2)}</span>
                                            </div>
                                            <p className="card-desc">{product.description}</p>

                                            {product.stock > 0 && product.stock < 10 && product.isActive && (
                                                <p className="low-stock-msg"><Info size={14} /> Only {product.stock} left</p>
                                            )}

                                            <button
                                                className="add-to-cart-btn"
                                                onClick={() => !isUnavailable && handleAddClick(product)}
                                                disabled={isUnavailable}
                                            >
                                                <span>{isUnavailable ? 'Out of Stock' : 'Add to Cart'}</span>
                                                {!isUnavailable && <Plus size={18} />}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>

            <CustomizationModal
                product={selectedProduct}
                isOpen={isCustomModalOpen}
                onClose={() => setIsCustomModalOpen(false)}
                onAdd={addToCart}
            />
        </div>
    );
};

export default Menu;
