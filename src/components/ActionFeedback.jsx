import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const variants = {
    initial: { opacity: 0, scale: 0.5, y: 0 },
    animate: { opacity: 1, scale: 1.2, y: -50, transition: { duration: 0.3 } },
    exit: { opacity: 0, scale: 1.5, transition: { duration: 0.2 } }
};

export default function ActionFeedback({ action }) {
    // action can be string: 'HIT', 'STAND', 'DOUBLE', 'SPLIT' or null

    return (
        <AnimatePresence>
            {action && (
                <motion.div
                    key={action + Date.now()} // Force re-render even if same action twice quickly
                    style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        pointerEvents: 'none',
                        zIndex: 1000,
                        color: 'rgba(255, 255, 255, 0.9)',
                        fontSize: '3rem',
                        fontWeight: 'bold',
                        textShadow: '0 0 10px rgba(0,0,0,0.8)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                    variants={variants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                >
                    {getIcon(action)}
                    <span style={{ fontSize: '1.5rem', marginTop: '10px' }}>{action}</span>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

const getIcon = (action) => {
    switch (action) {
        case 'HIT': return '👇';
        case 'STAND': return '👋';
        case 'DOUBLE': return '✖️2️⃣';
        case 'SPLIT': return '✌️';
        default: return '';
    }
};
