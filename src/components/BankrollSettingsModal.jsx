import React, { useState } from 'react';

export default function BankrollSettingsModal({ onClose, onConfirm, currentBalance, currentUnit }) {
    const [balance, setBalance] = useState(currentBalance);
    const [unit, setUnit] = useState(currentUnit);

    const handleSubmit = (e) => {
        e.preventDefault();
        onConfirm(parseInt(balance), parseInt(unit));
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
            <div style={{
                backgroundColor: '#222', padding: '30px', borderRadius: '12px',
                border: '1px solid #444', textAlign: 'center', maxWidth: '400px', width: '90%',
                color: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
            }}>
                <h2 style={{ marginTop: 0, color: '#f0c040', fontSize: '1.5rem' }}>Bankroll Settings</h2>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '20px' }}>
                    <div style={{ textAlign: 'left' }}>
                        <label style={{ display: 'block', color: '#aaa', marginBottom: '5px', fontSize: '0.9rem' }}>Total Bankroll ($)</label>
                        <input
                            type="number"
                            value={balance}
                            onChange={(e) => setBalance(e.target.value)}
                            style={{
                                width: '100%', padding: '10px', borderRadius: '6px',
                                border: '1px solid #555', background: '#333', color: '#fff', fontSize: '1.1rem'
                            }}
                        />
                    </div>

                    <div style={{ textAlign: 'left' }}>
                        <label style={{ display: 'block', color: '#aaa', marginBottom: '5px', fontSize: '0.9rem' }}>Base Unit Size ($)</label>
                        <input
                            type="number"
                            value={unit}
                            onChange={(e) => setUnit(e.target.value)}
                            style={{
                                width: '100%', padding: '10px', borderRadius: '6px',
                                border: '1px solid #555', background: '#333', color: '#fff', fontSize: '1.1rem'
                            }}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #666',
                                background: 'transparent', color: '#ccc', cursor: 'pointer'
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            style={{
                                flex: 1, padding: '12px', borderRadius: '8px', border: 'none',
                                background: '#f0c040', color: '#000', fontWeight: 'bold', cursor: 'pointer'
                            }}
                        >
                            Save Settings
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
