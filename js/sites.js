// ============================================================
// sites.js: every page on the fictional internet.
//
// Fields for each page:
//   site       the name shown at the top of the page
//   title      the name used in bookmarks and search
//   html       the page content (links use data-go="address")
//   when       (optional) page only exists after this flag is set
//   setsFlag   (optional) flag set when you open the page
//   lock       (optional) password gate: { flag, password, prompt }
//   type       (optional) 'guestbook' for the guestbook page
//   ending     (optional) true for the final page
//
// Addresses that aren't in this list show "NO LONGER AVAILABLE".
// To add a page, copy one of these blocks and give it a new address.
// ============================================================

const PAGES = {

  'www.deadinternet.home': {
    site: 'Start Page',
    title: 'Start Page',
    html: `
      <h1>DEAD INTERNET</h1>
      <p>Welcome. Everything here is still online, probably.</p>
      <h3>Directory</h3>
      <ul>
        <li><a data-go="www.midnight-radio.net">Midnight Radio 97.3</a></li>
        <li><a data-go="www.deadboards.net">DeadBoards: community forum</a></li>
        <li><a data-go="www.weather-of-nowhere.net">Weather of Nowhere</a></li>
        <li><a data-go="www.oldfriends-guestbook.net">Old Friends Guestbook</a></li>
        <li><a data-go="www.signal-archive.org">Signal Archive</a></li>
        <li><a data-go="www.echo-cafe.com">Echo Cafe</a></li>
      </ul>
      <p><i>Tip: type an address in the bar, or search the pages you have visited.</i></p>
    `
  },

  'www.midnight-radio.net': {
    site: 'Midnight Radio 97.3',
    title: 'Midnight Radio 97.3',
    setsFlag: 'visited_radio',
    html: `
      <h1>MIDNIGHT RADIO 97.3</h1>
      <p>Broadcasting from nowhere since 1994.</p>
      <p>Tonight: static, static, and a man reading the weather for a city that doesn't exist.</p>
      <ul>
        <li><a data-go="www.midnight-radio.net/requests">Song requests</a></li>
        <li><a data-go="www.midnight-radio.net/forgotten">Forgotten broadcasts</a></li>
      </ul>
    `
  },

  'www.midnight-radio.net/requests': {
    site: 'Midnight Radio 97.3',
    title: 'Song requests',
    html: `
      <h1>Song requests</h1>
      <p><b>Dana, 1996:</b> please play the song from the end of the tape. You know the one.</p>
      <p><b>Mike, 1997:</b> play anything but the static one.</p>
      <p><b>(no name, no date):</b> we can hear you typing.</p>
      <p><a data-go="www.midnight-radio.net">Back to the station</a></p>
    `
  },

  'www.midnight-radio.net/forgotten': {
    site: 'Midnight Radio 97.3',
    title: 'Forgotten broadcasts',
    setsFlag: 'knows_archive',
    html: `
      <h1>Forgotten broadcasts</h1>
      <p>Transcript, archived from tape 2 of 9.</p>
      <blockquote>"This is 97.3, the frequency nobody tunes into anymore. Our last live broadcast went out in 1998. After that the tapes stopped, but the signal didn't."</blockquote>
      <p>The full tapes are sealed at <a data-go="www.signal-archive.org">the Signal Archive</a>.</p>
      <p>Listeners still argue about this on <a data-go="www.deadboards.net">DeadBoards</a>.</p>
    `
  },

  'www.deadboards.net': {
    site: 'DeadBoards',
    title: 'DeadBoards',
    html: `
      <h1>DeadBoards</h1>
      <p>Community forum. Last active: 2003.</p>
      <ul>
        <li><a data-go="www.deadboards.net/thread/17">Has anyone seen midnight radio go dark?</a> (14 replies)</li>
        <li>Best dial-up sounds, ranked (3 replies)</li>
        <li>Does anyone still have a working Zip drive? (0 replies)</li>
      </ul>
    `
  },

  'www.deadboards.net/thread/17': {
    site: 'DeadBoards',
    title: 'Has anyone seen midnight radio go dark?',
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

  'www.signal-archive.org': {
    site: 'Signal Archive',
    title: 'Signal Archive',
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
        <li><a data-go="www.signal-archive.org/tape-04">Tape 04: unlabeled</a></li>
      </ul>
    `
  },

  'www.signal-archive.org/tape-01': {
    site: 'Signal Archive',
    title: 'Tape 01',
    when: 'archive_open',
    html: `
      <h1>Tape 01</h1>
      <p>"Midnight Radio, 97.3. Good evening. We will be here all night."</p>
      <p><a data-go="www.signal-archive.org">Back to the archive</a></p>
    `
  },

  'www.signal-archive.org/tape-04': {
    site: 'Signal Archive',
    title: 'Tape 04',
    when: 'archive_open',
    setsFlag: 'found_tape',
    html: `
      <h1>Tape 04</h1>
      <p>Unlabeled. Someone wrote on the case in pen: "they didn't go off the air. they moved."</p>
      <p>The tape ends with one line, recorded clearly over the static:</p>
      <blockquote>"If you're hearing this, you're tuned in. Go to the station."</blockquote>
      <p><a data-go="www.midnight-radio.net">Go to Midnight Radio</a></p>
    `
  },

  'www.midnight-radio.net/live': {
    site: 'Midnight Radio 97.3 LIVE',
    title: 'Midnight Radio LIVE',
    when: 'found_tape',
    ending: true,
    html: `
      <h1>LIVE</h1>
      <p>Signal: strong. Listeners: 1.</p>
      <p>We can hear you.</p>
      <p>Thank you for tuning in.</p>
      <p><i>The end. Use "Erase this internet" to play again.</i></p>
    `
  },

  'www.oldfriends-guestbook.net': {
    type: 'guestbook',
    site: 'Old Friends Guestbook',
    title: 'Old Friends Guestbook',
    html: `
      <h1>Old Friends Guestbook</h1>
      <p>Sign below. Say hi to whoever is still reading.</p>
    `
  },

  'www.weather-of-nowhere.net': {
    site: 'Weather of Nowhere',
    title: 'Weather of Nowhere',
    html: `
      <h1>Weather of Nowhere</h1>
      <p>Today: fog.</p>
      <p>Tomorrow: fog, but a little closer.</p>
      <p>Forecast for your room: the lamp will flicker twice, then not.</p>
    `
  },
};