document.querySelectorAll('[data-select]').forEach(initSelect);

function initSelect(root) {
    const trigger = root.querySelector('.c-select__trigger');
    const valueEl = root.querySelector('.c-select__value');
    const input   = root.querySelector('input[type="hidden"]');
    const options = [...root.querySelectorAll('.c-select__option')];
    let focusIndex = -1;

    const open = () => {
        root.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        const sel = options.findIndex(o => o.classList.contains('is-selected'));
        setFocus(sel >= 0 ? sel : 0);
    };

    const close = () => {
        root.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        setFocus(-1);
    };

    const toggle = () => root.classList.contains('is-open') ? close() : open();

    function setFocus(i) {
        options.forEach(o => o.classList.remove('is-focused'));
        focusIndex = i;
        if (i >= 0) {
            options[i].classList.add('is-focused');
            options[i].scrollIntoView({ block: 'nearest' });
        }
    }

    function select(option) {
        options.forEach(o => {
            o.classList.remove('is-selected');
            o.setAttribute('aria-selected', 'false');
        });
        option.classList.add('is-selected');
        option.setAttribute('aria-selected', 'true');
        valueEl.textContent = option.textContent;
        input.value = option.dataset.value;
        root.dispatchEvent(new CustomEvent('change', { detail: { value: input.value, text: option.textContent } }));
        close();
        trigger.focus();
    }

    trigger.addEventListener('click', toggle);

    options.forEach((o, i) => {
        o.addEventListener('click', () => select(o));
        o.addEventListener('mouseenter', () => setFocus(i));
    });

    // Клавиатура
    trigger.addEventListener('keydown', e => {
        const isOpen = root.classList.contains('is-open');
        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                isOpen ? setFocus(Math.min(focusIndex + 1, options.length - 1)) : open();
                break;
            case 'ArrowUp':
                e.preventDefault();
                isOpen ? setFocus(Math.max(focusIndex - 1, 0)) : open();
                break;
            case 'Enter':
            case ' ':
                if (isOpen && focusIndex >= 0) { e.preventDefault(); select(options[focusIndex]); }
                break;
            case 'Escape':
            case 'Tab':
                close();
                break;
        }
    });

    // Клик вне селекта
    document.addEventListener('click', e => {
        if (!root.contains(e.target)) close();
    });
}

// Пример: слушаем выбор
// document.querySelector('[data-select]').addEventListener('change', e => {
//     console.log('Выбрано:', e.detail);
// });