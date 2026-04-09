import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GestureOverlay() {
    const [show, setShow] = useState(false);

    useEffect(() => {
        // Show only once per session or if flag not set
        const seen = localStorage.getItem('gesture_tutorial_seen_v1');
        if (!seen) {
            setShow(true);
        }
    }, []);

    const handleDismiss = () => {
        setShow(false);
        localStorage.setItem('gesture_tutorial_seen_v1', 'true');
    };

    if (!show) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={handleDismiss}
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100dvh',
                    backgroundColor: 'rgba(0,0,0,0.85)',
                    zIndex: 9999,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    padding: '20px',
                    textAlign: 'center'
                }}
            >
                <h2 style={{ color: '#f0c040', marginBottom: '30px' }}>Gesture Controls</h2>

                <div style={gridStyle}>
                    <Instruction icon="👇" action="TAP" desc="to HIT" />
                    <Instruction icon="👋" action="SWIPE ↔️" desc="to STAND" />
                    <Instruction icon="✖️2️⃣" action="DOUBLE TAP" desc="to DOUBLE" />
                    <Instruction icon="✌️" action="SWIPE ⬆️" desc="to SPLIT" />
                </div>

                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleDismiss}
                    style={{
                        marginTop: '40px',
                        padding: '12px 30px',
                        fontSize: '1.2rem',
                        backgroundColor: '#4f4',
                        color: '#000',
                        border: 'none',
                        borderRadius: '25px',
                        fontWeight: 'bold',
                        cursor: 'pointer'
                    }}
                >
                    Got it!
                </motion.button>

                <div style={{ marginTop: '20px', fontSize: '0.8rem', color: '#aaa' }}>
                    Tap anywhere to close
                </div>
            </motion.div>
        </AnimatePresence>
    );
}

const Instruction = ({ icon, action, desc }) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
        <div style={{ fontSize: '3rem', marginBottom: '5px' }}>{icon}</div>
        <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{action}</div>
        <div style={{ color: '#ccc' }}>{desc}</div>
    </div>
);

const gridStyle = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '30px',
    width: '100%',
    maxWidth: '400px'
};
