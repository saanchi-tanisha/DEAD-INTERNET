// ============================================================
// state.js: everything the internet remembers about you
// ============================================================

const SAVE_KEY = 'dead-internet-save';
const BOOKMARK_KEY = 'dead-internet-bookmarks';
const GUESTBOOK_KEY = 'dead-internet-guestbook';
const POSTS_KEY = 'dead-internet-posts';
const SOUND_KEY = 'dead-internet-sound';

const state = {
  flags: {},        // e.g. { visited_radio: true }
  visited: [],      // addresses you have opened, no duplicates
  history: [],      // every visit, newest last: { addr, time }
  deadHits: 0,      // how many dead links you have hit
  achievements: {}, // e.g. { radio: true }
};

const ACHIEVEMENTS = {
  radio:   { title: 'Found the Station',  desc: 'Open Midnight Radio 97.3.' },
  tuned:   { title: 'Right Frequency',    desc: 'Tune the radio until the signal locks.' },
  archive: { title: 'Sealed, Not Locked', desc: 'Open the Signal Archive with the code.' },
  tape:    { title: 'Tape 04',            desc: 'Hear what the last tape says.' },
  signed:  { title: 'Hello, Old Friend',  desc: 'Sign the guestbook.' },
  whois:   { title: 'Who Owns This?',     desc: 'Look up a site you have visited.' },
  chat:    { title: 'Talking to Walls',   desc: 'Say something the cafe wants to hear.' },
  night:   { title: 'Up Late',            desc: 'Open a page that only works after midnight.' },
  lost:    { title: 'Lost Connection',    desc: 'Hit 10 dead links.' },
  ending:  { title: 'Tuned In',           desc: 'Reach Midnight Radio LIVE.' },
};

// Flags that unlock an achievement when they are set
const FLAG_ACHIEVEMENT = {
  visited_radio: 'radio',
  tuned_in: 'tuned',
  archive_open: 'archive',
  found_tape: 'tape',
  signed_guestbook: 'signed',
  whois_used: 'whois',
  cafe_chatted: 'chat',
  night_visit: 'night',
  ending: 'ending',
};

function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      state.flags = saved.flags || {};
      state.visited = saved.visited || [];
      state.history = saved.history || [];
      state.deadHits = saved.deadHits || 0;
      state.achievements = saved.achievements || {};
    }
  } catch (err) {
    console.warn('Could not load saved progress:', err);
  }
}

function save() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

function hasFlag(name) {
  return !!state.flags[name];
}

function setFlag(name) {
  if (state.flags[name]) return;
  state.flags[name] = true;
  save();
  if (FLAG_ACHIEVEMENT[name]) unlock(FLAG_ACHIEVEMENT[name]);
}

function unlock(id) {
  if (!ACHIEVEMENTS[id] || state.achievements[id]) return;
  state.achievements[id] = true;
  save();
  if (typeof announceAchievement === 'function') announceAchievement(ACHIEVEMENTS[id].title);
}

function markVisited(addr) {
  if (!state.visited.includes(addr)) state.visited.push(addr);
  state.history.push({ addr, time: Date.now() });
  if (state.history.length > 200) state.history.shift();
  save();
}

// ---------- small JSON helpers ----------
function readJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value === null ? fallback : value;
  } catch (err) {
    return fallback;
  }
}

function getBookmarks() {
  return readJSON(BOOKMARK_KEY, []);
}

function setBookmarks(list) {
  localStorage.setItem(BOOKMARK_KEY, JSON.stringify(list));
}

function getGuestbook() {
  return readJSON(GUESTBOOK_KEY, []);
}

function addGuestbook(entry) {
  const all = getGuestbook();
  all.push(entry);
  localStorage.setItem(GUESTBOOK_KEY, JSON.stringify(all));
}

function getPosts() {
  return readJSON(POSTS_KEY, []);
}

function addPost(post) {
  const all = getPosts();
  all.push(post);
  localStorage.setItem(POSTS_KEY, JSON.stringify(all));
}

function soundOn() {
  return localStorage.getItem(SOUND_KEY) !== 'off';
}

function setSound(on) {
  localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
}

// Erase everything (sound setting is kept) and reload
function resetAll() {
  [SAVE_KEY, BOOKMARK_KEY, GUESTBOOK_KEY, POSTS_KEY].forEach(k => localStorage.removeItem(k));
  location.reload();
}