(() => {
  // Enhance the complete, readable list only when JavaScript is available.
  document.querySelectorAll('[data-explorer]').forEach(explorer => {
    const tabs = explorer.querySelector('.explorer-tabs');
    const panels = [...explorer.querySelectorAll('.capability-panel')];
    if (!tabs || !panels.length) return;
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Project capabilities');
    const buttons = panels.map((panel, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = 'tab-' + index;
      button.textContent = panel.querySelector('h3').textContent;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', button.id);
      panel.tabIndex = 0;
      tabs.append(button);
      return button;
    });
    const select = (index, focus = false) => {
      buttons.forEach((button, i) => {
        button.setAttribute('aria-selected', String(i === index));
        button.tabIndex = i === index ? 0 : -1;
        panels[i].hidden = i !== index;
      });
      if (focus) buttons[index].focus();
    };
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(index));
      button.addEventListener('keydown', event => {
        const target = {ArrowRight:(index+1)%buttons.length, ArrowLeft:(index+buttons.length-1)%buttons.length, Home:0, End:buttons.length-1}[event.key];
        if (target === undefined) return;
        event.preventDefault();
        select(target, true);
      });
    });
    tabs.hidden = false;
    explorer.classList.add('enhanced');
    select(0);
  });

  const dialog = document.querySelector('#image-view');
  const visuals = [...document.querySelectorAll('[data-zoom]')];
  if (dialog && typeof dialog.showModal === 'function') {
    let index = 0;
    let opener;
    const image = dialog.querySelector('img');
    const controls = dialog.querySelector('.image-controls');
    const show = i => {
      index = (i + visuals.length) % visuals.length;
      image.src = visuals[index].dataset.zoom;
      image.alt = visuals[index].querySelector('img')?.alt || 'Project visual';
      if (controls) controls.querySelector('[data-position]').textContent = (index+1) + ' / ' + visuals.length;
    };
    if (controls) {
      controls.hidden = visuals.length < 2;
      controls.querySelector('[data-prev]').addEventListener('click', () => show(index-1));
      controls.querySelector('[data-next]').addEventListener('click', () => show(index+1));
    }
    visuals.forEach((button, i) => button.addEventListener('click', () => {
      opener = button;
      show(i);
      dialog.showModal();
    }));
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('keydown', event => {
      if (visuals.length < 2) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        show(index + (event.key === 'ArrowLeft' ? -1 : 1));
      }
    });
    dialog.addEventListener('close', () => {
      image.removeAttribute('src');
      opener?.focus();
    });
  } else if (dialog) {
    visuals.forEach(button => button.addEventListener('click', () => window.open(button.dataset.zoom, '_blank', 'noopener')));
  }

  document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      const box = button.closest('.codebox');
      const status = box.querySelector('.copy-status');
      try {
        await navigator.clipboard.writeText(box.querySelector('code').textContent);
        status.textContent = 'Copied to clipboard.';
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(box.querySelector('code'));
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Text selected. Use your copy shortcut.';
      }
    });
  });

  const links = [...document.querySelectorAll('nav a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  if (links.length && sections.every(Boolean)) {
    let pending = false;
    const update = () => {
      pending = false;
      let active = -1, nearest = -Infinity;
      const line = Math.min(window.innerHeight * .3, 240);
      sections.forEach((section, i) => {
        const top = section.getBoundingClientRect().top;
        if (top <= line && top > nearest) { active = i; nearest = top; }
      });
      links.forEach((link, i) => {
        if (i === active) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
    };
    window.addEventListener('scroll', () => {
      if (!pending) { pending = true; requestAnimationFrame(update); }
    }, {passive:true});
    window.addEventListener('resize', update);
    update();
  }
})();
