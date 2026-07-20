import { useState, useRef, useEffect } from 'react';
import { Plus, Trash2, Edit3, Image, FileText, Download, Paperclip, Check, Play, Settings, BookOpen, PenTool, Sparkles, Printer, RotateCcw, RotateCw, Grid, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { generateId } from '../utils/taskHelpers';
import ImageAnnotationEditor from './ImageAnnotationEditor';

const EMOJIS = ['📓', '📝', '🏗️', '💡', '💬', '🚀', '📌', '🎨', '📅', '🧠', '⚙️', '🔥', '💻', '🔮', '🎉', '🌟'];

const COVERS = [
    { name: 'None', style: 'transparent' },
    { name: 'Charcoal', style: '#252525' },
    { name: 'Warm Sand', style: '#f4f4f0' },
    { name: 'Aurora Sunset', style: 'linear-gradient(135deg, #fb7185 0%, #a855f7 100%)' },
    { name: 'Cyber Neon', style: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)' },
    { name: 'Emerald', style: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
    { name: 'Citrus', style: 'linear-gradient(135deg, #f97316 0%, #eab308 100%)' }
];

const TEMPLATES = [
    {
        id: 'meeting',
        name: '📝 Meeting Minutes',
        content: `# Meeting Minutes: [Topic]
**Date:** ${new Date().toLocaleDateString()}
**Attendees:** [Name 1], [Name 2]

## 🎯 Objectives
- Discuss project timelines and updates
- Address roadblocks and resolve open issues

## 💬 Discussion Notes
1. **Milestones:** We completed phase 1 successfully.
2. **Design Feedback:** The glassmorphic theme looks clean.

## 🚀 Action Items
- [ ] Implement the drawing board logic (@Dev)
- [ ] Connect files to LocalStorage database (@Dev)
- [ ] Deliver visual asset sheets (@Design)
`
    },
    {
        id: 'project',
        name: '🏗️ Project Spec Sheet',
        content: `# Project Specification: [Project Name]
**Owner:** [Your Name]
**Status:** Planning / Draft

## 📋 Overview
A brief description of what this project aims to solve and the target value.

## ⚙️ Core Requirements
- **Feature A:** Responsive layout for mobile and desktop viewports.
- **Feature B:** Profile-scoped localStorage database syncing.

## 🎨 Design Tokens & Vibe
- Main Accent color: Indigo / Neon pink
- Styling: Translucent blur overlays and glowing borders

## 📅 Timeline
- [ ] Milestone 1: Core functionality MVP
- [ ] Milestone 2: Theming and UX transitions
`
    },
    {
        id: 'brainstorm',
        name: '💡 Brainstorming Canvas',
        content: `# Brainstorming Session: [Topic]

## ⚡ Main Concepts & Ideas
- Idea 1: Add a drawing sketchpad directly inside note workspace.
- Idea 2: Add inline quick comments.

## 🎨 Sketches & Visual Notes
*(Use the canvas panel to draw sketches, click "Embed Sketch", then drag them here!)*

## 📌 Next Steps
- Narrow down choices to top 2 ideas
- Create tickets inside Teamwork
`
    }
];

const SLASH_COMMANDS = [
    { cmd: '/h1', name: 'Heading 1', text: '# ', desc: 'Large section heading' },
    { cmd: '/h2', name: 'Heading 2', text: '## ', desc: 'Medium section heading' },
    { cmd: '/h3', name: 'Heading 3', text: '### ', desc: 'Small section heading' },
    { cmd: '/todo', name: 'To-do list', text: '- [ ] ', desc: 'Checkbox item' },
    { cmd: '/bullet', name: 'Bulleted list', text: '- ', desc: 'Simple bullet point' },
    { cmd: '/num', name: 'Numbered list', text: '1. ', desc: 'Ordered list item' },
    { cmd: '/callout', name: 'Callout box', text: '> 💡 **Note:** ', desc: 'Highlighted alert box' },
    { cmd: '/code', name: 'Code block', text: '```javascript\n\n```', desc: 'Code block placeholder' },
    { cmd: '/table', name: 'Simple Table', text: '| Header 1 | Header 2 |\n|---|---|\n| Cell 1 | Cell 2 |', desc: 'Markdown table grid' },
    { cmd: '/draw', name: 'Sketchpad', text: '[Sketchpad Board]', desc: 'Inserts visual drawing board', isAction: true },
];

export default function SmartNotes({ notes = [], onSaveNotes }) {
    const [activeNoteId, setActiveNoteId] = useState(notes[0]?.id || null);
    const [viewMode, setViewMode] = useState('edit'); // 'edit' | 'preview'
    
    // Canvas & Undo-Redo history state
    const canvasRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [brushColor, setBrushColor] = useState('#2383e2'); // Default Notion Blue
    const [brushSize, setBrushSize] = useState(4);
    const [brushMode, setBrushMode] = useState('draw'); // 'draw' | 'erase'
    const [showGridLines, setShowGridLines] = useState(true);
    const [canvasHistory, setCanvasHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [drawingStateLoaded, setDrawingStateLoaded] = useState(false);

    // Slash menu popup
    const [showSlashMenu, setShowSlashMenu] = useState(false);
    const [slashSearch, setSlashSearch] = useState('');
    const [slashMenuIndex, setSlashMenuIndex] = useState(0);
    const [slashMenuPos, setSlashMenuPos] = useState({ top: 0, left: 0 });
    const textareaRef = useRef(null);

    // Image annotation editor state
    // editingImage: { type: 'drawing'|'attachment', mediaId, base64, name } or null
    const [editingImage, setEditingImage] = useState(null);

    const activeNote = notes.find((n) => n.id === activeNoteId) || null;

    // Initialize first note if empty
    useEffect(() => {
        if (notes.length === 0) {
            const defaultNote = {
                id: generateId(),
                title: 'Getting Started 🚀',
                icon: '📓',
                cover: 'linear-gradient(135deg, #fb7185 0%, #a855f7 100%)',
                content: `# Notion-Style Smart Notes

Welcome to your advanced documentation workspace. 

### 💡 Features:
- **Slash Commands Menu**: Type \`/\` inside the editor at any time to open the formatting command menu. Try pressing \`/\` on a new line!
- **Cover Banners & Page Emojis**: Set custom cover banners and page icons by hovering over the top page header.
- **Advanced Sketchpad**: Drag and draw with visual grid alignments. Supports **Undo** and **Redo** histories.
- **Notion Colors**: Enjoy minimalist Ivory Light and Charcoal Dark theme presets.

*Happy note taking!*
`,
                attachments: [],
                createdAt: new Date().toISOString()
            };
            onSaveNotes([defaultNote]);
            setActiveNoteId(defaultNote.id);
        } else if (!activeNoteId && notes.length > 0) {
            setActiveNoteId(notes[0].id);
        }
    }, [notes, activeNoteId]);

    // Auto-migrate: extract inline Base64 image blobs into drawings map
    useEffect(() => {
        const base64Pattern = /!\[(.*?)\]\((data:image\/[^)]+)\)/g;
        let needsSave = false;
        const migrated = notes.map((note) => {
            if (!note.content || !base64Pattern.test(note.content)) return note;
            // Reset regex lastIndex after .test()
            base64Pattern.lastIndex = 0;

            const drawings = { ...(note.drawings || {}) };
            let content = note.content;
            let match;
            while ((match = base64Pattern.exec(content)) !== null) {
                const [fullMatch, alt, base64Data] = match;
                const drawId = 'draw_' + generateId();
                drawings[drawId] = base64Data;
                content = content.replace(fullMatch, `![sketch](${drawId})`);
                // Reset after content change
                base64Pattern.lastIndex = 0;
                needsSave = true;
            }
            return { ...note, content, drawings };
        });
        if (needsSave) {
            onSaveNotes(migrated);
        }
    }, []); // Run once on mount

    const updateNote = (fields) => {
        if (!activeNoteId) return;
        const updated = notes.map((n) =>
            n.id === activeNoteId
                ? { ...n, ...fields }
                : n
        );
        onSaveNotes(updated);
    };

    const handleCreateNote = () => {
        const newNote = {
            id: generateId(),
            title: 'Untitled Page',
            icon: '📓',
            cover: 'transparent',
            content: '',
            attachments: [],
            createdAt: new Date().toISOString()
        };
        onSaveNotes([newNote, ...notes]);
        setActiveNoteId(newNote.id);
        setViewMode('edit');
        clearCanvas();
        setCanvasHistory([]);
        setHistoryIndex(-1);
    };

    const handleDeleteNote = (id, e) => {
        e.stopPropagation();
        if (!confirm('Are you sure you want to delete this note?')) return;
        const filtered = notes.filter((n) => n.id !== id);
        onSaveNotes(filtered);
        if (activeNoteId === id) {
            setActiveNoteId(filtered[0]?.id || null);
        }
    };

    // Canvas drawing + History (Undo / Redo) setup
    useEffect(() => {
        if (viewMode === 'edit' && canvasRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            
            if (!drawingStateLoaded) {
                // Initialize clean white canvas
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                // Set initial baseline history state
                const initData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                setCanvasHistory([initData]);
                setHistoryIndex(0);
                setDrawingStateLoaded(true);
            }
        }
    }, [viewMode, activeNoteId, drawingStateLoaded]);

    const saveCanvasHistory = () => {
        if (!canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        
        // Truncate redo history if we draw a new stroke
        const newHistory = canvasHistory.slice(0, historyIndex + 1);
        newHistory.push(imgData);
        setCanvasHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    };

    const handleUndo = () => {
        if (historyIndex > 0 && canvasRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            const newIndex = historyIndex - 1;
            setHistoryIndex(newIndex);
            ctx.putImageData(canvasHistory[newIndex], 0, 0);
        }
    };

    const handleRedo = () => {
        if (historyIndex < canvasHistory.length - 1 && canvasRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            const newIndex = historyIndex + 1;
            setHistoryIndex(newIndex);
            ctx.putImageData(canvasHistory[newIndex], 0, 0);
        }
    };

    const startDraw = (e) => {
        if (!canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const pos = getMousePos(canvas, e);
        
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.strokeStyle = brushMode === 'erase' ? '#ffffff' : brushColor;
        ctx.lineWidth = brushSize;
        setIsDrawing(true);
    };

    const draw = (e) => {
        if (!isDrawing || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const pos = getMousePos(canvas, e);

        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    };

    const stopDraw = () => {
        if (isDrawing) {
            setIsDrawing(false);
            saveCanvasHistory();
        }
    };

    const getMousePos = (canvas, evt) => {
        const rect = canvas.getBoundingClientRect();
        const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
        const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    };

    const clearCanvas = () => {
        if (!canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        saveCanvasHistory();
    };

    const handleEmbedSketch = () => {
        if (!canvasRef.current || !activeNote) return;
        const base64 = canvasRef.current.toDataURL('image/png');
        const drawId = 'draw_' + generateId();
        
        const updatedDrawings = { ...(activeNote.drawings || {}), [drawId]: base64 };
        const imgTag = `\n\n![sketch](${drawId})\n`;
        
        updateNote({
            drawings: updatedDrawings,
            content: (activeNote.content || '') + imgTag
        });
        alert(`🎨 Sketch embedded successfully as a short tag: ![sketch](${drawId})`);
    };

    // Attachments uploader — images embed inline, other files go to attachment list
    const handleFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file || !activeNote) return;

        if (file.size > 2 * 1024 * 1024) {
            alert('File size exceeds 2MB limit! Please upload a smaller file.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (ev) => {
            const base64Data = ev.target.result;
            const isImage = file.type.startsWith('image/');

            if (isImage) {
                // Store image in drawings map with a short ID and insert inline at cursor
                const imgId = 'img_' + generateId();
                const updatedDrawings = { ...(activeNote.drawings || {}), [imgId]: base64Data };

                // Insert at cursor position if textarea is focused, otherwise append
                const content = activeNote.content || '';
                let newContent;
                if (textareaRef.current) {
                    const cursor = textareaRef.current.selectionStart || content.length;
                    const before = content.slice(0, cursor);
                    const after = content.slice(cursor);
                    newContent = before + `\n\n![${file.name}](${imgId})\n\n` + after;
                } else {
                    newContent = content + `\n\n![${file.name}](${imgId})\n\n`;
                }

                updateNote({
                    drawings: updatedDrawings,
                    content: newContent
                });
            } else {
                // Non-image files go to the attachments sidebar list
                const attachment = {
                    id: generateId(),
                    name: file.name,
                    type: file.type,
                    size: file.size,
                    content: base64Data
                };
                const updated = [...(activeNote.attachments || []), attachment];
                updateNote({ attachments: updated });
            }
        };
        reader.readAsDataURL(file);
        // Reset the input so the same file can be uploaded again
        e.target.value = '';
    };

    const handleDeleteAttachment = (attId) => {
        const updated = (activeNote.attachments || []).filter((a) => a.id !== attId);
        updateNote({ attachments: updated });
    };

    // Inline Slash command insertion logic
    const handleTextareaKeyDown = (e) => {
        if (showSlashMenu) {
            const filtered = SLASH_COMMANDS.filter(cmd => cmd.name.toLowerCase().includes(slashSearch.toLowerCase()));
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSlashMenuIndex((prev) => (prev + 1) % filtered.length);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSlashMenuIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (filtered[slashMenuIndex]) {
                    insertCommandText(filtered[slashMenuIndex]);
                }
            } else if (e.key === 'Escape') {
                e.preventDefault();
                setShowSlashMenu(false);
            }
        }
    };

    const handleTextareaChange = (e) => {
        const text = e.target.value;
        const cursor = e.target.selectionStart;
        updateNote({ content: text });

        // Check if cursor is right after a slash command
        const textBeforeCursor = text.slice(0, cursor);
        const slashIdx = textBeforeCursor.lastIndexOf('/');
        
        if (slashIdx !== -1 && !/\s/.test(textBeforeCursor.slice(slashIdx))) {
            const query = textBeforeCursor.slice(slashIdx + 1);
            setSlashSearch(query);
            setShowSlashMenu(true);
            setSlashMenuIndex(0);
            
            // Approximate coordinates of slash selector inside textarea
            const lines = textBeforeCursor.split('\n');
            const lineCount = lines.length;
            const topPos = Math.min(e.target.offsetHeight - 180, Math.max(40, lineCount * 17));
            setSlashMenuPos({ top: topPos, left: 30 });
        } else {
            setShowSlashMenu(false);
        }
    };

    const insertCommandText = (cmdObj) => {
        if (!activeNote || !textareaRef.current) return;
        const textarea = textareaRef.current;
        const text = activeNote.content || '';
        const cursor = textarea.selectionStart;
        const textBeforeCursor = text.slice(0, cursor);
        const slashIdx = textBeforeCursor.lastIndexOf('/');

        if (slashIdx === -1) return;

        let insertVal = cmdObj.text;
        if (cmdObj.isAction) {
            // Expand sketchpad toggle directly
            insertVal = '\n\n*(Visual Sketchpad block)*\n';
            alert('✏️ Sketchpad Canvas is open on the right panel. Draw and click "Embed Sketch" to add it here!');
        }

        const newContent = text.slice(0, slashIdx) + insertVal + text.slice(cursor);
        updateNote({ content: newContent });
        setShowSlashMenu(false);
        
        // Recalculate focus
        setTimeout(() => {
            textarea.focus();
            const newCursorPos = slashIdx + insertVal.length;
            textarea.setSelectionRange(newCursorPos, newCursorPos);
        }, 50);
    };

    const handlePrint = () => {
        window.print();
    };

    // Regex-based Markdown compiler
    const renderMarkdown = (text = '') => {
        const drawings = activeNote?.drawings || {};

        // 1. Extract fenced code blocks first to protect them from further processing
        const codeBlocks = [];
        let processed = text.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
            const idx = codeBlocks.length;
            codeBlocks.push(`<pre class="note-code-block"><code>${code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>`);
            return `%%CODEBLOCK_${idx}%%`;
        });

        // 2. Process drawing/image references BEFORE HTML escaping (draw_xxxx and img_xxxx IDs)
        processed = processed.replace(/!\[(.*?)\]\(((draw|img)_[\w-]+)\)/gim, (match, alt, mediaId) => {
            const base64 = drawings[mediaId];
            if (base64) {
                const idx = codeBlocks.length;
                codeBlocks.push(`<div class="note-embedded-image" data-media-id="${mediaId}" style="position:relative;cursor:pointer;"><img src="${base64}" alt="${alt}" style="max-width:100%; border-radius:6px; margin: 8px 0; border: 1px solid var(--color-border);" /><div class="note-img-edit-overlay"><span>✏️ Click to Edit</span></div></div>`);
                return `%%CODEBLOCK_${idx}%%`;
            }
            return `![${alt}](${mediaId})`;
        });

        // 3. Process standard image URLs BEFORE HTML escaping
        processed = processed.replace(/!\[(.*?)\]\((https?:\/\/[^)]+)\)/gim, (_, alt, url) => {
            const idx = codeBlocks.length;
            codeBlocks.push(`<div class="note-embedded-image"><img src="${url}" alt="${alt}" style="max-width:100%; border-radius:6px; margin: 8px 0; border: 1px solid var(--color-border);" /></div>`);
            return `%%CODEBLOCK_${idx}%%`;
        });

        // 4. Now HTML-escape the remaining text
        processed = processed
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        // 5. Restore the > for blockquotes/callouts at start of lines (they were escaped)
        // Callout boxes
        processed = processed
            .replace(/^&gt;\s*💡\s*(.*$)/gim, '<div class="note-callout">💡 <div>$1</div></div>')
            .replace(/^&gt;\s*❗\s*(.*$)/gim, '<div class="note-callout note-callout-warning">❗ <div>$1</div></div>')
            // Standard blockquotes
            .replace(/^&gt;\s*(.*$)/gim, '<blockquote>$1</blockquote>');

        // 6. Checkboxes
        processed = processed
            .replace(/-\s*\[\s*\]\s+(.*)/gi, '<div class="note-todo"><input type="checkbox" disabled /> <span>$1</span></div>')
            .replace(/-\s*\[\s*[xX]\s*\]\s+(.*)/gi, '<div class="note-todo"><input type="checkbox" checked disabled /> <span style="text-decoration: line-through; opacity: 0.6;">$1</span></div>');

        // 7. Headers
        processed = processed
            .replace(/^### (.*$)/gim, '<h3>$1</h3>')
            .replace(/^## (.*$)/gim, '<h2>$1</h2>')
            .replace(/^# (.*$)/gim, '<h1>$1</h1>');

        // 8. Horizontal rules
        processed = processed.replace(/^---$/gim, '<hr />');

        // 9. Inline formatting
        processed = processed
            .replace(/\*\*(.*?)\*\*/gm, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/gm, '<em>$1</em>')
            .replace(/`([^`]+)`/gm, '<code class="note-inline-code">$1</code>');

        // 10. Lists
        processed = processed
            .replace(/^\-\s+(.*)/gim, '<li>$1</li>')
            .replace(/^\d+\.\s+(.*)/gim, '<li>$1</li>');

        // 11. Paragraph breaks
        processed = processed
            .replace(/\n\n/gim, '<p></p>')
            .replace(/\n/gim, '<br />');

        // 12. Restore protected code blocks and images
        processed = processed.replace(/%%CODEBLOCK_(\d+)%%/g, (_, idx) => codeBlocks[parseInt(idx)]);

        return { __html: processed };
    };

    const activeCover = COVERS.find(c => c.style === activeNote?.cover) || COVERS[0];
    const filteredSlashCommands = SLASH_COMMANDS.filter(cmd => cmd.name.toLowerCase().includes(slashSearch.toLowerCase()));

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            style={{
                display: 'grid', gridTemplateColumns: '240px 1fr', gap: '0px',
                maxWidth: '100%', margin: '0 auto', height: 'calc(100vh - 100px)',
                alignItems: 'stretch', background: 'var(--color-bg)', border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius)', overflow: 'hidden'
            }} 
            className="notes-container"
        >
            <style>{`
                .notes-sidebar { background: var(--color-surface); border-right: 1px solid var(--color-border); padding: 14px; }
                .note-todo { display: flex; align-items: center; gap: 8px; margin: 4px 0; font-size: 14px; }
                .note-todo input { width: 15px; height: 15px; border-radius: 4px; accent-color: var(--color-accent); cursor: default; }
                .note-callout { display: flex; gap: 12px; padding: 12px 16px; border-radius: 8px; background: var(--color-surface-2); border: 1px solid var(--color-border); font-size: 14px; margin: 12px 0; align-items: flex-start; }
                .note-callout-warning { border-left: 3px solid var(--color-high); }
                .note-preview-body h1 { font-family: 'Outfit', sans-serif; font-size: 26px; font-weight: 800; padding-bottom: 6px; margin: 20px 0 10px; color: var(--color-text); }
                .note-preview-body h2 { font-family: 'Outfit', sans-serif; font-size: 20px; font-weight: 700; margin: 18px 0 8px; color: var(--color-text); }
                .note-preview-body h3 { font-family: 'Outfit', sans-serif; font-size: 16px; font-weight: 600; margin: 16px 0 6px; color: var(--color-text); }
                .note-preview-body p { margin-bottom: 12px; line-height: 1.6; color: var(--color-text); font-size: 14.5px; opacity: 0.9; }
                .note-preview-body li { margin-left: 18px; list-style-type: square; color: var(--color-text); font-size: 14.5px; margin-bottom: 4px; }
                .note-preview-body strong { color: var(--color-text); }
                .note-preview-body blockquote { border-left: 3px solid var(--color-border); padding-left: 14px; color: var(--color-text-muted); font-style: italic; margin: 12px 0; }
                .note-preview-body hr { border: none; border-top: 1px solid var(--color-border); margin: 20px 0; }
                .note-inline-code { background: var(--color-surface-2); border: 1px solid var(--color-border); padding: 1px 5px; border-radius: 4px; font-family: 'Courier New', monospace; font-size: 13px; color: var(--color-accent); }
                .note-code-block { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 8px; padding: 16px; margin: 12px 0; overflow-x: auto; font-family: 'Courier New', monospace; font-size: 13px; line-height: 1.5; color: var(--color-text); }
                .note-code-block code { white-space: pre; }
                .note-embedded-image { margin: 12px 0; text-align: center; position: relative; }
                .note-img-edit-overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.45); opacity: 0; transition: opacity 0.2s; border-radius: 6px; cursor: pointer; }
                .note-img-edit-overlay span { background: rgba(99,102,241,0.85); color: #fff; padding: 6px 16px; border-radius: 20px; font-size: 12px; font-weight: 700; letter-spacing: 0.3px; backdrop-filter: blur(4px); }
                .note-embedded-image:hover .note-img-edit-overlay { opacity: 1; }
                
                .cover-banner { height: 110px; transition: all 0.2s; position: relative; width: 100%; border-radius: 0; display: flex; align-items: flex-end; padding: 10px; overflow: hidden; }
                .cover-change-btn { opacity: 0; position: absolute; top: 10px; right: 10px; font-size: 11px; padding: 4px 10px; border-radius: 4px; background: rgba(0,0,0,0.6); color: #fff; cursor: pointer; transition: opacity 0.2s; border: none; }
                .cover-banner:hover .cover-change-btn { opacity: 1; }

                .emoji-header-container { margin-top: -34px; margin-left: 40px; position: relative; z-index: 5; display: inline-block; }
                .emoji-btn { font-size: 48px; border: none; background: none; cursor: pointer; padding: 0; border-radius: 12px; transition: transform 0.2s; }
                .emoji-btn:hover { transform: scale(1.15); }
                .emoji-picker-popup { position: absolute; top: 60px; left: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; padding: 8px; border-radius: 8px; background: var(--color-surface-2); border: 1px solid var(--color-border); box-shadow: 0 10px 15px rgba(0,0,0,0.2); z-index: 100; }
                .emoji-picker-item { border: none; background: none; font-size: 24px; cursor: pointer; border-radius: 4px; padding: 4px; }
                .emoji-picker-item:hover { background: var(--color-border); }

                .cover-picker-dropdown { position: absolute; top: 38px; right: 10px; background: var(--color-surface-2); border: 1px solid var(--color-border); border-radius: 8px; padding: 8px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; z-index: 100; box-shadow: 0 10px 15px rgba(0,0,0,0.25); width: 220px; }
                .cover-picker-item { height: 28px; border-radius: 4px; border: 1px solid rgba(0,0,0,0.1); cursor: pointer; font-size: 10px; display: flex; align-items: center; justify-content: center; font-weight: 700; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,0.5); }

                /* Custom Notion-style slash menu */
                .slash-command-menu { position: absolute; background: var(--color-surface-2); border: 1px solid var(--color-border); border-radius: 8px; width: 240px; max-height: 220px; overflow-y: auto; z-index: 999; box-shadow: 0 10px 20px rgba(0,0,0,0.25); padding: 4px 0; }
                .slash-item { display: flex; flex-direction: column; width: 100%; padding: 6px 12px; border: none; background: none; cursor: pointer; text-align: left; transition: background 0.15s; }
                .slash-item:hover, .slash-item.active { background: var(--color-border); }
                
                @media print {
                    header, .notes-sidebar, .notes-tabs, .notes-editor-panel, .notes-print-button-container, .cover-change-btn, .cover-picker-dropdown {
                        display: none !important;
                    }
                    body { background: #fff !important; color: #000 !important; }
                    .notes-container { grid-template-columns: 1fr !important; height: auto !important; border: none !important; }
                    .notes-preview-panel { border: none !important; box-shadow: none !important; background: transparent !important; padding: 0 !important; margin: 0 !important; }
                    .note-preview-body h1, .note-preview-body h2, .note-preview-body h3, .note-preview-body p, .note-preview-body li, .note-preview-body blockquote {
                        color: #000 !important;
                    }
                }
            `}</style>

            {/* Notion Page List Sidebar */}
            <div className="notes-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifySelf: 'start', gap: '8px', padding: '4px 6px' }}>
                    <span style={{ fontSize: '15px' }}>📂</span>
                    <span style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--color-text-muted)' }}>Workspace Pages</span>
                </div>

                <button className="btn btn-primary" onClick={handleCreateNote} style={{ justifyContent: 'center', fontSize: '12.5px', padding: '8px 12px' }}>
                    <Plus size={15} /> Add a page
                </button>

                <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    {notes.map((n) => (
                        <div
                            key={n.id}
                            onClick={() => { setActiveNoteId(n.id); setDrawingStateLoaded(false); }}
                            style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                padding: '8px 10px', borderRadius: '6px',
                                background: activeNoteId === n.id ? 'var(--color-surface-2)' : 'transparent',
                                border: `1px solid ${activeNoteId === n.id ? 'var(--color-border)' : 'transparent'}`,
                                cursor: 'pointer', transition: 'all 0.15s', minWidth: 0
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
                                <span style={{ fontSize: '14px', flexShrink: 0 }}>{n.icon || '📓'}</span>
                                <div style={{ minWidth: 0, flex: 1 }}>
                                    <div style={{ fontSize: '13px', fontWeight: activeNoteId === n.id ? 700 : 500, color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {n.title || 'Untitled Page'}
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={(e) => handleDeleteNote(n.id, e)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: '2px', display: 'flex' }}
                                title="Delete page"
                            >
                                <Trash2 size={12} />
                            </button>
                        </div>
                    ))}
                    {notes.length === 0 && (
                        <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontStyle: 'italic', textAlign: 'center', marginTop: '20px' }}>
                            No pages found.
                        </p>
                    )}
                </div>
            </div>

            {/* Note Editor Area */}
            {activeNote ? (
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
                    {/* Header menu tab */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 24px', borderBottom: '1px solid var(--color-border)', flexShrink: 0 }}>
                        <span style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>Workspace</span> / <span>{activeNote.icon || '📓'}</span> <span style={{ color: 'var(--color-text)', fontWeight: 700 }}>{activeNote.title || 'Untitled'}</span>
                        </span>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className="notes-tabs" style={{ display: 'flex', background: 'var(--color-surface)', borderRadius: '6px', border: '1px solid var(--color-border)', padding: '2px' }}>
                                <button
                                    className="btn btn-ghost"
                                    onClick={() => setViewMode('edit')}
                                    style={{
                                        padding: '4px 12px', fontSize: '11.5px', borderRadius: '4px', height: 'auto',
                                        background: viewMode === 'edit' ? 'var(--color-surface-2)' : 'transparent',
                                        color: viewMode === 'edit' ? 'var(--color-accent)' : 'var(--color-text-muted)'
                                    }}
                                >
                                    ✍️ Editor
                                </button>
                                <button
                                    className="btn btn-ghost"
                                    onClick={() => setViewMode('preview')}
                                    style={{
                                        padding: '4px 12px', fontSize: '11.5px', borderRadius: '4px', height: 'auto',
                                        background: viewMode === 'preview' ? 'var(--color-surface-2)' : 'transparent',
                                        color: viewMode === 'preview' ? 'var(--color-accent)' : 'var(--color-text-muted)'
                                    }}
                                >
                                    📖 Preview
                                </button>
                            </div>

                            {viewMode === 'preview' && (
                                <button className="btn btn-ghost" onClick={handlePrint} style={{ fontSize: '11.5px', padding: '4px 10px', height: 'auto' }}>
                                    <Printer size={12} style={{ marginRight: '3px' }} /> Print
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Notion Workspace Container */}
                    <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                        {/* 1. Cover Banner Image */}
                        <div className="cover-banner" style={{
                            background: activeNote.cover && activeNote.cover !== 'transparent' ? activeNote.cover : 'var(--color-surface)',
                            borderBottom: activeNote.cover && activeNote.cover !== 'transparent' ? 'none' : '1px dashed var(--color-border)'
                        }}>
                            <HoverCoverPicker current={activeNote.cover} onSelect={(style) => updateNote({ cover: style })} />
                        </div>

                        {/* 2. Emoji icon picker header */}
                        <EmojiHeader icon={activeNote.icon} onSelect={(emoji) => updateNote({ icon: emoji })} />

                        {/* 3. Main Editor Columns */}
                        {viewMode === 'edit' ? (
                            <div style={{
                                display: 'grid', gridTemplateColumns: '1fr 320px', gap: '16px',
                                padding: '16px 40px 40px', flex: 1, minHeight: 0
                            }} className="notes-editor-panel">
                                {/* Left workspace panel */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative' }}>
                                    {/* Borderless Title */}
                                    <input
                                        type="text"
                                        placeholder="Untitled Page"
                                        value={activeNote.title}
                                        onChange={(e) => updateNote({ title: e.target.value })}
                                        style={{
                                            fontSize: '32px', fontWeight: 800, border: 'none',
                                            outline: 'none', width: '100%', background: 'transparent',
                                            color: 'var(--color-text)', fontFamily: "'Outfit', sans-serif"
                                        }}
                                    />

                                    {/* Slash commands menu absolute overlay */}
                                    {showSlashMenu && filteredSlashCommands.length > 0 && (
                                        <div className="slash-command-menu" style={{ top: `${slashMenuPos.top}px`, left: `${slashMenuPos.left}px` }}>
                                            {filteredSlashCommands.map((cmd, idx) => (
                                                <button
                                                    key={cmd.cmd}
                                                    className={`slash-item ${idx === slashMenuIndex ? 'active' : ''}`}
                                                    onClick={() => insertCommandText(cmd)}
                                                >
                                                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text)' }}>{cmd.name}</span>
                                                    <span style={{ fontSize: '10.5px', color: 'var(--color-text-muted)' }}>{cmd.desc}</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* Main Note Content Textarea */}
                                    <textarea
                                        ref={textareaRef}
                                        placeholder="Press '/' for block templates..."
                                        value={activeNote.content || ''}
                                        onChange={handleTextareaChange}
                                        onKeyDown={handleTextareaKeyDown}
                                        style={{
                                            flex: 1, minHeight: '340px', resize: 'none', border: 'none',
                                            outline: 'none', background: 'transparent', color: 'var(--color-text)',
                                            lineHeight: 1.6, fontSize: '14.5px', fontFamily: 'inherit',
                                            padding: 0
                                        }}
                                    />

                                    {/* PAGE ATTACHMENTS — inline section in editor */}
                                    {activeNote.attachments && activeNote.attachments.length > 0 && (
                                        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '20px', marginTop: '24px' }}>
                                            <h4 style={{
                                                fontSize: '12px', fontWeight: 800, textTransform: 'uppercase',
                                                letterSpacing: '1px', color: 'var(--color-accent)', marginBottom: '12px',
                                                display: 'flex', alignItems: 'center', gap: '6px'
                                            }}>
                                                <Paperclip size={13} /> Page Attachments
                                            </h4>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                {activeNote.attachments.map((att) => {
                                                    const isImg = att.type.startsWith('image/');
                                                    const sizeStr = att.size >= 1048576
                                                        ? `${(att.size / 1048576).toFixed(1)} MB`
                                                        : `${Math.round(att.size / 1024)} KB`;
                                                    return (
                                                        <div key={att.id} style={{
                                                            display: 'flex', alignItems: 'center', gap: '10px',
                                                            padding: '8px 14px', background: 'var(--color-surface-2)',
                                                            border: '1px solid var(--color-border)', borderRadius: '8px',
                                                            transition: 'background 0.15s, border-color 0.15s'
                                                        }}
                                                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--color-accent)'; }}
                                                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--color-border)'; }}
                                                        >
                                                            {/* File type icon */}
                                                            <div style={{
                                                                width: '30px', height: '30px', borderRadius: '6px',
                                                                background: isImg ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'linear-gradient(135deg, #3b82f6, #06b6d4)',
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                flexShrink: 0
                                                            }}>
                                                                {isImg ? <Image size={14} color="#fff" /> : <FileText size={14} color="#fff" />}
                                                            </div>

                                                            {/* File name */}
                                                            <span style={{
                                                                flex: 1, fontSize: '13px', fontWeight: 600,
                                                                color: 'var(--color-text)', overflow: 'hidden',
                                                                textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                                                            }}>
                                                                {att.name}
                                                            </span>

                                                            {/* File size badge */}
                                                            <span style={{
                                                                fontSize: '10.5px', color: 'var(--color-text-muted)',
                                                                fontWeight: 500, flexShrink: 0
                                                            }}>
                                                                ({sizeStr})
                                                            </span>

                                                            {/* Actions */}
                                                            <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                                                                {/* Edit button for image attachments */}
                                                                {isImg && (
                                                                    <button type="button"
                                                                        onClick={() => setEditingImage({
                                                                            type: 'attachment', mediaId: att.id,
                                                                            base64: att.content, name: att.name
                                                                        })}
                                                                        style={{
                                                                            background: 'none', border: 'none', cursor: 'pointer',
                                                                            color: 'var(--color-accent)', padding: '4px',
                                                                            borderRadius: '4px', display: 'flex',
                                                                            transition: 'all 0.15s'
                                                                        }}
                                                                        title={`Edit ${att.name}`}
                                                                        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-surface)'; }}
                                                                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                                                                    >
                                                                        <Edit3 size={13} />
                                                                    </button>
                                                                )}
                                                                <a href={att.content} download={att.name}
                                                                    style={{
                                                                        color: 'var(--color-accent)', padding: '4px',
                                                                        borderRadius: '4px', display: 'flex',
                                                                        transition: 'background 0.15s'
                                                                    }}
                                                                    title={`Download ${att.name}`}
                                                                    onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-surface)'; }}
                                                                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                                                                >
                                                                    <Download size={13} />
                                                                </a>
                                                                <button type="button"
                                                                    onClick={() => handleDeleteAttachment(att.id)}
                                                                    style={{
                                                                        background: 'none', border: 'none', cursor: 'pointer',
                                                                        color: 'var(--color-text-muted)', padding: '4px',
                                                                        borderRadius: '4px', display: 'flex',
                                                                        transition: 'all 0.15s'
                                                                    }}
                                                                    title={`Remove ${att.name}`}
                                                                    onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--color-high)'; e.currentTarget.style.background = 'var(--color-surface)'; }}
                                                                    onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--color-text-muted)'; e.currentTarget.style.background = 'transparent'; }}
                                                                >
                                                                    <Trash2 size={13} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Right utilities panel */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {/* Advanced Sketchpad Canvas */}
                                    <div className="card" style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <PenTool size={13} /> Dotted Sketchpad
                                            </span>
                                            
                                            <div style={{ display: 'flex', gap: '2px' }}>
                                                <button className="btn btn-ghost btn-icon" onClick={handleUndo} disabled={historyIndex <= 0} title="Undo stroke" style={{ width: '24px', height: '24px' }}>
                                                    <RotateCcw size={12} />
                                                </button>
                                                <button className="btn btn-ghost btn-icon" onClick={handleRedo} disabled={historyIndex >= canvasHistory.length - 1} title="Redo stroke" style={{ width: '24px', height: '24px' }}>
                                                    <RotateCw size={12} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Canvas with Dotted grid CSS guide lines */}
                                        <canvas
                                            ref={canvasRef}
                                            width={292}
                                            height={200}
                                            onMouseDown={startDraw}
                                            onMouseMove={draw}
                                            onMouseUp={stopDraw}
                                            onMouseLeave={stopDraw}
                                            onTouchStart={startDraw}
                                            onTouchMove={draw}
                                            onTouchEnd={stopDraw}
                                            style={{
                                                background: '#ffffff',
                                                backgroundImage: showGridLines ? 'radial-gradient(rgba(0,0,0,0.15) 1.2px, transparent 1.2px)' : 'none',
                                                backgroundSize: showGridLines ? '16px 16px' : 'auto',
                                                border: '1px solid var(--color-border)',
                                                borderRadius: '6px', cursor: brushMode === 'erase' ? 'cell' : 'crosshair',
                                                touchAction: 'none'
                                            }}
                                        />

                                        {/* Canvas Controls */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div style={{ display: 'flex', gap: '3px' }}>
                                                    {/* Preset Notion Palette */}
                                                    {['#37352f', '#2383e2', '#d44d47', '#0f7b4e', '#dfab01'].map((color) => (
                                                        <button
                                                            key={color}
                                                            onClick={() => { setBrushColor(color); setBrushMode('draw'); }}
                                                            style={{
                                                                width: '18px', height: '18px', borderRadius: '50%', background: color,
                                                                border: brushColor === color && brushMode === 'draw' ? '2px solid var(--color-text)' : '1px solid rgba(0,0,0,0.15)',
                                                                cursor: 'pointer', padding: 0
                                                            }}
                                                        />
                                                    ))}
                                                </div>

                                                <div style={{ display: 'flex', gap: '4px' }}>
                                                    <button
                                                        className="btn btn-ghost"
                                                        onClick={() => setShowGridLines(!showGridLines)}
                                                        style={{ padding: '3px 6px', fontSize: '10px', height: 'auto', border: '1px solid var(--color-border)', background: showGridLines ? 'var(--color-surface-2)' : 'transparent' }}
                                                        title="Toggle Grid Guidelines"
                                                    >
                                                        Grid
                                                    </button>
                                                    <button
                                                        className="btn btn-ghost"
                                                        onClick={() => setBrushMode(brushMode === 'draw' ? 'erase' : 'draw')}
                                                        style={{ padding: '3px 6px', fontSize: '10px', height: 'auto', border: '1px solid var(--color-border)', background: brushMode === 'erase' ? 'var(--color-surface-2)' : 'transparent' }}
                                                    >
                                                        {brushMode === 'erase' ? '🧽 Eraser' : '✏️ Pen'}
                                                    </button>
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{ fontSize: '9.5px', color: 'var(--color-text-muted)' }}>Brush:</span>
                                                <input
                                                    type="range" min="2" max="14" value={brushSize}
                                                    onChange={(e) => setBrushSize(parseInt(e.target.value, 10))}
                                                    style={{ flex: 1, accentColor: 'var(--color-accent)' }}
                                                />
                                            </div>

                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                                                <button className="btn btn-secondary" onClick={clearCanvas} style={{ fontSize: '11px', padding: '5px', justifyContent: 'center' }}>
                                                    Reset board
                                                </button>
                                                <button className="btn btn-primary" onClick={handleEmbedSketch} style={{ fontSize: '11px', padding: '5px', justifyContent: 'center' }}>
                                                    Embed sketch
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Note templates */}
                                    <div className="card" style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <span style={{ fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <Sparkles size={13} style={{ color: 'var(--color-accent)' }} /> Apply Page Template
                                        </span>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                            {TEMPLATES.map((t) => (
                                                <button
                                                    key={t.id}
                                                    className="btn btn-ghost"
                                                    onClick={() => {
                                                        if (activeNote.content.trim() && !confirm('Apply template? This will append layout structures.')) return;
                                                        updateNote({ 
                                                            content: (activeNote.content || '') + '\n' + t.content,
                                                            title: activeNote.title === 'Untitled Page' ? t.name.slice(3) : activeNote.title
                                                        });
                                                    }}
                                                    style={{ fontSize: '11px', padding: '6px 10px', justifyContent: 'flex-start' }}
                                                >
                                                    {t.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Notion-style File attachment list */}
                                    <div className="card" style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <div style={{ fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <Paperclip size={13} /> Attach & Embed
                                        </div>
                                        <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', lineHeight: 1.3 }}>
                                            📷 Images embed inline at cursor · 📎 Other files listed below
                                        </span>

                                        <input
                                            type="file" id="note-file-upload" style={{ display: 'none' }}
                                            onChange={handleFileUpload}
                                            accept="image/*,.pdf,.doc,.docx,.txt,.csv,.xls,.xlsx,.zip"
                                        />
                                        <button className="btn btn-ghost" onClick={() => document.getElementById('note-file-upload').click()} style={{ fontSize: '11.5px', border: '1px dashed var(--color-border)', justifyContent: 'center', padding: '6px 10px' }}>
                                            📎 Upload image or file
                                        </button>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '120px', overflowY: 'auto' }}>
                                            {(activeNote.attachments || []).map((att) => (
                                                <div key={att.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 8px', borderRadius: '4px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', fontSize: '11px' }}>
                                                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                        📎 {att.name}
                                                    </span>
                                                    <div style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
                                                        <a href={att.content} download={att.name} style={{ color: 'var(--color-accent)', padding: '2px' }}>
                                                            <Download size={10} />
                                                        </a>
                                                        <button type="button" onClick={() => handleDeleteAttachment(att.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-high)', padding: '2px', display: 'flex' }}>
                                                            <Trash2 size={10} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                            {(activeNote.attachments || []).length === 0 && (
                                                <span style={{ fontSize: '10.5px', color: 'var(--color-text-muted)', fontStyle: 'italic', textAlign: 'center' }}>No attachments</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* Compiled Document View */
                            <div className="card notes-preview-panel" style={{ flex: 1, padding: '30px 60px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', border: 'none', background: 'transparent' }}>
                                <div style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '12px' }}>
                                    <h1 className="font-display" style={{ fontSize: '30px', fontWeight: 800, color: 'var(--color-text)', margin: 0 }}>
                                        {activeNote.title || 'Untitled Page'}
                                    </h1>
                                    <div style={{ display: 'flex', gap: '14px', marginTop: '6px', fontSize: '11.5px', color: 'var(--color-text-muted)' }}>
                                        <span>📅 Created: {new Date(activeNote.createdAt).toLocaleDateString()}</span>
                                        <span>📎 Attachments: {activeNote.attachments?.length || 0}</span>
                                    </div>
                                </div>

                                <div 
                                    className="note-preview-body"
                                    dangerouslySetInnerHTML={renderMarkdown(activeNote.content)} 
                                    style={{ flex: 1 }}
                                    onClick={(e) => {
                                        // Click-to-edit on embedded images in preview
                                        const imgContainer = e.target.closest('.note-embedded-image[data-media-id]');
                                        if (imgContainer) {
                                            const mediaId = imgContainer.getAttribute('data-media-id');
                                            const base64 = activeNote.drawings?.[mediaId];
                                            if (base64) {
                                                setEditingImage({ type: 'drawing', mediaId, base64, name: mediaId });
                                            }
                                        }
                                    }}
                                />

                                {/* Rendered Attachments */}
                                {activeNote.attachments && activeNote.attachments.length > 0 && (
                                    <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '16px', marginTop: '20px' }}>
                                        <h4 style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--color-accent)', marginBottom: '8px' }}>
                                            Page Attachments
                                        </h4>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                            {activeNote.attachments.map((att) => {
                                                const isImg = att.type.startsWith('image/');
                                                return (
                                                    <div key={att.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '11.5px' }}>
                                                        {isImg ? (
                                                            <img src={att.content} alt={att.name} style={{ width: '16px', height: '16px', objectFit: 'cover', borderRadius: '2px' }} />
                                                        ) : (
                                                            <span>📎</span>
                                                        )}
                                                        <a href={att.content} download={att.name} style={{ fontWeight: 600, color: 'var(--color-text)', textDecoration: 'none' }}>
                                                            {att.name}
                                                        </a>
                                                        <span style={{ color: 'var(--color-text-muted)', fontSize: '10px' }}>({Math.round(att.size / 1024)} KB)</span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="card" style={{ display: 'grid', placeItems: 'center', fontSize: '13.5px', color: 'var(--color-text-muted)', border: 'none' }}>
                    Select or create a workspace page in the sidebar to get started.
                </div>
            )}
            {/* ─── Image Annotation Editor Modal ────────────── */}
            {editingImage && (
                <ImageAnnotationEditor
                    imageData={editingImage.base64}
                    imageName={editingImage.name}
                    onSave={(newBase64) => {
                        if (editingImage.type === 'drawing') {
                            // Update the drawing in the drawings map
                            const updatedDrawings = { ...(activeNote.drawings || {}), [editingImage.mediaId]: newBase64 };
                            updateNote({ drawings: updatedDrawings });
                        } else if (editingImage.type === 'attachment') {
                            // Update the attachment content
                            const updatedAtts = (activeNote.attachments || []).map(a =>
                                a.id === editingImage.mediaId ? { ...a, content: newBase64 } : a
                            );
                            updateNote({ attachments: updatedAtts });
                        }
                        setEditingImage(null);
                    }}
                    onSaveAsCopy={(newBase64) => {
                        // Save as a new drawing embedded inline
                        const newId = 'img_' + generateId();
                        const updatedDrawings = { ...(activeNote.drawings || {}), [newId]: newBase64 };
                        const copyName = `${editingImage.name}_annotated`;
                        const imgTag = `\n\n![${copyName}](${newId})\n`;
                        updateNote({
                            drawings: updatedDrawings,
                            content: (activeNote.content || '') + imgTag
                        });
                        setEditingImage(null);
                    }}
                    onClose={() => setEditingImage(null)}
                />
            )}
        </motion.div>
    );
}

// Emoji Icon Picker trigger component
function EmojiHeader({ icon, onSelect }) {
    const [open, setOpen] = useState(false);
    const pickerRef = useRef(null);

    useEffect(() => {
        const checkClose = (e) => {
            if (pickerRef.current && !pickerRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', checkClose);
        return () => document.removeEventListener('mousedown', checkClose);
    }, []);

    return (
        <div className="emoji-header-container" ref={pickerRef}>
            <button 
                type="button" className="emoji-btn" onClick={() => setOpen(!open)}
                title="Change page emoji"
            >
                {icon || '📓'}
            </button>
            {open && (
                <div className="emoji-picker-popup">
                    {EMOJIS.map((e) => (
                        <button
                            key={e} type="button" className="emoji-picker-item"
                            onClick={() => { onSelect(e); setOpen(false); }}
                        >
                            {e}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

// Banner cover selector picker component
function HoverCoverPicker({ current, onSelect }) {
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const checkClose = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', checkClose);
        return () => document.removeEventListener('mousedown', checkClose);
    }, []);

    return (
        <div style={{ marginLeft: 'auto', position: 'relative' }} ref={dropdownRef}>
            <button 
                type="button" className="cover-change-btn" 
                onClick={() => setOpen(!open)}
            >
                🖼️ Change cover
            </button>
            {open && (
                <div className="cover-picker-dropdown">
                    {COVERS.map((cov) => (
                        <button
                            key={cov.name}
                            type="button"
                            className="cover-picker-item"
                            onClick={() => { onSelect(cov.style); setOpen(false); }}
                            style={{
                                background: cov.style,
                                border: current === cov.style ? '2px solid #fff' : '1px solid rgba(0,0,0,0.1)'
                            }}
                        >
                            {cov.name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
