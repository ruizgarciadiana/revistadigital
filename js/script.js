document.addEventListener('DOMContentLoaded', () => {

  // ===== HAMBURGER MENU =====
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  const overlay = document.querySelector('.mobile-overlay');

  function closeMenu() {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
    overlay.classList.remove('active');
  }

  function openMenu() {
    hamburger.classList.add('active');
    navLinks.classList.add('open');
    overlay.classList.add('active');
  }

  hamburger.addEventListener('click', () => {
    if (navLinks.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  overlay.addEventListener('click', closeMenu);

  // ===== MAGAZINE CONTROLLER =====
  const magazine = new MagazineController();

  // Close menu when clicking a nav link (and navigate to page)
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      closeMenu();
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        magazine.goToSection(href.substring(1));
      }
    });
  });

  // ===== WORD SEARCH (Sopa de Letras) =====
  (function initWordSearch() {
    const gridEl = document.getElementById('ws-grid');
    const wordsEl = document.getElementById('ws-words');
    if (!gridEl || !wordsEl) return;

    const grid = [
      ['T','R','A','B','A','J','A','D','O','R','E','S'],
      ['M','F','L','U','H','K','V','O','B','Q','X','N'],
      ['P','D','R','G','W','A','I','C','Y','M','F','J'],
      ['S','N','X','B','K','T','L','E','H','P','U','Q'],
      ['I','V','H','J','D','M','R','N','W','F','G','B'],
      ['C','Q','Y','L','U','F','X','T','K','D','A','P'],
      ['O','K','B','N','G','R','H','E','M','X','J','L'],
      ['L','W','M','F','X','D','Q','S','P','B','N','V'],
      ['O','H','J','U','S','O','C','I','A','L','E','S'],
      ['G','R','P','K','V','N','B','X','D','H','Y','M'],
      ['O','F','L','D','Q','W','J','N','U','G','K','R'],
      ['S','T','E','R','A','P','E','U','T','A','S','H']
    ];

    const words = [
      { label: 'Docentes',    word: 'DOCENTES',     sr: 0, sc: 7,  er: 7,  ec: 7  },
      { label: 'Psicólogos',  word: 'PSICOLOGOS',   sr: 2, sc: 0,  er: 11, ec: 0  },
      { label: 'Terapeutas',  word: 'TERAPEUTAS',   sr: 11, sc: 1, er: 11, ec: 10 },
      { label: 'Trabajadores',word: 'TRABAJADORES', sr: 0, sc: 0,  er: 0,  ec: 11 },
      { label: 'Sociales',    word: 'SOCIALES',     sr: 8, sc: 4,  er: 8,  ec: 11 }
    ];

    let found = new Set();
    let firstCell = null;

    words.forEach(w => {
      const tag = document.createElement('span');
      tag.className = 'ws-word-tag';
      tag.textContent = w.label;
      tag.dataset.word = w.word;
      wordsEl.appendChild(tag);
    });

    grid.forEach((row, r) => {
      row.forEach((letter, c) => {
        const cell = document.createElement('div');
        cell.className = 'ws-cell';
        cell.textContent = letter;
        cell.dataset.row = r;
        cell.dataset.col = c;
        cell.addEventListener('click', () => onCellClick(r, c, cell));
        gridEl.appendChild(cell);
      });
    });

    function getCells(r1, c1, r2, c2) {
      const cells = [];
      const dr = Math.sign(r2 - r1);
      const dc = Math.sign(c2 - c1);
      const steps = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1));
      for (let i = 0; i <= steps; i++) {
        cells.push({ r: r1 + dr * i, c: c1 + dc * i });
      }
      return cells;
    }

    function isLine(r1, c1, r2, c2) {
      if (r1 === r2) return true;
      if (c1 === c2) return true;
      if (Math.abs(r2 - r1) === Math.abs(c2 - c1)) return true;
      return false;
    }

    function getWord(cellCoords) {
      return cellCoords.map(({ r, c }) => grid[r][c]).join('');
    }

    function cellElement(r, c) {
      return gridEl.querySelector(`[data-row="${r}"][data-col="${c}"]`);
    }

    function clearPreview() {
      gridEl.querySelectorAll('.selected, .preview').forEach(el => {
        if (!el.classList.contains('found')) {
          el.classList.remove('selected', 'preview');
        }
      });
    }

    function onCellClick(r, c, cell) {
      if (cell.classList.contains('found')) return;

      if (!firstCell) {
        clearPreview();
        firstCell = { r, c };
        cell.classList.add('selected');
      } else {
        const r1 = firstCell.r, c1 = firstCell.c;
        const r2 = r, c2 = c;

        if (r1 === r2 && c1 === c2) {
          clearPreview();
          firstCell = null;
          return;
        }

        if (!isLine(r1, c1, r2, c2)) {
          clearPreview();
          firstCell = { r, c };
          cell.classList.add('selected');
          return;
        }

        const coords = getCells(r1, c1, r2, c2);
        const selectedWord = getWord(coords);

        const match = words.find(w =>
          !found.has(w.word) && (w.word === selectedWord || w.word === selectedWord.split('').reverse().join(''))
        );

        if (match) {
          found.add(match.word);
          coords.forEach(({ r: cr, c: cc }) => {
            const el = cellElement(cr, cc);
            el.classList.remove('selected', 'preview');
            el.classList.add('found');
          });
          wordsEl.querySelector(`[data-word="${match.word}"]`).classList.add('found');

          if (found.size === words.length) {
            const msg = document.createElement('div');
            msg.className = 'ws-complete';
            msg.textContent = '¡Encontraste a todos los profesionistas!';
            gridEl.parentElement.appendChild(msg);
          }
        } else {
          clearPreview();
        }

        firstCell = null;
      }
    }
  })();

  // ===== WORD SEARCH 2 (Sopa de Letras – Instituciones) =====
  (function initWordSearch2() {
    const gridEl = document.getElementById('ws2-grid');
    const wordsEl = document.getElementById('ws2-words');
    if (!gridEl || !wordsEl) return;

    const grid = [
      ['D','C','S','P','I','N','O','F','A','E'],
      ['P','A','O','D','S','E','C','I','N','F'],
      ['S','I','F','N','C','O','D','P','A','S'],
      ['N','E','D','S','A','P','I','C','O','F'],
      ['C','O','P','F','N','D','A','S','E','D'],
      ['F','D','A','I','O','C','I','E','P','N'],
      ['A','S','N','C','P','E','D','S','I','O'],
      ['I','P','C','O','S','N','A','D','F','C'],
      ['O','N','D','E','F','A','P','S','I','A'],
      ['E','F','S','A','D','I','C','N','O','F']
    ];

    const words = [
      { label: 'CONADIS', word: 'CONADIS', sr: 0, sc: 1, er: 6, ec: 7 },
      { label: 'SEP',     word: 'SEP',     sr: 2, sc: 0, er: 4, ec: 2 },
      { label: 'DIF',     word: 'DIF',     sr: 7, sc: 7, er: 9, ec: 9 }
    ];

    let found = new Set();
    let firstCell = null;

    words.forEach(w => {
      const tag = document.createElement('span');
      tag.className = 'ws-word-tag';
      tag.textContent = w.label;
      tag.dataset.word = w.word;
      wordsEl.appendChild(tag);
    });

    grid.forEach((row, r) => {
      row.forEach((letter, c) => {
        const cell = document.createElement('div');
        cell.className = 'ws-cell';
        cell.textContent = letter;
        cell.dataset.row = r;
        cell.dataset.col = c;
        cell.addEventListener('click', () => onCellClick(r, c, cell));
        gridEl.appendChild(cell);
      });
    });

    function getCells(r1, c1, r2, c2) {
      const cells = [];
      const dr = Math.sign(r2 - r1);
      const dc = Math.sign(c2 - c1);
      const steps = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1));
      for (let i = 0; i <= steps; i++) {
        cells.push({ r: r1 + dr * i, c: c1 + dc * i });
      }
      return cells;
    }

    function isLine(r1, c1, r2, c2) {
      if (r1 === r2) return true;
      if (c1 === c2) return true;
      if (Math.abs(r2 - r1) === Math.abs(c2 - c1)) return true;
      return false;
    }

    function getWord(cellCoords) {
      return cellCoords.map(({ r, c }) => grid[r][c]).join('');
    }

    function cellElement(r, c) {
      return gridEl.querySelector(`[data-row="${r}"][data-col="${c}"]`);
    }

    function clearPreview() {
      gridEl.querySelectorAll('.selected, .preview').forEach(el => {
        if (!el.classList.contains('found')) {
          el.classList.remove('selected', 'preview');
        }
      });
    }

    function onCellClick(r, c, cell) {
      if (cell.classList.contains('found')) return;

      if (!firstCell) {
        clearPreview();
        firstCell = { r, c };
        cell.classList.add('selected');
      } else {
        const r1 = firstCell.r, c1 = firstCell.c;
        const r2 = r, c2 = c;

        if (r1 === r2 && c1 === c2) {
          clearPreview();
          firstCell = null;
          return;
        }

        if (!isLine(r1, c1, r2, c2)) {
          clearPreview();
          firstCell = { r, c };
          cell.classList.add('selected');
          return;
        }

        const coords = getCells(r1, c1, r2, c2);
        const selectedWord = getWord(coords);

        const match = words.find(w =>
          !found.has(w.word) && (w.word === selectedWord || w.word === selectedWord.split('').reverse().join(''))
        );

        if (match) {
          found.add(match.word);
          coords.forEach(({ r: cr, c: cc }) => {
            const el = cellElement(cr, cc);
            el.classList.remove('selected', 'preview');
            el.classList.add('found');
          });
          wordsEl.querySelector(`[data-word="${match.word}"]`).classList.add('found');

          if (found.size === words.length) {
            const msg = document.createElement('div');
            msg.className = 'ws-complete';
            msg.textContent = '¡Encontraste todas las instituciones!';
            gridEl.parentElement.appendChild(msg);
          }
        } else {
          clearPreview();
        }

        firstCell = null;
      }
    }
  })();

  // ===== PUZZLE (Rompecabezas "SOLUCIONES") =====
  (function initPuzzle() {
    const slotsEl = document.getElementById('puzzle-slots');
    const piecesEl = document.getElementById('puzzle-pieces');
    if (!slotsEl || !piecesEl) return;

    const answer = 'SOLUCIONES';
    const letters = answer.split('');
    const slotValues = new Array(letters.length).fill(null);
    let selectedPieceIndex = null;

    const shuffled = letters.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    letters.forEach((_, i) => {
      const slot = document.createElement('div');
      slot.className = 'puzzle-slot';
      slot.dataset.index = i;
      slot.addEventListener('click', () => onSlotClick(i));
      slotsEl.appendChild(slot);
    });

    shuffled.forEach((letter, i) => {
      const piece = document.createElement('button');
      piece.className = 'puzzle-piece';
      piece.textContent = letter;
      piece.dataset.index = i;
      piece.dataset.letter = letter;
      piece.addEventListener('click', () => onPieceClick(i));
      piecesEl.appendChild(piece);
    });

    function getSlot(i) {
      return slotsEl.querySelector(`[data-index="${i}"]`);
    }

    function getPiece(i) {
      return piecesEl.querySelector(`[data-index="${i}"]`);
    }

    function clearSelection() {
      if (selectedPieceIndex !== null) {
        getPiece(selectedPieceIndex).classList.remove('selected');
      }
      selectedPieceIndex = null;
      slotsEl.querySelectorAll('.target-highlight').forEach(el =>
        el.classList.remove('target-highlight')
      );
    }

    function onPieceClick(pieceIdx) {
      const piece = getPiece(pieceIdx);
      if (piece.classList.contains('used')) return;

      if (selectedPieceIndex === pieceIdx) {
        clearSelection();
        return;
      }

      clearSelection();
      selectedPieceIndex = pieceIdx;
      piece.classList.add('selected');

      slotValues.forEach((val, i) => {
        if (val === null) {
          getSlot(i).classList.add('target-highlight');
        }
      });
    }

    function onSlotClick(slotIdx) {
      const slot = getSlot(slotIdx);

      if (slotValues[slotIdx] !== null && !slot.classList.contains('correct')) {
        const pieceIdx = slotValues[slotIdx];
        const piece = getPiece(pieceIdx);
        piece.classList.remove('used');
        slot.textContent = '';
        slot.classList.remove('filled');
        slotValues[slotIdx] = null;
        clearSelection();
        return;
      }

      if (selectedPieceIndex !== null && slotValues[slotIdx] === null) {
        const pieceIdx = selectedPieceIndex;
        const piece = getPiece(pieceIdx);
        const letter = piece.dataset.letter;

        slotValues[slotIdx] = pieceIdx;
        slot.textContent = letter;
        slot.classList.add('filled');
        piece.classList.add('used');
        clearSelection();

        checkComplete();
      }
    }

    function checkComplete() {
      if (slotValues.some(v => v === null)) return;

      const currentWord = slotValues
        .map(pieceIdx => getPiece(pieceIdx).dataset.letter)
        .join('');

      if (currentWord === answer) {
        slotValues.forEach((_, i) => {
          const slot = getSlot(i);
          slot.classList.remove('filled');
          slot.classList.add('correct');
        });

        const hint = slotsEl.parentElement.querySelector('.puzzle-hint');
        if (hint) hint.style.display = 'none';

        const msg = document.createElement('div');
        msg.className = 'puzzle-complete';
        msg.textContent = '¡Correcto! Los investigadores construyen soluciones';
        slotsEl.parentElement.appendChild(msg);
      }
    }
  })();

  // ===== INTERCEPT ALL ANCHOR LINKS =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        magazine.goToSection(href.substring(1));
      }
    });
  });

});

// ===== MAGAZINE CONTROLLER CLASS =====
function MagazineController() {
  this.pages = document.querySelectorAll('.page');
  this.totalPages = this.pages.length;
  this.currentPage = 0;
  this.isTransitioning = false;

  this.prevBtn = document.querySelector('.mag-arrow--prev');
  this.nextBtn = document.querySelector('.mag-arrow--next');
  this.currentIndicator = document.getElementById('mag-current');
  this.totalIndicator = document.getElementById('mag-total');
  this.navItems = document.querySelectorAll('.nav-links a');

  // Build section-to-page map
  this.sectionMap = {};
  this.pages.forEach((page, i) => {
    const sections = page.querySelectorAll('[id]');
    sections.forEach(sec => {
      this.sectionMap[sec.id] = i;
    });
  });

  this.totalIndicator.textContent = this.totalPages;
  this.updateControls();
  this.activateFadeIns(0);

  // Bind events
  this.prevBtn.addEventListener('click', () => this.prev());
  this.nextBtn.addEventListener('click', () => this.next());

  // Keyboard
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      this.next();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      this.prev();
    }
  });

  // Wheel with debounce — only navigate if page content is not scrollable or at scroll boundary
  let wheelTimeout = null;
  let wheelAccum = 0;
  const WHEEL_THRESHOLD = 80;

  document.addEventListener('wheel', (e) => {
    const activePage = this.pages[this.currentPage];
    const scrollable = activePage.scrollHeight > activePage.clientHeight;

    if (scrollable) {
      const atTop = activePage.scrollTop <= 1;
      const atBottom = activePage.scrollTop + activePage.clientHeight >= activePage.scrollHeight - 1;

      if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atBottom)) {
        // Let the page scroll normally
        wheelAccum = 0;
        return;
      }
    }

    e.preventDefault();
    wheelAccum += e.deltaY;

    if (wheelTimeout) clearTimeout(wheelTimeout);
    wheelTimeout = setTimeout(() => { wheelAccum = 0; }, 200);

    if (Math.abs(wheelAccum) >= WHEEL_THRESHOLD) {
      if (wheelAccum > 0) {
        this.next();
      } else {
        this.prev();
      }
      wheelAccum = 0;
    }
  }, { passive: false });

  // Touch swipe
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;

  document.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchStartTime = Date.now();
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    const dt = Date.now() - touchStartTime;

    // Only trigger if horizontal swipe is dominant and fast enough
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && dt < 500) {
      if (dx < 0) {
        this.next();
      } else {
        this.prev();
      }
    }
  }, { passive: true });
}

MagazineController.prototype.goToPage = function(n) {
  if (n < 0 || n >= this.totalPages || n === this.currentPage || this.isTransitioning) return;

  this.isTransitioning = true;
  const direction = n > this.currentPage ? 'next' : 'prev';
  const oldPage = this.pages[this.currentPage];
  const newPage = this.pages[n];

  // Reset any previous transition classes
  this.pages.forEach(p => {
    p.classList.remove('page--leaving-left', 'page--leaving-right', 'page--entering-left', 'page--entering-right');
  });

  // Position the new page off-screen on the correct side
  if (direction === 'next') {
    newPage.classList.add('page--entering-right');
  } else {
    newPage.classList.add('page--entering-left');
  }

  // Force reflow so the entering position is applied before transition
  newPage.offsetHeight;

  // Remove the entering class and make it active (triggers transition)
  newPage.classList.remove('page--entering-right', 'page--entering-left');
  newPage.classList.add('page--active');

  // Move old page out
  oldPage.classList.remove('page--active');
  if (direction === 'next') {
    oldPage.classList.add('page--leaving-left');
  } else {
    oldPage.classList.add('page--leaving-right');
  }

  // Scroll new page to top
  newPage.scrollTop = 0;

  this.currentPage = n;
  this.updateControls();
  this.activateFadeIns(n);
  this.checkEsquemaFamilia(n);

  // Wait for transition to finish
  const onEnd = () => {
    oldPage.classList.remove('page--leaving-left', 'page--leaving-right');
    this.isTransitioning = false;
    newPage.removeEventListener('transitionend', onEnd);
  };

  newPage.addEventListener('transitionend', onEnd);

  // Safety timeout in case transitionend doesn't fire
  setTimeout(() => {
    oldPage.classList.remove('page--leaving-left', 'page--leaving-right');
    this.isTransitioning = false;
  }, 700);
};

MagazineController.prototype.next = function() {
  this.goToPage(this.currentPage + 1);
};

MagazineController.prototype.prev = function() {
  this.goToPage(this.currentPage - 1);
};

MagazineController.prototype.goToSection = function(sectionId) {
  const pageIndex = this.sectionMap[sectionId];
  if (pageIndex !== undefined) {
    this.goToPage(pageIndex);
  }
};

MagazineController.prototype.updateControls = function() {
  this.currentIndicator.textContent = this.currentPage + 1;
  this.prevBtn.disabled = this.currentPage === 0;
  this.nextBtn.disabled = this.currentPage === this.totalPages - 1;

  // Update nav active state
  this.navItems.forEach(item => item.classList.remove('active'));

  const activePage = this.pages[this.currentPage];
  const sections = activePage.querySelectorAll('[id]');
  sections.forEach(sec => {
    this.navItems.forEach(item => {
      if (item.getAttribute('href') === '#' + sec.id) {
        item.classList.add('active');
      }
    });
  });
};

MagazineController.prototype.activateFadeIns = function(pageIndex) {
  // Reset animations by removing and re-adding the class
  const page = this.pages[pageIndex];
  const fadeEls = page.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right');
  fadeEls.forEach(el => {
    el.style.animation = 'none';
    el.offsetHeight; // trigger reflow
    el.style.animation = '';
  });
};

MagazineController.prototype.checkEsquemaFamilia = function(pageIndex) {
  const page = this.pages[pageIndex];
  const esquemas = page.querySelectorAll('.esquema-animated');
  esquemas.forEach(esquema => {
    esquema.classList.remove('esq-visible');
    esquema.offsetHeight;
    setTimeout(() => {
      esquema.classList.add('esq-visible');
    }, 300);
  });
};
