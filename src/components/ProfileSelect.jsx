/**
 * ProfileSelect — Premium animated welcome screen.
 * Speaks to every user: students, developers, professionals, seniors, companies.
 */
import { useState, useEffect } from 'react';
import { Plus, ArrowRight, Trash2, Zap, CheckCircle, Clock, BarChart3, Users, Star, Shield } from 'lucide-react';
import { getInitials } from '../hooks/useProfiles';

/* ─── Rotating taglines per user persona ─── */
const PERSONAS = [
    { role: 'Student', line: 'Ace your deadlines. Own your semester.', color: '#818cf8' },
    { role: 'Developer', line: 'Ship faster. Track smarter. Zero friction.', color: '#34d399' },
    { role: 'Professional', line: 'Execute with precision. Lead with clarity.', color: '#f59e0b' },
    { role: 'Company', line: 'Align your team. Deliver on every promise.', color: '#06b6d4' },
    { role: 'Senior', line: 'Stay organised. Stay in control. Effortlessly.', color: '#c084fc' },
    { role: 'Everyone', line: 'Your tasks. Your pace. Your victory.', color: '#fb923c' },
];

/* ─── Feature pills ─── */
const FEATURES = [
    { Icon: CheckCircle, label: 'Smart task tracking' },
    { Icon: Clock, label: 'Built-in Pomodoro timer' },
    { Icon: BarChart3, label: 'Progress analytics' },
    { Icon: Users, label: 'Multi-user workspaces' },
    { Icon: Shield, label: '100% private & local' },
    { Icon: Star, label: 'Priority matrix view' },
];

export default function ProfileSelect({ profiles, onSelect, onCreate, onDelete }) {
    const [creating, setCreating] = useState(profiles.length === 0);
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [hoveredId, setHoveredId] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [personaIdx, setPersonaIdx] = useState(0);
    const [fadePersona, setFadePersona] = useState(true);
    const [mounted, setMounted] = useState(false);

    /* Entrance animation */
    useEffect(() => {
        const t = setTimeout(() => setMounted(true), 40);
        return () => clearTimeout(t);
    }, []);

    /* Rotate personas */
    useEffect(() => {
        const interval = setInterval(() => {
            setFadePersona(false);
            setTimeout(() => {
                setPersonaIdx((i) => (i + 1) % PERSONAS.length);
                setFadePersona(true);
            }, 350);
        }, 3200);
        return () => clearInterval(interval);
    }, []);

    const persona = PERSONAS[personaIdx];

    const handleCreate = (e) => {
        e.preventDefault();
        const trimmed = name.trim();
        if (!trimmed) { setError('Please enter your name.'); return; }
        if (trimmed.length > 30) { setError('Name must be 30 characters or fewer.'); return; }
        if (profiles.find((p) => p.name.toLowerCase() === trimmed.toLowerCase())) {
            setError('A workspace with this name already exists.'); return;
        }
        onCreate(trimmed);
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            position: 'relative',
            overflow: 'hidden',
        }}>
            {/* ── Animated ambient orbs ── */}
            <div style={{
                position: 'fixed', top: '-10%', left: '-5%',
                width: '600px', height: '600px', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(99,102,241,0.14) 0%, transparent 65%)',
                animation: 'orb1 8s ease-in-out infinite',
                pointerEvents: 'none',
            }} />
            <div style={{
                position: 'fixed', bottom: '-15%', right: '-5%',
                width: '700px', height: '700px', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 65%)',
                animation: 'orb2 10s ease-in-out infinite',
                pointerEvents: 'none',
            }} />
            <div style={{
                position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                width: '900px', height: '400px', borderRadius: '50%',
                background: 'radial-gradient(ellipse, rgba(99,102,241,0.05) 0%, transparent 70%)',
                pointerEvents: 'none',
            }} />

            {/* ── Floating feature pills (decorative) ── */}
            {FEATURES.map((f, i) => (
                <FloatingPill key={f.label} feature={f} index={i} visible={mounted} />
            ))}

            {/* ── Main content ── */}
            <div style={{
                width: '100%', maxWidth: '500px',
                position: 'relative', zIndex: 10,
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(24px)',
                transition: 'opacity 0.6s ease, transform 0.6s ease',
            }}>
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '36px' }}>
                    <div style={{
                        width: '72px', height: '72px', borderRadius: '22px',
                        background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 20px',
                        boxShadow: '0 0 0 1px rgba(99,102,241,0.3), 0 8px 48px rgba(99,102,241,0.5)',
                        animation: 'logoPulse 3s ease-in-out infinite',
                    }}>
                        <Zap size={36} color="#fff" fill="#fff" />
                    </div>

                    <h1 className="font-display" style={{
                        fontSize: '42px', fontWeight: 900, color: 'var(--color-text)',
                        letterSpacing: '-0.04em', lineHeight: 1, marginBottom: '12px',
                    }}>
                        Task<span style={{ color: '#818cf8' }}>Master</span>
                    </h1>

                    {/* Rotating persona line */}
                    <div style={{ height: '56px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: '8px',
                            background: `${persona.color}18`,
                            border: `1px solid ${persona.color}35`,
                            borderRadius: '999px', padding: '4px 14px 4px 10px',
                            marginBottom: '8px',
                            opacity: fadePersona ? 1 : 0,
                            transform: fadePersona ? 'translateY(0)' : 'translateY(-6px)',
                            transition: 'opacity 0.35s ease, transform 0.35s ease',
                        }}>
                            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: persona.color }} />
                            <span style={{ fontSize: '11px', fontWeight: 700, color: persona.color, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                {persona.role}
                            </span>
                        </div>
                        <p style={{
                            fontSize: '16px', color: 'var(--color-text-muted)',
                            fontWeight: 500, letterSpacing: '-0.01em',
                            opacity: fadePersona ? 1 : 0,
                            transform: fadePersona ? 'translateY(0)' : 'translateY(4px)',
                            transition: 'opacity 0.35s ease, transform 0.35s ease',
                        }}>
                            {persona.line}
                        </p>
                    </div>
                </div>

                {/* Card */}
                <div style={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '24px',
                    padding: '28px',
                    boxShadow: '0 24px 80px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.04) inset',
                    backdropFilter: 'blur(12px)',
                }}>
                    {/* Existing profiles */}
                    {!creating && profiles.length > 0 && (
                        <>
                            <div style={{ marginBottom: '8px' }}>
                                <p style={{
                                    fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)',
                                    textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '14px',
                                }}>
                                    Choose your workspace
                                </p>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {profiles.map((profile) => (
                                        <div key={profile.id} style={{ position: 'relative' }}
                                            onMouseEnter={() => setHoveredId(profile.id)}
                                            onMouseLeave={() => setHoveredId(null)}
                                        >
                                            {confirmDelete === profile.id ? (
                                                <div style={{
                                                    display: 'flex', alignItems: 'center', gap: '10px',
                                                    padding: '12px 16px',
                                                    background: 'rgba(239,68,68,0.06)',
                                                    border: '1px solid rgba(239,68,68,0.25)',
                                                    borderRadius: '14px',
                                                }}>
                                                    <span style={{ fontSize: '13px', color: 'var(--color-high)', flex: 1, fontWeight: 500 }}>
                                                        Delete "{profile.name}"?
                                                    </span>
                                                    <button className="btn btn-danger"
                                                        style={{ padding: '4px 14px', fontSize: '12px' }}
                                                        onClick={() => { onDelete(profile.id); setConfirmDelete(null); }}>
                                                        Delete
                                                    </button>
                                                    <button className="btn btn-ghost"
                                                        style={{ padding: '4px 14px', fontSize: '12px' }}
                                                        onClick={() => setConfirmDelete(null)}>
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <button id={`profile-select-${profile.id}`}
                                                    onClick={() => onSelect(profile.id)}
                                                    style={{
                                                        width: '100%', display: 'flex', alignItems: 'center',
                                                        gap: '14px', padding: '12px 14px',
                                                        background: hoveredId === profile.id
                                                            ? `${profile.color}12`
                                                            : 'var(--color-surface-2)',
                                                        border: `1px solid ${hoveredId === profile.id ? profile.color + '40' : 'var(--color-border)'}`,
                                                        borderRadius: '14px', cursor: 'pointer',
                                                        transition: 'all 0.18s ease', textAlign: 'left',
                                                    }}
                                                >
                                                    <div style={{
                                                        width: '44px', height: '44px', borderRadius: '13px',
                                                        background: `linear-gradient(135deg, ${profile.color}, ${profile.color}bb)`,
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        flexShrink: 0,
                                                        boxShadow: `0 4px 16px ${profile.color}45`,
                                                    }}>
                                                        <span style={{ fontSize: '16px', fontWeight: 900, color: '#fff', letterSpacing: '-0.02em' }}>
                                                            {getInitials(profile.name)}
                                                        </span>
                                                    </div>
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-text)' }}>
                                                            {profile.name}
                                                        </div>
                                                        <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '1px' }}>
                                                            Personal workspace
                                                        </div>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                        {hoveredId === profile.id && (
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); setConfirmDelete(profile.id); }}
                                                                style={{
                                                                    background: 'none', border: 'none', cursor: 'pointer',
                                                                    color: 'var(--color-text-muted)', padding: '4px',
                                                                    display: 'flex', borderRadius: '6px',
                                                                }}
                                                                aria-label={`Delete ${profile.name}`}
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        )}
                                                        <div style={{
                                                            width: '32px', height: '32px', borderRadius: '8px',
                                                            background: hoveredId === profile.id ? `${profile.color}20` : 'transparent',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            transition: 'background 0.18s',
                                                        }}>
                                                            <ArrowRight size={16}
                                                                color={hoveredId === profile.id ? profile.color : 'var(--color-text-muted)'}
                                                                style={{ transition: 'color 0.18s, transform 0.18s', transform: hoveredId === profile.id ? 'translateX(2px)' : 'none' }}
                                                            />
                                                        </div>
                                                    </div>
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div style={{ height: '1px', background: 'var(--color-border)', margin: '16px 0' }} />

                            <button id="create-new-profile-btn"
                                className="btn btn-ghost"
                                style={{
                                    width: '100%', justifyContent: 'center',
                                    border: '1px dashed var(--color-border)',
                                    borderRadius: '12px', fontWeight: 600,
                                }}
                                onClick={() => setCreating(true)}
                            >
                                <Plus size={16} />
                                Add another workspace
                            </button>
                        </>
                    )}

                    {/* Create form */}
                    {creating && (
                        <div>
                            <h2 className="font-display" style={{
                                fontSize: '22px', fontWeight: 800, color: 'var(--color-text)',
                                letterSpacing: '-0.025em', marginBottom: '6px',
                            }}>
                                {profiles.length === 0 ? "Let's get you started" : 'New workspace'}
                            </h2>
                            <p style={{
                                fontSize: '14px', color: 'var(--color-text-muted)',
                                marginBottom: '22px', lineHeight: 1.6,
                            }}>
                                {profiles.length === 0
                                    ? "Your workspace is private and stays on this device. No account needed — just enter your name and go."
                                    : 'Each workspace has its own tasks, timers, and progress — completely isolated.'}
                            </p>

                            <form onSubmit={handleCreate}>
                                <div className="form-group" style={{ marginBottom: '18px' }}>
                                    <label className="form-label" htmlFor="profile-name">
                                        Your name
                                    </label>
                                    <input
                                        id="profile-name"
                                        type="text"
                                        className="form-input"
                                        placeholder="e.g. Mthobisi, Alice, Dev Team…"
                                        value={name}
                                        maxLength={32}
                                        autoFocus
                                        onChange={(e) => { setName(e.target.value); setError(''); }}
                                        onKeyDown={(e) => e.key === 'Escape' && profiles.length > 0 && setCreating(false)}
                                        style={{ fontSize: '16px', height: '50px' }}
                                    />
                                    {error && (
                                        <span style={{ fontSize: '12px', color: 'var(--color-high)', marginTop: '6px', display: 'block' }}>
                                            {error}
                                        </span>
                                    )}
                                </div>

                                <div style={{ display: 'flex', gap: '10px' }}>
                                    {profiles.length > 0 && (
                                        <button
                                            type="button"
                                            className="btn btn-ghost"
                                            style={{ fontWeight: 600 }}
                                            onClick={() => { setCreating(false); setError(''); setName(''); }}
                                        >
                                            Back
                                        </button>
                                    )}
                                    <button
                                        type="submit"
                                        id="create-profile-submit-btn"
                                        className="btn btn-primary"
                                        disabled={!name.trim()}
                                        style={{
                                            flex: 1, justifyContent: 'center',
                                            height: '50px', fontSize: '15px', fontWeight: 700,
                                            borderRadius: '12px',
                                        }}
                                    >
                                        <ArrowRight size={18} />
                                        {profiles.length === 0 ? 'Launch My Workspace' : 'Create Workspace'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>

                {/* Trust badges */}
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    gap: '20px', marginTop: '20px', flexWrap: 'wrap',
                }}>
                    {[
                        { Icon: Shield, text: 'Private & local' },
                        { Icon: Zap, text: 'No account needed' },
                        { Icon: Star, text: 'Free forever' },
                    ].map(({ Icon, text }) => (
                        <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Icon size={13} color="var(--color-text-muted)" />
                            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500 }}>{text}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

/* ─── Floating pill helper ─── */
function FloatingPill({ feature, index, visible }) {
    const { Icon, label } = feature;

    // Position each pill around the screen edges
    const positions = [
        { top: '14%', left: '6%' },
        { top: '72%', left: '4%' },
        { top: '22%', right: '5%' },
        { top: '60%', right: '4%' },
        { top: '44%', left: '3%' },
        { top: '85%', right: '6%' },
    ];
    const pos = positions[index] || {};
    const delay = index * 0.12;
    const floatDelay = index * 0.7;

    return (
        <div style={{
            position: 'fixed', zIndex: 5,
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '8px 14px',
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '999px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
            fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)',
            whiteSpace: 'nowrap',
            opacity: visible ? 0.75 : 0,
            transform: visible ? 'translateY(0)' : 'translateY(16px)',
            transition: `opacity 0.6s ease ${delay + 0.4}s, transform 0.6s ease ${delay + 0.4}s`,
            animation: visible ? `float ${3.5 + floatDelay * 0.4}s ease-in-out ${floatDelay}s infinite` : 'none',
            ...pos,
        }}>
            <Icon size={14} color="var(--color-accent)" />
            {label}
        </div>
    );
}
