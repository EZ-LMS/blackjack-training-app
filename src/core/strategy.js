
import basicStrategyData from '../data/basicStrategy.json' with { type: "json" };
import { getHandTotal, isSoft, canSplit, canDouble, CARD_VALUES } from './game.js';

const strategy = basicStrategyData.basicStrategy;

function parseRange(rangeStr) {
    if (rangeStr.includes(',')) {
        // Handle "A,2-A,3" which is special for soft hands
        // Actually the keys in JSON are like "A,2-A,3".
        // This is "Ace and 2" to "Ace and 3". 
        // The soft total for A,2 is 13. A,3 is 14.
        // So "13-14" equivalent? 
        // Wait, soft hands are usually looked up by total.
        // A,2 = 13 (Soft). A,3 = 14 (Soft).
        // Let's normalize soft keys to totals.
        return rangeStr.split('-').map(s => {
            const parts = s.split(',');
            if (parts.length === 2 && parts[0] === 'A') {
                return 11 + parseInt(parts[1]);
            }
            return parseInt(s);
        });
    }

    if (rangeStr.includes('-')) {
        const [min, max] = rangeStr.split('-').map(Number);
        return { min, max };
    }
    return { min: parseInt(rangeStr), max: parseInt(rangeStr) };
}

function findAction(table, rowKey, colKey) {
    // table is e.g. strategy.hard
    // rowKey is player total (e.g. 15)
    // colKey is dealer card value (e.g. 10)

    // Find matching row
    let actionMap = null;
    for (const rangeKey of Object.keys(table)) {
        // Special handling for soft/pairs keys in the JSON
        // The JSON keys for soft are "A,2-A,3" style or just totals? 
        // In the provided JSON: "A,2-A,3". This corresponds to Soft 13-14.

        // Let's try to match based on the provided JSON structure strictly.
        if (table === strategy.soft) {
            // RangeKey example: "A,2-A,3"
            // We can just convert rowKey (total) to "A,X" format?
            // Soft 13 -> "A,2". Soft 20 -> "A,9".
            // But the key is a range "A,2-A,3".

            // Let's helper function to check if a numeric total falls in the key's range.
            // A,2 is total 13. A,3 is total 14.
            const limits = getSoftRangeLimits(rangeKey);
            if (rowKey >= limits.min && rowKey <= limits.max) {
                actionMap = table[rangeKey];
                break;
            }
        } else if (table === strategy.pairs) {
            // rowKey here must be the pair card rank, e.g. "8" or "10" or "A".
            // The keys are "A,A", "2,2-3,3".
            // Let's passed in rowKey as the pair card value/rank?
            if (checkPairMatch(rangeKey, rowKey)) {
                actionMap = table[rangeKey];
                break;
            }
        } else {
            // Hard
            const { min, max } = parseRange(rangeKey);
            if (rowKey >= min && rowKey <= max) {
                actionMap = table[rangeKey];
                break;
            }
        }
    }

    if (!actionMap) return null;

    // Find matching column (Dealer upcard)
    for (const rangeKey of Object.keys(actionMap)) {
        const { min, max } = parseRange(rangeKey); // "2-11"
        if (colKey >= min && colKey <= max) {
            return actionMap[rangeKey]; // "H"
        }
    }
    return null;
}

function getSoftRangeLimits(key) {
    // key: "A,2-A,3" or "A,8-A,10"
    // Convert to totals. A=11. 
    // "A,2" -> 13.
    const parts = key.split('-');
    const minPart = parts[0]; // "A,2"
    const maxPart = parts[parts.length - 1]; // "A,3"

    const getVal = (s) => 11 + parseInt(s.split(',')[1]);
    return { min: getVal(minPart), max: getVal(maxPart) };
}

function checkPairMatch(key, rank) {
    // key: "2,2-3,3" or "A,A"
    // rank: "A", "10", "2", ...
    // Note: The JSON has "10,10" for tens.

    // Special case for tens: "10,10" usually covers 10s, Js, Qs, Ks if we treat them by Value.
    // But pairs strategy usually specific to Rank?
    // Actually for Basic Strategy, 10-J is treated as 20. Splitting 10s is generally NO.
    // The JSON key "10,10" implies value 10 pair.

    // Let's assume passed `rank` is normalized if needed, or we handle it.
    // If I split J, J -> rank is "J".
    // Is "J" in "10,10"? 
    // "10,10" is value 20.

    // Let's use numeric value for pairs check to be safe with the 10-cluster.
    // JSON keys: "A,A" (11), "2,2" (2), "9,9" (9).
    // range "2,2-3,3".

    // Let's parse key into value ranges.
    const parts = key.split('-');
    const minStr = parts[0].split(',')[0]; // "2" or "A"
    const maxStr = parts[parts.length - 1].split(',')[0];

    const val = (r) => r === 'A' ? 11 : (parseInt(r) || 10);
    const minVal = val(minStr);
    const maxVal = val(maxStr);

    const rankVal = val(rank);

    return rankVal >= minVal && rankVal <= maxVal;
}

export function getBestMove(playerHand, dealerUpCard) {
    // dealerUpCard is a card object. We need its value. A=11.
    let dVal = CARD_VALUES[dealerUpCard.rank];
    if (dealerUpCard.rank === 'A') dVal = 11;

    let move = 'H'; // Default

    // 1. Check Split
    if (canSplit(playerHand)) {
        // Check pairs table.
        // Pass rank of first card.
        const rank = playerHand[0].rank;
        const action = findAction(strategy.pairs, rank, dVal);

        // If strategy returns Split ('P') and we can split, do it.
        // Note: canSplit already checks if cards are same rank/value.
        if (action === 'P') return 'P';

        // If action is D/H/S, we continue to verify it. 
        // However, if we HAVE a pair, we should prioritize the Pair table's advice 
        // IF it's distinct from Hard/Soft tables?
        // Actually, if Pair table says "H" (e.g. 4,4 vs Ace), it means "Don't Split, Treat as Hard 8".
        // Use the action found here as the tentative move, but flow through logic.
        // But usually, Pair table is definitive: Split or (Treat as Total).

        // If action is NOT P, we fall through to Soft/Hard logic below? 
        // e.g. 5,5 vs 10. Pair table says "D".
        // If we just return 'D', we need to check canDouble later.
        // Let's hold the action if it's found.
        if (action) move = action;
        else {
            // Fall through if no pair action found (shouldn't happen for pairs)
        }
    }

    // If we didn't find a Split action (or we decided not to split), check Soft/Hard.
    // Note: If we had a pair of 5s, we might have set move='D'. 
    // We should probably re-evaluate as Hard 10 if we don't split?
    // The Pair table for 5,5 says D. That *is* the strategy.

    // If we didn't use the pair table (not a pair, or we decided not to split and want to confirm):
    if (!canSplit(playerHand) || move === 'H') {
        // Note: If 5,5 -> D. move is 'D'. We skip this block?
        // What if 5,5 -> D, but we can't double? We need fallback.

        // Let's simplify:
        // Always calculate Soft/Hard strategy as well, because we might need it for fallback.

        // 2. Check Soft
        if (isSoft(playerHand)) {
            const total = getHandTotal(playerHand);
            const action = findAction(strategy.soft, total, dVal);
            if (action) move = action;
        } else {
            // 3. Hard
            const total = getHandTotal(playerHand);
            const action = findAction(strategy.hard, total, dVal);
            if (action) move = action;
        }
    }

    // --- FALLBACK LOGIC ---

    // Prioritize Split constraint
    // If move is 'P' but !canSplit, fallback.
    // (This shouldn't happen if we gate the initial P check with canSplit, but good for safety)
    if (move === 'P' && !canSplit(playerHand)) {
        // Fallback to Hard/Soft strategy (which we might have skipped above?)
        // Re-calculate effectively.
        if (isSoft(playerHand)) {
            move = findAction(strategy.soft, getHandTotal(playerHand), dVal) || 'H';
        } else {
            move = findAction(strategy.hard, getHandTotal(playerHand), dVal) || 'H';
        }
    }

    // Prioritize Double constraint
    if (move === 'D' || move === 'Double') {
        if (!canDouble(playerHand)) {
            // Fallback logic
            const total = getHandTotal(playerHand);

            // Special Case: Soft 18 (A,7)
            // Strategy says Double vs 3-6.
            // If we can't double (e.g. A, 2, 5 -> Soft 18), 
            // The standard play is STAND (unless dealer has 9, 10, A -> Hit).
            // Basic strategy for Soft 18:
            // vs 2, 7, 8: S
            // vs 3-6: D (Fallback S)
            // vs 9-11: H

            if (isSoft(playerHand) && total === 18) {
                // Check dealer upcard for Soft 18 fallback
                // If dealer has 9, 10, A (values 9-11), we HIT.
                // Otherwise (2-8), we STAND.
                if (dVal >= 9) return 'H';
                return 'S';
            }

            // General Fallback for non-Soft-18 doubles: HIT.
            // e.g. Hard 9, 10, 11 -> D. If can't -> Hit.
            // Soft 13-17 -> D. If can't -> Hit.
            // Soft 19 -> (Usually S, but if chart says D... chart only says D for Soft 19 vs 6 is rare or never in basic)
            // JSON: Soft A,8 (19) -> S.

            return 'H';
        }
    }

    return move;
}

export function getRunningCount(card) {
    const v = CARD_VALUES[card.rank];
    if (card.rank === 'A' || v === 10) return -1;
    if (v >= 2 && v <= 6) return 1;
    return 0;
}
