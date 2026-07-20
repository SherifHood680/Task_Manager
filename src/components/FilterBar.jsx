import { useMemo } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';
import { CATEGORIES, PRIORITIES, STATUS_FILTERS, SORT_OPTIONS } from '../constants';
import { filterTasks } from '../utils/taskHelpers';

/**
 * Compute the count for a given filter scenario.
 * We build a partial filter and count how many tasks match.
 */
function useFilterCounts(allTasks, currentFilters) {
    // Count per status
    const statusCounts = {};
    STATUS_FILTERS.forEach(({ value }) => {
        statusCounts[value] = value === 'all'
            ? allTasks.length
            : filterTasks(allTasks, { ...currentFilters, status: value, search: '' }).length;
    });

    // Count per priority
    const priorityCounts = { all: allTasks.length };
    PRIORITIES.forEach(({ value }) => {
        priorityCounts[value] = filterTasks(allTasks, { ...currentFilters, priority: value, status: 'all', search: '' }).length;
    });

    // Count per category
    const categoryCounts = { all: allTasks.length };
    CATEGORIES.forEach(({ value }) => {
        categoryCounts[value] = filterTasks(allTasks, { ...currentFilters, category: value, status: 'all', search: '' }).length;
    });

    return { statusCounts, priorityCounts, categoryCounts };
}

export default function FilterBar({ filters, onFiltersChange, allTasks = [], searchRef }) {
    const { status, category, priority, search, sortBy } = filters;
    const { statusCounts, priorityCounts, categoryCounts } = useFilterCounts(allTasks, filters);

    const allTags = useMemo(() => {
        const tagsSet = new Set();
        allTasks.forEach((t) => {
            (t.tags || []).forEach((tag) => tagsSet.add(tag));
        });
        return Array.from(tagsSet);
    }, [allTasks]);

    const update = (key, val) => onFiltersChange({ ...filters, [key]: val });

    const hasActiveFilters = status !== 'all' || category !== 'all' || priority !== 'all' || (filters.tag && filters.tag !== 'all') || search.trim();

    const clearAll = () =>
        onFiltersChange({ status: 'all', category: 'all', priority: 'all', tag: 'all', search: '', sortBy: 'createdAt_desc' });

    return (
        <div style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius)',
            padding: '16px 20px',
            display: 'flex', flexDirection: 'column', gap: '14px',
        }}>
            {/* Row 1: Search + Sort */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <div className="search-wrapper" style={{ flex: '1', minWidth: '200px' }}>
                    <Search size={15} className="search-icon" />
                    <input
                        id="task-search"
                        ref={searchRef}
                        type="search"
                        className="form-input search-input"
                        placeholder="Search tasks… (press / to focus)"
                        value={search}
                        onChange={(e) => update('search', e.target.value)}
                        aria-label="Search tasks by title or description"
                    />
                    {search && (
                        <button className="search-clear" onClick={() => update('search', '')} aria-label="Clear search">
                            <X size={10} />
                        </button>
                    )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <SlidersHorizontal size={14} color="var(--color-text-muted)" />
                    <select
                        id="sort-select"
                        className="form-select"
                        style={{ minWidth: '160px', paddingTop: '9px', paddingBottom: '9px' }}
                        value={sortBy}
                        onChange={(e) => update('sortBy', e.target.value)}
                        aria-label="Sort tasks"
                    >
                        {SORT_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Status */}
            <FilterRow label="Status">
                {STATUS_FILTERS.map((s) => (
                    <PillButton
                        key={s.value}
                        id={`status-filter-${s.value}`}
                        active={status === s.value}
                        onClick={() => update('status', s.value)}
                        count={statusCounts[s.value]}
                        layoutId="status-pill-indicator"
                    >
                        {s.label}
                    </PillButton>
                ))}
            </FilterRow>

            {/* Priority */}
            <FilterRow label="Priority">
                <PillButton id="priority-filter-all" active={priority === 'all'} onClick={() => update('priority', 'all')} count={priorityCounts.all} layoutId="priority-pill-indicator">
                    All
                </PillButton>
                {PRIORITIES.map((p) => (
                    <PillButton
                        key={p.value}
                        id={`priority-filter-${p.value}`}
                        active={priority === p.value}
                        onClick={() => update('priority', p.value)}
                        count={priorityCounts[p.value]}
                        layoutId="priority-pill-indicator"
                    >
                        <span style={{ display: 'inline-block', width: '7px', height: '7px', borderRadius: '50%', background: p.color, marginRight: '4px' }} />
                        {p.label}
                    </PillButton>
                ))}
            </FilterRow>

            {/* Category */}
            <FilterRow label="Category">
                <PillButton id="category-filter-all" active={category === 'all'} onClick={() => update('category', 'all')} count={categoryCounts.all} layoutId="category-pill-indicator">
                    All
                </PillButton>
                {CATEGORIES.map((cat) => (
                    <PillButton
                        key={cat.value}
                        id={`category-filter-${cat.value}`}
                        active={category === cat.value}
                        onClick={() => update('category', cat.value)}
                        count={categoryCounts[cat.value]}
                        layoutId="category-pill-indicator"
                    >
                        <span style={{ marginRight: '4px' }}>{cat.emoji}</span>
                        {cat.label}
                    </PillButton>
                ))}
            </FilterRow>

            {/* Tags */}
            {allTags.length > 0 && (
                <FilterRow label="Tag">
                    <PillButton
                        id="tag-filter-all"
                        active={!filters.tag || filters.tag === 'all'}
                        onClick={() => update('tag', 'all')}
                    >
                        All
                    </PillButton>
                    {allTags.map((tag) => (
                        <PillButton
                            key={tag}
                            id={`tag-filter-${tag}`}
                            active={filters.tag === tag}
                            onClick={() => update('tag', tag)}
                        >
                            #{tag}
                        </PillButton>
                    ))}
                </FilterRow>
            )}

            {hasActiveFilters && (
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                        id="clear-filters-btn"
                        className="btn btn-ghost"
                        style={{ padding: '4px 12px', fontSize: '12px' }}
                        onClick={clearAll}
                        aria-label="Clear all filters"
                    >
                        <X size={12} />
                        Clear filters
                    </button>
                </div>
            )}
        </div>
    );
}

function FilterRow({ label, children }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <p className="font-display" style={{
                fontSize: '11px',
                color: 'var(--color-text-muted)',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                width: '70px',
                flexShrink: 0
            }}>
                {label}
            </p>
            <div className="filter-scroll" style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '2px 0' }}>
                {children}
            </div>
        </div>
    );
}

function PillButton({ id, active, onClick, children, count, layoutId }) {
    return (
        <button
            id={id}
            className={`filter-pill ${active ? 'active' : ''}`}
            onClick={onClick}
            aria-pressed={active}
            style={{
                padding: '6px 12px',
                height: '28px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 500,
                position: 'relative' // Needed for absolute active background
            }}
        >
            {active && (
                <motion.div
                    layoutId={layoutId}
                    className="pill-active-bg"
                    style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'var(--color-accent-glow)',
                        borderRadius: '8px',
                        zIndex: 0
                    }}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                />
            )}
            <span style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center' }}>
                {children}
                {count !== undefined && (
                    <span style={{
                        marginLeft: '6px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: '20px',
                        height: '18px',
                        padding: '0 4px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 700,
                        background: active ? 'var(--color-accent)' : 'var(--color-surface-2)',
                        color: active ? '#fff' : 'var(--color-text-muted)',
                        transition: 'all 0.2s ease'
                    }}>
                        {count}
                    </span>
                )}
            </span>
        </button>
    );
}
