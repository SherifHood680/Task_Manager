/**
 * useProfiles — manages user workspaces stored in localStorage.
 *
 * Storage layout:
 *   taskmaster_profiles     → [ { id, name, avatar, color, createdAt } ]
 *   taskmaster_active       → profileId | null
 *   tasks_<profileId>       → tasks array
 *   order_<profileId>       → manual order array
 */

import { useState, useCallback } from 'react';

const PROFILES_KEY = 'taskmaster_profiles';
const ACTIVE_KEY = 'taskmaster_active';

const AVATAR_COLORS = [
    '#6366f1', '#8b5cf6', '#ec4899', '#06b6d4',
    '#22c55e', '#f59e0b', '#ef4444', '#14b8a6',
];

function read(key, fallback = null) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

function write(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch { /* noop */ }
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/** Returns initials from a name */
export function getInitials(name = '') {
    return name.trim().split(/\s+/).map((w) => w[0]).join('').toUpperCase().slice(0, 2);
}

/** Returns the localStorage key for a profile's tasks */
export function taskKeyFor(profileId) { return `tasks_${profileId}`; }
/** Returns the localStorage key for a profile's order */
export function orderKeyFor(profileId) { return `order_${profileId}`; }

export function useProfiles() {
    const [profiles, setProfilesState] = useState(
        () => read(PROFILES_KEY, [])
    );
    const [activeId, setActiveIdState] = useState(
        () => read(ACTIVE_KEY, null)
    );

    const activeProfile = profiles.find((p) => p.id === activeId) ?? null;

    /** Persist profiles list */
    const saveProfiles = useCallback((list) => {
        write(PROFILES_KEY, list);
        setProfilesState(list);
    }, []);

    /** Switch to a profile */
    const switchProfile = useCallback((id) => {
        write(ACTIVE_KEY, id);
        setActiveIdState(id);
    }, []);

    /** Create a new profile and switch to it */
    const createProfile = useCallback((name) => {
        const id = generateId();
        const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
        const profile = { id, name: name.trim(), color, createdAt: new Date().toISOString() };
        const next = [...profiles, profile];
        saveProfiles(next);
        switchProfile(id);
        return profile;
    }, [profiles, saveProfiles, switchProfile]);

    /** Delete a profile and all its data */
    const deleteProfile = useCallback((id) => {
        try { localStorage.removeItem(taskKeyFor(id)); } catch { /* noop */ }
        try { localStorage.removeItem(orderKeyFor(id)); } catch { /* noop */ }
        const next = profiles.filter((p) => p.id !== id);
        saveProfiles(next);
        if (activeId === id) {
            const newActive = next[0]?.id ?? null;
            write(ACTIVE_KEY, newActive);
            setActiveIdState(newActive);
        }
    }, [profiles, activeId, saveProfiles]);

    /** Sign out — clears active profile but keeps data */
    const signOut = useCallback(() => {
        write(ACTIVE_KEY, null);
        setActiveIdState(null);
    }, []);

    return {
        profiles,
        activeProfile,
        activeId,
        createProfile,
        switchProfile,
        deleteProfile,
        signOut,
    };
}
