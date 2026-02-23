import { useEffect } from 'react';
import { Trash2, AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({ message, task, onConfirm, onCancel }) {
    // Keyboard handler
    useEffect(() => {
        const handler = (e) => {
            if (e.key === 'Escape') onCancel();
            if (e.key === 'Enter') onConfirm();
        };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [onConfirm, onCancel]);

    return (
        <div
            className="modal-overlay"
            onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-message"
        >
            <div className="confirm-dialog">
                {/* Icon */}
                <div style={{
                    width: '52px', height: '52px', borderRadius: '50%',
                    background: 'rgba(239,68,68,0.12)',
                    border: '1px solid rgba(239,68,68,0.25)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 16px',
                }}>
                    <AlertTriangle size={24} color="#f87171" />
                </div>

                <h3
                    id="confirm-title"
                    className="font-display"
                    style={{ fontSize: '18px', fontWeight: 700, textAlign: 'center', marginBottom: '8px' }}
                >
                    Delete Task?
                </h3>
                <p
                    id="confirm-message"
                    style={{ fontSize: '14px', color: 'var(--color-text-muted)', textAlign: 'center', marginBottom: '6px' }}
                >
                    {message || 'This action cannot be undone.'}
                </p>
                {task && (
                    <p style={{
                        fontSize: '13px', fontWeight: 600, textAlign: 'center',
                        color: 'var(--color-text)', marginBottom: '20px',
                        padding: '8px 12px', borderRadius: '8px',
                        background: 'var(--color-surface-2)',
                        border: '1px solid var(--color-border)',
                    }}>
                        "{task.title}"
                    </p>
                )}

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                    <button
                        id="confirm-cancel-btn"
                        className="btn btn-secondary"
                        onClick={onCancel}
                        autoFocus
                    >
                        Cancel
                    </button>
                    <button
                        id="confirm-delete-btn"
                        className="btn btn-danger"
                        onClick={onConfirm}
                    >
                        <Trash2 size={15} />
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}
