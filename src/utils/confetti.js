/**
 * Canvas-based confetti burst.
 * Call triggerConfetti() from anywhere.
 * Mounts a canvas overlay, animates, then self-destructs.
 */
export function triggerConfetti() {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = `
    position:fixed; inset:0; width:100%; height:100%;
    pointer-events:none; z-index:9999;
  `;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const COLORS = [
        '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b',
        '#22c55e', '#06b6d4', '#f97316', '#a78bfa',
    ];

    const pieces = Array.from({ length: 160 }, () => ({
        x: Math.random() * canvas.width,
        y: -10 - Math.random() * canvas.height * 0.3,
        w: 6 + Math.random() * 10,
        h: 4 + Math.random() * 6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.15,
        vx: (Math.random() - 0.5) * 4,
        vy: 2 + Math.random() * 4,
        opacity: 1,
    }));

    let frame;
    let tick = 0;
    const MAX_TICKS = 200;

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        tick++;

        for (const p of pieces) {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.08; // gravity
            p.rot += p.rotSpeed;
            if (tick > MAX_TICKS * 0.5) p.opacity = Math.max(0, p.opacity - 0.015);

            ctx.save();
            ctx.globalAlpha = p.opacity;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        }

        if (tick < MAX_TICKS) {
            frame = requestAnimationFrame(draw);
        } else {
            canvas.remove();
        }
    }

    frame = requestAnimationFrame(draw);

    // Safety cleanup after 8s
    setTimeout(() => {
        cancelAnimationFrame(frame);
        canvas.remove();
    }, 8000);
}
