import { Download, X, FileJson, FileText, CheckCircle } from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../constants';

function tasksToCSV(tasks) {
    const headers = ['Title', 'Description', 'Category', 'Priority', 'Status', 'Due Date', 'Created At'];
    const rows = tasks.map((t) => [
        `"${t.title.replace(/"/g, '""')}"`,
        `"${(t.description || '').replace(/"/g, '""')}"`,
        CATEGORIES.find((c) => c.value === t.category)?.label || t.category,
        PRIORITIES.find((p) => p.value === t.priority)?.label || t.priority,
        t.status,
        t.dueDate || '',
        new Date(t.createdAt).toLocaleString(),
    ]);
    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

export default function ExportModal({ tasks, onClose }) {
    const dateStr = new Date().toISOString().split('T')[0];

    const exportJSON = () => {
        downloadFile(JSON.stringify(tasks, null, 2), `taskmaster-${dateStr}.json`, 'application/json');
        onClose();
    };

    const exportCSV = () => {
        downloadFile(tasksToCSV(tasks), `taskmaster-${dateStr}.csv`, 'text/csv');
        onClose();
    };

    return (
        <div
            className="modal-overlay"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="export-title"
        >
            <div className="modal" style={{ maxWidth: '420px' }}>
                <div className="modal-header">
                    <div>
                        <h2 id="export-title" className="font-display" style={{ fontSize: '18px', fontWeight: 700 }}>
                            Export Tasks
                        </h2>
                        <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                            {tasks.length} task{tasks.length !== 1 ? 's' : ''} ready to export
                        </p>
                    </div>
                    <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close export dialog">
                        <X size={18} />
                    </button>
                </div>

                <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {/* JSON option */}
                    <button
                        id="export-json-btn"
                        onClick={exportJSON}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '14px',
                            padding: '16px', borderRadius: 'var(--radius)',
                            background: 'var(--color-surface-2)', border: '1px solid var(--color-border)',
                            cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
                            width: '100%',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-accent)'}
                        onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--color-border)'}
                    >
                        <div style={{
                            width: '44px', height: '44px', borderRadius: '10px', flexShrink: 0,
                            background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <FileJson size={22} color="#818cf8" />
                        </div>
                        <div>
                            <p style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-text)' }}>Export as JSON</p>
                            <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                                Full data — reimportable, developer-friendly
                            </p>
                        </div>
                        <Download size={16} color="var(--color-text-muted)" style={{ marginLeft: 'auto' }} />
                    </button>

                    {/* CSV option */}
                    <button
                        id="export-csv-btn"
                        onClick={exportCSV}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '14px',
                            padding: '16px', borderRadius: 'var(--radius)',
                            background: 'var(--color-surface-2)', border: '1px solid var(--color-border)',
                            cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
                            width: '100%',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.borderColor = '#22c55e'}
                        onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--color-border)'}
                    >
                        <div style={{
                            width: '44px', height: '44px', borderRadius: '10px', flexShrink: 0,
                            background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <FileText size={22} color="#22c55e" />
                        </div>
                        <div>
                            <p style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-text)' }}>Export as CSV</p>
                            <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                                Open in Excel, Google Sheets, or Numbers
                            </p>
                        </div>
                        <Download size={16} color="var(--color-text-muted)" style={{ marginLeft: 'auto' }} />
                    </button>

                    <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', textAlign: 'center', marginTop: '4px' }}>
                        Your data stays in your browser — nothing is sent to any server.
                    </p>
                </div>
            </div>
        </div>
    );
}
