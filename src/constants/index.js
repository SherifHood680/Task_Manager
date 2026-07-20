// Task categories
export const CATEGORIES = [
    { value: 'work', label: 'Work', emoji: '💼', color: '#6366f1' },
    { value: 'personal', label: 'Personal', emoji: '🏠', color: '#8b5cf6' },
    { value: 'shopping', label: 'Shopping', emoji: '🛒', color: '#06b6d4' },
    { value: 'health', label: 'Health & Fitness', emoji: '💪', color: '#22c55e' },
    { value: 'learning', label: 'Learning', emoji: '📚', color: '#f59e0b' },
    { value: 'other', label: 'Other', emoji: '📌', color: '#ec4899' },
];

// Priority levels
export const PRIORITIES = [
    { value: 'low', label: 'Low', color: '#22c55e', bg: 'var(--color-low-bg)', dot: '🟢' },
    { value: 'medium', label: 'Medium', color: '#eab308', bg: 'var(--color-medium-bg)', dot: '🟡' },
    { value: 'high', label: 'High', color: '#ef4444', bg: 'var(--color-high-bg)', dot: '🔴' },
];

// Status filters
export const STATUS_FILTERS = [
    { value: 'all', label: 'All Tasks' },
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' },
];

// Sort options — 'manual' is for drag-and-drop order
export const SORT_OPTIONS = [
    { value: 'manual', label: '↕ Custom Order (Drag)' },
    { value: 'createdAt_desc', label: 'Newest First' },
    { value: 'createdAt_asc', label: 'Oldest First' },
    { value: 'dueDate_asc', label: 'Due Date ↑' },
    { value: 'dueDate_desc', label: 'Due Date ↓' },
    { value: 'priority_desc', label: 'High Priority First' },
    { value: 'priority_asc', label: 'Low Priority First' },
];

// Recurring options
export const RECURRING_OPTIONS = [
    { value: null, label: 'Does not repeat' },
    { value: 'daily', label: '📅 Every day' },
    { value: 'weekly', label: '📆 Every week' },
    { value: 'monthly', label: '🗓️ Every month' },
];

// Default task shape (now includes subtasks + recurring + tags + comments + attachments)
export const DEFAULT_TASK = {
    title: '',
    description: '',
    category: 'work',
    priority: 'medium',
    status: 'active',
    dueDate: null,
    subtasks: [],      // [{ id, text, done }]
    tags: [],          // ['tag1', 'tag2']
    comments: [],      // [{ id, text, author, createdAt }]
    attachments: [],   // [{ id, name, type, size, content }]
    recurring: null,   // null | 'daily' | 'weekly' | 'monthly'
};

// LocalStorage key
export const STORAGE_KEY = 'task-master-tasks';
// Manual ordering key
export const ORDER_KEY = 'task-master-order';
