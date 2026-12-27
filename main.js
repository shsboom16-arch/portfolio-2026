// s7s portfolio: menu, video player, 3D tilt, scroll reveal, cursor, hero line waves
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

    // In-page video player (Google Drive preview). The Drive link is offered inside the player.
    const player = document.getElementById('player');
    const frame = document.getElementById('playerFrame');
    const iframe = document.getElementById('playerIframe');
    const title = document.getElementById('playerTitle');
    const link = document.getElementById('playerLink');
    const closeBtn = document.getElementById('playerClose');
    let lastTile = null;

    function openVideo(tile) {
        lastTile = tile;
        const id = tile.dataset.video;
        title.textContent = tile.dataset.title || '';
        link.href = `https://drive.google.com/file/d/${id}/view`;
        frame.classList.toggle('vertical', tile.dataset.aspect === 'vertical');
        iframe.src = `https://drive.google.com/file/d/${id}/preview`;
        player.hidden = false;
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
    }
    function closeVideo() {
        player.hidden = true;
        iframe.src = 'about:blank';
        document.body.style.overflow = '';
        lastTile?.focus();
    }
    document.querySelectorAll('[data-video]').forEach(tile => tile.addEventListener('click', () => openVideo(tile)));
    closeBtn?.addEventListener('click', closeVideo);
    player?.addEventListener('click', e => { if (e.target === player) closeVideo(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && player && !player.hidden) closeVideo(); });

    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 3D tilt with a glare that follows the pointer
    if (fine && !still) document.querySelectorAll('.tilt').forEach(el => {
        el.addEventListener('pointermove', e => {
            const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
            el.classList.add('hover');
            el.style.setProperty('--ry', `${(x - .5) * 14}deg`);
            el.style.setProperty('--rx', `${(.5 - y) * 12}deg`);
            el.style.setProperty('--mx', `${x * 100}%`);
            el.style.setProperty('--my', `${y * 100}%`);
        });
        el.addEventListener('pointerleave', () => {
            el.classList.remove('hover');
            el.style.setProperty('--rx', '0deg');
            el.style.setProperty('--ry', '0deg');
        });
    });

    // Scroll reveal (cards tip up into place)
    const revealer = new IntersectionObserver(entries => entries.forEach(en => {
        if (!en.isIntersecting) return;
        const sibs = [...en.target.parentElement.children].filter(c => c.classList.contains('reveal'));
        en.target.style.transitionDelay = `${Math.max(0, sibs.indexOf(en.target)) * 80}ms`;
        en.target.classList.add('in');
        setTimeout(() => { en.target.style.transitionDelay = ''; }, 1400);
        revealer.unobserve(en.target);
    }), { threshold: .15 });
    document.querySelectorAll('.reveal').forEach(el => still ? el.classList.add('in') : revealer.observe(el));

    // Stats count up
    const counter = new IntersectionObserver(entries => entries.forEach(en => {
        if (!en.isIntersecting) return;
        const b = en.target, end = +b.dataset.count, plus = b.textContent.includes('+') ? '+' : '';
        const t0 = performance.now();
        const step = now => { const k = Math.min(1, (now - t0) / 1200); b.textContent = Math.round(end * (1 - (1 - k) ** 3)) + plus; if (k < 1) requestAnimationFrame(step); };
        if (!still) requestAnimationFrame(step);
        counter.unobserve(b);
    }), { threshold: .6 });
    document.querySelectorAll('[data-count]').forEach(b => counter.observe(b));

    // Logo pattern spotlight follows the pointer
    const bgp = document.getElementById('bgp');
    if (fine && bgp) addEventListener('pointermove', e => {
        bgp.style.setProperty('--cx', e.clientX + 'px');
        bgp.style.setProperty('--cy', e.clientY + 'px');
    }, { passive: true });

    // Cursor that turns into a Play button over videos
    const cur = document.getElementById('cursor');
    if (fine && cur) {
        addEventListener('pointermove', e => {
            cur.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
            cur.classList.add('on');
            cur.classList.toggle('play', !!e.target.closest('[data-video]'));
        }, { passive: true });
        document.addEventListener('pointerleave', () => cur.classList.remove('on'));
    }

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
