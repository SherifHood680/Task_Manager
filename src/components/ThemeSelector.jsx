import { X, Check, Palette } from 'lucide-react';
import { motion } from 'framer-motion';

const THEMES = [
    { id: 'dark', name: 'Modern Dark', color: '#0d0f1a', accent: '#6366f1', desc: 'The classic pro look' },
    { id: 'light', name: 'Modern Light', color: '#f1f3f9', accent: '#4f52d3', desc: 'Clean and readable' },
    { id: 'pure-black', name: 'Pure Black', color: '#000000', accent: '#ffffff', desc: 'True OLED monochrome' },
    { id: 'pure-white', name: 'Pure White', color: '#ffffff', accent: '#000000', desc: 'Clean paper-white minimal' },
    { id: 'midnight', name: 'Midnight Bloom', color: '#050510', accent: '#a855f7', desc: 'Deep cosmic purple' },
    { id: 'forest', name: 'Forest Whisper', color: '#0b110b', accent: '#22c55e', desc: 'Soothing nature shades' },
    { id: 'cyberpunk', name: 'Cyberpunk', color: '#000000', accent: '#f0ed17', desc: 'High-energy retro neon' },
    { id: 'glass', name: 'Frost Glass', color: '#090a16', accent: '#3b82f6', desc: 'Frosted blur & opacity' },
    { id: 'aura', name: 'Aura Glow', color: '#04010a', accent: '#d946ef', desc: 'Cyberpunk fuchsia & violet' },
    { id: 'notion-light', name: 'Notion Light', color: '#ffffff', accent: '#2383e2', desc: 'Warm ivory minimalist' },
    { id: 'notion-dark', name: 'Notion Dark', color: '#191919', accent: '#2eaadc', desc: 'Sleek dark mode' },
];

export default function ThemeSelector({ currentTheme, onSelect, onClose }) {
    return (
        <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <motion.div
                className="modal"
                initial={{ opacity: 0, scale: 0.92, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                style={{ maxWidth: '440px' }}
            >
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
            </motion.div>
        </motion.div>
    );
}
