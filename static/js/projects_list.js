(() => {
	const video = document.getElementById('bgvid');
	const blur = document.getElementById('blur-overlay');
	if (!video || !blur) return;

	const savedTime = parseFloat(sessionStorage.getItem('bgvid:t') || 'NaN');
	const savedBlur = sessionStorage.getItem('bgvid:blur') === '1';

	function applyState() {
		if (!Number.isNaN(savedTime) && Number.isFinite(video.duration)) {
			let t = savedTime % video.duration;
			if (t >= video.duration - 0.1) t = video.duration - 0.11;
			video.currentTime = t;
		}
		blur.classList.toggle('on', savedBlur);
		if (savedBlur) {
			video.pause();
		} else {
			const p = video.play();
			if (p && p.catch) p.catch(() => {});
		}
	}

	if (video.readyState >= 1) applyState();
	else video.addEventListener('loadedmetadata', applyState, { once: true });

	window.addEventListener('beforeunload', () => {
		try {
			if (video) sessionStorage.setItem('bgvid:t', String(video.currentTime || 0));
			sessionStorage.setItem('bgvid:blur', blur.classList.contains('on') ? '1' : '0');
		} catch {}
	});

	(() => {
        const track = document.querySelector('#content .carousel-track');
        if (!track) return;
        const slides = Array.from(track.querySelectorAll('.form-card'));
        if (!slides.length) return;
        slides.forEach(s => {
            const img = s.querySelector('img');
            if (img) img.draggable = false;
        });
        let index = 0;
        function layout() {
            const n = slides.length;
            if (n === 1) {
                slides[0].className = 'form-card is-center';
                slides[0].style.zIndex = '5';
                return;
            }
            const prev = (index - 1 + n) % n;
            const next = (index + 1) % n;
            slides.forEach((el, i) => {
                el.classList.remove('is-center','is-left','is-right','is-off-left','is-off-right');
                el.style.zIndex = '1';
                if (i === index) {
                    el.classList.add('is-center');
                    el.style.zIndex = '5';
                } else if (i === prev) {
                    el.classList.add('is-left');
                    el.style.zIndex = '3';
                } else if (i === next) {
                    el.classList.add('is-right');
                    el.style.zIndex = '3';
                } else {
                    const dist = (i - index + n) % n;
                    if (dist > n / 2) {
                        el.classList.add('is-off-left');
                        el.style.zIndex = '2';
                    } else {
                        el.classList.add('is-off-right');
                        el.style.zIndex = '2';
                    }
                }
            });
        }
        function goNext() {
            index = (index + 1) % slides.length;
            layout();
        }
        function goPrev() {
            index = (index - 1 + slides.length) % slides.length;
            layout();
        }
        layout();
        track.addEventListener('click', e => {
            const el = e.target.closest('.carousel-prev, .carousel-next');
            if (!el) return;
            el.classList.contains('carousel-prev') ? goPrev() : goNext();
        });

        track.addEventListener('keydown', e => {
            const el = e.target.closest('.carousel-prev, .carousel-next');
            if (!el) return;
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                el.classList.contains('carousel-prev') ? goPrev() : goNext();
            }
        });
        window.addEventListener('keydown', e => {
            if (e.key === 'ArrowRight') goNext();
            else if (e.key === 'ArrowLeft') goPrev();
        });
        let startX = null, pointerId = null;
        track.addEventListener('pointerdown', e => {
            if (e.target.closest('.carousel-prev, .carousel-next')) return;
            startX = e.clientX;
            pointerId = e.pointerId;
            track.setPointerCapture(pointerId);
        });
        track.addEventListener('pointerup', e => {
            if (pointerId !== e.pointerId) return;
            const dx = e.clientX - startX;
            if (Math.abs(dx) > 40) (dx < 0 ? goNext() : goPrev());
            startX = null;
            pointerId = null;
        });
    })();
})();
