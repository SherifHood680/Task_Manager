import { useState, useEffect } from 'react';
import { Pencil, Trash2, Check, Calendar, Clock, RefreshCw, Coffee, Play, Square, MessageSquare, Paperclip, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { CATEGORIES, PRIORITIES } from '../constants';
import { getDueDateInfo, formatDate } from '../utils/taskHelpers';
import { fmtDuration, currentSessionMs } from '../utils/timeTracking';

export default function TaskCard({
    task, onToggle, onEdit, onDelete,
    selectionMode, selected, onSelect,
    dragHandleProps,
    onFocusTask,
    onTimerToggle,
    onSubtaskToggle,
    onSubtaskAdd,
    onOpenDetail,
    index = 0
}) {
    const category = CATEGORIES.find((c) => c.value === task.category);
    const priority = PRIORITIES.find((p) => p.value === task.priority);
    const dueDateInfo = getDueDateInfo(task.dueDate);
    const isCompleted = task.status === 'completed';

    const subtasks = task.subtasks || [];
    const subtaskDone = subtasks.filter((s) => s.done).length;
    const subtaskPct = subtasks.length ? Math.round((subtaskDone / subtasks.length) * 100) : 0;

    const [expanded, setExpanded] = useState(false);
    const [showInlineAdd, setShowInlineAdd] = useState(false);
    const [inlineText, setInlineText] = useState('');

    // Live timer display — re-renders every second if running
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

    const handleInlineSubmit = (e) => {
        e.preventDefault();
        const text = inlineText.trim();
        if (!text) return;
        onSubtaskAdd?.(task.id, text);
        setInlineText('');
        setShowInlineAdd(false);
    };

    const displayedSubtasks = expanded ? subtasks : subtasks.slice(0, 2);

    return (
        <motion.article
            className={`card ${isCompleted ? 'task-card-completed' : ''}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
            transition={{ duration: 0.3, delay: index * 0.04, ease: [0.4, 0, 0.2, 1] }}
            whileHover={{ scale: 1.015, transition: { duration: 0.15 } }}
            whileTap={{ scale: 0.985, transition: { duration: 0.1 } }}
            layout
            style={{
                borderLeft: `4px solid ${priority?.color || 'var(--color-border)'}`,
                position: 'relative',
                overflow: 'hidden',
                cursor: selectionMode ? 'pointer' : 'default',
                outline: selected ? `2px solid var(--color-accent)` : 'none',
                outlineOffset: '-1px',
                padding: '16px 18px',
            }}
            onClick={selectionMode ? () => onSelect?.(task.id) : undefined}
            aria-label={`Task: ${task.title}${selected ? ' (selected)' : ''}`}
        >
            {/* Timer running pulse ring */}
            {isTimerRunning && (
                <div style={{
                    position: 'absolute', top: '12px', right: '12px', width: '8px', height: '8px',
                    borderRadius: '50%', background: 'var(--color-low)',
                    boxShadow: '0 0 0 0 var(--color-low-bg)',
                    animation: 'timer-pulse 1.5s ease infinite',
                }} />
            )}

            {/* Selection tint */}
            {selected && (
                <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'rgba(99,102,241,0.06)' }} />
            )}

            {/* Top row */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                {dragHandleProps && (
                    <div {...dragHandleProps} className="drag-handle" aria-label="Drag to reorder" style={{ marginTop: '2px' }}>
                        <svg width="12" height="18" viewBox="0 0 12 18" fill="currentColor" opacity="0.5">
                            <circle cx="3" cy="3" r="1.5" /><circle cx="9" cy="3" r="1.5" />
                            <circle cx="3" cy="9" r="1.5" /><circle cx="9" cy="9" r="1.5" />
                            <circle cx="3" cy="15" r="1.5" /><circle cx="9" cy="15" r="1.5" />
                        </svg>
                    </div>
                )}

                {/* Checkbox */}
                {selectionMode ? (
                    <button
                        className={`custom-checkbox ${selected ? 'checked' : ''}`}
                        onClick={(e) => { e.stopPropagation(); onSelect?.(task.id); }}
                        aria-label={selected ? 'Deselect' : 'Select'} aria-checked={selected} role="checkbox"
                        style={{ marginTop: '2px' }}
                    >
                        {selected && <Check size={12} color="#fff" strokeWidth={3} />}
                    </button>
                ) : (
                    <button
                        id={`toggle-task-${task.id}`}
                        className={`custom-checkbox ${isCompleted ? 'checked' : ''}`}
                        onClick={(e) => { e.stopPropagation(); onToggle(task.id); }}
                        aria-label={isCompleted ? 'Mark as active' : 'Mark as complete'}
                        aria-checked={isCompleted} role="checkbox" style={{ marginTop: '2px' }}
                    >
                        {isCompleted && <Check size={12} color="#fff" strokeWidth={3} />}
                    </button>
                )}

                {/* Title + description */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 className="task-title" style={{
                        fontSize: '16px', fontWeight: 600, lineHeight: 1.4, wordBreak: 'break-word',
                        textDecoration: isCompleted ? 'line-through' : 'none',
                        color: isCompleted ? 'var(--color-text-muted)' : 'var(--color-text)',
                        letterSpacing: '-0.01em'
                    }}>
                        {task.title}
                    </h3>
                    {task.description && (
                        <p style={{
                            fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '4px',
                            lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical', overflow: 'hidden',
                            fontWeight: 400
                        }}>
                            {task.description}
                        </p>
                    )}

                    {/* Tags */}
                    {task.tags && task.tags.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '6px' }}>
                            {task.tags.map((t) => (
                                <span key={t} style={{
                                    fontSize: '10px', background: 'var(--color-surface-2)',
                                    border: '1px solid var(--color-border)', padding: '1px 6px',
                                    borderRadius: '4px', color: 'var(--color-text-muted)', fontWeight: 600
                                }}>
                                    #{t}
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Action buttons */}
                {!selectionMode && (
                    <div style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
                        {/* Timer toggle */}
                        {!isCompleted && onTimerToggle && (
                            <button
                                id={`timer-task-${task.id}`}
                                className="btn btn-ghost btn-icon"
                                onClick={(e) => { e.stopPropagation(); onTimerToggle(task); }}
                                aria-label={isTimerRunning ? 'Stop time tracking' : 'Start time tracking'}
                                style={{ width: '30px', height: '30px', color: isTimerRunning ? '#22c55e' : 'var(--color-text-muted)' }}
                            >
                                {isTimerRunning ? <Square size={12} /> : <Play size={12} />}
                            </button>
                        )}
                        {/* Focus / Pomodoro */}
                        {!isCompleted && onFocusTask && (
                            <button
                                id={`focus-task-${task.id}`}
                                className="btn btn-ghost btn-icon"
                                onClick={(e) => { e.stopPropagation(); onFocusTask(task); }}
                                aria-label={`Focus timer for: ${task.title}`}
                                style={{ width: '30px', height: '30px', color: '#f59e0b' }}
                            >
                                <Coffee size={13} />
                            </button>
                        )}
                        {/* Comments Drawer Toggle */}
                        <button
                            className="btn btn-ghost btn-icon"
                            onClick={(e) => { e.stopPropagation(); onOpenDetail?.(task); }}
                            aria-label="View task details"
                            style={{ width: '30px', height: '30px', color: 'var(--color-accent)' }}
                        >
                            <MessageSquare size={13} />
                        </button>
                        <button
                            id={`edit-task-${task.id}`}
                            className="btn btn-ghost btn-icon"
                            onClick={(e) => { e.stopPropagation(); onEdit(task); }}
                            aria-label={`Edit: ${task.title}`}
                            style={{ width: '30px', height: '30px' }}
                        >
                            <Pencil size={13} />
                        </button>
                        <button
                            id={`delete-task-${task.id}`}
                            className="btn btn-ghost btn-icon"
                            onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
                            aria-label={`Delete: ${task.title}`}
                            style={{ width: '30px', height: '30px', color: '#f87171' }}
                        >
                            <Trash2 size={13} />
                        </button>
                    </div>
                )}
            </div>

            {/* Subtask progress */}
            {subtasks.length > 0 && (
                <div style={{ marginTop: '10px' }} onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Subtasks</span>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: subtaskPct === 100 ? 'var(--color-low)' : 'var(--color-text-muted)' }}>
                            {subtaskDone}/{subtasks.length}
                        </span>
                    </div>
                    <div className="subtask-progress">
                        <div className="subtask-progress-fill" style={{ width: `${subtaskPct}%` }} />
                    </div>
                    <div style={{ marginTop: '6px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        {displayedSubtasks.map((st) => (
                            <div key={st.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '2px 0' }}>
                                <button
                                    type="button"
                                    onClick={() => onSubtaskToggle?.(task.id, st.id)}
                                    style={{
                                        width: '12px', height: '12px', borderRadius: '3px', flexShrink: 0,
                                        border: `1.5px solid ${st.done ? '#6366f1' : 'var(--color-border-hover)'}`,
                                        background: st.done ? '#6366f1' : 'transparent',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        cursor: 'pointer', padding: 0
                                    }}
                                >
                                    {st.done && <Check size={8} color="#fff" strokeWidth={3} />}
                                </button>
                                <span style={{
                                    fontSize: '12px', color: st.done ? 'var(--color-text-muted)' : 'var(--color-text)',
                                    textDecoration: st.done ? 'line-through' : 'none',
                                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1,
                                }}>
                                    {st.text}
                                </span>
                            </div>
                        ))}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
                            {subtasks.length > 2 && (
                                <button
                                    type="button"
                                    onClick={() => setExpanded(!expanded)}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px', color: 'var(--color-accent)', padding: 0, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '2px' }}
                                >
                                    {expanded ? (
                                        <>Show less <ChevronUp size={12} /></>
                                    ) : (
                                        <>+{subtasks.length - 2} more <ChevronDown size={12} /></>
                                    )}
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setShowInlineAdd(!showInlineAdd)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px', color: 'var(--color-text-muted)', marginLeft: 'auto', padding: 0, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '2px' }}
                            >
                                <Plus size={11} /> Add Subtask
                            </button>
                        </div>
                        {showInlineAdd && (
                            <form onSubmit={handleInlineSubmit} style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="Subtask name..."
                                    value={inlineText}
                                    onChange={(e) => setInlineText(e.target.value)}
                                    style={{ height: '26px', padding: '0 8px', fontSize: '11px', flex: 1 }}
                                    autoFocus
                                />
                                <button type="submit" className="btn btn-primary" style={{ padding: '0 10px', height: '26px', fontSize: '11px' }}>
                                    Add
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}

            <div style={{ height: '1px', background: 'var(--color-border)', margin: '10px 0' }} />

            {/* Footer */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', alignItems: 'center' }}>
                    {category && <span className="badge badge-category">{category.emoji} {category.label}</span>}
                    {priority && (
                        <span className={`badge badge-${task.priority}`}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: priority.color, display: 'inline-block' }} />
                            {priority.label}
                        </span>
                    )}
                    {task.recurring && (
                        <span className="badge-recurring"><RefreshCw size={9} />{task.recurring}</span>
                    )}
                    {/* Comments Badge */}
                    {task.comments && task.comments.length > 0 && (
                        <span className="badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
                            <MessageSquare size={10} /> {task.comments.length}
                        </span>
                    )}
                    {/* Attachments Badge */}
                    {task.attachments && task.attachments.length > 0 && (
                        <span className="badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
                            <Paperclip size={10} /> {task.attachments.length}
                        </span>
                    )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Time tracked */}
                    {timeLabel && (
                        <span style={{
                            display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px',
                            fontWeight: 700, color: isTimerRunning ? 'var(--color-low)' : 'var(--color-text-muted)',
                            fontVariantNumeric: 'tabular-nums',
                            background: isTimerRunning ? 'var(--color-low-bg)' : 'var(--color-surface-2)',
                            padding: '2px 8px',
                            borderRadius: '6px'
                        }}>
                            <Clock size={10} />
                            {isTimerRunning
                                ? fmtDuration((task.timeSpent || 0) + liveSec * 1000) || '0s'
                                : timeLabel}
                        </span>
                    )}

                    {dueDateInfo ? (
                        <span className={dueDateInfo.className} style={{
                            display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 700,
                            background: 'var(--color-surface-2)', padding: '2px 8px', borderRadius: '6px'
                        }}>
                            <Calendar size={10} />
                            {dueDateInfo.label.toUpperCase()}
                        </span>
                    ) : (
                        <span style={{
                            display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--color-text-muted)',
                            background: 'var(--color-surface-2)', padding: '2px 8px', borderRadius: '6px'
                        }}>
                            <Clock size={10} />
                            {formatDate(task.createdAt)}
                        </span>
                    )}
                </div>
            </div>
        </motion.article>
    );
}
