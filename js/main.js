// ============================================================
// main.js: buttons, keyboard shortcuts, sound, and startup
// ============================================================

function tickClock() {
  const clock = document.getElementById('clock');
  clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function updateSoundButton() {
  document.getElementById('sound').textContent = 'Sound: ' + (soundOn() ? 'on' : 'off');
}

function toggleSound() {
  setSound(!soundOn());
  updateSoundButton();
}

// Downloads the visible page as a .txt file
function savePage() {
  const addr = currentTab().addr;
  const name = (PAGES[addr] ? PAGES[addr].title : 'page')
    .replace(/[^a-z0-9]+/gi, '_')
    .toLowerCase();
  const blob = new Blob([viewport.innerText], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name + '.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  setStatus('Saved ' + a.download);
}

function init() {
  load();

  // Every link with data-go opens in the current tab
  document.addEventListener('click', e => {
    const link = e.target.closest('[data-go]');
    if (link) {
      e.preventDefault();
      beep(700, 0.03, 0.03);
      go(link.dataset.go);
    }
  });

  document.getElementById('back').addEventListener('click', () => { beep(500, 0.03, 0.03); goBack(); });
  document.getElementById('forward').addEventListener('click', () => { beep(500, 0.03, 0.03); goForward(); });
  document.getElementById('home').addEventListener('click', () => go(HOME));
  document.getElementById('go').addEventListener('click', () => go(addressBar.value));
  document.getElementById('star').addEventListener('click', toggleBookmark);
  document.getElementById('newtab').addEventListener('click', newTab);
  document.getElementById('save-page').addEventListener('click', savePage);
  document.getElementById('sound').addEventListener('click', toggleSound);
  document.getElementById('reset').addEventListener('click', () => {
    if (confirm('Erase all progress, bookmarks, guestbook entries, and forum replies?')) resetAll();
  });

  addressBar.addEventListener('keydown', e => {
    if (e.key === 'Enter') go(addressBar.value);
  });

  const searchBox = document.getElementById('search');
  searchBox.addEventListener('keydown', e => {
    if (e.key === 'Enter') runSearch(searchBox.value);
  });

  // Keyboard shortcuts (Alt combos avoid the browser's own shortcuts)
  document.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    const typing = ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName);

    if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); goBack(); }
    else if (e.altKey && e.key === 'ArrowRight') { e.preventDefault(); goForward(); }
    else if (e.altKey && k === 'n') { e.preventDefault(); newTab(); }
    else if (e.altKey && k === 'x') { e.preventDefault(); closeTab(activeTab); }
    else if (e.altKey && k === 'l') { e.preventDefault(); addressBar.focus(); addressBar.select(); }
    else if (e.altKey && k === 'b') { e.preventDefault(); toggleBookmark(); }
    else if (e.key === '/' && !typing) { e.preventDefault(); searchBox.focus(); }
  });

  tickClock();
  setInterval(tickClock, 1000);

  updateSoundButton();
  renderTabs();
  refreshPanels();
  go(HOME);
}

init();