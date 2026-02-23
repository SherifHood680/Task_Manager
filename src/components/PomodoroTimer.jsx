/**
 * Pomodoro / Focus Timer
 * - Floating panel, dockable to bottom-left
 * - Link to any task to show its title in the panel
 * - Updates browser tab title with countdown
 * - Work (25 min) / Short Break (5 min) / Long Break (15 min) cycles
 * - Plays a soft audio beep (Web Audio API) on completion
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { X, Play, Pause, RotateCcw, Coffee, Zap, ChevronDown, ChevronUp } from 'lucide-react';

const MODES = [
    { key: 'work', label: 'Focus', minutes: 25, color: '#6366f1' },
    { key: 'short', label: 'Short Break', minutes: 5, color: '#22c55e' },
    { key: 'long', label: 'Long Break', minutes: 15, color: '#f59e0b' },
];

function playDing() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const times = [0, 0.15, 0.3];
        times.forEach((t, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = 880 - i * 110;
            gain.gain.setValueAtTime(0.3, ctx.currentTime + t);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.4);
            osc.start(ctx.currentTime + t);
            osc.stop(ctx.currentTime + t + 0.5);
        });
    } catch { }
}

function fmt(s) {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
}

export default function PomodoroTimer({ linkedTask, onUnlink, onClose }) {
    const [modeIdx, setModeIdx] = useState(0);
    const [seconds, setSeconds] = useState(MODES[0].minutes * 60);
    const [running, setRunning] = useState(false);
    const [cycles, setCycles] = useState(0);
    const [minimized, setMinimized] = useState(false);
    const originalTitle = useRef(document.title);
    const intervalRef = useRef(null);

    const mode = MODES[modeIdx];
    const total = mode.minutes * 60;
    const pct = ((total - seconds) / total) * 100;

    // Update tab title
    useEffect(() => {
        if (running || seconds < total) {
            document.title = `${fmt(seconds)} — ${mode.label} | TaskMaster`;
        } else {
            document.title = originalTitle.current;
        }
        return () => { document.title = originalTitle.current; };
    }, [seconds, running, mode]);

    // Countdown
    useEffect(() => {
        if (!running) { clearInterval(intervalRef.current); return; }
        intervalRef.current = setInterval(() => {
            setSeconds((s) => {
                if (s <= 1) {
                    clearInterval(intervalRef.current);
                    setRunning(false);
                    playDing();
                    // Auto-advance cycle
                    setCycles((c) => c + 1);
                    const next = modeIdx === 0
                        ? (cycles + 1) % 4 === 0 ? 2 : 1  // every 4 work cycles → long break
                        : 0;
                    setModeIdx(next);
                    setSeconds(MODES[next].minutes * 60);
                    return 0;
                }
                return s - 1;
            });
        }, 1000);
        return () => clearInterval(intervalRef.current);
    }, [running, modeIdx, cycles]);

    const switchMode = (idx) => {
        setModeIdx(idx);
        setSeconds(MODES[idx].minutes * 60);
        setRunning(false);
    };

    const reset = () => {
        setSeconds(mode.minutes * 60);
        setRunning(false);
    };

    // SVG ring
    const R = 52, C = 2 * Math.PI * R;
    const dash = C - (pct / 100) * C;

    return (
        <div style={{
            position: 'fixed', bottom: '24px', left: '24px', zIndex: 60,
            background: 'var(--color-surface)',
            border: `1px solid ${mode.color}40`,
            borderRadius: 'var(--radius-lg)',
            boxShadow: `0 8px 40px rgba(0,0,0,0.4), 0 0 0 1px ${mode.color}20, 0 0 30px ${mode.color}15`,
            width: minimized ? '200px' : '260px',
            overflow: 'hidden',
            transition: 'width 0.3s ease, box-shadow 0.3s',
            userSelect: 'none',
        }}>

            {/* Header bar */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 14px',
                background: `${mode.color}12`,
                borderBottom: `1px solid ${mode.color}25`,
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <Coffee size={14} color={mode.color} />
                    <span style={{ fontSize: '12px', fontWeight: 700, color: mode.color }}>
                        {minimized ? fmt(seconds) : 'Focus Timer'}
                    </span>
                    {cycles > 0 && (
                        <span style={{
                            fontSize: '10px', fontWeight: 700, padding: '1px 6px',
                            borderRadius: '999px', background: `${mode.color}20`, color: mode.color,
                        }}>
                            {cycles}🍅
                        </span>
                    )}
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                        onClick={() => setMinimized((v) => !v)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex' }}
                        aria-label={minimized ? 'Expand timer' : 'Minimize timer'}
                    >
                        {minimized ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                    <button
                        onClick={onClose}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex' }}
                        aria-label="Close timer"
                    >
                        <X size={14} />
                    </button>
                </div>
            </div>

            {!minimized && (
                <div style={{ padding: '16px' }}>
                    {/* Mode tabs */}
                    <div style={{ display: 'flex', gap: '4px', marginBottom: '16px' }}>
                        {MODES.map((m, i) => (
                            <button key={m.key} onClick={() => switchMode(i)} style={{
                                flex: 1, padding: '5px 4px', fontSize: '10px', fontWeight: 600,
                                border: 'none', borderRadius: '6px', cursor: 'pointer',
                                background: modeIdx === i ? m.color : 'var(--color-surface-2)',
                                color: modeIdx === i ? '#fff' : 'var(--color-text-muted)',
                                transition: 'all 0.2s',
                            }}>
                                {m.label}
                            </button>
                        ))}
                    </div>

                    {/* Ring */}
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
                        <svg width="128" height="128" viewBox="0 0 128 128">
                            <circle cx="64" cy="64" r={R} fill="none" stroke="var(--color-border)" strokeWidth="8" />
                            <circle cx="64" cy="64" r={R} fill="none"
                                stroke={mode.color} strokeWidth="8"
                                strokeLinecap="round"
                                strokeDasharray={C}
                                strokeDashoffset={dash}
                                transform="rotate(-90 64 64)"
                                style={{ transition: 'stroke-dashoffset 0.9s ease, stroke 0.3s' }}
                            />
                            <text x="64" y="60" textAnchor="middle" fill="var(--color-text)"
                                fontFamily="'Outfit', sans-serif" fontSize="24" fontWeight="700">
                                {fmt(seconds)}
                            </text>
                            <text x="64" y="78" textAnchor="middle" fill="var(--color-text-muted)"
                                fontFamily="'Inter', sans-serif" fontSize="11">
                                {mode.label}
                            </text>
                        </svg>
                    </div>

                    {/* Linked task */}
                    {linkedTask && (
                        <div style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '6px 10px', marginBottom: '12px',
                            background: 'var(--color-surface-2)', borderRadius: '8px',
                            border: '1px solid var(--color-border)',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                                <Zap size={11} color={mode.color} />
                                <span style={{ fontSize: '11px', color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {linkedTask.title}
                                </span>
                            </div>
                            <button onClick={onUnlink} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex', flexShrink: 0 }}>
                                <X size={11} />
                            </button>
                        </div>
                    )}

                    {/* Controls */}
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={reset} style={{
                            flex: '0 0 36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: 'var(--color-surface-2)', border: '1px solid var(--color-border)',
                            borderRadius: '8px', cursor: 'pointer', color: 'var(--color-text-muted)',
                        }} aria-label="Reset timer">
                            <RotateCcw size={14} />
                        </button>
                        <button onClick={() => setRunning((r) => !r)} style={{
                            flex: 1, height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
                            background: `linear-gradient(135deg, ${mode.color}, ${mode.color}cc)`,
                            border: 'none', borderRadius: '8px', cursor: 'pointer',
                            color: '#fff', fontWeight: 600, fontSize: '13px',
                            boxShadow: `0 4px 15px ${mode.color}40`,
                            transition: 'all 0.2s',
                        }} aria-label={running ? 'Pause timer' : 'Start timer'}>
                            {running ? <Pause size={15} /> : <Play size={15} />}
                            {running ? 'Pause' : 'Start'}
                        </button>
                    </div>
                </div>
            )}

            {/* Minimized controls */}
            {minimized && (
                <div style={{ display: 'flex', gap: '6px', padding: '8px 12px', alignItems: 'center' }}>
                    <button onClick={reset} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex' }}>
                        <RotateCcw size={12} />
                    </button>
                    <button onClick={() => setRunning((r) => !r)} style={{
                        flex: 1, height: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: mode.color, border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#fff', fontSize: '11px', fontWeight: 600,
                    }}>
                        {running ? <><Pause size={11} /> Pause</> : <><Play size={11} /> Start</>}
                    </button>
                </div>
            )}
        </div>
    );
}
