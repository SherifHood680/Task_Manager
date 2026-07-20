import { useState, useRef, useEffect } from 'react';
import { X, Plus, Trash2, Check, RefreshCw, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { CATEGORIES, PRIORITIES, RECURRING_OPTIONS } from '../constants';
import { generateId } from '../utils/taskHelpers';

export default function TaskForm({ initialData = null, onSubmit, onClose }) {
    const isEdit = !!initialData;
    const [submitting, setSubmitting] = useState(false);
    
    // Subtask input state
    const [subtaskInput, setSubtaskInput] = useState('');
    const subtaskRef = useRef(null);

    // Initial state constructor
    const [form, setForm] = useState(() => {
        if (initialData) {
            return {
                ...initialData,
                tagsInput: (initialData.tags || []).join(', '),
                attachments: initialData.attachments || [],
                subtasks: initialData.subtasks || []
            };
        }
        return {
            title: '',
            notes: '',
            category: 'work',
            priority: 'medium',
            dueDate: null,
            recurring: null,
            subtasks: [],
            tagsInput: '',
            attachments: [],
            comments: []
        };
    });

    const set = (key, value) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 500 * 1024) {
            alert('File size exceeds the 500KB limit! Please upload a smaller file.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (ev) => {
            const newAttachment = {
                id: generateId(),
                name: file.name,
                type: file.type,
                size: file.size,
                content: ev.target.result // Base64 data URL
            };
            set('attachments', [...(form.attachments || []), newAttachment]);
        };
        reader.readAsDataURL(file);
    };

    const handleDeleteAttachment = (attId) => {
        set('attachments', (form.attachments || []).filter((a) => a.id !== attId));
    };

    // Subtask helpers
    const addSubtask = () => {
        if (!subtaskInput.trim()) return;
        const newSub = {
            id: generateId(),
            text: subtaskInput.trim(),
            done: false
        };
        set('subtasks', [...(form.subtasks || []), newSub]);
        setSubtaskInput('');
        subtaskRef.current?.focus();
    };

    const toggleSubtaskDone = (id) => {
        set('subtasks', (form.subtasks || []).map((s) => s.id === id ? { ...s, done: !s.done } : s));
    };

    const removeSubtask = (id) => {
        set('subtasks', (form.subtasks || []).filter((s) => s.id !== id));
    };

    const subtaskKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addSubtask();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) return;

        setSubmitting(true);
        try {
            // Process tags from comma separated input
            const tags = form.tagsInput
                .split(',')
                .map((t) => t.trim().toLowerCase())
                .filter(Boolean);

            const submission = {
                ...form,
                tags,
                title: form.title.trim(),
                notes: form.notes.trim()
            };

            // Clean temporary input state helper
            delete submission.tagsInput;

            await onSubmit(submission);
            onClose();
        } catch (err) {
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    const todayStr = new Date().toISOString().split('T')[0];
    const priority = PRIORITIES.find((p) => p.value === form.priority);

    return (
        <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ display: 'grid', placeItems: 'center', position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.5)', padding: '20px' }}
        >
            <motion.div
                className="modal"
                initial={{ opacity: 0, scale: 0.92, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                style={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: '580px', height: '90vh', background: 'var(--color-surface)', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--color-border)', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)' }}
            >
                {/* Fixed Header */}
                <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderBottom: '1px solid var(--color-border)', flexShrink: 0 }}>
                    <h3 className="font-display" style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-text)' }}>
                        {isEdit ? '✏️ Edit Task' : '✨ Create New Task'}
                    </h3>
                    <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close dialog">
                        <X size={18} />
                    </button>
                </div>

                {/* Scrollable Form Body */}
                <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                    <div className="modal-body" style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', padding: '20px 24px' }}>
                        
                        {/* Title */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="task-title">Title *</label>
                            <input
                                id="task-title" type="text" className="form-input font-display" required
                                placeholder="What needs to be done?"
                                value={form.title}
                                onChange={(e) => set('title', e.target.value)}
                                maxLength={80}
                                autoFocus
                            />
                        </div>

                        {/* Notes */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="task-notes">Notes</label>
                            <textarea
                                id="task-notes" className="form-textarea"
                                placeholder="Add optional details, checklists, or steps…"
                                value={form.notes}
                                onChange={(e) => set('notes', e.target.value)}
                                rows={3}
                                maxLength={500}
                            />
                        </div>

                        {/* Tags / Labels */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="task-tags">Tags (Comma-separated)</label>
                            <input
                                id="task-tags" type="text" className="form-input"
                                placeholder="e.g. urgent, documentation, review"
                                value={form.tagsInput}
                                onChange={(e) => set('tagsInput', e.target.value)}
                                maxLength={100}
                            />
                        </div>

                        {/* File Attachments */}
                        <div className="form-group">
                            <label className="form-label">Attachments (Max 500KB per file)</label>
                            
                            {/* Existing attachments */}
                            {form.attachments && form.attachments.length > 0 && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '8px' }}>
                                    {form.attachments.map((att) => (
                                        <div key={att.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 12px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '12px' }}>
                                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '280px' }}>
                                                📎 {att.name} ({Math.round(att.size / 1024)} KB)
                                            </span>
                                            <button type="button" onClick={() => handleDeleteAttachment(att.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-high)', padding: '2px' }}>
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Upload Trigger */}
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <input
                                    type="file"
                                    id="file-upload"
                                    style={{ display: 'none' }}
                                    onChange={handleFileUpload}
                                />
                                <button type="button" className="btn btn-ghost" onClick={() => document.getElementById('file-upload').click()} style={{ display: 'inline-flex', alignSelf: 'flex-start', fontSize: '13px', padding: '6px 12px', border: '1px dashed var(--color-border)' }}>
                                    📎 Upload File
                                </button>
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
                                    maxHeight: '180px', overflowY: 'auto', marginBottom: '8px'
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

                    </div>

                    {/* Fixed Footer */}
                    <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', padding: '16px 24px', borderTop: '1px solid var(--color-border)', flexShrink: 0 }}>
                        <button type="button" id="cancel-task-btn" className="btn btn-ghost" onClick={onClose} style={{ fontWeight: 600 }}>
                            Cancel
                        </button>
                        <button type="submit" id="submit-task-btn" className="btn btn-primary" disabled={submitting} style={{ padding: '12px 28px', minWidth: '140px', justifyContent: 'center' }}>
                            {submitting
                                ? (isEdit ? 'Saving…' : 'Creating…')
                                : (isEdit ? 'Update Task' : 'Add Task')}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
}
