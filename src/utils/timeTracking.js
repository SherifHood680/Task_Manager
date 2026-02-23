/**
 * Time tracking helpers
 * Tasks can have: timeSpent (ms total), timerStart (ISO string or null)
 */

/** Start the timer on a task (mutates a copy) */
export function startTimer(task) {
    if (task.timerStart) return task; // already running
    return { ...task, timerStart: new Date().toISOString() };
}

/** Stop the timer on a task, accumulating elapsed time */
export function stopTimer(task) {
    if (!task.timerStart) return task; // not running
    const elapsed = Date.now() - new Date(task.timerStart).getTime();
    return {
        ...task,
        timerStart: null,
        timeSpent: (task.timeSpent || 0) + elapsed,
    };
}

/** Format milliseconds into a human-readable string */
export function fmtDuration(ms) {
    if (!ms || ms < 1000) return null;
    const totalSec = Math.floor(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
}

/** Get live current session duration in ms (0 if not running) */
export function currentSessionMs(task) {
    if (!task.timerStart) return 0;
    return Date.now() - new Date(task.timerStart).getTime();
}
