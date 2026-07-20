/**
 * Priority Matrix — Eisenhower 2×2 Quadrant View
 * Classifies tasks into four quadrants:
 *   Q1 Urgent + Important    (high priority + overdue/due today)
 *   Q2 Not Urgent + Important (high/medium + future due / no due date)
 *   Q3 Urgent + Not Important (low priority + overdue/due today)
 *   Q4 Not Urgent + Not Important (low priority + future/no due)
 *
 * Drag-and-drop not shown here — user changes quadrant by editing task.
 */
import { Pencil, Trash2, Check, RefreshCw, Coffee, Play, Square, Clock, Calendar } from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../constants';
import { getDueDateInfo } from '../utils/taskHelpers';
import { fmtDuration, currentSessionMs } from '../utils/timeTracking';
import { useState, useEffect } from 'react';

function classifyTask(task) {
    const dueDateInfo = getDueDateInfo(task.dueDate);
    const isUrgent = dueDateInfo &&
        (dueDateInfo.className === 'due-overdue' || dueDateInfo.className === 'due-today');
    const isImportant = task.priority === 'high' || task.priority === 'medium';
    if (isUrgent && isImportant) return 'q1';
    if (!isUrgent && isImportant) return 'q2';
    if (isUrgent && !isImportant) return 'q3';
    return 'q4';
}

const QUADRANTS = [
    {
        id: 'q1', Icon: Play, title: 'Do First',
        subtitle: 'Urgent + Important', color: 'var(--color-high)',
        bg: 'var(--color-high-bg)', border: 'rgba(244, 63, 94, 0.2)',
        tip: 'Critical tasks that need immediate attention',
    },
    {
        id: 'q2', Icon: Calendar, title: 'Schedule',
        subtitle: 'Not Urgent + Important', color: 'var(--color-accent)',
        bg: 'var(--color-accent-glow)', border: 'rgba(99, 102, 241, 0.2)',
        tip: 'Important work to plan for later',
    },
    {
        id: 'q3', Icon: RefreshCw, title: 'Delegate',
        subtitle: 'Urgent + Not Important', color: 'var(--color-medium)',
        bg: 'var(--color-medium-bg)', border: 'rgba(245, 158, 11, 0.2)',
        tip: 'Interruptions — try to delegate these',
    },
    {
        id: 'q4', Icon: Square, title: 'Eliminate',
        subtitle: 'Not Urgent + Not Important', color: 'var(--color-text-muted)',
        bg: 'var(--color-surface-2)', border: 'var(--color-border)',
        tip: 'Low-value tasks — consider dropping',
    },
];

function MiniCard({ task, onToggle, onEdit, onDelete, onFocusTask, onTimerToggle, onOpenDetail }) {
    const category = CATEGORIES.find((c) => c.value === task.category);
    const priority = PRIORITIES.find((p) => p.value === task.priority);
    const dueDateInfo = getDueDateInfo(task.dueDate);
    const isCompleted = task.status === 'completed';

    const [liveSec, setLiveSec] = useState(0);
    useEffect(() => {
        if (!task.timerStart) {
            if (liveSec !== 0) setLiveSec(0);
            return;
        }
        const tick = () => setLiveSec(Math.floor(currentSessionMs(task) / 1000));
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, [task.timerStart, liveSec]);

    const totalMs = (task.timeSpent || 0) + (task.timerStart ? currentSessionMs(task) : 0);
    const timeLabel = fmtDuration(totalMs);
    const isTimerRunning = !!task.timerStart;

    return (
        <div style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderLeft: `3px solid ${priority?.color || 'var(--color-border)'}`,
            borderRadius: '8px',
            padding: '8px 10px',
            opacity: isCompleted ? 0.6 : 1,
            position: 'relative'
        }}>
            {isTimerRunning && (
                <div style={{
                    position: 'absolute', top: '5px', right: '5px', width: '5px', height: '5px',
                    borderRadius: '50%', background: '#22c55e',
                    animation: 'timer-pulse 1.5s ease infinite',
                }} />
            )}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <button
                    className={`custom-checkbox ${isCompleted ? 'checked' : ''}`}
                    onClick={() => onToggle(task.id)}
                    style={{ width: '16px', height: '16px', borderRadius: '4px', flexShrink: 0, marginTop: '1px' }}
                    aria-label={isCompleted ? 'Mark active' : 'Mark complete'}
                >
                    {isCompleted && <Check size={10} color="#fff" strokeWidth={3} />}
                </button>
                <span 
                    onClick={() => onOpenDetail?.(task)}
                    style={{
                        fontSize: '13px', fontWeight: 500, color: 'var(--color-text)', flex: 1,
                        textDecoration: isCompleted ? 'line-through' : 'none',
                        lineHeight: 1.35, cursor: 'pointer'
                    }}
                >
                    {task.title}
                </span>
                <div style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
                    {!isCompleted && (
                        <>
                            <button
                                className="btn btn-ghost btn-icon"
                                onClick={() => onTimerToggle?.(task)}
                                style={{ width: '24px', height: '24px', color: isTimerRunning ? '#22c55e' : 'var(--color-text-muted)' }}
                                aria-label="Timer"
                            >
                                {isTimerRunning ? <Square size={10} /> : <Play size={10} />}
                            </button>
                            <button
                                className="btn btn-ghost btn-icon"
                                onClick={() => onFocusTask?.(task)}
                                style={{ width: '24px', height: '24px', color: '#f59e0b' }}
                                aria-label="Focus"
                            >
                                <Coffee size={10} />
                            </button>
                        </>
                    )}
                    <button
                        className="btn btn-ghost btn-icon"
                        onClick={() => onEdit(task)}
                        style={{ width: '24px', height: '24px' }}
                        aria-label="Edit"
                    >
                        <Pencil size={11} />
                    </button>
                    <button
                        className="btn btn-ghost btn-icon"
                        onClick={() => onDelete(task.id)}
                        style={{ width: '24px', height: '24px', color: '#f87171' }}
                        aria-label="Delete"
                    >
                        <Trash2 size={11} />
                    </button>
                </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '5px', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                    {category && <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>{category.emoji}</span>}
                    {dueDateInfo && (
                        <span className={dueDateInfo.className} style={{ fontSize: '10px', fontWeight: 500 }}>
                            {dueDateInfo.label}
                        </span>
                    )}
                    {task.recurring && <RefreshCw size={9} color="#c084fc" />}
                    {(task.subtasks?.length || 0) > 0 && (
                        <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>
                            ✓ {task.subtasks.filter((s) => s.done).length}/{task.subtasks.length}
                        </span>
                    )}
                </div>

                {timeLabel && (
                    <span style={{
                        display: 'flex', alignItems: 'center', gap: '3px', fontSize: '10px',
                        fontWeight: 600, color: isTimerRunning ? '#22c55e' : 'var(--color-text-muted)',
                        marginLeft: 'auto'
                    }}>
                        <Clock size={9} />
                        {isTimerRunning ? fmtDuration((task.timeSpent || 0) + liveSec * 1000) : timeLabel}
                    </span>
                )}
            </div>
        </div>
    );
}

export default function MatrixView({ tasks, onToggle, onEdit, onDelete, onFocusTask, onTimerToggle, onOpenDetail }) {
    const activeTasks = tasks.filter((t) => t.status !== 'completed');
    const completedTasks = tasks.filter((t) => t.status === 'completed');

    const quadrantMap = {};
    QUADRANTS.forEach((q) => { quadrantMap[q.id] = []; });
    activeTasks.forEach((task) => {
        const q = classifyTask(task);
        quadrantMap[q].push(task);
    });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Matrix label */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
                padding: '10px', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)',
            }}>
                <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                    🧠 <strong>Eisenhower Matrix</strong> — prioritize by urgency × importance
                </span>
                <div style={{ display: 'flex', gap: '6px', fontSize: '11px', color: 'var(--color-text-muted)' }}>
                    <span>🔥 Overdue/Today = <em>Urgent</em></span>
                    <span>·</span>
                    <span>High/Medium = <em>Important</em></span>
                </div>
            </div>

            {/* 2×2 Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {QUADRANTS.map((q) => {
                    const qTasks = quadrantMap[q.id] || [];
                    return (
                        <div key={q.id} style={{
                            background: q.bg,
                            border: `1px solid ${q.border}`,
                            borderRadius: 'var(--radius)',
                            padding: '16px',
                            minHeight: '200px',
                        }}>
                            {/* Quadrant header */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{
                                            width: '32px', height: '32px', borderRadius: '8px',
                                            background: q.bg, border: `1px solid ${q.border}`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            color: q.color
                                        }}>
                                            <q.Icon size={16} />
                                        </div>
                                        <div>
                                            <h4 className="font-display" style={{ fontSize: '15px', fontWeight: 700, color: q.color, lineHeight: 1 }}>
                                                {q.title}
                                            </h4>
                                            <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px', fontWeight: 500 }}>
                                                {q.subtitle}
                                            </p>
                                        </div>
                                        <span style={{
                                            fontSize: '11px', fontWeight: 800, color: q.color,
                                            background: q.bg, borderRadius: '999px',
                                            padding: '1px 8px', minWidth: '24px', textAlign: 'center',
                                            marginLeft: 'auto', border: `1px solid ${q.border}`
                                        }}>
                                            {qTasks.length}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                {qTasks.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '20px', color: 'var(--color-text-muted)', fontSize: '12px', fontStyle: 'italic' }}>
                                        {q.tip}
                                    </div>
                                ) : (
                                    qTasks.map((task) => (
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
                                    ))
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Completed section */}
            {completedTasks.length > 0 && (
                <div style={{
                    background: 'var(--color-surface)', border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius)', padding: '12px 16px',
                }}>
                    <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '8px' }}>
                        ✅ Completed ({completedTasks.length})
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {completedTasks.slice(0, 5).map((task) => (
                            <div key={task.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Check size={12} color="var(--color-low)" />
                                <span style={{
                                    fontSize: '12px', color: 'var(--color-text-muted)',
                                    textDecoration: 'line-through', flex: 1,
                                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                                }}>
                                    {task.title}
                                </span>
                            </div>
                        ))}
                        {completedTasks.length > 5 && (
                            <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                                +{completedTasks.length - 5} more completed tasks
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
