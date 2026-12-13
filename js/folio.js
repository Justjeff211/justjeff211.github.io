(() => {
  const trace = document.querySelector('#trace');
  if (trace) {
    const buttons = [...trace.querySelectorAll('.trace-map button')];
    const notes = [...trace.querySelectorAll('article')];
    const region = trace.querySelector('.trace-notes');
    region.setAttribute('aria-atomic','true');
    function select(index) {
      buttons.forEach((button,i) => {
        button.setAttribute('aria-pressed', String(i === index));
        notes[i].hidden = i !== index;
      });
    }
    buttons.forEach((button,i) => button.onclick = () => select(i));
    select(0);
    const expand = trace.querySelector('#expand-map');
    const modal = document.createElement('dialog');
    modal.id = 'map-window';
    modal.setAttribute('aria-label','Stoneage lab explorer');
    if (modal.showModal) {
      document.body.append(modal);
      const marker = document.createComment('map position');
      trace.before(marker);
      expand.hidden = false;
      expand.onclick = () => {
        if (modal.open) return modal.close();
        modal.append(trace);
        expand.textContent = 'Exit full screen ×';
        modal.showModal();
        expand.focus();
      };
      modal.onclose = () => {
        marker.after(trace);
        expand.textContent = 'Full screen ↗';
        expand.focus();
      };
    }
  }
  const list = document.querySelector('#entries');
  if (list) {
    const select = document.createElement('select');
    select.id = 'entries-filter';
    select.setAttribute('aria-label','Filter by journal category');
    select.add(new Option('All categories',''));
    const entries = [...list.children];
    const category = entry => entry.querySelector('span').textContent;
    for (const name of new Set(entries.map(category))) select.add(new Option(name,name));
    select.onchange = () => entries.forEach(entry => {
      entry.hidden = Boolean(select.value && category(entry) !== select.value);
    });
    list.before(select);
  }
})();
