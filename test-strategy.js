
import { getBestMove } from './src/core/strategy.js';
import { getWinner, isSoft } from './src/core/game.js';

// Mock Card Factory
const C = (rank) => ({ rank, suit: 'H' });

// Test Cases
const tests = [
    // Hard
    { hand: [C('10'), C('6')], dealer: C('7'), expect: 'H', desc: '16 vs 7 -> Hit' },
    { hand: [C('10'), C('6')], dealer: C('6'), expect: 'S', desc: '16 vs 6 -> Stand' },
    { hand: [C('6'), C('5')], dealer: C('10'), expect: 'D', desc: '11 vs 10 -> Double' },

    // Correction: C('A'), C('6'). Soft 17.
    { hand: [C('A'), C('6')], dealer: C('2'), expect: 'H', desc: 'A,6 (Soft 17) vs 2 -> Hit (H17/Classic?)' },

    { hand: [C('A'), C('6')], dealer: C('3'), expect: 'D', desc: 'A,6 vs 3 -> Double' },

    // Pairs
    { hand: [C('8'), C('8')], dealer: C('10'), expect: 'P', desc: '8,8 vs 10 -> Split' },
    { hand: [C('10'), C('10')], dealer: C('6'), expect: 'S', desc: '10,10 vs 6 -> Stand' }
];

let failed = 0;
console.log("Running Strategy Tests...");

tests.forEach(t => {
    const action = getBestMove(t.hand, t.dealer);
    if (action === t.expect) {
        console.log(`✅ ${t.desc}`);
    } else {
        console.log(`❌ ${t.desc} | Expected ${t.expect}, Got ${action}`);
        failed++;
    }
});

if (failed === 0) console.log("All tests passed!");
else process.exit(1);
