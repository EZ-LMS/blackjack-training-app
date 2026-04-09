
import React from 'react';

const CHIPS = [5, 25, 100, 500];

export default function Controls({
    onHit, onStand, onDouble, onSplit,
    canHit, canStand, canDouble, canSplit,
    balance, bet,
    settings, onUpdateSettings,
    gameRunning, onDeal,
    // New props for betting
    currentBet, onSetBet, onClearBet, onBuyIn
}) {
    return (
        <div className="controls-container">
            {/* Left : Balance & Bet Info */}
            <div className="bg-panel">
                <div style={{ display: 'flex', flexDirection: 'column', fontSize: '0.8rem', color: '#aaa', cursor: 'pointer' }} onClick={onBuyIn} title="Click to Set Balance">
                    <span>BALANCE</span>
                    <span style={{ fontSize: '1.2rem', color: balance < 0 ? '#f44' : '#fff', fontWeight: 'bold' }}>${balance}</span>
                </div>
                <button onClick={onBuyIn} style={{ fontSize: '0.7rem', background: '#444', border: 'none', color: '#fff', marginLeft: 5, cursor: 'pointer', padding: '2px 5px', borderRadius: 4 }}>
                    SET BALANCE
                </button>
                <div style={{ width: 1, background: '#444' }}></div>
                <div style={{ display: 'flex', flexDirection: 'column', fontSize: '0.8rem', color: '#aaa' }}>
                    <span>BET</span>
                    <span style={{ fontSize: '1.2rem', color: '#ffd700', fontWeight: 'bold' }}>${gameRunning ? bet : currentBet}</span>
                </div>
            </div>

            {/* Center Group: Actions */}
            <div className="action-group" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                {!gameRunning ? (
                    <>
                        {/* Betting Controls */}
                        <div className="betting-controls" style={{ display: 'flex', gap: 5, marginRight: 15 }}>
                            {CHIPS.map(val => (
                                <button key={val} className={`chip-btn chip-${val}`} onClick={() => onSetBet(currentBet + val)}>
                                    {val}
                                </button>
                            ))}
                            <button className="btn-small" onClick={onClearBet} style={{ background: '#d00', color: 'white', border: 'none', borderRadius: 4 }}>CLR</button>
                        </div>

                        <button className="btn-Casino" onClick={onDeal} disabled={currentBet === 0} style={{ width: '150px' }}>DEAL</button>
                    </>
                ) : (
                    <>
                        <button className="btn-Casino" disabled={!canHit} onClick={onHit}>HIT</button>
                        <button className="btn-Casino" disabled={!canStand} onClick={onStand}>STAND</button>
                        <button className="btn-Casino" disabled={!canDouble} onClick={onDouble}>DOUBLE</button>
                        <button className="btn-Casino" disabled={!canSplit} onClick={onSplit}>SPLIT</button>
                    </>
                )}
            </div>

            {/* Right Group: Settings */}
            <div className="bg-panel" style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    {console.log('Rendering Controls. Speed:', settings.speed, 'Slider Val:', 2100 - settings.speed)}
                    <span>SPEED</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ fontSize: '0.7em', color: '#888' }}>Slow</span>
                        <input
                            type="range" min="100" max="2000" step="100"
                            value={2100 - settings.speed}
                            style={{ accentColor: '#f0c040', width: '80px', direction: 'ltr' }}
                            onChange={(e) => onUpdateSettings({ ...settings, speed: 2100 - Number(e.target.value) })}
                        />
                        <span style={{ fontSize: '0.7em', color: '#888' }}>Fast</span>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <input
                            type="checkbox"
                            id="chkStats"
                            checked={settings.showStats}
                            style={{ accentColor: '#f0c040' }}
                            onChange={(e) => onUpdateSettings({ ...settings, showStats: e.target.checked })}
                        />
                        <label htmlFor="chkStats" style={{ cursor: 'pointer' }}>COUNT</label>
                    </div>
                </div>

                {/* Deck Selector */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8em', color: '#aaa', marginTop: 2 }}>
                    <span>DECKS:</span>
                    {[2, 6, 8].map(d => (
                        <button
                            key={d}
                            onClick={() => !gameRunning && onUpdateSettings({ ...settings, numDecks: d })}
                            disabled={gameRunning}
                            style={{
                                background: settings.numDecks === d ? '#f0c040' : '#444',
                                color: settings.numDecks === d ? '#000' : '#fff',
                                border: 'none',
                                borderRadius: 3,
                                padding: '2px 5px',
                                cursor: gameRunning ? 'not-allowed' : 'pointer',
                                opacity: gameRunning ? 0.5 : 1,
                                fontWeight: settings.numDecks === d ? 'bold' : 'normal'
                            }}
                        >
                            {d}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
