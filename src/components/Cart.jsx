import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { X, Plus, Minus, Trash2 } from 'lucide-react';
import CheckoutModal from './CheckoutModal';
import './Cart.css';

const Cart = () => {
    const {
        cartItems,
        isCartOpen,
        toggleCart,
        updateQuantity,
        removeFromCart,
        total,
        setIsCheckoutOpen
    } = useCart();

    return (
        <>
            {isCartOpen && (
                <>
                    <div className="cart-overlay" onClick={toggleCart}></div>
                    <div className="cart-sidebar">
                        <div className="cart-header">
                            <h2>Your Bag ({cartItems.length})</h2>
                            <button className="close-cart-btn" onClick={toggleCart}>
                                <X size={24} />
                            </button>
                        </div>

                        <div className="cart-items">
                            {cartItems.length === 0 ? (
                                <div className="empty-cart">
                                    <p>Your bag is empty.</p>
                                    <button className="btn btn-outline" onClick={toggleCart}>Start Ordering</button>
                                </div>
                            ) : (
                                cartItems.map(item => (
                                    <div key={item.id} className="cart-item">
                                        <div className="cart-item-image" style={{ backgroundImage: `url(${item.image})` }}></div>
                                        <div className="cart-item-details">
                                            <h4>{item.name}</h4>
                                            {item.customizations && (
                                                <div className="cart-item-customs">
                                                    <span>{item.customizations.size}</span>
                                                    <span>• {item.customizations.sugar} Sugar</span>
                                                    {item.customizations.ice && <span>• {item.customizations.ice} Ice</span>}
                                                    <span>• {item.customizations.milk}</span>
                                                    {item.customizations.extras?.length > 0 && (
                                                        <span>• {item.customizations.extras.join(', ')}</span>
                                                    )}
                                                </div>
                                            )}
                                            <p className="cart-item-price">${item.price.toFixed(2)}</p>
                                            <div className="cart-item-controls">
                                                <button onClick={() => updateQuantity(item.cartId, -1)}><Minus size={14} /></button>
                                                <span>{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item.cartId, 1)}><Plus size={14} /></button>
                                            </div>
                                        </div>
                                        <button className="remove-item-btn" onClick={() => removeFromCart(item.cartId)}>
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        {cartItems.length > 0 && (
                            <div className="cart-footer">
                                <div className="cart-total">
                                    <span>Total</span>
                                    <span>${total.toFixed(2)}</span>
                                </div>
                                <button
                                    className="btn btn-primary checkout-btn"
                                    onClick={() => {
                                        setIsCheckoutOpen(true);
                                        toggleCart(); // Close cart when opening checkout
                                    }}
                                >
                                    Checkout
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}
        </>
    );
};

export default Cart;
