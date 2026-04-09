import React, { useState, useEffect } from 'react';

export default function InstallPrompt() {
    const [showPrompt, setShowPrompt] = useState(false);

    useEffect(() => {
        // Detect if device is iOS
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

        // Detect if app is already in standalone mode
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

        // Show prompt only on iOS and if not installed
        if (isIOS && !isStandalone) {
            // Check if user has dismissed it before (session storage for testing, or local for persistence)
            // User asked for "non-intrusive", let's use localStorage to respect dismissal
            const hasDismissed = localStorage.getItem('installPromptDismissed');
            if (!hasDismissed) {
                setShowPrompt(true);
            }
        }
    }, []);

    const handleDismiss = () => {
        setShowPrompt(false);
        localStorage.setItem('installPromptDismissed', 'true');
    };

    if (!showPrompt) return null;

    return (
        <div style={{
            position: 'fixed',
            bottom: '100px', // Above controls
            left: '50%',
            transform: 'translateX(-50%)',
            width: '90%',
            maxWidth: '350px',
            backgroundColor: 'rgba(30, 30, 30, 0.95)',
            backdropFilter: 'blur(10px)',
            color: '#fff',
            padding: '16px',
            borderRadius: '16px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            border: '1px solid #444',
            animation: 'fadeIn 0.5s ease-out'
        }}>
            <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translate(-50%, 20px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
      `}</style>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 'bold', fontSize: '1em', color: '#f0c040' }}>Install App for Offline Play</span>
                <button
                    onClick={handleDismiss}
                    style={{
                        background: 'none',
                        border: 'none',
                        color: '#aaa',
                        fontSize: '1.5em',
                        cursor: 'pointer',
                        padding: '0 5px',
                        lineHeight: 1
                    }}
                >
                    &times;
                </button>
            </div>
            <p style={{ margin: 0, fontSize: '0.9em', lineHeight: '1.4', color: '#ddd' }}>
                Tap the <strong>Share</strong> button <span style={{ fontSize: '1.2em' }}>⎋</span> below and select
                <strong style={{ color: '#fff' }}> "Add to Home Screen" <span style={{ fontSize: '1.2em' }}>┼</span></strong>.
            </p>
        </div>
    );
}
