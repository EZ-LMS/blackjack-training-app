
export const CARD_VALUES = {
    '2': 2, '3': 3, '4': 4, '5': 5, '6': 6,
    '7': 7, '8': 8, '9': 9, '10': 10,
    'J': 10, 'Q': 10, 'K': 10, 'A': 11
};

export function getHandTotal(hand) {
    let total = 0;
    let aces = 0;

    for (const card of hand) {
        total += CARD_VALUES[card.rank];
        if (card.rank === 'A') aces++;
    }

    while (total > 21 && aces > 0) {
        total -= 10;
        aces--;
    }

    return total;
}

export function isSoft(hand) {
    let total = 0;
    let aces = 0;
    for (const card of hand) {
        total += CARD_VALUES[card.rank];
        if (card.rank === 'A') aces++;
    }
    return aces > 0 && total <= 21 && total === getHandTotal(hand) + (aces > 0 && getHandTotal(hand) <= 11 ? 10 : 0);
    // Wait, simpler logic:
    // If we have an ace contributing 11, it's soft.
    // We calculate total counting all aces as 11 first.
    let rawTotal = 0;
    let aceCount = 0;
    for (const card of hand) {
        rawTotal += CARD_VALUES[card.rank];
        if (card.rank === 'A') aceCount++;
    }

    // We deduct 10 for each ace until we are <= 21. 
    // If we still have an ace counted as 11 (meaning we didn't deduct for ALL aces), it is soft.
    let usedDeductions = 0;
    let currentTotal = rawTotal;

    while (currentTotal > 21 && usedDeductions < aceCount) {
        currentTotal -= 10;
        usedDeductions++;
    }

    // If we have aces remaining that are NOT deducted (usedDeductions < aceCount), then one of them is an 11.
    return usedDeductions < aceCount && currentTotal <= 21;
}

export function isBlackjack(hand) {
    return hand.length === 2 && getHandTotal(hand) === 21;
}

export function isBusted(hand) {
    return getHandTotal(hand) > 21;
}

export function canSplit(hand) {
    if (hand.length !== 2) return false;
    // Standard rules usually allow splitting any 10-value cards (e.g. J+K), not just identical ranks.
    // But strict pairs check ranks. Let's support 10-value equivalence.
    const v1 = CARD_VALUES[hand[0].rank];
    const v2 = CARD_VALUES[hand[1].rank];
    return v1 === v2;
}

export function canDouble(hand) {
    return hand.length === 2;
}

export function getWinner(playerHand, dealerHand) {
    const pScore = getHandTotal(playerHand);
    const dScore = getHandTotal(dealerHand);
    const pBJ = isBlackjack(playerHand);
    const dBJ = isBlackjack(dealerHand);

    if (pScore > 21) return 'DEALER';
    if (dScore > 21) return 'PLAYER';

    if (pBJ && !dBJ) return 'PLAYER_BJ';
    if (!pBJ && dBJ) return 'DEALER_BJ';
    if (pBJ && dBJ) return 'PUSH';

    if (pScore > dScore) return 'PLAYER';
    if (dScore > pScore) return 'DEALER';
    return 'PUSH';
}
