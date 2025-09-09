(() => {
    const roles = document.querySelectorAll('.role[data-href]');
        roles.forEach((el) => {
        el.addEventListener('click', () => {
            try {
                const v = document.getElementById('bgvid');
                const blur = document.getElementById('blur-overlay');
                if (v) sessionStorage.setItem('bgvid:t', String(v.currentTime || 0));
                sessionStorage.setItem('bgvid:blur', blur && blur.classList.contains('on') ? '1' : '0');
            } catch {}

            const url = el.getAttribute('data-href');
            if (url) window.location.href = url;
        });
    });

    const video = document.getElementById('bgvid');
    const main  = document.getElementById('main_page');
    const blur  = document.getElementById('blur-overlay');
    const pages = Array.from(document.querySelectorAll('.page'));
    const pageMenu = document.getElementById('page_menu');

    if (!video || !main || !blur || !pageMenu) return;

    const menuItems = Array.from(pageMenu.querySelectorAll('p')).map(p => {
        const line = p.querySelector('span');
        const targetId = p.dataset.target;
        return { p, line, targetId };
    });

    menuItems.forEach(({ p }) => {
        p.setAttribute('role', 'button');
        p.tabIndex = 0;
    });

    const THRESH = 0.6;
    let mainVisible = false;
    let lastMostlyVisiblePage = null;
    let isBlurred = null;

    function safePlay() {
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
    }

    function setBlurState(shouldBlur, opts = {}) {
        const { allowUnfreeze = false } = opts;
        if (shouldBlur === isBlurred) return;
        blur.classList.toggle('on', shouldBlur);
        if (shouldBlur) video.pause();
        else if (allowUnfreeze) safePlay();
        isBlurred = shouldBlur;
    }

    function setMenuHidden(hidden) {
        pageMenu.classList.toggle('is-hidden', hidden);
    }

    function updateMenuActive(activeId) {
        if (activeId === 'main_page') {
            setMenuHidden(true);
            return;
        }
        setMenuHidden(false);

        for (const item of menuItems) {
            const isActive = item.targetId === activeId;

            item.p.classList.toggle('menu_text_selected', isActive);
            item.p.classList.toggle('menu_text', !isActive);

            if (item.line) {
                item.line.classList.toggle('text_line_selected', isActive);
                item.line.classList.toggle('text_line', !isActive);
            }
        }
    }

    menuItems.forEach(({ p, targetId }) => {
        p.addEventListener('click', () => {
            const sec = document.getElementById(targetId);
            if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        p.tabIndex = 0;
        p.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            p.click();
            }
        });
    });

    const io = new IntersectionObserver((entries) => {
        for (const e of entries) {
            const mostly = e.isIntersecting && e.intersectionRatio >= THRESH;
            if (e.target === main) {
                mainVisible = mostly;
            } else if (mostly) {
                lastMostlyVisiblePage = e.target;
            }
        }

        const shouldBlur = !mainVisible;
        const allowUnfreeze =
        !shouldBlur &&
        (lastMostlyVisiblePage && lastMostlyVisiblePage.id === 'role_page');

        setBlurState(shouldBlur, { allowUnfreeze });

        const activeId = mainVisible
            ? 'main_page'
            : (lastMostlyVisiblePage ? lastMostlyVisiblePage.id : null);
            if (activeId) updateMenuActive(activeId);
    }, { threshold: [0, THRESH, 1] });

    io.observe(main);
    pages.forEach(sec => io.observe(sec));

    	// one-wheel-per-section, ~0.2s glide
	const snapTargets = [main, ...pages].filter(Boolean).sort((a,b) => a.offsetTop - b.offsetTop);
	let isAnimating = false;
	const ANIM_MS = 200;

	function getCurrentIndex(){
		const y = window.scrollY || document.documentElement.scrollTop || 0;
		let idx = 0, best = Infinity;
		for(let i=0;i<snapTargets.length;i++){
			const d = Math.abs(snapTargets[i].offsetTop - y);
			if(d < best){ best = d; idx = i; }
		}
		return idx;
	}

	function rafScrollTo(targetY, ms = ANIM_MS){
		const startY = window.scrollY || document.documentElement.scrollTop || 0;
		const dist = targetY - startY;
		if(dist === 0) return Promise.resolve();
		isAnimating = true;
		const t0 = performance.now();
		return new Promise((resolve)=>{
			function step(t){
				const p = Math.min(1, (t - t0) / ms);
				const e = p < 0.5 ? 2*p*p : 1 - Math.pow(-2*p + 2, 2) / 2;
				window.scrollTo(0, startY + dist * e);
				if(p < 1) requestAnimationFrame(step);
				else { isAnimating = false; resolve(); }
			}
			requestAnimationFrame(step);
		});
	}

	function snapBy(delta){
		if(isAnimating) return;
		const i = getCurrentIndex();
		const dir = delta > 0 ? 1 : -1;
		let next = i + dir;
		if(next < 0) next = 0;
		if(next > snapTargets.length - 1) next = snapTargets.length - 1;
		const y = snapTargets[next].offsetTop;
		rafScrollTo(y);
	}

	window.addEventListener('wheel', (e)=>{
		if(Math.abs(e.deltaY) < 8) return;
		if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		e.preventDefault();
		snapBy(e.deltaY);
	}, { passive: false });

	window.addEventListener('keydown', (e)=>{
		if(isAnimating) return;
		if(e.key === 'PageDown' || e.key === 'ArrowDown' || e.key === ' '){
			e.preventDefault(); snapBy(1);
		}else if(e.key === 'PageUp' || e.key === 'ArrowUp'){
			e.preventDefault(); snapBy(-1);
		}
	});

    let touchActive = false;
    let touchLocked = false;
    let tStartY = 0;
    let tStartX = 0;

    function onTouchStart(e){
        if(isAnimating) return;
        if(e.touches.length !== 1) return;
        touchActive = true;
        touchLocked = false;
        tStartY = e.touches[0].clientY;
        tStartX = e.touches[0].clientX;
    }

    function onTouchMove(e){
        if(!touchActive || touchLocked) return;
        if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const y = e.touches[0].clientY;
        const x = e.touches[0].clientX;
        const dy = tStartY - y;
        const dx = Math.abs(x - tStartX);
        if(Math.abs(dy) < 24 || dx > 48) return;
        e.preventDefault();
        touchLocked = true;
        snapBy(dy);
    }

    function onTouchEnd(){
        touchActive = false;
        touchLocked = false;
    }

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });

    function mostlyVisible(el) {
        const r = el.getBoundingClientRect();
        return r.top < innerHeight * (1 - THRESH) && r.bottom > innerHeight * THRESH;
    }

    mainVisible = mostlyVisible(main);
    if (!mainVisible) {
        for (const sec of pages) {
            if (mostlyVisible(sec)) { lastMostlyVisiblePage = sec; break; }
        }
    }

    setBlurState(!mainVisible, { allowUnfreeze: mainVisible });
    updateMenuActive(mainVisible ? 'main_page' : (lastMostlyVisiblePage?.id || null));

    const map=[
        ['#team_page .top-row > div:nth-child(1) .card-btn','https://x.com/alvikoreth'],
        ['#team_page .top-row > div:nth-child(2) .card-btn','https://x.com/NullZhara'],
        ['#team_page .top-row > div:nth-child(3) .card-btn','https://x.com/Jull998'],
        ['#team_page .bottom-row > div:nth-child(1) .card-btn','https://x.com/realholderStan'],
        ['#team_page .bottom-row > div:nth-child(2) .card-btn','https://x.com/MLu4ill']
    ];
    map.forEach(([sel,url])=>{
        const btn=document.querySelector(sel);
        if(!btn) return;
        btn.addEventListener('click',e=>{e.preventDefault();window.open(url,'_blank','noopener,noreferrer');});
        btn.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();window.open(url,'_blank','noopener,noreferrer');}});
    });
})();
