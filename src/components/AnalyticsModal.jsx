/**
 * Analytics Dashboard Modal
 * Shows: completion rate donut, tasks by category bars, 
 * priority breakdown, 30-day activity heatmap, productivity streak.
 * Pure SVG/CSS — no chart library.
 */
import { useMemo } from 'react';
import { X, TrendingUp, Target, Flame, Award } from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../constants';

function getCompletedAt(task) {
    return task.status === 'completed' && task.updatedAt ? task.updatedAt : null;
}

export default function AnalyticsModal({ tasks, onClose }) {
    const stats = useMemo(() => {
        const total = tasks.length;
        const completed = tasks.filter((t) => t.status === 'completed').length;
        const active = total - completed;
        const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

        // By category
        const byCat = CATEGORIES.map((cat) => {
            const all = tasks.filter((t) => t.category === cat.value);
            const done = all.filter((t) => t.status === 'completed').length;
            return { ...cat, total: all.length, done, pct: all.length ? Math.round((done / all.length) * 100) : 0 };
        }).filter((c) => c.total > 0);

        // By priority
        const byPri = PRIORITIES.map((p) => {
            const all = tasks.filter((t) => t.priority === p.value);
            const done = all.filter((t) => t.status === 'completed').length;
            return { ...p, total: all.length, done };
        });

        // 30-day heatmap
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const days = Array.from({ length: 35 }, (_, i) => {
            const d = new Date(today);
            d.setDate(d.getDate() - (34 - i));
            const key = d.toISOString().split('T')[0];
            const count = tasks.filter((t) => {
                const at = getCompletedAt(t);
                return at && at.split('T')[0] === key;
            }).length;
            return { date: d, key, count };
        });
        const maxDay = Math.max(...days.map((d) => d.count), 1);

        // Streak
        let streak = 0;
        for (let i = 34; i >= 0; i--) {
            if (days[i].count > 0) streak++;
            else break;
        }

        // Subtask stats
        const totalSub = tasks.reduce((s, t) => s + (t.subtasks?.length || 0), 0);
        const doneSub = tasks.reduce((s, t) => s + (t.subtasks?.filter((st) => st.done).length || 0), 0);

        // Recurring count
        const recurringCount = tasks.filter((t) => t.recurring).length;

        return { total, completed, active, pct, byCat, byPri, days, maxDay, streak, totalSub, doneSub, recurringCount };
    }, [tasks]);

    return (
        <div
            className="modal-overlay"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
            role="dialog" aria-modal="true" aria-labelledby="analytics-title"
        >
            <div className="modal" style={{ maxWidth: '680px' }}>
                {/* Header */}
                <div className="modal-header" style={{ paddingBottom: '16px' }}>
                    <div>
                        <h2 id="analytics-title" className="font-display" style={{ fontSize: '20px', fontWeight: 700 }}>
                            📊 Analytics Dashboard
                        </h2>
                        <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                            Your productivity at a glance
                        </p>
                    </div>
                    <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close analytics">
                        <X size={18} />
                    </button>
                </div>

                <div className="modal-body" style={{ paddingTop: 0 }}>
                    {tasks.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-muted)' }}>
                            <p style={{ fontSize: '40px', marginBottom: '12px' }}>📭</p>
                            <p>No tasks yet. Add some tasks to see your analytics.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                            {/* ── Top KPI cards ── */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                                <KpiCard icon={<Target size={16} color="#6366f1" />} value={`${stats.pct}%`} label="Completion" accent="#6366f1" />
                                <KpiCard icon={<Flame size={16} color="#f59e0b" />} value={stats.streak} label="Day streak" accent="#f59e0b" />
                                <KpiCard icon={<TrendingUp size={16} color="#22c55e" />} value={stats.completed} label="Completed" accent="#22c55e" />
                                <KpiCard icon={<Award size={16} color="#ec4899" />} value={stats.recurringCount} label="Recurring" accent="#ec4899" />
                            </div>

                            {/* ── Completion Donut + Priority breakdown ── */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                {/* Donut */}
                                <Section title="Overall Progress">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                        <DonutChart pct={stats.pct} completed={stats.completed} total={stats.total} />
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <LegendItem color="#6366f1" label="Completed" value={stats.completed} />
                                            <LegendItem color="var(--color-border-hover)" label="Active" value={stats.active} />
                                            {stats.totalSub > 0 && (
                                                <LegendItem color="#22c55e" label="Subtasks done" value={`${stats.doneSub}/${stats.totalSub}`} />
                                            )}
                                        </div>
                                    </div>
                                </Section>

                                {/* Priority */}
                                <Section title="By Priority">
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        {stats.byPri.map((p) => (
                                            <div key={p.value}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: p.color, display: 'inline-block' }} />
                                                        {p.label}
                                                    </span>
                                                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text)' }}>
                                                        {p.done}/{p.total}
                                                    </span>
                                                </div>
                                                <div style={{ height: '6px', background: 'var(--color-border)', borderRadius: '3px', overflow: 'hidden' }}>
                                                    <div style={{
                                                        height: '100%', width: p.total ? `${(p.done / p.total) * 100}%` : '0%',
                                                        background: p.color, borderRadius: '3px',
                                                        transition: 'width 0.6s cubic-bezier(.4,0,.2,1)',
                                                    }} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </Section>
                            </div>

                            {/* ── By Category ── */}
                            <Section title="By Category">
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {stats.byCat.length === 0 ? (
                                        <p style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>No category data yet.</p>
                                    ) : stats.byCat.sort((a, b) => b.total - a.total).map((cat) => (
                                        <div key={cat.value} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <span style={{ fontSize: '14px', width: '20px', textAlign: 'center' }}>{cat.emoji}</span>
                                            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', width: '80px', flexShrink: 0 }}>{cat.label}</span>
                                            <div style={{ flex: 1, height: '8px', background: 'var(--color-border)', borderRadius: '4px', overflow: 'hidden' }}>
                                                <div style={{
                                                    height: '100%',
                                                    width: `${cat.pct}%`,
                                                    background: `linear-gradient(90deg, ${cat.color}cc, ${cat.color})`,
                                                    borderRadius: '4px',
                                                    transition: 'width 0.6s cubic-bezier(.4,0,.2,1)',
                                                }} />
                                            </div>
                                            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', width: '52px', flexShrink: 0, textAlign: 'right' }}>
                                                {cat.done}/{cat.total} ({cat.pct}%)
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </Section>

                            {/* ── 35-day Heatmap ── */}
                            <Section title={`Activity Heatmap — last 35 days`}>
                                <div style={{ display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
                                    {stats.days.map((d) => {
                                        const intensity = d.count === 0 ? 0 : Math.max(0.15, d.count / stats.maxDay);
                                        const isToday = d.key === new Date().toISOString().split('T')[0];
                                        return (
                                            <div key={d.key} title={`${d.key}: ${d.count} completed`} style={{
                                                width: '20px', height: '20px', borderRadius: '4px',
                                                background: d.count === 0
                                                    ? 'var(--color-border)'
                                                    : `rgba(99,102,241,${intensity})`,
                                                border: isToday ? '2px solid #6366f1' : 'none',
                                                cursor: 'default',
                                                transition: 'background 0.2s',
                                            }} />
                                        );
                                    })}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px' }}>
                                    <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Less</span>
                                    {[0.1, 0.3, 0.55, 0.8, 1].map((o) => (
                                        <div key={o} style={{ width: '14px', height: '14px', borderRadius: '3px', background: `rgba(99,102,241,${o})` }} />
                                    ))}
                                    <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>More</span>
                                </div>
                            </Section>

                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function KpiCard({ icon, value, label, accent }) {
    return (
        <div style={{
            background: 'var(--color-surface-2)', border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)', padding: '14px', textAlign: 'center',
        }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '6px' }}>{icon}</div>
            <div style={{ fontSize: '26px', fontWeight: 800, fontFamily: "'Outfit', sans-serif", color: accent, lineHeight: 1 }}>{value}</div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500 }}>{label}</div>
        </div>
    );
}

function Section({ title, children }) {
    return (
        <div style={{
            background: 'var(--color-surface-2)', border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)', padding: '16px',
        }}>
            <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '14px' }}>
                {title}
            </p>
            {children}
        </div>
    );
}

function LegendItem({ color, label, value }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: color, flexShrink: 0 }} />
            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{label}</span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text)', marginLeft: 'auto' }}>{value}</span>
        </div>
    );
}

function DonutChart({ pct, completed, total }) {
    const R = 40, C = 2 * Math.PI * R;
    const filled = (pct / 100) * C;
    return (
        <svg width="100" height="100" viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
            <circle cx="50" cy="50" r={R} fill="none" stroke="var(--color-border)" strokeWidth="10" />
            <circle cx="50" cy="50" r={R} fill="none"
                stroke="url(#donut-grad)" strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${filled} ${C - filled}`}
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dasharray 0.8s cubic-bezier(.4,0,.2,1)' }}
            />
            <defs>
                <linearGradient id="donut-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#22c55e" />
                </linearGradient>
            </defs>
            <text x="50" y="46" textAnchor="middle" fill="var(--color-text)" fontFamily="'Outfit',sans-serif" fontSize="16" fontWeight="700">
                {pct}%
            </text>
            <text x="50" y="60" textAnchor="middle" fill="var(--color-text-muted)" fontFamily="'Inter',sans-serif" fontSize="9">
                {completed}/{total}
            </text>
        </svg>
    );
}
