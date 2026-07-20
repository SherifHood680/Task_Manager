import { useState, useRef, useEffect, useCallback } from 'react';
import {
    X, Save, Copy, RotateCcw, RotateCw, ZoomIn, ZoomOut, Maximize,
    PenTool, Highlighter, Type, ArrowUpRight, Square, Crop,
    Undo2, Redo2, Trash2, Download, MousePointer
} from 'lucide-react';

const TOOLS = [
    { id: 'pen', name: 'Pen', icon: PenTool, shortcut: 'P' },
    { id: 'highlighter', name: 'Highlighter', icon: Highlighter, shortcut: 'H' },
    { id: 'arrow', name: 'Arrow', icon: ArrowUpRight, shortcut: 'A' },
    { id: 'rectangle', name: 'Rectangle', icon: Square, shortcut: 'R' },
    { id: 'text', name: 'Text', icon: Type, shortcut: 'T' },
];

const COLORS = [
    '#ef4444', '#f97316', '#eab308', '#22c55e',
    '#3b82f6', '#8b5cf6', '#ec4899', '#ffffff',
    '#000000', '#64748b'
];

export default function ImageAnnotationEditor({ imageData, imageName, onSave, onSaveAsCopy, onClose }) {
    // Canvas refs
    const containerRef = useRef(null);
    const imageCanvasRef = useRef(null);
    const overlayCanvasRef = useRef(null);

    // Tool state
    const [activeTool, setActiveTool] = useState('pen');
    const [brushColor, setBrushColor] = useState('#ef4444');
    const [brushSize, setBrushSize] = useState(3);
    const [highlighterOpacity, setHighlighterOpacity] = useState(0.35);
    const [textInput, setTextInput] = useState('');
    const [textPos, setTextPos] = useState(null);
    const [fontSize, setFontSize] = useState(18);

    // Canvas state
    const [isDrawing, setIsDrawing] = useState(false);
    const [drawStart, setDrawStart] = useState(null);
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [imgLoaded, setImgLoaded] = useState(false);
    const [imgNaturalSize, setImgNaturalSize] = useState({ w: 0, h: 0 });

    // History (undo/redo)
    const [history, setHistory] = useState([]);
    const [historyIdx, setHistoryIdx] = useState(-1);

    // Crop mode
    const [cropMode, setCropMode] = useState(false);
    const [cropRect, setCropRect] = useState(null);

    // Image element ref
    const imgRef = useRef(null);

    // Canvas dimensions — fit to viewport
    const [canvasDims, setCanvasDims] = useState({ w: 800, h: 600 });

    // ─── Load image onto image canvas ──────────────────────────
    useEffect(() => {
        if (!imageData) return;
        const img = new window.Image();
        img.onload = () => {
            imgRef.current = img;
            setImgNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });

            // Compute fit dimensions (max 85vw x 75vh)
            const maxW = Math.min(window.innerWidth * 0.7, 1200);
            const maxH = Math.min(window.innerHeight * 0.72, 800);
            const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight, 1);
            const w = Math.round(img.naturalWidth * scale);
            const h = Math.round(img.naturalHeight * scale);
            setCanvasDims({ w, h });
            setImgLoaded(true);
        };
        img.src = imageData;
    }, [imageData]);

    // Render image when dimensions are set
    useEffect(() => {
        if (!imgLoaded || !imgRef.current) return;
        renderImageCanvas();
        // Initialize blank overlay
        const overlay = overlayCanvasRef.current;
        if (overlay) {
            overlay.width = canvasDims.w;
            overlay.height = canvasDims.h;
            const ctx = overlay.getContext('2d');
            ctx.clearRect(0, 0, overlay.width, overlay.height);
            // Save initial blank state
            saveHistory();
        }
    }, [imgLoaded, canvasDims]);

    const renderImageCanvas = useCallback(() => {
        const canvas = imageCanvasRef.current;
        const img = imgRef.current;
        if (!canvas || !img) return;

        canvas.width = canvasDims.w;
        canvas.height = canvasDims.h;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        // Apply rotation around center
        if (rotation !== 0) {
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate((rotation * Math.PI) / 180);
            ctx.translate(-canvas.width / 2, -canvas.height / 2);
        }
        ctx.drawImage(img, 0, 0, canvasDims.w, canvasDims.h);
        ctx.restore();
    }, [canvasDims, rotation]);

    useEffect(() => {
        if (imgLoaded) renderImageCanvas();
    }, [rotation, imgLoaded, renderImageCanvas]);

    // ─── History management ───────────────────────────────────
    const saveHistory = useCallback(() => {
        const overlay = overlayCanvasRef.current;
        if (!overlay) return;
        const ctx = overlay.getContext('2d');
        const imgData = ctx.getImageData(0, 0, overlay.width, overlay.height);
        setHistory(prev => {
            const truncated = prev.slice(0, historyIdx + 1);
            const next = [...truncated, imgData];
            // Limit history to 50 steps
            if (next.length > 50) next.shift();
            setHistoryIdx(next.length - 1);
            return next;
        });
    }, [historyIdx]);

    const handleUndo = () => {
        if (historyIdx > 0) {
            const overlay = overlayCanvasRef.current;
            const ctx = overlay.getContext('2d');
            const newIdx = historyIdx - 1;
            ctx.putImageData(history[newIdx], 0, 0);
            setHistoryIdx(newIdx);
        }
    };

    const handleRedo = () => {
        if (historyIdx < history.length - 1) {
            const overlay = overlayCanvasRef.current;
            const ctx = overlay.getContext('2d');
            const newIdx = historyIdx + 1;
            ctx.putImageData(history[newIdx], 0, 0);
            setHistoryIdx(newIdx);
        }
    };

    const handleClearAnnotations = () => {
        const overlay = overlayCanvasRef.current;
        if (!overlay) return;
        const ctx = overlay.getContext('2d');
        ctx.clearRect(0, 0, overlay.width, overlay.height);
        saveHistory();
    };

    // ─── Mouse / Touch position helper ────────────────────────
    const getPos = (e) => {
        const rect = overlayCanvasRef.current.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
            x: (clientX - rect.left) / zoom,
            y: (clientY - rect.top) / zoom
        };
    };

    // ─── Drawing handlers ─────────────────────────────────────
    const handlePointerDown = (e) => {
        if (cropMode) {
            const pos = getPos(e);
            setCropRect({ x1: pos.x, y1: pos.y, x2: pos.x, y2: pos.y });
            setIsDrawing(true);
            return;
        }

        if (activeTool === 'text') {
            const pos = getPos(e);
            setTextPos(pos);
            setTextInput('');
            return;
        }

        const pos = getPos(e);
        setDrawStart(pos);
        setIsDrawing(true);

        if (activeTool === 'pen' || activeTool === 'highlighter') {
            const ctx = overlayCanvasRef.current.getContext('2d');
            ctx.beginPath();
            ctx.moveTo(pos.x, pos.y);

            if (activeTool === 'highlighter') {
                ctx.globalAlpha = highlighterOpacity;
                ctx.lineWidth = brushSize * 6;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.strokeStyle = brushColor;
            } else {
                ctx.globalAlpha = 1;
                ctx.lineWidth = brushSize;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.strokeStyle = brushColor;
            }
        }
    };

    const handlePointerMove = (e) => {
        if (!isDrawing) return;

        if (cropMode) {
            const pos = getPos(e);
            setCropRect(prev => prev ? { ...prev, x2: pos.x, y2: pos.y } : null);
            return;
        }

        const pos = getPos(e);

        if (activeTool === 'pen' || activeTool === 'highlighter') {
            const ctx = overlayCanvasRef.current.getContext('2d');
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
        } else if (activeTool === 'arrow' || activeTool === 'rectangle') {
            // Preview: redraw overlay from last history state + preview shape
            const overlay = overlayCanvasRef.current;
            const ctx = overlay.getContext('2d');
            // Restore the last saved state
            if (history[historyIdx]) {
                ctx.putImageData(history[historyIdx], 0, 0);
            }
            drawShape(ctx, drawStart, pos);
        }
    };

    const handlePointerUp = () => {
        if (!isDrawing) return;
        setIsDrawing(false);

        if (cropMode && cropRect) {
            // Don't save history for crop preview
            return;
        }

        if (activeTool === 'pen' || activeTool === 'highlighter') {
            const ctx = overlayCanvasRef.current.getContext('2d');
            ctx.globalAlpha = 1;
        }

        saveHistory();
    };

    // ─── Shape drawing (arrow, rectangle) ─────────────────────
    const drawShape = (ctx, start, end) => {
        if (!start || !end) return;

        ctx.save();
        ctx.strokeStyle = brushColor;
        ctx.lineWidth = brushSize;
        ctx.globalAlpha = 1;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (activeTool === 'rectangle') {
            const x = Math.min(start.x, end.x);
            const y = Math.min(start.y, end.y);
            const w = Math.abs(end.x - start.x);
            const h = Math.abs(end.y - start.y);
            ctx.strokeRect(x, y, w, h);
        } else if (activeTool === 'arrow') {
            // Line
            ctx.beginPath();
            ctx.moveTo(start.x, start.y);
            ctx.lineTo(end.x, end.y);
            ctx.stroke();

            // Arrowhead
            const angle = Math.atan2(end.y - start.y, end.x - start.x);
            const headLen = Math.max(12, brushSize * 5);
            ctx.beginPath();
            ctx.moveTo(end.x, end.y);
            ctx.lineTo(
                end.x - headLen * Math.cos(angle - Math.PI / 6),
                end.y - headLen * Math.sin(angle - Math.PI / 6)
            );
            ctx.moveTo(end.x, end.y);
            ctx.lineTo(
                end.x - headLen * Math.cos(angle + Math.PI / 6),
                end.y - headLen * Math.sin(angle + Math.PI / 6)
            );
            ctx.stroke();
        }
        ctx.restore();
    };

    // ─── Text placement ───────────────────────────────────────
    const handleTextConfirm = () => {
        if (!textInput.trim() || !textPos) return;
        const ctx = overlayCanvasRef.current.getContext('2d');
        ctx.save();
        ctx.font = `bold ${fontSize}px 'Inter', 'Outfit', sans-serif`;
        ctx.fillStyle = brushColor;
        ctx.globalAlpha = 1;

        // Draw text background for readability
        const metrics = ctx.measureText(textInput);
        const textH = fontSize;
        const padding = 4;
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(
            textPos.x - padding,
            textPos.y - textH - padding,
            metrics.width + padding * 2,
            textH + padding * 2
        );

        // Draw text
        ctx.fillStyle = brushColor;
        ctx.fillText(textInput, textPos.x, textPos.y);
        ctx.restore();
        saveHistory();
        setTextPos(null);
        setTextInput('');
    };

    // ─── Zoom ─────────────────────────────────────────────────
    const handleZoomFit = () => setZoom(1);
    const handleZoomIn = () => setZoom(z => Math.min(z + 0.25, 3));
    const handleZoomOut = () => setZoom(z => Math.max(z - 0.25, 0.25));
    const handleZoom100 = () => {
        // Calculate true 1:1 zoom relative to the fitted canvas
        if (imgRef.current) {
            const ratio = imgRef.current.naturalWidth / canvasDims.w;
            setZoom(ratio);
        }
    };

    // ─── Rotate ───────────────────────────────────────────────
    const handleRotateLeft = () => setRotation(r => (r - 90 + 360) % 360);
    const handleRotateRight = () => setRotation(r => (r + 90) % 360);

    // ─── Crop ─────────────────────────────────────────────────
    const handleCropToggle = () => {
        setCropMode(!cropMode);
        setCropRect(null);
    };

    const applyCrop = () => {
        if (!cropRect) return;
        const x = Math.min(cropRect.x1, cropRect.x2);
        const y = Math.min(cropRect.y1, cropRect.y2);
        const w = Math.abs(cropRect.x2 - cropRect.x1);
        const h = Math.abs(cropRect.y2 - cropRect.y1);
        if (w < 10 || h < 10) return;

        // Composite both canvases then crop
        const composite = document.createElement('canvas');
        composite.width = canvasDims.w;
        composite.height = canvasDims.h;
        const compCtx = composite.getContext('2d');
        compCtx.drawImage(imageCanvasRef.current, 0, 0);
        compCtx.drawImage(overlayCanvasRef.current, 0, 0);

        // Extract cropped region
        const cropped = document.createElement('canvas');
        cropped.width = w;
        cropped.height = h;
        const cropCtx = cropped.getContext('2d');
        cropCtx.drawImage(composite, x, y, w, h, 0, 0, w, h);

        // Reload as new image
        const newDataUrl = cropped.toDataURL('image/png');
        const img = new window.Image();
        img.onload = () => {
            imgRef.current = img;
            setCanvasDims({ w: Math.round(w), h: Math.round(h) });
            setRotation(0);
            setCropMode(false);
            setCropRect(null);

            // Clear overlay for the new size
            setTimeout(() => {
                const overlay = overlayCanvasRef.current;
                if (overlay) {
                    overlay.width = w;
                    overlay.height = h;
                    const ctx = overlay.getContext('2d');
                    ctx.clearRect(0, 0, w, h);
                }
                renderImageCanvas();
                // Reset history for cropped image
                setHistory([]);
                setHistoryIdx(-1);
                saveHistory();
            }, 50);
        };
        img.src = newDataUrl;
    };

    // ─── Save composited image ────────────────────────────────
    const compositeAndSave = (asCopy = false) => {
        const canvas = document.createElement('canvas');
        // Use natural resolution for save quality
        const img = imgRef.current;
        const scaleX = img.naturalWidth / canvasDims.w;
        const scaleY = img.naturalHeight / canvasDims.h;
        canvas.width = canvasDims.w;
        canvas.height = canvasDims.h;
        const ctx = canvas.getContext('2d');

        // Draw image layer
        ctx.drawImage(imageCanvasRef.current, 0, 0);
        // Draw annotation overlay
        ctx.drawImage(overlayCanvasRef.current, 0, 0);

        const dataUrl = canvas.toDataURL('image/png');
        if (asCopy) {
            onSaveAsCopy?.(dataUrl);
        } else {
            onSave?.(dataUrl);
        }
    };

    // ─── Keyboard shortcuts ───────────────────────────────────
    useEffect(() => {
        const handler = (e) => {
            if (textPos) return; // Don't capture keys while typing text

            if (e.ctrlKey && e.key === 'z') { e.preventDefault(); handleUndo(); }
            if (e.ctrlKey && e.key === 'y') { e.preventDefault(); handleRedo(); }
            if (e.key === 'Escape') { if (cropMode) { setCropMode(false); setCropRect(null); } else { onClose(); } }

            // Tool shortcuts
            if (!e.ctrlKey && !e.altKey) {
                const toolKeys = { p: 'pen', h: 'highlighter', a: 'arrow', r: 'rectangle', t: 'text' };
                if (toolKeys[e.key.toLowerCase()]) {
                    setActiveTool(toolKeys[e.key.toLowerCase()]);
                    setCropMode(false);
                }
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [textPos, cropMode, historyIdx, history]);

    // ─── Crop overlay rendering ───────────────────────────────
    const renderCropOverlay = () => {
        if (!cropMode || !cropRect) return null;
        const x = Math.min(cropRect.x1, cropRect.x2) * zoom;
        const y = Math.min(cropRect.y1, cropRect.y2) * zoom;
        const w = Math.abs(cropRect.x2 - cropRect.x1) * zoom;
        const h = Math.abs(cropRect.y2 - cropRect.y1) * zoom;

        return (
            <>
                {/* Dimmed overlay outside crop */}
                <div style={{
                    position: 'absolute', inset: 0,
                    background: 'rgba(0,0,0,0.5)',
                    clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${x}px ${y}px, ${x}px ${y + h}px, ${x + w}px ${y + h}px, ${x + w}px ${y}px, ${x}px ${y}px)`,
                    pointerEvents: 'none', zIndex: 5
                }} />
                {/* Crop border */}
                <div style={{
                    position: 'absolute', left: x, top: y, width: w, height: h,
                    border: '2px dashed #fff',
                    boxShadow: '0 0 0 1px rgba(0,0,0,0.3)',
                    pointerEvents: 'none', zIndex: 6
                }} />
            </>
        );
    };

    if (!imageData) return null;

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex', flexDirection: 'column',
            animation: 'imgEditorFadeIn 0.2s ease-out'
        }}>
            <style>{`
                @keyframes imgEditorFadeIn {
                    from { opacity: 0; transform: scale(0.97); }
                    to { opacity: 1; transform: scale(1); }
                }
                .ie-tool-btn {
                    display: flex; align-items: center; gap: 6px;
                    padding: 8px 12px; border-radius: 8px;
                    border: 1px solid transparent; background: transparent;
                    color: #94a3b8; cursor: pointer; font-size: 12px;
                    font-weight: 600; transition: all 0.15s; width: 100%;
                    text-align: left; font-family: inherit;
                }
                .ie-tool-btn:hover { background: rgba(255,255,255,0.06); color: #e2e8f0; }
                .ie-tool-btn.active { background: rgba(99,102,241,0.15); color: #818cf8; border-color: rgba(99,102,241,0.3); }
                .ie-top-btn {
                    display: flex; align-items: center; gap: 5px;
                    padding: 6px 10px; border-radius: 6px;
                    border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.04);
                    color: #94a3b8; cursor: pointer; font-size: 11px;
                    font-weight: 600; transition: all 0.15s; font-family: inherit;
                }
                .ie-top-btn:hover { background: rgba(255,255,255,0.08); color: #e2e8f0; }
                .ie-top-btn.primary { background: rgba(99,102,241,0.2); color: #818cf8; border-color: rgba(99,102,241,0.3); }
                .ie-top-btn.primary:hover { background: rgba(99,102,241,0.35); }
                .ie-top-btn.danger { color: #f87171; }
                .ie-top-btn.danger:hover { background: rgba(248,113,113,0.12); }
                .ie-top-btn:disabled { opacity: 0.35; cursor: default; }
                .ie-divider { height: 1px; background: rgba(255,255,255,0.08); margin: 8px 0; }
                .ie-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #64748b; margin-bottom: 6px; }
                .ie-color-btn {
                    width: 22px; height: 22px; border-radius: 50%;
                    border: 2px solid transparent; cursor: pointer;
                    transition: transform 0.15s, border-color 0.15s;
                    padding: 0;
                }
                .ie-color-btn:hover { transform: scale(1.15); }
                .ie-color-btn.active { border-color: #fff; transform: scale(1.15); box-shadow: 0 0 8px rgba(255,255,255,0.3); }
                .ie-slider { width: 100%; accent-color: #818cf8; cursor: pointer; }
                .ie-text-input-overlay {
                    position: absolute; z-index: 10;
                    display: flex; gap: 4px; align-items: center;
                }
                .ie-text-input-overlay input {
                    background: rgba(0,0,0,0.7); border: 1px solid #818cf8;
                    border-radius: 6px; padding: 6px 10px; color: #fff;
                    font-size: 14px; font-family: inherit; outline: none;
                    min-width: 180px;
                }
                .ie-text-confirm-btn {
                    background: #818cf8; color: #fff; border: none; border-radius: 6px;
                    padding: 6px 10px; cursor: pointer; font-weight: 700; font-size: 12px;
                    font-family: inherit;
                }
            `}</style>

            {/* ─── Top Bar ─────────────────────────────────── */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)',
                flexShrink: 0
            }}>
                {/* Left: Image name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                        width: '32px', height: '32px', borderRadius: '8px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <PenTool size={16} color="#fff" />
                    </div>
                    <div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#e2e8f0' }}>
                            {imageName || 'Image Editor'}
                        </div>
                        <div style={{ fontSize: '10px', color: '#64748b' }}>
                            {canvasDims.w} × {canvasDims.h} px • {Math.round(zoom * 100)}% zoom
                            {rotation !== 0 && ` • ${rotation}° rotated`}
                        </div>
                    </div>
                </div>

                {/* Center: View controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <button className="ie-top-btn" onClick={handleZoomOut} title="Zoom out"><ZoomOut size={14} /></button>
                    <button className="ie-top-btn" onClick={handleZoomFit} title="Fit to view">Fit</button>
                    <button className="ie-top-btn" onClick={handleZoom100} title="100% zoom">100%</button>
                    <button className="ie-top-btn" onClick={handleZoomIn} title="Zoom in"><ZoomIn size={14} /></button>
                    <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.1)', margin: '0 6px' }} />
                    <button className="ie-top-btn" onClick={handleRotateLeft} title="Rotate left 90°"><RotateCcw size={14} /></button>
                    <button className="ie-top-btn" onClick={handleRotateRight} title="Rotate right 90°"><RotateCw size={14} /></button>
                    <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.1)', margin: '0 6px' }} />
                    <button
                        className={`ie-top-btn ${cropMode ? 'primary' : ''}`}
                        onClick={handleCropToggle}
                        title="Crop image"
                    >
                        <Crop size={14} /> Crop
                    </button>
                    {cropMode && cropRect && (
                        <button className="ie-top-btn primary" onClick={applyCrop}>Apply Crop</button>
                    )}
                </div>

                {/* Right: Save / Close */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button className="ie-top-btn" onClick={handleClearAnnotations} title="Clear all annotations">
                        <Trash2 size={13} /> Clear
                    </button>
                    <button className="ie-top-btn" onClick={() => compositeAndSave(true)} title="Save as a new copy">
                        <Copy size={13} /> Save Copy
                    </button>
                    <button className="ie-top-btn primary" onClick={() => compositeAndSave(false)} title="Save over original">
                        <Save size={13} /> Save
                    </button>
                    <button className="ie-top-btn danger" onClick={onClose} title="Discard changes">
                        <X size={15} />
                    </button>
                </div>
            </div>

            {/* ─── Main Area ──────────────────────────────── */}
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

                {/* ─── Left Toolbar ────────────────────────── */}
                <div style={{
                    width: '180px', borderRight: '1px solid rgba(255,255,255,0.08)',
                    padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '4px',
                    overflowY: 'auto', flexShrink: 0
                }}>
                    <div className="ie-label">Tools</div>
                    {TOOLS.map(tool => {
                        const Icon = tool.icon;
                        return (
                            <button
                                key={tool.id}
                                className={`ie-tool-btn ${activeTool === tool.id && !cropMode ? 'active' : ''}`}
                                onClick={() => { setActiveTool(tool.id); setCropMode(false); }}
                            >
                                <Icon size={15} />
                                <span>{tool.name}</span>
                                <span style={{ marginLeft: 'auto', fontSize: '10px', opacity: 0.5 }}>{tool.shortcut}</span>
                            </button>
                        );
                    })}

                    <div className="ie-divider" />
                    <div className="ie-label">Color</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px', padding: '2px 0' }}>
                        {COLORS.map(color => (
                            <button
                                key={color}
                                className={`ie-color-btn ${brushColor === color ? 'active' : ''}`}
                                style={{ background: color, border: color === '#ffffff' ? '2px solid #555' : undefined }}
                                onClick={() => setBrushColor(color)}
                            />
                        ))}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                        <span style={{ fontSize: '10px', color: '#64748b' }}>Custom</span>
                        <input
                            type="color" value={brushColor}
                            onChange={e => setBrushColor(e.target.value)}
                            style={{ width: '28px', height: '22px', border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
                        />
                    </div>

                    <div className="ie-divider" />
                    <div className="ie-label">Brush Size</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input type="range" className="ie-slider" min="1" max="20" value={brushSize}
                            onChange={e => setBrushSize(parseInt(e.target.value))} />
                        <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600, minWidth: '20px' }}>{brushSize}</span>
                    </div>

                    {activeTool === 'highlighter' && (
                        <>
                            <div className="ie-divider" />
                            <div className="ie-label">Opacity</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <input type="range" className="ie-slider" min="10" max="80" value={Math.round(highlighterOpacity * 100)}
                                    onChange={e => setHighlighterOpacity(parseInt(e.target.value) / 100)} />
                                <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600, minWidth: '28px' }}>
                                    {Math.round(highlighterOpacity * 100)}%
                                </span>
                            </div>
                        </>
                    )}

                    {activeTool === 'text' && (
                        <>
                            <div className="ie-divider" />
                            <div className="ie-label">Font Size</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <input type="range" className="ie-slider" min="10" max="48" value={fontSize}
                                    onChange={e => setFontSize(parseInt(e.target.value))} />
                                <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600, minWidth: '28px' }}>{fontSize}px</span>
                            </div>
                        </>
                    )}

                    <div className="ie-divider" />
                    <div className="ie-label">History</div>
                    <div style={{ display: 'flex', gap: '4px' }}>
                        <button className="ie-tool-btn" onClick={handleUndo} disabled={historyIdx <= 0}
                            style={{ opacity: historyIdx <= 0 ? 0.3 : 1, justifyContent: 'center' }}>
                            <Undo2 size={14} /> Undo
                        </button>
                        <button className="ie-tool-btn" onClick={handleRedo} disabled={historyIdx >= history.length - 1}
                            style={{ opacity: historyIdx >= history.length - 1 ? 0.3 : 1, justifyContent: 'center' }}>
                            <Redo2 size={14} /> Redo
                        </button>
                    </div>

                    {/* Keyboard shortcuts hint */}
                    <div style={{ marginTop: 'auto', padding: '10px 4px', fontSize: '9.5px', color: '#475569', lineHeight: 1.6 }}>
                        <strong style={{ color: '#64748b' }}>Shortcuts:</strong><br />
                        Ctrl+Z Undo · Ctrl+Y Redo<br />
                        P Pen · H Highlight · A Arrow<br />
                        R Rect · T Text · Esc Close
                    </div>
                </div>

                {/* ─── Canvas Area ─────────────────────────── */}
                <div ref={containerRef} style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    overflow: 'auto', padding: '24px',
                    background: 'repeating-conic-gradient(#1a1a2e 0% 25%, #16162a 0% 50%) 0 0 / 20px 20px'
                }}>
                    {imgLoaded ? (
                        <div style={{
                            position: 'relative',
                            transform: `scale(${zoom})`,
                            transformOrigin: 'center center',
                            transition: 'transform 0.15s ease-out',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                            borderRadius: '4px',
                            overflow: 'hidden'
                        }}>
                            {/* Image layer */}
                            <canvas
                                ref={imageCanvasRef}
                                width={canvasDims.w}
                                height={canvasDims.h}
                                style={{ display: 'block' }}
                            />
                            {/* Annotation overlay */}
                            <canvas
                                ref={overlayCanvasRef}
                                width={canvasDims.w}
                                height={canvasDims.h}
                                onMouseDown={handlePointerDown}
                                onMouseMove={handlePointerMove}
                                onMouseUp={handlePointerUp}
                                onMouseLeave={handlePointerUp}
                                onTouchStart={handlePointerDown}
                                onTouchMove={handlePointerMove}
                                onTouchEnd={handlePointerUp}
                                style={{
                                    position: 'absolute', top: 0, left: 0,
                                    cursor: cropMode ? 'crosshair'
                                        : activeTool === 'text' ? 'text'
                                        : activeTool === 'arrow' || activeTool === 'rectangle' ? 'crosshair'
                                        : 'crosshair',
                                    touchAction: 'none'
                                }}
                            />

                            {/* Crop overlay */}
                            {renderCropOverlay()}

                            {/* Text input overlay */}
                            {textPos && activeTool === 'text' && (
                                <div className="ie-text-input-overlay"
                                    style={{ left: textPos.x * zoom, top: (textPos.y - 30) * zoom }}>
                                    <input
                                        autoFocus
                                        value={textInput}
                                        onChange={e => setTextInput(e.target.value)}
                                        onKeyDown={e => {
                                            if (e.key === 'Enter') handleTextConfirm();
                                            if (e.key === 'Escape') { setTextPos(null); setTextInput(''); }
                                        }}
                                        placeholder="Type annotation..."
                                        style={{ color: brushColor }}
                                    />
                                    <button className="ie-text-confirm-btn" onClick={handleTextConfirm}>✓</button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div style={{ color: '#64748b', fontSize: '14px' }}>Loading image...</div>
                    )}
                </div>
            </div>
        </div>
    );
}
