import { useEffect } from 'react';

/**
 * Global keyboard shortcuts hook.
 *
 * Shortcuts:
 *  N           → new task
 *  /           → focus search
 *  Escape      → clear search (if focused) or close modals (handled inline)
 *  1/2/3       → filter by priority low/medium/high
 *  A           → show all tasks
 *  C           → show completed tasks
 */
export function useKeyboardShortcuts({ onNew, onFocusSearch, onShowAll, onShowActive, onShowCompleted }) {
    useEffect(() => {
        const handler = (e) => {
            // Skip if typing inside an input/textarea/select
            const tag = e.target.tagName;
            const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable;

            if (!isTyping) {
                switch (e.key) {
                    case 'n':
                    case 'N':
                        e.preventDefault();
                        onNew?.();
                        break;
                    case '/':
                        e.preventDefault();
                        onFocusSearch?.();
                        break;
                    case 'a':
                    case 'A':
                        e.preventDefault();
                        onShowAll?.();
                        break;
                    case 'c':
                    case 'C':
                        e.preventDefault();
                        onShowCompleted?.();
                        break;
                    case 'v':
                    case 'V':
                        e.preventDefault();
                        onShowActive?.();
                        break;
                    default:
                        break;
                }
            }
        };

        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onNew, onFocusSearch, onShowAll, onShowActive, onShowCompleted]);
}
