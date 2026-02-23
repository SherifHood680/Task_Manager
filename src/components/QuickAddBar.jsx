/**
 * QuickAddBar — blazing-fast inline task creation.
 * Supports inline shorthand:
 *   !h / !high     → high priority
 *   !m / !medium   → medium priority
 *   !l / !low      → low priority
 *   @work, @personal, @shopping, @health, @learning, @other → category
 *   >today, >tomorrow, >monday…sunday  → due date
 *
 * Example: "Fix login bug !h @work >tomorrow"
 */
import { useState, useRef } from 'react';
import { Zap, HelpCircle, X } from 'lucide-react';
import { CATEGORIES } from '../constants';

function parseQuickAdd(raw) {
    let text = raw;
    let priority = 'medium';
    let category = 'work';
    let dueDate = null;

    // Priority
    text = text.replace(/!(high|h)\b/gi, () => { priority = 'high'; return ''; });
    text = text.replace(/!(medium|med|m)\b/gi, () => { priority = 'medium'; return ''; });
    text = text.replace(/!(low|l)\b/gi, () => { priority = 'low'; return ''; });

    // Category
    text = text.replace(/@(\w+)/g, (match, slug) => {
        const found = CATEGORIES.find((c) =>
            c.value.startsWith(slug.toLowerCase()) || c.label.toLowerCase().startsWith(slug.toLowerCase())
        );
        if (found) { category = found.value; return ''; }
        return match;
    });

    // Due date
    const today = new Date(); today.setHours(12, 0, 0, 0);
    const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    text = text.replace(/>(\w+)/g, (match, d) => {
        const lower = d.toLowerCase();
        if (lower === 'today') {
            dueDate = today.toISOString().split('T')[0];
        } else if (lower === 'tomorrow') {
            const t = new Date(today); t.setDate(t.getDate() + 1);
            dueDate = t.toISOString().split('T')[0];
        } else {
            const dayIdx = DAYS.indexOf(lower);
            if (dayIdx !== -1) {
                const diff = (dayIdx - today.getDay() + 7) % 7 || 7;
                const t = new Date(today); t.setDate(t.getDate() + diff);
                dueDate = t.toISOString().split('T')[0];
            }
        }
        return dueDate ? '' : match;
    });

    return {
        title: text.replace(/\s+/g, ' ').trim(),
        priority,
        category,
        dueDate,
        description: '',
        subtasks: [],
        recurring: null,
    };
}

const HINT_EXAMPLES = [
    { keys: '!h  !m  !l', desc: 'Priority' },
    { keys: '@work  @personal', desc: 'Category' },
    { keys: '>today  >tomorrow  >monday', desc: 'Due date' },
];

export default function QuickAddBar({ onAdd }) {
    const [value, setValue] = useState('');
    const [showHint, setShowHint] = useState(false);
    const inputRef = useRef(null);

    const preview = value.trim() ? parseQuickAdd(value) : null;

    const submit = () => {
        if (!value.trim()) return;
        const parsed = parseQuickAdd(value);
        if (!parsed.title) return;
        onAdd(parsed);
        setValue('');
        inputRef.current?.focus();
    };

    const handleKey = (e) => {
        if (e.key === 'Enter') { e.preventDefault(); submit(); }
        if (e.key === 'Escape') { setValue(''); }
    };

    return (
        <div style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius)',
            padding: '12px 16px',
            transition: 'border-color 0.2s',
        }}>
            {/* Input row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                    width: '32px', height: '32px', flexShrink: 0,
                    background: 'var(--color-accent)',
                    borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                    <Zap size={16} fill="#fff" color="#fff" />
                </div>
                <input
                    ref={inputRef}
                    id="quick-add-input"
                    type="text"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={handleKey}
                    placeholder='Quick add… "Fix login !h @work >tomorrow" then Enter'
                    style={{
                        flex: 1, background: 'transparent', border: 'none', outline: 'none',
                        fontSize: '14px', color: 'var(--color-text)',
                        fontFamily: "'Inter', sans-serif",
                    }}
                    aria-label="Quick add task"
                    autoComplete="off"
                    spellCheck={false}
                />
                {value && (
                    <button onClick={() => setValue('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex', padding: '4px' }}>
                        <X size={13} />
                    </button>
                )}
                <button
                    onClick={() => setShowHint((v) => !v)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex', padding: '4px', flexShrink: 0 }}
                    aria-label="Show quick-add syntax help"
                >
                    <HelpCircle size={14} />
                </button>
                <button
                    onClick={submit}
                    disabled={!value.trim() || !preview?.title}
                    className="btn btn-primary"
                    style={{ padding: '0 16px', height: '32px', fontSize: '12px', flexShrink: 0, borderRadius: '8px' }}
                    aria-label="Add task"
                >
                    Add Task
                </button>
            </div>

            {/* Live preview chips */}
            {preview && preview.title && (
                <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap', alignItems: 'center', paddingLeft: '40px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Creating:</span>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text)' }}>"{preview.title}"</span>
                    {preview.priority !== 'medium' && (
                        <Chip color={preview.priority === 'high' ? '#ef4444' : '#22c55e'} label={preview.priority} />
                    )}
                    {preview.category !== 'work' && (
                        <Chip color="#6366f1" label={`@${preview.category}`} />
                    )}
                    {preview.dueDate && (
                        <Chip color="#f59e0b" label={`📅 ${preview.dueDate}`} />
                    )}
                </div>
            )}

            {/* Hint panel */}
            {showHint && (
                <div style={{
                    marginTop: '10px', padding: '12px 14px',
                    background: 'var(--color-surface-2)',
                    borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)',
                }}>
                    <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
                        Quick-add syntax
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        {HINT_EXAMPLES.map((h) => (
                            <div key={h.keys} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <code style={{ fontSize: '11px', color: 'var(--color-accent)', background: 'rgba(99,102,241,0.1)', padding: '2px 7px', borderRadius: '4px', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                                    {h.keys}
                                </code>
                                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{h.desc}</span>
                            </div>
                        ))}
                    </div>
                    <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '8px' }}>
                        Example: <code style={{ fontSize: '11px', color: '#818cf8' }}>Review PR !h @work &gt;tomorrow</code>
                    </p>
                </div>
            )}
        </div>
    );
}

function Chip({ color, label }) {
    return (
        <span style={{
            background: `${color}18`, color, border: `1px solid ${color}35`,
            fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px',
        }}>
            {label}
        </span>
    );
}
