import React from 'react';

export default function BetWarningModal({ trueCount, currentBet, idealBet, onConfirmCurrent, onConfirmIdeal }) {
    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
            <div style={{
                backgroundColor: '#222', padding: '30px', borderRadius: '12px',
                border: '1px solid #444', textAlign: 'center', maxWidth: '400px',
                color: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
            }}>
                <h2 style={{ marginTop: 0, color: '#f0c040', fontSize: '1.5rem' }}>Betting Strategy Alert</h2>

                <p style={{ margin: '20px 0', fontSize: '1.1rem', lineHeight: '1.5' }}>
                    TC is <span style={{ fontWeight: 'bold', color: '#4f4' }}>{trueCount}</span>.<br />
                    Recommended: <span style={{ fontWeight: 'bold', color: '#4f4' }}>${idealBet}</span>
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '30px' }}>
                    <button
                        onClick={onConfirmCurrent}
                        style={{
                            padding: '12px 20px', borderRadius: '8px', border: '1px solid #666',
                            background: 'transparent', color: '#ccc', fontSize: '1rem', cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                        onMouseOver={e => e.target.style.background = '#333'}
                        onMouseOut={e => e.target.style.background = 'transparent'}
                    >
                        Use My Bet (${currentBet})
                    </button>

                    <button
                        onClick={onConfirmIdeal}
                        style={{
                            padding: '12px 20px', borderRadius: '8px', border: 'none',
                            background: '#f0c040', color: '#000', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                        onMouseOver={e => e.target.style.background = '#e0b030'}
                        onMouseOut={e => e.target.style.background = '#f0c040'}
                    >
                        Use Ideal Bet (${idealBet})
                    </button>
                </div>
            </div>
        </div>
    );
}
