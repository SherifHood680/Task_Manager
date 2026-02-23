import { Search, X, SlidersHorizontal } from 'lucide-react';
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

    const update = (key, val) => onFiltersChange({ ...filters, [key]: val });

    const hasActiveFilters = status !== 'all' || category !== 'all' || priority !== 'all' || search.trim();

    const clearAll = () =>
        onFiltersChange({ status: 'all', category: 'all', priority: 'all', search: '', sortBy: 'createdAt_desc' });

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
                    >
                        {s.label}
                    </PillButton>
                ))}
            </FilterRow>

            {/* Priority */}
            <FilterRow label="Priority">
                <PillButton id="priority-filter-all" active={priority === 'all'} onClick={() => update('priority', 'all')} count={priorityCounts.all}>
                    All
                </PillButton>
                {PRIORITIES.map((p) => (
                    <PillButton
                        key={p.value}
                        id={`priority-filter-${p.value}`}
                        active={priority === p.value}
                        onClick={() => update('priority', p.value)}
                        count={priorityCounts[p.value]}
                        accentColor={priority === p.value ? p.color : undefined}
                        accentBg={priority === p.value ? p.bg : undefined}
                    >
                        <span style={{ display: 'inline-block', width: '7px', height: '7px', borderRadius: '50%', background: p.color, marginRight: '4px' }} />
                        {p.label}
                    </PillButton>
                ))}
            </FilterRow>

            {/* Category */}
            <FilterRow label="Category">
                <PillButton id="category-filter-all" active={category === 'all'} onClick={() => update('category', 'all')} count={categoryCounts.all}>
                    All
                </PillButton>
                {CATEGORIES.map((cat) => (
                    <PillButton
                        key={cat.value}
                        id={`category-filter-${cat.value}`}
                        active={category === cat.value}
                        onClick={() => update('category', cat.value)}
                        count={categoryCounts[cat.value]}
                        accentColor={category === cat.value ? cat.color : undefined}
                    >
                        <span style={{ marginRight: '4px' }}>{cat.emoji}</span>
                        {cat.label}
                    </PillButton>
                ))}
            </FilterRow>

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

function PillButton({ id, active, onClick, children, count }) {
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
                fontWeight: 500
            }}
        >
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
                    background: active ? 'rgba(255,255,255,0.2)' : 'var(--color-surface-2)',
                    color: active ? '#fff' : 'var(--color-text-muted)',
                }}>
                    {count}
                </span>
            )}
        </button>
    );
}
