import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import './CustomizationModal.css';

const CustomizationModal = ({ product, isOpen, onClose, onAdd }) => {
    const [selections, setSelections] = useState({
        size: 'Medium',
        sugar: 'Standard',
        ice: 'Standard',
        milk: 'Dairy Milk',
        extras: []
    });

    if (!isOpen || !product) return null;

    const sizes = [
        { name: 'Small', price: 0 },
        { name: 'Medium', price: 0.5 },
        { name: 'Large', price: 1.0 }
    ];

    const sugarLevels = ['None', 'Less', 'Standard', 'Extra'];
    const iceLevels = ['None', 'Less', 'Standard', 'Extra'];
    const milkTypes = ['Dairy Milk', 'Oat Milk', 'Soy Milk', 'Almond Milk'];
    const extrasList = [
        { name: 'Extra Shot', price: 1.0 },
        { name: 'Caramel Drizzle', price: 0.5 },
        { name: 'Vanilla Syrup', price: 0.5 }
    ];

    const toggleExtra = (extra) => {
        setSelections(prev => ({
            ...prev,
            extras: prev.extras.includes(extra)
                ? prev.extras.filter(e => e !== extra)
                : [...prev.extras, extra]
        }));
    };

    const handleAdd = () => {
        // Ensure we have defaults if somehow missing
        const finalSelections = {
            size: selections.size || 'Medium',
            sugar: selections.sugar || 'Standard',
            ice: selections.ice || 'Standard',
            milk: selections.milk || 'Dairy Milk',
            extras: selections.extras || []
        };

        let additionalPrice = 0;
        const selectedSize = sizes.find(s => s.name === finalSelections.size);
        if (selectedSize) additionalPrice += selectedSize.price;

        finalSelections.extras.forEach(extraName => {
            const extraItem = extrasList.find(e => e.name === extraName);
            if (extraItem) additionalPrice += extraItem.price;
        });

        onAdd({
            ...product,
            price: product.price + additionalPrice,
            customizations: finalSelections
        });
        onClose();
    };

    return (
        <div className="modal-overlay">
            <div className="custom-modal-content">
                <div className="custom-modal-header">
                    <div>
                        <h2>Customize your {product.name}</h2>
                        <p>Personalize it just the way you like.</p>
                    </div>
                    <button className="close-btn" onClick={onClose}><X size={24} /></button>
                </div>

                <div className="custom-sections">
                    {/* Size Section */}
                    <div className="custom-section">
                        <h3>Select Size</h3>
                        <div className="options-grid">
                            {sizes.map(size => (
                                <div
                                    key={size.name}
                                    className={`option-card ${selections.size === size.name ? 'active' : ''}`}
                                    onClick={() => setSelections({ ...selections, size: size.name })}
                                >
                                    <span>{size.name}</span>
                                    {size.price > 0 && <small>+${size.price.toFixed(2)}</small>}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Logic check for drinks only */}
                    {(product.category === 'hot' || product.category === 'iced') && (
                        <>
                            <div className="custom-section">
                                <h3>Sugar Level</h3>
                                <div className="options-grid">
                                    {sugarLevels.map(lvl => (
                                        <div
                                            key={lvl}
                                            className={`option-card ${selections.sugar === lvl ? 'active' : ''}`}
                                            onClick={() => setSelections({ ...selections, sugar: lvl })}
                                        >
                                            <span>{lvl}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {product.category === 'iced' && (
                                <div className="custom-section">
                                    <h3>Ice Level</h3>
                                    <div className="options-grid">
                                        {iceLevels.map(lvl => (
                                            <div
                                                key={lvl}
                                                className={`option-card ${selections.ice === lvl ? 'active' : ''}`}
                                                onClick={() => setSelections({ ...selections, ice: lvl })}
                                            >
                                                <span>{lvl}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="custom-section">
                                <h3>Milk Type</h3>
                                <div className="options-grid">
                                    {milkTypes.map(milk => (
                                        <div
                                            key={milk}
                                            className={`option-card ${selections.milk === milk ? 'active' : ''}`}
                                            onClick={() => setSelections({ ...selections, milk: milk })}
                                        >
                                            <span>{milk}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="custom-section">
                                <h3>Extras</h3>
                                <div className="extras-list">
                                    {extrasList.map(extra => (
                                        <div
                                            key={extra.name}
                                            className={`extra-item ${selections.extras.includes(extra.name) ? 'active' : ''}`}
                                            onClick={() => toggleExtra(extra.name)}
                                        >
                                            <div className="extra-info">
                                                <span>{extra.name}</span>
                                            </div>
                                            <span className="extra-price">+${extra.price.toFixed(2)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="custom-footer">
                    <button className="btn btn-primary add-to-bag-custom" onClick={handleAdd}>
                        Add to Bag - ${(product.price + (sizes.find(s => s.name === selections.size)?.price || 0) + selections.extras.reduce((acc, name) => acc + (extrasList.find(e => e.name === name)?.price || 0), 0)).toFixed(2)}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CustomizationModal;
