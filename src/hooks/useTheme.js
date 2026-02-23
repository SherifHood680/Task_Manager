/**
 * Theme hook — manages multi-theme state via data-theme attribute on <html>.
 * Persists choice to localStorage. Supports "vibe" presets.
 */
import { useState, useEffect } from 'react';

const THEME_KEY = 'task-master-theme';

export function useTheme() {
    const [theme, setTheme] = useState(() => {
        const stored = localStorage.getItem(THEME_KEY);
        if (stored) return stored;
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    });

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(THEME_KEY, theme);
    }, [theme]);

    const toggle = () => {
        // Simple toggle for legacy support in some components, 
        // though the Vibe Engine uses setTheme explicitly
        setTheme((t) => (t === 'light' ? 'dark' : 'light'));
    };

    return { theme, toggle, setTheme };
}
