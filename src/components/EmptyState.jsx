import { ClipboardList, Plus, SearchX, FilterX, SquareCheck } from 'lucide-react';

const STATES = {
    noTasks: {
        icon: <ClipboardList size={32} />,
        title: 'Your workspace is clear',
        message: "Start organizing your day by adding your very first task below.",
        action: true,
    },
    noResults: {
        icon: <SearchX size={32} />,
        title: 'No matches found',
        message: 'We couldn’t find anything matching your current filters or search query.',
        action: false,
    },
    allDone: {
        icon: <SquareCheck size={32} />,
        title: 'You’re all caught up!',
        message: "Every task has been completed. Take a moment to celebrate your progress!",
        action: true,
    },
};

export default function EmptyState({ type = 'noTasks', onAddTask, onClearFilters }) {
    const state = STATES[type] || STATES.noTasks;

    return (
        <div className="empty-state" style={{ padding: '60px 20px', textAlign: 'center' }}>
            <div style={{
                width: '64px', height: '64px', borderRadius: '20px',
                background: 'var(--color-surface-2)', border: '1px solid var(--color-border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 24px', color: 'var(--color-accent)'
            }}>
                {state.icon}
            </div>
            <div style={{ marginBottom: '28px' }}>
                <h3 className="font-display" style={{ fontSize: '22px', fontWeight: 800, marginBottom: '10px', color: 'var(--color-text)' }}>
                    {state.title}
                </h3>
                <p style={{ fontSize: '15px', color: 'var(--color-text-muted)', maxWidth: '380px', margin: '0 auto', lineHeight: 1.6 }}>
                    {state.message}
                </p>
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                {state.action && onAddTask && (
                    <button
                        id="empty-add-task-btn"
                        className="btn btn-primary"
                        onClick={onAddTask}
                        style={{ height: '42px', padding: '0 24px', borderRadius: '10px' }}
                    >
                        <Plus size={18} />
                        <span>Add First Task</span>
                    </button>
                )}
                {type === 'noResults' && onClearFilters && (
                    <button
                        id="empty-clear-filters-btn"
                        className="btn btn-ghost"
                        onClick={onClearFilters}
                        style={{ height: '42px', padding: '0 24px', borderRadius: '10px', border: '1px solid var(--color-border)' }}
                    >
                        <FilterX size={18} />
                        <span>Reset Filters</span>
                    </button>
                )}
            </div>
        </div>
    );
}
