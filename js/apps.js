// ============================================================
// apps.js: the interactive pages (radio tuner, whois, chat cafe,
// guestbook, forum threads, history, achievements)
// ============================================================

// ---------- RADIO TUNER ----------
// Dial values are tenths of a MHz: 973 = 97.3 MHz
const TUNER_MIN = 880;
const TUNER_MAX = 1080;
const TUNER_TARGET = 973;
const TUNER_LOCK_RANGE = 3;   // within 0.3 MHz locks the signal

const TUNER_BROADCAST = [
  'Midnight Radio, 97.3. Good evening.',
  'We have been broadcasting from the same room since 1994.',
  'If you are hearing this, the tapes are still running.',
  'We will be here all night. We always are.',
  'Whoever keeps the tapes should remember the year we went quiet, and where we were tuned.'
];

function tunerHtml() {
  return `
    <div class="tuner">
      <p class="tuner-help">Turn the dial slowly. Listen for the signal.</p>
      <canvas id="static-canvas" width="420" height="90"></canvas>
      <div id="freq" class="freq">88.0 MHz</div>
      <input id="dial" type="range" min="${TUNER_MIN}" max="${TUNER_MAX}" step="1" value="${TUNER_MIN}">
      <div class="scale"><span>88</span><span>98</span><span>108</span></div>
      <p id="signal" class="signal">static</p>
      <div id="broadcast" class="broadcast"></div>
    </div>`;
}

function wireTuner() {
  const canvas = document.getElementById('static-canvas');
  const dial = document.getElementById('dial');
  if (!canvas || !dial) return;

  const freqEl = document.getElementById('freq');
  const signalEl = document.getElementById('signal');
  const broadcastEl = document.getElementById('broadcast');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  let intensity = 1;     // 1 = pure static, 0 = clear
  let locked = false;
  let revealed = false;  // the broadcast only plays once per visit
  let t = 0;

  const paint = () => {
    t++;
    ctx.clearRect(0, 0, W, H);

    if (locked) {
      ctx.strokeStyle = '#7fff9a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 3) {
        const y = H / 2 + Math.sin((x + t * 4) / 16) * (H * 0.28);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else if (intensity > 0.02) {
      const img = ctx.createImageData(W, H);
      const d = img.data;
      const alpha = Math.round(intensity * 255);
      for (let i = 0; i < d.length; i += 4) {
        const v = Math.random() * 255;
        d[i] = v;
        d[i + 1] = v;
        d[i + 2] = v;
        d[i + 3] = alpha;
      }
      ctx.putImageData(img, 0, 0);
    }
  };

  // Plays one voice clip, then calls done(). If the clip is missing or
  // sound is off, it waits a few seconds so the text still reads at a steady pace.
  const playLine = (n, done) => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      done();
    };
    const fallback = () => addTimer(setTimeout(finish, 2500));

    if (!soundOn()) {
      fallback();
      return;
    }

    stopClip();
    const clip = new Audio('sounds/broadcast_' + n + '.mp3');
    window.currentClip = clip;
    clip.addEventListener('ended', finish);
    clip.addEventListener('error', fallback);
    clip.play().catch(fallback);
  };

  // Shows each broadcast line as its clip plays
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    let i = 0;

    const nextLine = () => {
      if (i >= TUNER_BROADCAST.length) {
        const end = document.createElement('p');
        end.textContent = '— signal ends —';
        broadcastEl.appendChild(end);
        return;
      }
      const p = document.createElement('p');
      p.textContent = TUNER_BROADCAST[i];
      broadcastEl.appendChild(p);
      const n = i + 1;
      i++;
      playLine(n, nextLine);
    };

    nextLine();
  };

  const update = () => {
    const v = Number(dial.value);
    const dist = Math.abs(v - TUNER_TARGET);
    freqEl.textContent = (v / 10).toFixed(1) + ' MHz';
    locked = dist <= TUNER_LOCK_RANGE;
    intensity = Math.min(1, dist / 60);

    if (locked) {
      signalEl.textContent = 'LOCK: 97.3 MHz';
      signalEl.className = 'signal locked';
      setFlag('tuned_in');
      reveal();
    } else if (dist <= 15) {
      signalEl.textContent = 'signal growing...';
      signalEl.className = 'signal near';
    } else {
      signalEl.textContent = 'static';
      signalEl.className = 'signal';
    }
  };

  dial.addEventListener('input', update);
  update();
  addTimer(setInterval(paint, 60));
}

// ---------- WHOIS LOOKUP ----------
const WHOIS = {
  'midnight-radio.net': {
    registrant: 'M. Vance',
    created: '1994',
    status: 'Renewed every year until 1998. Then nobody renewed it. Then someone did.',
    admin: 'wren_77'
  },
  'deadboards.net': {
    registrant: 'tuner_kid',
    created: '2001',
    status: 'Last renewed 2003.',
    admin: 'tuner_kid'
  },
  'signal-archive.org': {
    registrant: 'Signal Archive Trust',
    created: '1999',
    status: 'Active. Access codes are set by the archivist.',
    admin: 'archivist'
  },
  'echo-cafe.com': {
    registrant: 'A. Mercer',
    created: '1998',
    status: 'Active. The admin panel is at www.echo-cafe.com/admin. The owner never linked to it.',
    admin: 'alex'
  },
  'weather-of-nowhere.net': {
    registrant: 'nobody listed',
    created: '1996',
    status: 'Renewed quietly, every year.',
    admin: 'unknown'
  },
  'oldfriends-guestbook.net': {
    registrant: 'Dana Ruiz',
    created: '1997',
    status: 'Active. Entries are kept forever.',
    admin: 'dana'
  }
};

function siteOf(addr) {
  return addr.replace(/^www\./, '').split('/')[0];
}

function whoisHtml() {
  return `
    <p>Type a domain you have visited, like midnight-radio.net.</p>
    <form id="whoisform">
      <input id="whoisinput" placeholder="domain, e.g. echo-cafe.com" autocomplete="off">
      <button type="submit">Look up</button>
    </form>
    <div id="whois-out"></div>`;
}

function wireWhois() {
  const form = document.getElementById('whoisform');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const key = siteOf(normalize(document.getElementById('whoisinput').value));
    const out = document.getElementById('whois-out');
    const rec = WHOIS[key];
    const visited = state.visited.some(a => siteOf(a) === key);

    if (!rec) {
      out.innerHTML = `<p class="error">No record for "${escapeHtml(key)}".</p>`;
      return;
    }
    if (!visited) {
      out.innerHTML = `<p class="error">No cached record. Visit ${escapeHtml(key)} first.</p>`;
      return;
    }

    setFlag('whois_used');
    out.innerHTML = `
      <table class="whois">
        <tr><th>Domain</th><td>${escapeHtml(key)}</td></tr>
        <tr><th>Registrant</th><td>${escapeHtml(rec.registrant)}</td></tr>
        <tr><th>Created</th><td>${escapeHtml(rec.created)}</td></tr>
        <tr><th>Status</th><td>${escapeHtml(rec.status)}</td></tr>
        <tr><th>Admin contact</th><td>${escapeHtml(rec.admin)}</td></tr>
      </table>`;
  });
}

// ---------- ECHO CAFE (CHATBOT) ----------
const CAFE_RULES = [
  { match: /\b(hi|hello|hey)\b/, reply: 'Welcome to Echo Cafe. The coffee is always hot, and nobody ever leaves.', flag: null },
  { match: /\b(tape|tapes|archive)\b/, reply: 'The tapes are sealed. Whoever knows the year we went quiet, and where we were tuned, can open them.', flag: 'cafe_chatted' },
  { match: /\b(dial|frequency|radio|97)\b/, reply: '97.3 is the only signal that never really went off the air. Have you tried tuning it yourself?', flag: 'cafe_chatted' },
  { match: /\b(live|ending|go)\b/, reply: 'Not yet. Go on air first. The station needs a listener.', flag: null },
  { match: /\b(who|owner|alex)\b/, reply: 'I am the cafe. The owner keeps a record of the domain. Look it up if you want a name.', flag: null },
];

const CAFE_FALLBACK = [
  'Interesting. Tell me more.',
  'The static agrees with you.',
  'Say that again, slower.',
  'I have heard that before. Not from you, though.'
];

function cafeHtml() {
  return `
    <div class="chat" id="chatlog">
      <div class="bot">Echo: Pull up a chair. What would you like to talk about?</div>
    </div>
    <form id="chatform">
      <input id="chatinput" maxlength="120" placeholder="say something" autocomplete="off">
      <button type="submit">Send</button>
    </form>`;
}

function wireCafe() {
  const form = document.getElementById('chatform');
  const log = document.getElementById('chatlog');
  const input = document.getElementById('chatinput');
  if (!form || !log || !input) return;

  input.focus();

  const addLine = (cls, who, text) => {
    const d = document.createElement('div');
    d.className = cls;
    d.textContent = who + ': ' + text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    addLine('me', 'You', text);

    const rule = CAFE_RULES.find(r => r.match.test(text.toLowerCase()));
    if (rule && rule.flag) setFlag(rule.flag);
    const reply = rule
      ? rule.reply
      : CAFE_FALLBACK[Math.floor(Math.random() * CAFE_FALLBACK.length)];

    addTimer(setTimeout(() => {
      if (!document.getElementById('chatlog')) return;
      addLine('bot', 'Echo', reply);
    }, 500));
  });
}

// ---------- GUESTBOOK ----------
function guestbookHtml(page) {
  const entries = getGuestbook();

  const dana = hasFlag('signed_guestbook')
    ? `<div class="post"><b>Dana</b> <i>just now</i>
         <p>Oh. Hi. I thought nobody still signed this. The cafe down the road was Alex's.
            If you want to know who is really talking to you, look up who runs it.</p>
       </div>`
    : '';

  const list = entries.map(en => `
      <div class="gb-entry">
        <b>${escapeHtml(en.name)}</b> <i>${escapeHtml(en.date)}</i>
        <p>${escapeHtml(en.msg)}</p>
      </div>`).join('') || '<p><i>Nobody has signed this yet.</i></p>';

  return `
    ${page.html}
    ${dana}
    ${list}
    <h3>Sign the guestbook</h3>
    <form id="gbform">
      <input id="gbname" maxlength="20" placeholder="name">
      <textarea id="gbmsg" maxlength="200" placeholder="say something"></textarea>
      <button type="submit">Sign</button>
    </form>`;
}

function wireGuestbook() {
  const form = document.getElementById('gbform');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('gbname').value.trim() || 'anonymous';
    const msg = document.getElementById('gbmsg').value.trim();
    if (!msg) return;

    addGuestbook({ name, msg, date: new Date().toLocaleDateString() });
    beep(660, 0.08);
    setFlag('signed_guestbook');
    draw(currentTab().addr);
  });
}

// ---------- FORUM THREADS (replies saved in the browser) ----------
const GHOST_REPLIES = [
  'you are not the first to say that.',
  'we all tried that. we all got the same answer.',
  'nice to see a new name here. they never stay long.',
  'the cafe remembers everyone who types the word tape.'
];

function threadHtml(addr, page) {
  const mine = getPosts().filter(p => p.thread === addr);
  const list = mine.map(p => `
      <div class="post">
        <b>${escapeHtml(p.name)}</b> <i>${escapeHtml(p.date)}</i>
        <p>${escapeHtml(p.msg)}</p>
      </div>`).join('');

  return `
    ${page.html}
    ${list}
    <h3>Reply</h3>
    <form id="threadform">
      <input id="thname" maxlength="20" placeholder="name">
      <textarea id="thmsg" maxlength="300" placeholder="your reply"></textarea>
      <button type="submit">Post reply</button>
    </form>`;
}

function wireThread(addr) {
  const form = document.getElementById('threadform');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('thname').value.trim() || 'anonymous';
    const msg = document.getElementById('thmsg').value.trim();
    if (!msg) return;

    addPost({ thread: addr, name, msg, date: new Date().toLocaleDateString() });
    beep(700, 0.06);
    draw(addr);

    // A forum regular answers a moment later, if you're still on this page
    addTimer(setTimeout(() => {
      if (currentTab().addr !== addr) return;
      const reply = GHOST_REPLIES[msg.length % GHOST_REPLIES.length];
      addPost({ thread: addr, name: 'ghost_user_4471', msg: reply, date: new Date().toLocaleDateString() });
      draw(addr);
    }, 1200));
  });
}

// ---------- HISTORY ----------
function historyHtml() {
  const list = [...state.history].reverse().slice(0, 60);
  if (!list.length) return '<p><i>Nothing yet. Go somewhere.</i></p>';

  return '<ul class="history">' + list.map(h => {
    const p = PAGES[h.addr];
    const when = new Date(h.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `<li><a data-go="${escapeHtml(h.addr)}">${escapeHtml(p ? p.title : h.addr)}</a> <i>${when}</i></li>`;
  }).join('') + '</ul>';
}

// ---------- ACHIEVEMENTS ----------
function achievementsHtml() {
  const ids = Object.keys(ACHIEVEMENTS);
  const got = ids.filter(id => state.achievements[id]).length;

  const rows = ids.map(id => {
    const a = ACHIEVEMENTS[id];
    const ok = !!state.achievements[id];
    return `
      <div class="ach ${ok ? 'got' : ''}">
        <b>${ok ? '★ ' + escapeHtml(a.title) : '??? locked'}</b>
        <p>${ok ? escapeHtml(a.desc) : 'Keep exploring.'}</p>
      </div>`;
  }).join('');

  return `<p>${got} / ${ids.length} unlocked</p>${rows}`;
}

// ---------- AUDIO HELPERS ----------
function stopClip() {
  if (window.currentClip) {
    window.currentClip.pause();
    window.currentClip = null;
  }
}

// ---------- PROGRESS REPORT ----------
function buildReport() {
  const achIds = Object.keys(ACHIEVEMENTS);
  const got = achIds.filter(id => state.achievements[id]);
  const total = Object.keys(PAGES).length;
  const found = state.visited.filter(a => PAGES[a]).length;

  const clues = [
    ['Found the station', hasFlag('visited_radio')],
    ['Tuned the dial to 97.3', hasFlag('tuned_in')],
    ['Read the forgotten broadcast', hasFlag('knows_archive')],
    ['Read the forum thread', hasFlag('read_thread')],
    ['Opened the Signal Archive', hasFlag('archive_open')],
    ['Heard Tape 04', hasFlag('found_tape')],
    ['Reached the live station', hasFlag('ending')]
  ];

  let rank;
  if (got.length >= 9) rank = 'LEGEND OF THE DEAD WEB';
  else if (got.length >= 6) rank = 'SIGNAL KEEPER';
  else if (got.length >= 3) rank = 'LISTENER';
  else rank = 'DRIFTER';

  return {
    achIds,
    got,
    total,
    found,
    clues,
    clueDone: clues.filter(c => c[1]).length,
    rank,
    dead: state.deadHits
  };
}

function reportText() {
  const r = buildReport();
  return [
    'DEAD INTERNET: my report',
    'Rank: ' + r.rank,
    'Achievements: ' + r.got.length + ' / ' + r.achIds.length,
    'Story beats: ' + r.clueDone + ' / ' + r.clues.length,
    'Pages found: ' + r.found + ' / ' + r.total,
    'Dead links hit: ' + r.dead
  ].join('\n');
}

function endingHtml() {
  const r = buildReport();

  const clueRows = r.clues.map(c =>
    `<li>${c[1] ? '✔' : '✘'} ${escapeHtml(c[0])}</li>`
  ).join('');

  const achRows = r.achIds.map(id => {
    const ok = !!state.achievements[id];
    return `<li>${ok ? '★ ' + escapeHtml(ACHIEVEMENTS[id].title) : '☐ ???'}</li>`;
  }).join('');

  return `
    <div class="ending">
      <h2>SIGNAL COMPLETE</h2>
      <p class="rank">${r.rank}</p>
      <p>${r.got.length} / ${r.achIds.length} achievements &middot;
         ${r.clueDone} / ${r.clues.length} story beats &middot;
         ${r.found} / ${r.total} pages found &middot;
         ${r.dead} dead links hit</p>
      <h3>Story</h3>
      <ul>${clueRows}</ul>
      <h3>Achievements</h3>
      <ul>${achRows}</ul>
      <p>The station went dark a long time ago. You found where it went, and you turned it back on. Somewhere, someone is still listening.</p>
      <button id="copyreport">Copy my report</button>
      <p id="copystatus"><i>To play again, press "Erase this internet" in the sidebar.</i></p>
    </div>`;
}

function wireEnding() {
  const btn = document.getElementById('copyreport');
  const msg = document.getElementById('copystatus');
  if (!btn) return;

  btn.addEventListener('click', () => {
    navigator.clipboard.writeText(reportText()).then(
      () => { msg.textContent = 'Report copied. Paste it anywhere you like.'; },
      () => { msg.textContent = 'Could not copy. Select the text above instead.'; }
    );
  });
}