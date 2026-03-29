import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Printer, Loader } from 'lucide-react';
import './Receipt.css';

const Receipt = () => {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const response = await fetch(`http://localhost:5000/api/orders/${id}`);
                if (!response.ok) throw new Error('Order not found');
                const data = await response.json();
                setOrder(data);
            } catch (error) {
                console.error('Error fetching order:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
    }, [id]);

    if (loading) {
        return (
            <div className="receipt-page loading-state">
                <Loader className="animate-spin" size={48} color="var(--color-accent-gold)" />
            </div>
        );
    }

    if (!order) {
        return (
            <div className="receipt-page error-state">
                <h2>Order Not Found</h2>
                <Link to="/" className="btn btn-primary">Return Home</Link>
            </div>
        );
    }

    return (
        <div className="receipt-page">
            <div className="container">
                <div className="receipt-card">
                    <div className="receipt-header">
                        <CheckCircle size={48} className="success-icon" />
                        <h1>Order Confirmed!</h1>
                        <p>Thank you for your order, {order.customerName}</p>
                    </div>

                    <div className="receipt-details">
                        <div className="detail-row">
                            <span>Order ID:</span>
                            <span className="mono">#{String(order.id).padStart(6, '0')}</span>
                        </div>
                        <div className="detail-row">
                            <span>Date:</span>
                            <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="detail-row">
                            <span>Email:</span>
                            <span>{order.customerEmail}</span>
                        </div>
                    </div>

                    <div className="receipt-items">
                        <h3>Items Ordered</h3>
                        {order.items.map((item, index) => (
                            <div key={index} className="receipt-item">
                                <div className="item-info">
                                    <span className="item-qty">{item.quantity}x</span>
                                    <span>{item.name}</span>
                                </div>
                                <span>${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>

                    <div className="receipt-total">
                        <span>Total Amount</span>
                        <span>${order.totalAmount.toFixed(2)}</span>
                    </div>

                    <div className="receipt-actions">
                        <button className="btn btn-outline" onClick={() => window.print()}>
                            <Printer size={18} /> Print Receipt
                        </button>
                        <Link to="/menu" className="btn btn-primary">
                            Order Again
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Receipt;
