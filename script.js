(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const menu = one('.menu-toggle');
  const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.top')) closeMenu();
  });

  const dialog = one('.cinema');
  if (dialog && dialog.showModal) {
    const video = dialog.querySelector('video');
    all('[data-film]').forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || !video.canPlayType('video/mp4; codecs="avc1.640028"')) return;
      event.preventDefault();
      dialog.showModal();
      video.play().catch(() => { /* Native controls remain available. */ });
    }));
    dialog.addEventListener('close', () => video.pause());
    dialog.addEventListener('click', event => {
      if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
    });
  }

  const input = one('#words');
  if (input) {
    const status = one('#copy-status');
    const original = status.textContent;
    const buttons = all('[data-copy]');
    // Browser counterparts of the three simple conversions shown in this sample.
    function update() {
      const raw = input.value;
      const camel = raw.replace(/[_-]/g, ' ').toLowerCase()
        .replace(/(^|[^\p{L}\p{M}'’])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase())
        .replace(/ /g, '').replace(/^./u, c => c.toLowerCase());
      const slug = raw.replace(/[ _]/g, '-').replace(/[^\p{L}\p{N}\p{M}-]/gu, '')
        .replace(/--/g, '-').replace(/--/g, '-').toLowerCase();
      [raw.toUpperCase(), camel, slug].forEach((value, i) => {
        one('#result' + i).textContent = value;
        buttons[i].disabled = !value;
      });
      status.textContent = original;
    }
    input.addEventListener('input', update);
    one('[data-reset]').addEventListener('click', () => {
      input.value = input.defaultValue;
      input.focus();
      input.select();
      update();
    });
    buttons.forEach(button => button.addEventListener('click', async () => {
      const el = one('#' + button.dataset.copy);
      try {
        await navigator.clipboard.writeText(el.textContent);
        status.textContent = el.previousElementSibling.textContent + ' copied.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(el);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Result selected. Use Copy on your device.';
      }
    }));
    update();

    const list = one('#sample');
    const collator = new Intl.Collator(undefined, {numeric: true});
    function sortList() {
      const items = list.value.split(/\r\n|[\r\n\u2028\u2029]/u).map(s => s.trim()).filter(Boolean);
      one('#result').textContent = [...new Set(items)].sort(collator.compare).join('\n') || 'No items yet';
    }
    list.addEventListener('input', sortList);
    sortList();

    const check = one('#dedup');
    const showStep = () => {
      const picture = one('#flow-preview');
      picture.src = 'assets/studio/screens/' + (check.checked ? 'flow' : 'disabled') + '.webp';
      one('.flow-demo source').srcset = 'assets/studio/screens/' + (check.checked ? 'build' : 'build-off') + '.webp';
      picture.alt = 'The duplicate removal step is ' + (check.checked ? 'enabled' : 'disabled');
      one('#preview-status').textContent = check.checked ?
        'On · The second “Apples” is removed.' : 'Off · Both entries for “Apples” remain.';
    };
    check.addEventListener('change', showStep);
    showStep();
    const tabs = all('[data-panel]');
    const activate = tab => tabs.forEach(button => {
      const selected = tab === button;
      button.setAttribute('aria-pressed', selected);
      button.setAttribute('aria-controls', button.dataset.panel);
      document.getElementById(button.dataset.panel).hidden = !selected;
    });
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', e => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        const next = tabs[(i + (e.key === 'ArrowLeft' ? -1 : 1) + tabs.length) % tabs.length];
        activate(next);
        next.focus();
      });
    });
    activate(tabs[0]);
  }

  const field = one('#query');
  if (field) {
    const filters = all('[data-filter]');
    const examples = all('#examples details');
    const more = one('#more-formats');
    const tally = one('#tally');
    let group = 'All';
    let expanded = false;
    function update() {
      const query = field.value.trim().toLowerCase();
      const limited = !expanded && !query && group === 'All';
      const matches = examples.filter(row => (group === 'All' || row.dataset.group === group) &&
        row.querySelector('summary span').textContent.toLowerCase().includes(query));
      const visible = limited ? matches.slice(0, 8) : matches;
      const initial = visible.some(row => row.open);
      for (const row of examples) {
        row.hidden = !visible.includes(row);
        if (row.hidden) row.open = false;
      }
      if (!initial && visible.length) visible[0].open = true;
      filters.forEach(filter => filter.setAttribute('aria-pressed', filter.dataset.filter === group));
      tally.textContent = (limited ? 'Showing 8 of ' : '') + matches.length + (matches.length === 1 ? ' format' : ' formats');
      more.hidden = !!query || group !== 'All';
      more.textContent = limited ? 'Show all 77 formats' : 'Show fewer formats';
      one('.no-matches').hidden = !!matches.length;
    }
    field.addEventListener('input', update);
    filters.forEach(filter => filter.addEventListener('click', () => {
      group = filter.dataset.filter;
      expanded = group === 'All';
      update();
    }));
    more.addEventListener('click', () => {
      expanded = !expanded;
      update();
      if (!expanded) field.focus();
      else examples[8].querySelector('summary').focus({preventScroll:true});
    });
    one('#clear-filters').addEventListener('click', () => {
      group = 'All';
      field.value = '';
      expanded = true;
      update();
      field.focus();
    });
    update();
  }
  // Open the underlying screenshot, including the active theme or flow state.
  const groups = all('.product, .flow-demo, .prompt, .gallery, .chapter figure');
  if (groups.length && window.HTMLDialogElement?.prototype.showModal) {
    const viewer = document.createElement('dialog');
    viewer.setAttribute('aria-label', 'App screenshots');
    viewer.className = 'viewer';
    viewer.innerHTML = `
      <div class="view-controls">
        <button type="button" data-prev aria-label="Previous screenshot">←</button>
        <span role="status"></span>
        <button type="button" data-next aria-label="Next screenshot">→</button>
        <button type="button" data-dismiss aria-label="Close screenshot" autofocus>×</button>
      </div>
      <div class="canvas"><img alt=""></div>`;
    document.body.append(viewer);
    const canvas = viewer.querySelector('.canvas');
    const shot = viewer.querySelector('img');
    const prev = viewer.querySelector('[data-prev]');
    const next = viewer.querySelector('[data-next]');
    let group, index;
    const activeShots = () => [...group.querySelectorAll('img:not(.key)')];
    const openShot = i => {
      const images = activeShots();
      index = (i + images.length) % images.length;
      const original = images[index];
      const flat = {'app-0': 'night', 'app-1': 'compare', 'app-2': 'json'}[group.parentElement.id];
      shot.src = flat ? 'assets/studio/screens/' + flat + '.webp' : original.currentSrc || original.src;
      shot.alt = original.alt;
      viewer.querySelector('span').textContent = shot.alt;
      prev.hidden = next.hidden = images.length < 2;
      canvas.classList.remove('enlarged');
      if (!viewer.open) viewer.showModal();
      canvas.scrollTo(0, 0);
    };
    viewer.querySelector('[data-dismiss]').addEventListener('click', () => viewer.close());
    prev.addEventListener('click', () => openShot(index - 1));
    next.addEventListener('click', () => openShot(index + 1));
    viewer.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' && !next.hidden) openShot(index + 1);
      if (event.key === 'ArrowLeft' && !prev.hidden) openShot(index - 1);
    });
    viewer.addEventListener('click', event => {
      if (event.target === viewer || event.target === canvas) viewer.close();
      if (event.target === shot) {
        canvas.classList.toggle('enlarged');
        canvas.scrollTo(0, 0);
      }
    });
    for (const figure of groups) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'magnify';
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-label', 'Enlarge app screenshot');
      button.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6 M7 10h6 M10 7v6"/></svg>';
      figure.append(button);
      figure.addEventListener('click', event => {
        group = figure;
        if (!button.contains(event.target)) button.focus({preventScroll: true});
        openShot(Math.max(0, activeShots().indexOf(event.target)));
      });
    }
  }

  const sectionLinks = all('.docnav a');
  if (sectionLinks.length) {
    const follow = () => {
      const current = sectionLinks.filter(a => one(a.hash).getBoundingClientRect().top < innerHeight * .38).pop();
      for (const link of sectionLinks) {
        if (link === (current || sectionLinks[0])) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    };
    window.addEventListener('scroll', follow, {passive: true});
    follow();
  }
})();
