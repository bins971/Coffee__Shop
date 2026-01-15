import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line
} from 'recharts';
import { ShoppingBag, DollarSign, TrendingUp, LogOut, LayoutGrid, Package } from 'lucide-react';
import './Dashboard.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    useEffect(() => {
        if (!userInfo) {
            navigate('/aurum-portal');
            return;
        }

        const fetchStats = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/orders/admin/stats');
                const data = await response.json();
                setStats(data);
            } catch (error) {
                console.error('Error fetching stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/aurum-portal');
    };

    if (loading) return <div className="admin-loading">Loading Analytics...</div>;

    return (
        <div className="dashboard-container">
            <aside className="admin-sidebar">
                <div className="sidebar-header">
                    <h2>AURUM</h2>
                    <p>Manager View</p>
                </div>
                <nav>
                    <Link to="/admin/dashboard" className="nav-item active"><TrendingUp size={20} /> Analytics</Link>
                    <Link to="/admin/inventory" className="nav-item"><Package size={20} /> Inventory</Link>
                    <button onClick={handleLogout} className="nav-item logout-btn"><LogOut size={20} /> Logout</button>
                </nav>
            </aside>

            <main className="dashboard-content">
                <header className="content-header">
                    <h1>Analytics Overview</h1>
                    <div className="user-pill">{userInfo?.email}</div>
                </header>

                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon-bg"><DollarSign color="var(--color-accent-gold)" /></div>
                        <div className="stat-info">
                            <h3>Total Revenue</h3>
                            <p className="stat-value">${stats?.summary.total.toFixed(2)}</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon-bg"><ShoppingBag color="var(--color-accent-gold)" /></div>
                        <div className="stat-info">
                            <h3>Total Orders</h3>
                            <p className="stat-value">{stats?.summary.count}</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon-bg"><TrendingUp color="var(--color-accent-gold)" /></div>
                        <div className="stat-info">
                            <h3>Average Order</h3>
                            <p className="stat-value">
                                ${stats?.summary.count > 0 ? (stats.summary.total / stats.summary.count).toFixed(2) : '0.00'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="charts-section">
                    <div className="chart-container">
                        <h3>Sales Performance (Last 7 Days)</h3>
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <LineChart data={stats?.chartData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="date" stroke="var(--color-text-secondary)" fontSize={12} />
                                    <YAxis stroke="var(--color-text-secondary)" fontSize={12} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1a1614', border: '1px solid var(--color-accent-gold)', borderRadius: '4px' }}
                                        itemStyle={{ color: 'var(--color-accent-gold)' }}
                                    />
                                    <Line type="monotone" dataKey="amount" stroke="var(--color-accent-gold)" strokeWidth={3} dot={{ fill: 'var(--color-accent-gold)' }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="alerts-container">
                        <div className="alert-header">
                            <h3><Package size={18} /> Low Stock Alerts</h3>
                            <span className="alert-count">{stats?.lowStock?.length || 0} items low</span>
                        </div>
                        <div className="alert-list">
                            {stats?.lowStock?.length > 0 ? (
                                stats.lowStock.map(product => (
                                    <div key={product._id} className="alert-item">
                                        <div className="alert-info">
                                            <strong>{product.name}</strong>
                                            <span>Only {product.stock} units left</span>
                                        </div>
                                        <Link to="/admin/inventory" className="order-more-btn">Refill</Link>
                                    </div>
                                ))
                            ) : (
                                <div className="no-alerts">All stocks are sufficient.</div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
