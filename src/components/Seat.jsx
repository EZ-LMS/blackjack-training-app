
import React from 'react';
import { getHandTotal, isSoft, isBlackjack } from '../core/game.js';

function Card({ card }) {
    const isRed = card.suit === 'H' || card.suit === 'D';
    let suitSymbol = ({ 'H': '♥', 'D': '♦', 'C': '♣', 'S': '♠' })[card.suit];

    return (
        <div className={`card ${isRed ? 'red' : 'black'}`}>
            <div className="card-corner top-left">
                <div>{card.rank}</div>
                <div>{suitSymbol}</div>
            </div>
            <div className="card-center">{suitSymbol}</div>
            <div className="card-corner bottom-right">
                <div>{card.rank}</div>
                <div>{suitSymbol}</div>
            </div>
        </div>
    );
}

export default function Seat({
    seatId,
    config,
    gameState,
    onToggleType,
    isTurn,
    activeHandIndex
}) {
    if (config.type === 'empty') {
        return (
            <div className="seat empty-seat-click" onClick={(e) => { e.stopPropagation(); onToggleType(seatId); }}>
                <div className="sit-circle">
                    <span>SIT</span>
                </div>
            </div>
        );
    }

    const hands = gameState?.hands || [];

    return (
        <div className={`seat occupied-seat ${isTurn ? 'seat-turn' : ''}`}>
            <div className="seat-badge" onClick={(e) => { e.stopPropagation(); onToggleType(seatId); }}>
                {config.type === 'user' ? '👤 YOU' : '🤖 BOT'}
            </div>

            <div className="hands-wrapper">
                {hands.map((hand, idx) => {
                    const total = getHandTotal(hand.cards);
                    const soft = isSoft(hand.cards);
                    const isActive = isTurn && (activeHandIndex === idx);

                    return (
                        <div key={idx} className={`hand-container ${isActive ? 'active-hand' : ''}`}>
                            <div className="cards-fan">
                                {hand.cards.map((card, i) => (
                                    <div key={card.id} className="card-wrapper" style={{ transform: `translate(${i * 20}px, -${i * 2}px)` }}>
                                        <Card card={card} />
                                    </div>
                                ))}
                            </div>
                            {hand.cards.length > 0 && (
                                <div className="hand-total">
                                    {isBlackjack(hand.cards) ? 'BJ' : `${total} ${soft ? 's' : ''}`}
                                </div>
                            )}
                            {hand.result && <div className={`hand-result ${hand.result}`}>{hand.result}</div>}

                            <div className="chips-stack">
                                ${hand.bet}
                            </div>
                        </div>
                    )
                })}
                {hands.length === 0 && <div className="waiting-text">Ready</div>}
            </div>
        </div>
    );
}
