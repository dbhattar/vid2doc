# App: calmer document screens

Why: a finished document's page showed seven stacked download buttons in a narrow column, so the document
itself started below the fold, and every document card carried a row of six file chips.

- One `DownloadMenu` (components/DownloadMenu.tsx) replaces the button column and the chip rows: a single
  Download button that lists the files the job really has (`lib/downloads.ts`, unit-tested) plus Save to Drive.
  Keyboard: opens with focus on the first item, arrows move, Escape closes and returns focus, click outside closes.
- Job page: Download sits beside the title; the document comes first and the details card second (it was first
  on a phone); Type, Frames and Took moved into "More details"; the chat-with-document card moved below the document.
- Document cards: "Open" plus an outline Download menu (primary fill is for the page's one main action).
- Sidebar: the four settings links became one Settings entry, which stays lit on its tabs.
- Radii were checked: the app only uses rounded-md, rounded-lg and rounded-full, so nothing to unify.
- Not done: the Upload/Video/Audio forms and the dashboard were not touched.
