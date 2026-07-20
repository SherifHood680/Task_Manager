import { PRIORITIES } from '../constants';

/** Generate a unique ID */
export function generateId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/** Create a complete task object from a partial input */
export function createTask(data) {
    const now = new Date().toISOString();
    return {
        id: generateId(),
        title: data.title.trim(),
        description: (data.description || '').trim(),
        category: data.category || 'work',
        priority: data.priority || 'medium',
        status: 'active',
        dueDate: data.dueDate || null,
        subtasks: data.subtasks || [],
        tags: data.tags || [],
        comments: data.comments || [],
        attachments: data.attachments || [],
        recurring: data.recurring || null,
        createdAt: now,
        updatedAt: now,
    };
}

/** Update an existing task, patching updatedAt */
export function updateTask(existing, updates) {
    return {
        ...existing,
        ...updates,
        updatedAt: new Date().toISOString(),
    };
}

/**
 * When a recurring task is marked complete, create its next occurrence.
 * Returns the new task or null if not recurring.
 */
export function spawnNextRecurrence(task) {
    if (!task.recurring || !task.dueDate) return null;
    const due = new Date(task.dueDate);
    switch (task.recurring) {
        case 'daily': due.setDate(due.getDate() + 1); break;
        case 'weekly': due.setDate(due.getDate() + 7); break;
        case 'monthly': due.setMonth(due.getMonth() + 1); break;
        default: return null;
    }
    const now = new Date().toISOString();
    return {
        ...task,
        id: generateId(),
        status: 'active',
        dueDate: due.toISOString().split('T')[0],
        subtasks: task.subtasks.map((st) => ({ ...st, done: false })),
        createdAt: now,
        updatedAt: now,
    };
}

/** Subtask helpers */
export function createSubtask(text) {
    return { id: generateId(), text: text.trim(), done: false };
}

export function toggleSubtask(task, subtaskId) {
    return updateTask(task, {
        subtasks: task.subtasks.map((st) =>
            st.id === subtaskId ? { ...st, done: !st.done } : st
        ),
    });
}

/** Get numeric priority weight for sorting */
function priorityWeight(p) {
    const idx = PRIORITIES.findIndex((x) => x.value === p);
    return idx === -1 ? 1 : idx; // 0=low, 1=medium, 2=high
}

/** Sort tasks by the given sort key — 'manual' returns unchanged order */
export function sortTasks(tasks, sortBy) {
    if (sortBy === 'manual') return tasks; // order managed by drag-and-drop
    const [field, dir] = sortBy.split('_');
    const asc = dir === 'asc';
    return [...tasks].sort((a, b) => {
        let aVal, bVal;
        if (field === 'priority') {
            aVal = priorityWeight(a.priority);
            bVal = priorityWeight(b.priority);
        } else if (field === 'dueDate') {
            aVal = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
            bVal = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
        } else {
            aVal = new Date(a[field] || a.createdAt).getTime();
            bVal = new Date(b[field] || b.createdAt).getTime();
        }
        return asc ? aVal - bVal : bVal - aVal;
    });
}

/** Filter tasks by all active filters */
export function filterTasks(tasks, { status, category, priority, tag, search }) {
    return tasks.filter((task) => {
        if (status !== 'all' && task.status !== status) return false;
        if (category !== 'all' && task.category !== category) return false;
        if (priority !== 'all' && task.priority !== priority) return false;
        if (tag && tag !== 'all' && !(task.tags || []).includes(tag)) return false;
        if (search) {
            const q = search.toLowerCase();
            const inTitle = task.title.toLowerCase().includes(q);
            const inDesc = task.description.toLowerCase().includes(q);
            const inSubtasks = (task.subtasks || []).some((st) => st.text.toLowerCase().includes(q));
            const inTags = (task.tags || []).some((t) => t.toLowerCase().includes(q));
            if (!inTitle && !inDesc && !inSubtasks && !inTags) return false;
        }
        return true;
    });
}

/** Get a human-readable due date label + CSS class */
export function getDueDateInfo(dueDate) {
    if (!dueDate) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diff = Math.round((due - today) / (1000 * 60 * 60 * 24));
    if (diff < 0) return { label: `${Math.abs(diff)}d overdue`, className: 'due-overdue' };
    if (diff === 0) return { label: 'Due today', className: 'due-today' };
    if (diff === 1) return { label: 'Due tomorrow', className: 'due-upcoming' };
    return { label: `Due in ${diff}d`, className: 'due-upcoming' };
}

/** Format ISO date to display string */
export function formatDate(isoString) {
    if (!isoString) return '';
    return new Date(isoString).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
    });
}

/** Stats summary from task list */
export function getStats(tasks) {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const active = total - completed;
    const high = tasks.filter((t) => t.priority === 'high' && t.status === 'active').length;
    const overdue = tasks.filter((t) => {
        if (!t.dueDate || t.status === 'completed') return false;
        return new Date(t.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));
    }).length;
    const completionPct = total === 0 ? 0 : Math.round((completed / total) * 100);
    const totalSubtasks = tasks.reduce((s, t) => s + (t.subtasks?.length || 0), 0);
    const completedSubtasks = tasks.reduce((s, t) => s + (t.subtasks?.filter((st) => st.done).length || 0), 0);

    return { total, completed, active, high, overdue, completionPct, totalSubtasks, completedSubtasks };
}

/**
 * Reorder a list by moving item from oldIndex to newIndex.
 * Used for drag-and-drop.
 */
export function arrayMove(arr, oldIndex, newIndex) {
    const result = [...arr];
    const [moved] = result.splice(oldIndex, 1);
    result.splice(newIndex, 0, moved);
    return result;
}
