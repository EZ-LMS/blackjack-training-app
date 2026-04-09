
const SUITS = ['H', 'D', 'C', 'S'];
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

export function createShoe(numDecks = 6) {
    let shoe = [];
    for (let i = 0; i < numDecks; i++) {
        for (const suit of SUITS) {
            for (const rank of RANKS) {
                shoe.push({
                    suit,
                    rank,
                    id: `${i}-${suit}-${rank}` // Unique ID for React keys
                });
            }
        }
    }
    return shoe;
}

export function shuffle(deck) {
    const newDeck = [...deck];
    for (let i = newDeck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
    }
    return newDeck;
}

export function getPenetration(currentDeckLength, totalCards) {
    return ((totalCards - currentDeckLength) / totalCards) * 100;
}
