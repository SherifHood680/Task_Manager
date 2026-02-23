import { CheckCheck, Trash2, X, Square, CheckSquare } from 'lucide-react';

/**
 * BulkActionBar — appears when 1+ tasks are selected.
 * Allows bulk complete/activate and bulk delete.
 */
export default function BulkActionBar({ selectedIds, tasks, onBulkComplete, onBulkDelete, onClearSelection }) {
    const count = selectedIds.size;
    const selectedTasks = tasks.filter((t) => selectedIds.has(t.id));
    const allCompleted = selectedTasks.every((t) => t.status === 'completed');

    if (count === 0) return null;

    return (
        <div
            role="toolbar"
            aria-label="Bulk actions"
            style={{
                position: 'fixed',
                bottom: '24px',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 60,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border-hover)',
                borderRadius: '999px',
                boxShadow: '0 8px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(99,102,241,0.2)',
                backdropFilter: 'blur(20px)',
                animation: 'slideUp 0.25s cubic-bezier(0.34,1.4,0.64,1)',
                flexWrap: 'wrap',
                justifyContent: 'center',
            }}
        >
            {/* Selection count */}
            <div style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '4px 10px', borderRadius: '999px',
                background: 'rgba(99,102,241,0.15)',
                border: '1px solid rgba(99,102,241,0.3)',
            }}>
                <CheckSquare size={13} color="#818cf8" />
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#818cf8' }}>
                    {count} selected
                </span>
            </div>

            <div style={{ width: '1px', height: '24px', background: 'var(--color-border)' }} />

            {/* Mark complete / active */}
            <button
                id="bulk-toggle-btn"
                className="btn btn-secondary"
                style={{ borderRadius: '999px', padding: '6px 14px', fontSize: '13px' }}
                onClick={() => onBulkComplete(!allCompleted)}
                aria-label={allCompleted ? 'Mark selected as active' : 'Mark selected as complete'}
            >
                <CheckCheck size={14} />
                {allCompleted ? 'Mark active' : 'Mark complete'}
            </button>

            {/* Delete */}
            <button
                id="bulk-delete-btn"
                className="btn btn-danger"
                style={{ borderRadius: '999px', padding: '6px 14px', fontSize: '13px' }}
                onClick={onBulkDelete}
                aria-label="Delete selected tasks"
            >
                <Trash2 size={14} />
                Delete ({count})
            </button>

            {/* Clear */}
            <button
                id="bulk-clear-btn"
                className="btn btn-ghost btn-icon"
                style={{ borderRadius: '50%' }}
                onClick={onClearSelection}
                aria-label="Clear selection"
            >
                <X size={14} />
            </button>
        </div>
    );
}
