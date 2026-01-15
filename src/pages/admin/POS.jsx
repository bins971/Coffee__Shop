import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, LogOut, TrendingUp, LayoutGrid, Trash2, Plus, Minus, CreditCard, Package, ShoppingBag } from 'lucide-react';
import './POS.css';

const POS = () => {
    const [products, setProducts] = useState([]);
    const [posCart, setPosCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    useEffect(() => {
        if (!userInfo) {
            navigate('/aurum-portal');
            return;
        }

        const fetchProducts = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/products');
                const data = await response.json();
                setProducts(data);
            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [navigate]);

    const addToPosCart = (product) => {
        const existing = posCart.find(item => item.id === product.id);
        if (existing) {
            setPosCart(posCart.map(item =>
                item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
            ));
        } else {
            setPosCart([...posCart, { ...product, quantity: 1 }]);
        }
    };

    const updateQty = (id, delta) => {
        setPosCart(posCart.map(item => {
            if (item.id === id) {
                const newQty = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    };

    const removeItem = (id) => {
        setPosCart(posCart.filter(item => item.id !== id));
    };

    const total = posCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const handleCheckout = async () => {
        if (posCart.length === 0) return;
        setProcessing(true);

        try {
            const orderData = {
                customerName: "POS Order",
                customerEmail: "pos@aurum.com",
                items: posCart.map(item => ({
                    productId: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity
                })),
                totalAmount: total
            };

            const response = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...orderData, isPos: true })
            });

            if (response.ok) {
                alert('Order Placed Successfully!');
                setPosCart([]);
            }
        } catch (error) {
            alert('Checkout Failed');
        } finally {
            setProcessing(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/aurum-portal');
    };

    if (loading) return <div className="admin-loading">Loading POS...</div>;

    return (
        <div className="pos-container">
            <aside className="admin-sidebar">
                <div className="sidebar-header">
                    <h2>AURUM</h2>
                    <p>POS Terminal</p>
                </div>
                <nav>
                    {userInfo?.role !== 'staff' ? (
                        <Link to="/admin/dashboard" className="nav-item"><TrendingUp size={20} /> Analytics</Link>
                    ) : (
                        <Link to="/admin/orders" className="nav-item"><ShoppingBag size={20} /> Incoming Orders</Link>
                    )}
                    <Link to="/admin/inventory" className="nav-item"><Package size={20} /> Inventory</Link>
                    {userInfo?.role === 'staff' && (
                        <Link to="/admin/pos" className="nav-item active"><LayoutGrid size={20} /> POS System</Link>
                    )}
                    <button onClick={handleLogout} className="nav-item logout-btn"><LogOut size={20} /> Logout</button>
                </nav>
            </aside>

            <main className="pos-main">
                <div className="pos-products">
                    <header className="pos-header">
                        <h1>Quick Ordering</h1>
                    </header>
                    <div className="pos-grid">
                        {products.map(product => (
                            <div key={product.id} className="pos-product-card" onClick={() => addToPosCart(product)}>
                                <div className="pos-img" style={{ backgroundImage: `url(${product.image})` }}></div>
                                <div className="pos-info">
                                    <h4>{product.name}</h4>
                                    <p>${product.price.toFixed(2)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="pos-checkout">
                    <div className="checkout-header">
                        <h3>Current Order</h3>
                        <ShoppingCart size={20} />
                    </div>

                    <div className="checkout-items">
                        {posCart.length === 0 ? (
                            <div className="empty-pos">Empty Ticket</div>
                        ) : (
                            posCart.map(item => (
                                <div key={item.id} className="pos-cart-item">
                                    <div className="item-main">
                                        <span className="name">{item.name}</span>
                                        <span className="price">${(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                    <div className="item-controls">
                                        <div className="qty-wrap">
                                            <button onClick={() => updateQty(item.id, -1)}><Minus size={14} /></button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => updateQty(item.id, 1)}><Plus size={14} /></button>
                                        </div>
                                        <button className="del" onClick={() => removeItem(item.id)}><Trash2 size={16} /></button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="checkout-footer">
                        <div className="total-row">
                            <span>Total</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                        <button className="pay-btn" onClick={handleCheckout} disabled={posCart.length === 0 || processing}>
                            {processing ? 'Processing...' : <><CreditCard size={18} /> Complete Order</>}
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default POS;
