import { useState, useRef } from 'react';
import { X, MessageSquare, Paperclip, Trash2, Plus, Check, Calendar, Clock, User, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createSubtask, generateId } from '../utils/taskHelpers';
import { CATEGORIES, PRIORITIES } from '../constants';

export default function TaskDetailDrawer({
    task,
    isOpen,
    onClose,
    onUpdateTask,
    activeProfile
}) {
    const [newComment, setNewComment] = useState('');
    const [newSubtask, setNewSubtask] = useState('');
    const fileInputRef = useRef(null);

    if (!task) return null;

    const category = CATEGORIES.find((c) => c.value === task.category);
    const priority = PRIORITIES.find((p) => p.value === task.priority);

    // Update handlers
    const handleAddComment = (e) => {
        e.preventDefault();
        const text = newComment.trim();
        if (!text) return;

        const comment = {
            id: generateId(),
            text,
            author: activeProfile?.name || 'Me',
            createdAt: new Date().toISOString()
        };

        const updatedComments = [...(task.comments || []), comment];
        onUpdateTask(task.id, { comments: updatedComments });
        setNewComment('');
    };

    const handleDeleteComment = (commentId) => {
        const updated = (task.comments || []).filter((c) => c.id !== commentId);
        onUpdateTask(task.id, { comments: updated });
    };

    const handleAddSubtask = (e) => {
        e.preventDefault();
        const text = newSubtask.trim();
        if (!text) return;

        const updated = [...(task.subtasks || []), createSubtask(text)];
        onUpdateTask(task.id, { subtasks: updated });
        setNewSubtask('');
    };

    const handleToggleSubtask = (subId) => {
        const updated = (task.subtasks || []).map((s) =>
            s.id === subId ? { ...s, done: !s.done } : s
        );
        onUpdateTask(task.id, { subtasks: updated });
    };

    const handleDeleteSubtask = (subId) => {
        const updated = (task.subtasks || []).filter((s) => s.id !== subId);
        onUpdateTask(task.id, { subtasks: updated });
    };

    const handleFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 500 * 1024) {
            alert('File size exceeds 500KB limit! Please upload a smaller file.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (ev) => {
            const attachment = {
                id: generateId(),
                name: file.name,
                type: file.type,
                size: file.size,
                content: ev.target.result // Base64 data URL
            };
            const updated = [...(task.attachments || []), attachment];
            onUpdateTask(task.id, { attachments: updated });
        };
        reader.readAsDataURL(file);
    };

    const handleDeleteAttachment = (attId) => {
        const updated = (task.attachments || []).filter((a) => a.id !== attId);
        onUpdateTask(task.id, { attachments: updated });
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div 
                        className="detail-drawer-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={onClose}
                        style={{ display: 'block' }}
                    />

                    {/* Sliding Drawer */}
                    <motion.div 
                        className="detail-drawer" 
                        initial={{ x: '100%', boxShadow: '-20px 0 25px -5px rgba(0,0,0,0)' }}
                        animate={{ x: 0, boxShadow: '-20px 0 25px -5px rgba(0,0,0,0.1)' }}
                        exit={{ x: '100%', boxShadow: '-20px 0 25px -5px rgba(0,0,0,0)' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 250 }}
                        style={{ padding: '0', display: 'flex' }}
                    >
                        {/* Header */}
                        <div style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '20px 24px', borderBottom: '1px solid var(--color-border)',
                            flexShrink: 0
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                {category && <span style={{ fontSize: '20px' }}>{category.emoji}</span>}
                                <h2 className="font-display" style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-text)', margin: 0 }}>
                                    Task Details
                                </h2>
                            </div>
                            <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close drawer">
                                <X size={18} />
                            </button>
                        </div>

                        {/* Content Container (Scrollable) */}
                        <div style={{
                            padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px',
                            overflowY: 'auto', flex: 1
                        }}>
                            {/* Title & Status */}
                            <div>
                                <span className={`badge badge-${task.priority}`} style={{ marginBottom: '8px' }}>
                                    {priority?.label} Priority
                                </span>
                                <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-text)', lineHeight: 1.3 }}>
                                    {task.title}
                                </h3>
                                {task.description && (
                                    <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', marginTop: '8px', whiteSpace: 'pre-wrap' }}>
                                        {task.description}
                                    </p>
                                )}
                            </div>

                            {/* Tags */}
                            {task.tags && task.tags.length > 0 && (
                                <div>
                                    <h4 style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-accent)', marginBottom: '8px' }}>
                                        Tags
                                    </h4>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                        {task.tags.map((tag) => (
                                            <span key={tag} style={{
                                                fontSize: '11px', fontWeight: 600, background: 'var(--color-surface-2)',
                                                border: '1px solid var(--color-border)', padding: '3px 8px', borderRadius: '4px',
                                                color: 'var(--color-text)'
                                            }}>
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Subtasks */}
                            <div>
                                <h4 style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-accent)', marginBottom: '8px' }}>
                                    Subtasks ({task.subtasks?.filter(s => s.done).length || 0}/{task.subtasks?.length || 0})
                                </h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
                                    {(task.subtasks || []).map((s) => (
                                        <div key={s.id} className="subtask-item" style={{ border: 'none', background: 'var(--color-surface-2)', padding: '6px 12px', borderRadius: 'var(--radius-sm)' }}>
                                            <button
                                                type="button"
                                                className={`custom-checkbox ${s.done ? 'checked' : ''}`}
                                                style={{ width: '16px', height: '16px', borderRadius: '4px' }}
                                                onClick={() => handleToggleSubtask(s.id)}
                                            >
                                                {s.done && <Check size={10} color="#fff" strokeWidth={4} />}
                                            </button>
                                            <span className={`subtask-text ${s.done ? 'done' : ''}`} style={{ fontSize: '13px' }}>
                                                {s.text}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteSubtask(s.id)}
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-high)' }}
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    ))}
                                    {(task.subtasks || []).length === 0 && (
                                        <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>No subtasks configured.</p>
                                    )}
                                </div>
                                <form onSubmit={handleAddSubtask} style={{ display: 'flex', gap: '8px' }}>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Add subtask..."
                                        value={newSubtask}
                                        onChange={(e) => setNewSubtask(e.target.value)}
                                        style={{ height: '36px', padding: '0 10px', fontSize: '13px' }}
                                    />
                                    <button type="submit" className="btn btn-primary" style={{ padding: '0 12px', height: '36px' }}>
                                        <Plus size={16} />
                                    </button>
                                </form>
                            </div>

                            {/* Attachments */}
                            <div>
                                <h4 style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-accent)', marginBottom: '8px' }}>
                                    Attachments
                                </h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '10px' }}>
                                    {(task.attachments || []).map((att) => {
                                        const isImg = att.type.startsWith('image/');
                                        return (
                                            <div key={att.id} style={{
                                                display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px',
                                                background: 'var(--color-surface-2)', border: '1px solid var(--color-border)',
                                                borderRadius: 'var(--radius-sm)'
                                            }}>
                                                {isImg ? (
                                                    <img src={att.content} alt={att.name} style={{ width: '36px', height: '36px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--color-border)' }} />
                                                ) : (
                                                    <div style={{ width: '36px', height: '36px', background: 'var(--color-accent-glow)', display: 'grid', placeItems: 'center', borderRadius: '4px', color: 'var(--color-accent)' }}>
                                                        <Paperclip size={16} />
                                                    </div>
                                                )}
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                        {att.name}
                                                    </div>
                                                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                                                        {Math.round(att.size / 1024)} KB
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', gap: '4px' }}>
                                                    <a href={att.content} download={att.name} className="btn btn-ghost btn-icon" style={{ width: '28px', height: '28px', padding: '6px' }} title="Download file">
                                                        <Download size={12} />
                                                    </a>
                                                    <button type="button" onClick={() => handleDeleteAttachment(att.id)} className="btn btn-ghost btn-icon" style={{ width: '28px', height: '28px', padding: '6px', color: 'var(--color-high)' }} title="Delete attachment">
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {(task.attachments || []).length === 0 && (
                                        <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>No files attached.</p>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    style={{ display: 'none' }}
                                    onChange={handleFileUpload}
                                />
                                <button type="button" className="btn btn-ghost" onClick={() => fileInputRef.current?.click()} style={{ width: '100%', fontSize: '13px', border: '1px dashed var(--color-border)', justifyContent: 'center' }}>
                                    <Paperclip size={14} style={{ marginRight: '6px' }} /> Attach File
                                </button>
                            </div>

                            {/* Comments */}
                            <div>
                                <h4 style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-accent)', marginBottom: '12px' }}>
                                    Comments
                                </h4>
                                
                                {/* Comments Feed */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                                    {(task.comments || []).map((com) => {
                                        const initials = com.author ? com.author.slice(0, 2).toUpperCase() : 'ME';
                                        return (
                                            <div key={com.id} style={{ display: 'flex', gap: '10px' }}>
                                                {/* Avatar */}
                                                <div style={{
                                                    width: '28px', height: '28px', borderRadius: '50%',
                                                    background: 'var(--color-accent-glow)', display: 'grid',
                                                    placeItems: 'center', fontSize: '11px', fontWeight: 700,
                                                    color: 'var(--color-accent)', flexShrink: 0
                                                }}>
                                                    {initials}
                                                </div>
                                                {/* Bubble */}
                                                <div style={{
                                                    flex: 1, background: 'var(--color-surface-2)',
                                                    border: '1px solid var(--color-border)', padding: '8px 12px',
                                                    borderRadius: '0 12px 12px 12px', minWidth: 0, position: 'relative'
                                                }}>
                                                    <div style={{ display: 'flex', justifycontent: 'space-between', alignitems: 'center', marginbottom: '4px' }}>
                                                        <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text)', marginRight: '8px' }}>
                                                            {com.author}
                                                        </span>
                                                        <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>
                                                            {new Date(com.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                    <p style={{ fontSize: '13px', color: 'var(--color-text)', wordBreak: 'break-word', lineHeight: 1.4 }}>
                                                        {com.text}
                                                    </p>
                                                    <button 
                                                        type="button" 
                                                        onClick={() => handleDeleteComment(com.id)}
                                                        style={{ position: 'absolute', top: '8px', right: '8px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', opacity: 0.5, transition: 'opacity 0.2s' }}
                                                        className="comment-delete-btn"
                                                    >
                                                        <X size={10} />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {(task.comments || []).length === 0 && (
                                        <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>No comments yet. Write one below!</p>
                                    )}
                                </div>

                                {/* Add Comment */}
                                <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                                    <textarea
                                        className="form-textarea"
                                        placeholder="Add a comment..."
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        style={{ height: '36px', minHeight: '36px', flex: 1, resize: 'none', fontSize: '13px', padding: '8px 12px' }}
                                    />
                                    <button type="submit" className="btn btn-primary" style={{ padding: '0 14px', height: '36px' }}>
                                        <MessageSquare size={14} />
                                    </button>
                                </form>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
            
            {/* Custom hover CSS for comment delete button */}
            <style>{`
                .comment-delete-btn:hover {
                    opacity: 1 !important;
                    color: var(--color-high) !important;
                }
            `}</style>
        </AnimatePresence>
    );
}
