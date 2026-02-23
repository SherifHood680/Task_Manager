import { useState, useEffect } from 'react';
import { STORAGE_KEY } from '../constants';

/**
 * Custom hook that syncs state with localStorage.
 * Falls back gracefully if localStorage is unavailable (e.g. private mode).
 */
export function useLocalStorage(key = STORAGE_KEY, initialValue = []) {
    const [storedValue, setStoredValue] = useState(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch {
            console.warn('[useLocalStorage] Could not read from localStorage.');
            return initialValue;
        }
    });

    const setValue = (value) => {
        try {
            const valueToStore = typeof value === 'function' ? value(storedValue) : value;
            setStoredValue(valueToStore);
            window.localStorage.setItem(key, JSON.stringify(valueToStore));
        } catch {
            console.warn('[useLocalStorage] Could not write to localStorage.');
        }
    };

    // Sync across tabs
    useEffect(() => {
        const handleStorage = (e) => {
            if (e.key === key && e.newValue !== null) {
                try {
                    setStoredValue(JSON.parse(e.newValue));
                } catch {
                    // noop
                }
            }
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, [key]);

    return [storedValue, setValue];
}
