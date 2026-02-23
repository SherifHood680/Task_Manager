import { X, Check, Palette } from 'lucide-react';

const THEMES = [
    { id: 'dark', name: 'Modern Dark', color: '#0d0f1a', accent: '#6366f1', desc: 'The classic pro look' },
    { id: 'light', name: 'Modern Light', color: '#f1f3f9', accent: '#4f52d3', desc: 'Clean and readable' },
    { id: 'midnight', name: 'Midnight Bloom', color: '#050510', accent: '#a855f7', desc: 'Deep cosmic purple' },
    { id: 'forest', name: 'Forest Whisper', color: '#0b110b', accent: '#22c55e', desc: 'Soothing nature shades' },
    { id: 'cyberpunk', name: 'Cyberpunk', color: '#000000', accent: '#f0ed17', desc: 'High-energy retro neon' },
    { id: 'glass', name: 'Frost Glass', color: '#e2e8f0', accent: '#3b82f6', desc: 'Blur & semi-transparency' },
];

export default function ThemeSelector({ currentTheme, onSelect, onClose }) {
    return (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <div className="modal" style={{ maxWidth: '440px' }}>
                <div className="modal-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                            width: '32px', height: '32px', borderRadius: '8px',
                            background: 'var(--color-accent)', display: 'flex',
                            alignItems: 'center', justifyContent: 'center', color: '#fff'
                        }}>
                            <Palette size={18} />
                        </div>
                        <div>
                            <h2 className="font-display" style={{ fontSize: '18px', fontWeight: 700 }}>Vibe Engine</h2>
                            <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Select your productivity aesthetic</p>
                        </div>
                    </div>
                    <button className="btn btn-ghost btn-icon" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                <div className="modal-body" style={{
                    display: 'grid', gridTemplateColumns: '1fr', gap: '10px', padding: '0 20px 20px'
                }}>
                    {THEMES.map((theme) => (
                        <button
                            key={theme.id}
                            onClick={() => onSelect(theme.id)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '16px',
                                padding: '12px', borderRadius: '12px',
                                background: currentTheme === theme.id ? 'var(--color-surface-2)' : 'transparent',
                                border: `1px solid ${currentTheme === theme.id ? 'var(--color-accent)' : 'var(--color-border)'}`,
                                cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left',
                                outline: 'none', position: 'relative'
                            }}
                        >
                            {/* Theme Preview Swatch */}
                            <div style={{
                                width: '48px', height: '48px', borderRadius: '10px',
                                background: theme.color, border: '2px solid rgba(128,128,128,0.2)',
                                position: 'relative', overflow: 'hidden', flexShrink: 0
                            }}>
                                <div style={{
                                    position: 'absolute', bottom: 0, right: 0,
                                    width: '60%', height: '60%', background: theme.accent,
                                    borderRadius: '10px 0 0 0'
                                }} />
                            </div>

                            <div style={{ flex: 1 }}>
                                <div style={{
                                    fontSize: '14px', fontWeight: 700,
                                    color: currentTheme === theme.id ? 'var(--color-accent)' : 'var(--color-text)'
                                }}>
                                    {theme.name}
                                </div>
                                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                                    {theme.desc}
                                </div>
                            </div>

                            {currentTheme === theme.id && (
                                <div style={{
                                    width: '24px', height: '24px', borderRadius: '50%',
                                    background: 'var(--color-accent)', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center', color: '#fff'
                                }}>
                                    <Check size={14} strokeWidth={3} />
                                </div>
                            )}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
