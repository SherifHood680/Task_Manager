/**
 * NotificationSettings — A full settings panel for browser notifications.
 * Allows the user to:
 *   - Enable / disable notifications entirely
 *   - Configure which events trigger a notification (due today, overdue, tomorrow, completed)
 *   - Set advance notice preference (same day / 1 day / 2 days before)
 *   - Clear the "already notified" cache so notifications fire again
 *   - Understand their browser permission state clearly
 */
import { Bell, BellOff, X, CheckCircle, AlertTriangle, Clock, RefreshCw, Info, Settings2 } from 'lucide-react';

const NOTIFIED_KEY = 'task-master-notified';

function clearNotifiedCache() {
    try { localStorage.removeItem(NOTIFIED_KEY); } catch { /* noop */ }
}

export default function NotificationSettings({
    permission,          // 'granted' | 'denied' | 'default'
    settings,            // { enabled, dueTodayAlert, overdueAlert, tomorrowAlert, advanceDays }
    onSettingsChange,    // (patch) => void
    onRequestPermission, // async () => void
    onClose,
}) {
    const { enabled, dueTodayAlert, overdueAlert, tomorrowAlert, advanceDays } = settings;
    const denied = permission === 'denied';
    const granted = permission === 'granted';
    const isOn = granted && enabled;

    const patch = (key, val) => onSettingsChange({ ...settings, [key]: val });

    return (
        <div
            className="modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="notif-settings-title"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="modal" style={{ maxWidth: '480px' }}>
                {/* Header */}
                <div className="modal-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{
                            width: '42px', height: '42px', borderRadius: '12px',
                            background: isOn ? 'rgba(99,102,241,0.12)' : 'var(--color-surface-2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: isOn ? 'var(--color-accent)' : 'var(--color-text-muted)',
                        }}>
                            {isOn ? <Bell size={20} /> : <BellOff size={20} />}
                        </div>
                        <div>
                            <h2 id="notif-settings-title" className="font-display"
                                style={{ fontSize: '20px', fontWeight: 800, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>
                                Notification Settings
                            </h2>
                            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', fontWeight: 500 }}>
                                Control when and how TaskMaster alerts you
                            </p>
                        </div>
                    </div>
                    <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close notification settings" id="close-notif-settings-btn">
                        <X size={20} />
                    </button>
                </div>

                <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    {/* ── Browser permission status ── */}
                    <div style={{
                        padding: '14px 16px',
                        borderRadius: '12px',
                        background: denied
                            ? 'rgba(239,68,68,0.07)'
                            : granted
                                ? 'rgba(34,197,94,0.07)'
                                : 'var(--color-surface-2)',
                        border: `1px solid ${denied
                            ? 'rgba(239,68,68,0.2)'
                            : granted
                                ? 'rgba(34,197,94,0.2)'
                                : 'var(--color-border)'}`,
                        display: 'flex', alignItems: 'flex-start', gap: '12px',
                    }}>
                        <div style={{ marginTop: '1px', flexShrink: 0 }}>
                            {denied
                                ? <AlertTriangle size={16} color="var(--color-high)" />
                                : granted
                                    ? <CheckCircle size={16} color="var(--color-low)" />
                                    : <Info size={16} color="var(--color-text-muted)" />}
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text)', marginBottom: '2px' }}>
                                {denied ? 'Notifications are blocked by the browser'
                                    : granted ? 'Browser permission granted'
                                        : 'Browser permission not yet granted'}
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                                {denied
                                    ? 'Go to your browser settings → Site permissions → Notifications → Allow this site.'
                                    : granted
                                        ? 'TaskMaster can send you browser push notifications.'
                                        : 'Click "Enable notifications" below to allow browser alerts.'}
                            </div>
                            {!granted && !denied && (
                                <button
                                    id="grant-notif-permission-btn"
                                    className="btn btn-primary"
                                    onClick={onRequestPermission}
                                    style={{ marginTop: '10px', padding: '8px 18px', fontSize: '13px' }}
                                >
                                    Enable notifications
                                </button>
                            )}
                        </div>
                    </div>

                    {/* ── Master toggle ── */}
                    <SettingRow
                        icon={<Bell size={16} />}
                        label="Notifications"
                        sublabel="Turn all TaskMaster notifications on or off"
                        disabled={!granted}
                    >
                        <Toggle id="notif-master-toggle" checked={isOn} disabled={!granted}
                            onChange={(v) => patch('enabled', v)} />
                    </SettingRow>

                    {/* ── Divider ── */}
                    <div style={{ height: '1px', background: 'var(--color-border)' }} />

                    <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        Alert me when…
                    </p>

                    {/* Alert types */}
                    <SettingRow icon={<Clock size={16} color="var(--color-accent)" />} label="Task is due today"
                        sublabel="Fire an alert on the day a task is due" disabled={!isOn}>
                        <Toggle id="notif-due-today" checked={dueTodayAlert} disabled={!isOn}
                            onChange={(v) => patch('dueTodayAlert', v)} />
                    </SettingRow>

                    <SettingRow icon={<Clock size={16} color="var(--color-medium)" />} label="Task is due tomorrow"
                        sublabel="Get a heads-up one day before the deadline" disabled={!isOn}>
                        <Toggle id="notif-tomorrow" checked={tomorrowAlert} disabled={!isOn}
                            onChange={(v) => patch('tomorrowAlert', v)} />
                    </SettingRow>

                    <SettingRow icon={<AlertTriangle size={16} color="var(--color-high)" />} label="Task is overdue"
                        sublabel="Notify when a task has passed its due date" disabled={!isOn}>
                        <Toggle id="notif-overdue" checked={overdueAlert} disabled={!isOn}
                            onChange={(v) => patch('overdueAlert', v)} />
                    </SettingRow>

                    {/* ── Advance notice ── */}
                    <div style={{ height: '1px', background: 'var(--color-border)' }} />

                    <SettingRow icon={<Settings2 size={16} />} label="Advance notice"
                        sublabel="How many days before the due date to also send an early reminder" disabled={!isOn}>
                        <select
                            id="notif-advance-days"
                            className="form-select"
                            disabled={!isOn}
                            value={advanceDays}
                            onChange={(e) => patch('advanceDays', Number(e.target.value))}
                            style={{ width: 'auto', padding: '6px 10px', fontSize: '13px', opacity: isOn ? 1 : 0.4 }}
                        >
                            <option value={0}>No early reminder</option>
                            <option value={1}>1 day before</option>
                            <option value={2}>2 days before</option>
                            <option value={3}>3 days before</option>
                            <option value={7}>1 week before</option>
                        </select>
                    </SettingRow>

                    {/* ── Reset cache ── */}
                    <div style={{ height: '1px', background: 'var(--color-border)' }} />

                    <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px',
                    }}>
                        <div>
                            <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text)' }}>
                                Reset notification history
                            </p>
                            <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                                Re-trigger alerts for tasks that were already notified this session
                            </p>
                        </div>
                        <button
                            id="reset-notif-cache-btn"
                            className="btn btn-ghost"
                            style={{ whiteSpace: 'nowrap', fontSize: '12px', flexShrink: 0 }}
                            onClick={() => { clearNotifiedCache(); }}
                        >
                            <RefreshCw size={13} />
                            Reset
                        </button>
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="btn btn-primary" onClick={onClose} style={{ padding: '10px 28px' }} id="notif-done-btn">
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ─── Sub-components ─── */
function SettingRow({ icon, label, sublabel, disabled, children }) {
    return (
        <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px',
            opacity: disabled ? 0.45 : 1,
            transition: 'opacity 0.2s',
        }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1, minWidth: 0 }}>
                <div style={{
                    width: '32px', height: '32px', borderRadius: '8px',
                    background: 'var(--color-surface-2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, color: 'var(--color-text-muted)',
                }}>
                    {icon}
                </div>
                <div>
                    <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text)' }}>{label}</p>
                    <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>{sublabel}</p>
                </div>
            </div>
            {children}
        </div>
    );
}

function Toggle({ id, checked, onChange, disabled }) {
    return (
        <button
            id={id}
            role="switch"
            aria-checked={checked}
            onClick={() => !disabled && onChange(!checked)}
            disabled={disabled}
            style={{
                width: '44px', height: '24px', borderRadius: '999px',
                background: checked ? 'var(--color-accent)' : 'var(--color-border-hover)',
                border: 'none', cursor: disabled ? 'default' : 'pointer',
                position: 'relative', flexShrink: 0,
                transition: 'background 0.2s ease',
                boxShadow: checked ? '0 0 0 3px var(--color-accent-glow)' : 'none',
            }}
        >
            <span style={{
                position: 'absolute', top: '3px',
                left: checked ? '23px' : '3px',
                width: '18px', height: '18px', borderRadius: '50%',
                background: '#fff',
                transition: 'left 0.2s ease',
                boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
            }} />
        </button>
    );
}
