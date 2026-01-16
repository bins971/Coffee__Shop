import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        const newTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
        setTotal(newTotal);
    }, [cartItems]);

    const addToCart = (product) => {
        setCartItems(prev => {
            // Generate a unique ID for the item based on its ID and customizations
            const customizationKey = product.customizations
                ? JSON.stringify(product.customizations)
                : '';
            const uniqueId = `${product.id}-${customizationKey}`;

            const existing = prev.find(item => item.cartId === uniqueId);
            if (existing) {
                return prev.map(item =>
                    item.cartId === uniqueId ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...prev, { ...product, cartId: uniqueId, quantity: 1 }];
        });
    };

    const removeFromCart = (cartId) => {
        setCartItems(prev => prev.filter(item => item.cartId !== cartId));
    };

    const updateQuantity = (cartId, change) => {
        setCartItems(prev => prev.map(item => {
            if (item.cartId === cartId) {
                const newQuantity = Math.max(0, item.quantity + change);
                return { ...item, quantity: newQuantity };
            }
            return item;
        }).filter(item => item.quantity > 0));
    };

    const toggleCart = () => setIsCartOpen(!isCartOpen);

    const clearCart = () => {
        setCartItems([]);
    };

    return (
        <CartContext.Provider value={{
            cartItems,
            isCartOpen,
            setIsCartOpen,
            isCheckoutOpen,
            setIsCheckoutOpen,
            addToCart,
            removeFromCart,
            updateQuantity,
            toggleCart,
            clearCart,
            total
        }}>
            {children}
        </CartContext.Provider>
    );
};
