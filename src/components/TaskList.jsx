import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
    rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AnimatePresence } from 'framer-motion';
import TaskCard from './TaskCard';

function SortableCard({ task, isManual, ...cardProps }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
    return (
        <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1, zIndex: isDragging ? 10 : 'auto' }}>
            <TaskCard task={task} dragHandleProps={isManual ? { ...attributes, ...listeners } : undefined} {...cardProps} />
        </div>
    );
}

export default function TaskList({ tasks, onToggle, onEdit, onDelete, onFocusTask, onTimerToggle, view = 'grid', selectionMode, selectedIds, onSelect, isManualSort = false, onDragEnd, onSubtaskToggle, onSubtaskAdd, onOpenDetail }) {
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const isGrid = view === 'grid';
    const strategy = isGrid ? rectSortingStrategy : verticalListSortingStrategy;

    const listContent = (
        <div
            className={isGrid ? 'tasks-grid' : 'tasks-list'}
            style={!isGrid ? { display: 'flex', flexDirection: 'column', gap: '10px' } : {}}
            role="list" aria-label="Task list"
        >
            <AnimatePresence mode="popLayout">
                {tasks.map((task, i) => (
                    <div key={task.id} role="listitem">
                        <SortableCard
                            task={task}
                            isManual={isManualSort}
                            onToggle={onToggle}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onFocusTask={onFocusTask}
                            onTimerToggle={onTimerToggle}
                            selectionMode={selectionMode}
                            selected={selectedIds?.has(task.id) ?? false}
                            onSelect={onSelect}
                            index={i}
                            onSubtaskToggle={onSubtaskToggle}
                            onSubtaskAdd={onSubtaskAdd}
                            onOpenDetail={onOpenDetail}
                        />
                    </div>
                ))}
            </AnimatePresence>
        </div>
    );

    if (!isManualSort) return listContent;

    return (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={tasks.map((t) => t.id)} strategy={strategy}>
                {listContent}
            </SortableContext>
        </DndContext>
    );
}
