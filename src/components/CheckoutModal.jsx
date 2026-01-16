import React, { useState } from 'react';
import { X, Loader } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import './CheckoutModal.css';

const CheckoutModal = ({ isOpen, onClose }) => {
    const { cartItems, total, setIsCartOpen, clearCart } = useCart();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: ''
    });

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const orderData = {
                customerName: formData.name,
                customerEmail: formData.email,
                items: cartItems.map(item => ({
                    productId: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    image: item.image,
                    customizations: item.customizations
                })),
                totalAmount: total
            };

            console.log('Sending Order Data:', orderData);

            const response = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ ...orderData, isPos: false })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Order failed');
            }

            const data = await response.json();
            console.log('Order created successfully:', data);

            // Clean up cart and modal
            setIsCartOpen(false);
            clearCart();
            onClose();

            navigate(`/order/${data._id}`);

        } catch (error) {
            console.error('Checkout error:', error);
            alert(error.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <button className="modal-close" onClick={onClose}><X size={24} /></button>

                <h2>Checkout</h2>
                <div className="order-summary-mini">
                    <p>Total Items: {cartItems.reduce((acc, item) => acc + item.quantity, 0)}</p>
                    <p className="total-price">Total: ${total.toFixed(2)}</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="customerName">Name</label>
                        <input
                            id="customerName"
                            name="customerName"
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                            onBlur={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="Nickname"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="customerEmail">Email Address</label>
                        <input
                            id="customerEmail"
                            name="customerEmail"
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                            onBlur={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                            placeholder="your@email.com"
                        />
                    </div>

                    <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                        {loading ? <Loader className="animate-spin" /> : 'Place Order'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CheckoutModal;
