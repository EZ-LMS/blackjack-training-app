
import React, { useRef, useState } from 'react';
import Seat from './Seat';
import { useGesture } from '@use-gesture/react';
import ActionFeedback from './ActionFeedback';
import { triggerHaptic } from '../utils/haptics';

function Dealer({ hand, hidden }) {
    return (
        <div className="dealer-area">
            <div className="cards-area dealer-cards">
                {hand.map((card, idx) => {
                    if (idx === 1 && hidden) {
                        return (
                            <div key="hidden" className="card back" style={{
                                background: 'red', border: '2px solid white',
                                backgroundImage: 'repeating-linear-gradient(45deg, #a00 0, #a00 10px, #c00 10px, #c00 20px)'
                            }}></div>
                        );
                    }
                    const isRed = card.suit === 'H' || card.suit === 'D';
                    let suitSymbol = ({ 'H': '♥', 'D': '♦', 'C': '♣', 'S': '♠' })[card.suit];
                    return (
                        <div key={card.id} className={`card ${isRed ? 'red' : 'black'}`}>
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
                })}
            </div>
        </div>
    );
}

const TableSVG = () => (
    <svg width="100%" height="100%" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid meet" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity: 0.6 }}>
        {/* Insurance Removed per user request */}

        {/* Main Payout Text */}
        <text x="600" y="320" textAnchor="middle" fill="#ffd700" fontSize="36" fontWeight="bold" fontFamily="serif">
            BLACKJACK PAYS 3 TO 2
        </text>
        <text x="600" y="360" textAnchor="middle" fill="#fff" fontSize="18" fontFamily="serif">
            Dealer must stand on all 17s
        </text>

        {/* Betting Circles Removed to allow better mobile positioning without alignment issues */}
    </svg>
);

export default function Table({
    dealerHand,
    dealerHidden,
    seats,
    seatStates,
    currentTurn,
    onToggleSeat,
    onPerformAction,
    onDeal
}) {
    // Positions handled via CSS variables in index.css for full responsiveness
    // indices 0-5
    const seatsWithVars = seats.map((seat, index) => ({
        ...seat,
        style: {
            '--left-pos': `var(--seat-${index}-left)`,
            '--top-pos': `var(--seat-${index}-top)`
        }
    }));

    const [lastAction, setLastAction] = useState(null);
    const lastTapRef = useRef(0);
    const tapTimeout = useRef(null);

    const performAction = (actionCode) => {
        if (!onPerformAction) return;

        // Map code to visual text
        let visual = '';
        if (actionCode === 'H') visual = 'HIT';
        if (actionCode === 'S') visual = 'STAND';
        if (actionCode === 'D') visual = 'DOUBLE';
        if (actionCode === 'P') visual = 'SPLIT';

        if (visual) {
            setLastAction(visual);
            setTimeout(() => setLastAction(null), 1000);

            // Haptic is handled in App or here? 
            // Better here for immediate feedback, but let App handle logic validation.
            // We'll trigger generic feedback here.

            if (actionCode === 'H') triggerHaptic('light');
            else if (actionCode === 'D') triggerHaptic('medium');
            else triggerHaptic('heavy');

            onPerformAction(actionCode);
        }
    };

    const bind = useGesture({
        onDrag: ({ swipe: [swipeX, swipeY], tap }) => {
            const isUserTurn = currentTurn && seats[currentTurn.seatIndex].type === 'user';

            // Console logging for debugging
            if (isUserTurn && (swipeX || swipeY)) console.log(`Gesture Drag Detected: ${swipeX}, ${swipeY}`);

            if (!isUserTurn) return;

            if (swipeX !== 0 && swipeY === 0) {
                if (tapTimeout.current) clearTimeout(tapTimeout.current);
                performAction('S'); // Stand
            } else if (swipeY === -1 && swipeX === 0) {
                if (tapTimeout.current) clearTimeout(tapTimeout.current);
                performAction('P'); // Split
            }
        },
        onClick: ({ event }) => {
            // Prevent interaction if clicking on seat controls
            if (event.target.closest('.seat-badge') || event.target.closest('.empty-seat-click')) {
                return;
            }

            const isUserTurn = currentTurn && seats[currentTurn.seatIndex].type === 'user';

            // Allow tap processing even if not user turn (for Deal)
            // if (!isUserTurn) return; // REMOVED to allow Tap to Deal

            // Prevent multiple triggers if needed, but simple debounce ref handles it

            // Double Tap Logic
            const now = Date.now();
            const timeDiff = now - lastTapRef.current;

            if (timeDiff < 300) {
                if (tapTimeout.current) clearTimeout(tapTimeout.current);
                performAction('D');
                lastTapRef.current = 0;
            } else {
                lastTapRef.current = now;
                tapTimeout.current = setTimeout(() => {
                    // Single Tap
                    if (isUserTurn) {
                        performAction('H');
                    } else {
                        // If not user turn (e.g. idle), tapping deals
                        if (onDeal) onDeal();
                    }
                    lastTapRef.current = 0;
                }, 300);
            }
        }
    }, {
        drag: { swipe: { distance: 40 }, filterTaps: true },
    });

    return (
        <div className="table-wrapper">
            <div className="table-felt">
                {/* Game Board: Desktop = 2:1 ratio. Mobile = Fill available vertical space. */}
                <div className="game-board" {...bind()} style={{ touchAction: 'none' }}>
                    <ActionFeedback action={lastAction} />
                    <TableSVG />

                    <div className="chip-tray">
                        <div style={{ width: '100%', height: '50%', borderBottom: '2px solid #555' }}></div>
                    </div>

                    {/* Shoe Removed per user request */}

                    <Dealer hand={dealerHand} hidden={dealerHidden} />

                    {/* Seats using CSS Variables */}
                    {seats.map((seat, index) => {
                        const isTurn = currentTurn && currentTurn.seatIndex === index;
                        return (
                            <div key={seat.id} className="seat-wrapper" style={{
                                '--seat-index': index,
                                '--left-pos': `var(--seat-${index}-left)`,
                                '--top-pos': `var(--seat-${index}-top)`
                            }}>
                                <Seat
                                    seatId={seat.id}
                                    config={seat}
                                    gameState={seatStates[seat.id]}
                                    onToggleType={onToggleSeat}
                                    isTurn={isTurn}
                                    activeHandIndex={isTurn ? currentTurn.handIndex : null}
                                />
                            </div>
                        );
                    })}
                </div>
            </div>
            {/* Rail outside the game board? Or just decorative at bottom of screen? 
           If outside, it might look disconnected on mobile. 
           Let's keep it simple: Rail is part of the "felt" decor in CSS.
       */}
            <div className="table-rail"></div>
        </div>
    );
}
