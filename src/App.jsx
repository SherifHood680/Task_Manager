import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import FilterBar from './components/FilterBar';
import TaskList from './components/TaskList';
import EmptyState from './components/EmptyState';
import TaskForm from './components/TaskForm';
import ConfirmDialog from './components/ConfirmDialog';
import BulkActionBar from './components/BulkActionBar';
import ExportModal from './components/ExportModal';
import ShortcutsHelp from './components/ShortcutsHelp';
import AnalyticsModal from './components/AnalyticsModal';
import PomodoroTimer from './components/PomodoroTimer';
import MatrixView from './components/MatrixView';
import CalendarView from './components/CalendarView';
import QuickAddBar from './components/QuickAddBar';
import NotificationSettings from './components/NotificationSettings';
import ThemeSelector from './components/ThemeSelector';
import ProfileSelect from './components/ProfileSelect';
import SmartNotes from './components/SmartNotes';
import TaskDetailDrawer from './components/TaskDetailDrawer';
import { ToastContainer, toast } from './components/Toast';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useTheme } from './hooks/useTheme';
import { useNotifications, DEFAULT_NOTIF_SETTINGS } from './hooks/useNotifications';
import { useProfiles, taskKeyFor, orderKeyFor } from './hooks/useProfiles';
import {
  createTask, updateTask, filterTasks, sortTasks,
  spawnNextRecurrence, createSubtask
} from './utils/taskHelpers';
import { startTimer, stopTimer } from './utils/timeTracking';
import { triggerConfetti } from './utils/confetti';
import { ORDER_KEY } from './constants';
import { SAMPLE_TASKS } from './constants/sampleTasks';

const DEFAULT_FILTERS = {
  status: 'all', category: 'all', priority: 'all', tag: 'all', search: '', sortBy: 'createdAt_desc',
};

/** Top-level gate: show ProfileSelect if no user is active, else show workspace. */
export default function App() {
  const { profiles, activeProfile, activeId, createProfile, switchProfile, deleteProfile, signOut } = useProfiles();

  if (!activeProfile) {
    return (
      <>
        <ProfileSelect
          profiles={profiles}
          onSelect={switchProfile}
          onCreate={createProfile}
          onDelete={deleteProfile}
        />
        <ToastContainer />
      </>
    );
  }

  return (
    <WorkspaceApp
      key={activeId}                     // remount when switching users
      activeProfile={activeProfile}
      profiles={profiles}
      onSwitchProfile={switchProfile}
      onSignOut={signOut}
    />
  );
}

/** The full task management UI, scoped to one profile. */
function WorkspaceApp({ activeProfile, profiles, onSwitchProfile, onSignOut }) {
  const tasksKey = taskKeyFor(activeProfile.id);
  const orderKey = orderKeyFor(activeProfile.id);

  const [tasks, setTasks] = useLocalStorage(tasksKey, SAMPLE_TASKS);
  const [manualOrder, setManualOrder] = useLocalStorage(orderKey, []);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // UI state
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showExport, setShowExport] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const [timerLinkedTask, setTimerLinkedTask] = useState(null);
  const [showThemes, setShowThemes] = useState(false);
  const [view, setView] = useState('grid');
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const notesKey = `notes-${activeProfile.id}`;
  const [notes, setNotes] = useLocalStorage(notesKey, []);
  const [activeDetailTask, setActiveDetailTask] = useState(null);

  const searchRef = useRef(null);
  const importRef = useRef(null);
  const prevCompletionPct = useRef(0);

  // Theme + notifications
  const { theme, setTheme } = useTheme();
  const [notifSettings, setNotifSettings] = useLocalStorage(
    `notif-settings-${activeProfile.id}`,
    DEFAULT_NOTIF_SETTINGS
  );
  const { requestPermission } = useNotifications(tasks, notifSettings);
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const [showNotifSettings, setShowNotifSettings] = useState(false);

  // ── Confetti trigger when 100% tasks complete ──
  const completionPct = useMemo(() => {
    if (!tasks.length) return 0;
    const done = tasks.filter((t) => t.status === 'completed').length;
    return Math.round((done / tasks.length) * 100);
  }, [tasks]);

  useEffect(() => {
    if (completionPct === 100 && prevCompletionPct.current < 100 && tasks.length > 0) {
      triggerConfetti();
      toast.success('🎉 All tasks complete! You crushed it!', { duration: 6000 });
    }
    prevCompletionPct.current = completionPct;
  }, [completionPct, tasks.length]);

  // ── Notifications ── open settings modal; request permission if needed
  const handleRequestNotif = useCallback(async () => {
    if (notifPermission === 'default') {
      const granted = await requestPermission();
      setNotifPermission(granted ? 'granted' : 'denied');
    }
    setShowNotifSettings(true);
  }, [notifPermission, requestPermission]);

  // ── Keyboard shortcuts ──
  useKeyboardShortcuts({
    onNew: () => { setEditingTask(null); setShowForm(true); },
    onFocusSearch: () => searchRef.current?.focus(),
    onShowAll: () => setFilters((f) => ({ ...f, status: 'all' })),
    onShowActive: () => setFilters((f) => ({ ...f, status: 'active' })),
    onShowCompleted: () => setFilters((f) => ({ ...f, status: 'completed' })),
  });

  // ── CRUD ──
  const handleCreate = useCallback((formData) => {
    const task = createTask(formData);
    setTasks((prev) => [task, ...prev]);
    setManualOrder((prev) => [task.id, ...prev]);
    setShowForm(false);
    toast.success(`"${task.title.slice(0, 40)}" created ✨`);
  }, [setTasks, setManualOrder]);

  const handleUpdate = useCallback((formData) => {
    setTasks((prev) => prev.map((t) => t.id === editingTask.id ? updateTask(t, formData) : t));
    toast.success('Task updated 👍');
    setEditingTask(null);
  }, [editingTask, setTasks]);

  const handleToggle = useCallback((id) => {
    let spawned = null;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const isCompleting = t.status !== 'completed';
        const updated = updateTask(t, { status: isCompleting ? 'completed' : 'active' });
        if (isCompleting && t.recurring && t.dueDate) spawned = spawnNextRecurrence(updated);
        return updated;
      })
    );
    if (spawned) {
      setTasks((prev) => [spawned, ...prev]);
      setManualOrder((prev) => [spawned.id, ...prev]);
      toast.success('Task complete! 🎉 Next recurrence scheduled.');
    }
  }, [setTasks, setManualOrder]);

  const handleDeleteRequest = useCallback((id) => {
    setDeleteTarget(tasks.find((t) => t.id === id) || null);
  }, [tasks]);

  const handleDeleteConfirm = useCallback(() => {
    const target = deleteTarget;
    if (!target) return;
    setTasks((prev) => prev.filter((t) => t.id !== target.id));
    setManualOrder((prev) => prev.filter((id) => id !== target.id));
    setDeleteTarget(null);
    toast.undo(
      `Deleted "${target.title.slice(0, 35)}"`,
      () => {
        setTasks((prev) => prev.find((t) => t.id === target.id) ? prev : [target, ...prev]);
        setManualOrder((prev) => [target.id, ...prev]);
        toast.success('Task restored!');
      },
      5000
    );
  }, [deleteTarget, setTasks, setManualOrder]);

  // ── Import JSON ──
  const handleImport = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        const incoming = Array.isArray(data) ? data : data.tasks;
        if (!Array.isArray(incoming)) throw new Error('Invalid format');
        const existingIds = new Set(tasks.map((t) => t.id));
        const newTasks = incoming.filter((t) => t && t.id && t.title && !existingIds.has(t.id));
        if (newTasks.length === 0) {
          toast.warning('No new tasks found — all IDs already exist.');
          return;
        }
        setTasks((prev) => [...newTasks, ...prev]);
        setManualOrder((prev) => [...newTasks.map((t) => t.id), ...prev]);
        toast.success(`Imported ${newTasks.length} task${newTasks.length !== 1 ? 's' : ''} 📥`);
      } catch {
        toast.error('Invalid JSON file. Make sure it was exported from TaskMaster.');
      }
    };
    reader.readAsText(file);
    // Reset input so same file can be re-imported after fix
    e.target.value = '';
  }, [tasks, setTasks, setManualOrder]);

  const triggerImport = () => importRef.current?.click();

  // ── Drag and drop ──
  const handleDragEnd = useCallback((event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setTasks((prev) => {
      const oldIndex = prev.findIndex((t) => t.id === active.id);
      const newIndex = prev.findIndex((t) => t.id === over.id);
      const reordered = arrayMove(prev, oldIndex, newIndex);
      setManualOrder(reordered.map((t) => t.id));
      return reordered;
    });
  }, [setTasks, setManualOrder]);

  // ── Bulk actions ──
  const handleSelect = useCallback((id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const handleBulkComplete = useCallback((markComplete) => {
    setTasks((prev) => prev.map((t) =>
      selectedIds.has(t.id) ? updateTask(t, { status: markComplete ? 'completed' : 'active' }) : t
    ));
    toast.success(markComplete
      ? `${selectedIds.size} task${selectedIds.size !== 1 ? 's' : ''} completed! 🎉`
      : `${selectedIds.size} task${selectedIds.size !== 1 ? 's' : ''} marked active.`
    );
    setSelectedIds(new Set());
  }, [selectedIds, setTasks]);

  const handleBulkDelete = useCallback(() => {
    const ids = new Set(selectedIds);
    const removed = tasks.filter((t) => ids.has(t.id));
    setTasks((prev) => prev.filter((t) => !ids.has(t.id)));
    setManualOrder((prev) => prev.filter((id) => !ids.has(id)));
    setSelectedIds(new Set());
    setSelectionMode(false);
    toast.undo(
      `Deleted ${removed.length} task${removed.length !== 1 ? 's' : ''}`,
      () => {
        setTasks((prev) => {
          const eIds = new Set(prev.map((t) => t.id));
          return [...removed.filter((t) => !eIds.has(t.id)), ...prev];
        });
        toast.success('Tasks restored!');
      },
      5000
    );
  }, [selectedIds, tasks, setTasks, setManualOrder]);

  const toggleSelectionMode = useCallback(() => {
    setSelectionMode((on) => !on);
    setSelectedIds(new Set());
  }, []);

  // ── Processed tasks ──
  const processedTasks = useMemo(() => {
    const isManual = filters.sortBy === 'manual';
    let list = filterTasks(tasks, filters);
    if (isManual && manualOrder.length > 0) {
      const orderMap = new Map(manualOrder.map((id, i) => [id, i]));
      list = [...list].sort((a, b) => {
        const ai = orderMap.has(a.id) ? orderMap.get(a.id) : 9999;
        const bi = orderMap.has(b.id) ? orderMap.get(b.id) : 9999;
        return ai - bi;
      });
    } else {
      list = sortTasks(list, filters.sortBy);
    }
    return list;
  }, [tasks, filters, manualOrder]);

  const isManualSort = filters.sortBy === 'manual';

  const emptyType = useMemo(() => {
    if (tasks.length === 0) return 'noTasks';
    if (processedTasks.length === 0) return 'noResults';
    return null;
  }, [tasks.length, processedTasks.length]);

  const clearFilters = () => setFilters(DEFAULT_FILTERS);
  const openCreate = () => { setEditingTask(null); setShowForm(true); };
  const openEdit = (task) => { setEditingTask(task); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditingTask(null); };

  // Focus task in Pomodoro
  const handleFocusTask = useCallback((task) => {
    setTimerLinkedTask(task);
    setShowTimer(true);
    toast.info(`🍅 Focusing on: "${task.title.slice(0, 35)}"`);
  }, []);

  const handleTimerToggle = useCallback((task) => {
    setTasks((prev) => prev.map((t) => {
      if (t.id !== task.id) return t;
      return t.timerStart ? stopTimer(t) : startTimer(t);
    }));

    if (!task.timerStart) {
      toast.success(`⏱️ Timer started: "${task.title.slice(0, 30)}..."`);
    } else {
      toast.info(`⏱️ Timer stopped.`);
    }
  }, [setTasks]);

  const handleQuickAdd = useCallback((taskData) => {
    const task = createTask(taskData);
    setTasks((prev) => [task, ...prev]);
    setManualOrder((prev) => [task.id, ...prev]);
    toast.success(`"${task.title.slice(0, 40)}" created ✨`);
  }, [setTasks, setManualOrder]);

  const handleUpdateTaskDetail = useCallback((taskId, updates) => {
    setTasks((prev) => prev.map((t) => t.id === taskId ? updateTask(t, updates) : t));
    setActiveDetailTask((prev) => prev && prev.id === taskId ? { ...prev, ...updates } : prev);
  }, [setTasks]);

  const handleSubtaskToggle = useCallback((taskId, subtaskId) => {
    setTasks((prev) => prev.map((t) => {
      if (t.id !== taskId) return t;
      const updatedSubtasks = t.subtasks.map((s) => s.id === subtaskId ? { ...s, done: !s.done } : s);
      return updateTask(t, { subtasks: updatedSubtasks });
    }));
  }, [setTasks]);

  const handleSubtaskAdd = useCallback((taskId, text) => {
    setTasks((prev) => prev.map((t) => {
      if (t.id !== taskId) return t;
      const updatedSubtasks = [...(t.subtasks || []), createSubtask(text)];
      return updateTask(t, { subtasks: updatedSubtasks });
    }));
    toast.success('Subtask added 👍');
  }, [setTasks]);

  return (
    <>
      <Header
        tasks={tasks}
        onAddTask={openCreate}
        view={view}
        onViewChange={setView}
        onShowExport={() => setShowExport(true)}
        onShowImport={triggerImport}
        onShowShortcuts={() => setShowShortcuts(true)}
        onShowAnalytics={() => setShowAnalytics(true)}
        onShowTimer={() => setShowTimer((v) => !v)}
        selectionMode={selectionMode}
        onToggleSelection={toggleSelectionMode}
        theme={theme}
        onOpenThemes={() => setShowThemes(true)}
        notifPermission={notifPermission}
        onRequestNotif={handleRequestNotif}
        activeProfile={activeProfile}
        profiles={profiles}
        onSwitchProfile={onSwitchProfile}
        onSignOut={onSignOut}
      />

      {/* Hidden file input for import */}
      <input
        ref={importRef}
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={handleImport}
        aria-label="Import tasks JSON file"
      />

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 24px 120px' }}>
        <AnimatePresence mode="wait">
          {view === 'notes' ? (
            <motion.div
              key="notes"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            >
              <SmartNotes notes={notes} onSaveNotes={setNotes} />
            </motion.div>
          ) : (
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '20px' }}>
                <QuickAddBar onAdd={handleQuickAdd} />
                <FilterBar
                  filters={filters}
                  onFiltersChange={setFilters}
                  allTasks={tasks}
                  searchRef={searchRef}
                />
              </div>

              {/* DnD hint */}
              {isManualSort && processedTasks.length > 1 && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '8px 14px', marginBottom: '16px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
                }}>
                  <span style={{ fontSize: '12px', color: 'var(--color-accent)' }}>
                    ↕ Drag the ⠿ handle on each card to reorder
                  </span>
                </div>
              )}

              {/* Results bar */}
              {tasks.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                  <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                    Showing{' '}
                    <strong style={{ color: 'var(--color-text)' }}>{processedTasks.length}</strong>
                    {' '}of{' '}
                    <strong style={{ color: 'var(--color-text)' }}>{tasks.length}</strong>
                    {' '}task{tasks.length !== 1 ? 's' : ''}
                    {selectionMode && selectedIds.size > 0 && (
                      <span style={{ color: 'var(--color-accent)', marginLeft: '8px' }}>
                        · {selectedIds.size} selected
                      </span>
                    )}
                  </p>
                  {selectionMode && processedTasks.length > 0 ? (
                    <button className="btn btn-ghost" style={{ padding: '4px 12px', fontSize: '12px' }}
                      onClick={() => {
                        const allIds = new Set(processedTasks.map((t) => t.id));
                        const allSelected = processedTasks.every((t) => selectedIds.has(t.id));
                        setSelectedIds(allSelected ? new Set() : allIds);
                      }}>
                      {processedTasks.every((t) => selectedIds.has(t.id))
                        ? 'Deselect all'
                        : `Select all (${processedTasks.length})`}
                    </button>
                  ) : (
                    processedTasks.length > 0 && (
                      <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                        {processedTasks.filter((t) => t.status === 'completed').length} done
                        {' · '}{processedTasks.filter((t) => t.status === 'active').length} active
                      </p>
                    )
                  )}
                </div>
              )}

              {/* Task list / Matrix / Empty state */}
              {emptyType ? (
                <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)' }}>
                  <EmptyState type={emptyType} onAddTask={openCreate} onClearFilters={clearFilters} />
                </div>
              ) : view === 'matrix' ? (
                <MatrixView
                  tasks={processedTasks}
                  onToggle={handleToggle}
                  onEdit={openEdit}
                  onDelete={handleDeleteRequest}
                  onFocusTask={handleFocusTask}
                  onTimerToggle={handleTimerToggle}
                  onOpenDetail={setActiveDetailTask}
                />
              ) : view === 'calendar' ? (
                <CalendarView
                  tasks={tasks}
                  onToggle={handleToggle}
                  onEdit={openEdit}
                  onDelete={handleDeleteRequest}
                  onFocusTask={handleFocusTask}
                  onTimerToggle={handleTimerToggle}
                  onOpenDetail={setActiveDetailTask}
                />
              ) : (
                <TaskList
                  tasks={processedTasks}
                  onToggle={handleToggle}
                  onEdit={openEdit}
                  onDelete={handleDeleteRequest}
                  onFocusTask={handleFocusTask}
                  onTimerToggle={handleTimerToggle}
                  view={view}
                  selectionMode={selectionMode}
                  selectedIds={selectedIds}
                  onSelect={handleSelect}
                  isManualSort={isManualSort}
                  onDragEnd={handleDragEnd}
                  onSubtaskToggle={handleSubtaskToggle}
                  onSubtaskAdd={handleSubtaskAdd}
                  onOpenDetail={setActiveDetailTask}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ─── MODALS ─── */}
      {showForm && (
        <TaskForm initialData={editingTask} onSubmit={editingTask ? handleUpdate : handleCreate} onClose={closeForm} />
      )}
      {deleteTarget && (
        <ConfirmDialog task={deleteTarget} message="This will permanently remove the task." onConfirm={handleDeleteConfirm} onCancel={() => setDeleteTarget(null)} />
      )}
      {showExport && <ExportModal tasks={tasks} onClose={() => setShowExport(false)} />}
      {showShortcuts && <ShortcutsHelp onClose={() => setShowShortcuts(false)} />}
      {showAnalytics && <AnalyticsModal tasks={tasks} onClose={() => setShowAnalytics(false)} />}
      {showNotifSettings && (
        <NotificationSettings
          permission={notifPermission}
          settings={notifSettings}
          onSettingsChange={setNotifSettings}
          onRequestPermission={async () => {
            const granted = await requestPermission();
            setNotifPermission(granted ? 'granted' : 'denied');
          }}
          onClose={() => setShowNotifSettings(false)}
        />
      )}
      {showThemes && <ThemeSelector currentTheme={theme} onSelect={setTheme} onClose={() => setShowThemes(false)} />}
      
      {/* ─── DETAIL DRAWER ─── */}
      <TaskDetailDrawer
        task={activeDetailTask}
        isOpen={!!activeDetailTask}
        onClose={() => setActiveDetailTask(null)}
        onUpdateTask={handleUpdateTaskDetail}
        activeProfile={activeProfile}
      />

      {/* ─── FLOATING POMODORO TIMER ─── */}
      {showTimer && (
        <PomodoroTimer
          linkedTask={timerLinkedTask}
          onUnlink={() => setTimerLinkedTask(null)}
          onClose={() => { setShowTimer(false); setTimerLinkedTask(null); }}
        />
      )}

      {/* ─── BULK BAR ─── */}
      {selectionMode && (
        <BulkActionBar
          selectedIds={selectedIds}
          tasks={tasks}
          onBulkComplete={handleBulkComplete}
          onBulkDelete={handleBulkDelete}
          onClearSelection={() => setSelectedIds(new Set())}
        />
      )}

      <ToastContainer />
    </>
  );
}
