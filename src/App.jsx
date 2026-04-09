
import React, { useState, useEffect, useRef } from 'react';
import Table from './components/Table';
import Controls from './components/Controls';
import BetWarningModal from './components/BetWarningModal';
import BankrollSettingsModal from './components/BankrollSettingsModal';
import InstallPrompt from './components/InstallPrompt';
import GestureOverlay from './components/GestureOverlay';
import { createShoe, shuffle, getPenetration } from './core/deck.js';
import { getHandTotal, isSoft, isBlackjack, canSplit, canDouble, getWinner } from './core/game.js';
import { getBestMove, getRunningCount as getCardCount } from './core/strategy.js';

const NUM_SEATS = 6;
const INITIAL_BALANCE = 1000;
const MIN_BET = 5;

export default function App() {
  // --- State ---
  const [deck, setDeck] = useState([]);
  const [seats, setSeats] = useState(Array(NUM_SEATS).fill(null).map((_, i) => ({ id: i, type: i === 3 ? 'user' : 'empty' })));
  const [seatStates, setSeatStates] = useState({}); // { seatId: { hands: [], activeHandIndex: 0, balance: 1000, bet: 10 } }
  const [dealerHand, setDealerHand] = useState([]);
  const [dealerHidden, setDealerHidden] = useState(true);

  const [gameState, setGameState] = useState('idle'); // idle, playing, dealer, resolution
  const [currentTurn, setCurrentTurn] = useState(null); // { seatIndex, handIndex }

  const [settings, setSettings] = useState({
    speed: 800,
    showStats: false,
    numDecks: 6
  });

  const [counts, setCounts] = useState({ running: 0 });
  const [toast, setToast] = useState(null);

  // Betting State
  const [currentBet, setCurrentBet] = useState(10); // User's bet for next round
  const [unitAmount, setUnitAmount] = useState(25); // Default unit for bet sizing advice

  // Effect to reset deck when numDecks changes
  useEffect(() => {
    console.log(`[Settings] NumDecks changed to ${settings.numDecks}. Resetting deck.`);
    setDeck([]); // Empty deck forces reshuffle on next deal
    setCounts({ running: 0 }); // Reset counts
    setToast(`Deck set to ${settings.numDecks}. Reshuffling next deal.`);
    setTimeout(() => setToast(null), 2000);
  }, [settings.numDecks]);

  // Betting Validation State
  const [showBetWarning, setShowBetWarning] = useState(false);
  const [pendingRecBet, setPendingRecBet] = useState(0);

  // Bankroll Modal State
  const [showBankrollModal, setShowBankrollModal] = useState(false);

  // --- Helpers ---
  const updateSeatState = (idx, newState) => {
    setSeatStates(prev => ({ ...prev, [idx]: { ...prev[idx], ...newState } }));
  };

  // --- Game Actions ---

  const handleDeal = async (forceDeal = false, overrideBet = null) => {
    if (gameState !== 'idle') return;

    // Determine effective bet for this specific deal action
    // If overrideBet is provided (from Modal), use it. Otherwise use currentBet state.
    const effectiveBet = (overrideBet !== null && typeof overrideBet === 'number') ? overrideBet : currentBet;

    console.log(`[handleDeal] Force: ${forceDeal}, Override: ${overrideBet}, Current: ${currentBet} -> Effective: ${effectiveBet}`);

    // Bet Validation Logic
    if (forceDeal !== true) {
      const rec = getRecBet();
      const userSeat = seats.find(s => s.type === 'user');

      // If user is playing, check bet
      if (userSeat) {
        // Check if user's intended bet (currentBet) matches recommendation
        if (currentBet !== rec) {
          setPendingRecBet(rec);
          setShowBetWarning(true);
          return; // Stop deal
        }
      }
    }

    setShowBetWarning(false); // Clear warning

    // Check if user has enough balance for Effective Bet
    const userSeat = seats.find(s => s.type === 'user');
    if (userSeat) {
      if (seatStates[userSeat.id].balance < effectiveBet) {
        setToast("Insufficient Funds!");
        setTimeout(() => setToast(null), 2000);
        return;
      }
    }

    // 1. Check Shuffle
    let currentDeck = [...deck];
    const pen = getPenetration(currentDeck.length, settings.numDecks * 52);
    if (pen > 75 || currentDeck.length < 20) {
      setToast("Shuffling...");
      await new Promise(r => setTimeout(r, 1000));
      currentDeck = shuffle(createShoe(settings.numDecks));
      setCounts({ running: 0 });
      setToast(null);
    }

    // 2. Setup Hands
    const newSeatStates = { ...seatStates };
    const participatingSeats = [];

    seats.forEach((seat, idx) => {
      if (seat.type !== 'empty') {
        participatingSeats.push(idx);
        // Set Bet
        let thisBet = MIN_BET;
        if (seat.type === 'user') {
          thisBet = effectiveBet;
          console.log(`[handleDeal] Setting User Bet to: ${thisBet}`);
        }

        newSeatStates[seat.id] = {
          ...newSeatStates[seat.id],
          bet: thisBet,
          hands: [{ cards: [], bet: thisBet, status: 'playing' }],
          activeHandIndex: 0
        };
      } else {
        newSeatStates[seat.id] = { ...newSeatStates[seat.id], hands: [] };
      }
    });

    if (participatingSeats.length === 0) {
      setToast("Click a seat to play!");
      setTimeout(() => setToast(null), 2000);
      return;
    }

    setSeatStates(newSeatStates);
    setDealerHand([]);
    setDealerHidden(true);
    setGameState('dealing');

    // 3. Deal Loop
    const newDealerHand = [];
    const draw = () => {
      const card = currentDeck.pop();
      updateCount(card);
      return card;
    };
    const wait = () => new Promise(r => setTimeout(r, settings.speed / 2));

    // Round 1
    for (const seatIdx of participatingSeats) {
      newSeatStates[seatIdx].hands[0].cards.push(draw());
      setSeatStates({ ...newSeatStates });
      setDeck([...currentDeck]);
      await wait();
    }

    // Dealer 1
    newDealerHand.push(draw());
    setDealerHand([...newDealerHand]);
    await wait();

    // Round 2
    for (const seatIdx of participatingSeats) {
      newSeatStates[seatIdx].hands[0].cards.push(draw());
      setSeatStates({ ...newSeatStates });
      setDeck([...currentDeck]);
      await wait();
    }

    // Dealer 2 (Hidden)
    const d2 = currentDeck.pop();
    newDealerHand.push(d2);
    setDealerHand([...newDealerHand]);
    setDeck([...currentDeck]);

    // Check Dealer BJ
    if (isBlackjack(newDealerHand)) {
      setDealerHidden(false);
      setGameState('resolution');
      updateCount(d2);
      resolveRound(newSeatStates, newDealerHand);
      return;
    }

    setGameState('playing');
    setCurrentTurn({ seatIndex: participatingSeats[0], handIndex: 0 });
  };

  const updateCount = (card) => {
    setCounts(prev => {
      const rc = prev.running + getCardCount(card);
      return { running: rc };
    });
  };

  // True count is derived from running count and remaining decks
  const decksRemaining = Math.max(0.5, Math.round(deck.length / 52 * 2) / 2);
  // Calculate true count - simply running / decks
  const trueCountVal = counts.running / decksRemaining;
  // Format for display/logic
  const trueCount = parseFloat(trueCountVal.toFixed(1));


  // --- Turn Logic ---
  useEffect(() => {
    if (gameState !== 'playing' || !currentTurn) return;

    const { seatIndex, handIndex } = currentTurn;
    const seat = seats[seatIndex];
    const seatState = seatStates[seatIndex];
    const hand = seatState.hands[handIndex];

    console.log(`[Turn] Seat ${seatIndex} Hand ${handIndex} | Status: ${hand ? hand.status : 'null'} | HandTotal: ${hand ? getHandTotal(hand.cards) : 'N/A'}`);

    if (!hand || hand.status !== 'playing') {
      console.log(`[Turn] Hand check failed or not playing. Advancing...`);
      advanceTurn();
      return;
    }

    // Check automatically if busted or 21 (and not started processing)
    const total = getHandTotal(hand.cards);
    if (total >= 21 || isBlackjack(hand.cards)) {
      console.log(`[Turn] Auto-resolving (Total: ${total}, BJ: ${isBlackjack(hand.cards)})`);
      // Auto stand on 21, or specialized 'blackjack' status for BJ
      if (isBlackjack(hand.cards)) {
        handleAction('blackjack');
      } else if (total > 21) {
        handleAction('bust');
      } else {
        handleAction('stand'); // Auto stand on 21
      }
      return;
    }

    if (seat.type === 'bot') {
      const timer = setTimeout(() => {
        const dealerUp = dealerHand[0];
        const move = getBestMove(hand.cards, dealerUp);
        console.log(`[Bot] Seat ${seatIndex} Move: ${move}`);
        performMove(move);
      }, settings.speed);
      return () => clearTimeout(timer);
    }

  }, [currentTurn, gameState, seatStates]);

  const performMove = (move) => {
    const { seatIndex, handIndex } = currentTurn;
    const hand = seatStates[seatIndex].hands[handIndex];
    const dealerUp = dealerHand[0];
    const suggested = getBestMove(hand.cards, dealerUp);

    const seat = seats[seatIndex];
    if (seat.type === 'user' && move !== suggested) {
      setToast(`Correction: Strategy says ${suggested}`);
      setTimeout(() => setToast(null), 1500);
      return;
    }
    handleAction(move);
  };

  const handleAction = (action) => {
    if (gameState !== 'playing' || !currentTurn) return;
    const { seatIndex, handIndex } = currentTurn;

    // Deep copy state for safety
    const newSeatStates = { ...seatStates };
    const seatToUpdate = { ...newSeatStates[seatIndex] };
    const newHands = seatToUpdate.hands.map(h => ({ ...h, cards: [...h.cards] })); // Deep copy ALL hands for this seat to be safe

    seatToUpdate.hands = newHands;
    newSeatStates[seatIndex] = seatToUpdate;

    const currentHand = newHands[handIndex];
    // Re-verify we have the right hand
    if (!currentHand) {
      console.error("handleAction: Missing hand!");
      return;
    }

    const currentDeck = [...deck];

    console.log(`[Action] Seat ${seatIndex} Hand ${handIndex} Action: ${action} | PrevStatus: ${currentHand.status}`);

    const draw = () => {
      const c = currentDeck.pop();
      updateCount(c);
      return c;
    }

    if (action === 'H' || action === 'Hit') {
      currentHand.cards.push(draw());
      const total = getHandTotal(currentHand.cards);
      if (total > 21) currentHand.status = 'busted';
    } else if (action === 'S' || action === 'Stand' || action === 'stand') {
      currentHand.status = 'stood';
    } else if (action === 'D' || action === 'Double') {
      currentHand.bet *= 2;
      currentHand.cards.push(draw());
      const total = getHandTotal(currentHand.cards);
      currentHand.status = total > 21 ? 'busted' : 'stood';
    } else if (action === 'P' || action === 'Split') {
      const splitCard = currentHand.cards.pop();
      const newHandObj = {
        cards: [splitCard],
        bet: currentHand.bet,
        status: 'playing'
      };
      currentHand.cards.push(draw());
      newHandObj.cards.push(draw());
      // Insert new hand
      newHands.splice(handIndex + 1, 0, newHandObj);
    } else if (action === 'bust') {
      currentHand.status = 'busted';
    } else if (action === 'blackjack') {
      currentHand.status = 'blackjack';
    }

    console.log(`[Action] New Status: ${currentHand.status}`);

    setDeck(currentDeck);
    setSeatStates(newSeatStates);
  };

  const advanceTurn = () => {
    const { seatIndex, handIndex } = currentTurn;
    const hands = seatStates[seatIndex].hands;

    console.log(`[AdvanceTurn] From Seat ${seatIndex} Hand ${handIndex}`);

    if (handIndex < hands.length - 1) {
      console.log(`[AdvanceTurn] Next Hand: ${handIndex + 1}`);
      setCurrentTurn({ seatIndex, handIndex: handIndex + 1 });
      return;
    }

    let nextSeatIdx = seatIndex + 1;
    while (nextSeatIdx < NUM_SEATS) {
      if (seats[nextSeatIdx].type !== 'empty') {
        console.log(`[AdvanceTurn] Next Seat: ${nextSeatIdx}`);
        setCurrentTurn({ seatIndex: nextSeatIdx, handIndex: 0 });
        return;
      }
      nextSeatIdx++;
    }

    console.log(`[AdvanceTurn] Dealer Turn`);
    startDealerTurn();
  };

  const startDealerTurn = async () => {
    setGameState('dealer');
    setCurrentTurn(null);
    setDealerHidden(false);

    let dHand = [...dealerHand];
    updateCount(dHand[1]);

    let deckCopy = [...deck];
    const draw = () => {
      const c = deckCopy.pop();
      updateCount(c);
      return c;
    }

    const mustHit = (h) => {
      const t = getHandTotal(h);
      if (t < 17) return true;
      if (t === 17 && isSoft(h)) return true;
      return false;
    };

    // Check if there are any active player hands (not busted or blackjack)
    // If everyone busted or has BJ, dealer doesn't need to hit (unless dealer also has BJ, but that was caught earlier)
    // Check if there are any active player hands (not busted or blackjack)
    let activeHandsCount = 0;
    seats.forEach(seat => {
      if (seat.type === 'empty') return;
      const st = seatStates[seat.id];
      if (!st || !st.hands) return;

      st.hands.forEach((h, hIdx) => {
        console.log(`[DealerCheck] Seat ${seat.id} Hand ${hIdx} Status: ${h.status}`);
        if (h.status === 'stood' || h.status === 'playing') {
          activeHandsCount++;
        }
      });
    });

    console.log(`[DealerCheck] Active Hands Count: ${activeHandsCount}`);

    if (activeHandsCount > 0) {
      console.log(`[DealerCheck] Dealer MUST play.`);
      while (mustHit(dHand)) {
        await new Promise(r => setTimeout(r, settings.speed));
        dHand.push(draw());
        setDealerHand([...dHand]);
        setDeck([...deckCopy]);
      }
    } else {
      console.log(`[DealerCheck] Dealer SKIPS turn (All Busted or BJ).`);
    }

    setGameState('resolution');
    resolveRound(seatStates, dHand);
  };

  const resolveRound = (finalSeatStates, finalDealerHand) => {
    const nextStates = { ...finalSeatStates };
    const dTotal = getHandTotal(finalDealerHand);

    seats.forEach(seat => {
      if (seat.type === 'empty') return;
      const st = nextStates[seat.id];
      st.hands.forEach(h => {
        const pTotal = getHandTotal(h.cards);
        const pBJ = isBlackjack(h.cards);

        if (h.status === 'busted') {
          st.balance -= h.bet;
          h.result = 'LOSE';
        } else {
          if (dTotal > 21) {
            st.balance += h.bet;
            h.result = 'WIN';
          } else {
            if (dTotal > pTotal) {
              st.balance -= h.bet;
              h.result = 'LOSE';
            } else if (pTotal > dTotal) {
              const payout = pBJ ? 1.5 : 1;
              st.balance += h.bet * payout;
              h.result = 'WIN';
            } else {
              h.result = 'PUSH';
            }
          }
        }
      });
    });
    setSeatStates(nextStates);

    setTimeout(() => {
      setGameState('idle');
    }, 3000);
  };

  const handleToggleSeat = (id) => {
    if (gameState !== 'idle') return;
    setSeats(seats.map(s => {
      if (s.id !== id) return s;
      const order = ['empty', 'user', 'bot'];
      const idx = order.indexOf(s.type);
      return { ...s, type: order[(idx + 1) % 3] };
    }));
  };

  const activeHand = currentTurn && seats[currentTurn.seatIndex].type === 'user'
    ? seatStates[currentTurn.seatIndex].hands[currentTurn.handIndex] : null;

  const activeCards = activeHand ? activeHand.cards : [];
  const canPerform = (type) => {
    if (!activeHand) return false;
    // Disable all actions if it's already a Blackjack (waiting for auto-resolution)
    if (isBlackjack(activeCards)) return false;

    if (type === 'H') return true;
    if (type === 'S') return true;
    if (type === 'D') return canDouble(activeCards);
    if (type === 'P') return canSplit(activeCards);
    return false;
  };

  // Find User Balance
  const userSeat = seats.find(s => s.type === 'user');
  const userBalance = userSeat ? (seatStates[userSeat.id]?.balance || 0) : 0;

  // Bet Sizing Advice
  const getRecBet = () => {
    // Check if shuffle will happen on next deal
    const pen = getPenetration(deck.length, settings.numDecks * 52);
    if (pen > 75 || deck.length < 20) {
      return 1 * unitAmount; // Reset count logic effectively
    }

    const tc = trueCount;
    if (tc < 2) return 1 * unitAmount;
    if (tc >= 2 && tc < 3) return 2 * unitAmount;
    if (tc >= 3 && tc < 4) return 4 * unitAmount;
    if (tc >= 4 && tc < 5) return 8 * unitAmount;
    if (tc >= 5) return 12 * unitAmount; // Max bet (12+ units logic)
    return 1 * unitAmount;
  };

  const recBet = getRecBet();

  return (
    <div className="app">
      <Table
        dealerHand={dealerHand}
        dealerHidden={dealerHidden}
        seats={seats}
        seatStates={seatStates}
        currentTurn={currentTurn}
        onToggleSeat={handleToggleSeat}
        onPerformAction={(action) => canPerform(action) && performMove(action)}
        onDeal={() => handleDeal(false)}
      />

      {toast && <div className="toast">{toast}</div>}

      {settings.showStats && (
        <div className="stats-panel">
          <div style={{ borderBottom: '1px solid #555', paddingBottom: 5, marginBottom: 5, color: '#f0c040' }}>HI-LO COUNT</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 15 }}>
            <span>Running:</span> <span style={{ fontWeight: 'bold' }}>{counts.running}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 15 }}>
            <span>True:</span> <span style={{ fontWeight: 'bold', color: trueCount > 1 ? '#4f4' : '#fff' }}>{trueCount}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 15, fontSize: '0.8em', marginTop: 5, color: '#888' }}>
            <span>Decks:</span> <span>{(deck.length / 52).toFixed(1)}</span>
          </div>

          <div style={{ marginTop: 10, paddingTop: 5, borderTop: '1px solid #555' }}>
            <div style={{ fontSize: '0.8em', color: '#aaa' }}>REC. BET (Unit: ${unitAmount})</div>
            <div style={{ fontSize: '1.1em', fontWeight: 'bold', color: '#4f4' }}>${recBet}</div>
          </div>
        </div>
      )}

      {showBetWarning && (
        <BetWarningModal
          trueCount={trueCount}
          currentBet={currentBet}
          idealBet={pendingRecBet}
          onConfirmCurrent={() => handleDeal(true, currentBet)}
          onConfirmIdeal={() => {
            setCurrentBet(pendingRecBet);
            handleDeal(true, pendingRecBet);
          }}
        />
      )}

      <div style={{ position: 'absolute', bottom: 20, width: '100%', zIndex: 100 }}>
        <Controls
          onHit={() => performMove('H')}
          onStand={() => performMove('S')}
          onDouble={() => performMove('D')}
          onSplit={() => performMove('P')}
          canHit={canPerform('H')}
          canStand={canPerform('S')}
          canDouble={canPerform('D')}
          canSplit={canPerform('P')}

          balance={userBalance} // Show user balance specifically
          bet={activeHand ? activeHand.bet : 0}

          // Betting Props
          currentBet={currentBet}
          onSetBet={(val) => setCurrentBet(val)}
          onClearBet={() => setCurrentBet(0)}
          onBuyIn={() => setShowBankrollModal(true)}

          settings={settings}
          onUpdateSettings={setSettings}
          gameRunning={gameState !== 'idle'}
          onDeal={handleDeal}
        />
      </div>

      {showBankrollModal && (
        <BankrollSettingsModal
          currentBalance={userBalance}
          currentUnit={unitAmount}
          onClose={() => setShowBankrollModal(false)}
          onConfirm={(newBalance, newUnit) => {
            const userSeat = seats.find(s => s.type === 'user');
            if (userSeat) {
              updateSeatState(userSeat.id, { balance: newBalance });
              setUnitAmount(newUnit);
              setToast(`Settings Saved: Balance $${newBalance}, Unit $${newUnit}`);
              setTimeout(() => setToast(null), 2000);
            }
            setShowBankrollModal(false);
          }}
        />
      )}

      <InstallPrompt />
      <GestureOverlay />
    </div>
  );
}
