import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { TrendingUp, LayoutGrid, LogOut, Package, Save, CheckCircle2, XCircle, Plus, X, ShoppingBag, Trash2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import './Inventory.css';

const Inventory = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saveStatus, setSaveStatus] = useState({});
    const [showModal, setShowModal] = useState(false);
    const [newProduct, setNewProduct] = useState({
        name: '',
        description: '',
        price: '',
        category: 'hot',
        image: '',
        stock: 50,
        isActive: true
    });

    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    useEffect(() => {
        if (!userInfo) {
            navigate('/aurum-portal');
            return;
        }
        fetchInventory();
    }, [navigate]);

    const fetchInventory = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/inventory');
            const data = await response.json();
            setProducts(data);
        } catch (error) {
            console.error('Error fetching inventory:', error);
        } finally {
            setLoading(false);
        }
    };

    const deleteProduct = async (id, name) => {
        if (!window.confirm(`Are you sure you want to remove "${name}"? This cannot be undone.`)) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/inventory/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                fetchInventory();
                alert('Product removed successfully.');
            } else {
                const err = await response.json();
                alert('Failed: ' + err.message);
            }
        } catch (error) {
            alert('Network error');
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await fetch('http://localhost:5000/api/inventory/upload', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                const data = await response.json();
                setNewProduct({ ...newProduct, image: data.imageUrl });
            } else {
                alert('Failed to upload image');
            }
        } catch (error) {
            alert('Error uploading image');
        }
    };

    const updateProduct = async (id, stock, isActive) => {
        try {
            setSaveStatus({ ...saveStatus, [id]: 'saving' });
            const response = await fetch(`http://localhost:5000/api/inventory/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ stock: Number(stock), isActive })
            });

            if (response.ok) {
                // Update local state
                setProducts(prev => prev.map(p => {
                    if (p._id === id) {
                        return {
                            ...p,
                            stock: Number(stock),
                            isActive: isActive
                        };
                    }
                    return p;
                }));

                setSaveStatus({ ...saveStatus, [id]: 'success' });
                setTimeout(() => setSaveStatus(prev => ({ ...prev, [id]: null })), 2000);
            } else {
                setSaveStatus({ ...saveStatus, [id]: 'error' });
            }
        } catch (error) {
            setSaveStatus({ ...saveStatus, [id]: 'error' });
        }
    };

    const handleCreateProduct = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/inventory', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newProduct)
            });

            if (response.ok) {
                setShowModal(false);
                setNewProduct({
                    name: '',
                    description: '',
                    price: '',
                    category: 'hot',
                    image: '',
                    stock: 50,
                    isActive: true
                });
                fetchInventory();
                alert('Product added successfully!');
            } else {
                const err = await response.json();
                alert('Failed: ' + err.message);
            }
        } catch (error) {
            alert('Network error');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/aurum-portal');
    };

    if (loading) return <div className="admin-loading">Loading Inventory...</div>;

    return (
        <div className="dashboard-container">
            <aside className="admin-sidebar">
                <div className="sidebar-header">
                    <h2>AURUM</h2>
                    <p>Inventory Manager</p>
                </div>
                <nav>
                    {userInfo?.role !== 'staff' ? (
                        <Link to="/admin/dashboard" className="nav-item"><TrendingUp size={20} /> Analytics</Link>
                    ) : (
                        <>
                            <Link to="/admin/orders" className="nav-item"><ShoppingBag size={20} /> Incoming Orders</Link>
                        </>
                    )}
                    <Link to="/admin/inventory" className="nav-item active"><Package size={20} /> Inventory</Link>
                    {userInfo?.role === 'staff' && (
                        <Link to="/admin/pos" className="nav-item"><LayoutGrid size={20} /> POS System</Link>
                    )}
                    <button onClick={handleLogout} className="nav-item logout-btn"><LogOut size={20} /> Logout</button>
                </nav>
            </aside>

            <main className="dashboard-content">
                <header className="content-header">
                    <h1>Product Management</h1>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <button className="add-btn" onClick={() => setShowModal(true)}>
                            <Plus size={18} /> Add Product
                        </button>
                        <div className="user-pill">{userInfo?.email}</div>
                    </div>
                </header>

                <div className="inventory-analytics">
                    <div className="chart-card">
                        <h3>Stock Levels Overview</h3>
                        <div style={{ width: '100%', height: 250 }}>
                            <ResponsiveContainer>
                                <BarChart data={products}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="name" hide />
                                    <YAxis stroke="var(--color-text-secondary)" fontSize={12} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1a1614', border: '1px solid var(--color-accent-gold)', borderRadius: '4px' }}
                                        itemStyle={{ color: 'var(--color-accent-gold)' }}
                                    />
                                    <Bar dataKey="stock" radius={[4, 4, 0, 0]}>
                                        {products.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={entry.stock < 10 ? '#ef4444' : 'var(--color-accent-gold)'}
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="inventory-table-container">
                    <table className="inventory-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Stock Level</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(product => (
                                <tr key={product._id}>
                                    <td>
                                        <div className="product-cell">
                                            <div className="prod-thumb" style={{ backgroundImage: `url(${product.image})` }}></div>
                                            <span>{product.name}</span>
                                        </div>
                                    </td>
                                    <td><span className="cat-tag">{product.category}</span></td>
                                    <td>
                                        <input
                                            type="number"
                                            className={`stock-input ${product.stock < 10 ? 'is-low' : ''}`}
                                            defaultValue={product.stock}
                                            onChange={(e) => product.tempStock = e.target.value}
                                        />
                                    </td>
                                    <td>
                                        <select
                                            className="status-select"
                                            defaultValue={String(product.isActive)}
                                            onChange={(e) => product.tempActive = (e.target.value === 'true')}
                                        >
                                            <option value="true">Active</option>
                                            <option value="false">Hidden/Disabled</option>
                                        </select>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                className={`save-btn ${saveStatus[product._id]}`}
                                                onClick={() => updateProduct(
                                                    product._id,
                                                    product.tempStock ?? product.stock,
                                                    product.tempActive ?? product.isActive
                                                )}
                                            >
                                                {saveStatus[product._id] === 'saving' ? '...' :
                                                    saveStatus[product._id] === 'success' ? <CheckCircle2 size={18} /> :
                                                        saveStatus[product._id] === 'error' ? <XCircle size={18} /> :
                                                            <><Save size={18} /> Save</>}
                                            </button>
                                            <button
                                                className="delete-item-btn"
                                                onClick={() => deleteProduct(product._id, product.name)}
                                                title="Remove Product"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Create New Product</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleCreateProduct} className="create-form">
                            <div className="form-double">
                                <div className="field">
                                    <label>Product Name</label>
                                    <input required placeholder="e.g. Signature Blend" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} />
                                </div>
                                <div className="field">
                                    <label>Price ($)</label>
                                    <input required type="number" step="0.01" placeholder="4.50" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} />
                                </div>
                            </div>

                            <div className="field">
                                <label>Description</label>
                                <textarea required placeholder="Briefly describe the product..." value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} />
                            </div>

                            <div className="form-double">
                                <div className="field">
                                    <label>Category</label>
                                    <select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}>
                                        <option value="hot">Hot Coffee</option>
                                        <option value="iced">Iced Coffee</option>
                                        <option value="food">Food Items</option>
                                    </select>
                                </div>
                                <div className="field">
                                    <label>Initial Stock</label>
                                    <input required type="number" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} />
                                </div>
                            </div>

                            <div className="field">
                                <label>Product Image</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    style={{ marginBottom: '0.5rem' }}
                                />
                                {newProduct.image && (
                                    <div style={{ marginTop: '0.5rem' }}>
                                        <img
                                            src={newProduct.image}
                                            alt="Preview"
                                            style={{
                                                width: '100%',
                                                maxHeight: '200px',
                                                objectFit: 'cover',
                                                borderRadius: '8px'
                                            }}
                                        />
                                    </div>
                                )}
                            </div>

                            <button type="submit" className="submit-btn">Create Product</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inventory;
