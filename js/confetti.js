// Lightweight zero-dependency celebratory confetti burst for reaching 14pt / 19pt milestones

export function launchConfetti(variant = 'mandatory') {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const palette = variant === 'bonus'
        ? ['#f59e0b', '#fbbf24', '#8b5cf6', '#ec4899', '#06b6d4', '#10b981']
        : ['#10b981', '#34d399', '#6366f1', '#06b6d4', '#3b82f6'];

    const count = variant === 'bonus' ? 90 : 60;
    const particles = Array.from({ length: count }, () => {
        const angle = (Math.random() * Math.PI * 0.8) + Math.PI * 0.1;
        const speed = 5 + Math.random() * 9;
        return {
            x: window.innerWidth * (0.25 + Math.random() * 0.5),
            y: window.innerHeight * 0.18,
            vx: Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1) * 0.85,
            vy: -Math.abs(Math.sin(angle) * speed) - 2,
            w: 6 + Math.random() * 6,
            h: 4 + Math.random() * 4,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.25,
            color: palette[Math.floor(Math.random() * palette.length)],
            alpha: 1,
            gravity: 0.24 + Math.random() * 0.08
        };
    });

    let frame = 0;
    const maxFrames = 110;

    function tick() {
        frame++;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        particles.forEach(p => {
            p.x += p.vx;
            p.vy += p.gravity;
            p.y += p.vy;
            p.vx *= 0.985;
            p.rot += p.vrot;
            if (frame > maxFrames - 30) {
                p.alpha = Math.max(0, (maxFrames - frame) / 30);
            }
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        });

        if (frame < maxFrames) {
            requestAnimationFrame(tick);
        } else {
            canvas.remove();
        }
    }

    requestAnimationFrame(tick);
}
