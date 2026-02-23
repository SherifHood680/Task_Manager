import { Keyboard, X } from 'lucide-react';
import { useEffect } from 'react';

const SHORTCUTS = [
    { key: 'N', desc: 'Create new task' },
    { key: '/', desc: 'Focus search bar' },
    { key: 'A', desc: 'Show all tasks' },
    { key: 'V', desc: 'Show active tasks' },
    { key: 'C', desc: 'Show completed tasks' },
    { key: 'Esc', desc: 'Close modal / clear search' },
];

export default function ShortcutsHelp({ onClose }) {
    useEffect(() => {
        const handler = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [onClose]);

    return (
        <div
            className="modal-overlay"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="shortcuts-title"
        >
            <div className="modal" style={{ maxWidth: '400px' }}>
                <div className="modal-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Keyboard size={20} color="#818cf8" />
                        <h2 id="shortcuts-title" className="font-display" style={{ fontSize: '18px', fontWeight: 700 }}>
                            Keyboard Shortcuts
                        </h2>
                    </div>
                    <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close shortcuts help">
                        <X size={18} />
                    </button>
                </div>
                <div className="modal-body">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {SHORTCUTS.map(({ key, desc }) => (
                            <div
                                key={key}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '8px 12px',
                                    borderRadius: 'var(--radius-sm)',
                                    background: 'var(--color-surface-2)',
                                }}
                            >
                                <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>{desc}</span>
                                <kbd style={{
                                    fontFamily: 'monospace',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    padding: '3px 9px',
                                    borderRadius: '5px',
                                    background: 'var(--color-bg)',
                                    border: '1px solid var(--color-border-hover)',
                                    color: '#818cf8',
                                    boxShadow: '0 2px 0 var(--color-border)',
                                }}>
                                    {key}
                                </kbd>
                            </div>
                        ))}
                    </div>
                    <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '16px', textAlign: 'center' }}>
                        Shortcuts are disabled when typing in an input field
                    </p>
                </div>
            </div>
        </div>
    );
}
