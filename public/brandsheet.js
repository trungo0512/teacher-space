(function () {
  const root = document.documentElement;
  const gridButtons = document.querySelectorAll('.grid-btn[data-grid]');
  const statusText = document.getElementById('grid-status-text');

  const gridLabels = {
    '0.04': 'Đang bật: 4% · Nét mảnh 1px',
    '0': 'Đã tắt ô caro · Nền trơn'
  };

  function setGridAlpha(alpha) {
    root.style.setProperty('--grid-alpha', alpha);
    gridButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.grid === alpha);
    });
    if (statusText && gridLabels[alpha]) {
      statusText.textContent = gridLabels[alpha];
    }
  }

  gridButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setGridAlpha(btn.dataset.grid);
    });
  });

  // 5-Palette Switcher (Light: Lucky Charm, 1, 2 | Dark: 3, 4)
  const palettes = {
    brand: {
      note: 'LUCKY CHARM (LIGHT) · ROYAL BLUE + IMPACT RED',
      paperName: 'Giấy trắng ngà ấm',
      paperHex: '#FAF8F2',
      inkName: 'Mực đen than chì',
      inkHex: '#1C1B19',
      mutedName: 'Mực xám ấm phụ',
      mutedHex: '#78736A',
      emName: 'Royal Blue',
      emHex: '#00338D',
      accName: 'Impact Red',
      accHex: '#C60C30',
      hlHex: 'rgba(255, 218, 68, 0.78)'
    },
    '1': {
      note: 'SUMMER VIBE (LIGHT) · TANGERINE + LAGOON TEAL',
      paperName: 'Mint Ivory (Sunlit)',
      paperHex: '#F6FBF9',
      inkName: 'Deep Palm Charcoal',
      inkHex: '#0F2926',
      mutedName: 'Seafoam Slate',
      mutedHex: '#54736E',
      emName: 'Tangerine Pop',
      emHex: '#FF5722',
      accName: 'Lagoon Teal',
      accHex: '#00838F',
      hlHex: 'rgba(255, 214, 48, 0.80)'
    },
    '2': {
      note: 'DEEP LAKE (LIGHT) · DEEP LAKE BLUE #1C4066 + STEPPE YELLOW #C4A654 + GLACIER ICE #9CBFD6',
      paperName: 'Glacier Mist',
      paperHex: '#F2F7FA',
      inkName: 'Granite Black',
      inkHex: '#2B2E36',
      mutedName: 'Lake Slate',
      mutedHex: '#53667A',
      emName: 'Steppe Yellow',
      emHex: '#C4A654',
      accName: 'Deep Lake Blue',
      accHex: '#1C4066',
      hlHex: '#9CBFD6 (Glacier Ice)'
    },
    '3': {
      note: 'STARRY NIGHT (DARK) · NAVY BLUE + GOLDEN YELLOW #F4B400 + SKY BLUE #D0E3FF',
      paperName: 'Navy Blue (Dark)',
      paperHex: '#0D1B2A',
      inkName: 'Crisp White',
      inkHex: '#F2F3F3',
      mutedName: 'Venus',
      mutedHex: '#BAD6EB',
      emName: 'Golden Yellow',
      emHex: '#F4B400',
      accName: 'Sky Blue',
      accHex: '#D0E3FF',
      hlHex: 'rgba(244, 180, 0, 0.46)'
    },
    '4': {
      note: 'NEON TOKYO (DARK) · ELECTRIC NEON BLUE + CYBER PINK',
      paperName: 'Midnight Obsidian',
      paperHex: '#090B14',
      inkName: 'Ice White',
      inkHex: '#EEF4FF',
      mutedName: 'Cyber Slate',
      mutedHex: '#8B9BBF',
      emName: 'Electric Neon Blue',
      emHex: '#00D4FF',
      accName: 'Cyber Tokyo Pink',
      accHex: '#FF2E88',
      hlHex: 'rgba(0, 212, 255, 0.42)'
    }
  };

  const paletteButtons = document.querySelectorAll('.grid-btn[data-palette]');
  const els = {
    note: document.getElementById('palette-summary-note'),
    paperName: document.getElementById('sw-paper-name'),
    paperHex: document.getElementById('sw-paper-hex'),
    inkBox: document.getElementById('sw-ink-box'),
    inkName: document.getElementById('sw-ink-name'),
    inkHex: document.getElementById('sw-ink-hex'),
    mutedBox: document.getElementById('sw-muted-box'),
    mutedName: document.getElementById('sw-muted-name'),
    mutedHex: document.getElementById('sw-muted-hex'),
    emBox: document.getElementById('sw-emphasis-box'),
    emName: document.getElementById('sw-emphasis-name'),
    emHex: document.getElementById('sw-emphasis-hex'),
    accBox: document.getElementById('sw-accent-box'),
    accName: document.getElementById('sw-accent-name'),
    accHex: document.getElementById('sw-accent-hex'),
    hlHex: document.getElementById('sw-hl-hex')
  };

  function setPalette(key) {
    const p = palettes[key] || palettes.brand;
    if (key === 'brand') {
      root.removeAttribute('data-palette');
    } else {
      root.setAttribute('data-palette', key);
    }

    if (els.note) els.note.textContent = p.note;
    if (els.paperName) els.paperName.textContent = p.paperName;
    if (els.paperHex) els.paperHex.textContent = p.paperHex;
    if (els.inkBox) els.inkBox.style.backgroundColor = p.inkHex;
    if (els.inkName) els.inkName.textContent = p.inkName;
    if (els.inkHex) els.inkHex.textContent = p.inkHex;
    if (els.mutedBox) els.mutedBox.style.backgroundColor = p.mutedHex;
    if (els.mutedName) els.mutedName.textContent = p.mutedName;
    if (els.mutedHex) els.mutedHex.textContent = p.mutedHex;
    if (els.emBox) els.emBox.style.backgroundColor = p.emHex;
    if (els.emName) els.emName.textContent = p.emName;
    if (els.emHex) els.emHex.textContent = p.emHex;
    if (els.accBox) els.accBox.style.backgroundColor = p.accHex;
    if (els.accName) els.accName.textContent = p.accName;
    if (els.accHex) els.accHex.textContent = p.accHex;
    if (els.hlHex) els.hlHex.textContent = p.hlHex;

    paletteButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.palette === key);
    });
  }

  paletteButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setPalette(btn.dataset.palette);
    });
  });

  // Highlighter sweep animation with gentle stagger
  const highlights = Array.from(document.querySelectorAll('.hl'));
  let hlTimers = [];

  function playHighlights() {
    hlTimers.forEach((id) => clearTimeout(id));
    hlTimers = [];

    highlights.forEach((el) => {
      el.classList.remove('hl-active');
      el.classList.add('hl-reset');
    });

    // Force reflow so transition resets cleanly to 0%
    void document.body.offsetWidth;

    requestAnimationFrame(() => {
      highlights.forEach((el, index) => {
        el.classList.remove('hl-reset');
        const timer = setTimeout(() => {
          el.classList.add('hl-active');
        }, 90 + index * 140);
        hlTimers.push(timer);
      });
    });
  }

  const replayBtn = document.getElementById('btn-replay-hl');
  if (replayBtn) {
    replayBtn.addEventListener('click', playHighlights);
  }

  // Play once on initial load after fonts settle
  if (document.readyState === 'complete') {
    setTimeout(playHighlights, 220);
  } else {
    window.addEventListener('load', () => {
      setTimeout(playHighlights, 220);
    });
  }
})();
