# DEAD INTERNET 

I built this because I wanted to primarily work with my front end code skills. The game pretends to be a web browser from 1998, and every website in it is one I wrote. Nothing out there is real. Type an address, follow the links, and piece together what happened to a radio station that went dark a long time ago.

**[Play it here](https://saanchi-tanisha.github.io/DEAD-INTERNET/)**

![Start page](https://github.com/user-attachments/assets/4f08687f-04b3-40b1-8159-3d18c3f2a962)
)

## What I made

When you open DEAD INTERNET, you get a browser with a start page, a directory of sites, and a few tabs. Some of the sites are dead. Some only open after you find a clue. Some only work at certain hours. I wanted the internet itself to feel like it's keeping secrets.

Its tapes are sealed in an archive, and the people who knew it are scattered across a forum, a chatbot cafe, and a guestbook. You have to listen(audio included), read, and connect the pieces yourself.

![](https://github.com/user-attachments/assets/d9627388-8687-4922-bd46-bfbf398db5d1)


## How I'd play it(Had to mention this here, since it's a little complex to just work on clues without prior tutorial)

1. **Find the station.** Open Midnight Radio 97.3 from the directory.
2. **Tune the dial.** Open *Tune the dial* and slide it to 97.3. Static clears as you get close, and the voice broadcast plays.
3. **Read the forgotten broadcast.** It points you to the archive and the forum.
4. **Check the forum.** The thread *Has anyone seen midnight radio go dark?* contains the code hint.
5. **Open the Signal Archive.** The code is the year the station stopped, then its frequency, with no spaces:_______(figure it out yourself).
6. **Listen to Tape 04.** It has the last line the station ever broadcast.
7. **Go live.** Open *LIVE* on Midnight Radio. It only works after you've found the tape and tuned the dial. It ends the story and shows your report.

There's 10 achievements to unlock so keep figuring out other clues, scattered across the fake webpages.

## Things I built

- **A browser that works.** Tabs, back and forward, bookmarks, history, and search.
- **A radio dial.** Drag it by ear until the signal locks, then hear the voice broadcasts.
- **A forum you can reply to.** Replies save in your browser, and someone answers after a moment.
- **A chatbot cafe.** It reacts to words like *tape*, *dial*, and *owner*.
- **A whois lookup.** It only shows records for sites you've visited.
- **A guestbook.** Sign it(message just stays)
- **Locked and timed pages.** Some pages stay dead until you earn them, and one only opens at night.
- **Achievements.** Ten of them, from *Found the Station* to *Lost Connection*.
- **An ending screen.** It shows your rank, the story beats you reached, your achievements, and a button to copy your report.

![](https://github.com/user-attachments/assets/d24a0cfd-2c2c-419c-82df-895669af62ff
)
![](https://github.com/user-attachments/assets/8b0963b2-e004-423c-b0ef-892c3a70c87a
)
![](https://github.com/user-attachments/assets/1ddb0a53-db77-4d4f-9c8a-81c1514c0542)
![](https://github.com/user-attachments/assets/1c1ad032-ae86-40f6-980b-1b0d87f35952)


## How I made it and Problems faced.

I wrote it in plain HTML, CSS, and JavaScript, with no frameworks. The whole fictional internet is a list of pages in `sites.js`. Pages unlock by setting flags when you find clues, which is how the locked pages and the ending work.The hardest parts were the small ones. Scripts stopped loading because of a single wrong file path and initially no file led annywhere due to misordered linking of codes. One unfinished file blocked every script after it. I switched to Python's built-in server since Live-Server wasn't working . Reading the browser Console and the Network tab fixed each of these.

## Run it yourself

You need Python and Chrome.

1. Download the code:

```sh
git clone https://github.com/saanchi-tanisha/DEAD-INTERNET.git
cd DEAD-INTERNET
```

2. Start a local server in the project folder:

```sh
python -m http.server 8000
```

3. Open `http://localhost:8000/` in Chrome. A private window (Ctrl+Shift+N) gives you a fresh start.

Don't double-click `index.html`. The scripts and sounds need the server to load.

## AI disclosure

I used AI to help debug the code and to talk through the story structure(specifically the clues and how to link it to the end). The story, clues, page text, forum posts, chatbot replies, and voice recordings are mine. I tested fixed the bugs I found by hand.
