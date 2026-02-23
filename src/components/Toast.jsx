import { useState, useEffect, useCallback } from 'react';
import { CheckCircle, Trash2, Pencil, AlertTriangle, Info, X } from 'lucide-react';

let toastIdCounter = 0;

// Singleton store — works outside React
const listeners = new Set();
let toasts = [];

function notify(subscribers) {
    subscribers.forEach((fn) => fn([...toasts]));
}

export const toast = {
    success: (message, opts = {}) => addToast({ type: 'success', message, ...opts }),
    error: (message, opts = {}) => addToast({ type: 'error', message, ...opts }),
    info: (message, opts = {}) => addToast({ type: 'info', message, ...opts }),
    warning: (message, opts = {}) => addToast({ type: 'warning', message, ...opts }),
    /** Shows a toast with an undo button. Returns a promise resolving to true if undo clicked. */
    undo: (message, onUndo, duration = 5000) => {
        const id = addToast({ type: 'undo', message, duration });
        // Attach undo callback
        toasts = toasts.map((t) => t.id === id ? { ...t, onUndo } : t);
        notify(listeners);
        return id;
    },
};

function addToast({ type, message, duration = 3500, onUndo }) {
    const id = ++toastIdCounter;
    const toast = { id, type, message, duration, onUndo, visible: true };
    toasts = [toast, ...toasts].slice(0, 5); // max 5 toasts
    notify(listeners);

    // Auto dismiss
    setTimeout(() => removeToast(id), duration);
    return id;
}

function removeToast(id) {
    toasts = toasts.filter((t) => t.id !== id);
    notify(listeners);
}

const ICONS = {
    success: <CheckCircle size={16} />,
    error: <AlertTriangle size={16} />,
    warning: <AlertTriangle size={16} />,
    info: <Info size={16} />,
    undo: <Trash2 size={16} />,
};

const COLORS = {
    success: { bg: 'rgba(34,197,94,0.12)', border: 'rgba(34,197,94,0.3)', icon: '#22c55e' },
    error: { bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)', icon: '#f87171' },
    warning: { bg: 'rgba(234,179,8,0.12)', border: 'rgba(234,179,8,0.3)', icon: '#eab308' },
    info: { bg: 'rgba(99,102,241,0.12)', border: 'rgba(99,102,241,0.3)', icon: '#818cf8' },
    undo: { bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)', icon: '#f87171' },
};

export function ToastContainer() {
    const [items, setItems] = useState([]);

    useEffect(() => {
        const handler = (newToasts) => setItems(newToasts);
        listeners.add(handler);
        return () => listeners.delete(handler);
    }, []);

    if (!items.length) return null;

    return (
        <div
            aria-live="polite"
            aria-label="Notifications"
            style={{
                position: 'fixed',
                bottom: '24px',
                right: '24px',
                zIndex: 9999,
                display: 'flex',
                flexDirection: 'column-reverse',
                gap: '10px',
                maxWidth: '360px',
                width: '100%',
            }}
        >
            {items.map((t) => {
                const colors = COLORS[t.type] || COLORS.info;
                return (
                    <div
                        key={t.id}
                        role="alert"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '12px 16px',
                            background: 'var(--color-surface)',
                            border: `1px solid ${colors.border}`,
                            borderLeft: `3px solid ${colors.icon}`,
                            borderRadius: 'var(--radius-sm)',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                            animation: 'slideUp 0.25s cubic-bezier(0.34,1.4,0.64,1)',
                            backdropFilter: 'blur(12px)',
                        }}
                    >
                        <span style={{ color: colors.icon, flexShrink: 0 }}>{ICONS[t.type]}</span>
                        <span style={{ flex: 1, fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>
                            {t.message}
                        </span>
                        {t.onUndo && (
                            <button
                                onClick={() => { t.onUndo(); removeToast(t.id); }}
                                style={{
                                    background: 'rgba(255,255,255,0.08)',
                                    border: '1px solid rgba(255,255,255,0.15)',
                                    color: '#818cf8',
                                    borderRadius: '6px',
                                    padding: '3px 10px',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    flexShrink: 0,
                                }}
                            >
                                Undo
                            </button>
                        )}
                        <button
                            onClick={() => removeToast(t.id)}
                            aria-label="Dismiss notification"
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--color-text-muted)',
                                cursor: 'pointer',
                                padding: '2px',
                                display: 'flex',
                                alignItems: 'center',
                                flexShrink: 0,
                            }}
                        >
                            <X size={13} />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
