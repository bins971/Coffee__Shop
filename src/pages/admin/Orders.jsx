import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, TrendingUp, LayoutGrid, LogOut, Package, CheckCircle, Clock } from 'lucide-react';
import './Orders.css';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('active'); // 'active' or 'history'
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 20;

    useEffect(() => {
        if (!userInfo) {
            navigate('/aurum-portal');
            return;
        }

        fetchOrders();
        // Auto-poll every 10 seconds
        const interval = setInterval(fetchOrders, 10000);
        return () => clearInterval(interval);
    }, [navigate, page, activeTab]); // Re-fetch when page or tab changes

    const fetchOrders = async () => {
        try {
            const status = activeTab === 'active' ? 'pending' : 'completed,cancelled';
            const response = await fetch(`http://localhost:5000/api/orders?page=${page}&limit=${limit}&status=${status}`);
            const data = await response.json();

            if (response.ok) {
                setOrders(data.orders || []);
                setTotalPages(data.totalPages || 1);
            } else {
                console.error('Failed to fetch orders:', data.message);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, newStatus) => {
        try {
            const response = await fetch(`http://localhost:5000/api/orders/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });

            if (response.ok) {
                fetchOrders();
            }
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/aurum-portal');
    };

    if (loading) return <div className="admin-loading">Loading Orders...</div>;

    return (
        <div className="dashboard-container">
            <aside className="admin-sidebar">
                <div className="sidebar-header">
                    <h2>AURUM</h2>
                    <p>Order Manager</p>
                </div>
                <nav>
                    {userInfo?.role !== 'staff' ? (
                        <Link to="/admin/dashboard" className="nav-item"><TrendingUp size={20} /> Analytics</Link>
                    ) : (
                        <Link to="/admin/orders" className="nav-item active"><ShoppingBag size={20} /> Incoming Orders</Link>
                    )}
                    <Link to="/admin/inventory" className="nav-item"><Package size={20} /> Inventory</Link>
                    {userInfo?.role === 'staff' && (
                        <Link to="/admin/pos" className="nav-item"><LayoutGrid size={20} /> POS System</Link>
                    )}
                    <button onClick={handleLogout} className="nav-item logout-btn"><LogOut size={20} /> Logout</button>
                </nav>
            </aside>

            <main className="dashboard-content">
                <header className="content-header">
                    <h1>Order Center</h1>
                    <div className="tab-controls">
                        <button
                            className={`tab-btn ${activeTab === 'active' ? 'active' : ''}`}
                            onClick={() => { setActiveTab('active'); setPage(1); }}
                        >
                            Active Orders
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
                            onClick={() => { setActiveTab('history'); setPage(1); }}
                        >
                            Order History
                        </button>
                    </div>
                </header>

                <div className="orders-grid">
                    {orders.length === 0 ? (
                        <div className="no-orders text-center">
                            <Clock size={48} />
                            <p>{activeTab === 'active' ? "Everything is clear!" : "No history yet."}</p>
                        </div>
                    ) : (
                        orders.map(order => (
                            <div key={order._id} className={`order-card ${order.status}`}>
                                <div className="order-card-header">
                                    <span className="order-id">#{order._id.slice(-5).toUpperCase()}</span>
                                    <span className="order-time">{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>

                                <div className="order-customer">
                                    <div className="customer-header">
                                        <h4>{order.customerName}</h4>
                                        <span className={`status-badge ${order.status}`}>{order.status}</span>
                                    </div>
                                    <p className="customer-email">{order.customerEmail}</p>
                                </div>

                                <div className="order-items">
                                    {order.items.map((item, idx) => (
                                        <div key={idx} className="item-row">
                                            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                                                <div>
                                                    <span className="qty">{item.quantity}x </span>
                                                    <span className="name">{item.name}</span>
                                                </div>
                                            </div>
                                            {item.customizations && (
                                                <div className="item-customs" style={{
                                                    fontSize: '0.8rem',
                                                    color: 'var(--color-accent-gold)',
                                                    padding: '0.4rem 0.8rem',
                                                    marginTop: '0.4rem',
                                                    background: 'rgba(198, 168, 124, 0.05)',
                                                    borderRadius: '4px',
                                                    borderLeft: '2px solid var(--color-accent-gold)'
                                                }}>
                                                    <strong>{item.customizations.size || 'Standard'}</strong> • {item.customizations.sugar || 'Standard'} Sugar • {item.customizations.ice ? `${item.customizations.ice} Ice • ` : ''}{item.customizations.milk || 'Default'}
                                                    {item.customizations.extras?.length > 0 && (
                                                        <div style={{ marginTop: '0.2rem', opacity: 0.8 }}>
                                                            Extras: {item.customizations.extras.join(', ')}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {order.status === 'pending' && (
                                    <div className="order-actions">
                                        <button
                                            className="complete-btn"
                                            onClick={() => updateStatus(order._id, 'completed')}
                                        >
                                            <CheckCircle size={18} /> Mark Complete
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {totalPages > 1 && (
                    <div className="pagination-controls" style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <button
                            className="btn btn-primary"
                            disabled={page === 1}
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            style={{ opacity: page === 1 ? 0.5 : 1 }}
                        >
                            Previous
                        </button>
                        <span style={{ alignSelf: 'center', color: 'var(--color-text-secondary)' }}>
                            Page {page} of {totalPages}
                        </span>
                        <button
                            className="btn btn-primary"
                            disabled={page === totalPages}
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            style={{ opacity: page === totalPages ? 0.5 : 1 }}
                        >
                            Next
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Orders;
