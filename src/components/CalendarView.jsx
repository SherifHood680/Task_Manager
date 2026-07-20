import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Check } from 'lucide-react';
import { PRIORITIES } from '../constants';

function MiniCard({ task, onToggle, onEdit, onDelete, onFocusTask, onTimerToggle, onOpenDetail }) {
    const priority = PRIORITIES.find((p) => p.value === task.priority);
    const isCompleted = task.status === 'completed';
    const isTimerRunning = !!task.timerStart;

    return (
        <div style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderLeft: `3px solid ${priority?.color || 'var(--color-border)'}`,
            borderRadius: '6px',
            padding: '4px 8px',
            fontSize: '11px',
            marginBottom: '4px',
            opacity: isCompleted ? 0.6 : 1,
            position: 'relative',
            cursor: 'default',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
            {isTimerRunning && (
                <div style={{
                    position: 'absolute', top: '2px', right: '2px', width: '4px', height: '4px',
                    borderRadius: '50%', background: 'var(--color-low)',
                    animation: 'timer-pulse 1.5s ease infinite',
                }} />
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button
                    className={`custom-checkbox ${isCompleted ? 'checked' : ''}`}
                    onClick={(e) => { e.stopPropagation(); onToggle(task.id); }}
                    style={{ width: '13px', height: '13px', borderRadius: '3px', flexShrink: 0 }}
                >
                    {isCompleted && <Check size={9} color="#fff" strokeWidth={4} />}
                </button>
                <span 
                    onClick={() => onOpenDetail?.(task)}
                    style={{
                        fontWeight: 600, color: 'var(--color-text)', flex: 1,
                        textDecoration: isCompleted ? 'line-through' : 'none',
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                        letterSpacing: '-0.01em', cursor: 'pointer'
                    }}
                >
                    {task.title}
                </span>
            </div>
        </div>
    );
}

export default function CalendarView({ tasks, onToggle, onEdit, onDelete, onFocusTask, onTimerToggle, onOpenDetail }) {
    const [currentDate, setCurrentDate] = useState(new Date());

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 (Sun) to 6 (Sat)

    const prevMonthDays = new Date(year, month, 0).getDate();

    const days = useMemo(() => {
        const d = [];
        // Previous month filler
        for (let i = firstDayOfMonth - 1; i >= 0; i--) {
            d.push({ day: prevMonthDays - i, currentMonth: false, date: new Date(year, month - 1, prevMonthDays - i) });
        }
        // Current month
        for (let i = 1; i <= daysInMonth; i++) {
            d.push({ day: i, currentMonth: true, date: new Date(year, month, i) });
        }
        // Next month filler
        const remaining = 42 - d.length;
        for (let i = 1; i <= remaining; i++) {
            d.push({ day: i, currentMonth: false, date: new Date(year, month + 1, i) });
        }
        return d;
    }, [year, month, daysInMonth, firstDayOfMonth, prevMonthDays]);

    const tasksByDate = useMemo(() => {
        const map = {};
        tasks.forEach(task => {
            if (task.dueDate) {
                const dateKey = task.dueDate; // YYYY-MM-DD
                if (!map[dateKey]) map[dateKey] = [];
                map[dateKey].push(task);
            }
        });
        return map;
    }, [tasks]);

    const changeMonth = (offset) => {
        setCurrentDate(new Date(year, month + offset, 1));
    };

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    return (
        <div style={{
            display: 'flex', flexDirection: 'column', gap: '20px',
            background: 'var(--color-surface)', border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius)', overflow: 'hidden',
        }}>
            {/* Calendar Header */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '16px 24px', background: 'var(--color-surface)',
                borderBottom: '1px solid var(--color-border)',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                        width: '36px', height: '36px', borderRadius: '10px',
                        background: 'var(--color-accent-glow)', border: '1px solid var(--color-accent)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-accent)'
                    }}>
                        <CalendarIcon size={20} />
                    </div>
                    <h2 className="font-display" style={{ fontSize: '20px', fontWeight: 800, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>
                        {monthNames[month]} <span style={{ color: 'var(--color-text-muted)', fontWeight: 400 }}>{year}</span>
                    </h2>
                </div>
                <div style={{ display: 'flex', gap: '4px', background: 'var(--color-surface-2)', padding: '4px', borderRadius: '10px', border: '1px solid var(--color-border)' }}>
                    <button className="btn btn-ghost btn-icon" style={{ width: '32px', height: '32px' }} onClick={() => changeMonth(-1)}>
                        <ChevronLeft size={16} />
                    </button>
                    <button className="btn btn-ghost" style={{ fontSize: '12px', padding: '0 12px', height: '32px', fontWeight: 700 }} onClick={() => setCurrentDate(new Date())}>
                        Today
                    </button>
                    <button className="btn btn-ghost btn-icon" style={{ width: '32px', height: '32px' }} onClick={() => changeMonth(1)}>
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>

            {/* Weekdays Header */}
            <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)',
                background: 'var(--color-surface-2)', borderBottom: '1px solid var(--color-border)',
            }}>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} style={{
                        padding: '10px', textAlign: 'center', fontSize: '12px',
                        fontWeight: 700, color: 'var(--color-text-muted)',
                        textTransform: 'uppercase', letterSpacing: '0.05em'
                    }}>
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar Grid */}
            <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)',
                gridAutoRows: 'minmax(120px, auto)',
            }}>
                {days.map((d, i) => {
                    const dateStr = d.date.toISOString().split('T')[0];
                    const dayTasks = tasksByDate[dateStr] || [];
                    const isToday = new Date().toISOString().split('T')[0] === dateStr;

                    return (
                        <div key={i} style={{
                            padding: '8px',
                            borderRight: (i + 1) % 7 === 0 ? 'none' : '1px solid var(--color-border)',
                            borderBottom: i >= 35 ? 'none' : '1px solid var(--color-border)',
                            background: d.currentMonth ? 'transparent' : 'rgba(var(--color-text-rgb), 0.02)',
                            position: 'relative',
                            transition: 'background 0.2s',
                        }}>
                            <div style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                marginBottom: '10px'
                            }}>
                                <span style={{
                                    fontSize: '12px',
                                    fontWeight: isToday ? 800 : (d.currentMonth ? 700 : 500),
                                    color: isToday ? '#fff' : (d.currentMonth ? 'var(--color-text)' : 'var(--color-text-muted)'),
                                    width: '26px', height: '26px', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center',
                                    borderRadius: '8px',
                                    background: isToday ? 'var(--color-accent)' : 'transparent',
                                    fontVariantNumeric: 'tabular-nums',
                                    boxShadow: isToday ? '0 4px 12px var(--color-accent-glow)' : 'none'
                                }}>
                                    {d.day}
                                </span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                {dayTasks.map(task => (
                                    <MiniCard
                                        key={task.id}
                                        task={task}
                                        onToggle={onToggle}
                                        onEdit={onEdit}
                                        onDelete={onDelete}
                                        onFocusTask={onFocusTask}
                                        onTimerToggle={onTimerToggle}
                                        onOpenDetail={onOpenDetail}
                                    />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
