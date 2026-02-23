/**
 * useNotifications — respects user-configured settings stored in localStorage.
 * Settings shape: { enabled, dueTodayAlert, overdueAlert, tomorrowAlert, advanceDays }
 */
import { useEffect, useRef, useCallback } from 'react';

const NOTIFIED_KEY = 'task-master-notified';
const NOTIF_SETTINGS_KEY = 'task-master-notif-settings';

export const DEFAULT_NOTIF_SETTINGS = {
    enabled: true,
    dueTodayAlert: true,
    overdueAlert: true,
    tomorrowAlert: true,
    advanceDays: 0,
};

function getNotifiedSet() {
    try {
        return new Set(JSON.parse(localStorage.getItem(NOTIFIED_KEY) || '[]'));
    } catch {
        return new Set();
    }
}

function saveNotifiedSet(set) {
    try {
        localStorage.setItem(NOTIFIED_KEY, JSON.stringify([...set]));
    } catch { }
}

export function useNotifications(tasks, settings = DEFAULT_NOTIF_SETTINGS) {
    const permRef = useRef(Notification?.permission ?? 'default');

    const requestPermission = useCallback(async () => {
        if (!('Notification' in window)) return false;
        if (Notification.permission === 'granted') return true;
        if (Notification.permission === 'denied') return false;
        const result = await Notification.requestPermission();
        permRef.current = result;
        return result === 'granted';
    }, []);

    // Schedule check (runs on mount + every hour)
    useEffect(() => {
        if (!('Notification' in window)) return;

        const run = async () => {
            if (Notification.permission !== 'granted') return;
            if (!settings.enabled) return;

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);

            const notified = getNotifiedSet();
            let changed = false;

            tasks.forEach((task) => {
                if (task.status === 'completed' || !task.dueDate) return;

                const due = new Date(task.dueDate);
                due.setHours(0, 0, 0, 0);

                const msDay = 86400000;
                const daysUntil = Math.round((due - today) / msDay);

                const alerts = [];

                if (settings.dueTodayAlert && daysUntil === 0)
                    alerts.push({ key: `due-today-${task.id}-${task.dueDate}`, body: '⚡ Due today!' });

                if (settings.tomorrowAlert && daysUntil === 1)
                    alerts.push({ key: `tomorrow-${task.id}-${task.dueDate}`, body: '📅 Due tomorrow' });

                if (settings.overdueAlert && daysUntil < 0)
                    alerts.push({ key: `overdue-${task.id}-${task.dueDate}`, body: `⚠️ Overdue by ${Math.abs(daysUntil)} day(s)` });

                if (settings.advanceDays > 0 && daysUntil === settings.advanceDays)
                    alerts.push({ key: `advance-${settings.advanceDays}d-${task.id}-${task.dueDate}`, body: `📌 Due in ${settings.advanceDays} day(s)` });

                alerts.forEach(({ key, body }) => {
                    if (notified.has(key)) return;
                    try {
                        const n = new Notification(`TaskMaster: ${task.title}`, {
                            body,
                            icon: '/icon-192.png',
                            tag: key,
                            badge: '/icon-192.png',
                        });
                        n.onclick = () => window.focus();
                        notified.add(key);
                        changed = true;
                    } catch { }
                });
            });

            if (changed) saveNotifiedSet(notified);
        };

        run();
        const interval = setInterval(run, 60 * 60 * 1000);
        return () => clearInterval(interval);
    }, [tasks, settings]);

    return { requestPermission };
}
