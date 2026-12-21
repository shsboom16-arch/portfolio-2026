// s7s portfolio: mobile menu + chrome line waves in the hero
(() => {
    // Mobile menu
    const btn = document.getElementById('menuBtn');
    const menu = document.getElementById('mobileNav');
    const setMenu = (open) => {
        btn.setAttribute('aria-expanded', String(open));
        btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        menu.hidden = !open;
    };
    btn?.addEventListener('click', () => setMenu(menu.hidden));
    menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && menu && !menu.hidden) setMenu(false); });

    // Hero waves: two fans of thin silver lines that drift slowly
    const cv = document.getElementById('waves');
    if (!cv) return;
    const cx = cv.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, visible = true;

    function size() {
        const d = Math.min(devicePixelRatio || 1, 2);
        W = cv.clientWidth; H = cv.clientHeight;
        cv.width = W * d; cv.height = H * d;
        cx.setTransform(d, 0, 0, d, 0, 0);
    }

    function draw(t) {
        cx.clearRect(0, 0, W, H);
        const glow = cx.createRadialGradient(W / 2, H * .62, 0, W / 2, H * .62, W * .45);
        glow.addColorStop(0, 'rgba(245,245,243,.2)');
        glow.addColorStop(1, 'rgba(245,245,243,0)');
        cx.fillStyle = glow;
        cx.fillRect(0, 0, W, H);
        const N = 64;
        for (const side of [-1, 1]) {
            for (let i = 0; i < N; i++) {
                const k = i / (N - 1);
                cx.beginPath();
                for (let s = 0; s <= 60; s++) {
                    const u = s / 60;
                    const x = W / 2 + side * (W * .08 + u * W * .5 + k * W * .05);
                    const y = H * (.12 + k * .5) + Math.sin(u * 3.2 + k * 2 + t * .0004) * H * .05 * (1 - k * .4) + u * u * H * .35 * (1 - k) - u * H * .25;
                    s ? cx.lineTo(x, y) : cx.moveTo(x, y);
                }
                const a = .12 + .75 * Math.sin(k * Math.PI) ** 3;
                const lg = cx.createLinearGradient(W / 2, 0, W / 2 + side * W * .55, 0);
                lg.addColorStop(0, 'rgba(245,245,243,0)');
                lg.addColorStop(.25, `rgba(245,245,243,${a})`);
                lg.addColorStop(1, `rgba(140,140,140,${a * .3})`);
                cx.strokeStyle = lg;
                cx.lineWidth = 1;
                cx.stroke();
            }
        }
    }

    function loop(t) {
        if (visible) draw(t);
        requestAnimationFrame(loop);
    }

    size();
    addEventListener('resize', () => { size(); draw(performance.now()); });
    new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
    if (reduce) draw(0); else requestAnimationFrame(loop);
})();
