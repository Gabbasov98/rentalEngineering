function initRangeSliders(scope = document) {
    scope.querySelectorAll('[data-range-slider]').forEach(root => {
        if (root.dataset.rsReady) return;          // защита от повторной инициализации
        root.dataset.rsReady = '1';

        const d     = root.dataset;
        const min   = parseFloat(d.min);
        const max   = parseFloat(d.max);
        const step  = parseFloat(d.step) || 1;
        const unit  = d.unit ? ' ' + d.unit : '';
        const start = (d.start ?? String(min)).split(',').map(Number);
        const isRange = start.length > 1;
        const decimals = (String(step).split('.')[1] || '').length;

        // Разметка
        const track = document.createElement('div');
        const labels = document.createElement('div');
        labels.className = 'rs__labels';
        labels.innerHTML = `
      <span>${d.minLabel ?? min + unit}</span>
      <span>${d.maxLabel ?? max + unit}</span>`;
        root.append(track, labels);

        // Скрытые поля для формы
        const inputs = start.map((_, i) => {
            const inp = document.createElement('input');
            inp.type = 'hidden';
            if (d.name) inp.name = isRange ? `${d.name}_${i ? 'max' : 'min'}` : d.name;
            root.append(inp);
            return inp;
        });

        const fmt = {
            to:   v => (+v).toFixed(decimals),
            from: v => parseFloat(v)
        };

        noUiSlider.create(track, {
            start,
            step,
            range: { min, max },
            connect: isRange ? true : false,
            format: fmt,
            tooltips: start.map(() => ({ to: v => fmt.to(v) + unit })),
            keyboardSupport: true
        });

        const handles = track.querySelectorAll('.noUi-handle');
        track.noUiSlider.on('update', (values, handle, unencoded, tap, positions) => {
            values.forEach((v, i) => inputs[i].value = v);
            positions.forEach((p, i) => {
                handles[i].style.setProperty('--tip-left', p + '%');
                handles[i].style.setProperty('--tip-shift', -p + '%');
            });
        });

        // Событие наружу: root.addEventListener('rs:change', e => e.detail)
        track.noUiSlider.on('change', values => {
            root.dispatchEvent(new CustomEvent('rs:change', {
                bubbles: true,
                detail: { name: d.name, values: values.map(Number) }
            }));
        });

        root.slider = track.noUiSlider;            // доступ к API: root.slider.set(...)
    });
}

initRangeSliders();

// Пример: слушаем все слайдеры
document.addEventListener('rs:change', e => console.log(e.detail));


$(".param-filter__show").click(function (){
    $(this).parents(".param-filter").toggleClass("_open");
})

$(document).mouseup( function(e){
    let div = $( ".param-filter" );
    if ( !div.is(e.target)
        && div.has(e.target).length === 0 ) {
        if($(div).hasClass("_open")){
            $(div).removeClass("_open")
        }
    }
});