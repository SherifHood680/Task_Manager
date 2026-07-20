import { CheckSquare, Zap, BarChart3, AlertTriangle, LayoutGrid, List, Download, Keyboard, SquareMousePointer, Bell, BellOff, BarChart2, Coffee, Upload, Grid3X3, Calendar, Palette, LogOut, Users, ChevronDown, FileText } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getInitials } from '../hooks/useProfiles';
import { getStats } from '../utils/taskHelpers';

export default function Header({
    tasks,
    onAddTask,
    view,
    onViewChange,
    onShowExport,
    onShowImport,
    onShowShortcuts,
    onShowAnalytics,
    onShowTimer,
    selectionMode,
    onToggleSelection,
    theme,
    onOpenThemes,
    notifPermission,
    onRequestNotif,
    // Profile
    activeProfile,
    profiles,
    onSwitchProfile,
    onSignOut,
}) {
    const stats = getStats(tasks);
    const isDark = theme === 'dark';
    const [profileOpen, setProfileOpen] = useState(false);
    const profileRef = useRef(null);

    // Close dropdown on outside click
    useEffect(() => {
        if (!profileOpen) return;
        const handler = (e) => {
            if (!profileRef.current?.contains(e.target)) setProfileOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [profileOpen]);

    return (
        <motion.header 
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            style={{
            background: isDark
                ? 'linear-gradient(180deg, rgba(13,15,26,0.98) 0%, rgba(13,15,26,0.8) 100%)'
                : 'linear-gradient(180deg, rgba(241,243,249,0.98) 0%, rgba(241,243,249,0.8) 100%)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid var(--color-border)',
            position: 'sticky',
            top: 0,
            zIndex: 40,
            transition: 'background 0.3s ease',
        }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
                {/* Top row */}
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '14px 0 10px', gap: '12px', flexWrap: 'wrap',
                }}>
                    {/* Logo */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{
                            width: '40px', height: '40px',
                            background: 'var(--color-accent)',
                            borderRadius: '12px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 4px 12px var(--color-accent-glow)',
                            flexShrink: 0,
                        }}>
                            <CheckSquare size={20} color="#fff" strokeWidth={2.5} />
                        </div>
                        <div>
                            <h1 className="font-display" style={{ fontSize: '22px', fontWeight: 800, lineHeight: 1, letterSpacing: '-0.02em' }}>
                                Task<span style={{ color: 'var(--color-accent)' }}>Master</span>
                            </h1>
                            <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 500, marginTop: '2px' }}>
                                Efficiency simplified
                            </p>
                        </div>
                    </div>

                    {/* Stats */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', background: 'var(--color-surface-2)', padding: '6px 16px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
                        <StatItem value={stats.total} label="TOTAL" />
                        <StatItem value={stats.completed} label="DONE" color="var(--color-low)" />
                        <StatItem value={stats.active} label="ACTIVE" color="var(--color-medium)" />
                        {stats.high > 0 && (
                            <StatItem value={stats.high} label="URGENT" color="var(--color-high)" title="High-priority active tasks" />
                        )}
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>

                        {/* Vibe Engine Theme Selector */}
                        <button
                            id="theme-btn"
                            className="btn btn-ghost btn-icon"
                            onClick={onOpenThemes}
                            aria-label="Open theme engine"
                            style={{ color: 'var(--color-accent)' }}
                        >
                            <Palette size={14} />
                        </button>

                        {/* Notification bell */}
                        <button
                            id="notif-btn"
                            className="btn btn-ghost btn-icon"
                            onClick={onRequestNotif}
                            aria-label={notifPermission === 'granted' ? 'Notifications enabled' : 'Enable notifications'}
                            style={{ color: notifPermission === 'granted' ? 'var(--color-accent)' : 'var(--color-text-muted)' }}
                        >
                            {notifPermission === 'granted' ? <Bell size={14} /> : <BellOff size={14} />}
                        </button>

                        {/* View toggle */}
                        <div style={{ display: 'flex', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
                            {[
                                { val: 'grid', Icon: LayoutGrid, label: 'Grid view' },
                                { val: 'list', Icon: List, label: 'List view' },
                                { val: 'matrix', Icon: Grid3X3, label: 'Matrix view' },
                                { val: 'calendar', Icon: Calendar, label: 'Calendar view' },
                                { val: 'notes', Icon: FileText, label: 'Smart notes' },
                            ].map(({ val, Icon, label }, i, arr) => (
                                <button
                                    key={val}
                                    className="btn btn-ghost btn-icon"
                                    style={{
                                        borderRadius: 0,
                                        borderRight: i < arr.length - 1 ? '1px solid var(--color-border)' : 'none',
                                        background: view === val ? 'var(--color-surface-2)' : 'transparent',
                                        color: view === val ? 'var(--color-accent)' : 'var(--color-text-muted)',
                                    }}
                                    onClick={() => onViewChange(val)}
                                    aria-label={label}
                                    aria-pressed={view === val}
                                >
                                    <Icon size={14} />
                                </button>
                            ))}
                        </div>

                        {/* Select mode */}
                        <button
                            className="btn btn-ghost btn-icon"
                            onClick={onToggleSelection}
                            data-tooltip={selectionMode ? 'Exit select' : 'Select tasks'}
                            aria-label={selectionMode ? 'Exit selection mode' : 'Select tasks for bulk actions'}
                            style={{ color: selectionMode ? 'var(--color-accent)' : 'var(--color-text-muted)' }}
                        >
                            <SquareMousePointer size={14} />
                        </button>

                        {/* Analytics */}
                        {tasks.length > 0 && (
                            <button id="analytics-btn" className="btn btn-ghost btn-icon" onClick={onShowAnalytics} aria-label="View analytics">
                                <BarChart2 size={14} />
                            </button>
                        )}

                        {/* Focus Timer */}
                        <button id="timer-btn" className="btn btn-ghost btn-icon" onClick={onShowTimer} aria-label="Open focus timer">
                            <Coffee size={14} />
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'var(--color-surface-2)', padding: '4px', borderRadius: '10px', border: '1px solid var(--color-border)' }}>
                            <button
                                id="shortcuts-btn"
                                className="btn btn-ghost btn-icon"
                                onClick={onShowShortcuts}
                                aria-label="Keyboard shortcuts"
                                style={{ width: '32px', height: '32px' }}
                            >
                                <Keyboard size={16} />
                            </button>
                            <button
                                id="import-btn"
                                className="btn btn-ghost btn-icon"
                                onClick={onShowImport}
                                aria-label="Import tasks"
                                style={{ width: '32px', height: '32px' }}
                            >
                                <Upload size={16} />
                            </button>
                            {tasks.length > 0 && (
                                <button
                                    id="export-btn"
                                    className="btn btn-ghost btn-icon"
                                    onClick={onShowExport}
                                    aria-label="Export tasks"
                                    style={{ width: '32px', height: '32px' }}
                                >
                                    <Download size={16} />
                                </button>
                            )}
                        </div>

                        {/* New task */}
                        <button id="add-task-btn" className="btn btn-primary" onClick={onAddTask} style={{ padding: '0 16px', height: '40px', borderRadius: '10px' }} aria-label="Create new task (N)">
                            <Zap size={16} fill="currentColor" />
                            <span>New Task</span>
                        </button>

                        {/* Profile avatar + dropdown */}
                        {activeProfile && (
                            <div style={{ position: 'relative' }} ref={profileRef}>
                                <button
                                    id="profile-menu-btn"
                                    onClick={() => setProfileOpen((v) => !v)}
                                    aria-label="Profile menu"
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        padding: '6px 10px 6px 6px',
                                        background: profileOpen ? 'var(--color-surface-2)' : 'transparent',
                                        border: `1px solid ${profileOpen ? 'var(--color-border-hover)' : 'var(--color-border)'}`,
                                        borderRadius: '12px', cursor: 'pointer',
                                        transition: 'all 0.15s ease',
                                    }}
                                >
                                    <div style={{
                                        width: '30px', height: '30px', borderRadius: '8px',
                                        background: activeProfile.color,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        flexShrink: 0,
                                    }}>
                                        <span style={{ fontSize: '12px', fontWeight: 800, color: '#fff', letterSpacing: '-0.01em' }}>
                                            {getInitials(activeProfile.name)}
                                        </span>
                                    </div>
                                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text)', maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {activeProfile.name}
                                    </span>
                                    <ChevronDown size={14} color="var(--color-text-muted)" style={{ transform: profileOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                                </button>

                                {/* Dropdown */}
                                {profileOpen && (
                                    <div style={{
                                        position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                                        background: 'var(--color-surface)',
                                        border: '1px solid var(--color-border)',
                                        borderRadius: '14px', padding: '8px',
                                        minWidth: '220px', zIndex: 100,
                                        boxShadow: '0 16px 48px rgba(0,0,0,0.3)',
                                        animation: 'slideDown 0.15s ease',
                                    }}>
                                        <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '4px 8px 8px' }}>
                                            Workspaces
                                        </p>
                                        {profiles.map((p) => (
                                            <button
                                                key={p.id}
                                                id={`switch-profile-${p.id}`}
                                                onClick={() => { onSwitchProfile(p.id); setProfileOpen(false); }}
                                                style={{
                                                    width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                                                    padding: '8px 10px', borderRadius: '10px', cursor: 'pointer',
                                                    background: p.id === activeProfile.id ? 'var(--color-surface-2)' : 'transparent',
                                                    border: 'none', textAlign: 'left', transition: 'background 0.1s',
                                                }}
                                                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-surface-2)'}
                                                onMouseLeave={(e) => e.currentTarget.style.background = p.id === activeProfile.id ? 'var(--color-surface-2)' : 'transparent'}
                                            >
                                                <div style={{
                                                    width: '28px', height: '28px', borderRadius: '7px',
                                                    background: p.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                                                }}>
                                                    <span style={{ fontSize: '11px', fontWeight: 800, color: '#fff' }}>{getInitials(p.name)}</span>
                                                </div>
                                                <span style={{ fontSize: '14px', fontWeight: p.id === activeProfile.id ? 700 : 500, color: 'var(--color-text)', flex: 1 }}>
                                                    {p.name}
                                                </span>
                                                {p.id === activeProfile.id && (
                                                    <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--color-low)' }} />
                                                )}
                                            </button>
                                        ))}
                                        <div style={{ height: '1px', background: 'var(--color-border)', margin: '6px 0' }} />
                                        <button
                                            id="sign-out-btn"
                                            onClick={() => { onSignOut(); setProfileOpen(false); }}
                                            style={{
                                                width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                                                padding: '8px 10px', borderRadius: '10px', cursor: 'pointer',
                                                background: 'transparent', border: 'none', color: 'var(--color-text-muted)',
                                                fontSize: '13px', fontWeight: 600, textAlign: 'left', transition: 'all 0.1s',
                                            }}
                                            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.07)'; e.currentTarget.style.color = 'var(--color-high)'; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-text-muted)'; }}
                                        >
                                            <LogOut size={15} />
                                            Switch user
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Progress bar */}
                {stats.total > 0 && (
                    <div style={{ paddingBottom: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <BarChart3 size={11} color="var(--color-text-muted)" />
                                <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 500 }}>Overall progress</span>
                            </div>
                            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-accent)' }}>{stats.completionPct}%</span>
                        </div>
                        <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${stats.completionPct}%` }} />
                        </div>
                        {stats.overdue > 0 && (
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px',
                                padding: '4px 10px', borderRadius: '6px',
                                background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                            }}>
                                <AlertTriangle size={11} color="#f87171" />
                                <span style={{ fontSize: '11px', color: '#f87171', fontWeight: 500 }}>
                                    {stats.overdue} task{stats.overdue !== 1 ? 's' : ''} overdue
                                </span>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </motion.header>
    );
}

function StatItem({ value, label, color, title }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '45px' }} title={title}>
            <span style={{
                fontSize: '18px',
                fontWeight: 800,
                color: color || 'var(--color-text)',
                lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
                letterSpacing: '-0.02em'
            }}>
                {value}
            </span>
            <span style={{ fontSize: '9px', fontWeight: 800, color: 'var(--color-text-muted)', letterSpacing: '0.05em', marginTop: '2px' }}>{label}</span>
        </div>
    );
}

function Divider() {
    return <div style={{ width: '1px', height: '28px', background: 'var(--color-border)' }} />;
}
