(() => {
    document.addEventListener('DOMContentLoaded', () => {
        const btn = document.getElementById('create-btn');
        if (!btn) return;

        btn.addEventListener('click', (e) => {
        if (btn.disabled || btn.classList.contains('is-disabled')) {
            e.preventDefault();
            return;
        }
        const url = btn.dataset.href;
            if (url) window.location.assign(url);
        });
    });

  const video = document.getElementById('bgvid');
  const blur  = document.getElementById('blur-overlay');
  if (!video || !blur) return;

  const savedTime = parseFloat(sessionStorage.getItem('bgvid:t') || 'NaN');
  const savedBlur = sessionStorage.getItem('bgvid:blur') === '1';

  function applyState() {
    // set time once metadata is ready (so duration is known)
    if (!Number.isNaN(savedTime) && Number.isFinite(video.duration)) {
      let t = savedTime % video.duration;
      // avoid seeking exactly to duration end
      if (t >= video.duration - 0.1) t = video.duration - 0.11;
      video.currentTime = t;
    }

    if (savedBlur) {
      blur.classList.add('on'); // same “on” class your CSS uses
      video.pause();
    } else {
      blur.classList.remove('on');
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    }
  }

  if (video.readyState >= 1) applyState();
  else video.addEventListener('loadedmetadata', applyState, { once: true });

  function setupDropdown(btnId, menuId, selectId, placeholderText) {
        const btn = document.getElementById(btnId);
        const menu = document.getElementById(menuId);
        const select = document.getElementById(selectId);
        const wrap = btn.closest('.dropdown');

        function open() { wrap.classList.add('open'); }
        function close() { wrap.classList.remove('open'); }
        function toggle() { wrap.classList.toggle('open'); }

        btn.addEventListener('click', toggle);

        menu.addEventListener('click', e => {
            const li = e.target.closest('li');
            if (!li) return;
            btn.textContent = li.textContent;
            btn.classList.remove('placeholder');
            select.value = li.getAttribute('data-value');
            select.dispatchEvent(new Event('change', { bubbles: true }));
            close();
        });

        document.addEventListener('click', e => {
            if (!wrap.contains(e.target)) close();
        });

        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') close();
        });

        function syncFromSelect() {
            const v = select.value;
            if (!v) {
                btn.textContent = placeholderText;
                btn.classList.add('placeholder');
                return;
            }
            const match = Array.from(menu.querySelectorAll('li')).find(li => li.dataset.value === v);
            btn.textContent = match ? match.textContent : v;
            btn.classList.remove('placeholder');
        }
        syncFromSelect();
        select.addEventListener('change', syncFromSelect);
    }

    document.addEventListener('DOMContentLoaded', () => {
        setupDropdown('cat-btn', 'cat-menu', 'select-category', 'Select a category');
        setupDropdown('dur-btn', 'dur-menu', 'input-duration', 'Select Duration');
    });

    document.addEventListener('DOMContentLoaded', function(){
        const btn = document.getElementById('create-btn');
        const fields = [
            document.getElementById('select-category'),
            document.getElementById('input-amount-tokens'),
            document.getElementById('input-token-price'),
            document.getElementById('input-min-cap'),
            document.getElementById('input-duration')
        ];
        function isEmpty(el){
            return !el || String(el.value).trim() === '';
        }
        function validate(){
            const invalid = fields.some(isEmpty);
            btn.toggleAttribute('disabled', invalid);
            btn.classList.toggle('is-disabled', invalid);
            btn.setAttribute('aria-disabled', invalid ? 'true' : 'false');
        }
        ['input-amount-tokens','input-token-price','input-min-cap'].forEach(id=>{
            const el = document.getElementById(id);
            if(el) el.addEventListener('input', validate);
        });
        ['select-category','input-duration'].forEach(id=>{
            const el = document.getElementById(id);
            if(el) el.addEventListener('change', validate);
        });
        validate();
    });
})();
