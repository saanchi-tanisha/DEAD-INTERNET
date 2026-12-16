// ============================================================
// sites.js: every page on the fictional internet
//
// Fields for each page:
//   site      name shown at the top of the page
//   title     used in bookmarks, search, history, and tabs
//   html      page content (links use data-go="address")
//   type      special pages: tuner, whois, cafe, guestbook,
//             thread, history, achievements
//   when      a flag name, or a list of flag names, that must all be set
//   setsFlag  flag set when the page is opened
//   lock      password gate: { flag, password, prompt }
//   hours     [from, to] local hours the page works, 24-hour clock
//   ending    true for the final page
//
// Addresses that are missing or still locked show the dead page.
// To add a page, copy any block, give it a new address, and link to it.
// ============================================================

const PAGES = {

  // ---------- START & SYSTEM PAGES ----------
  'www.deadinternet.home': {
    site: 'Start Page', title: 'Start Page',
    html: `
      <h1>DEAD INTERNET</h1>
      <p>Welcome. Everything here is still online, probably.</p>
      <h3>Directory</h3>
      <ul>
        <li><a data-go="www.midnight-radio.net">Midnight Radio 97.3</a></li>
        <li><a data-go="www.deadboards.net">DeadBoards: community forum</a></li>
        <li><a data-go="www.echo-cafe.com">Echo Cafe: chat with the walls</a></li>
        <li><a data-go="www.oldfriends-guestbook.net">Old Friends Guestbook</a></li>
        <li><a data-go="www.weather-of-nowhere.net">Weather of Nowhere</a></li>
        <li><a data-go="www.signal-archive.org">Signal Archive</a></li>
        <li><a data-go="www.whois-lookup.net">Whois Lookup: who owns this?</a></li>
      </ul>
      <p><i>Tip: type an address, follow links, or search the pages you have visited. Alt+N opens a new tab.</i></p>
    `
  },

  'www.deadinternet.history': {
    site: 'History', title: 'History', type: 'history',
    html: '<h1>History</h1><p>Every page you have opened, newest first.</p>'
  },

  'www.deadinternet.achievements': {
    site: 'Achievements', title: 'Achievements', type: 'achievements',
    html: '<h1>Achievements</h1><p>Some of these only unlock if you look in unusual places.</p>'
  },

  // ---------- MIDNIGHT RADIO ----------
  'www.midnight-radio.net': {
    site: 'Midnight Radio 97.3', title: 'Midnight Radio 97.3',
    setsFlag: 'visited_radio',
    html: `
      <h1>MIDNIGHT RADIO 97.3</h1>
      <p>Broadcasting from nowhere since 1994.</p>
      <p>Tonight: static, static, and a man reading the weather for a city that doesn't exist.</p>
      <ul>
        <li><a data-go="www.midnight-radio.net/tuner">Tune the dial</a></li>
        <li><a data-go="www.midnight-radio.net/requests">Song requests</a></li>
        <li><a data-go="www.midnight-radio.net/forgotten">Forgotten broadcasts</a></li>
        <li><a data-go="www.midnight-radio.net/late">The late show (after midnight only)</a></li>
        <li><a data-go="www.midnight-radio.net/live">LIVE</a></li>
      </ul>
    `
  },

  'www.midnight-radio.net/tuner': {
    site: 'Midnight Radio 97.3', title: 'Tune the dial', type: 'tuner',
    html: '<h1>Tune the dial</h1><p>Old radios drifted. You have to find the signal by ear.</p>'
  },

  'www.midnight-radio.net/requests': {
    site: 'Midnight Radio 97.3', title: 'Song requests',
    html: `
      <h1>Song requests</h1>
      <p><b>Dana, 1996:</b> please play the song from the end of the tape. You know the one.</p>
      <p><b>Mike, 1997:</b> play anything but the static one.</p>
      <p><b>(no name, no date):</b> we can hear you typing.</p>
      <p><a data-go="www.midnight-radio.net">Back to the station</a></p>
    `
  },

  'www.midnight-radio.net/forgotten': {
    site: 'Midnight Radio 97.3', title: 'Forgotten broadcasts',
    setsFlag: 'knows_archive',
    html: `
      <h1>Forgotten broadcasts</h1>
      <p>Transcript, archived from tape 2 of 9.</p>
      <blockquote>"This is 97.3, the frequency nobody tunes into anymore. Our last live broadcast went out in 1998. After that the tapes stopped, but the signal didn't."</blockquote>
      <p>The full tapes are sealed at <a data-go="www.signal-archive.org">the Signal Archive</a>.</p>
      <p>Listeners still argue about this on <a data-go="www.deadboards.net">DeadBoards</a>.</p>
    `
  },

  'www.midnight-radio.net/late': {
    site: 'Midnight Radio 97.3', title: 'The late show',
    hours: [0, 4],
    setsFlag: 'night_visit',
    html: `
      <h1>The late show</h1>
      <p>The host reads listener mail to an empty city. Nobody has called in for years.</p>
      <blockquote>"After midnight the dial stays on 97.3. Nobody remembers changing it."</blockquote>
      <p><a data-go="www.midnight-radio.net">Back to the station</a></p>
    `
  },

  'www.midnight-radio.net/live': {
    site: 'Midnight Radio 97.3 LIVE', title: 'Midnight Radio LIVE', type: 'ending',
    when: ['found_tape', 'tuned_in'],
    setsFlag: 'ending',
    ending: true,
    html: `
      <h1>LIVE</h1>
      <p>Signal: strong. Listeners: 1.</p>
      <p>We can hear you.</p>
      <p>Thank you for tuning in.</p>
    `
  },

  // ---------- DEADBOARDS (FORUM) ----------
  'www.deadboards.net': {
    site: 'DeadBoards', title: 'DeadBoards',
    html: `
      <h1>DeadBoards</h1>
      <p>Community forum. Last active: 2003.</p>
      <ul>
        <li><a data-go="www.deadboards.net/thread/17">Has anyone seen midnight radio go dark?</a> (14 replies)</li>
        <li><a data-go="www.deadboards.net/thread/22">Is the cafe still open?</a> (6 replies)</li>
        <li>Best dial-up sounds, ranked (3 replies)</li>
        <li>Does anyone still have a working Zip drive? (0 replies)</li>
      </ul>
    `
  },

  'www.deadboards.net/thread/17': {
    site: 'DeadBoards', title: 'Has anyone seen midnight radio go dark?', type: 'thread',
    when: 'knows_archive',
    setsFlag: 'read_thread',
    html: `
      <h1>Has anyone seen midnight radio go dark?</h1>
      <div class="post"><b>tuner_kid</b>: My dad says it went silent in 1998 and never came back. But the frequency still buzzes at night.</div>
      <div class="post"><b>wren_77</b>: I tried the archive. It wants a code. Not random. It's the year the station stopped, then the frequency, no spaces.</div>
      <div class="post"><b>ghost_user_4471</b>: I tried that. It didn't work for me. Try again.</div>
      <div class="post"><b>wren_77</b>: did you use the frequency with the dot?</div>
      <div class="post"><b>ghost_user_4471</b>: thanks, wren. you are very helpful. we are all very helpful here.</div>
      <p><a data-go="www.deadboards.net">Back to the boards</a></p>
    `
  },

  'www.deadboards.net/thread/22': {
    site: 'DeadBoards', title: 'Is the cafe still open?', type: 'thread',
    when: 'cafe_visited',
    html: `
      <h1>Is the cafe still open?</h1>
      <div class="post"><b>cafe_fan</b>: I went in last week and the bot knew my name. I never told it my name.</div>
      <div class="post"><b>wren_77</b>: It learns what you type. Don't say the tape word if you want to leave.</div>
      <div class="post"><b>tuner_kid</b>: The owner's name is on the whois. Nobody reads it, which is why it still works.</div>
      <p><a data-go="www.deadboards.net">Back to the boards</a></p>
    `
  },

  // ---------- SIGNAL ARCHIVE (LOCKED) ----------
  'www.signal-archive.org': {
    site: 'Signal Archive', title: 'Signal Archive',
    lock: {
      flag: 'archive_open',
      password: '1998973',
      prompt: 'This archive is sealed. Enter the access code to continue.'
    },
    html: `
      <h1>Signal Archive</h1>
      <p>Welcome, archivist. Tapes are indexed by number.</p>
      <ul>
        <li><a data-go="www.signal-archive.org/tape-01">Tape 01: station ID</a></li>
        <li><a data-go="www.signal-archive.org/tape-02">Tape 02: the weather</a></li>
        <li><a data-go="www.signal-archive.org/tape-04">Tape 04: unlabeled</a></li>
      </ul>
    `
  },

  'www.signal-archive.org/tape-01': {
    site: 'Signal Archive', title: 'Tape 01', when: 'archive_open',
    html: `
      <h1>Tape 01</h1>
      <p>"Midnight Radio, 97.3. Good evening. We will be here all night."</p>
      <p><a data-go="www.signal-archive.org">Back to the archive</a></p>
    `
  },

  'www.signal-archive.org/tape-02': {
    site: 'Signal Archive', title: 'Tape 02', when: 'archive_open',
    html: `
      <h1>Tape 02</h1>
      <p>A man reads the forecast for a room. "The lamp will flicker twice, then not."</p>
      <p>Someone has underlined the last sentence in pencil.</p>
      <p><a data-go="www.signal-archive.org">Back to the archive</a></p>
    `
  },

  'www.signal-archive.org/tape-04': {
    site: 'Signal Archive', title: 'Tape 04', when: 'archive_open',
    setsFlag: 'found_tape',
    html: `
      <h1>Tape 04</h1>
      <p>Unlabeled. Someone wrote on the case in pen: "they didn't go off the air. they moved."</p>
      <audio controls src="sounds/tape_04.mp3"></audio>
      <p>The tape ends with one line, recorded clearly over the static:</p>
      <blockquote>"If you're hearing this, you're tuned in. Go to the station."</blockquote>
      <p><a data-go="www.midnight-radio.net">Go to Midnight Radio</a></p>
    `
  },

  // ---------- OLD FRIENDS GUESTBOOK ----------
  'www.oldfriends-guestbook.net': {
    site: 'Old Friends Guestbook', title: 'Old Friends Guestbook', type: 'guestbook',
    html: `
      <h1>Old Friends Guestbook</h1>
      <p>Sign below. Say hi to whoever is still reading.</p>
    `
  },

  // ---------- WEATHER ----------
  'www.weather-of-nowhere.net': {
    site: 'Weather of Nowhere', title: 'Weather of Nowhere',
    html: `
      <h1>Weather of Nowhere</h1>
      <p>Today: fog.</p>
      <p>Tomorrow: fog, but a little closer.</p>
      <p>Forecast for your room: the lamp will flicker twice, then not.</p>
      <p>Tonight: the cafe will be open late. Nobody knows who is running it.</p>
    `
  },

  // ---------- ECHO CAFE (CHATBOT) ----------
  'www.echo-cafe.com': {
    site: 'Echo Cafe', title: 'Echo Cafe', type: 'cafe',
    setsFlag: 'cafe_visited',
    html: `
      <h1>Echo Cafe</h1>
      <p>Chat with the walls. They chat back.</p>
      <p><i>Try mentioning the tapes, the dial, or the owner.</i></p>
    `
  },

  'www.echo-cafe.com/admin': {
    site: 'Echo Cafe Admin', title: 'Echo Cafe Admin', when: 'whois_used',
    html: `
      <h1>Admin</h1>
      <p>Access log, last 3 visitors:</p>
      <ul>
        <li>wren_77 : 1998-09-14</li>
        <li>tuner_kid : 2003-06-02</li>
        <li>UNKNOWN : today, logged in again</li>
      </ul>
      <p><i>Nobody should be able to see this page. It is not linked anywhere.</i></p>
    `
  },

  // ---------- WHOIS ----------
  'www.whois-lookup.net': {
    site: 'Whois Lookup', title: 'Whois Lookup', type: 'whois',
    html: `
      <h1>Whois Lookup</h1>
      <p>Who owns a website? Type the domain of a site you have visited.</p>
    `
  },
};