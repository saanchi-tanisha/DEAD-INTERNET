// ============================================================
// browser.js: tabs, navigation, drawing pages, search, bookmarks
// ============================================================

const HOME = 'www.deadinternet.home';

const viewport = document.getElementById('viewport');
const addressBar = document.getElementById('address');
const statusBar = document.getElementById('status');
const backBtn = document.getElementById('back');
const forwardBtn = document.getElementById('forward');
const starBtn = document.getElementById('star');
const statsBox = document.getElementById('stats');
const bookmarksBox = document.getElementById('bookmarks');
const tabsBox = document.getElementById('tabs');

const MAX_TABS = 8;
const tabs = [newTabObject()];
let activeTab = 0;
let renderToken = 0;   // stops a slow page load from overwriting a newer one
let pageTimers = [];   // timers owned by the page on screen

function newTabObject() {
  return { stack: [], index: -1, addr: '' };
}

function currentTab() {
  return tabs[activeTab];
}

// ---------- helpers ----------
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function normalize(input) {
  return String(input).trim().toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/+$/, '');
}

function setStatus(text) {
  statusBar.textContent = text;
}

function beep(freq = 880, dur = 0.05, vol = 0.04) {
  if (!soundOn()) return;
  try {
    if (!window.deadAudio) {
      window.deadAudio = new (window.AudioContext || window.webkitAudioContext)();
    }
    const ac = window.deadAudio;
    if (ac.state === 'suspended') ac.resume();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.value = vol;
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch (err) {
    // no sound is fine
  }
}

function announceAchievement(title) {
  beep(1000, 0.12);
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = '★ Achievement: ' + title;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

function addTimer(id) {
  pageTimers.push(id);
}

function clearPageTimers() {
  stopClip();
  pageTimers.forEach(id => { clearInterval(id); clearTimeout(id); });
  pageTimers = [];
}

// ---------- page rules ----------
function pageAllowed(page) {
  if (!page.when) return true;
  const needed = Array.isArray(page.when) ? page.when : [page.when];
  return needed.every(f => hasFlag(f));
}

function timeAllowed(page) {
  if (!page.hours) return true;
  const h = new Date().getHours();
  return h >= page.hours[0] && h < page.hours[1];
}

// ---------- navigation ----------
function go(input) {
  const addr = normalize(input);
  if (!addr) return;
  const tb = currentTab();
  tb.stack = tb.stack.slice(0, tb.index + 1);
  tb.stack.push(addr);
  tb.index = tb.stack.length - 1;
  show(addr);
}

function goBack() {
  const tb = currentTab();
  if (tb.index > 0) {
    tb.index--;
    show(tb.stack[tb.index]);
  }
}

function goForward() {
  const tb = currentTab();
  if (tb.index < tb.stack.length - 1) {
    tb.index++;
    show(tb.stack[tb.index]);
  }
}

// Loads a page after a short "connecting" delay
function show(addr) {
  const tb = currentTab();
  tb.addr = addr;
  addressBar.value = addr;
  updateButtons();
  renderTabs();
  const token = ++renderToken;
  setStatus('Connecting to ' + addr + ' ...');

  setTimeout(() => {
    if (token !== renderToken) return;
    const page = PAGES[addr];
    if (!page || !pageAllowed(page)) {
      state.deadHits++;
      if (state.deadHits >= 10) unlock('lost');
      save();
    } else if (timeAllowed(page)) {
      markVisited(addr);
    }
    draw(addr);
    setStatus('Done');
    updateButtons();
  }, 350);
}

// ---------- tabs ----------
function tabTitle(tb) {
  if (!tb.addr) return 'New Tab';
  const p = PAGES[tb.addr];
  return p ? p.title : tb.addr;
}

function renderTabs() {
  tabsBox.innerHTML = '';
  tabs.forEach((tb, i) => {
    const el = document.createElement('div');
    el.className = 'tab' + (i === activeTab ? ' active' : '');

    const label = document.createElement('span');
    label.textContent = tabTitle(tb).slice(0, 26);
    label.addEventListener('click', () => switchTab(i));

    const x = document.createElement('button');
    x.className = 'tab-x';
    x.textContent = '×';
    x.title = 'Close tab';
    x.addEventListener('click', e => {
      e.stopPropagation();
      closeTab(i);
    });

    el.appendChild(label);
    el.appendChild(x);
    tabsBox.appendChild(el);
  });
}

function switchTab(i) {
  activeTab = i;
  renderToken++;
  clearPageTimers();
  const tb = currentTab();
  renderTabs();
  if (!tb.addr) {
    go(HOME);
    return;
  }
  addressBar.value = tb.addr;
  updateButtons();
  draw(tb.addr);
  setStatus('Done');
  refreshPanels();
}

function newTab() {
  if (tabs.length >= MAX_TABS) {
    setStatus('Too many tabs. Close one first.');
    return;
  }
  tabs.push(newTabObject());
  switchTab(tabs.length - 1);
}

function closeTab(i) {
  if (tabs.length === 1) {
    tabs[0] = newTabObject();
    switchTab(0);
    return;
  }
  tabs.splice(i, 1);
  if (i < activeTab) activeTab--;
  if (activeTab >= tabs.length) activeTab = tabs.length - 1;
  switchTab(activeTab);
}

function updateButtons() {
  const tb = currentTab();
  backBtn.disabled = tb.index <= 0;
  forwardBtn.disabled = tb.index >= tb.stack.length - 1;
  starBtn.textContent = tb.addr && isBookmarked(tb.addr) ? '★' : '☆';
}

// ---------- drawing ----------
function draw(addr) {
  clearPageTimers();
  const page = PAGES[addr];
  if (!page || !pageAllowed(page)) return showDead(addr);
  if (!timeAllowed(page)) return showEarly(page);
  if (page.lock && !hasFlag(page.lock.flag)) return showLock(addr, page);

  if (page.setsFlag) setFlag(page.setsFlag);
  viewport.innerHTML = `<div class="site-name">${escapeHtml(page.site)}</div>${renderBody(addr, page)}`;
  viewport.scrollTop = 0;
  wirePage(addr, page);
  refreshPanels();
}

// Special page types build their own body. Plain pages just use their html.
function renderBody(addr, page) {
  switch (page.type) {
    case 'tuner':        return page.html + tunerHtml();
    case 'whois':        return page.html + whoisHtml();
    case 'cafe':         return page.html + cafeHtml();
    case 'guestbook':    return guestbookHtml(page);
    case 'thread':       return threadHtml(addr, page);
    case 'history':      return page.html + historyHtml();
    case 'achievements': return page.html + achievementsHtml();
    case 'ending':       return page.html + endingHtml();
    default:             return page.html;
  }
}

// Attach buttons and inputs for special pages after they are drawn
function wirePage(addr, page) {
  switch (page.type) {
    case 'tuner':     wireTuner(); break;
    case 'whois':     wireWhois(); break;
    case 'cafe':      wireCafe(); break;
    case 'guestbook': wireGuestbook(); break;
    case 'thread':    wireThread(addr); break;
    case 'ending':    wireEnding(); break;
  }
}

const DEAD_LINES = [
  'Connection timed out.',
  'The server stopped answering.',
  'This page may have moved, or never existed.',
  'Someone removed this on purpose.'
];

function showDead(addr) {
  viewport.innerHTML = `
    <div class="err">
      <h2>THIS WEBSITE IS NO LONGER AVAILABLE.</h2>
      <p>${escapeHtml(addr)}</p>
      <p>${DEAD_LINES[state.deadHits % DEAD_LINES.length]}</p>
      <p>Dead links hit so far: ${state.deadHits}</p>
      <p><a data-go="${HOME}">Return to the start page</a></p>
    </div>`;
  viewport.scrollTop = 0;
}

function showEarly(page) {
  viewport.innerHTML = `
    <div class="err">
      <h2>NOT YET.</h2>
      <p>This page only answers between ${page.hours[0]}:00 and ${page.hours[1]}:00 local time.</p>
      <p><a data-go="${HOME}">Return to the start page</a></p>
    </div>`;
  viewport.scrollTop = 0;
}

function showLock(addr, page) {
  viewport.innerHTML = `
    <div class="site-name">${escapeHtml(page.site)}</div>
    <div class="lock">
      <p>${escapeHtml(page.lock.prompt)}</p>
      <form id="lockform">
        <input id="code" type="password" autocomplete="off">
        <button type="submit">Unlock</button>
      </form>
      <p id="lockerr" class="error"></p>
    </div>`;
  viewport.scrollTop = 0;

  document.getElementById('lockform').addEventListener('submit', e => {
    e.preventDefault();
    const typed = document.getElementById('code').value.trim();
    if (typed === page.lock.password) {
      beep(1320, 0.12);
      setFlag(page.lock.flag);
      show(addr);
    } else {
      beep(180, 0.2, 0.08);
      document.getElementById('lockerr').textContent = 'Access denied.';
    }
  });
}

// ---------- search (only finds pages you have visited) ----------
function runSearch(query) {
  const q = query.trim().toLowerCase();
  if (!q) return;
  clearPageTimers();
  addressBar.value = 'search: ' + q;

  const hits = state.visited.filter(addr =>
    PAGES[addr] && (PAGES[addr].title.toLowerCase().includes(q) || addr.includes(q))
  );

  viewport.innerHTML = `<div class="site-name">Search results</div>` +
    (hits.length
      ? `<ul>${hits.map(a => `<li><a data-go="${escapeHtml(a)}">${escapeHtml(PAGES[a].title)}</a> <i>${escapeHtml(a)}</i></li>`).join('')}</ul>`
      : `<p>No results for "${escapeHtml(q)}".</p>
         <p>Not everything on this internet is indexed. Some pages can only be found by following links.</p>`);
  viewport.scrollTop = 0;
  setStatus('Search complete');
}

// ---------- bookmarks ----------
function isBookmarked(addr) {
  return getBookmarks().some(b => b.addr === addr);
}

function toggleBookmark() {
  const addr = currentTab().addr;
  if (!addr || !PAGES[addr]) return;
  let list = getBookmarks();
  if (list.some(b => b.addr === addr)) {
    list = list.filter(b => b.addr !== addr);
  } else {
    list.push({ addr, title: PAGES[addr].title });
  }
  setBookmarks(list);
  renderBookmarks();
  updateButtons();
}

function renderBookmarks() {
  const list = getBookmarks();
  bookmarksBox.innerHTML = list.length
    ? list.map(b => `<a data-go="${escapeHtml(b.addr)}">${escapeHtml(b.title)}</a>`).join('')
    : '<i>none yet. press ☆ on a page.</i>';
}

// ---------- progress panel ----------
function refreshPanels() {
  refreshStats();
  renderBookmarks();
  updateButtons();
}

function refreshStats() {
  const total = Object.keys(PAGES).length;
  const found = state.visited.filter(a => PAGES[a]).length;
  const achTotal = Object.keys(ACHIEVEMENTS).length;
  const achGot = Object.keys(state.achievements).length;
  statsBox.innerHTML = `
    <p>Pages found: ${found} / ${total}</p>
    <p>Achievements: ${achGot} / ${achTotal}</p>
    <p>Dead links hit: ${state.deadHits}</p>
    <p>Ending: ${hasFlag('ending') ? 'TUNED IN' : '???'}</p>`;
}