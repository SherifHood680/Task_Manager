import { useEffect, useRef, useState } from 'react';
import { X, AlertCircle, Plus, Trash2, RefreshCw, GripVertical, Pencil, Check } from 'lucide-react';
import { CATEGORIES, PRIORITIES, DEFAULT_TASK, RECURRING_OPTIONS } from '../constants';
import { createSubtask, generateId } from '../utils/taskHelpers';

const MAX_TITLE = 100;
const MAX_DESC = 500;

export default function TaskForm({ initialData, onSubmit, onClose }) {
    const isEdit = !!initialData?.id;
    const titleRef = useRef(null);
    const subtaskRef = useRef(null);

    const [form, setForm] = useState({
        ...DEFAULT_TASK,
        subtasks: [],
        recurring: null,
        ...(initialData || {}),
    });
    const [errors, setErrors] = useState({});
    const [subtaskInput, setSubtaskInput] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => { setTimeout(() => titleRef.current?.focus(), 50); }, []);
    useEffect(() => {
        const handler = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [onClose]);

    const set = (key, val) => {
        setForm((f) => ({ ...f, [key]: val }));
        if (errors[key]) setErrors((e) => ({ ...e, [key]: '' }));
    };

    const validate = () => {
        const errs = {};
        if (!form.title.trim()) errs.title = 'Task title is required.';
        else if (form.title.trim().length > MAX_TITLE) errs.title = `Max ${MAX_TITLE} characters.`;
        if (form.description.length > MAX_DESC) errs.description = `Max ${MAX_DESC} characters.`;
        return errs;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }
        setSubmitting(true);
        onSubmit(form);
    };

    /* ─── Subtask helpers ─── */
    const addSubtask = () => {
        const text = subtaskInput.trim();
        if (!text) return;
        set('subtasks', [...(form.subtasks || []), createSubtask(text)]);
        setSubtaskInput('');
        subtaskRef.current?.focus();
    };

    const removeSubtask = (id) => {
        set('subtasks', form.subtasks.filter((s) => s.id !== id));
    };

    const toggleSubtaskDone = (id) => {
        set('subtasks', form.subtasks.map((s) => s.id === id ? { ...s, done: !s.done } : s));
    };

    const subtaskKeyDown = (e) => {
        if (e.key === 'Enter') { e.preventDefault(); addSubtask(); }
    };

    const priority = PRIORITIES.find((p) => p.value === form.priority);
    const todayStr = new Date().toISOString().split('T')[0];

    return (
        <div
            className="modal-overlay"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
            role="dialog" aria-modal="true" aria-labelledby="modal-title"
        >
            <div className="modal" style={{ maxWidth: '620px' }}>
                {/* Header */}
                <div className="modal-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{
                            width: '42px', height: '42px', borderRadius: '12px',
                            background: isEdit ? 'var(--color-accent-glow)' : 'var(--color-low-bg)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: isEdit ? 'var(--color-accent)' : 'var(--color-low)'
                        }}>
                            {isEdit ? <Pencil size={20} /> : <Plus size={22} />}
                        </div>
                        <div>
                            <h2 id="modal-title" className="font-display" style={{ fontSize: '22px', fontWeight: 800, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>
                                {isEdit ? 'Edit Task' : 'New Task'}
                            </h2>
                            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', fontWeight: 500 }}>
                                {isEdit ? 'Refine the details of your task.' : 'Set up your next goal.'}
                            </p>
                        </div>
                    </div>
                    <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close dialog" id="close-modal-btn">
                        <X size={20} />
                    </button>
                </div>

                <form className="modal-body" onSubmit={handleSubmit} noValidate>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                        {/* Title */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="task-title">
                                Title <span className="required">*</span>
                            </label>
                            <input
                                id="task-title" ref={titleRef} type="text"
                                className="form-input"
                                placeholder="What needs to be done?"
                                value={form.title}
                                maxLength={MAX_TITLE + 10}
                                onChange={(e) => set('title', e.target.value)}
                                aria-required="true"
                                aria-describedby={errors.title ? 'title-error' : undefined}
                            />
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                {errors.title
                                    ? <span id="title-error" className="form-error"><AlertCircle size={12} />{errors.title}</span>
                                    : <span />}
                                <span style={{ fontSize: '11px', color: form.title.length > MAX_TITLE * 0.85 ? 'var(--color-medium)' : 'var(--color-text-muted)' }}>
                                    {form.title.length}/{MAX_TITLE}
                                </span>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="task-description">Description</label>
                            <textarea
                                id="task-description" className="form-textarea"
                                placeholder="Add notes or context… (optional)"
                                value={form.description}
                                onChange={(e) => set('description', e.target.value)}
                                aria-describedby={errors.description ? 'desc-error' : undefined}
                            />
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                {errors.description
                                    ? <span id="desc-error" className="form-error"><AlertCircle size={12} />{errors.description}</span>
                                    : <span />}
                                <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                                    {form.description.length}/{MAX_DESC}
                                </span>
                            </div>
                        </div>

                        {/* Category + Priority */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                            <div className="form-group">
                                <label className="form-label" htmlFor="task-category">Category</label>
                                <select id="task-category" className="form-select" value={form.category} onChange={(e) => set('category', e.target.value)}>
                                    {CATEGORIES.map((cat) => (
                                        <option key={cat.value} value={cat.value}>{cat.emoji} {cat.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="task-priority">Priority</label>
                                <select id="task-priority" className="form-select" value={form.priority} onChange={(e) => set('priority', e.target.value)}>
                                    {PRIORITIES.map((p) => (
                                        <option key={p.value} value={p.value}>{p.dot} {p.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Due Date + Recurring */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                            <div className="form-group">
                                <label className="form-label" htmlFor="task-due-date">Due Date</label>
                                <input
                                    id="task-due-date" type="date" className="form-input"
                                    value={form.dueDate || ''}
                                    min={isEdit ? undefined : todayStr}
                                    onChange={(e) => set('dueDate', e.target.value || null)}
                                    style={{ colorScheme: 'dark' }}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="task-recurring">
                                    <RefreshCw size={12} style={{ display: 'inline', marginRight: '4px' }} />
                                    Repeat
                                </label>
                                <select
                                    id="task-recurring"
                                    className="form-select"
                                    value={form.recurring || ''}
                                    onChange={(e) => set('recurring', e.target.value || null)}
                                >
                                    {RECURRING_OPTIONS.map((r) => (
                                        <option key={String(r.value)} value={r.value || ''}>
                                            {r.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Note: recurring requires a due date */}
                        {form.recurring && !form.dueDate && (
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px',
                                borderRadius: 'var(--radius-sm)', background: 'var(--color-medium-bg)',
                                border: '1px solid rgba(234,179,8,0.3)',
                            }}>
                                <AlertCircle size={13} color="var(--color-medium)" />
                                <span style={{ fontSize: '12px', color: 'var(--color-medium)' }}>
                                    Add a due date so TaskMaster knows when to repeat this task.
                                </span>
                            </div>
                        )}

                        {/* Priority preview */}
                        {priority && (
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '12px',
                                padding: '12px 16px', borderRadius: '10px',
                                background: 'var(--color-surface-2)', border: `1px solid var(--color-border)`,
                                position: 'relative', overflow: 'hidden'
                            }}>
                                <div style={{
                                    position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px',
                                    background: priority.color
                                }} />
                                <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-text)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {priority.label} Priority
                                </span>
                                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {form.category && (
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            {CATEGORIES.find((c) => c.value === form.category)?.emoji}
                                            {CATEGORIES.find((c) => c.value === form.category)?.label}
                                        </span>
                                    )}
                                    {form.recurring && (
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <RefreshCw size={11} />
                                            {RECURRING_OPTIONS.find((r) => r.value === form.recurring)?.label}
                                        </span>
                                    )}
                                </span>
                            </div>
                        )}

                        {/* ─── SUBTASKS ─── */}
                        <div className="form-group">
                            <label className="form-label">
                                Subtasks
                                {form.subtasks?.length > 0 && (
                                    <span style={{ marginLeft: '8px', fontSize: '11px', color: 'var(--color-accent)' }}>
                                        ({form.subtasks.filter((s) => s.done).length}/{form.subtasks.length} done)
                                    </span>
                                )}
                            </label>

                            {/* Existing subtasks */}
                            {form.subtasks?.length > 0 && (
                                <div style={{
                                    background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)',
                                    border: '1px solid var(--color-border)', padding: '8px 12px',
                                    maxHeight: '180px', overflowY: 'auto',
                                }}>
                                    {form.subtasks.map((st) => (
                                        <div key={st.id} className="subtask-item">
                                            <button
                                                type="button"
                                                className={`custom-checkbox ${st.done ? 'checked' : ''}`}
                                                style={{ width: '16px', height: '16px', borderRadius: '4px' }}
                                                onClick={() => toggleSubtaskDone(st.id)}
                                                aria-label={st.done ? 'Mark subtask incomplete' : 'Mark subtask complete'}
                                            >
                                                {st.done && <Check size={10} color="#fff" strokeWidth={4} />}
                                            </button>
                                            <span className={`subtask-text ${st.done ? 'done' : ''}`}>{st.text}</span>
                                            <button
                                                type="button"
                                                onClick={() => removeSubtask(st.id)}
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: '2px', display: 'flex' }}
                                                aria-label={`Remove subtask: ${st.text}`}
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Add subtask input */}
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <input
                                    ref={subtaskRef}
                                    type="text"
                                    className="form-input"
                                    placeholder="Add a sub-task… (Enter to add)"
                                    value={subtaskInput}
                                    onChange={(e) => setSubtaskInput(e.target.value)}
                                    onKeyDown={subtaskKeyDown}
                                    maxLength={120}
                                    aria-label="New subtask text"
                                />
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    style={{ flexShrink: 0, padding: '0 14px' }}
                                    onClick={addSubtask}
                                    disabled={!subtaskInput.trim()}
                                    aria-label="Add subtask"
                                >
                                    <Plus size={15} />
                                </button>
                            </div>
                        </div>

                        <div className="divider" />

                        {/* Actions */}
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                            <button type="button" id="cancel-task-btn" className="btn btn-ghost" onClick={onClose} style={{ fontWeight: 600 }}>
                                Cancel
                            </button>
                            <button type="submit" id="submit-task-btn" className="btn btn-primary" disabled={submitting} style={{ padding: '12px 28px', minWidth: '140px' }}>
                                {submitting
                                    ? (isEdit ? 'Saving…' : 'Creating…')
                                    : (isEdit ? 'Update Task' : 'Add Task')}
                            </button>
                        </div>

                    </div>
                </form>
            </div>
        </div>
    );
}
