---
title: Release Notes
description: Complete version history and changelog for udctl
sidebar_position: 1
---

# Release Notes

<!--
  DO NOT REWORD THE UPGRADE-NOTES OR DESKTOP-APP LINES OF v0.143.0 WITHOUT READING ud card e011a9aa.

  These exact byte strings are referenced by a release-verification criterion that greps the
  deployed bundle for them:
    must be PRESENT : `00078_agent_cli_extra_options`
                      `Back up your database before upgrading` (en) / `升级前请先备份数据库` (zh)
    must be ABSENT  : `No new database migrations` (en) / `没有新增数据库迁移` (zh)
                      `not published in this release` (en) / `这一版不发布` (zh)

  Reword any of them and the check returns zero hits -- which looks exactly like "it passed".
  The card carries the positive control that distinguishes the two.
-->

## Unreleased

Merged to `main`, not in any published build yet. These ship with the next version.

<!--
  READ THIS BEFORE WRITING THE NEXT RELEASE NOTE.  (ud card 2b308cff)

  Why this section exists: a user-visible consequence can be invisible in the commit title
  that carries it. `fix(cli): ud get comments ... real pagination` is completely honest and
  you still cannot read "the default page size changed" off it. So the consequence gets
  written here, by whoever made the change, while the knowledge still exists.

  Rules for whoever writes the next release (release skill, Phase 2 Step 0):
    1. Fold every bullet below into the new `## vX.Y.Z` section -- in this file AND in
       i18n/zh-Hans/docusaurus-plugin-content-docs/current/release-notes.md.
    2. Do NOT re-derive the wording from the commit titles. That is the exact failure this
       section exists to stop.
    3. Then leave the section here with no bullets under it. Deleting the section is how it
       stops being read.

  (Nothing owed right now: every bullet that was listed here was folded into v0.171.0.)
-->

## v0.215.0 (2027-01-01)

**There is a Chat in the sidebar: ask a model directly, with no agent and no computer online. Images and files in a conversation load when you are about to see them. Sessions on Pi work now.** This version adds two database migrations.

### New Features

- **Chat.** One more row in the sidebar. Open it and ask; the model configured on the server answers, and you see the words as they are written. It only talks: it has no tools and does not read or write your cards. It answers only what you say yourself, not what an agent or a scheduled job writes. To get something done, @mention an agent there, and that agent answers from then on. You can change its name and the colour of its avatar.
- Chat counts against the same daily allowance per person as before. When there is no model, the model has no price, or today's allowance is used up, the page says what is missing and where to set it.
- When an answer of Chat's is cut off, what was written stays, and you can have it continued or answered again.
- **Copy a message as Markdown or rich text.** Right-click a message and choose "Copy as". The Markdown is the original text, links included.

### Improvements

- Images and files in conversations, cards and notes load when they are about to come into view.
- The activity feed and the storage settings ask the database for less.
- While editing, hold Cmd or Ctrl and click a link to a file to open it.

### Bug Fixes

- A file link from an agent opens beside the conversation even when its id is short; it no longer turns into a download. `.drawio.png` files open there too.
- A session on Pi gets its briefing and long messages, and its state changes when it stops to wait for you.
- On a local install, "Settings > AI" offers the AI provided by udctl.com again.
- An image copied from full screen or from a comment is pasted as that file.

### Known Issues

- Images load as they scroll into view; when scrolling up, the text may occasionally jump a little. Fix in the next version.
- If you already have an agent named chat, the Chat row does not appear.
- Pi on Windows has not been tried.
- The known issues of v0.214.0 that are not listed as fixed above still apply.

### Upgrade Notes

- **Back up the database before upgrading.** From v0.214.0 there are two migrations, `00187` and `00188`: one adds an index, one adds a column. No existing data is changed.
- **The first start takes longer** while the index is built, about ten seconds on a large SQLite database. `Applied migration` in the log means it is working. Do not go back to the old version because of it.
- **Upgrade the server first**, then the desktop app and the CLI.
- To go back to v0.214.0, change the version. The database can stay as it is. The Chat row and its conversations stay, but nobody answers there until you upgrade again.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead. Then `ud --version` prints `udctl version 0.215.0`.

---

## v0.214.0 (2026-12-31)

**Files open beside the conversation, what you have open on the right goes along with your message, and every message shows whether it arrived and what the agent is doing with it.** This version adds two database migrations.

### New Features

- **Files open on the right.** Click an HTML page, a diagram, an image, a PDF or a table in a conversation and it opens beside it. You are told when the file has a newer version.
- **What is open on the right goes along with what you say**: a card, a file or a session, so you no longer have to explain what "this" is. Above the input box you see what goes along; one click leaves it out. When someone else can read the conversation, nothing goes along unless you choose it.
- **See what happens after you send.** A line under your message says whether the agent is reading, answering, waiting for your choice, or did not start.
- **Links in an agent's reply.** When it mentions another conversation, a card or a file, you can click it.
- **Search your agents in the sidebar.** Press the magnifier or Alt+A, type a few letters, press Enter.
- **From a session back to its conversation.** Press Ctrl+backtick, or the button at the top of the session. The terminal comes along on the right.
- **Download from the right-click menu** when an image or a file is open full screen.

### Improvements

- **Sessions are sorted by who is waiting for you**: first those that need your choice, then those at work, then those on standby. Nothing moves while you are about to click.
- **The frame around an agent's picture shows its state**: yellow needs your choice, green is at work, grey is on standby. Click a yellow one to go straight to the question.
- **Delivery is told as it is.** A message is called delivered only when udctl can see that it was; otherwise it says it is not sure. The desktop app shows this line too.
- The number of running sessions counts each session once.
- The blue "keyboard is here" label and the thin blue line beside the terminal are gone.
- The conversation list and the sidebar ask the server for less.

### Bug Fixes

- Two messages sent one after another reach the agent in that order.
- The desktop app no longer loses its connection without noticing. It connects again by itself.
- Downloads from the sidebar, the file list and a shared page are saved, not just opened.
- Text pasted or imported into a table no longer disappears when it does not fit the column.
- Letters typed right after you open a session that has just ended go into the input box.
- A session window that is already open changes language with the rest of the app.
- A file dropped into a text right after the editor opens is uploaded.

### Known Issues

- **Anyone you share a card with can tell your agent what to do on it, deleting files included.** The notes of v0.213.0 said the next version would ask you; this version does not do so yet. To prevent it, write in the agent's principles that it takes such requests only from you.
- When something goes along by itself and you close or reload the page within a second after sending, the message may be lost.
- If someone else gets access to the conversation at the very moment you send, they may see the name of what went along. They cannot open it.
- Agents add links most of the time, not always. A link to a conversation does not open yet in the phone app, Slack and Telegram.
- From a session back to its conversation: when the server takes more than about a second and you press again, you stay where you are. Wait a moment and press once more.
- When you move something to a folder, pressing "Move here" right after you open a folder can move it to the folder above. Wait until the list appears, then press it.
- An HTML page open on the right that takes the keyboard for itself may catch a letter or two of what you are typing.
- Alt+A in a browser on Windows or Linux: while the cursor is in a terminal, the terminal may get the key. The desktop app is not affected.
- Not tried: opening a session in Safari on an iPhone, and these shortcuts on a real keyboard in the desktop app.
- The known issues of v0.213.0 that are not listed as fixed above still apply.

### Upgrade Notes

- **Back up the database before upgrading.** From v0.213.0 there are two migrations, `00185` and `00186`: one adds a column, one replaces an index. No existing data is changed.
- **The first start takes longer** while the index is built, about ten seconds on a large SQLite database. `Applied migration` in the log means it is working. Do not go back to the old version because of it.
- **Upgrade the server first**, then the desktop app and the CLI.
- To go back to v0.213.0, change the version. The database can stay as it is.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead. Then `ud --version` prints `udctl version 0.214.0`.

## v0.213.0 (2026-12-29)

**It is now clear who gets what you say: whoever you @mention, otherwise the agents already in the thread. One click in a conversation opens the agent's terminal on the right. Messages reach an agent whole, and once.** This version adds four small database migrations. Read "Changes" and "Upgrade Notes" before upgrading.

### New Features

- **Open the agent's terminal from the conversation.** One button at the top opens the terminal that agent is working in, on the right; press it again to go back. A session on another computer opens as a remote screen.
- **See what an agent did, in the conversation**: cards it created or changed, notes it wrote.
- **Conversations are easier to read.** Messages sent one after another are grouped, each has a copy button, and long links wrap like text.
- **Right-click works the same everywhere.** Select text and choose Copy; tables, input boxes and conversations share one menu.
- **A site or an agent can ask you for an API key.** You see who asks and for what, and nothing is given until you confirm. The key list shows who has each key and lets you revoke it. From a terminal: `ud request key`.
- **Wider drawers for agents, skills and prompts**: the prompt on the left, the other settings on the right. The global instruction can now be found in Settings and in search.
- **Desktop: turn off dimming** when the window is not in focus, in Settings.
- **The sidebar says "waiting for you"** when an agent stops at a permission or a choice. Press a number in udctl to answer; it only answers the question that was open when you pressed it.
- **Carry on from another computer.** Waiting messages move there, and the old session stops.
- **On a phone or a narrow window**, a conversation shows its name first; buttons that do not fit move into More.

### Changes

- **Who gets a message.** With an @mention, only the one you mention. Without one, the agents already in the thread. If there is none, nobody gets it and the page says so; Alfred no longer steps in.
- **While a computer is offline, messages wait** and are delivered in order, once each, when it is back. When a session ends, its agent leaves the thread; mention it to bring it back.
- **While a question is open in an agent's terminal, messages wait** instead of being taken as the answer.
- **An @mention calls someone only when a person wrote it.** Lines carried over into the next daily note, sprint reminders and text written by a model no longer call anyone.
- **A scheduled task that opens a new conversation each time must name an agent.** One saved earlier without an agent now fails when it is due, and says why. Open it and choose one.
- **Two agents that keep answering each other stop after 60 rounds in an hour**, and go on when a person writes.
- **Four settings can only be changed by you, signed in**: the global instruction, resource plugins, automatic image descriptions, and Alfred's scheduled tidying.
- **Your message is pasted into the agent in one piece**, followed by `follow the instruction`. If it does not arrive, you see why.
- **On a shared card, an agent is told who wrote a message and that it is not your approval.** Anyone you share a card with can still tell your agent what to do on it, including changing and deleting files. If you do not want that, say in the agent's principles that it takes such requests only from you.
- **A message that starts with `!` is no longer run** in Claude Code and Codex sessions. To run a command, type it in the terminal on the right. To say it as a message, do not begin with the `!`.

### Bug Fixes

- A long briefing no longer stops halfway, and Codex no longer needs two minutes to take it.
- Ticking a checkbox just after someone else changed the text no longer overwrites their change. Typing at the moment the editor switches back from source no longer loses the text.
- On a shared card, the sign-in name of your private agent is no longer shown, in older notices too.
- On Postgres, an agent can replace the content of a file and restore an older version.
- In dark mode, the page behind a dialog no longer turns white.
- On Linux, a session no longer now and then fails to start.

### Known Issues

- **Anyone you share a card with can tell your agent what to do on it, deleting files included.** Claude Code asked the owner first in our tests; Codex did what it was told. To prevent it, write in the agent's principles that it takes such requests only from you. The next version will ask you.
- **In Claude Code and Codex sessions, a message that starts with `!` is not sent.** You are told so. Run the command in the terminal on the right.
- If you left a half-typed line in an agent's terminal, the next message is added to it and both are sent.
- If the agent's program takes in only part of a long message, udctl may not notice. We have not seen this happen by itself.
- If you start Claude Code through your own script or `npx claude`, some of its questions are not recognised, and a message may be typed into them. Start it as `claude` to avoid this. The same goes for programs udctl does not know, such as `pi`.
- While a message is going in and cannot be taken back, an Enter you press waits. If another question replaces the first meanwhile, and the two commands differ only in spaces, the Enter may go to the second one.
- A file dropped into a text in the first moment after you open the editor may not be uploaded. Drop it again.
- If an agent's program freezes for more than a second and a half while a message is going in, an Enter you press then may answer the question that is open.
- The help page that `/help` opens in an agent's terminal keeps later messages waiting until you close it.
- A message that starts a new session in the seconds while the server restarts may be lost. If nothing happens, send it again.
- Copying the link of a file in a conversation gives a temporary download address. It stops working after a while, and until then anyone who has it can download the file.
- The desktop app of this version was not run on real Windows or Linux computers.

### Upgrade Notes

- **Back up the database before upgrading.** From v0.212.0 there are four migrations, `00181` to `00184`: they add columns and widen some, and change no existing data. On SQLite, `00182` and `00184` do nothing.
- **Upgrade the server first**, then the desktop app and the CLI.
- **To go back to v0.212.0, first revoke every API key that was given through a request.** Older versions do not know their limits. Keys you made yourself are not affected.
- `POST /api/v1/ai/refine` is removed. The web app, the CLI and the desktop app did not use it.
- A computer that still runs an older `ud` or desktop app keeps the old way of delivering messages until you update it.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead. Then `ud --version` prints `udctl version 0.213.0`.

## v0.212.0 (2026-12-27)

**Your conversations are now sorted by agent: pick an agent in the sidebar and the conversation opens in the main page, on the phone too. Editors ask before you close them with unsaved changes. In the desktop app, one stuck session no longer holds up the others.** This version adds two small database migrations. If a script lists or revokes API keys, or you use Codex, read "Changes" and "Upgrade Notes" before upgrading.

### New Features

- **The sidebar lists your agents.** Each agent has one row, with the last thing said and what is waiting on you or running. Alfred is always first, then the agents you pinned. Click one to open its conversation in the main page. In a phone browser or a narrow window, this list is the first page.
- **The title of a conversation is how you switch.** Click it to see all your conversations with that agent, search them by title or card, or start a new one. Conversations with people only have a row of their own, "Without an agent".
- **Ask Alfred opens Alfred's conversation in the main page.** Press Ctrl+J, or select some text and choose "Ask Alfred". The card you were reading moves to the right, and the text you selected goes along as a quote. This replaces the chat in the sidebar and the small floating chat window.
- **Editors ask before closing with unsaved changes**: text, tables, mind maps, diagrams and slides, when you click X, close the browser tab, or close the window in the desktop app. If nothing changed, they just close.
- **Choose your own global shortcut for Ask Alfred (desktop).** No shortcut is set by default. The first-run guide asks whether you want one, and you can set, change or clear it later in Settings, Keyboard Shortcuts. Option+Space and symbol keys such as the period can now be recorded. If another app uses the shortcut, udctl tells you and does not pick a different one.
- **Sessions know their own id.** Programs in a session can read it from the `UD_SESSION_ID` environment variable, for example to note which session made a commit. It is for your records only and grants no access.

### Bug Fixes

- **Saving while you are still typing** in a table, mind map or slide now saves those words too. If saving a text file fails, you see an error and the window stays open.
- **"Alfred is answering"** no longer stays on when nobody is answering.
- **Desktop: an internal error no longer stops the whole app with a dialog.** Your sessions keep running, a bar at the top of the main window tells you, and the details are in a log on your computer. Nothing is sent anywhere.
- **A session that does not read its input no longer holds up the others on a machine that runs the `ud` command-line daemon.** Starting, stopping and messaging other sessions carries on.
- **"Resend Init"** no longer presses Enter on a permission question, and is not sent while the agent is waiting for you to answer a question in the terminal. You see why.
- **`ud push`** now deletes a synced item on the server only when it is nowhere in your sync folder. Files that push skips (`.udignore`, dot names, conflict copies), that you moved, or that sit in an unreadable or linked folder are kept; moving a file to a trash folder still deletes it. Upgrade the CLI to get the fix and the corrected guide; if you saved the guide locally, export it again with `ud describe skill ud-pull-push -o skill > <your SKILL.md>`.
- **Shared machines:** sessions that other members run on a machine you share now show their real state. A member who loses access to the machine can only stop their session there. Draining a shared machine ends other members' sessions too, and the question says so.
- **Mentioning an agent** while many other changes are being processed: the mention now waits in a queue of its own, so other changes no longer push it out.

### Changes

- **Listing and revoking API keys now need your own login**, as creating one already does. An API key can no longer list or revoke keys, itself included, and answers `403 AUTH_HUMAN_LOGIN_REQUIRED`. If a key leaks, sign in and revoke it under Profile, API Key Management. Scripts that list or revoke keys with an API key stop working. Revoking a key does not end sessions already started with it; end those sessions too.
- **Threads in which only agents spoke now close after one quiet day**, even if a session is still open, unless an agent is still working on it or owes a reply. Closing deletes nothing, you can open a thread again, and a new reply opens it by itself. After the upgrade, older threads close in batches.
- **The tmux session name on a card no longer does anything**: closing the window ends the session. If you want tmux, put it in your own launch command; stopping that session and which identity it runs under are then up to you.
- **Your server now keeps a record of what agents do in a session**, such as creating or changing a card. It stays in the database of the server you use and is not shown in the app yet.

### Known Issues

- When an agent asks you to choose an option, the sidebar says it is waiting on you only if the agent also mentioned you.
- If you close an agent's session and write again in that conversation, Alfred answers, not that agent.
- Quitting the whole desktop app does not ask about unsaved editors. In a dataflow diagram, a sticky note you are still typing in is not saved until you click outside it.
- If your account uses the dark theme, the first time you open udctl in a new browser the page shows in light colors for a moment before it turns dark, and so may a mermaid diagram on it. The final diagram and the downloaded files are correct.
- Shared machines: with the desktop app, we tested two people on one machine only without visible windows. The desktop app of this version was not run on real Windows or Linux computers, and the new conversation pages were not yet tried on a real iPhone.

### Upgrade Notes

- **Back up the database before upgrading.** From v0.211.0 there are two new migrations: `00179` adds four columns and `00180` adds one empty table. They run by themselves at start and change no existing data. To go back, run the v0.211.0 image on the same database and leave the migrations in place.
- **From v0.209.0 or earlier**, also read the v0.210.0 and v0.211.0 sections.
- **Codex.** On new accounts, Codex sessions now post as the agent itself. On an existing account, switch once: open "Agents & machines", click Codex under "Agent CLI", click "View differences", then "Overwrite with the system default". If you added your own options to that command, add them again afterwards. Until you switch, an agent's comments may still be recorded as yours. If you added your own Codex commands, add `--no-daemon` to them by hand. Requires Codex 0.156 or later.
- **Shared machines.** After upgrading the server, update the ud command-line tool on every machine you share with a group, then restart it once. This clears sessions left over from before. All sessions running on that machine will end, including your own. Please update the desktop app. For about half a minute after ud restarts, a message sent to a session from before the restart may not arrive, and no notice is shown. If nothing happens, send it again.
- **Global shortcut.** If you never set a shortcut for Ask Alfred yourself, set it once after updating the desktop app.
- Upgrade the server first, then the desktop app and the CLI.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.212.0`.

---

## v0.211.0 (2026-12-25)

**Christmas Special Edition.** Merry Christmas, and thank you for using udctl (UnDercontrol).

**Choose the colors of udctl from five built-in themes, or make your own. In the desktop app, agent sessions now open as tabs in the main window. A note no longer fails to save because another card refreshed in the background, and some account operations now need your own login.** **This version contains security fixes. We recommend upgrading soon, above all on instances with more than one user.** There is no database migration from v0.210.0 or v0.210.1. If you call the API with scripts, read "Changes" before upgrading.

### New Features

- **Color themes, on the web and in the desktop app.** In Settings, under Appearance, the new Colors section lets you pick one theme for light and one for dark: Default, Paper, Sea, Pine or Merry Christmas. "Custom theme" opens an editor where you start from any of them, change the colors you want and see the result as you go; the rest follow by themselves. Text that would be hard to read is adjusted. Your themes are saved to your account, so they follow you to your other computers. "Back to default" brings back the default colors. This needs a server on v0.211.0; on an older server the section does not appear. Not in the phone app yet.
- **Desktop: agent sessions open as tabs in the main window**, not as separate windows. A session an agent starts is added at the end of the tab strip and does not take you away from what you are doing; if the main window is not open, it opens in its own window as before. "Move to window" gives a session its own window, and "Back to a tab" brings it back; the session keeps running either way.
- **Desktop: closing a session that is still running asks first.** A card description you had not saved is kept as a draft on this computer; a note you were still editing in the session's side panel is not.
- **Desktop: the keyboard follows the window you are in.** Switch to a session, as a tab or a window, and you can type at once, with no click first. Click the main page, such as the sidebar or an input box, and the keyboard stays there until you go to a session yourself. An agent that opens or points to a session does not take your keyboard. If you ask an agent to take you to a page, the main window comes to the front and the keyboard goes there.
- **Desktop: windows you are not using are dimmed.** The whole window goes darker, pictures included, and lights up when you switch to it. When you go to another app, all udctl windows dim. Sticky notes stay as they are. There is no setting to turn this off.
- **Desktop: Ctrl+Q lists tabs and windows together**, most recently used first, and takes you straight to the one you pick.
- **Good to know:** while a session tab is in front, notices the app shows at the bottom right are hidden behind it.
- **Stop, drain and resume a machine.** Available on the web and in the desktop app. Clicking a machine in the sidebar now opens the Machines section of the Agents page at that machine. Its owner gets two buttons there: **Stop new sessions** and **Drain**. Stop new sessions leaves the sessions already running alone. Drain asks first and shows how many of your sessions will be ended: agent sessions are first told to save their work, sessions still running are ended after 10 minutes, and sessions that have not started are ended at once. The machine then takes no new sessions until you choose **Resume**. The buttons are greyed out while a machine is offline.

### Bug Fixes

- **Notes:** adding, editing or deleting a note could close the editor without saving when another device or an agent had changed a different card in the meantime, most often from the card panel next to a conversation. Notes, links and check-ins are now written to the card you are on. If saving fails while you are still on that card, you see an error and the editor keeps your text.
- **Mentions when creating a card on a shared board:** a mention in the description is now handled on behalf of the person who wrote the card. The card still belongs to the board's owner. To let board members use your agent, share it with the group first: if it is not shared, mentioning it while creating a card on your board does not start it.
- **Scheduled jobs:** editing a job in the web or desktop app, even just its name, could drop settings the form does not show: the folder, projects, linked cards, assignee, status and session setting of a job that creates cards, and how many days a database backup is kept. They are now kept, also when you duplicate a job. Settings a job has already lost do not come back; set them again with the CLI or the API.
- **Visitor clean-up:** the nightly clean-up now matches the full format of a generated visitor name, not just how the name begins.

### Changes

- **The red of the delete button is a little darker in light mode**, so its white text is easier to read.
- **Desktop, macOS and Linux: quitting, or restarting to update, can take up to about 2.5 seconds longer.** The app now waits for the programs in your sessions to end; one that has not ended by then is stopped.
- **Some account operations now need your own login.** Creating an API key, setting your password, and adding, changing, reordering, switching or deleting your AI providers answer `403 AUTH_HUMAN_LOGIN_REQUIRED` to an API key or an agent session. Reading your AI providers that way returns the masked provider key. Scripts that did any of this with an API key stop working: do it in the web app, or call the API with the access token of your own login. Listing and revoking API keys are unchanged, and so is everything in the web app.
- **The same goes for admin accounts.** Creating or changing a user, resetting a user's password, changing roles or who has them, and changing the instance's AI providers need the admin's own login, not an API key or an agent session. A script that creates accounts should sign in as the admin first and use that access token. Admin reads are unchanged.
- **`ud login --web` is confirmed by you, in your browser.** Open the confirmation page signed in with your own account, as before. A workspace session can no longer confirm it, also one that runs without an agent.
- **Word previews** are shown in their own frame, and style rules embedded in a document are no longer applied. Web and mail links still work: the web app opens them in a new window; the desktop app shows the address first and you decide whether to open it. In the desktop app, links to another place in the same document do not jump.
- **Task list API:** `GET /todolist/paginated` accepts `sortBy` = `created_at`, `updated_at`, `title` or `deadline`, and `sortOrder` = `asc` or `desc`. Both must be lowercase: `DESC` and `ASC` now answer 400, like any other value. On the command line, write `ud grep task --order desc`, not `DESC`. Leaving them out works as before.

### Known Issues

- If an agent or the server closes the session you are typing in, what you type next goes to the session or window that comes up in its place, and pressing Enter there may send it.
- If another program brings udctl to the front, what you are typing goes to the session it shows.
- In a dimmed window, some small coloured or grey text is hard to read, above all in the dark theme and in terminals. In a theme you made yourself, the editor marks the colors whose text will look pale.

### Upgrade Notes

- **From v0.210.0 or v0.210.1:** there is no new migration and no new server setting. Check your scripts against "Changes" above.
- **From v0.209.0 or earlier: back up the database before upgrading**, and read the v0.210.0 section: its migrations and the server-side agent default apply to this upgrade.
- Upgrade the server first, then the desktop app and the CLI.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.211.0`.

---

## v0.210.1 (2026-12-24)

**Fixes a desktop crash that could freeze the whole app, and carries everything in v0.210.0.** If you are coming from v0.209.0 or earlier, read the v0.210.0 section as well: its new features, its changes and its database migrations all apply to this upgrade. udctl's own hosted servers go from v0.209.0 straight to v0.210.1.

### Bug Fixes

- **Desktop:** resizing a session with long lines on screen, first narrower and then wider, could bring up an "Uncaught Exception" box, and the whole app stopped responding until the box was closed. This no longer happens. If a session's screen reader does fail, only that session's screen state is rebuilt; the app and the other sessions keep working.

### Upgrade Notes

- **From v0.210.0:** nothing to do besides installing the new version. There is no new migration and no new setting.
- **From v0.209.0 or earlier: back up the database before upgrading.** Migrations `00166` to `00178` (there is no `00170`) run on the first start. They add columns and one index, and rebuild two existing indexes on sessions. No column or row is deleted.
- **From v0.209.0 or earlier: server-side agents are off by default.** Answers come from a connected machine. If your self-hosted setup relied on the server answering, set `UD_SERVER_RUNTIME_ENABLED=true` and restart; nothing is deleted while it is off.
- Upgrade the server first, then the desktop app and the CLI.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.210.1`.

---

## v0.210.0 (2026-12-24)

**An agent can now keep a single conversation with you, agents answer from your own machine instead of the server, and the calendar gets a 3-day view and drag across weeks and months.** Twelve database migrations run on the first start after the upgrade; they add columns and rebuild two indexes, and delete no data. Back up the database first.

### New Features

- **One conversation per agent ("keep a single session"):** turn it on for any agent and everything you send it goes into the same conversation. Each person who uses the agent has their own. Messages wait in a queue while it is busy and can be moved to the front; messages sent while its machine is offline are kept and handed over when it comes back. You can summarize and restart the conversation, and a restarted one starts with the summary and the last 20 messages. The web app has a conversation page for it: a row in the sidebar, search of earlier conversations, what it is carrying, and its status. In the CLI, `ud get comments --agent <name>` shows the history.
- **Calendar rework (web and desktop):** a 3-day view; drag a block to the left or right edge to turn the page and drop it in another day or week, and in the month view drag items to another day or, at the top or bottom edge, to another month. Esc puts it back where the drag started. The grid opens on the hours you actually use, a status filter in the sidebar replaces "Show done", and items outside the visible hours get a marker at the edge.
- **Resource details:** the details panel shows when a file was created and last updated, and the updated time refreshes as soon as you save.

### Improvements

- **Agents answer from your machine:** Alfred and every other agent are now answered by the machine you have connected (the `ud` daemon), not by the server. Without a connected machine you get a prompt to connect one, and messages from the app wait in the conversation until a machine is online. Server-side options and texts are hidden, and new agents default to your machine.
- **Account lists show the server:** every row of the account menu, the Saved Accounts settings and the sign-in page shows which server the account is on, and the current account has a check mark.
- **Boards fill the page:** the board, Backlog, Gantt and Reports views use the whole content area.
- **Session window:** the divider can be dragged all the way left to show only the terminal; the choice is remembered, and a double click restores the default.
- **Built-in skills** no longer require a card id in commit messages; they follow the repository's own convention.

### Bug Fixes

- **Checklists:** a code block indented under a checklist item now shows in the reading view and is no longer deleted when you tick the item.
- **Resource details:** renaming a file no longer empties its linked references, and adding two tags in a row no longer loses the first.
- **AI error logs** no longer include query strings or user names from the model endpoint's address, where keys can sit.
- **Quick Note** with only an Antigravity CLI badge now starts its session.
- **Desktop:** the window switcher shows which agent each row belongs to, the second Ctrl+Q selects the first row, and long names are shortened in the middle so the file extension stays visible.
- **Attachments:** dragging an attachment from the right panel into the text works, an opened attachment no longer spins forever, and ticking a task box no longer saves image links that expire.
- **Links** inside bold text and in the Ask Alfred window can be clicked.
- **Messages to an agent** sent while its machine was switching connections are no longer lost.

### Upgrade Notes

- **Back up the database before upgrading.** Migrations `00166` to `00178` (there is no `00170`; `00167` is a one-time fill of existing chat threads) add columns and one index, and rebuild two existing indexes on sessions. No column or row is deleted.
- **Server-side agents are off by default.** The server no longer calls a model to answer agents itself; answers come from a connected machine. If your self-hosted setup relied on the server answering, set `UD_SERVER_RUNTIME_ENABLED=true` and restart; nothing is deleted while it is off. A scheduled message saved with runtime `server` reports that it is off each time it runs: switch it to your machine in its settings.
- Upgrade the server first, then the desktop app and the CLI.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.210.0`.

---

## v0.209.0 (2026-12-19)

**Attachments on a card now open right away, the desktop window switcher shows every row in full, and a busy server does less work.** One database migration runs on the first start after the upgrade: it reads the whole description history once, so the bigger your database, the longer that first start takes. Back up the database first.

### New Features

- **Attachments download ahead of time (web and desktop):** open a card, or an account, expense or income page, and its attachments start downloading in the background, so a click shows the file at once instead of a loading message. It covers HTML, Markdown, text, Word, Excel and table files up to 10 MB each, and PDFs in the desktop app; on the web a PDF is still fetched when you open it. Nothing is downloaded ahead when your system asks to save data or the browser reports a 2G connection. The files are kept in memory only and cleared when you sign out.

### Improvements

- **Less load on the server with many agent sessions:** each machine now sends the terminal output of all its sessions together, at most once a second, and when the session list, the conversation feed and the conversation tree refresh at the same moment the server works the answer out once. The full effect needs the server, the desktop app and `ud` on each machine to be upgraded.

### Bug Fixes

- **Short outages every ten minutes:** on a SQLite server with a large description history, the job that compacts that history read the whole table every ten minutes, and the server could stop answering for several seconds. It now reads only what it needs.
- **Desktop window switcher:** long card titles or branch names no longer push the agent name, status and timer out of the dialog, and the window drop-down no longer overlaps its text. Both are wider, and hovering shows the full text.
- **Codex sessions in the desktop app:** a session now shows as running from the moment you send a message, and shows that it is waiting for input when Codex asks for permission.

### Upgrade Notes

- **Back up the database before upgrading.** One migration (`00165`) replaces an index on the description history.
- **The first start takes longer, once.** Building the index reads the whole description history table, and the server does not answer until it is done. The time grows with the size of your database and depends on your disk: on a test machine with about 800 MB of history and a slow disk, the first start took 21 to 35 seconds. Let it finish; do not restart the server while it is running.
- Upgrade the server first, then the desktop app and the CLI.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.209.0`.

---

## v0.208.0 (2026-12-15)

**The sidebar lists conversations as flat threads, and boards get a new look with sprints on the card, a per-person workload view and clearer drag and drop.** No database migrations in this release. Upgrade the server first: the new sidebar and board workload read two new server endpoints.

### New Features

- **Flat conversation list:** the sidebar conversation view lists one thread per row; one click opens the thread. The separate "Sessions" tab is gone: sessions are rows in the conversation view that expand in place, with an entry to the session overview. Pin and unpin a thread from its row (hover for the pin). The All Conversations page uses the same rows, and there is a grouped tree view.
- **Collapsed sidebar rail:** it is organised by member only. A member's popover is a flat list filtered to that person, with two more entries for the Agent page and the overview. The conversation view shows an agent avatar bar on top, with a one-time hint.
- **Board workload:** a board shows how many cards each person holds. With many people there is a people button and a picker, names on cards, the top three per column, and a filter for cards with no assignee. `ud query` accepts `assignee IS NULL` for cards nobody holds.
- **Sprint on the card:** set a card's sprint and points on the card itself. Sprint cards are drawn as such, the card menu can move a card to another sprint or column, the sprint section and panel show the sprint, and switching sprint changes only what you are looking at. A new card goes into the sprint you are viewing.

### Improvements

- Board header is one row, with the filter in the page header. Cards and columns have a new look.
- Dragging a card says what dropping it will do, and the drop can be undone.
- The new-board side panel explains the layout, extra columns show their card count, and editing a layout can add columns and undo.
- The All Tasks board no longer has a Draft column, and quick notes taken on the web are no longer tagged `draft` automatically.

### Bug Fixes

- The "done x / y" count on a sprint card on All Tasks was stale after a card was changed elsewhere and the page reloaded. It is now current.
- After another window finished the current sprint, a window following the current sprint did not refresh (it still showed the old reading after 68 seconds). It now follows.
- Review fixes in the new sidebar: pinned rows refresh, the All Conversations page shows an undo hint, and the member popover no longer mixes up threads when paging.

### Upgrade Notes

- No new database migrations.
- **Upgrade the server first.** The web app already shows the new sidebar and boards; until the server runs 0.208.0 the sidebar conversation list and the board workload may not load.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.208.0`.

---

## v0.207.0 (2026-12-14)

**Sessions started from the desktop app show their real status again, the desktop window switcher tells sessions apart at a glance, and search ignores letter case everywhere.** No database migrations in this release. Upgrade the server first, then the desktop app.

### New Features

- **Desktop session status from the screen:** sessions the desktop app starts (Claude and Codex) report working, waiting for input and idle by reading the terminal screen, the same way the `ud` daemon does. Since the status hooks were removed they only ever showed "running". A session recovered after losing contact also reports its real status.
- **Window switcher shows the session:** each row in the desktop window switcher shows what the session is doing, which agent runs it, and its repository and branch, including sessions started from the desktop app and local terminals. Search matches all of these. Windows with the same title get their folder added.

### Improvements

- Session windows are titled "what the session is doing · agent", without the " - udctl" suffix, so the system window list, the Dock and Cmd+` show something you can recognise.
- Agent tiles on the new tab page show the agent's own description on their second line.
- Search ignores letter case: the command palette's fuzzy mode, the text column filters on the card search page (which now default to "contains"), and `LIKE` in `ud query`, which now behaves the same on SQLite and PostgreSQL.

### Bug Fixes

- After one account signed out and another signed in, a browser tab or desktop window left open could still show the previous account's tab titles or recently opened cards. Empty windows now follow the new sign-in, and each window only shows what belongs to the account it was opened for.

### Upgrade Notes

- No new database migrations.
- `ud query` expressions using `LIKE` now match regardless of case on both databases; a query that relied on case-sensitive matching may return more cards.
- **Upgrade the server first, then the desktop app and the CLI.** Restart the desktop app after installing it.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.207.0`.

---

## v0.206.0 (2026-12-14)

**Agents get a one-line description, tabs can be dragged into order, and signing in now lands on a new tab.** This release runs one database migration (00164, adds one column to agents). Back up your database and upgrade the server first.

### New Features

- **Agent descriptions:** each agent has a short description of what it does and when to hand work to it. Edit it on the web or desktop, or with `ud apply`; `ud get agents` and `ud describe agent` show it. Built-in agents get one filled in on upgrade.
- **Drag tabs to reorder them,** on the web and on desktop.
- **Session overview:** zoom with the mouse wheel, drag to pan, and view it full screen.

### Improvements

- Signing in lands on a new tab. Reopening the desktop app, or signing back in to the same account after your session expires, returns you to the tab you were on.
- On the new tab page, agents with a running session come first, and until you have opened a card the recent-cards column offers two ways to start.

### Bug Fixes

- Skip on the welcome dialog works again after the dialog is reopened.
- A card viewed from advanced search, a board or a session now counts as recently opened.
- `ud send-input session <id> --briefing` now tells the waiting agent to stop its turn, so it no longer makes up instructions before the briefing arrives.

### Upgrade Notes

- **Database migration 00164 runs on first start.** It adds a description column to agents and fills it for the built-in ones. Back up your database before upgrading.
- **Upgrade the server first, then the desktop app and the CLI.** An older server silently drops an agent description. Restart the desktop app after installing it.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.206.0`.

---

## v0.205.0 (2026-12-13)

**Finished conversation threads close themselves, attached HTML pages open in a reading view, and the desktop app no longer uses up the Mac's terminals.** This release runs one database migration (00163, adds two columns). Thread auto-close is on by default and acts on existing threads too, so read the Upgrade Notes first. Back up your database and upgrade the server first.

### New Features

- **Threads close themselves:** every 10 minutes the server resolves comment threads that are over. A thread with only agents closes once its sessions have ended, or after a day of quiet; a thread you took part in closes after 7 days of quiet. Threads where you are still mentioned and have not answered, that hold an unanswered choice, or that are marked to keep are left open, as are threads no agent has posted in. A new reply opens a closed thread again.
- **HTML reading view:** a link to an attached HTML file on its own line shows as one entry on the card. It opens a reading view with contents, progress and resume. Clicking an HTML attachment goes straight there, and dragging an `.html` file into a description uploads it and inserts the link.
- **Links in HTML pages:** external links open in a new tab on the web; on desktop a bar asks before handing the link to your browser.

### Improvements

- The card page has the title on its own line, with status and tags changed right under it. The side panel, calendar drawer and board preview use the same header.
- On a Personal deployment the Profile page lists old API keys so you can revoke them.

### Bug Fixes

- The macOS desktop app no longer leaks a terminal device for every session it starts, which after a few hundred sessions left the machine unable to open new terminals.
- `ud login --web` only opens http(s) addresses.

### Upgrade Notes

- **Database migration 00163 runs on first start.** It only adds two columns to comments. Back up your database before upgrading.
- **Thread auto-close is on by default** and also closes old threads that meet the rules, up to 200 every 10 minutes. To preview or disable it, set the system setting `scheduler.thread_sweep.mode` to `dry` (log only) or `off` right after upgrading; the first round runs within 10 minutes.
- **Personal deployments no longer accept API keys.** Existing keys stop working; API keys need a licensed deployment.
- CLI login confirmation is limited to 10 attempts per minute per user.
- **Upgrade the server first, then the desktop app and the CLI.** Restart the desktop app after installing it.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.205.0`.

---

## v0.204.0 (2026-12-12)

**One home card for Alfred across every chat channel, a file explorer that shows every kind of item and loads progressively, `ud login --web`, and sessions on Windows running in a real terminal.** This release runs three database migrations (00160 to 00162); one of them deletes data. Back up your database and upgrade the server first.

### New Features

- **Alfred on one card:** every channel's conversation now lives on Alfred's home card, and direct channels share one thread per day. Replies in a chat thread reach all your connected direct messengers; other comments on the card stay in the app. `/new` starts a new thread on the same card.
- **Explorer shows everything:** all twenty kinds of item appear with their own icon and page, grouped by a Show filter. Boards, projects, saved queries, scheduled jobs, agents, budgets, expenses and the other kinds can now be filed into folders, and moving a folder carries everything in it.
- **Drag into folders:** drag rows and tiles onto a folder, or use "Move to..." on a phone. If only part of a move succeeds you are told which items stayed.
- **`ud login --web`:** confirm a CLI login in the browser with a URL and a one-time code instead of typing a password in the terminal.
- **Windows sessions:** the daemon on Windows runs sessions in a real terminal (ConPTY), so session status, prompt delivery and resizing work as on macOS and Linux.

### Improvements

- Large folders load progressively: folders and counts first, contents as you open them.
- The sessions overview draws agents as rings around the most connected one, and lays machines and cards out in columns that fit your window.
- Error messages have a copy button with the details needed to report them, and the crash screen shows the error.
- Edit history of descriptions now takes much less database space.
- The server uses less memory for terminal sessions nobody is watching.
- "Send to all" no longer adds an @ mention.

### Bug Fixes

- Moving or sharing a folder on SQLite no longer also takes a folder whose name differs only in upper and lower case.
- Permanently deleting a card now removes its links and records on other items, ends its live sessions and moves its child cards to the top level.
- `ud pull` removes files whose card is gone, no longer changes the trailing newline of a body on round trip, and refuses to run when its `.ud/` state is committed to git or lost.
- Only scheduled jobs can set a card to close its sessions when done.
- Readable red and green text and buttons in light and dark mode.

### Known Issues

- Sessions started by the desktop app report only their first "running" until the desktop reads the screen.

### Upgrade Notes

- **Database migrations 00160 to 00162 run on first start.** 00160 permanently deletes attachment links that point at cards which no longer exist (the files themselves are kept). Back up your database before upgrading.
- **Status hooks are removed.** Session status is now read from the terminal screen only. On first start the new daemon removes the entries udctl had added to your Claude Code, Codex and Kimi hook settings; `ud hooks` no longer exists.
- **Description history is compacted** by a background job (`DESCRIPTION_HISTORY_PATCH_ENABLED`, on by default). If you ever roll the server back, first call `POST /api/v1/todolist/description-history/expand-all` as an admin, or compacted versions will not be readable by the old server.
- **Alfred:** old per-channel chat cards are kept; new messages go to the home card.
- **Upgrade the server first, then the desktop app and the CLI.** Update the CLI on every machine that runs a daemon.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.204.0`.

---

## v0.203.0 (2026-12-10)

**Plain text directory sync (first phase) for `ud pull` / `ud push`, a sessions overview you can zoom and pan, with threads and git branch on it, and session status read from the screen for command line agents without hooks.** This release runs five database migrations (00155 to 00159); back up your database and upgrade the server first.

### New Features

- **Text directory sync, first phase:** a directory of cards and notes can be kept in git and carried between two servers or accounts' copies. New cards and notes with an id are created under that id; boards are kept by id in `_ud/boards/`; parent/child links are written as `parent` in the card file; member mentions are written as plain `@Name` and never notify anyone. A directory is bound to the server and account that first synced it, `.ud/` is added to `.gitignore`, and push refuses to run while git has unmerged files.
- **Sessions overview canvas:** the overview is centred and can be zoomed and panned. Threads are drawn under their cards with sessions linked to them, hovering a thread, agent, session or card lights up what belongs together, the agents column shows who dispatches to whom, and sessions on your machines carry a pill with their command line and model.
- **Git on a session:** a session block shows the repository and branch of the directory it started in. Sessions started by the desktop app itself do not show this.
- **Session status without hooks:** the daemon reads the terminal screen to tell whether a command line agent is working or waiting for you. The screen rules come from herdr (Apache-2.0); see `THIRD_PARTY_NOTICES`.
- **Narrow screens:** the session list has an agent strip to filter by agent, and a session's detail lists its exchanges.

### Improvements

- **"Send to":** collapsed to one line, "Send to all" by default. It now decides only who receives this one message and never changes subscriptions; only subscribed members are listed.
- **Thread to conversation:** opening a thread from the overview puts the cursor in the reply box.
- The divider between the conversation and the card pane can be dragged; a double click restores the default.
- Copied tables paste as bordered tables in Gmail; images copied from the editor paste as pictures in other apps.
- A long list of agents folds after seven on the new-conversation page and in the overview.
- Agent sessions started by a scheduled card now end about 10 minutes after the card is done. Set `keep_sessions: true` in the job's payload to keep them running.
- The server does less work for the sessions view, the conversation tree and terminal output, and uses less memory.

### Bug Fixes

- Saving a card description or note over someone else's newer version no longer overwrites it silently: the web editor shows a conflict bar, and `ud apply` refuses a body that changed since it was exported (`--force` overwrites).
- Setting a parent that would make a loop is refused, and an existing loop no longer hangs the hierarchy view.
- A large card tree no longer makes the explorer very slow.
- Dark mode chosen inside the app now applies everywhere, not only when the system is dark.
- Tabbing to an off-screen element on the canvas brings it into view.

### Known Issues

- Pulling into an empty directory does not bring boards; save the boards you need into `_ud/boards/` yourself.
- After a round trip through files, a card body may differ by one trailing newline.
- Two pushes of the same new id at the same moment: the later one reports the id as used by a card you cannot open. Run push again.
- A card permanently deleted elsewhere stays in the directory until `ud pull --full`.
- If someone force-commits `.ud/tracking.json`, a later `git pull` can overwrite or delete your local sync state.

### Upgrade Notes

- **Database migrations 00155 to 00159 run on first start** (new columns and indexes). Back up your database before upgrading.
- **API changes:** new `PUT /api/v1/boards/:id/upsert`, `PUT /api/v1/todolist/:id`, `PUT /api/v1/todolist/:id/notes/:noteId` and `POST /api/v1/workspace/sessions/git`. The new CLI and the web app need this server version for these features.
- **Behaviour change for scripts:** `ud apply` of an exported file is refused if the body changed on the server since the export.
- **Upgrade the server first, then the desktop app and the CLI.** Update the CLI on each machine that runs a daemon to get git and screen status.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.203.0`.

---

## v0.202.0 (2026-12-08)

**Sessions get a view of their own: a Sessions tab in the sidebar and an overview that shows which agent runs where and on which card. The web app gets tabs on wide windows, and desktop windows no longer keep growing in memory.** No database migration; upgrade the server together with or before the web app.

### New Features

- **Sessions in the sidebar:** a fourth sidebar view, Sessions, with the number of running sessions on its tab. Rows are named by their thread and show whether the session is working now or on standby; the folded rail shows the agents that have a session, with a green dot while working.
- **Sessions page and overview:** the Workspace page is now called Sessions, with Overview / List / History at the top. The overview (768 px and wider) draws three columns: agents on the left, one frame per machine holding the sessions running on it (the server in a dashed frame, offline and idle machines as empty frames), and the cards on the right. Working links are moving green dashes, standby ones still grey dots. Hover a card, an agent or a machine to bring forward what it connects to, click an agent or a machine name to see only it, click a session to open its conversation, click a card to open the card. With the system's reduced-motion setting nothing moves, and working and standby stay apart by colour and line style.
- **Tabs on the web:** windows 768 px and wider get the same tab strip as the desktop app. The tab list is kept per browser tab; the last tab cannot be closed, and Cmd/Ctrl-click still opens a browser tab.
- **A new tab is the new-conversation page:** every new tab opens a page with your agent tiles (Alfred first), the message box, a Chat / Quick note switch, links to the overview pages and your recently opened cards. The first message always goes to the selected agent.

### Improvements

- **Memory:** desktop session windows no longer keep growing in memory while the main window saves its caches. The large task, board and thread caches moved from localStorage to IndexedDB and are not rewritten when nothing changed, and settings sync between windows without copying the caches into every window.
- **Desktop tab strip:** back and forward sit at the far left, + follows the last tab, each tab shows an icon for what it holds, and the active tab scrolls into view.
- **"Open" conversations:** the sidebar's open filter counts a thread that was active in the last 30 days, waits on you, or has a live session, instead of every thread never resolved.
- **"Send to":** every pressed agent is mentioned on every reply, including one with no live session in the thread; an agent switched off stays off; typing a mention for someone else no longer drops the pressed agents.
- **Pasted images:** an image pasted into a comment or reply box shows as a tile instead of raw markdown.
- **Member rows:** clicking a member row opens it and its first conversation; the chevron alone folds and unfolds. A shared agent's tile says whose agent it is.
- **Fixes for the two known issues of v0.201.0:** under "waiting on you" the groups open by default, and a long agent name no longer pushes a session row off screen.

### Bug Fixes

- **Server turns:** a turn that times out now ends its session and says why in the thread, instead of leaving the session running and the thread silent.
- **Sessions count:** your own terminal session is no longer counted as an agent at work.
- **New conversation:** an empty first message is not sent and opens no card.
- **Conversation list:** after you answer a thread, clicking a member row opens the next waiting thread instead of the one you just answered; a thread resolved elsewhere leaves the list without reordering it.
- **Session links:** a `?session=` link selects its session every time it is followed, not only on first load.

### Known Issues

- In the sessions overview, an agent that has only standby sessions can be missing its node in the left column when it is mixed with other agents.

### Upgrade Notes

- **No database migration runs in this release.** Back up your database before upgrading anyway, as with every release.
- **API changes:** new `GET /api/v1/workspace/sessions/view` (your live sessions with their thread, card, agent, machine and whether they are working). The Sessions view and overview of this version's web app call it, so upgrade the server together with or before the web app. Existing endpoints keep their responses.
- **Upgrade the server first, then the desktop app and the CLI.**
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.202.0`.

---

## v0.201.0 (2026-12-07)

**A redesigned sidebar for conversations, a new conversation page, and machines you can drain before an update.** Conversations now sit in the sidebar as a tree by member or by card, with pins and a "waiting on you" count; the conversation page shows its participants and sessions; and a machine can stop taking new sessions and wind down the running ones. It runs database migrations 00151 to 00154 on first start.

### New Features

- **Sidebar redesign:** the sidebar is one column with three views: chats, folders and pages. Chats is a tree of your conversations, grouped by member or by card, with the threads waiting on you counted and listed first, a filter for open / waiting on you / all, and groups that load more as you scroll. Pin a member or a card to the top by dragging it, from its menu, or with a long press on touch; your Alfred starts pinned. An "Add agent" row at the end of the member list creates an agent and opens a conversation with it. Short one-time hints explain pinning and the by-member / by-card switch.
- **Folded rail:** the collapsed sidebar shows up to six avatars or card tiles per view, with dots for who is answering and who is waiting on you. Clicking one opens a flyout beside the rail, and a conversation picked there opens in a side column next to the rail while the main area stays where it was. "Chat with X" opens a new conversation with that agent in the same column.
- **All conversations page:** the same tree as a full page, with the by-member / by-card switch and the open / waiting on you / all filter.
- **Conversation page:** a two-row header with the participants and the card the thread belongs to, a full-width message column, choices shown as one row of buttons, and "Send to" toggles for the agents in the thread. The Sessions pane lists every session the thread ever had, including ended ones and colleagues' sessions, with its machine, clock and state, a terminal with input and Stop, and the server's turns.
- **Drain a machine before an update:** `ud cordon daemon <id>` stops a machine taking new sessions, `ud uncordon daemon <id>` undoes it, and `ud drain daemon <id> [--grace-period]` ends pending sessions now and stops running ones at the deadline. A cordoned machine reads "Not taking new sessions" (with the deadline while draining) in the agents hub and the sidebar, and is greyed out with the reason in the "where it can run" picker. Agent sessions on a draining machine are asked once to save their work as a note and end. The desktop app drains its machine before installing an update: it counts down, asks on quit whether to drain, quit now or cancel, and lists the sessions that were ended after the restart.

### Improvements

- **Background tabs on the desktop:** Cmd/Ctrl-click or middle-click on a sidebar row, a rail flyout row, a row of the all-conversations page or the side chat's session line opens it in a background tab named after the conversation. A conversation that is already open is not opened twice.
- **Agents by their display name:** a colleague's agent shows its display name in the conversation page, its participants, the "Send to" line and in the @ mentions of sent messages.
- **"Running" means working now:** a session that answered and is waiting for you is no longer shown as running, timed or hung; a server session answering in another thread reads "waiting for input" in this one.
- **Session briefings arrive whole:** the daemon types a session's briefing only as fast as the agent CLI draws it, so the final Enter is no longer lost behind unread typing.
- **Subscribe button:** the subscribe / unsubscribe toggle on a thread follows your permission on the card.
- **Login:** the server address under server settings can be selected and copied again.

### Bug Fixes

- **Thread sessions:** listing a conversation's sessions no longer fails with a server error on every request.
- **Desktop ghost sessions:** a session the backend no longer lists disappears from the desktop instead of staying "pending".
- **Onboarding:** skipping onboarding, pressing Esc or choosing to just chat no longer turns off consents you had already given.
- **Orphaned data cleanup (admins):** the purge refuses `system` and other non-user owner values with 400 instead of deleting the instance AI provider.

### Known Issues

- After clicking "N waiting on you" in the sidebar, the groups stay folded.
- On the conversation page, a very long agent name can push the session bar past the edge of the screen.

### Upgrade Notes

- **This release runs four database migrations on first start; back up your database before upgrading.** `00151` adds three columns to `daemons` (cordon and drain), `00152` adds one column to `workspace_sessions`, `00153` creates the `thread_participants` and `thread_mentions` tables and fills participants from existing comments, and `00154` fills mentions from unread mention notifications. **The first start takes about ten to twenty seconds longer than usual on a large database, and the server does not answer requests during that time.**
- **API changes:** new `GET /api/v1/conversations/tree/groups`, `GET /api/v1/conversations/tree/conversations`, `GET /api/v1/conversations/{root}/sessions`, `POST /api/v1/daemon/{id}/cordon`, `POST /api/v1/daemon/{id}/uncordon` and `POST /api/v1/daemon/{id}/drain`; `GET /api/v1/conversation-feed` accepts `tree=member|card`; new sessions skip a cordoned machine, and a session that has nowhere else to go fails with the reason `DAEMON_CORDONED`; group member rows carry an agent's `display_name`. The web app of this version calls the new conversation routes, so upgrade the server together with or before the web app. Existing endpoints keep their responses.
- **Upgrade the server first, then the desktop app and the CLI.**
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.201.0`.

---

## v0.200.0 (2026-12-06)

**Budgets in the recycle bin, faster conversations, and budget dates on your own calendar.** Deleted budgets can now be restored, the conversation list and comments refresh with far fewer requests, and budget dates follow your local day. It runs database migrations 00148 to 00150 on first start.

### New Features

- **Budgets in the recycle bin:** a deleted budget now appears in the recycle bin. Its owner can restore it, with its plans, adjustments, shares and expenses intact, or delete it permanently, which also removes its shares and share links. A budget that expenses still point at cannot be deleted permanently: move or delete those expenses first.
- **Orphaned data cleanup (admins):** a new admin entry point previews data left behind by accounts deleted before 2026-10-20 (`GET /api/v1/admin/orphan-owners`) and purges only the previewed ids (`POST /api/v1/admin/orphan-owners/purge`); accounts that still exist are refused. Nothing is cleaned automatically.

### Improvements

- **Faster conversations and comments:** the conversation list endpoint went from about 450 ms to about 60 ms, and the first page of the resource list from about 110 ms to about 60 ms. The web conversation panel now loads in one request, and a new comment triggers 3 requests instead of 9. Comments on other cards no longer reload the open conversation, bursts of refresh events are merged into one, and writing a comment no longer reloads every comment on the card.
- **Budget dates are calendar days in your time zone:** actions taken after midnight no longer land on the wrong day. An adjustment added today counts immediately, adding a plan for today no longer makes the budget vanish from the list or undercount its total, a plan starting tomorrow no longer leaves a one-day gap, and a new budget starts on your local today. The add-plan and add-adjustment dialogs default to your local day.
- **Calendar quick-create follows the new block:** when a new card, or an existing card you schedule from the quick-create popover, lands outside the week or day on screen, the view moves there and highlights it for 2 seconds. In Month view it moves to that month, and highlights the "+N" row when the block is collapsed there.

### Bug Fixes

- **Budget totals:** for budgets whose plan does not start at the beginning of a period (a weekly plan not starting on Monday, a monthly plan not starting on the 1st, a yearly plan not starting on 1 January), totals and remaining amounts now count a period only from its plan date, matching the ledger.
- **Budget invitations no longer downgrade:** accepting an invitation with a lower permission than the one you already have keeps your current permission. A higher-permission invitation still upgrades it, and owners can still lower a permission by hand.
- **Budget date range:** budget, plan and adjustment dates must lie between 1970-01-01 and 2099-12-31; dates outside it are refused with a clear message, and so is an out-of-range ledger reference date.
- **Transactions page:** the "Budget · Plan" filter no longer lists a budget that was deleted elsewhere after a full page reload.
- **Scheduled jobs of deleted accounts:** a due scheduled job whose owner account no longer exists is now disabled instead of creating cards.
- **Leaving a group:** cleanup no longer stops when the member leaving the group has no account any more.

### Upgrade Notes

- **This release runs three database migrations on first start; back up your database before upgrading.** `00148` adds comment thread indexes, `00149` adds nullable or defaulted columns to `scheduled_jobs`, `custom_field_definitions`, `daemons` and `projects` (no backfill), and `00150` drops the comment index that `00148` supersedes.
- **API changes:** new `GET /api/v1/conversation-feed` (the web app of this version calls it, so upgrade the server together with or before the web app); budgets gain a restore route and permanent delete, which returns `409 BUDGET_HAS_EXPENSES` while expenses point at the budget; out-of-range budget dates return `400 BUDGET_DATE_OUT_OF_RANGE`; a new diagram's `createdBy` now records its source like other items. Existing endpoints keep their responses.
- **A few existing budget plans may show one day earlier** after the switch to calendar days.
- **Upgrade the server first, then the desktop app and the CLI.**
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.200.0`.

---

## v0.199.2 (2026-12-04)

**Security and budget fixes.** This patch release hardens queue task handling, shared budget expense boundaries, and hidden-item visibility, and fixes budget invitation permissions and daily/month-end budget calculations.

### Bug Fixes

- **Queue task hardening:** `POST /api/v1/queue/task` now keeps only whitelisted fields and returns 400 for server-only task types; predefined saved queries can no longer be injected into another user's account.
- **Shared budget boundaries:** budget collaborators can no longer move another user's expense into a different budget or remove it from its budget; the budget field on the expense detail page is now read-only for non-owners.
- **Hidden and binned items:** collaborators can no longer read or modify hidden expenses and incomes; expenses belonging to a budget in the recycle bin no longer appear in a sharee's expense list.
- **Daily budget plans:** totals and remaining amounts for `daily` budget plans are now accumulated per day; when a `daily` plan follows another plan, the ledger now includes the previously missed first day.
- **Month-end monthly budget plans:** for monthly plans starting on the 29th, 30th, or 31st, ledger dates no longer drift and the previously missing period is restored while the budget total stays unchanged.
- **Budget invitations:** fixed an issue where accepting a budget invitation link created with Read or Write permission returned 400; invitations for all three permission levels (`read`, `write`, `admin`) can now be accepted and grant the permission specified in the invitation.
- **CLI help:** updated `ud apply` budget help text to document `initial_amount`, `adjustments`, and the single-currency rule.

### Upgrade Notes

- **No schema migrations are added in this release; back up your database before upgrading.**
- **API behaviour change:** `POST /api/v1/queue/task` now discards non-whitelisted payload fields and rejects server-only task types with HTTP 400; non-owners attempting to change an expense's budget are refused.
- **Upgrade the server first, then the desktop app and the CLI.**
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the desktop app instead (do not mix the two). Then confirm `ud --version` prints `udctl version 0.199.2`.

---

## v0.199.1 (2026-12-04)

**One permission model across all your data.** Cards, files, budgets, expenses, boards, agents and the other top-level items now follow the same rules for reading, sharing, deleting and tagging. This release also fixes many error responses. It runs database migrations 00141 to 00147 on first start.

**v0.199.0 was withdrawn and never deployed: its CLI and Linux desktop builds failed a release check. Use v0.199.1, which carries everything listed under v0.199.0 plus the fix needed to publish them.**

### New Features

- **Group skills can be read-only or read-write**, chosen per skill by the owner. Existing skills stay read-only for the group; only the owner can delete or re-share.
- **Tags, folder path, metadata and project are stored the same way on every top-level item**, and tag counts now include files, incomes and other items, not only cards.
- **Zoom and pan in image previews**: wheel or pinch to zoom at the pointer, drag to pan, fit button; the full-screen exit is no longer under the desktop title bar.

### Improvements

- **A deleted card opens in full** (subtasks, links, comments, attachments) for people who can read it, and links you cannot see are counted instead of silently dropped.
- **Deleted budgets go to the recycle bin**; hiding a budget is now a separate thing.

### Bug Fixes

- **Group members see the subtasks and linked cards** of a card shared with them.
- **Files attached to a card by a short id now show on the card**, including older ones (migration 00141).
- **Moving a folder whose path contains non-ASCII characters** no longer cuts characters off.
- **Tag counts follow the owner** when a read-write group member retags a card or file.
- **Desktop daemon:** two messages sent to one session in quick succession are delivered one at a time.
- **`ud pull`** no longer writes filenames longer than 255 bytes (long Chinese titles), and heals over-long tracked names cleanly on Linux too.
- **Agents acting for you** now have captures and preference changes recorded under your account.
- **Security hardening:** moving a board into a group requires being an admin of that group; creating a card in a group requires membership; manual image-processing routes only process your own queued tasks.
- **Clearer error codes.** Several requests that answered 500 now answer 400, 404 or 409: invalid account, budget, budget plan or adjustment, expense and income fields (including negative amount and missing currency), linking a card with an empty list, unknown backup job or file, a backup job that is not completed, updating an unknown user. A server panic no longer answers an empty 200.

### Upgrade Notes

- **Database migrations 00141-00147 run on first start. Back up the database first.** 00141 repairs card attachment links stored under a short id; 00142 adds a group permission to skills; 00143 unifies the group permission on prompts, agent teams and agent CLIs; 00144 adds soft-delete columns to budgets; 00145 adds created_by / updated_by to agent configs and backfills existing rows from the owner; 00146 adds tags, path, metadata and project columns; 00147 normalises empty tags and metadata (PostgreSQL also adds NOT NULL constraints).
- **Behaviour change:** group members can no longer read a card whose group permission is empty, nor its comments and slots.
- **Removed:** `POST /api/v1/queue/task/{taskId}/status`. Queue task status is now set only by the server; calls to this endpoint return 403 ROUTE_NOT_REGISTERED.
- **Behaviour change:** the board list no longer shows boards whose group permission is empty (the owner still sees them). Moving a card or file folder is refused as a whole if any descendant would go deeper than 32 levels. Hidden expenses and incomes no longer count in tag usage. Creating a budget accepts `daily` and no longer accepts `quarterly`. Card queries no longer have the `deleted_at` and `deleted_by` fields; a filter saved in the browser on those two columns is refused.
- **Expect larger tag lists:** on first start tag counts are recalculated, and tags used on files, incomes and other non-card items now appear.
- **Behaviour change:** agent CLIs can be shared with a group read-only only; recurring expenses are no longer readable or writable through a share.
- **Upgrade the server first, then the desktop app and the CLI.**
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the app instead (do not mix the two). Then `ud --version` must print `udctl version 0.199.1`.

---

## v0.199.0 (2026-12-04)

**One permission model across all your data.** Cards, files, budgets, expenses, boards, agents and the other top-level items now follow the same rules for reading, sharing, deleting and tagging. This release also fixes many error responses. It runs database migrations 00141 to 00147 on first start.

**Withdrawn: this version was never deployed and its CLI and Linux desktop packages were never published. Use v0.199.1.**

### New Features

- **Group skills can be read-only or read-write**, chosen per skill by the owner. Existing skills stay read-only for the group; only the owner can delete or re-share.
- **Tags, folder path, metadata and project are stored the same way on every top-level item**, and tag counts now include files, incomes and other items, not only cards.
- **Zoom and pan in image previews**: wheel or pinch to zoom at the pointer, drag to pan, fit button; the full-screen exit is no longer under the desktop title bar.

### Improvements

- **A deleted card opens in full** (subtasks, links, comments, attachments) for people who can read it, and links you cannot see are counted instead of silently dropped.
- **Deleted budgets go to the recycle bin**; hiding a budget is now a separate thing.

### Bug Fixes

- **Group members see the subtasks and linked cards** of a card shared with them.
- **Files attached to a card by a short id now show on the card**, including older ones (migration 00141).
- **Moving a folder whose path contains non-ASCII characters** no longer cuts characters off.
- **Tag counts follow the owner** when a read-write group member retags a card or file.
- **Desktop daemon:** two messages sent to one session in quick succession are delivered one at a time.
- **`ud pull`** no longer writes filenames longer than 255 bytes (long Chinese titles).
- **Agents acting for you** now have captures and preference changes recorded under your account.
- **Security hardening:** moving a board into a group requires being an admin of that group; creating a card in a group requires membership; manual image-processing routes only process your own queued tasks.
- **Clearer error codes.** Several requests that answered 500 now answer 400, 404 or 409: invalid account, budget, budget plan or adjustment, expense and income fields (including negative amount and missing currency), linking a card with an empty list, unknown backup job or file, a backup job that is not completed, updating an unknown user. A server panic no longer answers an empty 200.

### Upgrade Notes

- **Database migrations 00141-00147 run on first start. Back up the database first.** 00141 repairs card attachment links stored under a short id; 00142 adds a group permission to skills; 00143 unifies the group permission on prompts, agent teams and agent CLIs; 00144 adds soft-delete columns to budgets; 00145 adds created_by / updated_by to agent configs and backfills existing rows from the owner; 00146 adds tags, path, metadata and project columns; 00147 normalises empty tags and metadata (PostgreSQL also adds NOT NULL constraints).
- **Behaviour change:** group members can no longer read a card whose group permission is empty, nor its comments and slots.
- **Removed:** `POST /api/v1/queue/task/{taskId}/status`. Queue task status is now set only by the server; calls to this endpoint return 403 ROUTE_NOT_REGISTERED.
- **Behaviour change:** the board list no longer shows boards whose group permission is empty (the owner still sees them). Moving a card or file folder is refused as a whole if any descendant would go deeper than 32 levels. Hidden expenses and incomes no longer count in tag usage. Creating a budget accepts `daily` and no longer accepts `quarterly`. Card queries no longer have the `deleted_at` and `deleted_by` fields; a filter saved in the browser on those two columns is refused.
- **Expect larger tag lists:** on first start tag counts are recalculated, and tags used on files, incomes and other non-card items now appear.
- **Behaviour change:** agent CLIs can be shared with a group read-only only; recurring expenses are no longer readable or writable through a share.
- **Upgrade the server first, then the desktop app and the CLI.**
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the app instead (do not mix the two). Then `ud --version` must print `udctl version 0.199.0`.

---

## v0.198.0 (2026-12-01)

**One rule for what you may change: a card, file, diagram or skill that is shared with you read-only now stays read-only everywhere.** Also in this release: a shared recycle bin view, `ud get sessions` by status and creation date, and Antigravity CLI as a default agent CLI. No database migrations.

### New Features

- **`ud get sessions` can show every session and filter by creation time.** `--status all` removes the status filter, and `--since` / `--until` take `30m`, `2h`, `3d`, `1w`, a date or an RFC3339 time. Without `--status`, a time filter covers every status. These options need a 0.198.0 server; against an older one the date filter stops with an error instead of listing everything.
- **Antigravity CLI (`agy`) is a default agent CLI.** Agents you have already set up keep the CLI they use.
- **Quick Note can start a session from a CLI badge.** A note whose only mention is one agent CLI (for example `@claude`) saves the card and starts a session on an online machine with no agent.
- **Mermaid diagrams download as PNG and JPEG**, as well as SVG. The desktop app's `.md` editor now previews them.
- **Daily recap job.** Each user gets one scheduled job for a daily recap, sent to their own Alfred. It is created switched off.
- **Recycle bin shows what is shared with you.** Deleted cards, files and skills you can read are listed; only the owner can restore or delete them permanently, and the buttons are hidden for everyone else.

### Improvements

- **About is part of General settings**, showing the web app's version next to the server's.
- **Calendar:** drag the left edge of the edit drawer to widen it.
- **Read-only shares look read-only.** The web app no longer offers edit, link, upload or delete actions that the server would refuse.
- **Plugins settings say why a plugin list failed to load**, including when the server is too old.

### Bug Fixes

- **Deleting or moving a folder only touches what is yours.** A folder delete could remove a diagram or possession another person had shared with your group, and moving a folder could change the path of a card shared with you read-only. Your own skills in a deleted folder are now removed too.
- **Share links of a card are visible to its owner only.**
- **Write permission is checked on the card, file or diagram being changed.** This covers attaching and detaching files and diagrams, choosing a parent or linked card, diagram rollback and version deletion, and attachments on a deleted card.
- **Members with read and write access can start and close a sprint** on a shared board.
- **Pinned cards keep their notes after a reload.**
- **Clear errors instead of "internal error"** for linking to a card that is deleted or not visible to you, and for creating an expense with a missing file.
- **Starting an agy session delivers the briefing**, and a failed trust prompt names the CLI that actually ran.
- **Frequent setting changes no longer fail** on PostgreSQL servers under load.

### Upgrade Notes

- **No database migrations and no new settings.**
- **Upgrade the server first, then the desktop app and the CLI.** The new `ud get sessions` options need server 0.198.0.
- **Behaviour change:** scripts or integrations that wrote to something shared with them read-only are now refused. Skills shared with a group can be changed by their owner only.
- CLI: `npm i -g @oatnil/ud` or `brew update && brew upgrade ud`; if you installed the CLI from the desktop app, update the app instead (do not mix the two). Then `ud --version` must print `udctl version 0.198.0`.

---

## v0.197.0 (2026-11-29)

**Months are now counted in your own time zone, not in UTC.** Also in this release: a list of the devices that sync photos, and a fix for agents that were meant to run on one of your machines but ran on the server. No database migrations.

### New Features

- **Sync devices on the Photos page.** The filter row shows "Sync devices" with a count when any device has photo sync set up. The list gives each device's name, whether sync is on, Wi-Fi only, and when it last synced or reported; a device not heard from for more than 7 days shows only that time. You can remove a device's record. This removes the record only, not photos, and the device reappears the next time it reports. It does not turn sync on or off on another device.
- **API: transactions by month.** `GET /api/v1/transactions` returns one month of expenses and income together, grouped by day with totals per currency, and `GET /api/v1/transactions/months` lists the months that have records. No screen in this release uses them yet.
- **API: expenses by attachment.** `GET /api/v1/expense?resource_id=` returns the expenses recognized from the given files (up to 50 ids).

### Bug Fixes

- **Monthly totals and budgets follow your time zone.** This month's income, expense and budget "Spent" cut months at UTC midnight, so east of UTC anything recorded early on the 1st counted in the previous month (in UTC+8, before 08:00), and the current month could show too little or nothing. The web and desktop apps now send the device's time zone. In the API, `GET /cash-flow` and `GET /budget-with-expenses` take an optional `tz` (an IANA name such as `Asia/Singapore`); without it they count in UTC as before.
- **Dates of expenses and income show your local day.** Some places, including the edit form, the recurring payments list and the `ud` CLI, showed the UTC day, one day early for records made in the first hours of a day east of UTC.
- **Agents pinned to a machine run there.** `ud apply` did not send `runtimes`, so an agent created with `daemon_mode: fixed` and `default_daemon_id` ran on the server. The CLI now sends `runtimes`, and the server places a fixed agent with a default machine and no `runtimes` on that machine.

### Upgrade Notes (self-hosted)

- Back up your database before upgrading. There are no new migrations, environment variables or settings.
- Upgrade the server before the apps and the CLI.
- **`ud apply` of an Agent now refuses unknown keys under `spec`.** Before, they were ignored silently. If a manifest of yours is refused, remove or correct the key it names.
- **Agents created before this upgrade are not moved.** If one should run on your machine but runs on the server, set its `runtimes` to `["daemon:<machine-id>"]`.
- Upgrading the CLI: `npm i -g @oatnil/ud` (npm), `brew update && brew upgrade ud` (Homebrew), or install the new desktop app if the app installed your `ud`. Use one route, not several. Check with `ud --version`, which must print `udctl version 0.197.0`.

---

## v0.196.0 (2026-11-27)

**Recurring expenses (first step): a place for subscriptions, contracts and instalments, on the web, in the desktop app, in the CLI and in the API.** There is no recurring expenses screen in the iOS app yet. Two database migrations run on first start.

### New Features

- **Recurring expenses page.** In the finance group: monthly fixed outflow per currency, split into what is locked in and what you can cancel; items worth a look; the next 60 days with monthly subtotals; and every plan with its price steps, lock-in periods left and today's exit cost where there is one.
- **Record a period.** Recording a period saves an ordinary expense linked to the plan. A plan is never counted in any total by itself, and no expense is created automatically.
- **Ending a plan.** Paid off or terminated early: nothing more falls due. Unsubscribed: a bill for the period already started still shows as the last one.
- **Dates explained in the form.** The end date and lock-in date say what they mean (the last day covered, not the last payment date), and a preview line counts the periods before you save.
- **On the item's page.** A possession with an active plan shows that you are still paying for it, with a link to the plan.
- **CLI and API.** `ud get | describe | apply | delete recurring-expense` (short name `rexp`), `ud get recurring-expense --attention`, `ud cook recurring-expense`, the payment link on expenses (`ud get expense --recurring <id>`), and `/api/v1/recurring-expense`.

### Improvements

- **Built-in guidance for money records.** The default instructions of the built-in Alfred agent now say that expenses, income, possessions and recurring expenses are product records to be written when you mention them, not memory notes. This reaches newly created Alfred agents only; an existing Alfred keeps its instructions. The built-in `ud-cli` skill, which existing instances do receive, lists the money record types.

### Bug Fixes

- **Stopping the sharing of an expense now works.** Taking an expense back from a group reported success but left it shared: group members could still read and edit it. See the upgrade note below.
- **Clearing fields on an expense.** Removing an expense's budget or description, or unhiding it, reported success and changed nothing. It now saves.

### Upgrade Notes (self-hosted)

- Back up your database before upgrading. Two migrations run on first start (`00139`, `00140`); both only add (a new table, and new columns on expenses).
- No new environment variables or settings.
- **If you ever stopped sharing an expense with a group on 0.195.1 or earlier (instances with groups), it is still shared.** The upgrade does not change existing data. After upgrading, stop sharing those expenses again. This includes the CLI: if you ever ran `ud unshare expense` on 0.195.1 or earlier, run it again after upgrading.
- Upgrade the server before the apps and the CLI: the recurring expense screens and commands need a 0.196.0 server.
- Upgrading the CLI: `npm i -g @oatnil/ud` (npm), `brew update && brew upgrade ud` (Homebrew), or install the new desktop app if the app installed your `ud`. Use one route, not several. Check with `ud --version`, which must print `udctl version 0.196.0`.

---

## v0.195.1 (2026-11-26)

**Fix release: notes take only the height of their content, the editor's save bar no longer covers the line you are writing, `.drawio.png` files get their Edit button back, and signing out now clears the Explorer's cached file names.** It changes the web app, the desktop app and the backend. Everything in v0.195.0 is in this release as well.

### Improvements

- **Notes are as tall as what is in them.** A one-line note no longer takes a large empty block, and entering edit mode barely moves the page. The edit buttons sit on the note's footer row, and a new note's editor starts small.
- **Long notes keep their buttons in reach.** On a tall note the footer row (author, time, actions) stays at the bottom edge of the visible area, and Edit opens the editor where you are reading instead of at the end.
- **Finding plugins from a file.** The Open with menu ends with "Add plugin…" on every file. A plugin that is not installed now says what clicking it does (install, request, waiting for an admin, or turned down).

### Bug Fixes

- **Signing out clears the Explorer cache.** After signing out and signing in with another account in the same browser or app, the Explorer could show the previous account's file names. The cache and the list of open folders are now wiped, and the cache written by earlier versions is discarded.
- **The save bar no longer covers your text.** While editing inline, the line being written stays above the sticky save bar.
- **`.drawio.png` has its Edit button again.** With the draw.io plugin not installed, the button leads to a page that offers the install; installing it while the file is open now updates the button.
- **Copy for Excel / Numbers guards against formulas.** A cell that would be read as a formula is pasted as text, as the CSV export already did.
- **Deleting or restoring a card that is not in the recycle bin** now answers with a clear error (400 `TASK_NOT_DELETED`) instead of a server error.

### Upgrade Notes (self-hosted)

- **Update the server before the apps and the CLI.** Back up your database before upgrading, as with every release.
- **No database migrations and no new settings** in this release.

The CLI is not changed by this release, but its version number moves with it. Upgrade it yourself with one of the following (pick the one you installed with):

```bash
npm i -g @oatnil/ud # installed with npm
brew update && brew upgrade ud # installed with Homebrew
```

If your `ud` came from the desktop app, install the new desktop app instead (from the download page, or `brew upgrade --cask undercontrol`). Then check: `ud --version` must print `udctl version 0.195.1`.

---

## v0.195.0 (2026-11-24)

**Feature release: the Explorer gets folder management and remembers where you were, tables can be copied and downloaded, and the desktop update check says why it failed.** It changes the web app, the desktop app and the backend. Everything in v0.194.1 is in this release as well.

### New Features

- **Tables can be copied and downloaded.** Every table, in read-only view and while editing, shows a small bar at its top-right corner on hover. It copies the table for Excel or Numbers, copies it as CSV, and downloads it as .xlsx or CSV.
- **Folders in the Explorer.** In the Explorer window a folder can be renamed or deleted (right-click menu, F2, Delete). The window toolbar has a New button that creates a task or a document in the folder on screen. In the docked tree, New folder makes a real empty folder and lets you name it in place.
- **Select, copy and paste across table cells.** Drag across cells in the editor to select them, copy them, and paste them back as a grid.

### Improvements

- **The Explorer remembers its state.** The folders you had open, and whether the docked Explorer was open, come back the next time.
- **Explorer search is easier to read.** It opens the folders that hold hits, also matches folder names, and the Unfiled count equals the number of hits.
- **Undo after deleting a task.** A toast with Undo appears after a task is deleted from the Explorer.
- **Clearer Explorer wording.** The move dialog reads Explorer and Move here, and a folder name says when characters in it were replaced. Rename from the right-click menu keeps the cursor in the input.
- **Deleted elsewhere, gone here.** A task deleted in another window or on another device disappears from the Explorer, and the open card shows a deleted banner instead of loading forever.
- **Desktop: the update check says why it failed.** The title bar keeps showing "Update check failed" with the reason (network, timeout, certificate, server, manifest), Settings has the detail with a Copy details button, and the failure is written to the log file.
- **Sidebar.** Workspace now sits under the Conversations entry for every account, and the "Paste to add note" row no longer pushes the workspace task panel down when it gets focus.
- **API keys.** The key list shows one badge per resource (Tasks Read, Create and so on), and a key that never expires says Never expires.
- **Task pages load faster.** Attachments load alongside the task, and the page shows a loading row until they arrive instead of "no attachments" or "no comments".
- **Notifications.** Messages that used to appear in a second style now all appear through the same notification area.
- **Editor.** Rendered Mermaid, math and quote blocks no longer show their source next to the picture.
- **Downloads.** A downloaded file keeps its full name, including names that contain an underscore or non-ASCII characters.

### Upgrade Notes (self-hosted)

- **Update the server before the apps and the CLI.** Back up your database before upgrading, as with every release.
- **No database migrations and no new settings** in this release.
- **Download links signed before the upgrade stop working** (RESOURCE_URL_SIGNATURE_INVALID) for at most their 15-minute lifetime. Reload the page to get a new one.

The CLI is not changed by this release, but its version number moves with it. Upgrade it yourself with one of the following (pick the one you installed with):

```bash
npm i -g @oatnil/ud # installed with npm
brew update && brew upgrade ud # installed with Homebrew
```

If your `ud` came from the desktop app, install the new desktop app instead (from the download page, or `brew upgrade --cask undercontrol`). Then check: `ud --version` must print `udctl version 0.195.0`.

---

## v0.194.1 (2026-11-24)

**Patch release: fixes the Docker images that v0.194.0 failed to publish, and changes how stored files are served for download.** It changes the backend, the Docker images and the desktop app. Everything in v0.194.0 (installable draw.io and Excalidraw plugins, Electron 45 and macOS 13 or later, in-app update on Windows and Linux) is in this release as well.

### Bug Fixes

- **Docker images: v0.194.0 has none, v0.194.1 is the first of this line.** The image build for v0.194.0 stopped because the build stage lacked the plugin files it checks, so no v0.194.0 image was published. Self-hosted Docker installs go from v0.193.0 straight to v0.194.1.

### Improvements

- **Stored files are served more carefully.** The browser now opens a downloaded file inline only for a short list of types it cannot run as a page (plain text, common image and video types, PDF). Everything else is downloaded as a file, with a policy that stops it from running in the app's origin. **Markdown and CSV files now download instead of opening in the browser tab.** The same rule applies to the local-disk store and to S3-compatible storage.

### Upgrade Notes (self-hosted)

- **Update the server before the apps and the CLI.** Back up your database before upgrading, as with every release.
- **Coming from v0.193.0 or older:** the v0.194.0 notes below apply as well (migration 00138 runs on first boot and only adds two tables; optional `UD_PLUGIN_DIR`; offline servers put the plugin package file in the `seed` folder; macOS 13 or later for the desktop app).
- **Coming from v0.194.0:** no database migration and no new setting.
- **Desktop:** install the new app by hand if the installed one cannot update in-app. If the app does not start after an in-app update, install it again from the download page.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.194.1`.

## v0.194.0 (2026-11-23)

**Minor release: draw.io and Excalidraw become installable plugins instead of being packed into every install, the desktop app moves to Electron 45 (macOS 13 or later), the desktop package gets smaller, and the desktop app can update itself on Windows and Linux.** It changes the backend, the web app, the desktop app and the Docker images. **Update the server first:** the new web and desktop apps call plugin endpoints an older server does not have.

### New Features

- **Plugins: an editor can now be installed instead of shipped.** In Settings > Plugins an admin installs a plugin from a package file (`.udplugin`); every other user can only ask for one from the official list, and an admin approves the request. An admin's own request is approved in the same step, so on a single-user instance nothing waits. An approved plugin is available to every user of the instance. A plugin runs in a sandboxed frame with no access to your login or to the app's API, and Save, Save & close and the unsaved-changes question stay the app's own. Plugins you had added to your own account before this release are moved onto the same path the first time the new app loads when you are an admin; for any other user they keep working for that user only, as before.
- **draw.io is now the first official plugin, and Excalidraw the second.** Opening or creating a `.drawio`, `.drawio.png` or `.excalidraw` file works as before once the plugin is installed. If it is not installed yet, the file's page and the New menus show an install panel instead of raw text, and it opens in the editor as soon as the install finishes. The first install downloads the package from the udctl download site (draw.io about 30 MB, Excalidraw about 16 MB); a server without internet access can be given the file by its operator (see Upgrade Notes).
- **Desktop: the app updates itself on Windows and on Linux (AppImage), as it already did on macOS.** Windows checks the package and installs it silently (per-user and per-machine installs); Linux installs the downloaded AppImage. A build that includes this can update in-app to the next release.

### Improvements

- **A much smaller install.** draw.io and Excalidraw no longer ship in the web build, the Docker images, the standalone server or the desktop app: the built web app is about 124 MB smaller (154 MB to 31 MB with its compressed copies). The desktop app also stops carrying a second copy of the web app inside the server it runs, and drops the Chromium language files other than English and Chinese (about 44 MB installed on macOS). Desktop installers are built with a more compact disk-image format on macOS.
- **Desktop: Electron 38 to 45** (Chromium 140 to 156, Node 22 to 24). **macOS 13 or later is now required; macOS 12 is no longer supported.** On macOS 12 the app is told there is no update instead of downloading a package that cannot start.

- **Desktop: a window opened from a non-main window can only be blank or the app's own page.** Web links opened that way go to your browser instead.

### Bug Fixes

- **Desktop: windows that open another window (for example a task window starting a download) keep working on Electron 45.** A blank window opened first and navigated afterwards used to come back empty.

### Upgrade Notes (self-hosted)

- **Update the server before the apps and the CLI.**
- **One database migration, 00138 (SQLite and Postgres), runs on first boot.** Back up your database before upgrading, as with every release. It adds two new tables for plugins and plugin install requests and changes no existing row.
- **New optional setting `UD_PLUGIN_DIR`:** where approved plugin packages are unpacked. The default is `plugins` inside the data directory, so nothing needs setting. The desktop app sets it itself.
- **draw.io and Excalidraw are no longer inside the server.** After the upgrade, the first `.drawio` or `.excalidraw` shows an install panel; an admin installs the plugin there (it downloads from the udctl download site). **An instance with no internet access:** put the package file, under its published name (for example `drawio-32.3.0-ud1.udplugin`), into the `seed` folder inside the plugin directory, then install from the panel; the package digest is checked either way.
- **Desktop: macOS 13 or later is required.** Install the new app by hand (download page, or `brew upgrade --cask undercontrol`) unless the installed one is 0.191.0 or later, which can update in-app. If the app does not start after an in-app update, install it again from the download page.
- **No other environment variable needs to be set. iOS is not part of this release.**

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.194.0`.

---

## v0.193.0 (2026-11-22)

**Minor release: a file keeps stable version numbers and can be restored to an older version, an open preview shows a file's new content as soon as it is replaced, an admin can give an API key system administration for at most 7 days, and the Finance and Dashboard switches are gone.** It changes the backend, the web app, the desktop app and the `ud` CLI. **Update the server first:** the new web and desktop apps call the restore endpoint, which an older server does not have.

### New Features

- **File versions: a dialog to look at, restore, download and delete older versions.** Open it from the new Versions row on a file's page, from the preview, from an HTML embed in a card, from the explorer pane, or from the history link on the "new version" bar. The current version is on top; every row shows its stored number, the time to the minute, who made it and its size. Select a row to preview that version in place, with a toggle between the current one and the selected one. Restore asks once, then makes that version current again: the version it replaces is kept under its own number, the restored one leaves the history list and the file takes the next number. Restoring does not change the storage you are billed for. Download saves `name.vN.ext`.
- **`ud restore file-version <id> <n>`** makes a replaced version current again; the receipt names the old, new and kept numbers. `ud describe file <id> --history` now starts with the current version (`vN`, since, by) and lists the replaced versions newest first, with their stored numbers, when each became current (local time with its UTC offset) and who made it so. When an agent replaces a file on a person's behalf, the history names the agent.
- **An admin account can give an API key `system:admin`.** The create-key dialog shows a "System administration" box to admin accounts only: it is off by default, it is not part of "select all", and ticking it shows a red warning and limits the expiry to 1 hour, 1 day or 7 days (default 1 day). Keys that carry it are marked in the key list. The server enforces the cap: `POST /auth/api-keys` with `system:admin` and any other expiry, or none, answers `400 AUTH_APIKEY_ADMIN_EXPIRY_TOO_LONG`. A non-admin account still gets `403`. Keys without `system:admin` are unchanged.

### Improvements

- **An open preview follows a replaced file.** When a file's content is replaced, previews, the resource page, the explorer pane and HTML or image embeds in card bodies show the new version. An HTML document loads behind the current one and takes its place at the position you were reading, unless you have already clicked or typed in it, in which case a bar offers the new version. PDF, video and audio always go through the bar. An editor never reloads on its own and tells you the file changed elsewhere.
- **Login: the account field is marked as a username and the password field in link dialogs as the current password**, so password managers offer to fill them.

### Bug Fixes

- **Desktop: the Done button of the sidebar's Edit panel can be clicked.** On macOS and Windows the panel started under the title bar's drag area, which swallowed the click; it now starts below the title bar.

### Removed

- **The Finance and Dashboard switches in Settings are gone, and so is the Features section.** The Dashboard switch gated nothing. Finance is now listed in the sidebar, in the edit-mode catalog, in the command palette and for the AI navigate tool like any other page, for everyone: if you had switched Finance off, the sidebar now shows Accounts (the Finance pages) again. To hide a page, use the sidebar's edit mode. Default currency moved to Settings > System & Language.

### Upgrade Notes (self-hosted)

- **Update the server before the apps and the CLI.**
- **One database migration, 00137 (SQLite and Postgres), runs on first boot.** Back up your database before upgrading, as with every release. It adds a stored version number to each replaced file version and fills it with the numbers the history showed before, so nothing you see changes at the upgrade. From then on the numbers are fixed: deleting a version leaves a gap in the numbering (for example v1, v3) instead of renumbering the rest. That is by design.
- **No new environment variable needs to be set.**
- **iOS is not part of this release.**
- **Desktop: install the new app by hand** (download page, or `brew upgrade --cask undercontrol`) unless the installed one is 0.191.0 or later, which updates in-app.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.193.0`.

---

## v0.192.0 (2026-11-22)

**Minor release: a new desktop install connects to the official server by default, the official site can open sign-up without an invite code, and sign-ups per day can be capped, with an invite-a-friend bonus on daily AI points.** It changes the backend, the web app, the desktop app and the `ud` CLI. **Update the server first:** the new web and desktop apps read sign-up state fields that an older server does not send.

### New Features

- **Desktop: a new install connects to the official server on first launch, and the login page has a switch with three choices: Official, Local and Custom.** An existing install keeps the server it already uses. Custom takes an address you type (it is remembered). Local is the backend built into the app; while that backend is down the login page says so, with Retry and Details, and does not send anything to whatever else holds the port.
- **Sign-up without an invite code, as an operator switch.** The new setting `REGISTRATION_INVITE_CODE_REQUIRED` (environment variable or flag, default `true`, which changes nothing). Set it to `false` with `REGISTRATION_ENABLED=true` and `POST /auth/register` takes only email and password; the web and desktop login pages then hide the invite-code field and the "get code" button, and Profile hides the Invite Friends card.
- **Daily sign-up limits, in three separate pools:** ordinary sign-ups, sign-ups that use an invite link, and visitor accounts. System settings `registration.daily_limit`, `registration.invited_daily_limit` and `registration.visitor_daily_limit`: `-1` means no limit (the default), `0` means closed for the day. A new day starts at 00:00 UTC. When a pool is full the login page shows "today's sign-up slots are full" with the reopening time, the visitor button is hidden when the visitor pool is full, and the API answers `429 AUTH_SIGNUP_DAILY_LIMIT_REACHED`. A sign-up that then fails gives its slot back. Changing a limit on the admin page applies from the next sign-up, with no restart.
- **Invite a friend for more daily AI points.** Off by default (`referral.enabled`). When on, every counted invitee adds `referral.bonus_per_invite` (default 5) to the inviter's daily AI points, up to `referral.bonus_cap` (default 50); the invitee gets a bonus too. The Profile page's Invite Friends card shows your link, the counted friends and why any friend was not counted, and a new "Today's AI points" row shows used and limit as base plus invites. A notification tells you when a friend's sign-up is counted. At most two invitees per network per day count. Switching the program off stops new invitations from counting; bonuses already earned stay. `GET /ai/usage` now returns `base` and `referral_bonus`.

### Improvements

- **macOS update check cleans up after itself:** the temporary folders of a downloaded update are removed completely, so a verified update no longer leaves an `app.asar` behind.
- **The macOS in-app update refuses to go backwards.** Before an update can be installed the app checks the downloaded package: the file names in the update list, the package's signature against the running app, the same app identifier, and a version that is exactly the announced one and newer than the running one. A package that fails is deleted and shown as a retryable verification error in the title bar and in Settings.
- **Shared accounts: history only moves with its owner's rows.** Account history that belongs to another user keeps its own group when an account is saved, shared, or deleted.

### Bug Fixes

- **Editing, deleting or sharing an account that is not yours, or does not exist, answers 404 instead of a server error (500).** This covers `PUT /account/:id`, `DELETE /account/:id`, `PUT /account/:id/share` and `DELETE /account-history/:id`; a stranger's id and a missing id give the same answer.

### Upgrade Notes (self-hosted)

- **Update the server before the apps and the CLI.**
- **One database migration, 00136 (SQLite and Postgres), runs on first boot.** Back up your database before upgrading, as with every release. It only adds three tables (sign-up counters and the invite-code and referral records) and changes no existing row.
- **Migration 00135, from 0.191.0, was narrowed in place:** it now moves only the account owner's own history rows. An instance that already ran it does not run it again.
- **No new environment variable needs to be set.** `REGISTRATION_INVITE_CODE_REQUIRED` is optional and defaults to `true`; the daily limits default to no limit and the invite bonus to off, so an upgraded instance behaves as before until you change them.
- **Desktop: install the new app by hand** (download page, or `brew upgrade --cask undercontrol`) unless the installed one is 0.191.0 or later, which updates in-app.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.192.0`.

---

## v0.191.0 (2026-11-21)

**Minor release: the macOS desktop app can update itself, an account's page shows only that account's transactions, `ud api-resources` lists every resource, and the macOS desktop app is a normal Dock and Cmd+Tab citizen again.** It changes the backend, the web app, the desktop app and the `ud` CLI. **Update the server first:** the new web and desktop apps ask the server for the account filter, which an older server does not have.

### New Features

- **An account's detail page lists only that account's expenses and income**, with a read-only summary (number of entries, this month in and out) on the account list and detail pages. `GET /expense` and `GET /income` take `?account_id=`; an `account_id` that matches no account no longer returns every record.
- **The macOS desktop app can update itself.** Click **Check for updates** in the title bar or open **Settings > Software Update**; the app downloads the new version with real progress and installs it only when you click **Restart to update** (it asks first if workspace sessions are running). Right before installing it copies your database into `update-backups` in your data directory and keeps the newest two copies; if the copy cannot be made, the update is not installed. The app never checks in the background and sends no account or device information. Windows and Linux still open the download page. See [Update the Desktop App, and Go Back](./howto/update-and-roll-back-desktop.md).
- **`ud move file --unfiled`** moves a file back to Unfiled (the move API accepts an empty path for it).
- **`ud api-resources` lists every resource, including `systemconfiglist`, and has an ACCESS column.** `ud cook` and `ud explain` accept resource names in any letter case.
- **Add expense and income dialogs take a date, an account and a currency**, require an amount above zero, and fall back to a localized title.

### Improvements

- **Account references on expenses and income are stored as account ids.** The web detail pages show the account name and write the id; the CLI help says "id or exact name, stored as id". Deleted accounts show a marker instead of a bare id. See Upgrade Notes for the migration that converts existing records.
- **Budgets:** the monthly view shows each budget's month quota and marks non-monthly periods; overspend shows the real percent and "over"; the detail page opens on the current month and drops empty rows; "Edit Budget" opens a rename dialog; the quarterly option, which the server never accepted, is gone.
- **macOS desktop: UD is back in the Dock and in Cmd+Tab**, and switching between the app's own windows with the window-cycling shortcut works again. The quick panel no longer turns the app into a background app.
- **Desktop title bars follow the UD theme**, and windows that are already open follow a theme switched in another window without reloading.
- **Desktop: the terminal window is no longer clipped after another viewer resized the terminal**, and Ctrl+Q in the Alfred panel hands over to the window switcher. The session window has a draggable task panel and terminal split (remembered per machine, double-click resets) and editable description and notes.
- **Files:** an mp4's Kind reads Video, the Storage line follows the store's own stats and refreshes after an upload, and the Unfiled group in the explorer sidebar can be collapsed (folded by default).
- **Editor:** blocks you did not touch are saved exactly as written, blocks with no blank line between them keep it, and a paragraph's bare line break is no longer rewritten. Loading content can no longer be undone, so Cmd-Z right after entering edit cannot empty the description. A failed save keeps what you typed, and the failure toast now sits above every dialog. Images that resolve while you type no longer overwrite your text.
- **Scheduled backups apply their retention days to their own backups after each successful upload.**
- **Share links show visitors only the files granted to that link.** Ticking "Allow attachments" when you create a link grants the files attached to the card at that moment. Files added later, and files a note embeds, have to be granted one by one in the share dialog, which lists each link's grants and the files visitors cannot see. A file that is not granted shows "this image is not shared" on the visitor page. Files that visitors drop on a link are never visible to other visitors, the public download no longer accepts a shortened file id, and the owner's share-link list skips revoked links.
- **Members of a group can read the history of an account shared with that group.** History written before the account was shared is visible too, and unsharing hides it again. On Postgres, members used to see none of it; on SQLite they saw only rows written after the share. Nobody outside the group sees any of it.
- **Photo and file search says what it matches:** the Photos search chip, the clear-filter label and the `ud` resource search help say "file name or description" instead of "filename only".
- **Chinese kanban text:** 18 kanban strings that showed English defaults in Chinese are restored.
- **System config Test for S3 makes a real bucket check, and the OCR test reports "Not verified"** instead of passing.
- **The built-in Alfred and the `ud-cli` skill now say to start at `ud describe systemconfiglist` for instance-level settings.**

### Bug Fixes

- **Things created switched off now stay off.** A scheduled job, group, group invite, share invitation, skill, kanban board, system config, AI provider, share link or API key created with its on/off flag false used to be stored as on (for example the preset data-cleanup job came up enabled). They are stored as you asked.
- **`ud apply` of a scheduled job honours `spec.enabled` on both create and update.** This one needs the new CLI.
- **Concurrent preference changes no longer lose each other.** Two clients changing different preference keys at the same moment both land, and the first write of a new preference no longer fails when two arrive together.
- **Disposing of a possession reports a failed income write with an error code** instead of a bare success, and the dispose dialog defaults to the current time when the chosen day is today.
- **`ud migrate` drops an account reference it cannot resolve instead of failing the whole record, and reports it.** The AI expense capture does the same, and explains a missing model with a link to AI settings.
- **Security:** the spreadsheet preview runs in a sandbox with no permissions, and frontend and Go dependencies were upgraded (the Go vulnerability scan went from 15 findings to 0).
- **Correction to v0.190.0:** the notes said the moved pages open from the sidebar's "All" page. They are under the sidebar's **More pages > Automation**, and the Chinese name of scheduled jobs is **计划作业**, not 定时任务.

### Upgrade Notes (self-hosted)

- **Update the server before the apps and the CLI.**
- **Four database migrations run on first boot (00132, 00133, 00134 and 00135, SQLite and Postgres).** Back up your database before upgrading, as with every release.
  - **00132 changes data.** Expenses and income whose account was stored by name are rewritten to that account's id, when exactly one of the owner's accounts has that exact name. Records whose account was deleted, renamed, or has a duplicate name are left as they were; they simply do not appear in any account's list. 00132 cannot be undone, and rolling back leaves the ids in place.
  - **00133 does nothing.** It reserves a migration number for a feature that was withdrawn before release.
  - **00135 changes data.** Account history rows take the group of their account, so members of a shared account's group can read its history (see Improvements). A history row whose account no longer exists gets no group. It cannot be undone, and rolling back leaves the rows as they are.
  - **00134 adds a table of share-link grants and fills it** with what each still-valid share link showed before the upgrade, so existing links keep showing the same files and nothing new appears. **From then on, a file attached to a card after the upgrade does not show on an existing link until you grant it** in the share dialog.
- **Moving to 0.191.0 itself is a manual install on desktop** (download page, or `brew upgrade --cask undercontrol`): older apps cannot update themselves. From 0.191.0 on, the macOS app offers updates in-app.
- **No new environment variable needs to be set**, and no existing one changes meaning.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.191.0`.

---

## v0.190.0 (2026-11-15)

**Minor release: Settings is one scrollable page again, with a section list on the left, and the pages that used to live inside Settings are plain pages of their own.** It changes the backend, the web app, the desktop app and the `ud` CLI. **Update the server first:** the new web and desktop apps ask the server about features that an older server does not have.

### Improvements

- **Settings is a single page again.** All twelve sections show at once in heading order (account, appearance and language, AI and models), so Cmd+F finds any setting. A column on the left (a strip on phones) lists the sections as anchors under the three headings and highlights the one in view; admins also get an Admin entry. Old `/profile?section=` and `highlight=` links still land on their section.
- **Agents and machines, automation (scheduled jobs and the task queue), data (custom fields and the recycle bin) and groups are no longer inside Settings.** They keep their addresses as ordinary pages. Open them from the sidebar's All page or the command palette, which now also lists agents, scheduled jobs, the task queue, the recycle bin and Obsidian import. On the desktop app, Obsidian import sits in the sidebar's resources group.
- **The task detail page's divider rail shows icons only**, with a tooltip and an accessible name on each button, and the column is narrower.
- **Desktop control moved out of the built-in `ud-cli` skill into its own `ud-desktop` skill**, so an agent only loads it when it needs to open a page in your desktop app.

### Bug Fixes

- **On a shared conversation card, an agent's request to open something in the desktop app is honoured only for the person who asked.** Before, a member could start a turn and the card owner's later message could let the request run and move the member's desktop window.

### Upgrade Notes (self-hosted)

- **Update the server before the apps and the CLI.**
- **One database migration runs on first boot (00131, SQLite and Postgres).** It only adds tables, used by a feature that stays off in this release. Back up your database before upgrading, as with every release.
- **No new environment variable needs to be set**, and no existing one changes meaning.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.190.0`.

---

## v0.189.0 (2026-11-15)

**Minor release: `ud desktop` can open any app page, an agent's open request now asks before it moves your window, and a 404 inside the desktop app reports itself.** It changes the backend, the web app, the desktop app and the `ud` CLI. **Update the server first:** the new `ud` asks the server which desktop to use, and an older server does not have that endpoint.

### New Features

- **`ud desktop pages` lists the app pages and `ud desktop open page <key>` opens one.** The list comes from the server (`GET /api/v1/app-pages`, `GET /api/v1/app-pages/<key>`), and the command palette's page list is now generated from the same source.
- **`ud desktop` asks the server which desktop to use** instead of guessing from the local machine. `ud desktop focus workspace` and `ud desktop close workspace` take a session short id.
- **Receipts say where the desktop landed.** `ud desktop` prints the final path and the page title; landing on the not-found page is reported as `PAGE_NOT_FOUND`, and a malformed path as `PATH_MALFORMED` rather than `PATH_NOT_ALLOWED`. `ud desktop open path /tasks/<id>` checks the card first, and a path with whitespace is escaped for you.
- **The web app's 404 page declares itself from the first paint and sets its own title**, which is what lets the desktop tell a missing page from a loaded one.

### Improvements

- **An agent's `ud desktop open` no longer moves your window by itself.** Without `--user-requested` the desktop only shows a prompt naming the agent and the target; you click Open to get it in a new tab, and the command returns `done prompted` immediately. With `--user-requested` (the open verbs: task, path, page) it navigates and raises the window as before. The recent-commands list tells prompted opens from shown ones, and the prompt's close button shows without hovering.
- **In the desktop app, `/tasks/<x>` opens a card window only when `<x>` is a full UUID.** Calendar, search, graph and timeline open as page windows.
- **A receipt's page title waits for the page to declare it**, so it no longer reports the title of the page you were on.

### Upgrade Notes (self-hosted)

- **Update the server before the apps and the CLI.** The new `ud` calls `GET /daemon/desktop-targets` and the app-pages endpoints; against an older server `ud desktop` commands fail.
- **Behavior change for scripts and agents: `ud desktop open` without `--user-requested` now only prompts and does not open anything.** Add `--user-requested` where the person has just asked to see the page.
- **Two database migrations run on first boot (00129, 00130, SQLite and Postgres).** Both only add columns to the desktop-commands table (landing path and title, and the user-requested and prompted flags). Back up your database before upgrading, as with every release.
- **One new optional environment variable, `UD_SERVER_AGENT_DESKTOP_TOOL`**, default off. It lets an agent running on the server (including Alfred answering in the app) show a card, board or app page in your desktop app. Leave it unset to keep that off; nothing in this release turns it on.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.189.0`.

---

## v0.188.0 (2026-11-14)

**Minor release: the desktop app draws its own title bar with a check-for-updates button, workspace sessions are checked with the server every time they start, and the direct-answer assistant is called Alfred everywhere.** It changes the backend, the web app, the desktop app and the `ud` CLI. **Update the server first:** a new desktop app or `ud` daemon refuses to start sessions against an older server.

### New Features

- **The desktop app draws its own title bar** on macOS and Windows, with a Check for updates button in it. The button shows at launch and after each check's result, then fades out; hover over the right end of the bar to bring it back. A known newer release keeps a dot on it across restarts. Checking stays something you trigger. Linux and secondary windows keep the native frame.
- **The photo viewer has a Details button** that opens the file's resource detail page.
- **The recycle bin is back in the sidebar's More pages block** (resources group), and can be pinned. Settings > Data keeps its link.

### Improvements

- **Before starting a workspace session, the desktop app and the `ud` daemon ask the server whether the agent CLI may run.** They no longer judge from a copy of the CLI catalog. If the server cannot be reached, the session is refused, and the reason is written in the session's receipt. Your local `allowed_tools` narrowing and the rule that a plain shell is never started are unchanged.
- **The direct-answer assistant is named Alfred** in the conversation list, in notifications (which used to show no name) and in the transcript an agent reads when it joins a thread. It used to say "Assistant".
- **Alfred answers product questions from the docs on udctl.com.** On a daemon it reads https://udctl.com/llms.txt and the pages it lists, and cites the page it used. On the server, where it cannot fetch pages, it links the docs and suggests a daemon. New accounts no longer get a separate ud-guide agent, and the built-in ud-guide skill is removed. Existing ud-guide agents stay as ordinary agents. Alfred's default prompt changed, so an Alfred you have edited shows "differs from the system default (last changed in v0.188.0)".
- **When you mention an agent with a different CLI and it already has a session on that card**, it now says in its reply that it is still on its current CLI, instead of switching silently.

### Bug Fixes

- **A failed workspace session whose terminal is still alive is stopped and its window closed** (desktop). In v0.187.0 the stop request failed on every try, so such sessions were never closed.
- **After the desktop app restarted, every new session was refused with "agent CLI catalog unavailable on this daemon"** until you opened the Agent CLI settings page. Sessions now start without that step.

### Upgrade Notes (self-hosted)

- **Update the server before the apps and the CLI.** This release adds one server endpoint, `POST /api/v1/agent-clis/launch-check`. The new desktop app and the new `ud` daemon call it before every workspace session, and refuse the session when the call fails, so against an older server no session starts.
- No database migrations and no new environment variables. Back up your database before upgrading, as with every release.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.188.0`.

---

## v0.187.0 (2026-11-12)

**Minor release: a pass over the first-run and everyday web screens (22 items), the product reads udctl (UnDercontrol) everywhere, and the server answers faster.** It changes the backend, the web app, the desktop app and the `ud` CLI, so update the server first.

### New Features

- **Onboarding asks one thing first:** do you already use a command-line agent, or do you want to chat first. The wizard follows the interface language, and reopening it from Settings opens it in place.
- **Add AI provider has one-click vendor presets** and Chinese capability labels; the add button sits inside the empty state.
- **The comment box shows a leading @agent as a recipient chip**, has Chinese labels, and its @ menu opens on your Alfred. Two Backspaces remove a chip.
- **An empty conversation list shows three starter rows**, a line above the new-conversation box tells you when no model is configured, and a reply in that state says "not configured".
- **On a phone-width screen** a labelled top bar replaces the handles on the left edge, the kanban pages one column per swipe, and the calendar toolbar folds the view and basis switches into one dropdown.
- **The agent editor shows the daemon or server preference** and keeps it when you toggle an entry off and on.
- **New accounts' Alfred runs on a daemon when one is online**, and on the server otherwise.

### Improvements

- **Task detail and the kanban preview open with the comments panel showing**, under a labelled divider; the description takes the height of its content.
- **The system board shows its four status columns by default**, with translated column names; conversation cards no longer appear in status columns. Folding the board is kept for the session only, and the create-task dialog is 640px wide.
- **The login page shows a wrong-password hint inline**, has no empty divider and a solid primary button.
- **Sidebar:** the "all" block is titled More pages, without a count, and every expanded nav row starts with an icon.
- **Calendar:** the mini month follows the interface language; the layer query text moves into the row's hover title and seeded preset queries are shown in your language.
- **The 404 page is translated.** Signed in, it stays in the app with a Back to conversations link; signed out, it is a standalone page with Back to home.
- **Notifications show relative times in your language** (zh: 4 分钟前, 2 小时前, 3 天前); the agents page has a plainer system-default hint and a translated filter placeholder.
- **The product is called udctl (UnDercontrol)** in the interface, built-in prompts and skills; Alfred and agent are named consistently, including in Chinese.
- **Markdown bodies past 500K characters open in source mode** in the viewer, the inline editor and the editor window, and large `.md` files no longer freeze the window while parsing.
- **Faster:** the web app's first load is about a third of its former size, typing in a thread no longer re-renders its messages, dragging the Explorer splitter is smoother, the Explorer, task lists and kanban columns read less from the database (two new indexes), and API-key requests skip the password hash for a key verified within the last 45 seconds. Revoking, expiring or removing a key's owner from a group still takes effect on the next request.
- **The desktop app asks SQLite for a smaller page cache** (2000 KiB instead of 64 MiB), which lowers its memory use.
- **A signed-in browser paints the account's language at startup** instead of flipping to it a moment later.
- **The web app resolves api.oatnil.com as api.udctl.com**, the first step of the domain move.

### Bug Fixes

- **A failed session whose terminal is still alive is stopped and its window closed** (desktop). A session started with `--briefing` is no longer closed by the 90-second no-response check.
- **Opening the create-task dialog without presets no longer loops** (a "Maximum update depth" error in the web app).
- **A group that is no longer active no longer hides all of a user's groups.** Deleting an account also removes its memberships in inactive groups.

### Upgrade Notes (self-hosted)

- **Two database migrations run on first boot (00127, 00128, SQLite and Postgres).** 00127 adds two indexes (`queue_tasks`, `todolist_items`); 00128 only drops indexes that a development build of 00127 may have created, and does nothing on a normal database. Back up your database before upgrading, as with every release.
- **One new optional environment variable, `UD_SQLITE_CACHE_SIZE_KIB`**, sets the SQLite page cache in KiB. Leave it unset to keep the 64 MiB default; the desktop app sets 2000 itself.
- **Update the server before the apps and the CLI.** The new web and desktop apps use server changes from this release: lighter kanban and Explorer reads, and Alfred running on a daemon first.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.187.0`.

---

## v0.186.0 (2026-11-11)

**Minor release: conversations open in a side chat next to your work, a conversation can show its card beside the thread, and messages render tables and code blocks.** It changes the web app, the desktop app and the `ud` CLI; the server only carries the updated license text, so the order of upgrades does not matter this time.

### New Features

- **Side chat.** On the desktop layout a conversation now opens in a narrow column inside the sidebar (or beside the folded rail) instead of taking over the page, so you can keep a board or card open while you talk. Every conversation entry (the conversation list, Needs you and Recent rows, pinned conversations, New) follows the same rule; Cmd or Ctrl-click still opens a new tab. The column's width can be dragged (320 to 560px) and is remembered. Phones and pages without a sidebar keep the floating window.
- **Ctrl+J and Ask AI open the side chat on the desktop**, on the last conversation of this window or a new one with the cursor in it; pressing again closes it. On a conversation page Ctrl+J focuses that page's input.
- **Conversations list in the sidebar.** A Conversations action (with the Needs you count) swaps the expanded sidebar's lower half between navigation and all conversations; with the sidebar folded the list docks beside the rail at a width you can drag.
- **Card pane on the conversation page.** The card a conversation is about shows in a column beside the thread. A card link in a message opens there instead of leaving the page; the pane head has previous and next, a card switcher (this thread's card, cards the conversation mentions, recently opened, and search), open full page and close. On narrow pages the card covers the thread and "Conversation" brings it back.
- **Tables and code blocks in messages.** Markdown tables and fenced code blocks in conversation messages render as a table and a code block, and scroll sideways in narrow places instead of stretching them. Headings and images are still shown as plain text.

### Improvements

- **The board and the card page no longer fold the sidebar while a side chat is open**, and leaving the board keeps the fold when a chat is open in the dock.
- **A clipped row of conversation filter chips fades at the side that has more**, instead of cutting a label in half.
- **The pending reply stays "X is answering"** until the reply lands; the "Still waiting, you can keep typing" hint after a minute is gone, since the title already shows the status.
- **The folded sidebar rail no longer shows an Edit sidebar button.**
- **`ud upload`, `ud attach` and `ud apply` of a resource with `--entity-type task` now attach the file to the card.** `task` is read as `todolist` (a note on stderr says so) and the card id is resolved, or the command fails. Before, the command reported success while the card never showed the file.
- **The web app no longer loads the Cloudflare Web Analytics beacon**, and the license no longer contains a clause about collecting usage data, analytics or telemetry. The product collects none.

### Bug Fixes

- **Switching cards with the description editor open no longer carries the draft over.** Moving from card A to card B with unsaved text in A's editor used to keep the editor open on B, and its save wrote A's text into B. A's draft is now saved back to A and B opens with its own description.

### Upgrade Notes (self-hosted)

- **This release adds no database migration and no environment variable.** Back up your database before upgrading, as with every release.
- **The server changes only in its license text**, so servers, apps and the CLI can be upgraded in any order. The new features are in the web app (built into the all-in-one image) and the desktop app.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.186.0`.

---

## v0.185.0 (2026-11-09)

**Minor release: the Ask Alfred desktop panel is redesigned, and a chat that lost its card or its thread no longer fails every message.** It changes the backend, the web app, the desktop app and the `ud` CLI, so update the server first.

### New Features

- **The Ask Alfred panel is redesigned.** A title bar shows presence, the daemon that answers, the summon hotkey and an **Open full conversation** link; the transcript sits in a 760px column; the context (cards, files) is a 280px right column on wide windows and chips below on narrow ones; a thinking row shows how long you have waited; and the key hints fade three seconds after each summon.
- **Attachments in the composer are single tokens.** An image or card you add appears as a tile or pill above the text and as one token in the draft. Backspace, Delete, Ctrl-D, Ctrl-H, Option-Delete and Cmd-Z or Ctrl-Z act on a whole token, and the caret can no longer land inside one and split it.
- **Follow-up rows in the panel have an ask button.** One click puts that follow-up into the message box as a draft, so you can edit it before sending.

### Improvements

- **"Open full conversation" is always in the title row.** It used to be missing until the conversation had a comment today; before a thread exists it opens the conversations page in the main window.
- **The title names the daemon once a reply lands.** After the first message started a session, the title kept saying Online; it now re-reads the status when the reply arrives. With no daemon picked yet it still says Online.
- **Sessions no longer show an "implementation tool" row.** The session detail, `ud describe session` and session search drop it: it was always the default (`claude`), not the tool the session ran, and searching "claude" used to match every session. The launch command still shows the real program.

### Bug Fixes

- **Deleting the Alfred chat card no longer breaks the chat for good.** Every quick input used to fail with `TASK_NOT_FOUND`; the conversation now opens a new chat card for the same chat and writes the message there. Restoring the old card later changes nothing for that chat.
- **Deleting today's Alfred thread root no longer breaks quick input until tomorrow.** Messages used to fail with `TASK_COMMENT_NOT_FOUND` until the day turned over; the message now opens a fresh root comment.

### Upgrade Notes (self-hosted)

- **This release adds no database migration and no environment variable.** Back up your database before upgrading, as with every release.
- **Upgrade the server before the apps.** The two chat fixes are server-side; the panel redesign is in the web and desktop apps.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.185.0`.

---

## v0.184.1 (2026-11-09)

**Patch release: the desktop app starts again.** 0.184.0's macOS and Windows desktop packages stopped at launch with "Cannot find module '@xterm/headless'"; this release ships packages that contain it. It also carries the board-settings cleanup that was already on `main`, which changes the backend, the web app, the desktop app and the `ud` CLI, so update the server first.

### Bug Fixes

- **Desktop: the app no longer fails to start with "A JavaScript error occurred in the main process / Cannot find module '@xterm/headless'".** The 0.184.0 macOS and Windows packages were built without that module. If you installed 0.184.0, install 0.184.1 over it; your data is untouched. The desktop build now refuses to produce a package whose main process needs a module the package does not contain.

### Improvements

- **Boards no longer configure where an agent session runs.** The board settings and the create/edit board dialogs keep only Scope Tags, Project and Kanban Prompt; the board-level folder override, tmux session, CLI context and implementation tool are gone. A session's folder now comes from the task, then from the board's project and your default project; its tmux session and CLI context come from the task only, and its agent CLI from the task, then your own default. The workspace view and the failure receipt list five folder layers instead of six, and `ud describe session` numbers them the same way.
- **Messages an agent receives from a comment are shorter.** They now carry the header and the comment body only; the extra "Recall" line is gone.

### Upgrade Notes (self-hosted)

- **One migration runs on first boot and it removes data.** It deletes the board-level `projectDir`, `tmuxSession`, `cliContext` and `implTool` settings from every board. Nothing else changes and no column is dropped, but rolling back to 0.184.0 does not bring those settings back. If a board relied on them, after upgrading set the folder on the board's project or on its tasks, and the tmux session, CLI context or agent CLI on its tasks. Back up your database before upgrading, as with every release.
- **Upgrade the server before the apps.** The workspace view reads a new `board` field on a session's folder record to name the board; an older server does not send it.
- No new environment variables.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.184.1`.

---

## v0.184.0 (2026-11-08)

**Minor release: a comment with several questions is answered in one reply, the Ask Alfred panel shows what is dispatched and what is waiting on you, and a sign-in as a different account no longer leaves the previous account's data on the page.** It changes the backend, the web app, the desktop app and the `ud` CLI, so update the server first.

### New Features

- **One reply can answer several questions.** When an agent puts two or more questions in one comment, a single-choice click ticks the option instead of sending, and the comment sends one reply (the asker's mention, then every pick in question order) once every question is ticked, or when you press **Send answers** (it shows how many are ticked, such as 2/3). A comment with a multiple-choice question is sent by that button only. Changing an already answered question sends a one-pick reply straight away.
- **A recommended option is shown as a tag.** An option whose label ends in （推荐） is drawn with a Recommended tag; the suffix is removed from the label that is sent back.
- **The Ask Alfred panel shows what is dispatched and what is waiting for you.** A **Dispatched N** band lists the cards an agent is working on right now (up to 5, then "N more"), and a **Follow-ups N · due k** band lists the cards in the Follow-up column of the All Tasks board; overdue and today's cards are always shown, the rest open with a click. A band with nothing in it is hidden. The follow-up band reads every page of the column, refreshes when a task changes and every 60 seconds while the panel is open.

### Improvements

- **Choice questions have one send entry.** The line above the reply box only says that ticks are unsent; it no longer carries its own send button, and a rule separates the questions.
- **A choice line that misses the syntax says why.** A comment with a `choice://` line that does not match the option syntax (for example a question id longer than 12 characters) used to show as raw text with no explanation; it now shows one muted line naming the rules for the question id and the value.
- **The writer of a malformed choice line hears about it.** Creating, replying to or updating a comment returns a `warnings` list naming each such line and what is wrong with it, and `ud apply` prints it after "Comment created". It is a warning, not a refusal, so text that merely describes the syntax is still accepted.
- **Pick labels keep words in brackets.** A label such as "303 像素中文字体（开源许可）" used to be cut at the first bracket when your pick was sent back; now only a trailing （推荐） is dropped.
- **"Other" carries the right comment's ticks.** When two comments reuse the same question id, typing an "other" answer carries the ticks of the comment whose "other" you clicked, not the earlier one. With no click and two comments holding that id, nothing is carried.
- **Desktop: a link clicked in the Ask Alfred panel opens in the main window.** A repeat click used to focus a hidden window and leave you on a window with no card.
- **IM day threads are named by their date.** A daily IM thread is shown as "date · thread name" in the sidebar, pinned list, floating window, header and pop-out window, using the date in your own time zone. `GET /conversations` now returns that day as a `day` field; an older server does not send it, so update the server first.
- **A member's name may contain spaces in a mention.** `[@Skill Builder](mention://member/<id>)` used to be refused as a malformed mention (HTTP 400 `TASK_MENTION_MALFORMED`).
- **The built-in Alfred prompt changed (English and Chinese).** Its reply format now asks for `choice://` option links and for marking the recommendation with （推荐）, and it names the two tags behind the first two columns of the All Tasks board, awaiting-decision and follow-up. The config page shows the prompt as changed in v0.184.0. The `ud-cli` skill now says where a person's id comes from when you need to @ them.

### Bug Fixes

- **Signing in as someone else no longer carries the previous account's data.** The page used to wait for the profile before reloading; if the profile request failed, the reload was skipped and the new account's tokens sat on a page that still held the previous account's memory, which was then written into the new account's storage. The page now clears, stores the tokens and reloads in one step on every sign-in path, and switching accounts clears before its reload.

### Upgrade Notes (self-hosted)

- **There is nothing to migrate in this release's database.** Back up your database before upgrading, as with every release.
- **Upgrade the server before the apps.** The web app reads the new `day` field of the conversation list; an older server does not send it, so IM day threads keep their old names until the server is updated.
- No new environment variables.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.184.0`.

---

## v0.183.0 (2026-11-07)

**Minor release: agents can ask you a question you answer with a click, Slack joins Telegram as a messenger, and agents that call each other now stop instead of running away.** Four database migrations run (00122 to 00125). It changes the backend, the web app and the `ud` CLI, so update the server first.

### New Features

- **Slack as a messenger.** The Messenger page has a Slack column with a three-step connect. Each person connects their own Slack app; Slack sends events to a per-bot address on your server, so the server needs a public HTTPS address (without one there is no connect button). A message that @-mentions the bot, or is a direct message, reaches your agent; to link your Slack account send `link CODE` (no leading slash: Slack takes a slash as its own command). Replies post with link previews turned off.
- **Slack channel digests.** An agent can read a Slack channel with your own bot through the `slack_channel_history` tool and summarize it (a sample `slack-digest` agent shows how; create an agent first). The channel text is shown to the model but is not kept in the stored event log.
- **An agent's question can be answered with a click.** When an agent asks a question in a comment, the options draw as rows in the task page, the thread panel and the list. A click sends an ordinary reply; multiple choice ticks locally until you press Send selected; the Other row fills the reply box and what you type goes after the pick link. Agents are told how to write these questions, and `ud cook comment ask-choice` has the recipe.

### Improvements

- **A new user with no AI model is told so, and can get to the fix.** The reply to a first message links to the AI settings page (on IM and mobile it stays a plain sentence), and the first-run dialog says chat needs a model. A user with no machine is told how to start one instead of getting an offline receipt.
- **A new account speaks the language its browser does.** The first reply used to come back in English for Chinese users. An explicit language choice still wins.
- **Alfred shows Online when a message would be answered.** It used to read Offline for a user who had a model but no running session yet, and Online for a session on a closed laptop. Older clients keep the old reading until they update.
- **A comment written with Slack channel text in view is marked untrusted.** Its links stay as plain text with one line saying why, in the thread, the list and notifications.

### Bug Fixes

- **Agents answering each other stop at 30 replies in a row,** per thread, including through notes, descriptions and new top-level comments on the same card. A person's message resets the count and the thread is told once when it stops. This was measured at a turn every 2.5 seconds between two agents naming each other.
- **An owner's agents share a budget of server turns:** 60 in 10 minutes. At the limit agent-triggered turns stop, the owner is told once, and the owner's next message reopens it. What a person or a scheduled job asks for always runs.
- **Slack channel text can no longer dispatch or write in a later turn.** A reply written with channel text in view dispatches nobody, and a thread holding one starts its next turn with writes off until you speak. A Slack account link belongs to one bot instead of the whole server. A daemon agent is not started into such a thread, and in one, a channel is read only if you named it.

### Upgrade Notes (self-hosted)

- **Four database migrations run (00122 to 00125).** They add columns (Slack secrets and ids on messenger bots, an untrusted mark on comments, a reply-chain count on agent turns). 00124 also adds a bot to each Slack account link, fills it from that owner's Slack bot, and replaces the unique index on account links, so it is not add-only. Back up your database before upgrading, as with every release.
- **Upgrade the server before the apps.** The web app reads the new `needs_model` and `can_answer` fields of `GET /api/v1/alfred/status`; an older server does not send them.
- **Slack is not hardened against everything.** Text from a Slack channel is untrusted input to a model. This release stops it from dispatching other agents or writing in later turns, but the security review recorded known remaining limits, which the project owner accepted on 2026-11-07, and they are not fixed in this release. Connect Slack only for channels and workspaces you trust that far.
- No new environment variables.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.183.0`.

---

## v0.182.1 (2026-11-06)

**v0.182.0 was tagged but never deployed:** a check in CI that our local pre-release run did not include failed after the tag was cut. v0.182.1 is the same release plus that one internal fix (no behavior change for users), and everything below is what v0.182.0 would have contained. If you already installed or pulled 0.182.0, update to 0.182.1.

**Minor release: agents, machines, skills, teams and prompts move onto one page, and every dispatch now tells you where it ran, or why it could not.** One database migration runs (it only adds). It changes the backend, the web app, the desktop app and the `ud` CLI, so update the server first.

### New Features

- **One Agents page with six sections.** `/agents` now holds teams, agents, skills, machines, agent CLIs and prompts. Each section opens its detail and edit form in a drawer and warns before you lose unsaved changes, including when you press the browser's Back or Forward button. Every old address (the six old tabs included) lands on its section, and "Agents and machines" has its own entry in the sidebar.
- **Dispatch receipts say where a mention ran.** A receipt now carries the agent's name, the machine, the folder, the failure reason if there was one, and a link to the session. Open a row to see why that folder was chosen. A mention answered on the server now leaves a receipt too, and the receipt says whose machine it was.
- **See where a mention will land before you send it.** The agent drawer and the project page preview the machine and folder a mention would use, without starting anything. The manual Run dialog shows a read-only preview of its folder, says when it assumed an empty card, and says so when the project list could not be loaded. The history of folders a path has run in appears on the project page.
- **`ud describe session` prints the machine reason and where the folder came from.** The record is stored on the session when it starts. This release only records the choice; which machine and folder get picked is unchanged.

### Improvements

- **A folder that cannot be entered is refused with its own reason.** The desktop app and the CLI daemon now tell the server whether the folder was not found, was not a folder, or could not be opened (a permissions problem), and the reply that lands on the card says where the folder came from and how to fix it. The reply names a fix a person can do: no "@ that machine" advice, a file in the way, and one fix under a one-line title. Machines on an older version keep working and report the old, shorter reason.
- **The Workspaces page groups failed sessions as Exited.** They used to show as Idle with a Stop button.
- **The sidebar's folded rail shows icons** instead of two-character labels, and scheduled jobs and queue tasks are listed under automation.
- **Desktop: the workspace window no longer hosts the Explorer sidebar,** and **Cmd/Ctrl+Shift+M takes you back to the main window from any window.**
- **Quick note is wide enough for the whole toolbar, and any file can be dropped on it.** The dialog is now 640 px wide, so the editor toolbar fits on one line. Files with no extension or an unknown type used to be rejected when attached (here and in the task detail); they now attach. Folders are skipped with a message, a failed attachment no longer leaves an empty entry on the card, and all failed file names are listed in one message.
- **Query help is accurate about custom fields.** `ud query` accepts any metadata key; a key with no definition is compared as a string, and `cf.X` is typed (number/date) once `X` is defined. A misspelled key matches nothing, without an error.
- **CLI commands in the app render verbatim** (repeated spaces no longer collapse), and the icon-only buttons on the agents page have accessible names.

### Bug Fixes

- **You can no longer start another person's agent by id.** "Run as" in the Run dialog, a scheduled job that names an agent, and a scheduled job's assignee used to accept an agent the caller could not reach. They now answer exactly as they do for an agent that does not exist. Your own agents, and people and agents you share a group with, work as before.
- **A new card can only be assigned to someone its creator can address.** Creating a card through the API, `ud apply`, a board, or a scheduled job with an assignee you cannot reach now fails with "No such user to assign this task to."
- **A failed session read no longer shows up as a failed start.** The receipts request now reports the error, and the page keeps the receipts it already had instead of replacing them with nothing.
- **A server that is down or a sign-in that has lapsed no longer locks you out of the app.** A cached app on a backend that was not answering looked normal but had no account row, so there was no way to Settings to sign out or repair it. The account row now shows without a profile, a banner says the server is unreachable (or that your sign-in cannot be confirmed) and offers Retry, Settings and Sign in again, and the desktop app can restart its own backend from the banner. A server that hangs shows the banner within about 10 seconds, and when it answers again the page refreshes what is on screen. A token refresh that could not complete no longer signs you out.
- **The Run dialog closes itself when "Manage CLIs…" takes you to another page.** The hub's sticky bar no longer shows scrolled rows above it.

### Upgrade Notes (self-hosted)

- **One database migration runs (00121).** It adds three nullable columns (the configured folder, the exit reason code and how the folder was resolved) and one index to the workspace sessions table. It only adds. Back up your database before upgrading, as with every release.
- **Upgrade the server before the apps.** The new previews read three new endpoints, `GET /api/v1/workspace/landing-preview`, `/cwd-machines` and `/cwd-preview`, which only a 0.182.0 server has.
- **A sign-in that expired no longer clears the app's local cache.** When the app signs you out because the session expired, it now keeps the cached data and unsent drafts (the quick-note draft, for one). If the same person signs back in, with a password or through Google or GitHub, everything is still there. If someone else signs in, the app clears the kept data and reloads, so nothing of the previous person is shown. Signing out yourself still clears everything at once. On a shared computer, the previous person's cached data stays on disk after an expiry until the next sign-in.
- **Failure reasons and the folder a machine actually used need the new desktop app or CLI.** Older machines still start sessions; their failures keep the older wording.
- **Scheduled jobs and cards with an assignee the owner cannot reach are now refused.** If you have scheduled jobs that set an assignee, check them before upgrading.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.182.1`.

---

## v0.182.0 (2026-11-06)

> v0.182.0 was withdrawn before deployment. Use v0.182.1, which carries exactly this content.

**Minor release: agents, machines, skills, teams and prompts move onto one page, and every dispatch now tells you where it ran, or why it could not.** One database migration runs (it only adds). It changes the backend, the web app, the desktop app and the `ud` CLI, so update the server first.

### New Features

- **One Agents page with six sections.** `/agents` now holds teams, agents, skills, machines, agent CLIs and prompts. Each section opens its detail and edit form in a drawer and warns before you lose unsaved changes, including when you press the browser's Back or Forward button. Every old address (the six old tabs included) lands on its section, and "Agents and machines" has its own entry in the sidebar.
- **Dispatch receipts say where a mention ran.** A receipt now carries the agent's name, the machine, the folder, the failure reason if there was one, and a link to the session. Open a row to see why that folder was chosen. A mention answered on the server now leaves a receipt too, and the receipt says whose machine it was.
- **See where a mention will land before you send it.** The agent drawer and the project page preview the machine and folder a mention would use, without starting anything. The manual Run dialog shows a read-only preview of its folder, says when it assumed an empty card, and says so when the project list could not be loaded. The history of folders a path has run in appears on the project page.
- **`ud describe session` prints the machine reason and where the folder came from.** The record is stored on the session when it starts. This release only records the choice; which machine and folder get picked is unchanged.

### Improvements

- **A folder that cannot be entered is refused with its own reason.** The desktop app and the CLI daemon now tell the server whether the folder was not found, was not a folder, or could not be opened (a permissions problem), and the reply that lands on the card says where the folder came from and how to fix it. The reply names a fix a person can do: no "@ that machine" advice, a file in the way, and one fix under a one-line title. Machines on an older version keep working and report the old, shorter reason.
- **The Workspaces page groups failed sessions as Exited.** They used to show as Idle with a Stop button.
- **The sidebar's folded rail shows icons** instead of two-character labels, and scheduled jobs and queue tasks are listed under automation.
- **Desktop: the workspace window no longer hosts the Explorer sidebar,** and **Cmd/Ctrl+Shift+M takes you back to the main window from any window.**
- **Quick note is wide enough for the whole toolbar, and any file can be dropped on it.** The dialog is now 640 px wide, so the editor toolbar fits on one line. Files with no extension or an unknown type used to be rejected when attached (here and in the task detail); they now attach. Folders are skipped with a message, a failed attachment no longer leaves an empty entry on the card, and all failed file names are listed in one message.
- **Query help is accurate about custom fields.** `ud query` accepts any metadata key; a key with no definition is compared as a string, and `cf.X` is typed (number/date) once `X` is defined. A misspelled key matches nothing, without an error.
- **CLI commands in the app render verbatim** (repeated spaces no longer collapse), and the icon-only buttons on the agents page have accessible names.

### Bug Fixes

- **You can no longer start another person's agent by id.** "Run as" in the Run dialog, a scheduled job that names an agent, and a scheduled job's assignee used to accept an agent the caller could not reach. They now answer exactly as they do for an agent that does not exist. Your own agents, and people and agents you share a group with, work as before.
- **A new card can only be assigned to someone its creator can address.** Creating a card through the API, `ud apply`, a board, or a scheduled job with an assignee you cannot reach now fails with "No such user to assign this task to."
- **A failed session read no longer shows up as a failed start.** The receipts request now reports the error, and the page keeps the receipts it already had instead of replacing them with nothing.
- **A server that is down or a sign-in that has lapsed no longer locks you out of the app.** A cached app on a backend that was not answering looked normal but had no account row, so there was no way to Settings to sign out or repair it. The account row now shows without a profile, a banner says the server is unreachable (or that your sign-in cannot be confirmed) and offers Retry, Settings and Sign in again, and the desktop app can restart its own backend from the banner. A server that hangs shows the banner within about 10 seconds, and when it answers again the page refreshes what is on screen. A token refresh that could not complete no longer signs you out.
- **The Run dialog closes itself when "Manage CLIs…" takes you to another page.** The hub's sticky bar no longer shows scrolled rows above it.

### Upgrade Notes (self-hosted)

- **One database migration runs (00121).** It adds three nullable columns (the configured folder, the exit reason code and how the folder was resolved) and one index to the workspace sessions table. It only adds. Back up your database before upgrading, as with every release.
- **Upgrade the server before the apps.** The new previews read three new endpoints, `GET /api/v1/workspace/landing-preview`, `/cwd-machines` and `/cwd-preview`, which only a 0.182.0 server has.
- **A sign-in that expired no longer clears the app's local cache.** When the app signs you out because the session expired, it now keeps the cached data and unsent drafts (the quick-note draft, for one). If the same person signs back in, with a password or through Google or GitHub, everything is still there. If someone else signs in, the app clears the kept data and reloads, so nothing of the previous person is shown. Signing out yourself still clears everything at once. On a shared computer, the previous person's cached data stays on disk after an expiry until the next sign-in.
- **Failure reasons and the folder a machine actually used need the new desktop app or CLI.** Older machines still start sessions; their failures keep the older wording.
- **Scheduled jobs and cards with an assignee the owner cannot reach are now refused.** If you have scheduled jobs that set an assignee, check them before upgrading.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.182.0`.

---

## v0.181.0 (2026-11-03)

**Minor release: the sidebar is now one list you arrange yourself, and "Needs you" shows only the threads that mention you.** No database migration runs in this release. It changes the backend, the web app and the desktop app (which carries the web app inside it), so update the server first; the `ud` CLI has no changes beyond its version number.

### New Features

- **The sidebar is one list that you arrange.** It replaces the topic sidebar, the switcher that showed one group of pages at a time. The list holds pages, blocks and the things you pin (boards, cards, conversations, accounts, budgets, files), in the order you drag them to. Blocks are Needs you, Recent, Boards and Cards, plus three new ones: accounts (name and currency, no balance), "Budget this month" (the share used, in orange when over budget, with a "Log an expense" action that opens the add dialog with that budget chosen) and recent files (the last five you opened, with reveal and download in the row menu).
- **"Edit sidebar" lets you choose what is in it.** It opens a catalog beside the list (a bottom sheet on phones): tick pages, blocks and pinned things in or out, add dividers and rename them inline ("New group"), drag a page out of the "All" block, or restore the defaults. A new item lands after the last page above the first divider.
- **Row menus and pins.** Every row has a menu (pin, remove, and "open in new window" in the desktop app). Hovering a board or card shows a pin; on touch screens, press and hold opens the menu without also opening the row.
- **The folded sidebar is a rail of two-character cells** in the same order as the list. Hover a block cell to peek at its rows without expanding; press Cmd+B to expand or fold the sidebar. Opening the peek closes the floating Explorer panel and the other way around.
- **More pages in the command palette.** Projects, Tags, Saved Queries and Photos are listed, Cmd+B toggles the sidebar, and every page can also be found by its Chinese sidebar name.

### Improvements

- **"Needs you" lists only what mentions you.** It used to include any card thread where an agent had just finished a turn, shown as "an agent asked you something". It now reads every unread @ of yours, so a mention on an older thread, or one followed by more than 20 newer notifications, no longer disappears. The conversation header's "asked you" line follows the same rule.
- **The runtime picker never cuts off a runtime name,** and hovering any RUNTIME or CLI row shows its full description.

### Bug Fixes

- **An agent that answers on the server now sees who wrote each comment.** It used to read the author from a longer internal string, so you could appear under an unreadable name and the agent's own earlier replies were counted as if you had written them. In one case the model passed a user id where a card id was expected.
- **Press and hold on a sidebar row no longer picks "Open".** Letting go a few pixels from where the menu opened used to open the row.
- **The peek on the rail no longer closes itself** right after it takes over from the floating Explorer, and a press outside closes it.

### Upgrade Notes (self-hosted)

- **No database migration runs in this release,** and **no new settings** were added or removed. Back up your database before upgrading anyway, as with every release.
- **Upgrade the server before the apps.** The new "Needs you" reads a new endpoint, `GET /notifications/unread-mentions`, which only the 0.181.0 server has.
- **Your sidebar changes on first load.** The list replaces the topic sidebar and there is no switch to go back. Conversations you have pinned appear in the list.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.181.0`.

---

## v0.180.0 (2026-11-02)

**Minor release: every conversation thread can have its own name, and the Conversations list is easier to read and to work in.** This release runs one database migration, and it only adds a column; back up your database before upgrading. It changes the backend, the web and desktop apps and the `ud` CLI, so update all of them, server first.

### New Features

- **A thread can have its own title.** A root comment (the start of a conversation thread) now carries a title of its own, separate from the card's title. Rename it from the conversation's More menu ("Rename thread"; an empty name clears it), or from the CLI by putting `title` in a comment's front matter: `comment_id` plus `title` with an empty body renames the thread, and `ud describe -o apply` writes the title back out. Anyone who can read the card can rename a thread, the same rule as replying, so an agent answering a daily chat thread can name it.

### Improvements

- **Conversation rows say which thread they are.** A row reads in three lines: the thread's name, or else what it opened with, or else the card title; then the card title when it says something different, where it came from and the people in it besides you (at most three, then "+N"); then the byline as before. Inbox threads use the same row.
- **The Conversations list opens on "Open".** The filters are now Open (the default), Needs you, With agents, Direct and All. Open, With agents and Direct hide resolved and kept threads. The filtering happens on the server, so the 50 rows on the page are the open ones instead of 50 mixed with finished ones; "All" is still there when you want everything.
- **One conversation header for every thread**, including threads on ordinary cards: it leads with the thread's name, with the card title after it in small type. A subscriber row sits under it, with mute and unmute. A thread you open from a link is read on its own, and a rename by an agent shows up in the header without a reload.
- **Stream opens in a drawer beside the conversation on wide screens.** It takes 46% of the width by default, can be dragged to resize (the width is remembered), expands to the whole pane with a Back to drawer button, and closes back to the conversation. Phones keep Stream replacing the conversation.
- **A chat card is no longer asked to be renamed.** Agents answering the first message of a chat are now told to name the thread instead; the chat card keeps its own title. The first quick input titles its chat card `Alfred · App @your-username`.

### Upgrade Notes (self-hosted)

- **One database migration runs on first boot** (`00120`, on both SQLite and Postgres). It adds a `title` column to comments. Nothing is dropped or rewritten. Back up your database before upgrading anyway.
- **No new settings.** No environment variable was added or removed.
- **Upgrade the server before the apps,** as with every release. For thread titles, also upgrade the CLI: an older `ud` told to set a title with no body answers `content is empty`, and a new `ud` cannot set one on an older server.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.180.0`.

---

## v0.179.0 (2026-11-02)

**Minor release: run one conversation's agent on the server without changing the agent, plus two backend fixes.** No database migration runs in this release. It changes the backend and the web app, so update the server first; the desktop app and the `ud` CLI have no changes.

### Improvements

- **Run one of your agents on the server for a single conversation, even if its settings list only daemons.** When you @mention an agent you own, the runtime picker now also offers Server. Only that one conversation runs there: the agent's own setting stays as it was and its other conversations keep using a daemon. Anyone else who @mentions your agent is still refused outside the runtime range you set, so the control over where your agent may run is unchanged.

### Bug Fixes

- **Moving a card to the path it is already on no longer changes the "updated" time of every card beneath it.** A no-op move used to rewrite the whole subtree and stamp every card in it as just updated, which pushed untouched cards to the top of "recently updated" lists. Nothing about the cards themselves was ever changed.
- **Postgres: a new, empty conversation now sorts correctly in the conversation list.** When the database session time zone was not UTC, an empty conversation was placed 8 hours too old and sank to the bottom. SQLite installs were not affected.

### Upgrade Notes (self-hosted)

- **No database migration runs, and there are no new settings.** No environment variable was added or removed. As always, back up your database before upgrading.
- **Upgrade the server before the CLI and the apps,** as with every release.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. This release changes nothing in the CLI, and upgrading it is optional. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.179.0`.

---

## v0.178.0 (2026-11-01)

**Minor release: conversations with agents, agents that run on the server, and a new Explorer window for your files.** This release runs eight database migrations, all of them additive; back up your database before upgrading. It changes the backend, the web app, the desktop app and the `ud` CLI, so update all of them, server first.

### New Features

- **Conversations.** A new Conversations view lives in the main sidebar: start a conversation and the model answers directly, or @mention an agent and it joins, with "X is answering" and a Stop button while it works. Each conversation has its own header (who answers, rename, pin, a grouped More menu), and a "Needs you" list in the sidebar shows conversations where an agent is waiting on you or you were mentioned.
- **Agents can run on the server.** An agent now declares where it may run: on the server, on any of your daemons, or on one specific daemon. A server-runtime agent answers without a desktop or daemon being online, its steps are recorded and shown live, and they are kept with the card and the thread.
- **Pick the runtime and the agent CLI in the message.** Right after an agent mention you can choose where it runs and which CLI it uses (the @ menu and the agent chips offer both). A choice outside the agent's range is refused and you are told why; an offline daemon says so and offers the server instead. For a daemon conversation, the header's Stream tab shows its terminal and controls.
- **Scheduled jobs can post into a conversation** (`conversation_message`) and can wake an agent (`wake_agent_session`); a wake with no live session opens one on the server when the agent's range includes it. `ud cook scheduled-job` has a `wake-agent` recipe.
- **Explorer window.** `/explorer` is a full file explorer: tree, contents (list or grid), preview and status bar, with kind, date and tag filters kept in the URL, right-click menus, multi-select, Move to, Add tag, Upload and New folder. Empty folders now show. The old Resources list page redirects to the Explorer's Files view, and the Explorer sidebar opens from any page.

### Improvements

- **Enter sends, Ctrl/Cmd+Enter adds a new line, in every message input** on the web and desktop. If you are used to Enter for a new line, this is the one habit that changes.
- **The floating AI window is a real conversation** instead of its own browser-side chat, so what you say there is kept like any other conversation.
- **Sidebar refresh:** four topics on top with the picked topic's list below, a folded rail that leads with the global actions, machine tags and the app version in the account menu.
- **Desktop: a viewer's terminal fills its pane,** and a read-only terminal no longer forces the session to 300x100.
- **An agent session stopped on Claude's folder-trust prompt fails at once and says so,** instead of waiting.
- **`ud` daemon: a new session's text input waits for its briefing** before it is typed in.
- **`GET /daemon` reports each daemon's installed agent CLIs.**

### Bug Fixes

- **`GET /resources?groupId=X` lists only resources shared to group X.**
- **Task queries on `created_by` / `updated_by`** with `=`, `!=` and `IN` now match the writer of an audit id.
- **A card's creator in notifications** is the user who created it, not the whole audit id.
- **Moving from the personal tier to a license** rewrites audit ids correctly, and now also works on Postgres.
- **AI usage:** built-in OpenAI chat calls and server agent model calls now record their tokens on the usage ledger.
- **Desktop: "Use ud in any terminal" only removes a link that points at this app's own `ud`,** never another install.

### Upgrade Notes (self-hosted)

- **Eight database migrations run on first boot** (`00112` to `00119`). They add a `runtimes` column to agent configs and new tables for agent turns, their events, leases and recovery, conversations, server sessions and the event relay lease. Nothing is dropped or rewritten. Back up your database before upgrading anyway.
- **No required new settings.** Three optional environment variables exist for running several backend replicas: `UD_EVENT_FANOUT` (`redis` or `relay`) with `UD_REDIS_URL` for Redis, and `UD_REPLICA_ADDR` (or `POD_IP`) for the relay. A single-instance install needs none of them. `relay` refuses to start on SQLite.
- **The backend is now built with Go 1.27.** This changes nothing for Docker users.
- **Upgrade the server before the CLI and the apps,** as with every release. The new conversation and runtime features need the new server.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.178.0`.

---

## v0.177.1 (2026-10-30)

**Patch release: fixes the upgrade to v0.177.0 for old SQLite databases and adds a "not yet shared to this group" filter for file lists.** This release runs no new database migration. It changes the backend, so update the server; the apps and the `ud` CLI are unchanged.

### Improvements

- **File lists can leave out what is already shared with a group.** `GET /resources?notGroupId=<group id>` returns only the files that are not shared to that group (unshared files, and files shared to another group). The count follows the same filter, it never shows files outside your own access, and an older server simply ignores the parameter. This is what a "not yet shared to this group" view in a client uses.

### Bug Fixes

- **Upgrading an old SQLite database no longer loses file associations.** Databases created before v0.18 still carry the `entity_type` and `entity_id` columns on the `resources` table. v0.177.0 dropped those columns without first copying what only they held, so a file attached to a task or other item through them lost that attachment. This version copies any missing association into `resource_entity_links` before the migration runs.

### Upgrade Notes (self-hosted)

- **This fixes the upgrade to v0.177.0; it cannot repair a database that already went through it.** If you upgraded an old SQLite database to v0.177.0, the associations it lost are not recovered by installing this version. Restore the backup you took before upgrading, then upgrade straight to this version. If you have not upgraded yet, skip v0.177.0 and go to this one.
- **No new database migration and no new settings.** No environment variable was added or removed. Back up your database before upgrading, as always.
- **Upgrade the server before the CLI and the apps,** as with every release.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. This release does not change the CLI. If you want it anyway, there are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.177.1`.

---

## v0.177.0 (2026-10-29)

**Minor release: share many files with a group in one call, a more forgiving task query, and a handful of fixes in the web app and the CLI.** This release runs one database migration; back up your database before upgrading. It changes the backend, the web app, the desktop app and the `ud` CLI, so update all of them.

### New Features

- **Share many files with a group in one request.** `PATCH /resources/batch/share-group` shares a batch of your own files with a group, all or nothing: if any one of them cannot be shared, none is. Folders are not accepted. This is what a multi-select "share to group" in a client uses; a server without it answers "Access denied".
- **`ud wctx` prints the default local checkout of the card's path,** and the new `ud download file-version <file-id> <version>` saves an older version of a file as `<name>.v<N><ext>`.

### Improvements

- **Task queries accept any metadata key.** A key that has no custom field defined is compared as text instead of failing the whole query. `BETWEEN` on metadata fields compares by type, and an operator the query cannot handle now returns an error instead of silently matching everything. A `cf.` array filter that cannot work is refused when the query is parsed.
- **`ud query` checks status values and has `--all`.** A status that does not exist is refused with the list of valid ones. `--all` drops the default status filter and pages through every result. The refusal for an undefined `ud.<name>` key no longer claims the key is unreadable.
- **Calendar entries written elsewhere show up without a reload** (from the CLI, an agent, or another tab). The built-in agents now put a calendar entry on a card of its own, as a time slot, instead of on a checklist.
- **A file uploaded with no path is unfiled,** like a task with no path; `/` stays an explicit root. Without `--folder`, `ud upload` now checks for a file of the same name among unfiled files rather than at the root.
- **Desktop: each row in the workspace window lists names its window** (the session and agent, or Local), and a window that does not hold a session fetches it.
- **Schedules read better.** A cron such as "every 5 minutes" or "hourly at minute 30" is described in words; a shape the description cannot express is labelled "Custom schedule". A scheduled job the server refuses now answers 400 with a code instead of a 500.
- **Accessibility:** the AI provider rows (drag handle, edit, delete), the file dropzone input and the API key revoke button now have names for screen readers.

### Bug Fixes

- **An AI provider endpoint typed with `/v1` (or a pasted full path) no longer becomes `/v1/v1/messages`,** in the server and in the browser.
- **Sending a message works when the web app is opened over plain http on a non-localhost address.** It used a browser function that is only available on https and localhost.
- **Alfred quick input works for users whose built-in Alfred was not created yet.** Mentioning it used to fail with `TASK_MENTION_NO_ACCESS`; the app now creates it first.
- **A bad date in a request names the offending field** (`occurredAt`, `acquiredAt`, `disposedAt`) on every supported Go version.

### Upgrade Notes (self-hosted)

- **One database migration runs on first boot** (`00111`): the default for a new file's path changes from `/` to unfiled. Existing files keep their path. On SQLite the migration rebuilds the `resources` table, so back up your database before upgrading.
- **SQLite databases created before v0.18 lose two old columns on upgrade.** The migration drops the `entity_type` and `entity_id` columns of the `resources` table, and any file association that is not also in `resource_entity_links` is lost. Back up your database before upgrading; the fix comes in the next version.
- **No new settings.** No environment variable was added or removed.
- **Upgrade the server before the CLI and the apps,** as with every release. A client that calls the new batch share endpoint against an older server gets "Access denied".

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.177.0`.

---

## v0.176.0 (2026-10-26)

**Minor release: text sent into an agent's terminal now follows the CLI the agent really runs, plus fixes for desktop cards with several windows.** This release runs no database migration. It changes the backend, the desktop app and the `ud` daemon, so update all three.

### Improvements

- **Briefings and forwarded replies are delivered the way each agent CLI takes input.** Claude Code gets small spaced chunks, so a long briefing no longer loses text; opencode gets the whole text pasted in one piece. This covers the first briefing, replies forwarded from a card thread, and the short nudge sent to an idle session. It applies in the desktop app and in the `ud` daemon.
- **An agent is started and judged by the CLI it actually runs, not by the card's tool field.** The daemon now starts only agent CLIs that are in the catalog, in place of the old block list, and the plain-shell switch lets a shell through. The status hooks and the "CLI not found" banner follow the CLI the session runs. The desktop app re-reads the CLI catalog every 30 minutes and whenever its daemon connection comes back.
- **Desktop: when one card has several workspace windows, each window keeps its own terminal.** Resizing a window and typing in it now reach that window's terminal; before, both went to the first window of the card.
- **Desktop: the Switch workspace list works with several windows on one card.** The Local row of a card that has other windows open can be clicked, your own row is no longer greyed out (clicking it focuses the window you are in), and session rows show the card title.

### Bug Fixes

- **Run on a card that already has a live session for the same agent now tells you so.** The dialog stays open with a notice instead of doing nothing. This covers the Run dialog on a card and the global and project launchers.

### Upgrade Notes (self-hosted)

- **No database migration runs in this release.**
- **No new settings.** No environment variable was added or removed.
- **Upgrade the server before the CLI and the apps,** as with every release.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.176.0`.

---

## v0.175.0 (2026-10-26)

**Minor release with breaking changes in the CLI, and agent triggers are retired.** Scripts that rely on `ud push` exiting 0, or on an unknown command printing help, need a look. This release runs two database migrations; back up your database before upgrading.

### Breaking changes

- **`ud push` exits 3 when it skipped items because of a conflict.** It used to exit 0. A failed or refused item still exits 1.
- **An unknown command or resource name fails with one line and exit 1.** `ud get foobarx`, `ud describe foobarx abc` and `ud get timeblock` used to print help and exit 0, so a typo read as success. Bare `ud get` and `--help` print exactly what they did before. Three command forms that had been silently printing help work again: `ud get saved-query` (and `sq`), `ud upload`, and `ud grep`.
- **A file whose frontmatter `ud push` cannot read is refused,** with the reason, and nothing is sent. `ud status` names it. The file is not rewritten.
- **Agent `triggers` is retired.** Every agent can be @mentioned and started by hand; the field never controlled anything else. A request that still carries `triggers` is accepted and the value is ignored, and `ud apply` of a manifest with `spec.triggers` applies normally and prints one note on stderr. `on_assign` and `on_subscribe` no longer mean anything. API responses keep returning a fixed `triggers` value for a transition period, so older clients keep working. The `TRIGGERS` column is gone from `ud get agents`, the `Triggers` line from `ud describe agent`, and the `triggers` key from `ud describe agent -o apply`.

### New Features

- **Drop files onto the quick note dialog** (web and desktop) to attach them to the new task. Dropped files are listed as pending attachments, can be removed before saving, and are attached when the task is created. An image dropped onto the editor text is still inlined as before.
- **Every agent appears in the @ list** in the web app, including agents that never had the mention trigger. The agent create and edit forms no longer show the triggers control.
- **Desktop: `` Cmd+` `` cycles between the app's windows** on macOS. The Window menu now has the standard window role.

### Improvements

- **`ud push` and `ud pull` no longer lose someone else's edit.** While a remote change is unreconciled (a conflict `ud push` skipped, or a conflict `ud pull` held back), the sync token no longer moves forward. Before, the next `ud pull` could say "Already up to date" and the next `ud push` could overwrite the other person's edit with no conflict reported. A consequence: after `ud pull --keep-local`, the next `ud push` still reports the conflict; to make your local copy win, use `ud push --force`.
- **`ud push` pushes a file you edited a moment ago.** It used to hold back any file changed in the last two seconds, say nothing useful, and exit 0, so edit-then-push left the edits local.
- **A new `.md` file in a task's notes folder is pushed as a note on that task.** It used to be created as a new task.
- **`.udignore` stays local.** It is never pushed; a server copy left by an older CLI is ignored.
- **No more phantom "Remote changes: modified: 1" right after your own push,** which affected every uploaded resource.
- **Errors are printed once** instead of twice, and runtime errors from `ud init`, `clone`, `pull`, `push` and `status` no longer print the usage block. An unreachable server or a 401/403 adds a "Next:" line.
- **`ud push` asks nothing when stdin is not a terminal,** and during `--dry-run`. `ud pull --dry-run` lists conflicted items. `ud status` names each remote change and the local file it maps to. Pulled files end with a newline. A new or edited note file is renamed to the name `ud pull` derives from its first line. Deleting a task removes its synced local note files (edited ones are kept).
- **The built-in skills describe the clone workflow** (clone, edit locally, push) as the default way to edit many cards, and no longer show `ud` subcommands that were removed.

### Bug Fixes

- **Sign-in could be refused right after the server's clock stepped backwards.** A token issued just after a revocation could be stamped one second too early and rejected by the server that issued it. It now waits until the clock is past that point.

### Upgrade Notes (self-hosted)

- **Two database migrations run on first start: 00109 and 00110.** 00109 removes the `on_assign` and `on_subscribe` values from every agent's stored triggers and keeps a copy of the old values in a table named `agent_triggers_backup_00109`. 00110 then drops the `triggers` column from `agent_configs`. **Back up your database before upgrading.** Rolling 00110 back restores an empty column with the default value, not what was in it.
- **No new settings.** No environment variable was added or removed.
- **Upgrade the server before the CLI and the apps,** as with every release.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.175.0`, and `ud get foobarx; echo $?` must print one error line and `1`.

---

## v0.174.0 (2026-10-26)

**Minor release with one breaking change in the CLI: the time block resource is now called time slot.** Scripts that use the old names need editing. This release runs no database migration.

### Breaking changes (CLI)

- **`timeblock` is renamed `timeslot`.** The resource name is `timeslot`, and the `kind` in an `ud apply` document is `TimeSlot` instead of `TimeBlock`. Its visible aliases are `timeslots`, `time-slot`, `slot` and `slots`. The old names `timeblock`, `timeblocks`, `time-block` and `tb`, and the kind `TimeBlock`, are no longer recognised: they fail with the same unknown-resource error as any other word. If a script of yours calls `ud get timeblock`, `ud apply` with `kind: TimeBlock`, or `ud describe timeblock`, change it to `timeslot` / `TimeSlot`.
- **The `ud cook` recipes are renamed:** `schedule-slot`, `move-slot`, `rebind-slot` and `delete-slot`. `this-week`, `layer-agenda` and `export-week` keep their names.
- **The web app now says "time slot" in English** where it used to say "time block".

### New Features

- **`ud clone <virtual-path> [directory]` checks a virtual path out into a new folder.** It is `mkdir` plus the first `ud pull` in one step, like `git clone`: `ud clone /Work/Alpha/` creates `./Alpha` and pulls everything under `/Work/Alpha/` into it. The folder name defaults to the last segment of the path (made safe for file systems, with each rewrite printed). A destination that is not empty, or that sits inside an existing tracking folder, is refused and nothing is written; the root path `/` needs an explicit directory. After it, `cd` in and use `ud pull`, `ud push` and `ud status` as usual. This is new, not a change to an existing command.
- **New users get an updated default prompt for Alfred.** It now covers reply format, sending messages to other agents and a few boundaries, and when a project has a lead agent it prefers to route work through that lead. This applies to the Alfred created for a new user. An Alfred that already exists is not overwritten; on an existing instance the Default row of the agent config page may show "differs from the system default (last changed in v0.174.0)", which is only a note that the stock text moved.

### Upgrade Notes (self-hosted)

- **No database migration.** Nothing runs against your database.
- **No new settings.** No environment variable was added or removed.
- **Upgrade the server before the CLI and the apps.** The new default Alfred prompt comes from the server.
- **Update scripts that use the old `timeblock` names when you upgrade the CLI**, as described above.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.174.0`, and `ud clone --help` must print the clone usage.

---

## v0.173.1 (2026-10-25)

**Patch release: a correction to v0.173.0.** The Awaiting Decision and Follow-up columns belong on the built-in All Tasks board, not in the template for new boards. This release runs no database migration.

### Corrections to v0.173.0

- **Correction: the seven-column default for new boards is withdrawn.** v0.173.0 said a board created without columns gets seven columns, including Awaiting Decision and Follow-up. That was not what was intended. A board created without columns now gets four columns split by status: To Do, In Progress, Pending and Done. Boards that already exist are not changed, including any seven-column board you created while v0.173.0 was current.
- **Awaiting Decision and Follow-up are the first two columns of the built-in All Tasks board.** They keep the fixed tags `awaiting-decision` and `follow-up`; moving a card between them swaps the tag and leaves its status alone. Read them from the CLI with `ud get task --board __system_all_tasks__ --column Follow-up`. Nothing to migrate: the board is built from the server every time it is read, so it shows the two columns after the server upgrade. The `ud-cli` skill, the `ud cook` recipes and the natural-language query hint now say this.

### Bug Fixes

- **Dragging a card on the All Tasks board failed with `KANBAN_BOARD_NOT_FOUND`.** Every move on that board was refused since 2026-09-26. Moves now work there.
- **Creating a board with an unknown `board_type` answered 500.** It is a 400 now, and the error names the field.

### Upgrade Notes (self-hosted)

- **No database migration.** Nothing runs against your database.
- **No new settings.** No environment variable was added or removed.
- **Upgrade the server before the CLI and the apps.** The new column layout and the fixed drag come from the server.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.173.1`.

---

## v0.173.0 (2026-10-25)

**Minor release: a calendar in the CLI (`ud get timeblock`), new boards that start with seven follow-up columns, and a batch of fixes for the monthly bookkeeping workflow.** This release runs no database migration.

### New Features

- **Calendar in the CLI: timeblocks.** `ud get`, `ud describe`, `ud apply`, `ud delete` and `ud patch` now work on `timeblock` (`slot` and `task-slot` are hidden aliases). `ud get timeblock --since today --until +7d` lists the sittings you scheduled on cards; `-o agenda` prints them as a day-by-day agenda; `--saved-query <query>` limits them to the cards a saved query selects, which is how calendar layers work. `ud describe task` and `ud describe wctx` gain a Schedule section: every timeblock of the card and their total. A missing slot is now reported as `TASK_SLOT_NOT_FOUND` instead of `TASK_NOT_FOUND`. The server side is `GET /task-slots/{slotId}`, and every `/task-slots/{slotId}` route accepts a unique id prefix.
- **New boards start with seven columns.** A board created without columns now gets Awaiting Decision, Follow-up, To Do, In Progress, Pending, Done and Recent, with the fixed tags `awaiting-decision` and `follow-up`. The web app's "new board" no longer needs a column list. Existing boards are not changed. `ud get task --column` shows a DEADLINE column when the column is ordered by deadline, the built-in `ud-cli` skill documents the follow-up convention, and natural-language queries understand the two tags ("what is waiting for my decision").
- **Files from the CLI.** `ud download file <id> [-o path]` checks the size and the stored sha256/md5 and leaves nothing behind on a mismatch (`--force` overwrites). `ud move file` moves a folder with `--from-path` and `--to-path`, or ids with `--to-path`, and previews unless you pass `--yes`. `ud get file --path <prefix> --recursive` lists a folder tree in one request with a PATH column. `ud upload resource` takes `--content-type` and `--on-conflict`.
- **Bookkeeping from the CLI.** `ud get expense` and `ud get income` filter locally with `--since`, `--before`, `--currency`, `--amount`, `--min`, `--max`, `--title`, `--account` and `--budget`. `ud delete` now works on expense, income, account and budget. `ud apply` of a Budget writes the initial amount and every plan and adjustment, and updating a budget is append-only.
- **Scheduled jobs that create cards can set more.** A `task_creation` job can now set the card's path, projects, links, assignee and status, in `ud apply` and `ud apply -o apply` alike, and templates gain layouts, date offsets and `{{prev_month}}`, which is enough to create the monthly bookkeeping card by itself.
- **Video attachments play on iOS.** Downloads from local file storage answer range requests (206) and HEAD, which the iOS player needs.

### Improvements

- **API keys: 90 days and 1 year.** The two expiry options the web app offers were refused by the backend with a 400; both are accepted now.
- **Dates can be written as `YYYY-MM-DD`.** Expense and income `occurredAt` and possession `acquiredAt` / `disposedAt` accept a plain date, and a bad date is a 400 that names the field. In `ud apply`, unquoted YAML dates are no longer dropped, and `-o apply` quotes them.
- **Folders with spaces in their names sync.** `ud sync resource` no longer fails with a 400 on a folder with spaces, and the CLI now escapes every value it puts in a query string.
- **Text previews pick the right encoding.** Resource previews decode by the declared charset, else UTF-8, else GB18030, so Chinese text files no longer show as garbage.
- **Budget creation:** the currency is no longer hard-coded to USD, a date-only start date is accepted, and an error names the field and gives a hint.
- **Expense and income display:** an expense with no date shows `-`, and `ud describe` always prints the Occurred and Budget lines.

### Bug Fixes

- **Moving a card to another column** now also refreshes any other column that shows the same card, so the board does not show a stale copy.
- **`ud describe` and `ud apply -o apply` kept only the UTC date of `kickoff` and `deadline`,** so a describe-edit-apply round trip silently dropped the time of day. The time of day is kept now.
- **Creating an API key as an account that is not allowed to** answers 403 `AUTH_APIKEY_PERMISSION_NOT_HELD` (or 400 for a bad request) instead of 500.
- **`ud sync resource` re-uploaded identical files.** A same-name file with the same content is now skipped, and the old file's metadata is no longer overwritten.

### Behaviour changes

- **`ud sync resource` replaces by default when a same-name file differs.** The old file goes to the recycle bin, so it can be restored. To keep both, pass `--on-conflict keep-both`; `ud upload resource` has the same flag.
- **Sorting by a column that can be empty now puts the cards without a value last,** on SQLite and on Postgres, whichever direction you sort. Before, SQLite ascending put them first and Postgres descending put them first.

### Upgrade Notes (self-hosted)

- **No database migration.** Nothing runs against your database.
- **No new settings.** No environment variable was added or removed.
- **Upgrade the server before the CLI and the apps.** The new `ud get timeblock`, `ud download file` and the other commands above call routes and fields an older server does not have.
- **Existing boards keep their columns.** Only boards created after the upgrade get the seven-column default.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.173.0`.

---

## v0.172.1 (2026-10-23)

**Minor release: `ud get sessions` can now list stopped and finished sessions, and the built-in agent-creator can build agent teams and several agents in one session.** This release runs no database migration.

**v0.172.0 was withdrawn and never deployed: its CLI and Linux desktop builds failed a release check. Use v0.172.1, which carries everything listed under v0.172.0 plus the one fix needed to publish them.**

### New Features

- **`ud get sessions --status`.** Until now the command listed only live sessions (plus ones lost in the last 24 hours), so a stopped or exited session could not be found by card. `--status` takes any of `pending`, `running`, `planning`, `awaiting_input`, `stopped`, `exited`, `lost`, `failed`, comma-separated or repeated, and combines with `--task`, `--limit`, `--page` and `--all`. For example `ud get sessions --status stopped --task <card>` lists that card's stopped sessions. Without `--status` nothing changes. The server side is `GET /workspace/sessions?status=`: with it there is no 24-hour window, an unknown status is refused, and the total match count comes back in the `X-Total-Count` header.
- **agent-creator can create and update agent teams.** Its skill gained an "Agent Teams" part (team fields, creating a team, updating one by export, edit and apply, and a read-back of member ids), and the built-in `ud-cli` skill documents the team commands.

### Improvements

- **agent-creator makes several agents in one session.** It used to refuse a second agent in the same invocation; it now takes a batch and runs each agent through the whole workflow. The default prompt of agent-creator changed in both languages.

### Upgrade Notes (self-hosted)

- **No database migration.** Nothing runs against your database.
- **No new settings.** No environment variable was added or removed.
- **Upgrade the server before the CLI.** `ud get sessions --status` against an older server is refused with an error instead of showing an unfiltered list, because that server ignores the filter.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.172.1`.

---

## v0.172.0 (2026-10-23)

**Minor release: `ud get sessions` can now list stopped and finished sessions, and the built-in agent-creator can build agent teams and several agents in one session.** This release runs no database migration.

**Withdrawn: this version was never deployed and its CLI was never published. Use v0.172.1.**

### New Features

- **`ud get sessions --status`.** Until now the command listed only live sessions (plus ones lost in the last 24 hours), so a stopped or exited session could not be found by card. `--status` takes any of `pending`, `running`, `planning`, `awaiting_input`, `stopped`, `exited`, `lost`, `failed`, comma-separated or repeated, and combines with `--task`, `--limit`, `--page` and `--all`. For example `ud get sessions --status stopped --task <card>` lists that card's stopped sessions. Without `--status` nothing changes. The server side is `GET /workspace/sessions?status=`: with it there is no 24-hour window, an unknown status is refused, and the total match count comes back in the `X-Total-Count` header.
- **agent-creator can create and update agent teams.** Its skill gained an "Agent Teams" part (team fields, creating a team, updating one by export, edit and apply, and a read-back of member ids), and the built-in `ud-cli` skill documents the team commands.

### Improvements

- **agent-creator makes several agents in one session.** It used to refuse a second agent in the same invocation; it now takes a batch and runs each agent through the whole workflow. The default prompt of agent-creator changed in both languages.

### Upgrade Notes (self-hosted)

- **No database migration.** Nothing runs against your database.
- **No new settings.** No environment variable was added or removed.
- **Upgrade the server before the CLI.** `ud get sessions --status` against an older server is refused with an error instead of showing an unfiltered list, because that server ignores the filter.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.172.0`.

---

## v0.171.0 (2026-10-22)

**Minor release: a new built-in skill-builder agent, new accounts no longer get a built-in `ud` agent, and very large documents stop freezing the app.** This release runs no database migration.

### New Features

- **New built-in skill-builder.** It appears the next time you enter a workspace. When you @ it, it works through one task with you and then turns it into a skill.

### Improvements

- **`ud` is no longer seeded as a built-in agent.** An existing `ud` agent is kept as it is, just without the "default" mark; to clean it up, run `ud delete agent ud` (it goes to the trash and can be restored). New accounts get six default agents, and Alfred hands a procedure gap to skill-builder instead of hiring someone for it.
- **Large markdown documents no longer freeze the app.** Up to 100,000 characters renders exactly as before. From 100,000 to 500,000 characters it is formatted but code blocks are not syntax highlighted. Above 500,000 characters you see the source text with a notice and can choose "render formatted" up to 2,000,000 characters. Editors skip highlighting above 100,000 characters and open in source mode above 500,000. Measured before the change: 1 MB blocked the page for 5.2 s and 5 MB for 49 s.
- **Comments you send on the web are matched to their saved copy by an id.** Every web send (thread replies, card replies, new comments, the first message of a new conversation) now carries a client message id, and a pending row is matched by it first, so a comment is not shown twice.
- **The explorer shows tree-style connector lines** and no longer has the expand chevron.
- **`ud cook agent` lists the six new default agent names,** and the `ud delete agent` help now points at @alfred.

### Upgrade Notes (self-hosted)

- **No database migration.** The new skill-builder is added to a workspace the next time you enter it.
- **No new settings.** No environment variable was added or removed.
- **Accounts that already have a `ud` agent keep it.** Only new accounts stop receiving it.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.171.0`.

---

## v0.170.0 (2026-10-22)

**Minor release: chat on the web and desktop app is steadier (what you send shows up at once and survives switching away), signing out no longer leaves account data behind, and agents get their first prompt sooner.** This release runs one database migration; it only adds a column.

### New Features

- **A visible "Agent" mark on comments written by an agent.** This includes an agent that belongs to someone else, so you can tell a person's message from an agent's in a shared thread.
- **AI chat reads the live docs site.** The assistant's `list_docs` and `get_doc_section` now read udctl.com instead of a copy bundled with the app, so it answers from the current docs. Only udctl.com is fetched, and a page longer than 40,000 characters is cut.

### Improvements

- **Comments you send no longer disappear.** A comment that has not been confirmed by the server yet, and a draft you were typing, survive switching to another thread, closing the panel and pressing Cancel. The server now echoes a client-chosen message id on comments, which is how the app matches your pending row to the saved one.
- **Chat looks and behaves the same everywhere.** One absolute time format and day separator rows across every chat surface. A conversation thread opens at the bottom without an animation, remembers its threads, and does not yank you down if you scrolled up to read. The subscriber bar keeps its height while loading.
- **Alfred quick input.** Failed messages stay in the list with a retry, and the first frame comes from cache.
- **AI chat feels steadier.** It opens at the bottom, leaves you alone if you scrolled up, and keeps your draft. Finished answers render at once with no jump. The question dims until the answer starts, Stop ends the stream immediately, and a failed answer can be retried. Links in answers take the link colour, and links to comments work.
- **The AI chat opens a page only when you ask to open one,** and when it cannot find what you named it now says the lookup failed instead of saying the task does not exist.
- **Agents get their first prompt sooner.** The desktop app and the `ud` daemon now confirm a delivered prompt as soon as it is fully on screen instead of waiting out a fixed delay. Measured in the desktop app against Claude Code: a keystroke briefing took about 1.9 s before and about 1.1 s now; a pasted reply about 0.95 s before and about 0.3 s now. This needs the new desktop app, or the new `ud` CLI on the computer that runs your agents.
- **The `ud` CLI trial server is `https://api.udctl.com`.** Your existing `config.yaml` is not rewritten.

### Bug Fixes

- **Signing out now removes everything that belongs to the account.** Before, only browser storage whose name contained "storage" or "cache" was wiped, so AI chat history, notifications, tags, skills, kanban task lists, prompt history and the quick-note draft stayed behind. Signing out now also reloads the page, so the next person who signs in on the same page does not see the previous account's data. Server address, language, layout and saved accounts are kept.
- **An API key whose owner is gone or deactivated is refused.** Before, it kept working; a key left over from a deleted admin passed every admin route.
- **Deleting a user, and the visitor clean-up job, now remove everything that account owned.** Before, only the login and the user row were deleted; their cards, agents and group memberships stayed behind with an owner that no longer exists. An admin can run the same delete on an id whose user row is already gone to clean up leftovers.

### Upgrade Notes (self-hosted)

- **Back up the database before upgrading.** One migration runs on first boot: it adds a `client_message_id` column to the comments table, empty for every existing comment. Nothing existing is changed or dropped.
- **Upgrade the server before the apps and the CLI.** The updated apps send a client message id with each comment, which only 0.170.0 and later servers store.
- **No new settings.** No environment variable was added or removed.
- **Existing API keys of deleted or deactivated accounts stop working.** A live, active key is unaffected.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.170.0`.

---

## v0.169.0 (2026-10-20)

**Minor release: the AI chat can open pages for you, admins can set a daily AI allowance per user, and a first version of "ud desktop" lets the CLI drive your desktop app.** This release runs two database migrations; both only add tables.

### New Features

- **AI chat opens pages in place.** Ask the chat to take you somewhere ("open my kanban", "show task 1a2b3c4d") and it goes there in the app instead of only describing the way. It can only open pages of the app itself, one per reply, and a task id must match exactly one task you can see. In the desktop app, a request made from a secondary window opens the page in the main window.
- **Per-user AI allowance for admins.** A system admin can give one user a daily AI free allowance different from the site-wide one, including unlimited, or reset that user to the site value. There is a new **AI Quota** page in the admin dashboard: it shows the site default and every user with an override, who changed it and when. Users without an override behave exactly as before. Available on Pro and Max servers.
- **`ud desktop`: let the CLI or an agent act on your desktop app (first version).** `ud desktop open <path>`, `focus`, `close`, `windows`, `list` and `status` send a command to your own desktop app that is online, which runs it and reports back. Only five actions are allowed, commands are rate-limited, the app shows a short toast with a Back button when it moves you, and the **Daemons** page has a switch to turn this off on that computer plus a list of recent commands. `--daemon` picks the computer by id, prefix, alias or machine name. If none of your desktop apps is online, nothing is sent.

### Improvements

- **The AI usage figure tells the truth for admins.** The daily allowance an admin saw used to read "unlimited" even though admins were limited like everyone else. It now shows the limit that actually applies; an admin who should not be limited gets an unlimited override.
- **Desktop: one window holds the connection to the daemon.** With several windows open, they no longer take the daemon connection from each other about once a second.
- **Desktop: a slow machine-id lookup no longer stalls the app.** It now gives up after 3 seconds and does not retry for 60 seconds.

### Bug Fixes

- **Links inside AI chat replies are clickable again.** Links to pages of the app (for example a task) showed as grey "[blocked]" text since July.
- **Windows desktop: no more empty console windows.** Background commands the app runs no longer flash a cmd.exe window.

### Known Issues

- **`ud desktop` ships before its end-to-end acceptance is finished.** The server and desktop halves are in this release, but the remaining checks (many navigations against a real installed app, choosing another computer with `--daemon`) can only be done once this version is installed, so they have not been run yet. The switch on the Daemons page is on by default; turn it off there if you do not want commands to reach that computer.

### Upgrade Notes (self-hosted)

- **Back up the database before upgrading.** Two migrations run on first boot: `desktop_commands` and `ai_user_quota_overrides`. Both only create new tables; nothing existing is changed or dropped.
- **Upgrade the server before the apps and the CLI.** `ud desktop`, the desktop app's command handling and the AI Quota page call routes that exist only on 0.169.0 and later servers. Against an older server, `ud desktop` does not work and the AI Quota page shows a load error.
- **No new settings.** No environment variable was added or removed.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.169.0`.

---

## v0.168.0 (2026-10-19)

**Minor release: AI descriptions for images (off by default), a desktop app that holds on to much less memory, and a "Close tab" entry in the tab menu.** This release runs no database migrations.

### New Features

- **AI description for images, off by default.** Profile has a new per-user switch for automatic image description (off until you turn it on) and a picker for the vision model: the built-in tier or one of your own providers. When the switch is on, a newly uploaded image gets a description appended to the file's description, and the file Inspector marks it as written by AI. The Inspector's **Generate description** button writes one on demand whether or not the switch is on; one click adds one description. It needs the same permission as editing the file, and your provider choice and daily allowance apply. The button only appears for images that can be described.
- **What is sent to the AI.** The small thumbnail the app already makes is sent first. The original is sent only when a file has no thumbnail and is a JPEG, PNG, GIF or WebP of at most 10 MB. Anything else, including SVG, and HEIC without a thumbnail, is not described.
- **When the provider says no, you see it.** While the switch is on, Profile shows the latest rejection in red, with the provider, the HTTP status and the provider's own words, until a later description succeeds. If you chose the built-in tier but the server has no built-in vision model, Profile says so and asks you to pick your own provider. A rejection that cannot succeed on retry (a 4xx other than 408 and 429) now ends the job instead of being retried.
- **Desktop: "Close tab" in the tab right-click menu.** It closes the tab the same way the x does.
- **Desktop: Enter sends in chat inputs.** In the desktop app, Enter sends in comment, reply, compose and session inputs; Cmd/Ctrl+Enter and Shift+Enter insert a newline. Enter while an input method is composing never sends, and an empty draft never sends. The web app keeps Cmd/Ctrl+Enter to send. A sent message now appears at once, and if it fails it stays on screen marked as failed with a retry; a session input puts your text back.

### Improvements

- **The desktop app holds on to much less memory.** Terminal output is no longer copied between windows that do not show it; a finished session's terminal output in the main window is released 60 seconds after the session ends; saved UI state is written at most once a second per setting, and not at all from session windows.
- **Agent session windows close by themselves.** An agent session's window closes 60 seconds after its process exits (a window you are focused on is kept; terminals you opened yourself are never closed). A session that was wrongly marked lost while its terminal is still alive is reported back as running.
- **The desktop app writes its renderer memory use to its log once a minute.** It only records; it takes no action.

### Bug Fixes

- **Switching the vision provider back to the built-in tier now saves.** A preference set to an explicit null was rejected as missing.
- **Generating a thumbnail no longer erases a description written at the same moment.**
- **A late "running" report no longer revives a session that is already stopped or exited.**
- **A session corrected from lost back to live shows its output again.**

### Release Statement for Image AI Descriptions

Verbatim from the release ruling on card 55bfbe68 (original wording, Chinese): 「用户级自动描述默认关;手动按钮已暴露缩略图路径;8 图读数发版后当天在 udv 补齐,主体一致丢 2/8 及以上就当天出补丁让手动触发改回送原图。」

In English: the per-user automatic description is off by default; the manual button exposes the thumbnail path; the 8-image reading is completed on udv the same day as the release, and if the subject-match loses 2 of 8 or more, a patch ships that day to make the manual trigger send the original again.

### Upgrade Notes (self-hosted)

- **No database changes.** This release adds no migration.
- **Upgrade the server before the web and desktop apps.** The Generate description button and the Profile rejection message call routes that exist only on 0.168.0 and later servers. A newer app against an older server simply does not get descriptions.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.168.0`.

---

## v0.167.0 (2026-10-18)

**Minor release: add a note to any file, and the built-in AI now has a site-wide daily limit and a per-model price.** This release runs two database migrations, both of which only add.

### New Features

- **A description for every file.** A file can now carry a free-text note of up to 4096 characters. Edit it in the file Inspector: click the box and type, and it saves when you click away. Clearing the box removes the note. The file list search now matches a file's name or its description, and `%` and `_` in what you type are matched literally. Writing a description needs the same permission as editing the file, so a group member with read-only access cannot change it.
- **Set a file's description from the CLI.** `ud apply -f` on a File now accepts a `description`. Leave the key out and the existing note is kept; set it to `""` to clear it; set a non-empty string to replace it. Applying the same text twice changes nothing. A bare `description:` with no value is refused with a message instead of being treated as "keep", so a half-edited file cannot wipe a note by accident. `ud describe file` shows the description, and `-o apply` includes it.
- **A site-wide daily limit for the built-in AI.** Besides each person's own daily allowance, an administrator can now cap the total the whole server spends per day with `AI_TOTAL_DAILY_FREE_QUOTA`. When the cap is reached the call is refused with the new error `AI_GLOBAL_QUOTA_EXCEEDED` (429) and nobody's own allowance is used up by that refused call. The default is off, so an unconfigured server behaves as before.
- **A price per built-in AI model.** An administrator sets, per model, how many units one call costs, in the system setting `ai.model_rate_multipliers` (for example `{"openai/gpt-4.1-mini": 1}`). A cost of `0` means "don't charge". The model pickers show a priced model with an `Nx` badge, and show a model that has no price as grayed out and not selectable. Your own provider keys are never charged and are not affected.

### Improvements

- **The built-in AI is now bounded per request.** A request body over 256 KB is refused with the new error `AI_REQUEST_TOO_LARGE` (413), a reply length above 8192 tokens is lowered to 8192, and the model used is always the one the chosen provider is configured with, not whatever the browser asked for. This applies to the built-in providers only; calls made with your own key are passed through untouched.
- **AI usage now records token counts for the built-in AI chat.** When the built-in provider is Claude, the usage ledger fills in input and output tokens after the reply finishes (or after the connection drops), so the real cost of a call can be compared with the price set for it. It only records; it changes no limit and no price.
- **The usage counter and the limit message now speak of AI "units" instead of "free uses".**

### Bug Fixes

- **GitHub sign-in on the web app keeps working after GitHub's callback rule change.** GitHub no longer accepts a "#" in a callback address, so the web app now also answers on the plain path /oauth/callback/github and hands the sign-in over to the login page. Nothing to do on your side; if you run your own GitHub App, point its callback at your app's /oauth/callback/github.

### Upgrade Notes (self-hosted)

- **Back up your database before upgrading.** Two migrations run on first start and both only add: `00104_add_description_to_resources` adds an empty `description` column to files, and `00105_create_ai_global_usage_counter` adds one new counter table. Neither rewrites existing rows.
- **The built-in AI refuses every model until you price it.** `ai.model_rate_multipliers` starts as `{}`, and a model with no entry is refused with `AI_MODEL_RATE_NOT_CONFIGURED` (503) before anything is counted. If your server uses a built-in (administrator or startup) AI provider, set the table right after upgrading, for example `{"openai/gpt-4.1-mini": 1}`, as a system administrator under system configuration, and read it back. Until then that provider's models are grayed out in the pickers. Calls that use a person's own key are not affected. A setting that is not a flat object of whole numbers is rejected when you save it.
- **Optional:** set `ai.rate_check_admin_bypass` to `true` to let administrators call an unpriced model for free (still recorded), and `AI_TOTAL_DAILY_FREE_QUOTA` to cap the whole server per day (`-1`, the default, is off).
- **Upgrade the server before any client that edits file descriptions.** The description route exists only on 0.167.0 and later servers. A newer web page used against an older server simply shows no price badges and keeps every built-in model selectable.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.167.0`.

---

## v0.166.0 (2026-10-18)

**Minor release: tag many files at once, declare tags when you upload, and the Telegram and Discord bridge now reaches your own Alfred on a fresh self-hosted server.** This release runs no database migrations.

### New Features

- **Batch tagging for files.** A new `PATCH /api/v1/resources/batch/tags` call adds and removes tags on up to 100 files in one request. It only adds and removes the tags you name and never replaces a file's whole tag set, so tags set at the same moment from elsewhere are not overwritten. The reply lists, per file, whether it was updated, skipped because it already had the result you asked for, or failed (a file in the recycle bin, one that does not exist, or one you may not edit fails on its own without stopping the rest). It needs the same file permission as editing a single file's tags.
- **Tags at upload time.** Starting an upload can now carry tags. When the uploaded content is identical to a file you already have, the new tags are added to that existing file and its current tags are kept. Uploading the same file again with the same tags changes nothing. An upload with no tags behaves as before.

### Improvements

- **Alfred's default instructions gain a "Reply format" section.** It asks for short, answer-first replies, numbered options with one recommended, and cards and notes written as clickable links instead of bare ids. New users get it automatically. If you already have your own Alfred, your copy is not changed; the agent config page shows "differs from the system default (last changed in v0.166.0)" so you can compare and adopt it yourself.

### Bug Fixes

- **Chatting with Alfred over Telegram, Discord or the quick input now addresses your own Alfred.** Previously these messages were always addressed to one fixed built-in id, which only the first user to claim it owned. On a fresh self-hosted server that id did not exist at all, so the comment was refused with `TASK_MENTION_NO_ACCESS` and the bridge stopped working for every user, admin included. The "is Alfred available" status now checks the same copy.
- **The docs page on mentions no longer shows a fixed agent id** in its example, since each agent's id differs per user and per instance.

### Upgrade Notes (self-hosted)

- **No database changes.** There are no migrations to run and nothing to restore if you go back to the previous version.
- **Upgrade the server before any client that uses batch tagging or sends tags with an upload.** The new route and the upload `tags` field exist only on 0.166.0 and later servers.
- **Alfred's existing copies are not rewritten.** Only newly created Alfred copies get the new "Reply format" section.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.166.0`.

---

## v0.165.1 (2026-10-17)

**Patch release: the setup dialog fits on one screen on wide windows, the desktop "Open Claude Code here" terminal now opens in front, and the setup prompt you paste into an agent points to more places.** This release runs no database migrations and has no server code changes.

### Improvements

- **The setup dialog shows its two sections side by side on windows 1024 px wide or more**, so setup fits on one screen without scrolling.
- **Desktop: the terminal from "Open Claude Code here" now comes to the front.** The terminal window is shown and focused when you click, instead of staying behind the app.
- **The setup prompt you paste into an agent now also points it to the website, the self-hosting guide, `llms.txt` and the Telegram group.**

### Upgrade Notes (self-hosted)

- **No database changes.** There are no migrations to run and nothing to restore if you go back to the previous version.
- **No server changes.** This release changes the web app, the desktop app and the pasted prompt. There is no required order between the server, the apps and the CLI.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.165.1`.

---

## v0.165.0 (2026-10-16)

**Minor release: a simpler first-run setup. The welcome dialog is now two sections, the desktop app registers this computer for you on first launch, and one button opens Claude Code with the setup prompt already pasted in.** This release runs no database migrations.

### New Features

- **A two-section setup dialog with a connected screen.** The old three-step wizard is gone. The dialog shows what is already set up and what is left, and switches to a "connected" screen once your agent reports in. The row for registering this computer shows one of three states, so you can tell "done" from "not yet" from "failed".
- **Desktop: "Open Claude Code here".** The setup dialog can open a terminal in the desktop app with the agent-setup prompt already pasted. It is not submitted for you, and it does not create a card or an agent session on any card.
- **Desktop: this computer registers itself on first launch.** The main window registers the machine when the app first starts; there is nothing to click.
- **A "This computer and agents" block in Settings.** It shows three rows for this computer and your agents, matching the state shown in the setup dialog, and the Profile page shows the same CLI readout under Agents.
- **`ud config onboarding --done`.** Marks setup finished from the CLI. The command also names contexts after the server, reports an agent hint, and has a hooks-consent row.
- **A Telegram row in `ud config onboarding`.** When Telegram is not available, the row now says why.

### Improvements

- **Desktop: one clear install state for the CLI.** The app works out whether `ud` is installed by the app, installed by you, or not installed, and lets you switch its own link on or off. It never overwrites or removes a `ud` you installed yourself. On Linux the app installs to `~/.local/bin` only and no longer asks for administrator rights; an old `/usr/local/bin/ud` link made by an earlier version is treated as yours and is never removed.
- **The setup prompt you paste into an agent has a single source**, so the web dialog, the desktop button and the docs site can no longer drift apart.
- **A smaller desktop installer.** The desktop package no longer ships a second, precompressed copy of the web files.
- **Welcome card wording** is rewritten (it links to Getting Started and no longer asks you to drag anything), and the built-in `ud-guide` has a section on Alfred.

### Bug Fixes

- **Deleting files on the Resources page, one or in a batch, now removes them from the Explorer sidebar** as well.
- **`ud delete file --permanent` now works on a file that is already in the recycle bin** when you address it by its full UUID.

### Upgrade Notes (self-hosted)

- **No database changes.** There are no migrations to run and nothing to restore if you go back to the previous version.
- **Upgrade the server before the apps and the CLI.** The setup dialog reports a connected agent through a new endpoint, `POST /api/v1/onboarding/agent-ready`, which only this server has.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.165.0`.

---

## v0.164.0 (2026-10-15)

**Minor release: one recycle bin for tasks, agents, skills and files, with a Trash page to restore or permanently delete them; convert a note into a task; pinned cards in the Explorer; and copy a calendar slot.** Four database migrations: back up your database before upgrading (see Upgrade Notes).

### New Features

- **Deleting a skill, an agent or a file now moves it to the recycle bin.** Tasks already worked this way. Skills used to be deleted for good; agents were kept but could not be brought back. Everything deleted now waits in the recycle bin until you restore it or delete it permanently. A deleted file leaves your lists and attachments, but it keeps counting against your storage quota until you delete it for good; the storage quota shows how much the recycle bin is using.
- **A Trash page for everything you deleted.** Open `/trash` (the old task trash link takes you there) to see deleted tasks, agents, skills and files in one list, newest first, with chips to filter by kind and "Load more" for long lists. Restore puts an item back where it was; if its name has been taken in the meantime, you are asked to rename the other one first. "Delete permanently" asks for confirmation inline and cannot be undone.
- **Recycle bin from the CLI.** `ud restore agent|skill|file <name or id>`, `ud get agents|skills --deleted`, `ud get file --deleted`, and `ud delete agent|skill --permanent` (only for something already in the bin). `ud delete file` now moves the file to the bin; `ud delete file <id> --permanent` deletes it in one step and is the only way to release its storage. A name that matches more than one deleted file lists the candidates instead of picking one.
- **Convert a note into a task.** Right-click a note and choose "Convert to task": a new card is created from the note's content, and the note is removed only after the card exists. Available to the note's owner.
- **Pinned cards in the Explorer.** Cards you pin (on any client, including iOS) show in a collapsible section at the top of the Explorer. Right-click a card row to pin or unpin it; right-click a pinned row to open it in a new tab, reveal it, or unpin it.
- **Copy a calendar slot.** The slot peek has a Copy button, and holding Option (Alt) while dragging a slot drops a copy instead of moving it. The copy is another time slot on the same card.
- **Change a task's folder from its detail page.** Click the Path row to pick an existing folder, Root, Unfiled, or a new folder; the button next to it reveals the card in the Explorer.
- **Copy path in the Explorer.** Right-click a folder, card or file row and choose "Copy path". It is for reading and pasting; ud still addresses items by id.

### Improvements

- **The desktop tab close button is always visible**, and clicking it on the last tab closes the window, like Cmd/Ctrl+W.
- **The agent detail page shows "differs from the system default" as a banner at the top**, so a long Soul Prompt no longer pushes it off screen. The Soul Prompt field moved to the end. On a phone-width screen the header actions wrap below the name so `@name` stays visible.
- **Faster loading.** The server compresses API responses and the web app's files, and the web app's hashed files are cached by the browser, so a full refresh no longer downloads the whole app again. AI chat replies stream token by token again instead of arriving all at once.
- **Network errors are shown in your language** instead of a raw "Failed to fetch".
- **The task path picker** lists prefix matches first, Enter picks the highlighted folder, and Esc closes only the picker.
- **Desktop: the agent CLI trial run behaves like a real session.** It runs in a terminal with your login shell's setup, so a CLI that works in a session no longer fails the trial for a missing PATH.

### Bug Fixes

- **An expense can no longer point at a budget that does not exist.** A short budget id is resolved to the full one, and an id that matches no budget, or more than one, is refused instead of being saved. AI capture drops a budget it cannot find instead of failing.
- **`ud config onboarding` can now show the skill row as done.** Its suggested command now writes a skill file that agents can load, using the new `ud describe skill <name> -o skill`. The login hint names the desktop backend's real port, 24816.
- **CLI: an expense or income `account_id` is described as an account name**, which is what the web app stores, and the TUI shows it in full instead of cutting it to 8 characters.

### Upgrade Notes (self-hosted)

- **Back up your database before upgrading.** This release ships four migrations: `00100_add_derived_from_id_index_to_todolist_items` (an index), `00101_skills_soft_delete`, `00102_agent_configs_recycle_bin` and `00103_resources_soft_delete` (columns for the recycle bin on skills, agents and files). Agents deleted before this release are listed in the recycle bin after the upgrade. After the migrations have run, go back to an older version only by restoring that backup: an older server does not know about deleted skills and files and would show them as live.
- **Upgrade the server before the web app and the CLI.** The Trash page and the recycle-bin commands call endpoints only this server has; against an older server they fail.
- **Optional:** if a proxy in front of the server already compresses responses, set `UD_API_COMPRESSION=false` to turn off the server's own compression.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.164.0`.

---

## v0.163.0 (2026-10-12)

**Minor release: export your transactions, budgets and accounts to CSV, a malformed member mention is now refused instead of silently lost, and stopping an agent session works the first time.** One database migration: back up your database before upgrading (see Upgrade Notes).

### New Features

- **Export transactions to CSV.** The transactions page has a download button next to the blind-mode toggle. Pick a date range (it starts from the month you drilled into on the chart), see how many rows will be exported, and download a CSV with type, date, title, amount, currency, budget, account, source, description and ID. The Expenses / Incomes / All tab you are on is respected; the title search is not applied. A range with only a start or only an end date is named `from-<date>` or `to-<date>` so it does not read as a single day.
- **Export budgets to CSV.** The budget page has a download button too. In the monthly view it exports each budget's monthly amount, spent and remaining for the month you pick; in the accumulated view it exports each budget's total, spent, remaining and start date. Overspent budgets keep their negative remaining. Hidden budgets follow the page's show-hidden setting.
- **Export accounts as a snapshot or as balance history.** The accounts export now opens the same dialog. Choose the current balance snapshot (the export you had before), or the balance history over a date range. While the history is loading the dialog says so, and if it fails to load you see an error instead of an empty export.

### Improvements

- **The same export dialog on all three finance pages.** It closes when you confirm, without a success toast, and its date controls follow the app language. Every CSV is UTF-8 with a BOM so spreadsheet apps open it with the right characters.
- **Negative amounts export as numbers.** The guard that stops a cell from being run as a spreadsheet formula no longer turns a plain signed number like `-18` into text. Values that start with `=` or `@`, and any non-numeric value starting with `+` or `-`, are still guarded.
- **The agent CLI editor no longer has an Options section.** Preset argument variants were no longer used by anything since agents got one CLI row per model; the editor now shows only slug, label and command. An apply file that still carries `extra_options` is accepted and the field is ignored; the new CLI prints a one-line deprecation warning.

### Bug Fixes

- **A malformed member mention is refused when you save it.** A mention link with a near-miss shape (missing brackets, a label without `@`, the `member/` part dropped) used to be saved as plain text and notified no one. Saving a task body, note, comment or reply that contains one now fails with an error that shows the correct form. Editing only checks mentions you newly add, so older content is unaffected.
- **`ud stop session` stops the session the first time.** Stopping a session used to kill only the shell the daemon started, so the agent kept running and could bring the stopped session back. The daemon now ends the agent's whole process group, the CLI waits until the session has really ended, and the server no longer lets a late report revive a stopped session.

### Upgrade Notes (self-hosted)

- **Back up your database before upgrading.** This release ships migration `00099_drop_agent_cli_extra_options`, which removes the `extra_options` column from the agent CLI table. The values in it are deleted and nothing used them. After the migration has run, go back to an older version only by restoring that backup.
- **Upgrade the server before the CLI.** The stop-session fix has a server half and a CLI half; you need both. After upgrading the CLI, restart the daemon (`ud daemon stop`, then `ud daemon start`) so it runs the new code.
- **Built-in Alfred prompt.** This release updates Alfred's default prompt. Your existing Alfred keeps its current prompt; the agent's detail page shows the difference from the new default, and "Restore default" replaces the whole prompt with it.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.163.0`.

---

## v0.162.0 (2026-10-10)

**Minor release: a Photos page in the web and desktop apps, plus two fixes to how resources are listed.** No database migrations. Self-hosted: upgrade the server before the web app and the desktop app (see Upgrade Notes).

### New Features

- **Photos page.** The web and desktop apps have a new Photos entry in the sidebar. It shows your photos and videos as a timeline grouped by month, newest first, and keeps loading as you scroll. Videos show their length on the thumbnail.
- **Find and filter photos.** A filter bar narrows the timeline to photos or videos, to files synced from your phone's album, to a range of capture dates, or to a file name. Active filters show as chips you can clear one by one. A year-month index on the right edge jumps straight to a month.
- **Full-screen viewer.** Click a photo or video to open it full screen. Use the arrow keys or the on-screen arrows to move through the timeline, see the capture details stored with the file, play videos inline, and download the original. HEIC photos, which browsers cannot display, show their thumbnail together with their details and a download button.

### Bug Fixes

- **A date filter now includes the whole end day.** Filtering resources by capture date "up to" a day dropped everything captured after midnight on that day. The whole day is now included. A filter that gives an exact time is unchanged.
- **Resource lists report the right number of pages when you ask for a large page.** When a request asked for more than 100 items per page, the server returned 100 but computed the page count for the larger number, so clients stopped paging early. The page size and page count in the response now match what was actually returned.

### Upgrade Notes (self-hosted)

- **No new database migrations.** A database backup before any upgrade is still a good habit.
- **Upgrade the server before the web app and the desktop app.** The Photos page relies on the capture-date fix above; against an older server, choosing an end date or jumping to a month leaves out that day's or that month's last photos.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app** (from the download page, or `brew upgrade --cask undercontrol` if you installed the app with Homebrew). The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.162.0`.

---

## v0.161.2 (2026-10-10)

**Patch release: photo and video thumbnails in the web app, capture times that correct themselves, the CLI labels HEIC and video uploads correctly, and the server now clears out uploads that never finished.** No database migrations. **Self-hosted: upgrade the server before the web app and the mobile app, and read the note on the new daily cleanup** (see Upgrade Notes).

### Improvements

- **Thumbnails for photos and videos in the web app.** When you upload an image or a video from the web app, it makes a small preview and stores it with the file, and it also reads the capture time from the photo (time-zone aware) at upload. Files that were uploaded earlier without a thumbnail or a capture time get them filled in the first time you open them in the web app.
- **Capture times correct themselves once.** A file uploaded without a known capture time is dated with its upload time for now. The first time an app that can read the real capture time opens it, the real time replaces the placeholder, so the file moves to the right place in the timeline. A capture time that was already real is never changed.
- **The CLI recognises photos and videos by their content.** `ud upload resource` used to label HEIC photos, and on some systems MP4 and MOV videos, as generic binary files, so they got no preview and no capture time. It now looks at the file itself, so the type is right even when the file has no extension.

### Bug Fixes

- **Uploads that never finished no longer pile up.** An upload that was started but never completed used to stay in your resources forever and count against your storage. The server now removes them once a day (see Upgrade Notes).

### Upgrade Notes (self-hosted)

- **No new database migrations.**
- **A new daily cleanup is on by default.** Every day at 04:00 (server time) the server deletes uploads that are still unfinished 24 hours after they were started, together with their file, their links to tasks, their media details, and the storage they were counted against. On our own two instances the first run will remove 390 such uploads on one and none on the other; a sample of them had no file behind them. To turn it off, set `PENDING_UPLOAD_CLEANUP_ENABLED=false`; `PENDING_UPLOAD_TTL_HOURS` and `PENDING_UPLOAD_CLEANUP_SCHEDULE` change the age and the time. It only runs when `CRON_ENABLED` is on (the default).
- **Upgrade the server before the web app and the mobile app.** The new apps send a "fill in only what is missing" update for photo details. An older server does not know that option and treats it as an ordinary update, which can overwrite details a photo already has.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.161.2`.

---

## v0.161.1 (2026-10-10)

**Patch release: short IDs work for every kind of item in the CLI, photos and videos remember when they were taken, and the self-hosted server package on npm downloads only your platform.** One database migration, which only adds a table. **Self-hosted: back up your database, and upgrade the server before the CLI** (see Upgrade Notes).

### Improvements

- **Short IDs everywhere in the CLI.** Any unique beginning of an id now works wherever `ud` takes an id, for every kind of item: boards, projects, custom agents, skills, sessions, resources, scheduled jobs, budgets, accounts, expenses, income and more, not only tasks, notes and comments. There is no fixed minimum length. A prefix that matches several items lists them (short id and name) instead of guessing, and an item that was deleted or has ended is reported as such instead of "not found". Built-in agents are still addressed by their name (for example `alfred`).
- **Photos and videos remember when they were taken.** For media uploaded from now on, the server keeps the capture time, size, duration and camera reported by the uploading app. The resources list can sort by date taken (items without one come last) and filter by type (image or video) and by a date-taken range, and resource stats can count by month taken. Files uploaded before this version are not back-filled.
- **Smaller self-hosted server download from npm.** `npm i -g @oatnil/ud-server` now downloads only the server binary for your system instead of all five. If optional dependencies are turned off (`--no-optional`), the installer fetches your platform's binary itself; if it cannot, it stops with the exact package to install rather than installing an empty package.

### Bug Fixes

- **`ud describe note` and `ud delete note` accept short ids** again; a short prefix used to answer "Note not found".
- **A task in the recycle bin is reported as deleted**, not as an id that never existed.

### Upgrade Notes (self-hosted)

- **Back up your database before upgrading.** One migration runs on first start: `00098` adds the `media_infos` table. It only adds; no existing data is changed or copied into it.
- **Upgrade the server before the CLI.** A 0.161.1 `ud` sends short ids to the server to resolve, so against an older server a short id (a task's included) can come back as not found. Full ids keep working either way.
- **npm server installs:** upgrade with `npm i -g @oatnil/ud-server@0.161.1` as before; npm fetches the matching platform package (`@oatnil/ud-server-darwin-arm64`, `-darwin-x64`, `-linux-x64`, `-linux-arm64` or `-win32-x64`) on its own.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.161.1`.

---

## v0.161.0 (2026-10-09)

**Minor release: try an agent CLI before you rely on it, see which session each dispatch started, resource plugins with a plugin library, and an Excalidraw editor.** Three database migrations, one of which removes a column. **Self-hosted: back up your database before upgrading, and upgrade the CLI together with the server** (see Upgrade Notes).

### New Features

- **Trial run for an agent CLI.** In the agent CLI edit dialog, a Trial run button under the command runs one turn of the saved command on one of your own online machines (this machine first, a picker when there are several) and shows "Works" with the time taken, or "Failed" with the CLI's own reason. Commands for claude, codex and pi are covered; other shapes show "not covered". The button is disabled while the command has unsaved edits, because the trial runs what is saved.
- **Dispatch receipts under comments.** A comment that dispatched an agent now shows a receipt row underneath it: which agent picked it up and whether its session is running, failed to start, or was handed to a session that was already running. Shown both in the task's comments and in the conversation thread view.
- **Pick the agent CLI right where you mention an agent.** When you mention an agent in a comment, the composer shows which CLI it will run with, and a click lets you choose another one for that message only, or create a new one. A CLI can also be named in a link by name, not only by id.
- **`ud get sessions` has a CLI column** showing the binary and model each session runs on, for example `claude claude-sonnet-5-5`.
- **A session whose model does not exist fails within seconds.** Before, a CLI command naming a wrong model started normally and was only marked failed after about 90 seconds with a generic message. Now the model error from the first turn fails the session right away, with that error as the reason.
- **Resource plugins.** Settings has a Resource plugins section: install a single-file HTML plugin that takes over viewing files with the suffixes you choose, or uninstall it. Plugins run in a sandbox with no network access, and you confirm the risk before installing. A Plugin library lists published plugins and installs one in a click, checking the file's hash first; it also offers updates and rolls back when a plugin is reverted, and warns when one you installed has been withdrawn. An official Jupyter notebook (`.ipynb`) viewer is available as an example plugin.
- **Open with.** A file's detail page and its preview show which viewer it is open with and let you switch to any other one, view it as text, or download it. You can make a choice the default for that file suffix.
- **Excalidraw.** `.excalidraw` files get a preview, and you can create and edit Excalidraw drawings as resources. Fonts load from the app itself, not from a third-party site.
- **Diagrams load from the app itself.** The diagram preview and editor for `.drawio` files no longer contact diagrams.net. A Third-party licenses page in the docs lists the components shipped for this.
- **Calendar: Span view.** A new read-only view draws each card as one block from its kickoff to its deadline, across days, in day, week, month and agenda views.
- **Queue: delete a queue task** from the list or its detail page.

### Bug Fixes

- **Someone added to a group sees its content at once.** Before, a person added to a group by someone else kept getting "not found" on its shared content for up to an hour. The group's creator also sees the new group immediately now.
- **The CLI daemon recovers from an expired or revoked sign-in on its own** by refreshing its token, instead of failing with 401 until someone signs in again. The CLI also writes its config file in a way that another `ud` process can never read half-written, and no longer loses a refreshed token when two processes refresh at once.
- **Switching context in `ud tui`** now really switches: before, after starting with `--context`, the status bar said the context had changed while requests still went to the old one.
- **An invite code can only be used once.** On PostgreSQL servers, a code could be used for several registrations, because marking it as used failed for longer email addresses. A failed registration now also shows the real reason, for example an invalid invite code.
- **Queue tasks of a type nothing can run are refused** with a clear error, instead of being created and staying pending forever. The Run Command entry, which created exactly such tasks, is removed from the queue page.
- **The embedded diagram preview no longer shows a blank page** on servers that serve the web app themselves.
- **Cleared deadline, kickoff and assignee stay cleared in the mobile app.**
- **Uninstalling a resource plugin works** even when its file is already gone, and a plugin that fails shows its error in the panel instead of a blank area.
- **Dates follow the app's language**, not the browser's. The task comments tab is now called Comments, so it is no longer confused with the Conversations sidebar entry. The task detail right panel can scroll to its last row. Many icon-only buttons now have names for screen readers, and the resources pages are translated into Chinese.

### Upgrade Notes (self-hosted)

- **Back up your database before upgrading.** Three migrations run on first start: `00095` widens `invite_codes.used_by`, `00096` adds the `agent_dispatch_receipts` table, and `00097` removes the `agent_configs.agent_cli_args` column.
- **`00097` cannot be undone.** An agent's model now lives only in the command of the agent CLI it uses. Before the column is removed, every agent with extra CLI arguments gets a private copy of its CLI with those arguments built into the command, and is switched to it. Arguments that cannot be carried over this way (an agent with no CLI chosen, or whose CLI no longer exists) are written to the server log at startup, with the agent id and the value, and then dropped. **Going back to v0.160.x after upgrading needs the database backup**: the older server still expects that column.
- **Upgrade the CLI together with the server.** Adding someone to a group now signs out their current token so the group shows up at once. A `ud` daemon older than v0.161.0 cannot refresh its token by itself, so after its user is added to a group it fails with 401 until it is upgraded or `ud login` is run again.
- **The agent edit form no longer has the per-agent CLI options dropdown**, and `ud apply` / `ud describe` no longer carry `agent_cli_args`.
- **Creating a queue task with a type that has no executor now returns 400** (`QUEUE_TASK_TYPE_NOT_ALLOWED`), including `daemon_exec`.
- **A comment, note or description that names an agent CLI that does not exist is refused** when it is saved.
- **The Plugin library is read from GitHub (`raw.githubusercontent.com`) by the browser.** If your users cannot reach it, the library stays empty; installing a plugin file by hand still works.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.161.0`.

---

## v0.160.4 (2026-10-07)

**Patch release: a backup no longer stops a busy SQLite server from saving, and a self-hosted server whose license has expired now starts in a recovery mode instead of refusing to start.** No new database migrations. **Self-hosted on SQLite and running v0.160.3: upgrade** (see Upgrade Notes).

### New Features

- **Recover a self-hosted server with an expired license from the browser.** Before, a server started with an expired license refused to start at all. Now, when the license is genuine but expired, the server starts in a restricted recovery mode: opening the app shows a recovery page naming the license and when it expired, and an admin can paste a new license there. The server returns to normal without restarting the process, and keeps the new license for later starts. No data is touched. A license that is forged or was issued for another server still refuses to start, as before.
- **Start an agent session from a project.** The project page and each row of the project list have a Start Session action. It opens the usual run dialog with the project already chosen, so the session runs in the project's directory, and on Run it creates a card for the session linked to the project. Choosing an existing card instead still works.
- **Agent CLI rows that differ from the system default are marked in the list.** In Your agent CLIs, a row whose command has drifted from the default of the same name carries a "Differs from default" tag. Clicking the tag opens the comparison with one-click overwrite, and the tag goes away as soon as the row matches the default again.

### Bug Fixes

- **A backup no longer leaves a SQLite server unable to save.** On v0.160.3, a backup taken while the server was writing could make a save fail in a way that blocked every later save until the server was restarted. Backups now take their snapshot on the server's own database connection, and a save that fails under contention now fails on its own instead of blocking the ones after it. While the snapshot is copied, other database work waits for it.
- **Admins are no longer held to the 1 GB storage limit on image uploads.** Quick capture, creating a task from an image, the to-do vision upload and creating an expense from a photo checked an admin's storage quota as if they were a regular 1 GB user, and failed with "quota exceeded" past 1 GB.
- **Replies routed into an OpenCode session arrive once.** The terminal relay did not recognise OpenCode's "[Pasted ~N lines]" marker, so it pasted the same reply again and again and never pressed Enter. Fixed in both the ud CLI daemon and the desktop app, together with a related case where an earlier paste marker still on screen could be mistaken for the new one.
- **Narrow screens:** the "Differs from default" tag and the system-default comparison dialog no longer spill outside their box.

### Upgrade Notes (self-hosted)

- **No new database migrations.**
- **If you are on SQLite and running v0.160.3, upgrade.** A backup on v0.160.3 can stop the server saving until it is restarted. If your server has stopped saving after a backup, restart it, then upgrade.
- **A backup still needs temporary free disk space up to the size of the database**, in the server's backup directory, on top of the archive itself, as in v0.160.3.
- **A license pasted on the recovery page is saved as `license.token` in the server's data directory**, and on later starts it is used ahead of `LICENSE_TOKEN` and the config file for as long as it stays valid. If you later switch licenses through `LICENSE_TOKEN`, delete that file, or it keeps being used.
- **If you pass the license with the `--license-token` startup flag, the recovery page cannot help you**: that flag wins on every start, so the page refuses the new license and tells you to change the startup command instead.
- **Pro and Max: the recovery page refuses a license while `ADMIN_EMAIL` is not set**, and names the missing setting, because the server could not finish starting without it.
- **The recovery page appears only when the server starts with an expired license.** A server that is already running when its license expires keeps running.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.160.4`.

---

## v0.160.3 (2026-10-06)

**Patch release: backups are now a consistent copy of the database, and the OpenCode and GitHub Copilot agent CLIs start correctly.** Before, a backup taken while the server was writing could be a damaged database that does not restore. No new database migrations. **Self-hosted on SQLite: after upgrading, take a fresh backup** (see Upgrade Notes).

### Bug Fixes

- **Backups are a consistent snapshot of the database.** On servers that use SQLite, the backup copied the database file while the app kept writing to it, so a backup taken during writes could mix data from before and after a change and fail to restore. Each backup now first takes a consistent snapshot of the database and archives that snapshot. Backups already stored are not changed.
- **One failed backup no longer makes the next night's backup report "failed" too.** The scheduled backup job judges its health from the previous backup's result, so a single failed night made the following run report "failed" even when its own backup succeeded. A single isolated failure is now logged as a warning; two failures in a row, or no finished backup within the expected window, still mark the run failed.
- **OpenCode agent sessions start.** OpenCode took the session's startup line as a project directory and exited right after launch. Its default launch command is now `opencode --auto --prompt {{prompt}}`.
- **GitHub Copilot agent sessions receive their startup line.** Copilot has no plain positional prompt, so the startup line never arrived. Its default launch command is now `copilot --yolo -i {{prompt}}`, which starts an interactive session with that line as its first message.
- **aider and kimi are no longer offered as default agent CLIs for new accounts.** Neither can take a startup line and stay open, which agent sessions need.

### Upgrade Notes (self-hosted)

- **No new database migrations.**
- **Take a fresh backup after upgrading** (Admin -> Backup), then check that a new backup file is listed there. A backup made by an earlier version while the server was busy may not restore; this is the first version whose backups are consistent.
- **A backup now needs temporary free disk space up to the size of the database**, in the server's backup directory, on top of the archive itself. The snapshot is deleted when the backup finishes. On a nearly full disk the backup fails and the job reports it.
- **Your existing agent CLI settings are not changed.** If OpenCode or GitHub Copilot is already in your agent CLI list (Your agent CLIs), it keeps its old command and still fails to start. Its row shows "Differs from the system default (last changed in v0.160.3)"; open "View differences" and change the command to the new default above. aider and kimi rows you already have stay as they are.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.160.3`.

---

## v0.160.2 (2026-10-05)

**Patch release: the nightly backup uploads again, and agent sessions now receive their instructions as a typed message.** Since 0.160.0 a scheduled backup larger than the per-file upload limit was refused, so no backup file was stored. No new database migrations. **Before you upgrade the server, read "Upgrade Notes": a machine whose `ud` is older than 0.160.2 cannot start agent sessions against a 0.160.2 server.**

### Bug Fixes

- **Scheduled backups are stored again.** On 0.160.0 and 0.160.1 the server checked the backup file against the per-file upload limit and the per-user storage quota in Admin settings, so any backup larger than that limit (10 MB unless an admin changed it) failed with `File size ... exceeds limit` while the scheduled job still reported success. Backups now count only against the server-wide storage limit, as they did before 0.160.0. Normal uploads keep every limit they had.
- **An agent session that never gets going now says so.** A session that hits the usage limit, exits right after launch, or does not read its instructions within 90 seconds is marked "failed" and replies in the thread that started it with the reason. Before, it stayed "running" and was later swept to "lost" with no explanation. When the usage limit was the cause, the reply quotes the limit message, including the reset time. A session now counts as having received its instructions only after the desktop app or the `ud` CLI daemon confirms it typed and submitted them; if a permission dialog swallowed them, they are sent again after 60 seconds.
- **A message sent to an agent that is waiting on a permission prompt no longer answers that prompt.** Before, if the agent's terminal showed a permission dialog or a menu when a message arrived, the Enter that should have sent the message could approve the dialog instead, and the message was lost. The desktop app and the `ud` CLI daemon now check for an open dialog before typing, and never press Enter on a message they could not see arrive in the input box.

### Improvements

- **Agent sessions start with one short command and receive their instructions as a normal message.** The startup line is now `ud send-input session <id> --briefing`. The instructions are then typed into the session's terminal as a user message, instead of being pasted in or printed as command output. `ud describe session <id> -o prompt` still prints them for a person who wants to read them.
- **Attachments**: the attachments panel's labels and messages follow the app language. Some were always shown in Chinese before.

### Upgrade Notes (self-hosted)

- **No new database migrations.** Upgrading the server brings backups back; that fix is entirely on the server.
- **Every machine that runs agent sessions needs `ud` 0.160.2.** A 0.160.2 server starts each session with `ud send-input session <id> --briefing`. A `ud` older than 0.160.2 rejects that with `Error: unknown flag: --briefing`, so no session on that machine starts: each one is marked "failed" after 90 seconds. Upgrade `ud` on those machines by the route below that matches how it was installed. If that machine's `ud` came from the desktop app, the only way is to install the 0.160.2 desktop app.
- **The daemon on those machines needs 0.160.2 too: the desktop app 0.160.2, or a `ud` CLI daemon restarted on `ud` 0.160.2.** A 0.160.2 server waits for the daemon to confirm that it submitted a session's instructions, and an older daemon never sends that confirmation. Its sessions get their startup line a second time after 60 seconds and are marked "failed" after 90 seconds, even when they are working.
- **If you run the `ud` CLI daemon, restart it after upgrading `ud`**: the running daemon keeps the old code until it is restarted. Stop it with the new `ud`: an older `ud daemon stop` run against a 0.160.2 daemon reports success while the daemon keeps running. The daemon's local port 19514 now answers 403 to requests made through `[::1]` or a host name; use `127.0.0.1` or `localhost`.
- Upgrading the desktop app or restarting the `ud` CLI daemon ends the agent sessions running on that machine, so pick a moment when none are mid-task.
- After the next scheduled backup, check that a new backup file is listed under Admin -> Backup. A job marked "success" is not enough, because the upload runs after the job is marked complete.
- **Usage-limit detection needs the desktop app 0.160.2** on the machine that runs the agent sessions. With an older app, such a session is still marked "failed", but with the general reason.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.160.2`.

---

## v0.160.1 (2026-10-04)

**Patch release for the machines that run agent sessions: replies to a running agent reach its terminal in full again.** No server changes, no new database migrations. Details under "Upgrade Notes".

### Improvements

- **Calendar**: the peek has an icon that opens the task in a new tab, and "Open full task" in the edit drawer opens a tab and leaves the drawer open.

### Bug Fixes

- **A reply to a running agent session arrives as the message itself again.** Since 0.160.0 the agent received a one-line `ud describe session <id> -o input <n>` pointer and had to run it before it could read the message. The desktop app and the `ud` CLI daemon now paste the full message into the agent's terminal, as before 0.160.0. Sessions still start with the short line, and no stray `go` is typed after a message.

### Upgrade Notes (self-hosted)

- **No new database migrations, and nothing changed on the server.** A 0.160.1 server behaves like 0.160.0; upgrading it only keeps the versions aligned.
- **The fix is on the machines that run agent sessions**: upgrade the desktop app or the `ud` CLI daemon there. Restarting the desktop app or the daemon ends the agent sessions running on that machine, so pick a moment when none are mid-task.
- `ud describe session <id> -o input <n>` still works, for messages that were already delivered the 0.160.0 way.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.160.1`.

---

## v0.160.0 (2026-10-04)

**Self-hosted: upgrade the server first, then every machine that runs agent sessions (desktop app or `ud` CLI daemon, and the `ud` on its `PATH`) to 0.160.0 right after.** Until a machine is upgraded, Claude Code and Codex sessions on it fail to start. No new database migrations. Details under "Upgrade Notes".

### New Features

- **Copy a Markdown link to a task from its title row.** One click on the task detail page (wide and narrow layouts) and in the calendar peek.
- **Agents act with the permissions of the person they work for.** An agent working for an admin can now read and change system settings, the same as that admin; an agent working for anyone else is refused, as before. Every admin action an agent takes is logged with both the agent and the person it acted for.

### Improvements

- **Task details read as a ledger.** Properties sit in five groups with one label column; dates and times use one format (`YYYY-MM-DD HH:mm`, 24-hour); the sprint row shows the sprint's title; custom fields drop the `cf.` prefix. The board row shows the task's boards as chips you can click, add and remove.
- **Mobile task details** list the properties inline, give attachments their own section, and rename "Details" to "Relationship", in the same order as desktop.
- **Attachments** are listed as plain rows with their upload time; thumbnails carry a filename bar. Uploaded files show the upload time, not only the date, in preview, inspector and the mobile list.
- **Calendar peek**: clicking the title opens the edit drawer; moving or removing a slot are icon buttons in the action row.
- **Desktop app**: links that open a task in a new tab now open a new tab inside the app.
- **Agent sessions start one way, decided by the server.** Every agent session is started as `<agent cli> <short line>`; the server builds the whole command, including the board's tmux setting, and records exactly the command that runs. A `{{prompt}}` placeholder in an agent CLI command marks where the short line goes.
- **Messages to a running agent are no longer pasted into its terminal.** The agent receives one line and reads the full message from disk, so long and multi-line messages arrive intact. No session gets a stray `go` typed after a message any more, including the first message of a human session.
- **A session whose agent never reads its brief gets a hint.** The reply posted in the thread suggests changing the launch command to `<cli> <flag> {{prompt}}` for CLIs that do not take the prompt as a plain argument.
- The built-in Alfred agent's default principles are now written in English.

### Bug Fixes

- Switching to another task by editing the address bar on a task detail page no longer sometimes shows "Something went wrong".
- The blank band at the top of the task detail page is gone.
- `ud.projects` and `cf.release_train` no longer appear twice in a task's properties.
- The sprint row is no longer blank when the sprint is on no board.
- Schedule times on the task detail page used a 12-hour clock; they are 24-hour like everywhere else.
- Section header and Relations icons are sized and spaced consistently.
- The "Open in new window" label on the board header is translated in Chinese.
- Admin-only backup routes (start, status, download) now check the caller's admin permission on the server as well, so a token carrying an outdated admin claim can no longer start or download a full database backup.

### Upgrade Notes (self-hosted)

- **No new database migrations.**
- **Upgrade the server first, then the machines that run agent sessions, with as little time between as you can.** The server now puts the short line into the launch command itself. A daemon from 0.159.0 or older adds it a second time, and Claude Code and Codex sessions on that machine fail to start; upgrading the daemon fixes it. The other order is safer but not clean: a 0.160.0 daemon against an older server starts the agent without the short line, and the server re-sends it after 60 seconds.
- **The `ud` on each of those machines' `PATH` must be 0.160.0 as well.** Messages to a running agent now arrive as one line asking it to run `ud describe session <id> -o input <n>`, which older `ud` versions do not have.
- **Agent CLI extra arguments are limited** to letters, digits, spaces and `._=:@/,+-`, plus the `{{prompt}}` and `{{args}}` placeholders. Saving anything else is refused (`AGENT_CLI_ARGS_INVALID`). An existing setting that already contains other characters makes the session fail to start, with the reason posted in the thread; edit the arguments to fix it.
- **The board's tmux session setting is now applied by the server.** On a Windows machine a tmux setting makes the session fail to start, with the reason posted in the thread, instead of being skipped silently. Clear the setting for boards whose sessions run on Windows.
- **Agents now get the admin surface when the person they work for is an admin.** Sessions you dispatch as an admin can read and change system settings, create users and API keys. These accesses are logged with the agent and the person. An agent account itself can no longer be given the admin role, and an API key owned by an agent never counts as admin, whatever role it was created with.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.160.0`.

---

## v0.159.0 (2026-09-30)

**Self-hosted: before upgrading the server, make sure every machine that runs agent sessions has `ud` 0.158.0 or later.** From this release every agent session starts with a short line and reads its brief from disk; an older `ud` cannot read it. No new database migrations. Details under "Upgrade Notes".

### Improvements

- **Agent sessions always start the short way.** The agent is handed one short line and reads its full brief from disk, instead of having the whole brief pasted into its terminal. This used to be the opt-in instance setting `workspace.promptDelivery` = `short-string`; it is now the only behaviour, and the setting is gone.
- **Claude Code and Codex sessions no longer get a stray `go` after their first message.** The short line is passed on the command line and submitted as it is.
- **A session that never reads its brief is reported, not silent.** If the agent has not confirmed reading its brief within 60 seconds, the short line is sent again; after 120 seconds a reply is posted in the thread that started the session.

### Upgrade Notes (self-hosted)

- **No new database migrations.**
- **The `workspace.promptDelivery` setting is removed, and every agent session now uses the short line.** On every machine that runs agent sessions, upgrade the desktop app or CLI daemon, and the `ud` on its `PATH`, to 0.158.0 or later before you upgrade the server. An older `ud` ignores the flag the short line asks for, so the agent does not receive its instructions; the server notices the missing read receipt and, after 120 seconds, posts a reply in the thread that started the session. A value already stored for `workspace.promptDelivery` (either value) stays in the database and is ignored; the upgrade does not fail because of it.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.159.0`.

---

## v0.158.0 (2026-09-30)

**Self-hosted: back up the database before upgrading.** One migration runs on first boot and only adds a column. If your server is started with `--license-private-key` or `LICENSE_PRIVATE_KEY`, remove it first: the setting no longer exists, and an unknown command-line flag stops the server from starting. Details under "Upgrade Notes".

### New Features

- **Desktop: activate a Pro or Max license in the app.** Settings has a new License section: paste a license to activate, renew or remove it. If the stored license has expired or does not verify, the app opens on a renewal screen instead of starting the backend.
- **Desktop: optional public access address.** If you expose the desktop backend through your own tunnel or domain, enter that address under Settings. Attachment links and cross-origin requests then use it, so a remote browser gets working file links instead of `localhost` ones. Leave it empty and nothing changes. The app does not run the tunnel for you.
- **Desktop: visitors over a tunnel get the full web UI** served by the desktop backend itself.

### Improvements

- **Desktop: the backend always listens on the same port, 24816.** It used to take the first free port from 8888 up, so a tunnel or direct address could silently stop working after a restart. If the port is taken, the app shows what is holding it and does not start on a different one.
- **Desktop: when the backend fails to start, the window says why**: the tail of the backend log, the process holding the port, and where the port setting came from, instead of "Check Console.app".
- **Comment threads: "Annotate" is now "Keep"** (Chinese: 留存), with a bookmark icon. Starred threads are listed first in the conversation list, and the conversation status badges are translated.
- **Task status colours match the mobile app**: in progress is blue, pending is amber.
- **Session activity colours are consistent** across the session tables.

### Bug Fixes

- **Images pasted into a comment no longer appear in the card's attachment list.** Group members can still open them.
- **A link to an uploaded file written in a comment without the leading `!` shows as a file**, not as raw markdown.
- **`ud get task --deleted` works again**, and `ud describe task --deleted`, restore and permanent delete accept a short ID.
- **Plain shell sessions started by the CLI daemon take input as typed.** Commands like `pwd` were arriving mangled, and a live CLI-daemon session could be reported as exited right after it started.

### Upgrade Notes (self-hosted)

- **Back up your database before upgrading.** First boot runs one migration, `00094_add_prompt_read_at_to_workspace_sessions`, which adds a nullable `prompt_read_at` column to `workspace_sessions`. Nothing is removed.
- **Server-side license signing is removed.** `POST /license/generate`, `GET /license/decode`, the web pages `/license` and `/license-pro`, the `--license-private-key` flag, the `LICENSE_PRIVATE_KEY` environment variable and the hidden `license.private_key` setting are gone. **Remove `--license-private-key` from your start command before upgrading**: the server refuses unknown flags and will not start. A leftover `LICENSE_PRIVATE_KEY` environment variable is ignored. License verification (`LICENSE_TOKEN`, `/license/info`) is unchanged.
- **Self-hosted Personal instances no longer auto-login in the browser.** The Personal-tier password is no longer returned by the public `/auth/tier-info` endpoint — it was readable by anyone who could reach the instance, including over a tunnel. Browser sign-in is now manual: use `personal@undercontrol.local` with the password from the server's startup log or its `PERSONAL_TIER_PASSWORD` setting. The desktop app still signs in with one click.
- **The desktop app now generates a unique Personal-tier password per install** instead of the fixed `personal123`. Connecting to the desktop backend from the CLI or another device using `personal123` no longer works; view or reset this machine's password under Settings → Password.
- **Desktop: the backend port is now 24816.** Anything that pointed at the old port (a tunnel, a CLI context, a bookmark) needs updating. To use another port, set `UD_BACKEND_PORT` or put the number in a `.port-override` file in the app's data directory.
- **New instance setting `workspace.promptDelivery`**, default `paste-full`, which is the existing behaviour. `short-string` hands agent sessions a short line and has them read the full brief from disk. Turn it on only after every machine that runs a daemon has the 0.158.0 CLI and desktop app: an older `ud` ignores the flag the short line asks for, and the agent never receives its instructions.

The CLI is yours to upgrade: publishing a release does not change the `ud` on anybody's machine. There are three routes; **use exactly one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route: install the new desktop app.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.158.0`.

---

## v0.157.0 (2026-09-27)

**Self-hosting? Upgrade the server before the apps and the CLI.** This release's web app, desktop app and CLI call API paths that older servers do not answer, so a 0.157.0 client against an older server fails; older clients keep working against the new server. Back up your database first: two migrations run on first boot, and both only add. Details under Upgrade Notes below.

### New Features

- **`ud sprint start <id> --board <board>` starts a sprint from the CLI in one action.** It flips the sprint to in progress and points the board at it in a single write, so a failure leaves neither half done. `--kickoff` / `--deadline` set the window in the same call, and `ud sprint list --board <board>` reads it back.
- **Closing a sprint also moves the board on.** Every board that pointed at the closed sprint is repointed at the rollover sprint (or cleared, when the rest goes to the backlog). `ud sprint close` prints which boards it moved, and names any board it skipped because you cannot write to it.
- **`ud move task <id> --board <board> --from <column> --to <column>` moves a card between columns in one step**, running the board's exit and enter actions together on the server. `--dry-run` shows what would change. If the board changed under you since you last read it, the move is refused instead of landing on stale data.
- **Reading a board from the CLI shows what the board shows.** `ud get task --board <board> --column <column>`, `--sprint`, `ud describe board` (with a count per column) and `ud sprint list` read the same columns the app reads, including the active sprint's scope, and end with a footer saying whether the listing is complete.
- **`ud apply` with `board:` and `column:` creates the card the way the column would**: status, tags and the active sprint are set by the server from the column's rules.

### Improvements

- **Dragging a card to another column is smooth.** The card lands in the target column immediately instead of bouncing back to where it came from and jumping over a moment later. A cross-column drop is one request now.
- **Starting a sprint updates the board you are looking at straight away.** The columns used to keep showing cards from outside the sprint until the page was reloaded.
- **Creating a card inside a column lets the server apply that column's rules**, and a sprint's start and end dates are saved in one write.
- **A comment reply that fails to send stays on screen marked "Not sent", with Retry and Discard.** It used to disappear, leaving only a toast that scrolls away.
- **Desktop: Cmd+R / Ctrl+R reloads the focused window**, as in a browser, and View > Reload does the same.
- **The board's column list and the built-in All Tasks columns come from the server**, so every client shows the same columns.
- **`ud query board` without a query is one request for the whole board**, instead of one per column.
- **`ud get task --status in_progress` (a status that does not exist) is an error that lists the valid values.** It used to print "No tasks found", which looks exactly like an empty result.

### Bug Fixes

- **Desktop: launching the app a second time no longer starts a second copy against the same data.** The second launch used to delete the running app's single-instance lock and start anyway, so two copies shared one profile and one daemon.
- **Agent sessions started by the desktop daemon no longer stall on arrival** about one time in four. The daemon now types a short word after pasting the prompt, so the session always has something to act on.
- **Self-hosted on SQLite: a project's task list no longer fails with "malformed JSON"**, and returns the tasks it should.

### Upgrade Notes (self-hosted)

- **Back up your database before upgrading.** Two migrations run on first boot. Both only add: `00092_add_status_to_budgets` adds a `status` column to `budgets` (every existing budget becomes `active`), and `00093_add_content_hash_to_resources` adds a nullable `content_hash` column and an index to `resources`. Nothing is dropped.
- **First boot also rewrites some boards, once.** Board columns saved without an id get one, and their column-query actions are regenerated, so moving a card can address the column by id. This runs at startup, not as a migration; it is idempotent and later starts change nothing. The backup above covers it.
- **Upgrade the server before the apps and the CLI.** The API now also answers under `/api/v1/tasks` and `/api/v1/boards`, and this release's web app, desktop app and CLI call those paths. The old paths (`/api/v1/todolist`, `/api/v1/kanban/boards`) keep working, and no endpoint was removed, so older clients are fine against the new server. The other direction is not: a 0.157.0 desktop app or CLI pointed at an older server fails.
- **Closing a sprint now changes boards too.** Any board whose active sprint was the one being closed is repointed by the close itself. Scripts that did that repointing by hand can drop the step.
- No new configuration settings, and no settings removed.

CLI upgrades are yours to run: publishing a release does not change the `ud` on anybody's machine. There are three routes — **take only one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route — install the new desktop app instead.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.157.0`.

---

## v0.156.0 (2026-09-21)

### New Features

- **`ud find` — one command that answers "which command do I use to find X".** It maps what you are looking for (a task, a note, a comment, a skill, an agent, a board) onto the command that finds it, and for each one it also names what that command does **not** return — so an empty result is no longer ambiguous between "there is none" and "you asked the wrong command".
- **A scheduled calendar block can be deleted, or moved to a different task, from the block itself.** Click a block on the calendar: the peek now carries a delete button and a re-bind control, so re-planning no longer means deleting the block and building a new one.
- **Deleting a folder now deletes what is inside it.** It used to dissolve the folder and move its contents up one level. Now the server deletes the whole subtree, and before it does, a confirmation names how many items will go and warns that anything without a recycle bin — resources, diagrams — is deleted permanently. Cancel changes nothing. Tasks go to the recycle bin and can be restored.
- **Desktop: every tab keeps its own page history, with back and forward buttons.** Navigating inside a tab no longer costs you the way back.
- **Desktop navigation is one level flatter.** The Runtime group is gone; CLI, Workspace Prompts and Daemons are top-level tabs.
- **The agent detail page was rebuilt around a single Edit switch.** Sections read as plain text until you press Edit, which flips the whole page into edit mode at once, instead of each field carrying its own editor.

### Improvements

- **Agent principles are an ordinary agent field now.** They are edited with everything else on the agent page, `ud apply` writes them (on create as well as on update), `ud describe agent -o apply` round-trips them, and every change is recorded as an `agent.updated` audit event that is kept forever.
- **`ud apply` writes every document in a multi-document file, not only the first.** A file holding several documents used to write the first one and pour the rest into its body.
- **`ud apply` can clear tags.** An empty tag list now reaches the server, and the echo reports the cleared state.
- **`ud describe task` ends by saying how many comment threads the task has**, so "this task has no comments" and "I did not show you its comments" stop looking the same.
- **Writing metadata no longer echoes back a result nobody verified.** A key that does not exist is an error at the call site instead of a success line, and a delete really deletes. `--set cf.points=...` is refused by name and points you at `ud.points`.
- **Table output truncates by display width.** A column cut through the middle of a wide character used to make a grep over the whole output find nothing — which reads exactly like a miss.
- **`--column todo` matches a column named "To Do".** The example in the command's own help no longer fails when you copy it.
- **`ud cook` recipes and the `--help` examples were checked by running them**, each on a board the recipe itself names.
- **Expired rows in the account switcher say so, and prefill the login form.** Switching to a session whose token has expired used to look like an ordinary switch.
- **Calendar quick-create waits until you stop typing (3 seconds) before asking the backend**, and searches the whole local cache in the meantime.
- **Calendar block colors follow live task status.** Change a status and the block repaints immediately, over a new set of attention colors.
- **A screenshot pasted into a comment box is re-encoded before upload**, so pasting one costs a fraction of what it did.
- **Budget: adding a plan resolves overlaps with the plans already there, and period totals accrue per period.**
- **Desktop task detail: click the description heading to collapse the whole section.**
- **The contact page points at a Telegram group** instead of Discord.
- **The product reads as `udctl`** in the browser title, the login and onboarding screens, and About.

### Bug Fixes

- **Mermaid arrowheads no longer disappear when a page holds more than one diagram.** Marker ids are scoped per diagram, so an arrowhead can no longer resolve against a hidden one.
- **A folder delete that fails no longer reports success.** The tree is put back from the pre-delete snapshot and the failure is shown; deleting explorer items reports which ids failed instead of throwing.
- **Creating an agent keeps the principles you gave it.** They were dropped silently on create.
- **The agent pages no longer serve stale data**, and a save that would overwrite somebody else's concurrent edit is stopped before it lands.
- **Frontmatter unquoting strips the quotes**, rather than trimming characters out of the content.
- **Self-hosted: `/health` really reads the database now**, and the SQLite connection pool gained two guards.

### Upgrade Notes (self-hosted)

- **Back up your database before upgrading.** Two migrations run on first boot and both of them drop something. `00090_drop_agent_cli_user_set` clears machine-guessed CLI picks and then removes the `agent_cli_user_set` column from `agent_configs`. `00091_drop_agent_principles_revisions` drops the `agent_principles_revisions` table with every row in it; the principles values themselves live on the agent and are not affected, but the change journal is gone. Rolling either one back restores the shape, not the data.
- **Two API endpoints were retired.** `PUT /api/v1/agents/:id/principles` and `GET /api/v1/agents/:id/principles-history` no longer exist; principles are written through `PUT /api/v1/agents/:id`, and the CLI's `--principles-history` flag went with them. Anything scripted against those two paths needs changing.
- **Deleting a folder changed meaning.** It used to move the folder's contents up one level; it now deletes them. Resources and diagrams have no recycle bin, so for those it is permanent.
- No new configuration settings, and no settings removed.

CLI upgrades are yours to run: publishing a release does not change the `ud` on anybody's machine. There are three routes — **take only one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route — install the new desktop app instead.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.156.0`.

---

## v0.155.0 (2026-09-15)

### New Features

- **Agents can carry principles — a short set of red lines re-injected into every prompt they receive.** Each agent now has a `principles` field, capped at 200 characters. Whatever you write there is appended to the end of every prompt that agent is sent, so it is re-read on every delivery rather than once at the top of a long session. Keep it to the one or two lines that matter most; the editor warns you as it gets long, because shorter principles are re-read more reliably.
- **Only the agent's owner can change them, and every change needs a reason.** The principles editor lives on the agent's detail page in the web app. Saving a change requires a one-line change note, and the full history — who changed it, when, and why — is readable from the same dialog under **Change history**.
- **The same field from the CLI.** `ud describe agent <name>` shows an agent's principles, `ud describe agent <name> -o prompt` renders them inside the prompt the agent actually receives, and `ud describe agent <name> --principles-history` prints the change journal.
- **A delivery says what happened to the principles.** Every prompt delivery records whether the principles were injected, were empty, or could not be fetched. A failure to read them does **not** block the prompt — the agent still gets its message, and the failure is recorded rather than turned into an outage.

### Improvements

- **`ud explain agent` marks read-only fields as read-only.** Fields the server owns and refuses to accept from a write — `principles` among them — now render as read-only in `ud explain`, so a field you cannot set no longer looks like one you forgot to set.
- **A self-hosted instance whose object storage falls back now says so, loudly.** When the configured storage class cannot be resolved, the server falls back to the storage built from its startup `--s3-*` flags. Two of the three places this happens logged a warning that named the failure but not the consequence, and the third logged nothing at all. All three now log `BLOB_FALLBACK_USED` at error level with the reason and a running count. This matters during a storage migration: serving from the old bucket looks exactly like serving from the new one, until the old bucket is deleted.

### Upgrade Notes (self-hosted)

- **Back up your database before upgrading.** Two migrations run on first boot: `00088_add_principles_to_agent_configs` and `00089_create_agent_principles_revisions`.
- **The built-in `alfred` agent ships with seed principles, and a seed only reaches a newly created agent.** An instance that already created its built-in agents will find `alfred`'s principles empty after this upgrade — that is expected, not a failed migration. Set them from the agent's detail page if you want them. No other built-in agent carries seed principles.
- No new configuration settings, and no settings removed.

CLI upgrades are yours to run: publishing a release does not change the `ud` on anybody's machine. There are three routes — **take only one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route — install the new desktop app instead.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.155.0`.

---

## v0.154.0 (2026-09-15)

### New Features

- **A daily free AI quota, so one user cannot drain the instance's shared AI providers.** Every user now gets a number of free AI calls per UTC day on the AI providers the instance shares — **10 by default**. Calls made on a user's own API key are never counted. An audio capture costs 2 (it is two AI calls under the hood). When the limit is reached, chat requests fail with a quota message instead of a generic error, and the AI quick-create dialog shows how many calls are left today.
- **A quick capture refused for quota now tells you, instead of vanishing.** Quick capture answers "queued" before the chargeable AI call happens, so a quota refusal used to leave you with a success receipt and silence: no task in Explorer, no bell, no toast. Each refused capture now raises a For You bell notification that echoes the text you captured, so the note itself is not lost. The item also shows as **Failed** under Queue Tasks.
- **Self-hosted admins are warned before the license expires.** An expired license makes the server **refuse to start** — it does not downgrade — so a daily sweep now warns this instance's own admins at 60, 30, 7 and 1 days left, in the For You panel. The warning says how long is left, that the server will refuse to start, and where to get a new license. A band crossed on a day the instance was off still fires on the next run, and renewing the license resets the warnings.
- **See what AI is being spent.** `GET /ai/usage` reports your own used / limit / reset time; `GET /ai/admin/usage` aggregates usage per user, per UTC day, per capability and per provider.

### Improvements

- **`ud --help` is 21 lines instead of 94.** The full grouped command tree moved to a new `ud commands`, which root help points at. Four commands that had been falling silently into cobra's "Additional Commands" bucket — `sprint`, `subscribe`, `unsubscribe`, `migrate-layout` — now sit in real groups, so reaching `ud sprint close` from `ud --help` takes three calls.
- **Quick capture routes carry a 20/minute per-IP throttle**, an anti-spam floor underneath the daily quota.

### Bug Fixes

- **An image pasted into a dataflow diagram now renders before you save.** Images in a saved diagram resolve through a diagram-scoped endpoint that refuses anything the saved content does not yet reference — and a freshly pasted image is not referenced until you save, so it showed "Image not accessible".

### Upgrade Notes (self-hosted)

- **Back up your database before upgrading.** Two migrations run on first boot: `00086_create_ai_usage` and `00087_add_license_expiry_notices`.
- **New setting `AI_DAILY_FREE_QUOTA` (flag: `--ai-daily-free-quota`), default `10`** — free AI calls per user per UTC day on the instance's shared AI providers. **`0` means zero quota: every shared-provider AI call is refused. `-1` means unlimited.** Those two read backwards from most settings, so set it deliberately. Leaving it unset gives every user 10 calls a day, where earlier versions placed no limit at all.

CLI upgrades are yours to run: publishing a release does not change the `ud` on anybody's machine. There are three routes — **take only one**.

```bash
npm i -g @oatnil/ud # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If your `ud` came from the desktop app, neither line above is your route — install the new desktop app instead.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one the app ships.

Then confirm it took: `ud --version` must print `udctl version 0.154.0`.

---

## v0.153.0 (2026-09-14)

### New Features

- **Skill packages: install a skill with everything it needs, and publish it back.** `ud describe skill <name> --dir` installs the whole package into `~/.claude/skills/<name>/` — the skill's body plus every script, template and reference file attached to it. `ud apply -f ~/.claude/skills/<name>` publishes the directory back; the directory is the identity, so there is no name to pass. `--dry-run` lists what would change first, including the files at the skill's path a publish leaves alone.
- **Videos posted into a conversation play where they are.** A video attached to a session or a comment now renders a player inline. It used to fall through to a download link, which for a video is not a viewer at all: object storage returns `content-disposition: attachment` for every file, so clicking it saved the video instead of playing it.

### Improvements

- **`ud sprint close` no longer sweeps unfinished cards away without being asked.** A bare close used to move every unfinished member to the backlog with no prompt. Now, if the sprint still has unfinished members and you did not name a rollover target, the close is refused and every blocker is listed by id, title and status. Pass `--rollover <sprint>` or `--rollover backlog` to say where they go. A sprint whose members are all done still closes with no rollover. The gate lives in the server, so the desktop app is covered too.
- **The in-app Quick Start was rewritten against the current product**, with every command on the page actually run.

### Bug Fixes

- **A date filter carrying a timezone offset returned the wrong rows.** `>= '2026-08-31T00:00:00+08:00'` was compared as though it said 00:00 UTC, so rows inside the gap went missing with no error. Measured on production: 585 rows came back where the same instant spelled `Z` returned 594. Offsets are now respected everywhere a datetime reaches SQL.
- **Uploading an iPhone screenshot no longer fails.** iOS writes an invisible narrow no-break space into the filename, and the storage gateway refused the resulting key with a 400, which surfaced as a 500 on upload. Keys are now normalised where they are minted. Files already stored are untouched, and the filename you see is still your own.
- **`ud apply` with unterminated frontmatter now fails instead of creating a junk card.** A missing closing `---` was read as "no frontmatter at all", so the whole block fell into the body, an intended update became a create, and the new card was titled `---` — reported with the same `Task created:` line as a success.
- **`ud apply -f <directory> <name>` refuses instead of silently dropping the name.**

### Upgrade Notes (self-hosted)

- **No schema changes in this release** — nothing runs against your database.
- **No new environment variables.**

Upgrading the CLI is something you do yourself: publishing a release does not change the `ud` on anyone's machine. There are three routes and you should use exactly one.

```bash
npm i -g @oatnil/ud            # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If you got `ud` from the desktop app, neither of those is your route — install the new desktop app instead.** Its "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run is the one shipped inside the app.

Then check it took: `ud --version` must print `udctl version 0.153.0`.

---

## v0.152.0 (2026-09-12)

### Desktop app

- **macOS no longer shows "Support Ending for Intel-based Apps" when you open UnDercontrol.** Each package now contains only the binaries for its own architecture instead of every platform's. Measured against v0.151.0's published packages: the macOS arm64 disk image went from **229,652,351 to 148,858,229 bytes (−77.05 MiB, −35.18%)**, macOS x64 from **237,379,681 to 159,484,547 (−74.29 MiB, −32.81%)**, and the Windows installer from **184,956,101 to 128,508,034 (−53.83 MiB, −30.52%)**. Nothing you use is missing from them: the packages were carrying other platforms' binaries, not extra features.

### Improvements

- **The calendar can colour events by layer or by status.** A new colour-mode control switches between the two; by layer stays the default. In status mode a completed task keeps its own colour rather than falling back to the grey that `todo` uses, so "done" and "not started" are no longer the same colour.
- **The product now says what an empty `status` means.** An empty status marks a document rather than a task — that has always been true, and nothing in the product ever said it. It is now written in `ud explain`, `ud apply --help`, the operator reference in `ud query help`, the CLI's own help text, the natural-language query prompt, the in-app documentation in both languages, and the AI chat tool schema.
- **The built-in `ud-guide` skill reads the product instead of remembering it.** Every agent reads this skill when a session starts. It carried 11 worked command examples; replayed against the current product, **all 11 were wrong** — they described shapes the product no longer has. They are gone, and what replaces them is how to ask the product for the current shape. The skill went from 640 lines to 300, and adds no new mechanism of its own.

### Bug Fixes

- **`ud describe comment` with an 8-character short ID returns the thread's replies.** The short ID resolved to the right comment and the reply lookup then used the short form again, so the thread came back with its root and nothing else. Every `on_mention` wake-up sends a short ID, so every agent wake-up had been hitting this.
- **`ud apply` given a YAML manifest no longer creates a blank card.** A document with `apiVersion:` / `kind:` that reached the markdown path used to be read as a task with no title, which silently created an empty card and reported success — so a typo in a file extension produced junk that looked like a successful apply. It now refuses with an error naming the problem.
- **Waking an agent no longer tells it to overwrite the card's body.** The wake-up prompt's "update the task" template carried a `<brief description>` line alongside the title, so an agent that followed the instruction it was given rewrote the description of the very card it had just been dispatched on. The template now sets the title only and leaves the body exactly as it was.

### Upgrade Notes (self-hosted)

- **No schema changes in this release** — nothing runs against your database.
- **No new environment variables.**

⚠️ **Upgrading the CLI is something you do yourself — publishing a release does not change the `ud` on anyone's machine.** There are three routes and you should use exactly one:

```bash
npm i -g @oatnil/ud            # installed via npm
brew update && brew upgrade ud # installed via Homebrew
```

**If you got `ud` from the desktop app, neither of those is your route — install the new desktop app instead.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run *is* the one shipped inside the app, and replacing the app upgrades it.

🔴 **This release matters more than usual for whichever `ud` is first on your `PATH`.** The `ud-guide` rewrite above is read by your agents out of the CLI binary they run, so an agent keeps reading the old, wrong examples until that specific binary is replaced. A Homebrew-installed `/opt/homebrew/bin/ud` is a real file, not a link into the app — it changes only when you run `brew upgrade`, and upgrading the desktop app does not touch it. If `/opt/homebrew/bin` comes before `/usr/local/bin` on your `PATH`, upgrading only the app leaves your agents on the old guide **with nothing to tell you**: the version number updates elsewhere, the daemon is online, commands answer normally, and the content is stale.

Then check it took: `ud --version` must print `udctl version 0.152.0`.

---

## v0.151.0 (2026-09-12)

### The product is now called udctl

- **UnDercontrol is now udctl** (lower case everywhere, including at the start of a sentence — like `kubectl`). This release carries the rename across the CLI: `ud --version` now prints `udctl version 0.151.0`, and the help text, README and npm description use the new name. The desktop app and the docs site are moving with it.
- **The command has not changed.** `ud` is still `ud`, the npm package is still `@oatnil/ud`, the config directory and context format are untouched, and nothing you have scripted needs editing. The Homebrew formula additionally installs `udctl` as a second name for the same binary, so either one works.

### Security

- **A failed Telegram send no longer puts the bot token into the log.** When the transport call failed, the error it built embedded the full bot token, so the token reached the server log — and therefore `docker logs` — in plain text, enough for anyone who can read the logs to take the bot over. The token is redacted before the error is constructed. **If your instance has been running a Telegram bot, treat any token that has appeared in your existing logs as exposed and re-issue it through BotFather.**

### Improvements

- **`ud get comments --task <id>` hides resolved threads by default.** Filtering selects whole threads, so a matching root always arrives with all of its replies. Add `--all` (or `--status all`) to include closed threads, or pick one with `--status open|resolved|annotated|unresolved`. The listing does not say how many it left out, so a task whose threads are all closed looks the same as one with no comments.
- `ud get comments` (without `--task`) now pages: `--all`, `--limit` and `--page` take effect, and the default page size is 20 instead of 50.
- **`ud whoami`'s `User:` line reports the credential actually in use**, instead of whatever the config file happened to say. A delegated token also prints an `acting for` line, so acting on someone else's behalf is visible rather than implied.
- **The calendar downloads far less to draw the same grid.** Its window query now asks for a lite row projection that leaves out task bodies, notes and share links: on one real account and window a page went from 1,619,762 B to 41,959 B — 38.6× smaller. Rows fetched this way no longer overwrite a task body already in the cache.
- **Instant events on the calendar render on two lines**, so the time no longer squeezes the title out.

### Bug Fixes

- **Opening a task's edit drawer and saving without changing anything could erase the task body.** The explorer tree seeded the cache with an empty description for tasks whose body it had not fetched — indistinguishable from a body that really is empty — and the editor loaded that empty value, so the save wrote it back. Observed on a task losing 1,848 characters. Both the write path and the rows already in browsers are fixed; see Upgrade Notes below.
- **Pagination no longer reports a page count it did not honour.** Asking for more than the maximum silently fell back to 50 items while still reporting `totalPages: 1`.
- **Short-ID resolution is no longer confined to the most recent page of comments.**
- **Search trims whitespace from the query.** A title that plainly contained the text could not be found if the query carried a stray space. Fixed in the web app, the backend and the Explorer.
- **A single-character bold no longer swallows the rest of the line.** `**a**` followed by more `**` on the same line used to bold everything up to the last one. Fixed in the web app and the desktop app.
- **The calendar's "scheduled" wording matches what it draws.** Scheduled means a task has a scheduled slot; one carrying only a deadline is not scheduled. The marker that claimed otherwise was removed rather than re-pointed: the list it lived on has no slot data to answer the question.

### Upgrade Notes (self-hosted)

- **No schema changes in this release** — nothing runs against your database.
- **The browser task cache is cleared once, on first load after upgrading.** The body-erasure fix above cannot repair rows already stored in a browser, so the persisted cache version was raised; that discards the stored task rows and keeps your preferences. The only visible effect is that the first screen after the upgrade is not instant.
- **Telegram bot tokens** — see the Security note above. Re-issue any token that has been in your logs.

⚠️ **Upgrading the CLI is something you do yourself — publishing a release does not change the `ud` on anyone's machine.** Whichever way you installed it:

```bash
npm i -g @oatnil/ud            # installed via npm
brew update && brew upgrade ud # installed via Homebrew (also gets you the new `udctl` name)
```

**If you got `ud` from the desktop app, neither of those is your route — install the new desktop app instead.** The app's "Install ud CLI" makes `/usr/local/bin/ud` a symlink into the app bundle, so the `ud` you run *is* the one shipped inside the app, and replacing the app upgrades it. Running `npm i -g` on top of that installs a second, separate `ud`, and which one you get then depends on your `PATH`.

**Use one of the three routes, not two.** Then check it took: `ud --version` must print `udctl version 0.151.0`. An `ud` that is months old keeps working and keeps reproducing bugs this release fixed, with nothing to tell you it is behind.

---

## v0.150.0 (2026-09-11)

### New Features

- **A task can now occupy several time blocks on the calendar.** The calendar's *by schedule* view draws **scheduled slots** instead of a task's kickoff and deadline dates. Drag on empty space to create a slot, drag a block to move it, drag its edge to resize it — each of those writes a slot, so one task can appear as several blocks. The Agenda view shows slots too, and the all-day row now renders only when something is actually in it.
- **A Schedule section on the task detail page**, below the deadline: every slot the task has, with past slots collapsed into one line carrying their count and total duration. The same section appears in the kanban card preview.
- **Calendar layers now carry slots.** Each enabled layer fetches its own slots and tags them, so a block shows which layer it came from, and layer colours come from a fixed slot per layer rather than the layer's position in the list.

### Bug Fixes

- The ＋ buttons in the calendar's *by schedule* view (header, sidebar and mobile) created a task that then did not appear on the calendar — they wrote the wrong date column. A card created with ＋ now shows up where you created it.

### Removed

- The **Sprints** layer has been removed from the calendar.

### Upgrade Notes (self-hosted)

- Back up your database before upgrading. This release adds migration `00085_create_task_slots`: one new `task_slots` table plus two indexes, applied automatically at startup on both SQLite and PostgreSQL. No existing table is altered.
- **Existing kickoff and deadline dates are not converted into slots.** On an upgraded instance the *by schedule* view starts empty and fills as slots are created — that is deliberate, not a failed migration.
- No new environment variables are required.

---

## v0.149.0 (2026-09-08)

### New Features

- **`SystemConfigList` — read and apply an instance's whole configuration as one document.** `ud get systemconfiglist` exports every setting the instance has; `ud apply` writes a document back. This is its first public release, so there is nothing existing to migrate — the names below are simply what the resource ships as.
  - Fields: `forServer` (top level, **required** — it names the machine the document is for), and per entry `setBy` (`default` | `env` | `admin`), `settableFrom` (`boot-only` | `env-or-admin` | `admin-only`), `readOnly`, `envVar`, `valueType`, `valueMasked`.
  - Four refusals, each meaning something different for a script: `CONFIG_ENVELOPE_INVALID` (400 — not a SystemConfigList, or `forServer` missing), `CONFIG_SERVER_MISMATCH` (400 — the document names another machine; you are pointed at the wrong instance), `CONFIG_UNKNOWN_FIELD` (400 — a key or field nobody declares, refused by name rather than silently dropped), and `CONFIG_READONLY_FIELD` (**409**, not 400 — a read-only field differs from this machine, so the whole document is refused and nothing is written; the same bytes are a 200 on the box they came from).
- **Search titles only.** `searchIn=title` on the task list restricts matching to titles instead of all content.
- **Capture plain text.** `POST /quick-capture/text` puts a text note into the quick-capture queue with the same three landings as the other capture types.
- **Dataflow diagrams:** group nodes can be collapsed and connected, and the read-only viewer now draws its edges.

### Improvements

- The account menu's current-account row always names its server, so it is obvious which instance you are on.
- `brew install ud` works again — the Homebrew formula had been left far behind and every download URL in it was a 404.
- Onboarding records what you said about Alfred and only seeds his routines if you asked for them; instances that were seeded without asking have those retracted, and anyone who had linked a messenger keeps theirs.

### Bug Fixes

- Sign-up no longer reveals whether an email address is already registered.
- Share links now follow the account's own server instead of a loopback default, so a copied link works for the person you send it to.
- Search no longer breaks on `%` and `_` in the search text.
- The `ud` CLI's `--context` is honoured by the background daemon instead of being replaced by whatever the environment names.
- npm, `.deb` and the CLI's own metadata no longer link to a repository nobody can open.

### Removed

- The standalone income and expense pages are gone; Transactions is the one list.
- The calendar's "Remove from calendar" link and its ⌫/⌦ shortcut are gone.

### Upgrade Notes (self-hosted)

- Back up your database before upgrading. This release adds migration `00084`, which retracts the Alfred hygiene routines from instances that were seeded without being asked; anyone who had linked a messenger keeps theirs.
- No new environment variables are required.

## v0.148.1 (2026-09-06)

### Correction to the v0.148.0 notes

- **v0.148.0 said "signing out and back in could leave the app fully rendered but empty" was fixed. That fix was real but for a different defect.** The case people actually hit — the profile page and every panel empty after signing in, on a server address that starts with `http://` — was caused by the server redirecting to `https://`, and it is fixed only in this release (see the first bug fix below).

### Bug Fixes

- **Empty app after signing in when the server address uses `http://` and the server answers with a redirect to `https://`.** A change of scheme is a change of origin, and on a cross-origin redirect the browser drops the `Authorization` header — so sign-in succeeded (token in the body) while every other request reached the server anonymous, and the app rendered from its caches with every panel blank. The client now re-issues such a request once at the final address and rewrites its saved server address to the `https://` origin so it does not happen again. Desktop app: this is a frontend fix, so the installed app gets it with the next desktop release — until then, set Settings → Backend URL to the `https://` address.
- **"Failed to create board" for a shared board that was in fact created.** Creating a shared board makes you a member of its group, which invalidates your existing sign-in as a security measure; the refreshed sign-in minted in the same second was refused too. Tokens are now minted past that cut-over.
- **A fresh board's two default columns showed "No tasks".** Their query is only an `ORDER BY`, and the board's own tag filter was appended after it, which the server rejected as an invalid query. The filter now lands before the `ORDER BY`.
- **A group that backs a board can no longer be deleted from the Groups page** (the delete button is hidden, and the server refuses with `GROUP_BACKS_BOARD`). Deleting the board removes its group; deleting the group alone used to leave an orphan board nobody could list. Reading a group you are not a member of now answers 404, the same as the board endpoints, instead of 403.
- **Kanban: you are told before being bounced.** Losing access to a board says "This board is no longer available" before falling back to All Tasks, and a member who signs back in lands on their board rather than being told it is gone. When a sign-in expires, the login page says so inline and returns you to the page you were on after signing in. Leaving a group refreshes your sign-in like joining one does.
- **Group invite page: an invalid link is described as expired or revoked**, not "already used" — invite links are multi-use. The members table no longer overlaps or overflows on a long e-mail-shaped username at 1280px.

### Improvements

- **Explorer: "Open in new tab" on a task row's context menu** — an in-app tab on the desktop, a browser tab on the web.
- **The dataflow preview page lays out like the resource detail page**: same header position, same stage padding and ground.

### Removed

- **The status-changes feed on task detail** (desktop and web).
- **The kanban list view, the activity heatmap and the dashboard page.** `/kanban/<board>/list`, `/tasks` and `/dashboard` redirect to the board.

### Upgrade Notes (self-hosted)

- **No new database migrations.** `goose_db_version` stays at 83.
- **No new environment variables.**
- **Both images change.** The backend carries the sign-in and group fixes; the frontend carries the rest. Pull both.
- **Building the all-in-one image from source still needs `ud-dataflow-diagram` checked out beside the monorepo**, at the commit named in `ud-vite-app/ud-dataflow-diagram.lock` (unchanged, `2537eba`).

---

## v0.148.0 (2026-09-06)

### New Features

- **Saved accounts now work across servers.** A saved account remembers which backend it belongs to, so the same person on `api.oatnil.com` and on a self-hosted instance is two entries instead of one silently overwriting the other. Switching to an entry moves the app to that server and signs you in there. The login page, the sidebar switcher and Settings → Saved Accounts show the server under an entry only when it could be misread — when the entries span more than one server, or one of them is not the server the app is on right now. Web app and desktop app alike.

### Improvements

- **A switch is checked with the server before the app reloads.** If the server rejects the saved sign-in, the entry is removed and you are told the session expired; if the server cannot be reached, the entry is kept and the server's own error is shown. Either way you land on the login page already pointed at that server, so signing in again goes to the right place.
- **Desktop: the built-in backend is no longer listed as a saved account.** It is a server choice (Settings → Backend URL), not an account to switch to — its port is chosen at launch, and a stale entry could have pointed the app at a port nothing listens on. The mobile app already follows this rule.

### Bug Fixes

- **Desktop: Sign out is always on the settings page.** It was hidden on the desktop on the reasoning that the personal account signs itself in — but in a half-dead session (the app renders with every panel empty) it was the last control that could clear the state, and hiding it left no way out short of clearing app data.
- **Desktop: signing out and back in could leave the app fully rendered but empty**, every request going out without a sign-in. Several desktop windows share one sign-in but each kept its own copy; every request now reads the shared one, so a login in any window heals all of them and a sign-out disarms all of them.
- **A server answering an unexpected shape no longer takes the whole app to "Something went wrong".** Lists — daemons, agents, sessions, linked providers, API keys — treat a non-list answer as an empty list, and a bad value already cached in the browser is repaired on the next load instead of crashing on every load until "Clear Cache & Login".
- **Desktop: a sign-in refresh finishing in one window after an account switch in another no longer undoes the switch.**

### Upgrade Notes (self-hosted)

- **No new database migrations.** `goose_db_version` stays at 83.
- **No new environment variables.**
- **Nothing in this release changes the backend.** Every change is in the web frontend and the desktop app; the backend image is republished under the new tag unchanged. Pulling the published image needs nothing.
- **Desktop: saved accounts from earlier versions are kept** and treated as belonging to the server the app is pointed at the first time this version opens. If one of them stops working after the upgrade, remove it from the list and sign in again.
- **Building the all-in-one image from source still needs `ud-dataflow-diagram` checked out beside the monorepo**, at the commit named in `ud-vite-app/ud-dataflow-diagram.lock` (unchanged, `2537eba`).

---

## v0.147.0 (2026-09-05)

### New Features

- **Presentations: create and edit `.bento.html` decks inside the app.** "New Presentation" sits in the explorer's context menu and in a task's attachments, starting from a pinned official shell. `⌘S` saves back to the same resource instead of downloading a copy, and a deck previews in the sandbox with its own Presentation icon. The deck runs in an opaque-origin frame with scripts but no same-origin access, so it cannot reach your session; a save that cannot cleanly strip the editor bridge back out is refused rather than written.
- **Dataflow: AI Collaborate is a right-side dock.** It folds, remembers that you folded it, and keeps your draft. The DSL grows icon and group verbs — structure is sayable, geometry never is — with a chunked prompt dropdown and a worked example. Pipes take route anchors that persist (drag a section, click a dot to add, double-click to remove) alongside an orthogonal auto-router, grid arrange joins the selection bar, and whole-file import (JSON, or a diagram embedded in a PNG) sits beside the exports — one `Ctrl+Z` from whatever it replaced.
- **The calendar can plot tasks by when they were created or last updated.** A second axis beside Day/Week/Month: which field a task's day comes from. `schedule` (kickoff → deadline) is the calendar as it was; `created` and `updated` each plot one server-written instant and are **read-only — enforced by absence, not by refusal**. In those two there is no create button, no edit drawer and no drag: nothing renders a control it then declines to honour. Clicking still opens the peek.
- **Manage a task's tags from the calendar peek.** The tag row was read-only; it is now the control. Free text plus autocomplete, and every add and every remove writes immediately — dismissing the popover cannot lose the edit.
- **"Remove from calendar", in the peek.** It clears `kickoff` and `deadline` — the two fields that put the task on the calendar. The task itself is untouched and stays in its board column, list and tree. Five-second undo restores exactly what was cleared, and `Backspace`/`Delete` with a peek open does the same thing.
- **`Alt+C` jumps to the calendar** on the desktop app, and "Go to Calendar" is in the command palette, which is where the key is taught.
- **Comments render restrained markdown.** Line breaks, paragraph gaps, `**bold**`, `` `code` `` and flat `-` / `1.` lists. Everything outside that whitelist — italics, links, headings, tables, raw HTML — renders verbatim as text. Agent replies used to arrive as one blob with literal asterisks and backticks.
- **Tabs have a visible way to open one.** The strip now shows from a single tab and carries a `+` at its tail that cannot be scrolled away, and the desktop menu has `Window → New Tab` with the shortcut printed next to it. A detail tab shows the content's own name — the file name, the task's title — instead of the generic route word.

### Improvements

- **The resource inspector folds to the right edge, dock-style**, and the canvas actually regains the width rather than leaving it blank. The folded state survives a reload. Wide screens only; the narrow-screen accordion is untouched.
- **The lightweight editor opens in visual mode by default.** Because a visual save re-serialises the whole document, a file whose markdown the visual schema cannot represent now warns you **before** the save, with a "don't show again" option. Source-mode saves and lossless files write straight through.
- **Calendar cards that start at the same minute overlap at one pitch instead of shrinking into slivers**, each keeping a readable left strip. A week column that runs out of room draws a counted `+N` chip that lists everything on at that minute — eighteen concurrent items used to be eighteen nine-pixel slivers.
- **Fewer redundant buttons.** The explorer header drops New task and Close, and a resource's detail header drops its back button; tabs made all three redundant.
- **`ud` CLI truncation notices print to stderr, before the rows.** `ud … | head` discarded the trailing notice precisely when it mattered, and past the pipe buffer the process died before ever printing it. `-o apply` is now a clean machine-readable stream on stdout, and it warns about truncation at all, where before it truncated in silence.
- **The desktop app is called udctl** in the dock, the menu bar, About and the window title.

### Bug Fixes

- **Saving a storage-class resolution no longer wipes the backup assignment.** The backend replaces the whole row on every save and an omitted backup means "no backup", but the UI's payload had carried only the primary — so every primary change silently cleared your backup, and the Backup dropdown could never save at all while the confirm dialog kept showing it as unchanged.
- **A revoked or expired invite link no longer leaks the group.** It used to answer with the group's name, description and live member count alongside "invalid"; now an invalid token returns only that it is invalid.
- **A task created on a board keeps its original author.**
- **Bad input to the storage-class order update answers `400`, not `500`.**
- **A task filed at the explorer's root is written as `/`** rather than the empty string that means "unfiled".

### Security

- **An uploaded `.html` or `.svg` is now downloaded, never rendered inline.** Any user could upload an HTML file, attach it to a task, share that task publicly, and the download served it inline at the app's own origin — so the file's script ran as the trusted app, and on an all-in-one deployment (frontend and backend on one origin) it could read the viewer's session token out of local storage. The fix is at the single point where bytes leave, so it covers share pages, every list and gallery view and direct links, and **every upload that already exists — no migration needed**. Other text and image types preview exactly as before.
- **The sharing table gained data-layer guarantees**: the unique index now includes the resource type, and owner-consistency plus a permission whitelist are enforced where shares are written.
- **Expense shares are permission-aware on write.**

### Upgrade Notes (self-hosted)

- **This release adds one database migration.** `goose_db_version` moves 82 → 83. **Back up your database before upgrading.**
- **Migration `00083` refuses rather than repairs, by design.** It widens the unique index on `shared_resources` to `(resource_type, resource_id, shared_with_id)`, and first asserts that no `(resource_type, resource_id)` pair carries more than one owner. If one does, the migration raises an exception and **the deploy stops** — those rows are a finding for a human to look at, not a mess to auto-clean. You can check before upgrading; `0` means it will apply cleanly:

  ```sql
  SELECT COUNT(*) FROM (
    SELECT resource_type, resource_id FROM shared_resources
    GROUP BY resource_type, resource_id HAVING COUNT(DISTINCT owner_id) > 1
  ) t;
  ```

- **No new environment variables.**
- **The desktop app's user-data directory is renamed** `UnderControl` → `udctl`, once, at startup. macOS and Windows filesystems are case-insensitive, so there it is a no-op; on a case-sensitive filesystem the old directory is moved across. If you had pointed the app at a data directory nested inside the old one, that stored path is rewritten to match — an external data directory (iCloud, Dropbox) does not match and is left alone. **If the app ever starts up empty after this upgrade, your data is in the `UnderControl` directory beside the new one; move it across by hand.**
- **Building the all-in-one image from source still needs `ud-dataflow-diagram` checked out beside the monorepo**, at the commit named in `ud-vite-app/ud-dataflow-diagram.lock`, which this release moves forward to `2537eba`. **Pulling the published image needs nothing.**

---

## v0.146.0 (2026-08-31)

### New Features

- **The desktop app has tabs.** The main window keeps a strip of tabs across the top, shown once you have more than one. Click to switch, middle-click to close. Open enough and they compress (full → compact → icon) then scroll, never spilling off the window. **The tab list and the active tab survive a restart**, and the address bar mirrors the active tab both ways.
- **Desktop shortcuts.** `Cmd/Ctrl+T` opens a tab, `Ctrl+Tab` (`+Shift`) cycles, `Cmd/Ctrl+1..9` jumps to the Nth (9 = last). **`Cmd/Ctrl+W` closes the tab when you have more than one, and closes the window otherwise** — windows with no tab strip (workspace terminal, sticker, floating viewer, Alfred panel) close as they always did.
- **Right-click a tab → "Move to new window"** and it becomes a real OS window.
- **`/tabs` in the command palette** lists this window's tabs, searchable by title and path. The tab you are on is marked `current`; choosing it closes the palette instead of pretending to navigate.
- **The calendar can draw your agent sessions.** A read-only toggle lays each session onto the time grid at its real start and end. **Finished sessions are drawn, not only running ones**; a running one extends to the now-line and looks different. Click a band to jump to the task it ran on. Day and Week only; a Week column is too narrow for a name, so there the bands keep their position and lose their label.

### Improvements

- **On the desktop, `cmd/ctrl+click` and middle-click on an in-app link open a background tab instead of an OS window** — it opens behind you, your focus does not move. `shift+cmd/ctrl+click` still opens a real window. **The web app is unchanged.**
- **The "open in new tab" buttons open an in-app tab** — except when the target is the page you are on, where they open a real window. Tabs dedupe by path, so the alternative was focusing the tab you were in — a button that appears to do nothing. Unlike `cmd+click`, these switch to it.
- **Deleting from the explorer now asks only about what cannot be undone.** Tasks alone delete immediately, since a deleted task is recoverable. A resource file or a dataflow diagram in the selection still asks — those are permanent.
- **A collapsed note in a dataflow diagram no longer leaves its line behind.** Hover either end and the line and the content fade back in together. The read-only viewer also stopped painting connection handles on hover.
- **`ud-pull-push` is a built-in skill, and this is the release where it starts existing** — built-ins are compiled into the binary, so it answered `SKILL_NOT_FOUND` until now. It documents the tracking-folder workflow and which local deletions are permanent: a task `.md` is a soft delete; a note or resource file cannot be undone.
- **The two "open in new tab" buttons on a task's detail page have accessible names**, so a screen reader says what they do.

### Bug Fixes

- **Middle-clicking an in-app link never did anything, on any platform.** A middle press fires `auxclick`; the handler listened for `click`, so that branch was dead all along. It works now — and right-click is held back, so opening a context menu can no longer navigate you away.

### Upgrade Notes (self-hosted)

- **This release adds no database migrations and no new environment variables.** `goose_db_version` stays at 82, where v0.145.0 left it.
- **Tabs are desktop-only, deliberately.** A browser owns `Cmd+T` and `Cmd+W` and a page cannot take them back, so the web app is unchanged by the tab work.
- **Building the all-in-one image from source still needs `ud-dataflow-diagram` checked out beside the monorepo**, at the commit in `ud-vite-app/ud-dataflow-diagram.lock`, which this release moves forward. **Pulling the published image needs nothing.**

---

## v0.145.0 (2026-08-31)

### New Features

- **A calendar, built the way Google Calendar works.** Week, day and month views over your existing tasks — `kickoff` is the start, `deadline` is the end, and nothing new had to be stored to make it work. **Drag on empty space to create a task, drag a block to move it, drag its edge to change how long it takes.** Click one and a peek popover opens with the details; `t` jumps to today, `j`/`k` step through, `d`/`w`/`m` switch views. A now-line tracks the current time.
- **The left rail is a set of layers, and a layer is a saved query.** Each one fetches on its own and carries its own colour, so "my tasks", "this sprint" and any query you write can be switched on and off independently. Create and edit a layer from the list with `＋`. The rail collapses, and it remembers that you collapsed it.
- **Quick-create can find a task you already have.** Type in the box after painting a slot and it searches your existing tasks — pick one and it takes the slot you painted, instead of creating a duplicate.
- **On a phone the calendar is an agenda list**, with an Agenda/Day header and the same `＋` quick-create.
- **Edit a task's title and description without leaving the calendar** — the peek's Open task now sits next to a button that opens a right-hand drawer.
- **The peek's status control is a split button.** Mark done / Mark todo stays exactly where it was; the other five statuses are behind the menu next to it.

### Improvements

- **The task detail sidebar shows the card's virtual path**, so you can see where a task lives without opening the explorer.
- **Gantt shows every task on the board.** It asked for 200 and the repository handed back 100 without saying so, so a board past 100 tasks was quietly cut off. It pages now.

### Bug Fixes

- **Timed tasks are no longer drawn hours away from where you put them.** On PostgreSQL, `kickoff` and `deadline` were stored as wall-clock digits in a column that cannot hold a time zone: a task set for 09:00+08:00 came back as 09:00Z — eight hours later than the truth — and 09:00-05:00 came back as that same 09:00Z. Every timed task on the calendar was therefore off by the writer's offset. They are normalized to UTC instants at the single point every write path goes through. **SQLite instances were never affected.**
- **Reveal and move no longer fail silently on some tasks.** A path copied out of the explorer into the task cache was being copied verbatim rather than translated, which left the two disagreeing about where the task was.
- **A deleted user's session cannot mint new credentials.** Refresh now declines to issue a token for a subject with no user row.
- **The calendar's edit drawer can always be closed** — it has three ways out now — and the page no longer leaves a strip of blank space at the bottom.

### Upgrade Notes (self-hosted)

- **No new database migrations, and no new environment variables.**
- **Existing `kickoff` / `deadline` values written before this version are left as they are.** The fix changes what gets stored from now on; it does not rewrite history, and this is deliberate. If you are on PostgreSQL and an old task shows the wrong time on the calendar, re-save that task's date to correct it. PostgreSQL only — SQLite instances never had the skew.
- **Building the all-in-one image from source now needs a second repository.** The dataflow editor moved out into `ud-dataflow-diagram`, consumed as source through a Vite alias, and the image build expects it checked out beside the monorepo at the commit named in `ud-dataflow-diagram.lock`. **Pulling the published image needs nothing** — this only affects you if you build it yourself.

---

## v0.144.0 (2026-08-30)

### New Features

- **Runtime is three tabs now: Agent CLI, Prompts, Daemons.** Five stacked blocks became three pages you can aim at. **Every `section` anchor is carried over unchanged** — renaming one degrades a deep link silently, it still resolves and just lands somewhere else. Which section belongs to which tab is data, and a test asserts that every link both names a rendered section and points at the tab that owns it.
- **Clicking a node in a dataflow lights the pipes attached to it.** It is the highlight the field rows already use, **not a second one** — same 7-colour rotation, and not one colour, width, dash or shadow constant copied anywhere. A node selection and a field selection coexist.
- **You can re-add default agents you deleted.** This **could not have worked before**: a renamed agent still carried its old `builtin_key`, so minting a fresh copy hit a unique index, and the code read that violation as "someone else already made it" and returned success. The button did nothing and said nothing.

### Improvements

- **Option presets in the "View differences" dialog read as text, not as the wire format.** That field used to hand you `{"label":"Opus","args":"--model opus"}` next to a prompt diff written in English. It now reads `Opus — --model opus`, **one per line** (comma-joining ran the halves of different options together), and **"Copy my version" copies the readable form too**. Anything unparseable falls back to the raw item: ugly beats invisible on a list you read before an action with no undo.
- **Renaming an agent tells you, at that moment, when you are taking a system default's name** — and it names **the name you just typed**, not the agent's old one. (It used to be handed the original name in both directions: it type-checked, and it was confidently wrong.)
- **The agent CLI rows seeded for you are private now.** They used to be attached to your first group with read-only sharing, which put **nine rows per teammate** into everyone else's "Shared with you" — each adoptable into another group-visible copy that landed there again.

### Bug Fixes

- **Renaming a CLI no longer silently drops your account default.** The preference stored the name; after a rename the backend found neither an id nor a name, and the default was gone. It stores the row now.
- **An agent whose CLI no longer exists says so on its detail page.** The signal existed, and was documented as the thing behind that notice, but **`GET /agents/:id` never carried it** — and being `omitempty`, a missing value looked exactly like "this agent has no CLI set", so nothing was ever red.
- **A renamed agent no longer keeps privileges its name had given up.** The root-orchestrator roster and the Alfred status card read `builtin_key`, which did not move when you renamed the row. They read the name now.

### Also in this release — the agent CLI roster work

These landed on `main` after v0.143.0 shipped and reach users for the first time here.

- **One agent CLI roster.** A CLI added in settings used to go to browser `localStorage` under an id the backend never saw: launchable by hand in the Electron one-off picker, and invisible everywhere that matters — the agent form's *Runs with*, @mention dispatch, the daemon probe. The UI said "added" and meant "added to this browser". Settings writes the server catalog now, and a migration block turns each leftover local row into a real catalog row in one click — nothing auto-uploaded, nothing silently dropped.
- **Every CLI picker can add a CLI where you stand.** Pickers are reached from inside an unsaved draft (the agent form, the run dialog, board settings), so "go add one and come back" used to cost you the draft. Each now ends in **+ Add a CLI…**, which opens the catalog dialog in place and selects the row it creates. *Manage CLIs…* keeps the navigation for the rarer edit/delete/adopt trip. The agent form had no way out at all before this.
- **A way back if you deleted the default CLIs.** `POST /agent-clis/defaults/fill-missing` re-creates the ones you are missing. It **creates and never overwrites**: a slug you already have a row for is skipped, whether that row is pristine, edited or written from scratch — the way to move an existing row back to the default is the diff page, where what you lose is shown first. A slug you renamed away from **is** refilled, and your renamed row is left alone: you opted that one out, and both can coexist.
- **Your copy can see what it drifted from.** A status line under the template fields, a diff page behind it, and restore. **And the name field is editable at last** — renaming is this design's opt-out switch, and it was unreachable: the agent name input was disabled on edit and the CLI edit dialog had no slug field, while the server allowed both. The diff page shows what you **lose** before the destructive action rather than after, and puts *Copy my version* beside the button, because there is no undo.
- **You can see what would break before you delete a CLI** — `GET /agent-clis/:id/references` lists what points at it.
- **The agent page stops naming a CLI that nothing can resolve.** The fallback behaviour is unchanged — a dangling CLI still degrades to your account default and then to the built-in launch command — but a session running on the built-in default used to look identical to one running on the named CLI. And a teammate opening your agent is told what **your** spawn will do; resolving in the reader's scope would invent an outage that does not exist.
- **A teammate dispatching your agent resolves the CLI in your scope, not theirs.**
- **The run dialog's default CLI chip stops naming a CLI nobody chose**, and **the "built-in" padlock is gone** — it advertised a restriction that was never real.
- **Renaming an agent no longer breaks its scheduled wake-ups** (migration `00080` above). A job holding a name stopped resolving the instant it was used, then failed on every tick with nothing on any screen saying why.
- **Links to runtime configuration point at the runtime page.** Four of six pointed at `/workspaces` for configuration that left it on 2026-08-21, and the sections of `/agents/runtime` are named now so a link can point at one.
- **`ud` stops asking which rows are built-in** and asks which share a default's name — the same rule the web UI uses.

### Upgrade Notes (self-hosted)

⚠️ **Back up your database before upgrading.** This release carries **four new database migrations** (`00079`–`00082`, sqlite and postgres). They are applied automatically at startup and move `goose_db_version` **from 78 to 82**. **Three of them rewrite existing data:**

1. **`00079_privatize_seeded_agent_clis`** — clears `group_id` and `sharing` on `agent_clis` rows whose name is one of nine known slugs (`claude`/`codex`/`aider`/`opencode`/`gemini`/`copilot`/`qwen`/`kimi`/`pi`) and which are not the legacy system catalog. **Visible consequence: those rows disappear from other people's "Shared with you".** The prior values are kept in `agent_cli_privatize_backup_00079` and `Down` restores them exactly.
2. **`00080_wake_payload_agent_id`** — rewrites the agent **name** in `wake_agent_session` scheduled-job payloads to the agent's **user id**, so a rename stops silently breaking the job. The prior payload is kept in `wake_payload_agent_backup_00080` and `Down` restores it. **Jobs naming an agent already renamed or deleted are deliberately left alone** — there is nothing to resolve them to, and guessing would turn a job that fails loudly into one that wakes the wrong agent.
3. **`00081_drop_agent_cli_builtin`** — deletes the legacy `owner_id='system'` catalog rows and the `agent_clis.builtin` column. **It is not a plain `DROP`:** it first repoints any `agent_configs` still pointing at a system row onto that owner's own row of the same name, **then** deletes. References with no replacement are **left dangling on purpose** and render as "the CLI this agent was set to run no longer exists" on the agent page — something you can see and act on, where clearing it would silently rewrite a choice you made.
4. **`00082_drop_agent_builtin_key`** — drops `agent_configs.builtin_key`. Whether a row is a copy of a system default is decided by its **name** now, and renaming is how you opt out.

🔴 **Rolling back is not symmetric — which two you can undo, and which two you cannot:**

| Migration | Reversible? |
|---|---|
| `00079` privatize | ✅ backup table `agent_cli_privatize_backup_00079`; `Down` restores the exact prior values |
| `00080` wake payload | ✅ backup table `wake_payload_agent_backup_00080`; `Down` restores it |
| `00081` repoint | 🔴 in-place `UPDATE`; `Down` **does not restore which config pointed where** |
| `00082` drop builtin_key | 🔴 `Down` restores the column's shape, not its values; recoverable from the name only if the row was never renamed |

- `00081`'s `Down` restores the shape and the system rows' **content**, but **not which `agent_config` pointed where** — the repoint was an in-place `UPDATE`, and afterwards that fact exists nowhere.
- `00082`'s `Down` adds the column back **empty**. A wrong `builtin_key` is worse than none, because the code that read it treated it as authoritative.

⇒ **So the snapshot you take before upgrading is not insurance, it is the only way back.**

**No new environment variables.**

⚠️ **Upgrade the CLI yourself: `npm i -g @oatnil/ud`.** Nothing upgrades it for you.

---

## v0.143.0 (2026-08-29)

### New Features

- **`ud config onboarding` — the CLI now owns its own setup checklist.** One command reports every unmet need as a check row carrying the exact `next_command` that fixes it, machine-readable with `--json`. It never prompts, so a coding agent can run it, act on each row, and re-run until it exits 0. Rows marked `requires_human` — above all `ud login`, which asks for a password — are handed to you instead of being run.
- **Nothing points at a server you did not choose.** On an unconfigured machine the login command now reads `ud login --api-url <YOUR-SERVER-URL>` — a visible blank someone has to fill in — instead of quietly naming the backend we host. Running your own server is the normal path; the backend we host is a test server you may point at while trying the product, and every place that offers it now says so.

### Bug Fixes

- **The suggested login address used to 404.** The old default was `https://ud.oatnil.com`, which serves the web app and not the API, so `ud login` against it failed with `status 404`. It is gone.
- **An agent launched from the workspace now carries its own arguments.** The options-dropdown model pick reached the daemon only when the agent was started by @mention; started through "run as agent" the arguments were silently dropped. Both entrances now produce a byte-identical launch command.
- **Preset argument variants appear in one order everywhere** — API response, web UI and `ud describe` all sort them by label, so the dropdown and the CLI stop disagreeing about which is first.
- **The "no agent CLI detected" panel stopped saying something untrue.** A session does not need a detected CLI: dispatch never consults probe results, and a row pointing at an undetected command runs fine. The panel now says so and links to *Your agent CLIs* on the Runtime page.
- **The daemon-offline notice tells you where to go.** It links to the Machines page, is written in the triggering user's language, and no longer implies that a machine which was never registered will reconnect just by launching the app.
- **Deleting the legacy built-in CLI rows no longer empties the install list or the desktop probe** — both now select rows by what they can do rather than by the deprecated `builtin` flag.

### Desktop app

- Find-in-page in every window the app opens (task popups, editors, the sticker, the floating viewer), not only the main window.
- Three find-bar fixes: typing returns a result instead of leaving a masked box, Enter walks to the next match instead of circling match 1 forever, and shrinking the window no longer clips the close button off the end.
- The session status word focuses its window again, and when it cannot, it names the reason instead of doing nothing.

### Upgrade Notes (self-hosted)

⚠️ **Back up your database before upgrading.** This release carries **one new database migration** (`00078_agent_cli_extra_options`, sqlite and postgres). It is applied automatically at startup and moves `goose_db_version` **from 77 to 78**. It does three things to `agent_clis`:

1. adds an `extra_options` column — additive, defaults to empty;
2. **renames any rows that would collide** under the new uniqueness rule, by appending the first 8 characters of the row id to the name. **This step is not reversible** — nothing anywhere records the original name;
3. replaces the unique index `idx_agent_clis_group_name` with `idx_agent_clis_owner_name`, so an agent CLI name is now unique per owner rather than per group.

Step 2 only touches rows where two `agent_clis` rows share the same `(owner_id, name)`. On both instances we upgraded it renamed **0 rows** — but that is a fact about our data, not a promise about yours, which is why the backup comes first. Rolling back is not symmetric either: `goose down` recreates the old index **non-unique**, does not restore renamed names, and **drops the `extra_options` column** together with anything stored in it.

**No new environment variables.**

> *Corrected on 2026-08-29: this section first shipped saying "No new environment variables. No new database migrations." The migration half was wrong — `00078` does run. If you already upgraded without a backup, point 2 above is the part to check.*

⚠️ **Upgrade the CLI yourself: `npm i -g @oatnil/ud`.** Nothing upgrades it for you, and `ud config onboarding` only exists from this version — an older CLI answers with an unknown-command error.

---

## v0.142.0 (2026-08-27)

### New Features

- **Diagrams have their own page.** Opening a diagram — from the explorer tree or from a task card — lands on a detail page that draws it and nothing else. Editing is a deliberate second click that opens the editor in a new tab.
- **The canvas follows your trackpad.** Two-finger scroll pans the canvas and pinch zooms it. A plain wheel pans; zoom moved to pinch, modifier+wheel, and the on-screen controls.

### Improvements

- **Write a diagram without coordinates and it lays itself out.** Left to right by default (`direction: TB` opts a document back into top-down), layers spaced by the tallest node in them, and a node that arrives without a position lands beside the neighbour it connects to instead of at the origin.
- **Node widths follow the text they have to hold** — a nowrap line grows a shrink-wrapped node past its minimum width, a style-less note is measured at its longest content line, and a collapsed note or resource is measured at its 32px square.
- **An edge handle your document leaves out is solved from the endpoints' relative geometry**, and a handle you did declare is never rewritten.
- **Edge endpoints appear when the edge is selected**, painted above the nodes so their own endpoints win their pixels and can actually be grabbed. Node and field handles keep their hover affordance.
- **Reconnecting a pipe keeps its id**, so its data and its undo history stay with it.
- **The pipe menu opens where you clicked**, clamped inside the viewport.
- **Labels wrap instead of vanishing.** Edge labels are no longer nailed to the path midpoint and wrap before they truncate; icon captions wrap to three lines so names sharing a prefix stop looking identical; a long field value is cut by CSS at 200px rather than by a 10-character slice the CSS never saw. Dragging a label commits where the pointer actually went, not what the last render saw.
- **A collapsed node's handles and edges anchor to the square you can see**, not to the size the note had before it was folded.
- **An id your document carries survives open, merge and save** — only a genuine collision mints a new one.

### The diagram format converged to one

The full graph JSON is now **the only** format a diagram's `spec.data` may use. Nodes carry `type` and `data` (plus optional `id`, `position`, `style`) and edges reference node ids; `position` is optional, and omitting it everywhere hands the layout to the editor.

The two retired dialects — **simplified** (nodes with top-level `name` and `fields`) and **architecture** (a top-level `groups` array) — are now refused at `ud apply`, by shape. The refusal names which dialect it saw, points at the accepted format, and tells you to update the CLI if your copy still teaches the old one. The built-in `generate-dataflow` skill teaches exactly that one format and nothing else.

### Bug Fixes

- **Moving a task to Unfiled works over HTTP.** "Unfiled" and "pinned to the top level" had been collapsed into the same stored value since 2026-05-27, so explicit root had no carrier and the root of the explorer tree held every task nobody had filed. They are now `""` and `/` and they mean different places.
- **Renaming a path prefix has never worked on PostgreSQL.** Fixed — on PG, moving a folder silently did nothing.
- **The daemon's event stream stops losing frames** that were split across network chunks.
- **The agent-session init watchdog stops blaming a machine it never checked.**
- **The runtime page stops claiming the server cannot hold a custom CLI.**
- **The resource inspector reads one step below the page, and its header stops shouting.**

### Upgrade Notes (self-hosted)

🔴 **Upgrade the `ud` CLI at the same time as the server, not after.** The server in this release refuses the two retired diagram dialects at apply time. A CLI older than this release still ships a built-in skill that teaches one of them, so agents running an old CLI will start being refused while their own documentation still tells them to write the refused shape.

⚠️ **If you installed the CLI from npm, nothing upgrades it for you.** Run `npm i -g @oatnil/ud`. Until you do, the refusal stands — this residual window is real, not theoretical.

🔴 **The refusal will not tell you to upgrade.** The server has per-dialect guidance written for exactly this moment — naming the dialect it saw and telling you to update the CLI — but the web layer sends the error code's static default message instead of that text, so what you actually receive is the generic `Diagram content uses a retired format; the only accepted format is the full graph JSON`. The dialect it detected is still there, in the response's `details.dialect` field. If an agent of yours starts being refused, this note is the guidance the error was supposed to give it.

⚠️ **`ud explain dataflow.spec.data` still does not state the one-format rule.** The schema text lives in a separate repository which did not ship with this release, so the schema route is silent about it: the server enforces the rule, but the schema will not warn you in advance. The other route an agent has — `ud describe skill generate-dataflow` — is correct and teaches one format. These two are separate sources and only one of them moved in this release.

**No new environment variables. No new database migrations.**

### Known limitations, and what got worse

This release ships with these open, deliberately.

- **AI generation of the full format was never tested** — the development box has no AI provider configured, so that path is unmeasured.
- **Two layout metrics regressed**: edges crossing nodes went from 2 to 3, and overlapping labels from 10 to 14. Within-layer ordering and label avoidance are not implemented.
- **At deep zoom-out you cannot grab an edge endpoint.** The grab radius is measured in flow units and does not scale with the screen.
- **Real two-finger trackpad panning, and middle/right-button drag panning, remain unverified.** Only a person on real hardware can check them; both are still open.
- **A layout you dragged into place and saved is silently discarded by an agent's next `ud apply`.** This is a deliberate decision: no guard, no merge. The previous version stays in the diagram's history.

---

## v0.141.0 (2026-08-23)

### New Features

- **Files are first-class in the `ud` command line.** A file is now a `kind: File` document with `get`, `describe`, `apply` and `delete`. Upload with `ud apply --content-file <path>` — the path stays a command-line argument and never enters the document, so the same manifest works on any machine.
- **Replacing a file's bytes keeps the bytes it replaced.** The new content is written to a new location, the file switches over only once that has landed, and the old location goes into history. **Nothing is overwritten in place**, so an interrupted replacement cannot destroy the version you had.
- **A file has content history.** Every version you have replaced is listed on the file's page. History records where each old version is stored — not a second copy of the bytes.

### Improvements

- **The resource detail page has been reorganised** — the header says what the file is, and the page states what it costs against your storage.
- **A stored diagram shows its diagram**, drawn from the same registry the editor uses, instead of a placeholder.
- **A read-only diagram no longer offers edit controls it could never save.**
- **Creating a dataflow is available in the app again** — the entry was temporarily hidden in the previous release.

### Bug Fixes

- **The resource detail panel no longer shows two invented values.** Storage read `s3-us-east-1` on every instance no matter where files were actually stored — local disk included — and the uploader always read "You" whoever uploaded the file. Each now shows the real value, or is not shown at all. They looked like ordinary values, so nobody thought to doubt them.
- **A lookup that failed is no longer reported as "no such file."** `ud describe resource` answered `Resource not found` when it had merely been unable to ask — sending people after a file that was there all along.
- **A file's history tells "could not load" apart from "there is no history."** Both used to render as the same empty list.
- **A statistics block that no build has ever contained** was removed from the detail page.

### Upgrade Notes (self-hosted)

- **One new database migration** (`00077`, creating `resource_content_histories`). It runs automatically at startup on both SQLite and PostgreSQL, and creates one table without touching any existing one. Checked by upgrading a real v0.140.0 database in place: the table appears, existing rows unchanged. **No new environment variables.**
- **Versions you have replaced count toward your storage usage.** Their objects are still stored — a file replaced twice occupies all three versions. **An old version cannot be deleted in this release**, so if usage matters to you, replace deliberately.
- **`dataFile` has been removed from the dataflow schema.** Diagram content belongs inline in `data`. Drop the field from any manifest that still sets it.

### Known Limitations (not in this release)

- **The detail page's touch behaviour was not verified on real hardware.** The code is there — on a coarse pointer the rename entry stays visible rather than hiding behind a long press — but taps did not register in the simulator, so this ships **unverified on a real touch device**. Everything else was verified on macOS and in the browser.
- **An old file version cannot be deleted** — content history only grows, and counts toward your usage.

---

## v0.140.0 (2026-08-23)

### New Features

- **Dataflow diagrams are now a first-class thing of their own.** A diagram you create or edit in the app is stored in its own place instead of as a file among your resources. Diagrams **appear in the resource explorer tree** alongside tasks and resources, with their own rename, move and delete; they can also **be attached to a task**, in their own row above the attachments area (a diagram has a name but no file size or file type, so it does not get mixed into the attachment list).
- **Diagrams have version history, and you can roll back.** A rollback is written as a new save of that version — **nothing in between is erased**, and the version it replaces goes into the history.
- **Sharing a diagram makes the images inside it visible — and only inside that diagram.** Unsharing takes that away immediately, and the image's visibility anywhere else (still attached to a private task of yours, say) does not change by a single byte.
- **The `ud` command line can read and write diagrams directly.** `ud apply` understands `kind: Dataflow`, and the same document both creates and updates. Identity is owner + path + name, so **editing a file and applying it again updates the same diagram rather than adding a second one**; applying an unchanged document writes nothing at all. There is also `ud get / describe / delete dataflow`, `ud describe dataflow <id> --history` to list versions (saying for each whether it can still be rolled back), and `ud describe dataflow <id> -o apply` to export — **the exported document carries the diagram itself, so it pipes straight back into `ud apply` and genuinely round-trips.**

### Improvements

- **A saved diagram is now the diagram's own JSON rather than a PNG.** The same diagram goes from about 22 KB to about 1.9 KB. **The "Export PNG" button is unchanged** and still captures the real canvas.
- **Diagrams you already have will be renamed from `.dataflow.png` to `.dataflow.json` on their next save, with no change to their contents.** Opening, editing and reopening all work as before. **A directory you have already `ud pull`ed will not rename itself** — a local file still called `.dataflow.png` **does not mean the rename failed or that the file is broken**; the file is fine, the name is just old, and pulling into a clean directory gives you the new name. **Existing `.dataflow.png` files keep opening forever** and need no migration from you.
- **Diagrams do not count against your storage quota** — the quota measures object storage, and diagrams live in the database. The trade-off is that this usage is invisible to the two existing usage numbers, so the admin storage page **gains a "diagram bytes" column** (history included), flagging any owner over 1 GiB. **That column is not folded into the total.**
- **Saving a diagram unchanged writes nothing** — the modified time does not move and no extra history entry appears.
- **When an image in a diagram cannot be read, the node says why** ("image deleted" / "image not accessible" / "cannot preview" / "image failed to load", with a retry) instead of **going silently blank**.
- **The server's startup banner now reports the storage that is actually in effect** rather than the one the environment asked for, and raises a difference warning when the two disagree. Self-hosted instances can now see at a glance whether what they configured is what is running.

### Changes (may affect existing usage)

- **Inline images are no longer allowed inside a diagram.** Any `data:` URI is refused regardless of size; an image must be uploaded as a resource first and referenced from the diagram as `resource://<id>`. **A single version is capped at 1 MiB.**
- **Diagrams created before this release still open from your resources** (the resource and preview pages say so explicitly), while new ones use the new home. **This is a transitional state for one release, not two permanent paths.**

### Bug Fixes

- **Editing a `.dataflow.json` and reopening it produced a blank canvas — with no error at all.** The file's name and the file's contents were decided in two separate places and could disagree; one place decides both now, so they cannot come apart again.
- **A diagram inside a folder could not be updated with `ud apply`.** The folder was stored in normalised form when the diagram was created, while lookup compared the string exactly as you wrote it — so the row that had just been written was not found, the apply fell through to "create", and uniqueness refused it. Diagrams at the root were unaffected.
- **Applying an unchanged document moved the modified time.** A field merely being present in the document was treated as a field that had changed, so every apply sent an update.
- **A diagram shared read-only could be rewritten and renamed by group members, and the changes were saved.** Writes are owner-only now, while reads still follow the share — so someone the diagram was shared with gets a clear refusal rather than "not found".

### Upgrade Notes (self-hosted)

**The frontend, the backend and the `ud` CLI must be upgraded together in this release.** Upgrading only the backend while the frontend stays behind means edits made by a person in the app and writes made by an agent through the CLI land in two different places, each believing it is right.

**There are two new database migrations** (`00075` creates the diagram and history tables, `00076` the diagram-to-task link table). They run automatically at startup and move `goose_db_version` **from 74 to 76**. Both only create tables and **touch no existing table**; each has been verified on SQLite and PostgreSQL. **No new environment variables.**

**Please sign in again after upgrading.** This release adds four diagram permissions. They are already in the default role, **but tokens you have already been issued — including agent tokens — do not carry them**, so every diagram request is refused until you sign in again or refresh the token.

**An operations command `migrate-dataflows` also ships**, for copying older diagrams out of resources and into the new table (**copy only, never delete**, and safe to re-run). **It currently fails on PostgreSQL for diagrams that contain an inline image, so PostgreSQL instances should not run it yet** — not running it costs you nothing in this release, and older diagrams keep opening as they always did.

### Known Limitations (not in this release)

- **There is no way to share a diagram from the app** — the endpoint exists, the interface does not, so sharing is API-only today.
- **There is no history panel in the app, and `ud` has no rollback subcommand** — history is viewable (`--history`), but rolling back is API-only for now.
- **Opening a diagram in the app and saving it adds a history entry even if you changed nothing** (the command line does not do this).
- **The desktop app (Electron) and Windows were not verified**; this release was verified on macOS and in the browser.

---

## v0.139.0 (2026-08-22)

### New Features

- **Session history on the Workspaces page.** A new History tab beside the live session list shows what your agent sessions actually left behind. Sessions are grouped by day, then by card: which agents ran, how many sessions there were, and the comments, notes and attachments produced in each session's window, plus the latest status change and a preview of the last comment. Filter by date range (last 3 days by default), by agent, by card, and with a has-output / no-output switch — that last one answers "which sessions ran but did nothing". **Sessions that ended badly are shown as such rather than smoothed over**: lost, never started, receipt-only, exited without recording a reason, and "status change not recorded" for sessions older than the 3-day audit window. **Two kinds of number are deliberately kept apart**: comment counts are attributed to the agent, while note and attachment counts carry a ⚠ and are window estimates, not attribution.
- **A task can be a document.** Clearing a task's status now means "no workflow status = document" instead of falling back to To-do. Documents get their own icon in the resource explorer, stay out of kanban columns and status filters, and a new Status row in the card's attributes panel flips a card between task and document in one click. `ud apply` handles it too: an explicit empty `status:` creates or converts a document, while leaving the key out still defaults to To-do. **Cards you already have are unaffected** — they all carry a real status, and a card only becomes a document when its status is cleared deliberately.
- **`ud get subscribers <comment-id>`** shows a comment thread's routing state from the CLI. There was previously no way to see who a thread would reach, which is part of why the unsubscribe bug below went unnoticed for months.

### Improvements

- **Notes and description edits written by an agent are now credited to that agent**, with the delegating human recorded alongside. Before this, every agent-written note was filed under the human, which made agent output impossible to tell apart from your own. Older notes are unchanged and cannot be recovered.
- **A task's notes come back in a stated order** (oldest first) rather than whatever order the database happened to return. Editing a note no longer moves it within the list.
- **Unsubscribing now says what it actually did.** The result carries the number of sessions affected, so an unsubscribe that wrote nothing says so instead of reporting plain success. The wording no longer mixes "you" and "them", and the docs no longer claim that a mention always re-subscribes you — it only does so in specific cases, which are now spelled out.
- **The status row in the attributes panel lays out on one line**, matching the group and assignee rows.

### Bug Fixes

- **The workspace session-history endpoint was refused for everyone.** The route existed but had no permission-registry entry, so every call was rejected before authentication ever ran. This is the fix for the "Access denied" line on the History entry.
- **An agent unsubscribing itself from a thread silently did nothing** and still reported success — it addressed the human it acts for rather than the agent, so no subscription row ever matched.
- **Attachment counts could read zero.** Task attachments are stored under two entity types, current and legacy, and the count only recognised the current one.
- **Session history reported "no record (older than 3 days)" for every session.** A three-day window was applied as nanoseconds, collapsing the cutoff onto "now". A session inside the window whose card genuinely did not move now correctly reads as "no change" — which is the distinction that column exists to make.
- **An account whose username merely starts with "visitor" was shown the test-visitor warning banner.** Only accounts actually minted by the visitor entry point are treated as visitors now. No existing account changes classification.
- **An invalid task status now returns a clear 400 error** instead of a 500.

### Upgrade Notes (self-hosted)

**No manual steps are required. No new environment variables and no new database migrations in this release** — `goose_db_version` stays at 74.

**This is a backend-only release.** The desktop apps and the `ud` CLI are not rebuilt for 0.139.0 and downloads still point at 0.138.0; only the server image moves. The web app is already up to date, so upgrading the backend is what brings the two halves back into line.

---

## v0.138.0 (2026-08-21)

### New Features

- **Delete your own account from inside the app.** Settings now has an account-deletion entry, so this no longer has to go through someone else. Deleting takes the account's own data and credentials with it: sign-in tokens, API keys, files and resources are all removed, and no orphaned files are left behind with nobody to claim them. **Comments you left on other people's cards stay**, because they belong to the discussion they sit in rather than to your account. The action cannot be undone.
- **The knowledge graph can show only nodes you have filed into folders.** A new toggle hides loose nodes and leaves the filed ones. **The toggle needs a server of the same version**: a self-hosted instance that updated only its frontend will see the toggle greyed out with an explanation, while the graph itself renders as usual — that is expected, not a fault.
- **Quick capture no longer fails when the currency is missing.** A record with no currency used to be rejected outright. The currency is now inferred in order: a symbol on the image, then the account, then the default currency you set yourself, then recently used, then what the system has learned, finally falling back to USD. **One ordering change: the default you picked in settings now comes before recently used** — a preference you stated explicitly beats one the system guessed. The trade-off is that while entering a run of foreign-currency records, the chain will not follow along just because you just entered one: your saved default keeps winning until you change it or the record itself carries a currency symbol. The inferred currency is visible in the UI and can be changed in one click.

### Improvements

- **Signing in and "back to app" both land in the resource explorer**, not the AI chat page.
- **The AI assistant is now one floating window.** The full-page AI chat has been removed, and the floating window opens on narrow screens too. Existing `#/ai` bookmarks redirect to the new location.
- **A dispatched session no longer interrupts what you are doing.** Session windows no longer pull themselves to the front. Bring one forward when you want it, from the workspaces page or the button on the card. Arrivals are shown in-app instead: sessions that started while you were not looking are listed, and clicking a row clears just that row.
- **Which CLI runs an agent has moved into the "edit agent" form**, and the old entry in the detail panel **has been removed**. The behaviour changed with it: picking a CLI in the detail panel used to take effect immediately, whereas it now **takes effect when you press Save**, submitted together with the agent's other settings.
- **Your default CLI now follows your account instead of being stored per browser.** Switch machines or browsers and the default comes with you. It also takes part in how a CLI is resolved: **a CLI you set on a specific agent still wins**, and the account default applies only where you have not set one.
- **A session that never started no longer vanishes.** Sessions that failed to start are kept for 24 hours and say which step they stopped at and why (for example, "daemon did not acknowledge workspace init within 30s"). **This makes the failure visible; it does not fix session startup.**
- **The daemon's startup can now be inspected after the fact.** Its five workspace-init steps are written to a local log file, redacted and rotated, on by default — so troubleshooting can see which step it stopped at. **Again, visibility only, not a fix.**

### Upgrade Notes (self-hosted)

No manual steps are required. **No new environment variables and no new database migrations in this release** — `goose_db_version` stays at 74.

Upgrade the frontend and backend together: the knowledge graph's folder toggle needs a matching server version (it greys out otherwise), and in-app account deletion only appears when the backend is on the same version.

---

## v0.137.0 (2026-08-18)

### New Features

- **Give a task its own folder in one click.** In the resource explorer a task can now create a folder named after itself and move into it in a single action. An existing folder of that name is refused rather than merged into or duplicated, a task already sitting in its own folder is left alone (a second click cannot nest `Title/Title`), and a title with no usable characters is refused with its own message.
- **Drag files straight in from Finder / File Explorer.** The resource tree now accepts files dropped from your desktop. The folder under the pointer is ringed while you drag and is where the files land, falling back to the focused row's folder; a drop that resolves to the root says so, since the root is the one destination with no row to highlight. Dropped directories are reported rather than uploaded as junk.

### Improvements

- **A failed drop names every file it failed on, in one message.** Dropping several files used to report only the last failure and swallow the rest, because only one message stays on screen at a time. Failures are now grouped by reason into a single message that lists each file; a lone failure keeps its own message and trace id.
- **The invite-code panel closes the way you expect** — press Escape or click outside it. It previously closed only from its own X button, so it sat over a half-filled registration form until you found the icon. Dismissing it changes nothing but its own visibility: the generated code, the rest of the form, and the page all survive.

### Bug Fixes

- **Uploads through a public share link work again for larger accounts.** Dropping a file into someone's public share link failed with a bare internal error whenever that link's owner already stored more than the default 1 GB — no matter how small the dropped file was, because the drop was measured against a stranger's allowance while being counted against the owner's usage. An anonymous drop is now judged by the **owner's** real allowance, so drops land as intended. The per-link limits that actually guard this are unchanged and still apply: 10 MB per file, 100 MB per link, and rate limiting per link.
- **A refused upload now says it was refused, instead of looking like a crash.** An upload rejected for being over quota arrived as a generic internal error (500), which hid the reason and counted a deliberate "no" as a fault. It now returns a proper out-of-space answer (413 `RESOURCE_QUOTA_EXCEEDED`, or 507 when the instance's own disk is full) with the limit — **at every upload entry point**, not just the one that happened to map it.

### Upgrade Notes (self-hosted)

No manual steps are required. **No new environment variables and no new database migrations in this release** — `goose_db_version` stays at 74.

---

## v0.136.1 (2026-08-17)

> v0.136.0 was superseded by v0.136.1 the same day: only the CLI and the backend image were ever published at 0.136.0, and the desktop and app images never were. The contents are the same as below.

### New Features

- **An instance-wide upload switch (self-hosted).** An instance can now turn uploads off entirely. With it off, every human-initiated upload (task attachments, quick capture, AI image/audio input, anonymous share drops) is refused, and **all eight entry points answer with the same reason code** instead of each inventing its own. **System backups still write** — turning uploads off does not quietly stop your backups.
- **Quick capture: one entry point recognises everything.** Hand the same entry point a screenshot and it works out whether it is an expense, an income or a task — you no longer have to decide first. **The existing single-purpose endpoints are unchanged**, so current callers and older shortcuts keep working exactly as before.

### Improvements

- **A failed upload now tells you why.** When an upload is refused, the upload dialog shows **the real reason per file** (out of space, file type not accepted, uploads switched off on this instance, …) instead of a flat "Upload failed".
- The backend no longer **flattens those coded refusals into a 500** — a refusal it could explain used to arrive shaped like an internal server error, which hid the reason and counted a deliberate "no" as a fault.
- **The outdated-shortcut notice survives this cutover** rather than disappearing silently now that the path behind it changed.

### Upgrade Notes (self-hosted)

- Database migrations apply automatically on startup, as usual.
- One new **optional** environment variable: `UPLOAD_ENABLED` (default `true`). Set it to `false` to switch off every upload on this instance; an instance that never sets it behaves exactly as before.
- ⚠️ **It is a one-way gate, so read this before using it:** once the instance has started with `UPLOAD_ENABLED=false`, setting it back to `true` **does not turn uploads back on** — a seed value equal to the default is never written to the database, so the stored `false` survives the restart. To turn uploads back on, use the **admin panel** (effective immediately, no restart), or delete that config row.

---

## v0.135.0 (2026-08-16)

### New Features

- **Spending breakdown on the transactions page** — a "where it went" view groups spending by category, with actual→plan cadence groups in the sidebar; the expenses summary now lists every category instead of the top three, and percentages always sum to exactly 100.
- **Shortcut version reminders (groundwork)** — the backend can now tell when your iOS capture shortcut is out of date and sends you one in-app notice per new release, pointing at the install guide. Takes effect gradually as versioned shortcuts roll out; older shortcuts keep working unchanged.
- **Redesigned home page** — a single-screen hero with switchable live line-sketch demos.

### Improvements

- **Quick capture** — an image attached to an income is now reachable from that income; a too-blurry image now fails with a clear message instead of a generic error; captured images reach their landing page immediately, before any model reply.
- **Desktop** — every "not ready" state now opens the server panel with a specific explanation, instead of leaving you on a blank screen.

### Bug Fixes

- **Large receipt uploads no longer fail on slow connections.** Photographing a receipt used to spin for 30 seconds and fail if the image was large (over ~2.3 MB) on a slow link. Uploads are now accepted instantly and transferred in the background with automatic retries; if every retry fails, the task shows as failed in the queue and the Retry button re-sends the same bytes — even after an app restart.
- **The queue page's Retry button works again** — it was being rejected before reaching the server logic. Background tasks also no longer show "completed" without actually having run after a server restart.
- **Workspace sessions whose host was removed are now marked lost within half a minute**, instead of showing "running" forever. Sessions of a host that is merely offline are not touched.
- **Shared hierarchy trees** now decide visibility per node by open permission, with a fixed upper bound on query cost.

### Upgrade Notes (self-hosted)

No manual steps are required. Database migrations apply automatically on startup, as usual. One new **optional** environment variable exists: `SHORTCUT_INSTALL_CONFIG_URL` (where the backend reads the latest published shortcut version from). It ships with a working default — set it only if you host your own shortcut install config.

---

Complete version history and new features for udctl.

## Version Numbering

udctl follows **Semantic Versioning** (format: MAJOR.MINOR.PATCH), e.g., `v0.19.0`:

- **MAJOR version 0**: Indicates development version, API and features may change significantly
- **MINOR version** (e.g., 0.**19**.0): Incremented for new features, major improvements, or breaking changes
- **PATCH version** (e.g., 0.19.**0**): Incremented for bug fixes and backward-compatible improvements

---

## v0.134.0 (2026-08-12)

### New Features

- **A Keyboard Shortcuts settings page, with the global "summon Alfred" hotkey recordable** — settings now carry one table, one command per row. The global Alfred row can be clicked and recorded: press the combination you want and it is captured (the VSCode interaction). In-app shortcuts stay read-only in this release and the table says so explicitly, so a row that does not respond is labelled rather than mysterious.
- **After recording you must press the new combination once, and that press is a gate, not a hint** — nothing is applied on recording alone. The app asks you to **actually press the new combination**. Only a real press saves it; without one, nothing changes. Your existing hotkey **stays registered for the whole trial**, so if you abandon the flow — or the combination turns out to be one the OS never delivers — the key you had keeps working.
- **A combination that overlaps an in-app command warns you instead of blocking you** — you can still choose it; the warning only tells you a press will light up both, and leaves the decision with you.

### Improvements

- **The in-app "Ask Alfred" shortcut moved from `Ctrl+A` to `Ctrl+Shift+A`, and it now fires from inside text editors** — the old binding collided with Select All and was swallowed while typing in an editor. The new one summons Alfred even when an editor has focus. Onboarding's instructions for this key were updated in both English and Chinese.

### Bug Fixes

- **A deleted expense or income can no longer be fetched back by id** — deletion hides the row, and while lists filtered hidden rows out, the by-id path did not. A deleted expense/income (amount, merchant, card tail, order number) stayed fully readable by id after it vanished from every list. By-id now matches the list and returns 404.

### One cell in this release has NOT been verified by a real key press (read this as written)

- **Nobody has pressed a key to confirm that the recorder's confirmation step actually catches a combination that registers successfully but never fires.** So we do not claim it verified. **Its failure direction is the safe one: no confirmed press means nothing is saved** — the worst case is "a key that would have worked cannot be set", not "your key silently stopped working". If some combination refuses to confirm, that is this cell; pick another one, and the key you already had is unaffected.

### Upgrade Notes (self-hosted)

- **No new environment variables in this release.**
- **No new database migration in this release.**
- The backend carries exactly one behaviour change: `GET /expense/:id` and `GET /income/:id` now return 404 for deleted (hidden) records. **If you have scripts that rely on reading a record back by id after deleting it, they will start getting 404 from this version.**

---

## v0.132.0 (2026-08-11)

### New Features

- **pi and kimi are pickable built-in agent CLIs** — both existed in some places but were missing wherever the built-in roster is enumerated, so a machine with only kimi installed resolved to no default CLI at all. They are now in the roster, in onboarding's CLI directory, and in the priority order the default pick walks (appended after the original seven).

### Improvements

- **Onboarding's machine step lists what this machine actually has** — the CLI block is a directory read from this machine's probe: the installed ones are listed, the rest are covered in a single sentence, and each explanation appears once, only while its own check is the one to act on.

### Bug Fixes

- **A human's first session launches on the CLI the machine actually has, not hardcoded claude** — the reward button "start your first session" sends no command, and the code resolving that default **never looked at the probe**, so it returned `claude --dangerously-skip-permissions` on every machine — on a box with only codex installed, the session opened straight into command-not-found. It now reuses the same pick that fills an agent's CLI. **An instance that has never received a probe report is unchanged** and keeps the old default.
- **One metadata row stored as invalid JSON no longer aborts the whole sprint lookup** — a single bad row broke both `close-sprint` and the nightly agile sweep instead of being skipped.

### Upgrade Notes (self-hosted)

- **No new environment variables in this release.**
- **This release adds one database migration**, `00073_add_pi_agent_cli` (sqlite and postgres), applied automatically at startup. It adds `pi` to the built-in CLI catalog.
- **Behaviour change — where the default command for a command-less session comes from.** It used to be `claude --dangerously-skip-permissions`, always. It is now the first of claude → codex → gemini → opencode → aider → copilot → qwen → kimi → pi that **your daemons report installed**. **An instance that has never received a probe report is unaffected** and keeps the old default.
- **Note the pick is instance-wide, not per-machine** — it is the union of what every daemon on the instance has ever reported, offline ones included. So if any machine on your instance has reported claude, the default stays claude even on a machine that does not have it. Single-machine self-hosted instances are where this fix actually changes the outcome.

---

## v0.131.0 (2026-08-10)

### New Features

- **A task can now say who it is for** — `assignee` existed as a field, but nothing read it as a relation and nothing checked it. There is now a first-class assignment: `GET /assignments` is the roster (each assignee with their most recent cards), `PUT /assignments/{task}` is an idempotent assign, `DELETE` cancels it. People and agents are the same kind of thing here — you assign your own `ud` exactly the way you assign a colleague. **Being assigned still grants no visibility**: a card you cannot open does not appear in your roster and still answers 404 to your reads.
- **`ud` can assign, and can tell you who a task is for** — `ud patch task <id> --assignee <name|uuid>`, `assignee:` in task frontmatter, and the four assignment commands (`ud get/describe/apply/delete assignment`, `--type human|agent`). A member is named the same way everywhere in the CLI — username, email, agent name or uuid — and an ambiguous name is refused rather than guessed at. `ud describe task` prints the display name; `-o apply` prints the id, so piping it back cannot go ambiguous later.
- **`ud send-input session <id> <text>` types text into a running session** — the backend has always accepted this, but the CLI had no verb for it, so it had to be hand-rolled as raw HTTP. The text is positional and joined with single spaces, so an unquoted invocation sends what it looks like it sends; a lone `-` reads stdin instead, for multi-line payloads shell quoting would mangle. `ud stop session` is untouched — each action on a session stays its own named verb.

### Improvements

- **The @ menu greys out whoever cannot open this card** — on a private card the menu listed every colleague at full strength, so picking one, writing the comment and pressing send was the first moment you learned the mention would be refused. The row is now dimmed and reads "needs sharing", in the same words the write itself uses. The person is still listed: someone vanishing on a private card cannot be told apart from someone who does not exist.
- **Signing in lands you on the last card you had open** — every entrance (password, GitHub, Google, personal-tier) now resolves to the same landing, the explorer docked beside your last task, instead of the AI chat. They had quietly drifted apart.
- **A scheduled backup now reports whether the backup actually worked** — the job reported success the moment the upload was handed to a background worker, and nothing ever read the outcome. On one instance that recorded 100 consecutive "successful" runs while the storage bucket had been refusing uploads for six days, and 14 days produced no object at all. Each run now reports the previous backup's settled outcome.
- **Empty states, onboarding and the secondary marketing pages follow one visual system** — solid fills, highlighter blocks, decorative icon squares and coloured status text are gone; emphasis is carried by rules, weight and underline.
- **Delivered prompts no longer carry the unsubscribe hint line** — agents were told how to leave a thread on every single message. The capability is unchanged; it is taught once instead of repeated.

### Bug Fixes

- **@mentioning someone who cannot read a task is refused, instead of delivering it to them** — the mention put the card title and the whole comment or note body into their notification feed, for a card every one of their reads answers 404 to. Reproduced across all six entrances (comment, reply, comment edit, note, note edit, description) on both SQLite and Postgres. The refusal names who was refused and what to do instead. Agents are unaffected — @-ing your own `ud` on your own private card keeps working.
- **Notifications no longer reach people who cannot read the card** — writing any user's id into `assignee` subscribed them to that card, and every later update then delivered the title and each field's before/after diff to them. `created_by` leaked the same way once a card was transferred or un-shared. Subscribers are now filtered by the same condition the reads themselves enforce.
- **A meaningless `assignee` value is refused instead of stored** — the field accepted anything it was handed, so `GET /todolist/{id}` could show an assignee that `GET /assignments` had no row for: two official reads, opposite answers, from one row. See the upgrade notes — this is a behaviour change.
- **Typing `@` in Quick Note or a task description no longer blanks the editor** — it threw `clis is not iterable` and unmounted the editor's whole React tree. The comment box was never affected, which is why it looked intermittent.
- **`GET /expense` returns the same order every time** — the list was built through a map and Go randomises that iteration, so ten consecutive calls produced ten different sequences of the same rows. Both clients re-sorted locally and hid it; with pagination a shifting order serves a row twice or not at all. The order is now newest-first by when the money left.
- **A symbolic link in an Obsidian vault is skipped, and says so** — following it created tasks from content outside the vault and wrote tracking frontmatter into files outside the tracking root. Skipped links are counted and named in `push` and `status`; a vault with none prints nothing.
- **`ud subscribe/unsubscribe --member` accepts usernames and emails**, not only agent names, and `--member <uuid>` no longer waits on (or fails with) the member lookups it does not need. A partial member list also no longer resolves an ambiguous name to whichever candidate happened to load.

### Upgrade Notes (self-hosted)

- **No new environment variables in this release.**
- **No new migrations in this release.**
- **Behaviour change — a bad `assignee` value now returns 400 where it returned 200.** Both write paths (`POST /todolist/:id` with `{assignee}` and `PUT /assignments/{task}`) now require the value to be a UUID that resolves to a live user. If you have a script that writes a placeholder, a stale id, or a non-UUID into `assignee`, it will start failing. Nothing that stored a real user's id is affected.
- **Behaviour change — who may be assigned is now decided by the card, not by the caller.** The relation path (`PUT /assignments/{task}`) requires the assignee to be someone the card is already visible to: its owner, the members of the group it is shared into, or the owner's own agents. The previous rule asked whether the *assigner* knew the assignee, which never established that the assignee could open the card. Assigning across a group boundary through the relation path is now refused; assigning a private card to your own agent is unaffected and is the case the rule is built around. **The field path (`POST /todolist/:id`) deliberately does NOT apply this membership check** — only the identity check above — so existing clients that assign across a boundary that way keep working.
- **Upgrade the CLI together with the backend.** The assignment guidance agents read at session start ships inside the `ud` binary itself — `ud describe skill` answers from the binary's own copy and never asks the server. A new backend with an old `ud` leaves agents reading the old guidance; a new `ud` against an old backend has agents following guidance whose endpoint does not exist yet.

---

## v0.130.0 (2026-08-07)

### New Features

- **Task search now looks inside your notes** — searching tasks matched the title and nothing else, while every piece of help text (`ud grep task --help`, the built-in skills, the API docs) promised it also covered descriptions and notes. A keyword that lived only in a note body found nothing, and the search reported zero results rather than an error, so there was no sign anything was wrong. Search now matches titles, descriptions and note bodies. What you are allowed to see is unchanged — this widens what matches a task, never which tasks you can reach.

### Improvements

- **A thread reply reaches a busy agent about five times sooner** — when an agent was mid-turn, a broadcast to its thread waited 30 seconds before being offered again. That wait is now 6 seconds.
- **Postgres instances get trigram indexes for the widened search** — on a 200k-note database the new note-body search goes from 658 ms to 7.6 ms. See the upgrade notes for what happens if your database role cannot install extensions.

### Bug Fixes

- **Stopping one session no longer stops a different one** — with two sessions open on the same task, stopping one could mark the *other* one exited while its window and agent kept running. The control plane then believed the task was free and put someone else on it, so two agents edited the same files. A stop now names the session that actually closed.
- **A stopped session's agent is actually stopped** — the stop signalled the terminal only, but the agent runs as a child of the shell we launch, so it routinely kept running with no terminal attached and nothing able to reach it. The whole process group is signalled now. Known gap: an agent inside a tmux-wrapped session lives under the tmux server and is still not reached.
- **Sessions now record the process they run**, shown by `ud describe session` — previously there was no link between a session and a process at all, which is what made a stray agent something you had to find by eyeballing `ps` and guessing.
- **Agent comment authors show their name, not a UUID** — comments written by an agent displayed a raw identifier in the task detail view and the thread view.

### Upgrade Notes (self-hosted)

- **No new environment variables in this release.**
- **Migrations `00071` and `00072` run at startup**, in both SQLite and Postgres.
- **`00071` adds trigram indexes on Postgres and needs the `pg_trgm` extension.** Creation is deliberately guarded: if your database role may not `CREATE EXTENSION`, the migration logs a warning and continues, and search stays correct but scans the notes table. It will not fail your boot. SQLite has no equivalent and skips this.
- **The session/process link applies to new sessions only.** `agent_pid` is `0` for every row that already exists and for every session started by an older daemon — only the daemon knows a pid and it cannot be asked about the past, so **there is no backfill**. The stop fixes above therefore take effect for sessions started *after* you upgrade, not for ones already running when you upgrade. Restart your daemon after upgrading.

---

## v0.129.0 (2026-08-05)

### New Features

**Shared tasks are finally visible to the people you shared them with**
- Sharing a task with a group did not reach anyone already signed in. Their session still carried the group list from the moment they logged in, so the task simply never appeared — no error, nothing to retry, and it stayed that way until they happened to sign in again.
- Group membership changes now reach sessions that are already open. This fix has been waiting since August 4th; this is the first release that carries it.

**Your built-in agents belong to you**
- The six built-in agents used to be constants inside the server, shared by everyone. Now each person gets their own copy, created the first time they enter their workspace.
- Because it is your own copy, you can edit it — change your `ud`'s prompt and the very next session you summon uses it. No redeploy, no restart.

**Agents can be members of a group**
- An agent can now be added to a group, and only its owner can put it there. A mention reaches your own agent, or one belonging to a group you are in.
- The group member list tells humans and agents apart, and each agent row says who maintains it.

**The @ menu was rebuilt around people**
- The menu now asks the server who is actually reachable rather than guessing, and every agent row says whose agent it is, grouped by owner.
- There is now one addressing space — people. An agent is a person. Links written against the retired `@session` scheme render as plain text.

**You can see which human is behind an agent's reply**
- A comment written by someone else's agent records who summoned it, and the reply says whose agent it is and whose permissions it ran with.
- Every prompt delivered to an agent now names who is speaking to it.

**Add group members by email or username**
- Group owners can add someone by exact email or username, straight from the Groups page.

**The notification panel is split in two**
- What needs you comes first, everything else after, with each notification tiered by how it reached you.

### Improvements

- **The sidebar's selected state colours the icon instead of painting a block behind it**, and clicking an open panel's entry now collapses it.
- **The language you register in is recorded as a fact about you.** Anyone without one gets the system default, which is English.
- **The server now states what it can do**, so clients stop inferring capabilities from version numbers — the Add Member entry point hides itself on a backend that cannot resolve an identifier.

### Bug Fixes

- **A group that does not exist now answers 404 instead of 500.**
- **The @ menu's result cap applies across all candidate types**, not separately within each, so one crowded category can no longer crowd out the rest.
- **A membership row whose user no longer exists is no longer shown as a member.** These rendered as blank-named entries in group member lists; they now disappear. See the upgrade note below.
- **The "not your bot" IM reply now explains how to fix it yourself** (`/link relink`) instead of just refusing.

### Upgrade Notes (self-hosted)

- **No new environment variables in this release.**

- **Sessions are signed out of one request when group membership changes.** From this release, changing a group's membership immediately invalidates tokens already issued to the affected accounts. The web app refreshes and replays automatically, so people browsing will not notice. The `ud` CLI and agent sessions get a single `401 AUTH_REQUIRED` and the command fails — **re-run the command and it succeeds.** This applies to the person making the change as well as the person being added.

- **Database migrations `00066`–`00070` run at startup.** Two of them cannot be cleanly undone:
  - **`00070` will refuse to roll back** on any instance where someone has deleted an agent and then created a new one with the same name. It stops with an error rather than discarding rows, so nothing is lost silently — but a human has to decide what happens to those soft-deleted rows before the rollback can proceed.
  - **`00068` writes the six built-in agents in as real rows.** Rolling the code back does not remove them.

- **Built-in agents are no longer created when the server boots.** They are created per person, the first time each one opens their workspace. A brand-new self-hosted install therefore has no built-in agent rows until its first user arrives — this is expected, not a failed migration.

- **Some group member lists will get shorter after upgrading.** Membership rows pointing at users that no longer exist stop being listed. On our own instance this removed 92 such rows across 38 groups; every one of them was already displaying as a blank name, and no named person or agent was affected. Yours may differ — the count is whatever `SELECT COUNT(*) FROM user_groups ug LEFT JOIN users u ON u.id = ug.user_id WHERE u.id IS NULL OR u.is_deleted = 1` returns before you upgrade.

---

## v0.128.0 (2026-08-03)

### New Features

**Calling Alfred is now just `Ctrl+A`**
- The quick input's summon key moved from `Cmd+/` to `Ctrl+A`, reachable with one hand. It only fires outside text inputs, so select-all inside a field is untouched.
- The Meet Alfred onboarding now teaches the new key.

**A bigger, calmer Alfred panel**
- Summoning no longer flashes a blank frame: the pre-warmed transcript shows instantly and refreshes silently in the background. Dark mode no longer flashes white on open.
- Surfaces grew — web dialog 760px, desktop panel 840×560 — and the transcript fills the window.
- The desktop panel is draggable and resizable, and remembers the bounds you gave it.

**`ud pull` starts new folders in vault layout**
- A first `ud pull` into a fresh folder now initializes a vault-layout root — one `.md` file per task, notes under `notes/`, a starter `.udignore` — same as `ud init`.
- The deprecated folder-per-task layout stays available via `ud pull --layout ud`; existing roots keep the layout they were created with.

### Improvements

**Daemon reconnects can no longer deadlock**
- After a network blip, a reconnecting daemon could be told "already connected" by a zombie stream, and both sides would believe each other forever — the daemon sat offline until someone forced it by hand.
- The server now always lets the newest connection take over, and the desktop client stops trusting "already connected": it retries with backoff and forces its way in on the second rejection.

**A restarting daemon cleans up its own ghosts**
- Daemon registration now sweeps that machine's provably-dead sessions (active records under an offline or heartbeat-stale daemon) to lost, so ghost sessions stop showing as running.

### Bug Fixes

- **The IM bot no longer sits at "Connecting…" while actually working.** A race between identity resolution and state tracking could permanently overwrite a healthy bot's status; reboots and token re-pastes replayed it. Fixed.
- **Ask AI in advanced query now says "AI provider unavailable"** when the configured provider is down, instead of "An unexpected error occurred".
- **Quoted-comment highlights are back** — no longer lost in hidden or deferred containers (mobile layout, long pages).
- **Typing Chinese/Japanese: confirming a candidate word with Enter no longer sends.** Alfred quick input, mention/slash menus, inline rename and quick-create all gained an IME-composition guard.

### Upgrade Notes (self-hosted)

- **No new environment variables and no database migrations in this release.**
- **The desktop app must be updated manually for the daemon-reconnect fix to fully take effect.** Half of the fix lives in the desktop app (the reconnect client). Once the backend is upgraded, old desktops already benefit from the server-side takeover, but the complete fix (backoff + auto-force) needs the new desktop build.

---

## v0.127.0 (2026-08-01)

### New Features

**Summon Alfred from anywhere**
- On the web, press `Cmd+/` and a quick-input box opens over whatever you were doing: type, send, and the message lands in your Alfred conversation without leaving the page.
- The desktop app gets a global hotkey — `Cmd/Ctrl+Shift+Space` by default — that summons a resident Alfred quick panel even while the app is in the background. The panel lives hidden rather than being built per press, so the input is there the instant you ask. Esc, clicking away, or pressing the hotkey again hides it.
- The hotkey is editable on the profile page. If the default is taken by another app, registration walks a fallback chain (`Control+Alt+Space`, then `Cmd/Ctrl+Shift+A`) and the settings page shows which one actually stuck.
- If Alfred replies while the panel is hidden, a system notification fires; clicking it brings the panel up. No notification while the panel is on screen — alerting you to something you are looking at is just noise.

**Threads have a door now — participants can leave**
- A subscriber bar under the thread header lists everyone in the conversation: members who wrote in it plus bound agent sessions, with exited participants grayed out.
- You can unsubscribe an agent from a thread (or pull it back in) right from the bar — for when a topic has moved on but keeps waking an agent that finished its part long ago. Changing someone else's subscription requires write access to the task.
- Agents learned the exit too: an agent done with its part can now leave a thread on its own instead of being dragged along by every later reply. Mentioning it again pulls it back in.
- CLI: `ud unsubscribe comment <id>` / `ud subscribe comment <id>` (add `--member` to act for an agent).

**Pick which CLI an agent runs on, per dispatch**
- Mention a CLI alongside the agent — `@my-agent @codex go do X` — and the session started for that message runs on the chosen CLI. It is a one-session choice: the agent's own config is untouched, and an already-running session keeps the CLI it started with; the request text still carries the `@codex` in the sender's own words, so the agent can answer that a running session cannot switch.

### Improvements

**Daemon restarts keep their identity**
- Shutting a daemon down now marks it offline instead of deleting its registration, so a restart comes back as the same daemon — no more orphaned duplicate daemon entries for mentions to be dispatched to.
- Shutdown releases the health port and PID file only after everything has actually stopped, closing the race where a rapid restart found the port free while the old process was still alive.
- A failed agent-session start now keeps its failure reason instead of having it overwritten by later status updates — a silently idle session now says why.

### Bug Fixes

- **Agent config reads are scoped to their owner.** One account could previously read agent configuration belonging to another; reads are now bounded to the requesting owner. (security fix)
- **Deleted the AI provider-test routes that spent the wrong user's key.** Testing a provider could bill an API key that did not belong to the tester; the routes are gone. (security fix)
- **The CLI no longer waits forever on an orphaned pipe.** Version reads and agent resolution now cap the wait instead of hanging.

### Upgrade Notes (self-hosted)

- **One migration (`00065`) runs when the new image starts.** It adds a `muted_at` column to session-thread bindings — the storage behind thread unsubscribe. Same startup-migration mechanism as previous releases.

---

## v0.126.0 (2026-07-31)

### New Features

**Public share links can accept drop-offs**
- A share link can now be marked **allow uploads** when you create it. Anyone holding the link can leave a file — plus one optional line of text — in the task behind it, with no account and no login.
- The two permissions are independent: a link can accept drops while handing nothing out. That is the safer configuration, and the one most people asking for "let them send me a file" actually want.
- Visitors never see what other visitors dropped. Drops are hidden from the public attachment list and from the public download endpoint; only the task owner sees them.
- Each link is capped at 20 files and 100 MB on top of your own storage quota, and the drop endpoints are rate limited per visitor per link.
- Instance owners get a kill switch: `feature.public_share.upload_enabled` in Admin > System Config, **off by default**, editable without a restart. It is separate from `feature.public_share.enabled`, so you can keep read-only sharing while refusing anonymous writes.

**Admins can reset a user's password**
- Admin > Users has a **Reset Password** action. It sets a new password for that account and takes effect immediately — for the case where somebody is locked out and the instance has no mail configured.

### Improvements

**First-run setup: you summon Alfred yourself**
- The "Meet Alfred" step used to post the greeting for you. Now it gives you a real comment box with the same `@`-mention autocomplete used everywhere else in the app, and the handshake starts when you press Send. Typing `@alfred` as plain text routes to nobody, so Send stays disabled until the message carries the actual mention link.
- The first machine conversation now ends with the agent writing what was discussed into a note, unasked, and showing it to you.

### Bug Fixes

**Public endpoints are rate limited, and the client IP behind a proxy is trustworthy first**
- `GET /share/code/:code` had no rate limit at all, so the space of currently-active 6-letter share codes was scannable at line speed — and a hit reads someone's shared task, notes and, when the link allows it, attachments. It now allows 20 requests per minute per client. Login (10/min) and register (5/min) are limited too: generous enough that retyping a password never trips it, tight enough that credential stuffing is not free. A throttled request gets `429` with `Retry-After`.
- The limit is keyed on the real client IP. The server previously trusted any `X-Forwarded-For` a caller typed, which would have let one forged header per request mint a fresh budget and made the limiter decoration. `UD_TRUSTED_PROXIES` now decides which proxies may set that header, defaulting to private and loopback ranges. **If your instance sits behind a public-IP CDN or platform edge, set that variable — see the Upgrade Notes; the default leaves these limits ineffective there.**

**The login page no longer explains a signup policy when it cannot reach the server at all**
- A server URL missing its `/api/v1` suffix produced "Signups are closed on this instance" and a collapsed Server Settings link — a confident claim about an instance the page had never reached. An unreachable backend now says so, Server Settings opens itself so the field you need is in front of you, and the signup claim is withheld until the server actually answers.
- The server URL field can be cleared (it used to snap back to the current value), the placeholder shows the right shape including `/api/v1`, and the hint appears only when the address is already wrong.

### Upgrade Notes (self-hosted)

- **Anonymous drop-off is off until you turn it on.** `feature.public_share.upload_enabled` defaults to off, so upgrading opens none of your existing links to writes — links created before this release carry the permission off. Turn it on in Admin > System Config; no restart needed.
- **New env var `UD_TRUSTED_PROXIES` — read this if anything public sits in front of your instance.** Leaving it unset means "trust private and loopback ranges", which is correct when the proxy is on the same host or the same Docker network (nginx, the all-in-one image) and correct bare-metal. **It is not enough behind a CDN or platform edge on a public IP** — Cloudflare, or a `*.onrender.com` service, which is fronted by Cloudflare. There the server treats the edge as an untrusted peer, so it keys rate limits on the edge's address instead of your visitor's, and that address rotates per request: the limits stop binding and your logs stop showing real client IPs. Name your proxy's ranges explicitly (`UD_TRUSTED_PROXIES=173.245.48.0/20,103.21.244.0/22,...`), or `*` to trust any proxy (gin's old behaviour — spoofable, but it does restore the real client IP behind a single trusted edge). `none` trusts nothing.
- **Two migrations (`00063`, `00064`) run when the new image starts.** They add the drop-off permission to share links and the table that records drops.

---

## v0.125.0 (2026-07-30)

### New Features

**`REGISTRATION_ENABLED` — decide whether strangers can create accounts on your instance**
- A new instance-level switch (env `REGISTRATION_ENABLED`, flag `--registration-enabled`). **The default is off**: on a fresh instance, nobody but the owner gets in.
- With it off, all three self-service signup paths are closed — the invite-code signup endpoint, first-time account creation through GitHub/Google login, and the Visitor button — each answering `403 AUTH_REGISTRATION_DISABLED`. The login page hides the signup and Visitor entries, so there is no button that leads nowhere.
- Accounts you create as the instance owner are unaffected: Admin > Users still works exactly as before.
- To open your instance to other people, set `REGISTRATION_ENABLED=true` and restart. The startup banner prints a `Signup:` line telling you whether signups are open or closed and which env var or flag decided it.
- `GET /auth/tier-info`, which is public, now includes `registration_enabled` — so a login page knows the answer before anyone signs in.

### Improvements

**Configuration values are read strictly, and startup tells you what it read**
- Every boolean and numeric setting accepts a wider vocabulary: `true/false`, `1/0`, `yes/no`, `on/off`, `enabled/disabled`, with surrounding whitespace trimmed.
- A value that cannot be read stops the boot with a message naming the variable, the value it was given, the spellings that are accepted, and how to get back to the default. One boot reports **every** problem it finds, so a half-wrong compose file is one fix rather than a restart per typo.
- A variable that is set but empty (`- FOO=` in compose) uses the default and now says so with a warning in the log.
- The ready banner names both the value **and where it came from** for the scheduler and for signups — `enabled (env CRON_ENABLED)`, `closed (default)`. When the scheduler is running it also reports how many enabled scheduled jobs this database holds, which is how you can tell a copy restored from a backup is about to act as that instance.

**Admin > System Config shows startup settings read-only, with their real running value**
- The four scheduler settings — `CRON_ENABLED`, `VISITOR_CLEANUP_ENABLED`, `VISITOR_CLEANUP_SCHEDULE`, `VISITOR_RETENTION_DAYS` — are decided once, when the process boots. The admin page now displays them read-only, showing the value actually in effect and the env var or flag that set it. Change them where they are owned: set the env var or flag, then restart.
- Other boot-time settings behave the same way, including the JWT secret, telemetry and license.

**The desktop app honours a `CRON_ENABLED` you set yourself**
- The scheduler still defaults to on in the desktop app. If you set `CRON_ENABLED` explicitly, that value is now respected — which is what you want when you point the desktop app at a database it did not create.

### Upgrade Notes (self-hosted)

- **If your instance relies on open signups, you now have to say so explicitly.** `REGISTRATION_ENABLED` defaults to **off**, so after upgrading, an instance that previously accepted public registration will refuse it — including GitHub/Google first-time login and the Visitor button — until you set `REGISTRATION_ENABLED=true` and restart. Nothing else about signup changed: with the switch on, the flow is identical to before.
- **A configuration value that cannot be read now stops the boot, instead of falling back to a default.** If your environment or compose file has a typo in a boolean or numeric setting (`CRON_ENABLED=flase`, `MAX_FILE_SIZE=10MB`), the container will refuse to start and name it. Worth a look at your env before you pull; the error message lists the accepted spellings and how to return to the default.
- **One migration (`00062`) runs automatically when the new image starts.** It clears stored values for the four scheduler settings that are now read-only. The values in effect come from your env vars and flags and are unchanged by this.

---

## v0.124.0 (2026-07-29)

### New Features

**First-run setup is three steps instead of five**
- Pick your language / Let this machine do the work / Meet Alfred. The separate "authorise hooks" step is gone, and Telegram is folded into the last step.
- Every "Next" checks before it lets you through: if something isn't done the page stays put, tells you exactly what is missing, and the button becomes "Skip anyway" — press it again to move on.
- When everything on a step is done, it gets out of your way entirely.

**The machine step sets this machine up for you**
- It installs the ud CLI and registers the daemon. The button only lights up once both are in place, and pressing it opens a plain workspace session on your own welcome card.
- The web app shows the same three steps, with the middle one explaining what the desktop app adds and where to get it.

**Hooks are installed and repaired at the start of every session, with your permission**
- Permission starts **off**. Nothing is written to your agent CLI's configuration until you turn it on, and you can toggle it any time in Profile.
- Once granted, every session start installs what's missing and upgrades what's outdated. If that fails, your session still starts.
- All hook installation in the desktop app is now delegated to the ud CLI, which also cleans up registrations left behind by the old installer.
- `ud hooks status --json` reports what is currently installed.

**codex joins Claude Code with workspace hook support**
- codex is the second agent CLI that can report live session status through a workspace hook.

**Kimi Code added as the eighth built-in agent CLI**
- This integration is written from Moonshot's published documentation and **has not been tested against the real CLI yet**. Treat it as unverified rather than supported.

### Bug Fixes

**The Markdown editor no longer rewrites your file**
- Saving in visual mode used to rewrite the whole document: raw HTML blocks were dropped entirely, footnotes were flattened into malformed links, and plain text lost its trailing newline.
- External `.md` files now open in source mode. Switching to visual mode first round-trips the document and tells you which syntax would be rewritten.
- A file is no longer marked unsaved the moment it opens.
- Closing a window with unsaved changes now asks first.
- Clicking a `task://` link in a standalone editor window no longer pushes it to a backend that isn't there, or loses your unsaved work.

**First-run setup can no longer get stuck on the last step**
- If the machine handshake timed out, the status stayed "pending" forever and the Finish button stayed greyed out, leaving Skip as the only way forward.

### Upgrade Notes (self-hosted)

- No manual action required. This release adds no environment variables and no system switches; one seed migration (adding Kimi Code to the built-in agent CLI list) runs automatically when the new image starts.
- Hook permission starts **off** for everyone, including existing users. If you were relying on the desktop app installing status hooks during first-run setup, turn it on in Profile or accept the prompt the next time you start a session.

---

## v0.123.0 (2026-07-29)

### New Features

**Alfred's chat starts a fresh thread every day**
- The chat transcript used to append to one comment thread forever — the first one reached nearly a thousand replies in three days, which made it slow to open and impossible to skim.
- A new thread now opens on each new day, in your own timezone, and the previous day's thread is closed off and stays readable where it is.

**Alfred keeps his own memory tidy**
- Two routine jobs — an hourly sweep and a nightly archive — now appear in your Scheduled Jobs the first time Alfred starts a session for you.
- They are ordinary scheduled jobs: edit them, disable them, or delete them. **A routine you delete is not recreated.**
- If you already wake Alfred on a schedule of your own, nothing is added — your arrangement is left alone.

**`ud describe wctx` is readable again**
- Notes are summarised instead of printed in full, and comment threads are listed as an index.
- A task with a long history no longer floods the terminal.

### Improvements

**macOS: the app opens without the unidentified-developer warning**
- The `.dmg` itself is now signed, notarised and stapled. Previously only the app inside it was, so macOS still showed the Gatekeeper warning on a freshly downloaded disk image. Auto-update checksums are recomputed after stapling, so updating is unaffected.

**Possession pages redesigned** — a wide-screen layout in the same ink language as the iOS app.

**Login page restyled** to match the rest of the app.

### Bug Fixes

- HTML attachments that store anything locally — bento decks, small self-contained web apps — no longer fail to open in the browser with "The operation is insecure". The preview now provides its own in-memory storage.
- The CLI daemon writes its pending-prompt timestamp in a format the status hook can read, so an installed hook actually reports.
- The CLI daemon confirms a prompt was delivered before submitting it, fixing occasional prompts that were silently dropped.

### Upgrade Notes (self-hosted)

- **No manual steps.** This release adds no environment variables and no system switches.
- One additive database migration runs automatically when the new image starts: a column on `im_conversations` recording which day the current chat thread was opened. Existing conversations carry an empty value by design — an unknown day can never equal today, so the next message simply opens that day's thread.

---

## v0.122.0 (2026-07-28)

### Critical Fix

**Reloading the page after finishing onboarding blanked the whole app**
- Once you completed or skipped first-run onboarding, a page reload left every screen empty — the app shell itself failed to render.
- This hit everyone who had been through onboarding. **Upgrading is recommended for all users.**

### New Features

**First-run onboarding: a real handshake with Alfred**
- Onboarding opens a session on your machine and waits for Alfred to actually reply before letting you continue, showing waiting / replied / timed-out states instead of hanging silently.
- Progress is recorded per segment, so reopening onboarding resumes where you left off.
- The wizard is a fixed size and scrolls its own content.

**Per-agent CLI and model arguments**
- Each agent can choose which agent CLI it runs (Claude Code, Codex, Gemini, …).
- Extra arguments can be appended per agent, for example `--model opus`.

**Agent CLI availability at a glance**
- The desktop app probes which agent CLIs are installed on the machine and reports them.
- The web UI shows availability with version numbers, and an install command for the ones that are missing.

**Session terminal output survives the session**
- The tail of a session's terminal output is retained, so you can still read what happened after the session is gone.

**Telegram group on the contact page**
- The contact page now links the Telegram group; the documentation site's contact page was rewritten to match the homepage style.

**Alfred takes on secretary duties**
- To-dos, calendar and reminders are now part of Alfred's routine.
- Alfred requires an acknowledgement when dispatching work, and reads the terminal before judging a session's state.

### Bug Fixes

- Item photos never loaded (the photo URL was always empty) — they now display correctly.
- "Reset to default" on an agent now also clears its extra CLI arguments.
- Onboarding no longer stalls at "Starting a session on this machine…", and the handshake timeout message no longer contradicts what actually happened.
- Fixed occasional onboarding runs where the prompt was never delivered and Alfred never replied.
- Sessions in the `lost` state can now be stopped, so orphaned processes can be reaped.
- Fixed the CLI daemon showing healthy registration while its SSE connection failed with 401.

### Upgrade Notes (self-hosted)

- No manual action required. This release adds no environment variables and no system switches; its two database changes (additive column and table creation, all with defaults) run automatically when the new image starts.

---

## v0.121.0 (2026-07-27)

### New Features

**Bring your own Telegram bot — for every user**
- Connect your own bot in Profile → Messenger: create one with @BotFather, paste the token, and message your bot to link.
- Your bot answers only you — messages from any other Telegram account are refused, and link codes can only be redeemed by the bot's owner.
- Multi-user messaging opens with this release: it is no longer limited to the instance owner.

**My-Alfred card**
- Profile gains a status card for your Alfred, and first-run onboarding gains a Telegram step.

**Your own daemon comes first**
- Session dispatch prefers a daemon you registered over shared ones.
- If your daemon is offline, you get a receipt telling you exactly how to bring it back instead of silence.

**Desktop: missing agent CLI detection & install guidance**
- If an agent CLI such as Claude Code is not installed, the terminal shows install guidance in place.
- A new zombie-session watchdog kills and reports agent sessions that produce no output.

**Desktop: configurable backend data directory**
- Keep your data in a directory of your choice (a synced folder, for example); the database switches to a single-file journal mode that is safe for sync.

**CLI: `ud stop session` as a first-class verb**
- Plus `ud describe session --tail N` to view the tail of a session, a LAST-SEEN column in the session list, and more accurate daemon liveness detection.

### Bug Fixes

- Fixed the desktop app failing to launch agent sessions on Intel Macs (posix_spawnp error).
- Editing code-owned fields of builtin agents now fails with a clear message naming the field, instead of silently dropping the edit.
- Admin system config values can now be cleared to empty.

### Upgrade Notes (self-hosted)

- The instance-wide `TELEGRAM_BOT_TOKEN` is removed in favor of per-user bots. Operators should set `UD_ENCRYPTION_KEY` to encrypt stored bot tokens. **Correction (2026-07-27): an existing token does _not_ migrate automatically** — this note first said it did. Save your token, set the key, upgrade, re-register it in Profile → Messenger, then restart once more so existing conversations are reattached. Until that last restart the bridge looks healthy but silently drops replies to old conversations. Full procedure: [Upgrading an instance that used the old shared bot](/docs/self-deployment#upgrading-an-instance-that-used-the-old-shared-bot).
- New multi-user messaging switch `im.multi_user_enabled` (system config, default off); once enabled, every user on the instance can connect their own bot.

---

## v0.120.0 (2026-07-25)

### New Features

**Meet Alfred — a built-in butler agent for every workspace**
- Every workspace now comes with Alfred, a butler who dispatches work to the right agents and keeps track of it, remembers your preferences, and files the quick notes you toss at him.
- Talk to him by mentioning `@alfred` in any comment. He supports scheduled wake-ups (a morning brief, for example) and survives daemon reconnects.

**Chat with Alfred from Telegram**
- New Telegram messenger channel: bind your account in Profile → Messenger (generate a one-time code, then send `/link CODE` to the bot) and talk to Alfred from your phone.
- Agent replies mirror back to Telegram, so a conversation started in the app continues in chat.
- Self-host operators enable it with the `TELEGRAM_BOT_TOKEN` env var — see the configuration reference.
  - *Since v0.121.0: replaced by BYO bots. There is no instance-wide bot token any more — each user connects their own bot in Profile → Messenger, and the operator sets `UD_ENCRYPTION_KEY` instead. An existing token must be re-registered by hand on upgrade — see the [upgrade procedure](/docs/self-deployment#upgrading-an-instance-that-used-the-old-shared-bot).*

**Redesigned first-run onboarding**
- A 4-step wizard walks you through language, workspace status, registering this machine as a daemon, and meeting Alfred with optional Telegram binding.
  - *Since v0.121.0: five steps — connecting your own Telegram bot is now its own step after daemon registration.*
- Daemon registration is one click in the desktop app — which also detects installed agent CLIs like Claude Code and Codex — and guided commands in the browser. Every step is skippable.

### Improvements

- Profile has a new Messenger section for managing IM bindings — generate a code, list them, unlink — and tells you whether the server has a bot configured.
  - *Since v0.121.0: the section is where you connect your own bot, and it reports that bot's own health rather than the server's.*
- The Conversations tab now uses the Inbox icon, matching iOS.
- Download links now point to oatnil.com/download; the /subscribe page is retired.

### Bug Fixes

- Fixed a request storm on the Kanban page for fresh accounts with zero boards.
- Admin system config now surfaces the finance category (base currency and exchange rates).

---

## v0.119.0 (2026-07-25)

### New Features

**Self-host without Docker — npm bare-metal install**
- `npm install -g @oatnil/ud-server @oatnil/ud` now gives you the complete udctl stack: the server binary ships with the web UI built in.
- One command starts the full site: `ud-server -host-domain http://localhost:8080 -data-path ./data` — then log in from the browser. No Docker required.

**Clear startup banner for self-hosted servers**
- On boot the server prints a ready banner with the login URL and the initial account credentials, so first-run setup no longer requires digging through logs.
- Configuration problems (like a missing `ADMIN_EMAIL` on Pro/Max tier) now stop the server at startup with a prominent error banner instead of booting into a broken state.

**Manage possessions from the CLI**
- New `ud` possession commands: get/describe/apply/delete plus `acquire`, `dispose`, and `share`.

### Improvements

- All Docker images (all-in-one and split backend/frontend) are now published for arm64 as well as amd64 — Apple Silicon and ARM servers can pull natively.

### Bug Fixes

- Expense and income timestamps are now stored as UTC instants, fixing entries that could shift a day across timezones.
- Receipt scanning now rejects images that aren't receipts and reads the date printed on the receipt instead of assuming today.
- AI tasks abandoned mid-processing are now marked failed instead of silently disappearing.
- The homepage "onboard your agent" flow now copies the correct GitHub raw URL.

### Upgrade Notes (self-hosted)

- Personal tier: the account password is now controlled by the `PERSONAL_TIER_PASSWORD` env var and can no longer be changed in-app — this keeps the desktop Start auto-login in sync. Set the env var to change it.

---

## v0.118.1 (2026-07-23)

### Improvements

**Agents now know who is talking to them**
- When an agent is triggered by a mention, session message, or broadcast, its trigger prompt now names the sender (shown as `User @name` / `Agent @name`).
- The agent's reply is addressed to the right person instead of a generic "a user", so multi-agent and mention conversations stay clear about who said what.

---

## v0.118.0 (2026-07-23)

### New Features

**Create a possession straight from an expense**
- The expense detail view has a new "Create possession" action.
- It opens the possession form pre-filled from that expense, so a purchase becomes a tracked possession in one step.
- The expense itself is never modified — a new possession is created and linked back to it.

**"Onboard your agent to udctl" button on the homepage**
- One click copies a single line you can paste into any AI agent.
- The agent reads the setup instructions itself, installs the CLI, and connects to your workspace.

**`ud describe skill <name> -o content`**
- Prints a skill's body with no metadata header.
- Redirect it into a `SKILL.md` file, or pipe it straight to an agent.

### Improvements

**Agent sessions can recover their own identity**
- When a first mention's setup message failed to land, the session ran on with no identity at all.
- Every follow-up mention and reply now tells the session to load its agent settings.

### Bug Fixes

**The Skills page copy buttons handed out a dead command**
- They copied `ud prompt <name>`, which was removed from the CLI, so pasting it just errored.
- Every copy command and in-app doc now points at `ud describe skill`.

**The web app was stuck on an old build**
- The frontend build had been failing on out-of-memory since 0.117.1, leaving ud.oatnil.com serving the 0.117.0 bundle.
- Fixed, so the web app updates again.

---

## v0.117.1 (2026-07-21)

### Bug Fixes

**Possession dates were saved one day off outside UTC**
- Acquisition and disposal dates were stored as the previous day (east of UTC) or the next day (west of UTC).
- That made holding days and daily cost wrong — at UTC+8 the daily cost showed as roughly half the real figure, and the error was silent because a halved number still looks plausible.
- The date you pick is now recorded exactly as picked.

### Upgrade Notes

- Possessions created before this fix keep the date they were saved with; holding periods are not recomputed automatically. If a possession's daily cost looks wrong, re-pick its acquisition date to correct it.

---

## v0.117.0 (2026-07-21)

### New Features

**Possessions — track the things you own and what they cost you per day**
- New Possessions module for physical items: record what you paid, when you got it, and see the running daily cost of ownership.
- Full lifecycle: wish -> in service -> retired / sold / lost. Costs are derived live, so the daily figure is always current without any bookkeeping.
- Disposing of an item as "sold" can book the proceeds straight into Income.
- Outliving its expected lifespan reads as "Target reached", not an overspend warning — more days than you planned for is the good outcome.
- Possessions appear in the Explorer tree and in the sidebar's finance group.
- A cost too small to show at two decimals is stated as a monthly figure rather than displayed as "0.00 a day".

**Multi-currency accounts**
- Account totals are now reported exactly, per currency. Balances in different currencies are no longer added together into a meaningless number.
- Optionally roll everything up into one display currency of your choice, using the exchange rates configured in system settings.
- The dashboard, trend chart and account list show a single combined figure only when that figure is honest — otherwise they show a per-currency breakdown.
- When a roll-up can't include everything, the app names the currencies it left out instead of quietly understating your total.
- Currency is chosen from a picker when creating an account, not typed.

### Improvements
- The Income module is complete: dedicated list page, route and summary.
- Summaries and cash-flow figures are currency-aware throughout.
- The currency breakdown is ordered by what each holding is actually worth when rates are available, instead of by raw amount.
- Clearer messaging when a conversion isn't available, naming the specific currency that lacks a rate rather than giving one generic message.
- Fewer redundant success toasts on actions that already update instantly.

### Bug Fixes
- Expenses inside a budget shared with a group are now visible to group members. Previously only per-user shares worked, so members saw the budget but none of its expenses.
- Fixed authorization gaps in group-shared expenses and income.
- Opening an account with a balance of 0 works. It was rejected as "Invalid format" while editing an existing account to 0 succeeded.
- Amounts too small to store are now refused instead of being silently saved as 0.
- The budget and off-budget parts of a converted total now add up to the total.
- Holdings worth something but less than 0.01 show "< 0.01" instead of 0.
- A malformed currency code in a request is rejected rather than ignored.

### Upgrade Notes
- Account currency is now restricted to active ISO-4217 codes at creation time. Existing accounts are unaffected and no migration is needed. Self-hosted users who tracked points, tokens or local scrip as an account currency can no longer create accounts with custom codes.
- Rolling everything up into a single currency relies on exchange rates in system settings, which is a Pro feature. Personal tier continues to get the exact per-currency breakdown.

---

## v0.116.0 (2026-07-20)

### New Features

- **Spreadsheet-style paste in tables** — Paste multi-cell data from Google Sheets, Excel, or CSV directly at any cell: rows and columns expand from where you point, and multi-line values are parsed correctly.
- **Full-page Conversations view** — Browse all your comment threads in a dedicated page with the thread list on the left and the conversation on the right.
- **Pop-out conversation windows** — Open any conversation thread in its own standalone window with the new pop-out icon.

### Improvements

- **Terminal zoom controls** — Workspace terminal zoom controls are now a translucent floating overlay, leaving the whole pane for your output.
- **Read-only terminals fill the pane** — Read-only terminals now scale to fill the pane and follow external terminal resizes.
- **Conversation filters wrap** — Filter chips wrap onto multiple lines instead of hiding in a horizontal scroll.
- **Conversations open faster** — Expanding conversations auto-opens the top thread and preloads the next page of threads.

### Bug Fixes

- **Table editing** — Typing to edit a cell no longer loses the first character; cutting or deleting a selection is now a single undo step; CSV delimiter detection and markdown escaping are more robust.
- **AI Chat layout** — Long message content no longer overflows the chat panel.
- **Resource deletion** — Deleting an uploaded file now removes it from your configured storage provider.

---

## v0.115.0 (2026-07-18)

### New Features

- **Zero-config agile sprints** — Boards now support Scrum-style sprints with no setup: create your first sprint from the new Backlog page and sprint tooling lights up automatically.
- **Backlog page** — Plan work in a dedicated backlog: sprint sections, drag tasks into a sprint, and quick-create tasks in place.
- **Sprint scope bar on the board** — A scope bar on the kanban board focuses the view on the active sprint with one click.
- **Reports: burndown & velocity** — A new Reports tab charts sprint burndown and team velocity, powered by daily automatic snapshots.
- **Sprint ceremonies** — Start a sprint with date presets; complete it with a closing dialog that rolls unfinished tasks into the next sprint and produces an itemized retro summary.
- **Risk alerts & WIP warnings** — The board warns when a column exceeds its WIP limit, and at-risk sprint tasks automatically receive a risk-alert comment.
- **Jira-style named views** — Board / Backlog / Gantt view tabs are unified across board pages, with a shared header and a board switcher everywhere.
- **Agile fields on tasks** — Tasks gain built-in agile fields (like their sprint), editable in the task detail and usable in board queries.
- **CLI sprint management** — `ud sprint close` completes a sprint with rollover from the terminal; `ud patch task --set` patches task metadata (including JSON arrays/objects); plus a built-in agile skill and cook recipes.

### Improvements

- **More compact board layout** — Tabs move inline with the header, sprint scope merges into the filter bar, and the Gantt header collapses to a single row — more room for your tasks.
- **Flexible dates when creating tasks** — Task creation (API and CLI) now accepts relaxed date formats.
- **Sprint title links to its task** — Sprint section titles open the sprint's task detail, where its dates can be edited.

### Bug Fixes

- **Directed agent replies stay in their thread** — Replies addressed to a specific session no longer broadcast to other bound sessions.
- **Agent startup failures are reported** — When an agent session fails to initialize, the error is now replied into the comment thread that triggered it.
- **Custom field types display correctly** — Field types and option sources now show proper labels.
- **Reports & backlog respect the board scope** — Backlog, sprint lists, and progress queries follow the board's scope, and Reports resets the selected sprint when you switch boards.

---

## v0.114.0 (2026-07-18)

### New Features

- **Obsidian-style vault layout for CLI sync** — `ud init` now creates a vault layout by default: tasks live as plain Markdown files and notes materialize into a visible `notes/` folder, so your whole checkout works directly as an Obsidian vault.
- **Wikilink translation** — `[[wikilinks]]` in your vault files are converted to ud task links on push and back to wikilinks on pull, so links keep working on both sides.
- **File names with spaces and special characters** — Synced paths now allow spaces and most special characters; only characters your filesystem itself forbids are rejected.
- **Fetch attachments on pull** — `ud pull --fetch-attachments` downloads task attachments into your vault.
- **Migrate existing checkouts** — `ud migrate-layout` converts an existing ud-layout checkout to the new vault layout in place.

### Bug Fixes

- **Your own edits are no longer flagged as conflicts** — Sync no longer reports conflicts for changes you just pushed, and timestamp comparison now uses full nanosecond precision.
- **Dotfiles sync correctly** — Dotfile resources (e.g. `.gitignore`) are materialized verbatim on pull, with sensible names when deduplication is needed.
- **Pull reconciles identical untracked files** — Pulling over an untracked local file with identical content now adopts it into tracking instead of failing.

---

## v0.113.0 (2026-07-16)

### New Features

- **LaTeX math in the editor and viewer** — Write math formulas anywhere: use inline math or insert a math block from the slash menu, and see them rendered beautifully with KaTeX in both edit and view modes — including AI chat responses.
- **Personal global instructions for AI agents** — Define your own global instructions once, and every AI agent session you start will follow them automatically.

### Improvements

- **Zoom controls in the terminal viewer** — The read-only terminal view now has +/- zoom buttons, making long output readable on small and mobile screens.
- **Terminal output keeps its original layout** — Long lines in the read-only terminal no longer wrap unexpectedly; the view sizes itself to the content.
- **Cleaner site header** — The public site header navigation has been simplified.

---

## v0.112.1 (2026-07-15)

### Improvements

- **AI agent sessions no longer stall on interactive prompts** — Agent sessions now run to completion autonomously instead of pausing to wait for user input.

### Bug Fixes

- **Budgets and expenses display in their own currency** — Budgets and expenses now render in their own currency instead of a single global currency.
- **In-app markdown links navigate correctly** — Markdown links inside the app now route through the in-app router everywhere instead of breaking navigation.
- **AI chat settings link goes to AI settings** — The settings link in AI chat now navigates directly to the AI settings section.

---

## v0.112.0 (2026-07-14)

### New Features

- **Fullscreen image lightbox in conversations** — Click any image in a conversation to open it in a fullscreen viewer, then pan and zoom to inspect the details.

### Improvements

- **The ud assistant now orchestrates your whole team** — Your default ud agent now acts as a root manager over all top-level team leads, coordinating work across teams instead of operating in isolation.
- **Clearer CLI daemon feedback** — `ud` daemon start now reports real success or failure from the captured output instead of silently swallowing errors.

---

## v0.111.0 (2026-07-12)

### Improvements

- **Smarter agent team delegation** — Team leads now delegate to specialists through their AI tool's built-in subagent capability by default: run `ud describe agent <name> -o prompt` to get a ready-to-inject identity prompt (persona, skills, working constraints) and spawn the specialist as a subagent, with results reported right back in the thread. @mention delegation remains for specialists on other machines and long-running background work, and members that can only be reached remotely are now clearly marked in the team roster. Leads are also guided to delegate rather than do everything themselves, staying focused on coordination and review.

---

## v0.110.0 (2026-07-11)

### New Features

- **Running badge focuses its window** — Clicking a workspace's Running badge now brings the already-open workspace window to the front when it's on the same computer, instead of doing nothing.
- **Stuck workspace launches are detected** — Workspace sessions that never start are now failed automatically after a timeout, with a notification posted back into the task thread — no more sessions silently stuck on "starting".

### Improvements

- **Faster terminal reconnects** — Reopening a workspace terminal now restores the screen from a snapshot instead of replaying the entire output history, making reconnects faster and cleaner.
- **Sharper terminal rendering** — The terminal now uses WebGL rendering with more accurate font-size fitting and correct raw output display.

### Bug Fixes

- **Workspace launches without a project folder** — When no working directory is configured, a dedicated sandbox folder is now created automatically instead of the session failing to start.
- **Stray "~" folder** — Fixed the desktop app creating a literal `~` folder inside the project directory when setting up workspace hooks.
- **Conversation previews** — The conversations sidebar now previews the latest reply in a thread, not an older message.

---

## v0.109.0 (2026-07-08)

### Improvements

- **Copy commands everywhere in Markdown** — Copy as rich text, copy as Markdown, and copy Markdown link are now available in every Markdown editor — task and note descriptions, expense/income/account notes, and the kanban preview — not just the task detail view.
- **Cleaner Kanban toolbar** — The board header is now a minimal, unified toolbar: quick icon actions stay visible while everything else folds into an overflow menu, with a single responsive layout for mobile and desktop.
- **Smarter built-in `@ud` agent** — The default `@ud` AI agent now acts as an orchestrator: it understands the full agent roster, clarifies with you, then delegates work to specialist agents instead of doing everything itself.

---

## v0.108.0 (2026-07-08)

### Security

- Fixed a SQL-injection vulnerability in Advanced Search where a specially crafted custom-field name could be injected into the underlying query.

### New Features

- **Unified search bar** — Advanced Search is now a single query bar with three modes: **Filters** (visual chips), **Query** (SQL-like), and **Ask AI** (describe what you want). Filters apply instantly as you add or remove them, switching between Filters and Query keeps your work intact, and a live validity indicator shows when your query is ready.
- **Filter Kanban columns by more fields** — board columns can now match on **Title**, **Description**, and other fields (not just Status and Tags), including a new "contains all tags" option. The column editor shows a live preview of the generated query plus a wildcard hint for pattern matching.

### Improvements

- Kanban: filtering a column by a read-only field (like Title) no longer risks overwriting that field when a card is dropped into the column.

### Bug Fixes

- Fixed terminal (tty) alignment and resizing on the task detail page.

---

## v0.107.0 (2026-07-06)

### New Features

- **Agent Teams** — organize your AI agents into teams with a lead and specialist members. Each member gets a "when to delegate here" note, and that roster is injected into the lead's session so it automatically knows who to hand work off to. Teams nest to form a delegation hierarchy. Manage them in the new **Agents** hub (Agents · Teams · Skills tabs), or from the `ud` CLI (`ud apply` / `ud get agent-team`).
- **Copy as Rich Text** — right-click a task, or its description, to copy it as rich text for pasting into other apps.

### Improvements

- Comment threads: resolving a thread now offers **resolve + mark done + terminate** in place of the old resolve + delete.
- File explorer: a resource attached to a task now appears co-located with that task.

---

## v0.106.0 (2026-07-06)

### New Features

- Pasted images stay tidy — pasting or inserting an image now routes it to a dedicated `/system/pasted-image/` folder instead of cluttering your file explorer root
- Smarter workspace daemon selection — workspace sessions now prefer and reuse your last-used daemon instead of always grabbing the first online one

### Bug Fixes

- AI chat: failed tool steps now clearly show an error state instead of incorrectly rendering as a green "done"; a clear notice appears when a tool loop reaches its iteration limit
- AI chat: long messages in enlarged mode are now centered at a comfortable line width for easier reading
- Workspace: session control buttons no longer get clipped in short or narrow panes

---

## v0.105.0 (2026-07-05)

### New Features

- CLI: new `stop-workspace-session` command to actually terminate a running agent session (not just mark its status)

### Improvements

- Agent sessions now fall back to a default workspace project — when no working directory is configured, sessions run in a dedicated "Default" project so every session gets a real, listed working directory
- When an @agent mention can't start a session (e.g. no agent daemon is online), you now get a clear error reply in the thread instead of the mention silently doing nothing

### Bug Fixes

- Fixed garbled text in read-only terminal views when a workspace session was resized — all viewers now re-apply the new size immediately
- Fixed the task explorer not reflecting status, path, or tag changes after a refresh
- Fixed the Claude Code status indicator showing "idle" while background subagents were still running

---

## v0.104.0 (2026-07-05)

### Improvements

- The markdown editor's popup edit mode has been removed — zen mode (full-screen editing) is now the only way to edit
- Task detail page: better edit-mode affordances, onboarding no longer blocks usage on failure, and the outline now supports grouping
- Task detail page: error states support retry, empty fields can be edited with a single click, and dialogs are more accessible
- Previously hardcoded text in the editor is now properly localized

### Bug Fixes

- Fixed some screens showing raw translation keys instead of proper text
- Fixed the markdown editor sometimes losing unsaved content
- Fixed unsafe link protocols not being filtered in editor links
- Fixed new workspace session windows covering the currently focused window

---

## v0.103.0 (2026-07-04)

### New Features

- Workspace session windows now open in the background — click the status indicator to bring a window into focus
- Click a workspace session title to preview its associated task in a popup

### Improvements

- The workspace group-by toggle now uses icons with tooltip hints
- The compose agent picker supports keyboard navigation, and your draft is kept when switching recipients
- Read-only terminals are now scrollable and support text copying

### Bug Fixes

- Quick-note mention tasks no longer duplicate content across the title, description, and comment

---

## v0.102.0 (2026-07-04)

### New Features

- Responsive mobile layout for the workspaces page — drill down from the session list into the detail view on small screens
- Group workspace sessions by agent or daemon — your group-by choice is remembered
- Stop a session directly from the workspaces sidebar — a stop button appears when hovering a session
- Read-only terminal viewing now scales to fit your window, and the terminal resizes to match the viewer
- The workspace sidebar remembers its collapsed state across sessions
- CLI: `ud apply --dry-run` previews board changes before applying, and board columns round-trip losslessly through export and apply

### Improvements

- Sending input to a remote workspace session now requires Cmd/Ctrl+Enter, preventing accidental sends
- The conversation and explorer sidebars are now mutually exclusive — opening one closes the other

### Bug Fixes

- The workspace working directory is validated before the terminal spawns — an invalid path now shows a clear error instead of a black terminal
- Options chosen in the Run dialog are now honored when generating the workspace session prompt
- Removed a stale keyboard-shortcut hint from the workspace session input placeholder

---

## v0.101.1 (2026-07-03)

### Bug Fixes

- Fixed the backend failing to start when applying the v0.101.0 database migrations (affected self-hosted Docker images and binaries; desktop apps and the CLI were not affected)

---

## v0.101.0 (2026-07-03)

### New Features

- New `ud init` command — bind an existing local folder to a virtual path and publish it with `ud push`; tracking folders are now bound to the path they were pulled from (git-clone style), so `ud pull` with no arguments incrementally syncs everything tracked
- Start a workspace session without picking an existing task — the redesigned prompt-first Run dialog puts your prompt first and collapses settings into a summary line
- Workspace sessions are now grouped by working directory, and the concurrent-workspace limit has been removed entirely
- Gemini, GitHub Copilot, and Qwen are now available as built-in agents for local workspace sessions
- Dataflow is now fully translated into Chinese and English

### Improvements

- Much faster resource lists — download links are now cached and included in list responses, removing a request per resource
- Dataflow visual refresh — flat nodes, orthogonal edges, outlined groups, and smoother dragging without canvas-wide re-renders
- Conversations now live in the sidebar panel; the separate full-page view has been removed

### Bug Fixes

- Explorer: the drag-and-drop target highlight is now visible and stays steady while dragging over folders
- Dataflow: fixed undo tracking and data corruption on rename/duplicate/delete, jumping icon-node anchors, and pipe rendering from any handle direction
- Workspace: terminal history no longer renders twice, and the Run dialog no longer clips input focus rings
- Fixed duplicate folders appearing when pulling or pushing paths with inconsistent formatting

### Upgrade Notes

- The old local-sync feature has been removed from the app, desktop, CLI, and backend — use the new tracking-folder workflow instead (`ud pull` a path into a folder, edit, `ud push`). Old v1 `tracking.json` folders are no longer recognized; re-pull them with the current CLI

---

## v0.100.0 (2026-07-02)

### New Features

- New `ud pull`, `ud push`, and `ud status` CLI commands — sync tasks, notes, and resources between local files and the server, git-style: pull server content into a folder, edit locally, check changes with `ud status`, then push them back
- Comment conversations now have a Resolve & Delete Task button in the header — close a discussion and remove its comment task in one click

### Improvements

- Workspace sessions that fail to start now show the actual error from the daemon instead of failing silently

---

## v0.99.29 (2026-06-29)

### Improvements

- Workspace session detail now shows a read-only live terminal view instead of notes
- Faster task lists — notes and share links are now batch-loaded, removing redundant lookups
- Faster CLI task browsing — `ud tree` and hierarchy views now use dedicated, lighter endpoints

### Bug Fixes

- Workspace terminal: initial output is now buffered until the view is ready, so you no longer miss the first lines
- Fixed access to task tree and hierarchy views that were previously blocked

### Upgrade Notes (self-hosted)

- `HOST_DOMAIN` is now required at startup — set it in your deployment configuration or the backend will not start

---

## v0.99.28 (2026-06-28)

### New Features

- Workspaces, redesigned — Active Sessions now use a full-height master–detail layout at /workspaces, with sub-navigation showing live session-count pills and a more inviting empty state with a clear "New Session" action
- Smoother onboarding — after you pick a language, udctl seeds a welcome board and opens a maximized Quick Note so you can start right away
- System-wide storage limit — admins can now set a total storage volume cap across all users from Admin → Storage, alongside the per-file and per-user limits
- Desktop apps now offer to install the ud CLI for you when you launch a local workspace without it

### Improvements

- Refined the sidebar app rail with a lighter, more consistent line style
- The homepage "Try Now" button now jumps straight to a full-screen loading page with clear feedback

### Bug Fixes

- The admin Max File Size setting now takes effect immediately for all users
- Workspace session controls (stop, screenshot, send input) now reliably target the exact session instead of the whole task
- Follow-up mention prompts now submit correctly in desktop workspaces
- Task detail now shows a skeleton placeholder instead of a brief "Invalid Date"
- Opening the explorer no longer clobbers loaded task content
- Removed a redundant "Run" button from the empty session list

---

## v0.99.27 (2026-06-27)

### New Features

- Video files now play directly on the resource detail page with full playback controls (play, timeline, volume, fullscreen) — videos no longer show "preview not available"

### Improvements

- Simplified the desktop app's update check to a single "Check for Updates" button: it tells you whether you're up to date or offers a Download button for a new version. The best download mirror is now chosen automatically, and a startup crash tied to the updater has been fixed
- Clearer error messages when a file can't be previewed or downloaded — you now see the specific reason (file missing, link expired, storage unavailable) instead of a generic "file not found"

---

## v0.99.26 (2026-06-26)

### Bug Fixes

- Fixed a startup issue where the desktop app could fail to launch with "Backend failed to start within 30s"; the backend now starts reliably

### Improvements

- The desktop app now asks your permission before adding Claude Code hooks to your projects (for real-time workspace status). Choose during onboarding, or toggle anytime in Profile → CLI. Nothing is written to your Claude Code config unless you allow it

---

## v0.99.25 (2026-06-21)

### New Features

- Explorer: Highlight active task in sidebar
- CLI: Added `path` as a queryable built-in field in `ud query`
- Skills now browsable in explorer API

### Bug Fixes

- Fixed large file (MP4) upload timeout in `ud sync resources`
- Fixed infinite loop when agent reply contains self-mention in comment threads
- Fixed empty state flash during task detail page reload

---

## v0.99.24 (2026-06-19)

### New Features

- CLI: Added `ud share` and `ud unshare` commands for managing group sharing on tasks, budgets, expenses, incomes, and accounts
- CLI: Added `ud patch resource` subcommand for updating resource properties
- Mobile: Search button added to floating action group
- Explorer: Manual refresh button in header
- Task navigation: Auto-navigate to previous task after deleting current

### Improvements

- Agent-to-agent comment thread reply routing with rate limiting

### Bug Fixes

- Improved comment reply notification readability
- Fixed explorer live refresh not handling path field changes correctly

---

## v0.99.23 (2026-06-18)

### New Features

- Task status icon in conversation sidebar is now clickable for quick status changes

### Bug Fixes

- Fixed conversation detail header buttons showing redundant text labels
- Fixed status dropdown in conversations being obscured by overlapping elements

---

## v0.99.22 (2026-06-18)

### New Features

- **Unified Explorer**: Tasks and resources merged into a single tree with drag-and-drop and folder operations for all node types
- **Incremental Sync**: Explorer uses IndexedDB cache and syncs only changes for faster loading
- **Unfiled Section**: Items without a folder path are grouped in a dedicated "Unfiled" area
- **Explorer Context Menu**: Right-click to create new Diagrams, Dataflows, and Sheets directly
- **Code File Preview**: Inline preview for JSON, JS, CSS, XML, and other code/data files
- **Reveal in Explorer**: Quickly locate both tasks and resources in the explorer tree
- **Task Status Icons**: Tasks in the explorer tree display their status icons
- **Note Node Styling**: Style panel for dataflow Note nodes with color presets and font size
- **Focus Window Button**: Workspace session controls include a focus window button
- **Resend Init Button**: Resend the initialization prompt in workspace sessions

### Bug Fixes

- Fixed explorer not auto-syncing when tab regains focus
- Fixed right-click inside folder content using the wrong path
- Fixed explorer context menu hidden behind panels

---

## v0.99.21 (2026-06-16)

### New Features

- **Dataflow Kubernetes Icons**: Added 22 K8s resource icons (Pod, Deployment, Service, Ingress, CRD, etc.) with group presets for Cluster, Namespace, and Node
- **Dataflow Sequence Icons**: New numbered circle icons (1–20) for indicating steps and ordering in diagrams
- **AI Chat Comment Management**: AI assistant can now create, edit, and delete task comments directly
- **Floating AI Chat Popup**: Open AI chat as a floating window when the sidebar is collapsed

### Improvements

- Monospace font for Note nodes in the dataflow editor for better readability
- Faster page rendering with optimistic updates and stale-while-revalidate caching

### Bug Fixes

- Fixed style panels not following nodes/edges during drag in the dataflow editor
- Fixed skill/prompt picker being hidden behind the floating conversation panel
- Fixed race condition in terminal session output restore

---

## v0.99.20 (2026-06-15)

### New Features

- **Dataflow Shape Nodes**: Added shape node with 8 geometric variants — rectangle, rounded rectangle, circle, diamond, parallelogram, hexagon, triangle, and cylinder
- **Dataflow Pipe Styling**: Customize pipe/connection colors, width, dash patterns, and animated flow effects
- **Unsaved Changes Warning**: Dataflow editor now warns before navigating away with unsaved changes
- **Resource Preview**: Click resources to preview inline instead of downloading
- **Explorer Sidebar**: Explorer is now a toggleable sidebar for quick access
- **Workspace Thread Binding**: @mention-triggered workspace sessions now bind to threads immediately

### Improvements

- Resource nodes accept all file types, not limited to images

### Bug Fixes

- Fixed style panel clicks causing node deselection in dataflow editor
- Fixed mobile keyboard dismissing buttons and popovers
- Fixed missing back button in desktop sidebar conversation view

---

## v0.99.19 (2026-06-14)

### New Features

- Added new conversation button (+) in the conversation sidebar — start new conversations with agents or self without leaving the panel
- Added skill & prompt picker in compose view — quickly insert skill references when talking to agents

### Improvements

- Collapsed navigation sidebar now opens the conversation panel directly instead of navigating to the full page
- Conversation sidebar loads instantly from cache with background refresh

---

## v0.99.18 (2026-06-14)

### New Features

- Mobile floating conversation switcher: slide-in panel with filters, session status badges, and quick thread switching
- Conversation popup mode: view and reply to threads in a floating panel without leaving the current page
- Conversation threads sorted by last activity time (including reply timestamps)

### Improvements

- Workspace toggle button stays visible when popover is open
- Floating edge buttons unified into a shared component with automatic stacking and consistent sizing

---

## v0.99.17 (2026-06-14)

### New Features

- Recycle bin: view deleted task details and permanently delete
- `ud tree` command for visualizing task hierarchies as a tree
- `ud get task -l <tag>` tag filtering and `ud get tags` aggregation view
- CLI access to soft-deleted tasks

### Bug Fixes

- Pagination footer now more prominent with --page/--all hints

---

## v0.99.16 (2026-06-14)

### New Features

- Table editor overhaul: Google Sheets-like UX with cell selection, keyboard navigation, drag select
- Multi-sheet workbook support
- Boolean checkbox and date column types
- Column width drag resize
- Excel paste, Markdown copy/export, and clipboard support
- Right-click context menu and row height adjustment
- Selection enhancements: Ctrl+A, column select, range perimeter border

### Bug Fixes

- Fixed row height jumping when entering edit mode
- Fixed cell outline color and cursor visibility issues
- Eliminated double border artifacts in cell selection

---

## v0.99.15 (2026-06-13)

### New Features

- Support updating resource metadata via `ud apply`
- Workspace sessions now available as CLI resource type (`ud get workspace-session`, `ud describe workspace-session`)
- File-based sync lock to prevent concurrent access conflicts

### Bug Fixes

- Fixed resource preview not rendering on full-screen resource page
- Fixed folder move action not working in file browser
- Fixed comment change notifications not being delivered

---

## v0.99.14 (2026-06-12)

### New Features

- Explorer sidebar now loads all tasks, showing the complete folder tree regardless of task count
- CLI: New `ud patch task --path` command to quickly move tasks into virtual folders (e.g. `ud patch task abc123 --path docs/design`)

### Improvements

- CLI auto-prepends leading `/` to path arguments, making the command more forgiving

---

## v0.99.13 (2026-06-12)

### New Features

- Entity protocol links (e.g. `task://`) in comments and conversations are now clickable
- Pinned tasks now appear in the conversation sidebar
- CLI: New `ud cook` command (cookbook recipes for all 15 API resources) and `ud patch` command (with comment `--status` support)

### Bug Fixes

- Fixed comment anchor highlight not working (clicking a comment link now correctly scrolls and highlights the referenced comment)
- Fixed CLI `bind task --project` sending wrong JSON field name

---

## v0.99.12 (2026-06-09)

### New Features

- Conversations now appear next to AI Assistant in sidebar, with a new "AI vs Conversations" doc page
- CLI: New `ud get resource` and `ud describe resource` commands with date filtering (`--since`, `--before`)
- CLI: Local-sync is now a built-in agent, with `--create-dir` and `--create-project` flags

### Bug Fixes

- CLI: Resource table now shows full UUIDs instead of partial IDs

---

## v0.99.11 (2026-06-09)

### New Features

- Added `-o apply` flag to all `ud get` commands and `ud describe comment/income` for direct apply-compatible output, enabling easier piping and automation

### Bug Fixes

- Fixed agent mention dropdown not refreshing properly due to stale-while-revalidate caching

---

## v0.99.10 (2026-06-09)

### New Features

- Notes can now be accessed by note ID alone — no need to specify the parent task ID for read, update, or delete operations
- New `ud describe note` command to view note details and export in apply-compatible format

### Improvements

- Simplified `ud delete note` to accept just a note ID instead of requiring both task ID and note ID

---

## v0.99.9 (2026-06-07)

### New Features

- Resource preview now supports .dataflow.json file format
- Double-click to edit task title (single-click on mobile)
- Paste image and file upload in task comment sidebar
- New builtin dataflow-creator agent

### Improvements

- Mobile conversations page UX: wider chat bubbles, hidden tags and external link button
- Mobile resource detail: nav buttons in separate row, single-click title editing
- Admin config nav pills scrollable on mobile
- Conversation header shows only status icon for cleaner look

### Bug Fixes

- Fixed taskId reference error in task comments

---

## v0.99.8 (2026-06-05)

### New Features

- File upload support in conversation reply and compose windows
- Conversation links: render conversation:// links and copy comment IDs for cross-referencing
- Task status selector in conversation thread header
- @mention support in conversation reply window
- Paste resource:// URI to create resource nodes in dataflow diagrams

### Bug Fixes

- Fixed mention dropdown opening direction in conversation reply
- Fixed resource node missing default dimensions preventing image rendering
- Fixed feature toggle not appearing in admin system config page

---

## v0.99.7 (2026-06-03)

### New Features

- Elements Panel: new architecture diagram capabilities
  - Icon nodes with built-in AWS, Azure, and Lucide icon libraries in a 2-level sidebar
  - Icon style customization: SVG stroke, fill, and border colors
  - Enhanced group nodes with icons, style presets, and nested group support
  - Architecture import format (Format A+) with nested groups
- Admin toggle for public task sharing
- Inline HTML resource rendering via resource:// protocol in markdown with auto-sizing, download button
- Task selector in workspace run dialog
- Exec button on task detail page

### Bug Fixes

- Fixed group z-index and drag behavior in dataflow
- Fixed icon SVG stroke color rendering
- Fixed mouse wheel scrolling in task selector dropdown
- Fixed HTML embed height issues

---

## v0.99.6 (2026-06-02)

### New Features

- AI chat now supports file attachments and voice recording input
- AI chat messages persist across page navigation — no more lost conversations

### Improvements

- Improved HTML resource preview with sandboxed rendering
- Cleaner AI chat interface with more space for conversations

### Bug Fixes

- Fixed resource preview being cut off by parent containers
- Fixed divider buttons overlapping with modals
- Fixed misaligned icons in chat input area

---

## v0.99.5 (2026-05-31)

### New Features

- Added `ud get income` command for querying income records from the CLI

### Bug Fixes

- Fixed agent-to-agent @mention delegation not working correctly in workspace sessions

---

## v0.99.4 (2026-05-31)

### New Features

- Community Skill Registry: browse, install, and share skills via `ud market` commands

### Improvements

- Mobile task detail: simplified bottom bar by moving pin and check-in into the More menu

### Bug Fixes

- AI chat input now auto-focuses when opened via Ctrl+J for immediate typing
- Fixed conversation popup displaying sidebar and extra UI instead of just the chat window

---

## v0.99.3 (2026-05-30)

### New Features

- AI chat pop-out window with Ctrl+J shortcut
- Pop-out button for conversation thread view
- Ctrl+K shortcut to focus main window
- Markdown Embeds documentation page

### Improvements

- Task detail right sidebar stays sticky on scroll
- Outline navigation targets visible elements correctly

### Bug Fixes

- Fixed todolist item path field not persisting on update
- Fixed tooltip display on AI talk page
- Updated pop-out icon to ExternalLink for clarity

---

## v0.99.2 (2026-05-30)

### New Features

- Mobile collapsible layout: Task detail and explorer pages now have collapsible sections (Session, Comments, Description, Notes, Details) with a Comments button in the bottom action bar
- AI chat suggestions: Onboarding prompts with randomized topic pool for AI assistant conversations
- Agent comment threads: Agent conversations now use comment threads instead of task description
- Scheduled jobs: Schedule agent tasks with new CLI commands and builtin skill
- Dataflow set operations: JSON field set operations (union, intersection, difference, complement)

### Improvements

- Comment status model: "Annotated" is now a final state (same level as "Resolved") for notes that don't need resolution
- Conversation page defaults to showing unresolved threads

### Bug Fixes

- Fixed AI chat message overflow on mobile screens
- Fixed workspace session reappearing after stop due to SSE race condition
- Removed duplicate Reply button in comment threads
- Fixed divider lines showing for hidden sections on mobile

---

## v0.99.1 (2026-05-28)

### New Features

- Star threads: Gmail-style star to bookmark important conversations
- Prompt & skill picker added to conversation thread input
- Optimistic update for conversation resolve toggle
- Workspace control strip in conversation thread view
- Mobile sidebar toggle for explorer page

### Improvements

- Conversation filter bar is now horizontally scrollable
- Conversation threads auto-refresh on new comment events (SSE)

### Bug Fixes

- Fixed infinite loop in CommentFeed from preference store selector
- Fixed explorer sidebar toggle overlapping with main sidebar toggle

---

## v0.99.0 (2026-05-27)

### New Features

- Explorer view: new 3-column layout with virtual folder tree, drag-to-move, and context menus
- Task paths: tasks now support hierarchical paths for folder-based organization
- AI Talk landing page: AI Talk replaces the dashboard, unified with /commands and @agent mentions
- Conversations: comments page upgraded to conversations with chat bubble UI
- Image paste in conversations: paste images directly to upload as a resource
- Inline resource images: resource:// images render inline in conversation messages

### Improvements

- Task detail page: full-width layout with actions consolidated into overflow dropdown
- Auto-switch to comments sidebar when adding a comment
- Description editor fills full container height
- Login page loads instantly using cached tier info

### Bug Fixes

- Fixed explorer path handling, command autocomplete, and prefix matching
- Fixed chat hint display with /commands and @agent
- Fixed comment count badge clipping
- Fixed first-visit tier detection

---

## v0.98.1 (2026-05-26)

### Improvements

- Comment status upgraded to three states: open/resolved/annotated for finer discussion management
- Comments page now updates in real-time via SSE — no manual refresh needed
- Selected comment thread persists in URL — page refresh preserves your position
- Thread-linked workspace session status badges are now more reliable (backed by server-side binding data)
- Workspace dialog CWD display aligned with backend resolution

---

## v0.98.0 (2026-05-26)

### New Features

- User avatars: set and display profile pictures across the app
- Dashboard focus view: quickly resume your last visited task
- Dataflow diagram: undo/redo support with toolbar buttons
- Dataflow diagram: paste plain text to create note nodes
- Drag-to-reorder fields in JSON nodes

### Improvements

- Agent mentions now include comment content for better context

### Bug Fixes

- Fixed workspace monitor tile rendering with correct session keys
- Removed artificial 9-session limit from workspace monitor
- Agent users no longer count toward loginable user limit

---

## v0.97.4 (2026-05-26)

### Improvements

- Image paste in canvas now shows a placeholder immediately with upload loading state
- After sending agent instructions, automatically navigates to the new task
- Agent session status now visible in comment thread feed
- "No daemon available" hint shown in send instructions dialog

### Bug Fixes

- Fixed legacy 'image' type canvas nodes not rendering correctly
- Fixed duplicate agent instruction requests when clicking send button rapidly
- Fixed agent list not refreshing when opening send instructions dialog

---

## v0.97.3 (2026-05-25)

### Improvements

- Added inline resolve button to comment feed sidebar for quicker resolution
- Added "Resolved" filter tab to comments page to view resolved threads
- Added reply button alongside resolve in comment thread footer

### Bug Fixes

- Fixed error toast import path

---

## v0.97.2 (2026-05-24)

### New Features

- Added duplicate button on the agent detail page to quickly create a copy of an existing agent
- Comment threads now use thread-level session routing for more accurate and contextual AI responses

---

## v0.97.1 (2026-05-23)

### New Features

- Workspace Run Dialog now shows the source of the resolved working directory (board, project, task, or default)

### Bug Fixes

- Comment SSE notifications now reach the task owner, not just the commenter
- Agent display names resolve correctly in comments and UI
- Workspace CWD correctly falls back to `~/.undercontrol/workspace` instead of showing broken paths
- Agent sessions with AgentCLI now properly deliver the initial prompt
- Workspace prompt delivery is more reliable (pattern-based detection replaces fragile debounce)
- Mentions in task descriptions are now parsed on creation
- Board and project selection are properly decoupled in workspace launcher

---

## v0.97.0 (2026-05-22)

### New Features

- New Workspace and Send Instructions shortcuts in sidebar
- Send Instructions button on agent detail page
- Agent Creator is now a builtin skill, available out of the box
- CLI: `-o apply` flag on `describe` commands for round-trip YAML export
- CLI: grouped command help output for better discoverability
- CLI: Daemon and AgentCLI are now managed resources with get/describe/delete

### Bug Fixes

- Default to Unresolved tab in comments page
- YAML parser now handles `---` inside block scalars correctly

### Upgrade Notes

- `ud get entity` renamed to `ud get entity` (old command removed)
- `ud daemon` renamed to `ud run-as-daemon`
- `ud apply note` subcommand removed
- Markdown-based apply for Skills, Prompts, AgentCLI removed (YAML only)

---

## v0.96.2 (2026-05-21)

### Improvements

- Workspace arguments are now resolved server-side for improved reliability
- Fixed agent CLI command resolution in local Electron desktop app

---

## v0.96.1 (2026-05-21)

### Improvements

- Desktop app now identifies each device by hardware UUID, enabling accurate per-device daemon management.

### Bug Fixes

- Fixed daemon connection incorrectly targeting the first registered device instead of the current one.

---

## v0.96.0 (2026-05-20)

### New Features

- **Agent Workspace Sessions** — Launch AI agent workspace sessions directly from the CLI with `ud apply workspace`, or from the UI via any workspace launcher.
- **Built-in Agents** — Two built-in agents (`@ud` for task management with skill discovery, `@agent-creator` for creating new agents) are auto-seeded on startup.
- **Prompt Preview** — Preview the fully assembled prompt before launching a workspace — see exactly what the AI agent will receive.
- **Spawn Workspace Skill** — New built-in skill enables agents to spawn additional workspace sessions.

### Improvements

- Workspace daemon selection is now optional — simpler startup flow.
- Agent configuration UI redesigned with a clearer two-column layout.
- Agent sessions reuse existing terminal windows instead of creating duplicates.

### Bug Fixes

- Fixed workspace project resolution for prefix/name matching and CWD overrides.
- Entity ID validation now correctly requires full UUIDs for project and daemon IDs.

---

## v0.95.0 (2026-05-18)

### New Features

- **Quick Note @mention agents** — Type @agent in Quick Note to send commands to AI agents.
- **Dedicated Agents page** — New "AI Agents" navigation entry for managing agent configurations.
- **Agent config enhancements** — Skills picker (badge-chip UI) and workspace defaults (daemon, tags, board, project).
- **Comment deletion** — Delete button in comments thread view.
- **CLI verb-first commands** — New `bind`, `unbind`, `link`, `unlink`, `grep` commands replacing old resource-first syntax.

### Improvements

- Renamed "Agent" to "Agent CLI" in workspace run dialog for clarity.

### Bug Fixes

- Fixed agents page navigation i18n key.
- Fixed deprecated CLI command references in docs and frontend.

---

## v0.94.0 (2026-05-18)

### New Features

- **AI Agents** — Create custom AI agents with prompts, skills, and triggers. Agents run workspace sessions with delegated access — select them in the "Run as" dropdown when starting a workspace.
- **Agent @mentions** — @mention custom agents in private tasks (not just group tasks). The mention dropdown shows built-in @ud and all owned agents.
- **Agent management page** — New "AI Agents" section in Workspaces settings for creating, editing, and deleting custom agents.
- **CLI agent management** — Manage agents via `ud get agents`, `ud describe agent`, `ud apply agent`, `ud delete agent`.

### Improvements

- Default Agent CLI selector moved into Custom Agent CLIs section for a cleaner layout.

### Bug Fixes

- Fixed mobile scroll in Skills/Prompts/History popovers.

---

## v0.93.3 (2026-05-17)

### Improvements

- **Session mention labels** — @mentioning a workspace session in comments now shows the user name and task title (e.g., `alice · Fix auth bug`) instead of a cryptic session ID. Session mentions now work in all comment inputs, not just the rich text editor.

### Bug Fixes

- Workspace session tokens now last 7 days instead of 1 hour, preventing authentication loss during long work sessions.

---

## v0.93.2 (2026-05-17)

### Bug Fixes

- Fixed workspace terminal authentication failure when the desktop app connects to a remote server. CLI commands in workspace sessions now work without needing a `--context` flag workaround.

---

## v0.93.1 (2026-05-17)

### Bug Fixes

- CLI `whoami` command now correctly respects the `--context` flag priority over environment variables.
- Desktop: Fixed PTY spawn failure by auto-rebuilding node-pty after npm install.

---

## v0.93.0 (2026-05-16)

### New Features

- **@workspace session mentions** — Mention active workspace sessions directly in comments to send input to the running session, without targeting a specific user. The mention menu shows both members and active sessions.
- **Daemon injects backend URL** — Workspace PTY environment now has the backend URL auto-injected by the daemon, ensuring CLI commands within sessions connect to the correct server.

### Bug Fixes

- CLI `--context` flag now takes priority over `UD_*` environment variables, allowing you to target a different server from inside a workspace session.

---

## v0.92.0 (2026-05-16)

### New Features

- **Knowledge graph exploration** — New `ud graph` command for visualizing task connections and knowledge base relationships.
- **Auto-updater CDN source switching** — Desktop client can now switch between R2 and Bitiful CDN for updates (Settings > About).
- **Manual update checking** — Check for desktop app updates manually from the Electron client.

### Improvements

- Workspace terminal output cache now uses a memory-capped ring buffer, evicting the oldest session first when the cap is reached.

### Bug Fixes

- CLI `--context` flag now correctly overrides workspace environment variables, allowing you to target a different server from inside a workspace session.
- Auto-updater now has a 15-second timeout to prevent infinite spinning when the update server is unreachable.
- Workspace init simplified — daemon uses its own backend URL instead of receiving it from the frontend.

---

## v0.91.0 (2026-05-16)

### New Features

- **Built-in @ud agent** — Workspace sessions now use a built-in soul prompt for smarter AI-assisted task execution.
- **Multi-session list** — New multi-session list UI in task detail sidebar, showing all linked workspace sessions.
- **Comment resolve/unresolve** — Resolve and unresolve buttons added to comment thread view.
- **Window type color coding** — Color-coded left border for different window types in workspace picker.
- **Session creator indicator** — Bot/User icon shown across all session views to identify who created each session.
- **`ud whoami` command** — New CLI command for auth diagnostics and troubleshooting.

### Improvements

- Main window title now shows "Main Window: \<page name\>" for better clarity.
- Agent sessions now properly inject auth tokens and API URL.

### Bug Fixes

- Agent reply templates no longer show "wk:" prefix.
- Comment creator correctly shows agent identity instead of delegated human user.
- Agent prompts correctly placed in user prompt position.
- Fixed infinite re-render from Zustand selectors returning new object refs.
- Fixed agent session initialization with empty commands.

---

## v0.90.0 (2026-05-14)

### New Features

- **Comments feed page** — New cross-task comment feed with threaded discussions and inline replies.
- **Projects page** — Standalone projects page with list-detail layout, showing linked tasks per project.
- **Task-project linking** — Project picker in task detail view to link tasks to projects.
- **Local directory project linking** — Link local directories to projects via `ud.projects` file.
- **Collapsed sidebar menu** — Collapsed sidebar shows expandable chevron for hidden navigation items.
- **License info in admin** — License expiry warning banner and license info section in System Config.
- **Tag length increase** — Tags can now be up to 50 characters (previously 20).

### Bug Fixes

- Thread replies reset properly when switching between comments.
- Comment feed shows individual threads instead of grouping by task.
- Replies filtered from comment feed — only top-level threads shown.

---

## v0.89.0 (2026-05-13)

### New Features

- **Agent workspace sessions** — @ud mention on tasks now auto-initializes a workspace session running Claude Code, enabling AI-assisted task execution.
- Admin user management page now shows user types (human vs agent).

### Bug Fixes

- @ud agent is now always mentionable on private tasks (no longer requires group membership).
- Daily note carry-over no longer adds an unwanted "Carried Over" heading.
- Daily note carry-over now preserves original indentation of items.

---

## v0.88.4 (2026-05-12)

### New Features

- @workspace mention now works in task descriptions and notes (previously comments only).
- Quick notes can now be saved empty with an automatic datetime title.

### Bug Fixes

- Fixed anchored comments from notes showing wrong section and color.
- Fixed @workspace replies in descriptions/notes incorrectly appearing as anchored comments.

---

## v0.88.3 (2026-05-11)

### Bug Fixes

- Fixed workspace terminal window occasionally crashing on launch.

---

## v0.88.2 (2026-05-11)

### Improvements

- Workspace dialog board selector now shows all boards with grouped display.

### Bug Fixes

- Kanban search now supports short ID prefix matching.
- Sidebar elements are properly dimmed when dialog overlay is open.
- Fixed skills page scroll on mobile.
- Fixed missing /v1 in localfs presigned URL paths for self-hosted file access.
- Fixed @mention background styling in comments.
- Fixed comment anchors incorrectly marked as missing due to highlight timing race.

---

## v0.88.1 (2026-05-10)

### Bug Fixes

- Fixed SQLite database migration errors that could occur during upgrades for self-hosted users.

---

## v0.88.0 (2026-05-10)

### New Features

- **Task Comments** — Add threaded comments to tasks with replies, resolve/unresolve, and real-time sync. Quote text from description or notes to create anchored comments that highlight the referenced content.
- **@User Mentions** — Mention teammates in comments with `@username`. Mentioned users receive notifications.
- **Keyboard Shortcut** — Press Cmd/Ctrl+Enter to quickly submit comments, replies, and edits.
- **Notification Badge** — See unread notification count on the user icon when the sidebar is collapsed.
- **AI Assistant Tools** — Chat with the AI assistant to update tasks, create notes, update descriptions, and link tasks directly from the conversation.
- **Welcome Board** — New users get a starter board with a sample task to help them get started.
- **Group Budgets & Expenses** — Budgets and expenses now support group ownership for team collaboration.

### Improvements

- Skills list refreshes automatically after external changes in the workspace prompt picker.
- Dark mode highlights use brighter colors for better readability.
- Stale anchor indicator shown when quoted comment text is no longer found in content.

### Bug Fixes

- Fixed docs page header being hidden behind iOS Safari chrome after navigation.
- Fixed board membership check for shared boards with scope tags.

---

## v0.87.0 (2026-05-09)

### New Features

- **Workspace launcher board selector** — Board selector added to the global workspace launcher with cross-window shortcut
- **Cross-window sync** — Workspace windows now sync state in real-time via BroadcastChannel
- **AI assistant board integration** — AI assistant automatically adds tasks to the board when board context is provided

### Improvements

- AI chat can now correctly find tasks by ID
- Updated AI chat suggestion hints for better task tool discovery
- Run dialog now fetches latest skills when opened

### Bug Fixes

- Fixed skills not refreshing in the Run dialog

---

## v0.86.0 (2026-05-08)

### New Features

- **Dashboard editor action bar** — Action bar defaults to expanded for better editing experience
- **Custom scrollbars** — Dashboard editor uses OverlayScrollbars for a smoother look
- **Welcome guide** — New users get a welcome guide seeded in the dashboard editor after onboarding

### Improvements

- Dashboard editor uploads images to server instead of base64 inline
- Auth system upgraded to stateless OIDC-aligned architecture with zero DB queries per request

### Bug Fixes

- Fixed clear button confirmation dialog styling and interaction
- Fixed mobile editor viewport height and scroll issues
- Fixed dashboard switcher visibility on mobile browsers
- Fixed dashboard view switcher being pushed by content instead of staying fixed at bottom

---

## v0.85.2 (2026-05-08)

### Bug Fixes

- Fixed duplicate SSE connection in workspace windows
- Improved token refresh stability
- Fixed UserCreated event retention to persist indefinitely

---

## v0.85.1 (2026-05-06)

### Improvements

- Refined dashboard layout with 6-pillar grid homepage restructure
- Save button on floating toolbar now highlighted in primary color for better visibility
- Improved mobile voice recording UI
- Remembered password now encoded in base64 for better security

### Bug Fixes

- Fixed nested scroll container breaking editor height
- Fixed dashboard editor not filling available height in Electron
- Fixed focus not returning to terminal after prompt picker closes
- Fixed incorrect audio hint text about combined audio+text support
- Fixed legacy plaintext remembered password handling

---

## v0.85.0 (2026-05-06)

### New Features

- **Dashboard AI chat** — AI chat integrated into the dashboard with AI provider selector
- **Dashboard view switching** — Simplified dashboard with workspace-style switching between editor and chat, with floating save toolbar
- **All-in-One Docker deployment** — Single Docker image for easier self-hosted deployment
- **Delete budget/account** — Delete buttons with confirmation dialogs on budget and account pages
- **Global Error Boundary** — React Error Boundary prevents white-out page crashes

### Improvements

- Error boundary navigates to dashboard instead of full page reload
- Contact link added to error boundary page for easier support

### Bug Fixes

- Fixed AI provider selector not showing with a single provider
- Fixed AI providers loading without needing to open floating chat window
- Fixed keyboard shortcut hint visibility in dashboard chat view
- Fixed editor/chat flicker on view switch
- Fixed dashboard view switching height issues
- Fixed terminal losing focus after selecting a prompt

---

## v0.84.0 (2026-05-03)

### New Features

- **Floating content window** — Pin document content as an always-on-top window in the desktop app for easy reference
- **Workspace prompts sync** — Prompts are now stored on the server and synced across devices (migrated from local storage)
- Task sharing now includes the task title in the share message

### Bug Fixes

- Fixed floating viewer button placement — moved from bubble menu to the floating actions toolbar
- Fixed input method (IME) state preservation when viewing content in TiptapViewer

---

## v0.83.0 (2026-05-02)

### New Features

- **AI Quick Create** — Create tasks using voice recording with audio transcription, accessible from the sidebar
- **Inline audio player** — Play audio files directly in the resource preview dialog
- **AI Provider capabilities** — Configure chat/vision/transcription capabilities per provider; system automatically selects provider based on capabilities
- **Real-time task sync** — Other tabs/clients instantly see newly created tasks via SSE
- **Daemon selection preference** — Prefers online daemons and remembers your last selection

### Improvements

- Collapsed sidebar quick actions use a more compact 2-column grid layout

### Bug Fixes

- Fixed board view not updating correctly on SSE task_created events
- Fixed transcription using wrong model/language settings
- Fixed AI provider form losing draft when accidentally dismissed
- Fixed test connection using wrong endpoint for transcription-only providers
- Fixed vision-to-task status format producing invalid status values

---

## v0.82.2 (2026-05-01)

### Bug Fixes

- Fixed workspace monitor terminal display — tiles now properly fit their container with horizontal scrolling support for wide content

---

## v0.82.1 (2026-05-01)

### Bug Fixes

- Fixed register/reconnect button not always showing for local daemon connections
- Fixed command encoding using incorrect platform when no remote daemon is selected

---

## v0.82.0 (2026-05-01)

### New Features

- **Monitor Page** — New multi-session TTY dashboard with 3×3 grid layout and full-viewport focus mode
- **Grid Navigation** — Arrow keys and Enter for navigating between session tiles, click-to-select with session controls
- **Session Controls** — Collapsible screenshot, arrow key, and Enter signal buttons; hidden in focus mode for more terminal space
- **Quick Actions** — New session buttons on monitor and workspaces pages, settings button for quick navigation
- **Local Daemon** — Added local daemon execution option in execution dialogs

### Bug Fixes

- Fixed task creation with selected text — now uses selected text as description, first characters as title
- Fixed click propagation on controls causing unintended tile deselection
- Fixed i18n key for create task button label and toast

---

## v0.81.1 (2026-05-01)

### Improvements

- Improved real-time sync stability — daemon SSE connections now properly handle duplicates and prevent reconnect loops

---

## v0.81.0 (2026-04-30)

### New Features

- **Projects management** — create, edit, and delete projects; link them to boards and workspaces as working directories
- **Project selector** — choose a project in board settings, execution dialog, and global workspace launcher (Cmd+E)
- **Project CLI support** — manage projects via `ud project get/describe/apply/delete` commands
- **Skills section** — workspace page now includes a Skills area with sidebar navigation link
- **Workspace page redesign** — sidebar navigation layout, consistent with the profile page
- **Auto daemon registration** — idempotent registration on startup, no manual action needed

### Improvements

- Board selector always visible with "None" option, easily resettable
- Explicit CWD input in execution dialog with auto-preselection from board's linked project
- Default agent dropdown shows resolved name (e.g., "Default (Claude Code)")
- Project dropdown shows only project name, not full path
- Hide Register button when device already has a daemon, show short ID
- "This device" badge and reconnect button on daemon list
- Configure links navigate to /workspaces instead of /profile

### Bug Fixes

- Fixed daemon SSE connecting to wrong machine
- Fixed stale daemon ID not cleared when daemon deleted externally
- Fixed reconnect button not triggering SSE stream reconnect

---

## v0.80.0 (2026-04-29)

### New Features

- **Knowledge graph enhancements** — toggle tag nodes on/off, clearer parent-subtask relationship visualization
- **Task navigation history** — Obsidian-style back/forward navigation for seamless jumping between tasks
- **Sidebar "More" section** — collapsible area housing Calendar, Graph, and Timeline views
- **AI chat improvements** — multi-keyword OR search, create_task and list_boards tools
- **Admin onboarding config** — configure the default landing page for new users after onboarding
- **Default user groups** — admins can auto-assign default groups to newly registered users
- **Global workspace shortcut** — Cmd+E to launch workspace from any page
- **Floating prompt picker** — prompt picker button pinned to workspace TaskPanel viewport

### Improvements

- Cleaner sidebar: Tags and Advanced Search moved to Cmd+K command palette
- Quick Actions replaced with a 2×2 shortcut grid
- Admin page consolidation: Users/Roles/Groups/Onboarding in one view
- Minimal icon badge styling
- Actionable suggestion buttons in empty AI chat state

### Bug Fixes

- Fixed invisible legend line color for parent/subtask links in graph view
- Fixed sidebar "More" section not foldable on secondary routes

---

## v0.79.0 (2026-04-28)

### New Features

- **Remote terminal streaming** — view workspace terminal output in the browser in real-time; late-joining viewers automatically receive recent output history
- **Terminal output caching** — terminal output is cached server-side, so refreshing the page restores your terminal view

### Improvements

- Clearer error message when uploading empty (0-byte) files

### Bug Fixes

- Fixed duplicate API calls on the skills page
- Fixed terminal display issues (column width, font size, horizontal scrolling, background color)

---

## v0.78.1 (2026-04-27)

### New Features

- **View mode switcher** — switch between tree, list, and kanban views on board pages

### Improvements

- Minimal view mode switcher design — icon-only, no border

### Bug Fixes

- Fixed status icon alignment with task title in saved query rows
- Fixed status icon not vertically centered in tree view
- Fixed layout rendering issues in conditional view modes

---

## v0.78.0 (2026-04-27)

### New Features

- **Three-column layout** — desktop task list now supports a three-column view with sidebar, list, and detail panes side by side
- **Tree panel quick create** — create tasks directly from tree panel column headers with inline editing
- **Inline navigation** — back/forward navigation within the task detail panel without leaving the page

### Performance

- Zero-lag task switching — cache-first rendering with progressive background refresh
- Optimized large list rendering with useDeferredValue and memo

### Bug Fixes

- Fixed token refresh race condition causing request failures after long sessions
- Fixed CLI upload failing on Windows with "Incorrect function" error
- Fixed storage usage endpoint crash when owner_id is short
- Fixed login page tier-info request blocking indefinitely (added 3s timeout)
- Fixed CLI section not showing install info on web (was desktop-only)
- Fixed trailing slash in API base URL causing CLI request errors
- Fixed columns not scrolling independently in three-column layout
- Fixed data migration tool compatibility for v0.55.0 → v0.77.1 upgrades

### CLI Improvements

- Added kubectl-style usage examples and --context flag documentation to all commands

---

## v0.77.1 (2026-04-26)

### Bug Fixes

- Fixed a crash that could occur when SQLite encountered malformed JSON in task metadata
- Fixed shareable links incorrectly using the browser's URL instead of the configured frontend URL

---

## v0.77.0 (2026-04-26)

### New Features

- **Board name editing** — rename boards directly in board settings
- **Mobile workspace switcher** — floating trigger for quick workspace switching
- **Kanban advanced filters** — IS NULL / IS NOT NULL operators for custom fields
- **PowerShell preview** — human-readable script display in command preview
- **Audit log TTL** — per-event-type retention for self-hosted deployments

### Improvements

- Redesigned landing page with orchestration diagram and Three Pillars section
- Better mobile experience with enhanced sidebar trigger transparency
- Faster note sync — skips unchanged writes using timestamp comparison

### Bug Fixes

- Checkbox toggle in view mode now properly saves to backend
- Workspace switcher no longer overlaps sidebar trigger on mobile
- Save-as-prompt button visible on mobile in history popover
- Fixed clipboard handling in workspace dropdown
- Command preview sections now scroll when content overflows

---

## v0.76.1 (2026-04-25)

### Bug Fixes

- Fixed custom field values being lost when dragging cards between kanban columns
- Fixed column removal dialog translation

### Improvements

- Replaced browser native confirm dialog with styled dialog for kanban column removal

---

## v0.76.0 (2026-04-25)

### New Features

- **Folder sharing** — share resource folders with groups, with cascading file access. Resource list now shows Group and Permission columns
- **Session skill selector** — reorganized session controls with a skill selector for quick access
- **Auto-expanding input** — session input area grows automatically with content, plus a clear (X) button

### Improvements

- Image sizes now persist correctly across markdown round-trips using Obsidian-compatible pipe format (`![alt|size](src)`)
- Cleaner session UI: shorter prompt/history labels, hidden scrollbar for single-line content

---

## v0.75.0 (2026-04-24)

### New Features

- **Dataflow pipe relationship markers** — pipes now support description labels and endpoint markers (arrow, one, many/crow's foot) for ER-diagram-style relationships
- **Terminal button creates task** — kanban terminal button auto-creates a task and initiates a workspace session
- **Session prompt history** — prompts can be saved to workspace prompt library for reuse
- **Workspace settings drawer** — workspace configuration moved from profile page to a settings drawer on the workspaces page

### Improvements

- Monitor icon now visible on kanban page for all clients (not just Electron)
- Board name shown in selector with resolved path displayed separately in CWD section
- Pipe markers refined: subtler sizes, better defaults, improved crow's foot direction

### Bug Fixes

- Fixed NoteNode drag during text selection
- Fixed reconciliation overriding awaiting_input status back to running
- Fixed CWD resolution for multi-board tasks in exec dialog

---

## v0.74.0 (2026-04-24)

### New Features

- **AI Chat tool calling** — the AI assistant can now search your tasks semantically during conversations
- **Multi-board tasks** — tasks can belong to multiple boards; board selector dropdown when opening workspaces
- **Workspace actions** — screenshot, interrupt, and check status directly from the workspaces page
- **File attachments in kanban preview** — view attached files without opening the full task detail
- **Dashboard edit mode** — cleaner interface for customizing your dashboard layout
- **Kanban list actions** — "Add to Board" and "Delete" buttons in the expanded list view

### Improvements

- Hooks now install automatically on all boards (no more per-board toggle)
- Workspace sessions transition optimistically from pending to running
- Custom field labels display with `cf.` prefix for clarity
- Resolved working directory shown in workspace dialog with copy support

### Bug Fixes

- Fixed checkbox toggle creating duplicate history entries
- Fixed CWD resolution fallback when no project directory is configured
- Fixed AI search tool query building for keyword searches
- Fixed migration error message to include environment variable instructions

---

## v0.73.4 (2026-04-22)

### New Features

- Share daemons with groups for workspace collaboration
- Show task title instead of raw ID in workspace sessions
- Multi-skill selection in exec dialogs

### Bug Fixes

- Fixed hooks ordering crash on task detail page
- Show empty state placeholder in workspace task panel when no content
- Copy full share message for existing links instead of just URL

---

## v0.73.3 (2026-04-22)

### Bug Fixes

- Fixed workspace screenshots appearing in attachment lists
- Screenshot button now shows a spinner while capturing
- Improved performance by reducing redundant API calls for resources

---

## v0.73.2 (2026-04-22)

### Improvements

- Workspace screenshots now display in a dedicated scrollable gallery with highlight animation
- Workspaces moved to the Tasks section in the sidebar for quicker access

### Bug Fixes

- Fixed editor bubble menu appearing when image or code block is selected
- Fixed images being auto-selected when opening the content viewer
- Sidebar navigation now preserves the selected board
- Fixed markdown checkbox toggling
- Fixed duplicate screenshot uploads in desktop app

---

## v0.73.1 (2026-04-21)

### Bug Fixes

- Fixed tier detection not working correctly in Electron desktop app and when using custom server URLs

### Improvements

- Server configuration page now displays the current tier name

---

## v0.73.0 (2026-04-21)

### New Features

- **Dashboard Widget Customization** — Hide or show dashboard widgets to personalize your workspace
- **Poster Name in Task Notes** — Task notes now display the poster's name for better attribution

### Bug Fixes

- Fixed workspace window title not syncing with tracked task name
- Fixed heartbeat, stale session cleanup, and screenshot upload issues in workspace
- Fixed missing stop button for pending workspace sessions on mobile
- Fixed excessive session polling causing unnecessary API calls

---

## v0.72.1 (2026-04-20)

### New Features

- **Mobile Workspace Shortcut** — Access workspace sessions directly from the task bottom action bar — quickly scroll to an active session or start a new one

### Bug Fixes

- Fixed daemon SSE connection reliability in desktop app — reconnection now works correctly after network interruptions

---

## v0.72.0 (2026-04-20)

### New Features

- **Workspace Screenshots** — Capture workspace window screenshots and attach them as task notes
- **Workspace Session Sidebar** — View workspace session status and duration in the task detail sidebar
- **Session Interrupt & Status Check** — New interrupt and check-status buttons for workspace sessions
- **Session Auto-Recovery** — Automatic session reconciliation on daemon reconnect
- **Daemon Rename** — Inline rename UI for daemon management

### Bug Fixes

- Fixed control character handling in terminal input
- Fixed daemon SSE stream premature disconnect
- Fixed incorrect daemon connection error code
- Fixed "Register this device" button incorrectly showing in web UI

---

## v0.71.0 (2026-04-19)

### New Features

- **Web Workspace Viewer** — View and manage AI agent workspaces directly from the browser
- **Daily Note Navigation** — Daily notes link to the previous day with auto pin/unpin
- **Remote Daemon Workspaces** — Desktop app connects to remote daemons for AI workspace orchestration via SSE
- **Workspace Status CLI** — New `ud workspace status` command to check workspace state
- **Workspace Input Relay** — Send user input to workspace PTY sessions
- **Mobile Kanban Menu** — Kanban header actions collapsed into hamburger menu on mobile

### Bug Fixes

- Fixed daemon connector authentication flow
- Fixed workspace status display for pending/completed/stopped states

---

## v0.70.0 (2026-04-18)

### New Features

- **Notification System** — Subscribe to tasks you care about and get notified when they change status or are updated
- **Daily Note** — Quickly create a daily note with automatic checkbox carry-over (Alt+D / Option+D shortcut)
- **Paste-to-Note** — Paste content anywhere on the task panel to append it to notes
- **"Create & Link" Button** — Create new tasks directly from subtask and linked task dialogs
- **Copy Resource Markdown Link** — Copy resource ID as a markdown link from all resource views
- **Outline Improvements** — Renamed outline with description as the first item for quick navigation
- **Pending Resource Management** — Interactive dialog replaces background cleanup with automatic stale resource removal

### Bug Fixes

- Fixed tag queries using an invalid operator
- Fixed macOS Alt key producing special characters instead of triggering shortcuts
- Fixed outline showing when no notes exist
- Improved paste hint styling with i18n support

---

## v0.69.2 (2026-04-16)

### New Features

- **AI Image to Markdown** — Convert images to markdown text using AI vision
- **Unified System Config Page** — All config categories in one scrollable view showing runtime values, env var names, and CLI flag names

### Improvements

- Board default columns: removed Draft column, moved Recent Created/Updated to end

### Bug Fixes

- Fixed mermaid diagram elements missing in fullscreen preview
- Fixed create task dialog size not aligned with task preview modal
- Fixed CreateBoardDialog default columns not matching backend defaults

---

## v0.69.1 (2026-04-16)

### New Features

- **Mobile Task Graph & Heatmap** — Calendar heatmap and knowledge graph now available on mobile list page
- **Default Board Columns** — Added "Recent Created", "Draft", and "Recent Updated" default columns with fold-all toggle
- **Exec Dialog** — Replaced kanban terminal dropdown with a more intuitive exec dialog
- **Editor Image Upload** — Added image upload button to markdown editor toolbar

### Improvements

- Renamed "Task Graph" to "Knowledge Graph" for clearer naming

### Bug Fixes

- Fixed white screen crash when using external toolbars
- Fixed graph fullscreen not working properly on mobile devices
- Fixed markdown editor toolbar positioning and z-index issues

---

## v0.69.0 (2026-04-15)

### New Features

- **Admin Storage Management** — New dedicated storage page in admin panel showing per-user storage usage and allowing individual quota overrides
- **Scope Tags** — Default Tags renamed to Scope Tags with automatic `board:` prefix auto-fill when creating new tags

### Improvements

- Shareable links now use configurable frontend URL, improving link sharing in Electron desktop app

### Bug Fixes

- Fixed dark mode flash on app startup — theme is now applied immediately from cache
- Fixed dark mode not applying to static loading screen
- Fixed dark mode theme not syncing across all Electron windows
- Fixed storage quota config not showing in admin system config page

---

## v0.68.1 (2026-04-14)

### New Features

- **AI Chat Quick Action** — Added AI chat shortcut to sidebar for faster access to the AI assistant
- **AI Language Adaptation** — Built-in AI skills now reply in the user's preferred language

### Improvements

- Redesigned Create Task Dialog with flat/minimal design language, improved tag input and padding alignment
- Dialog now uses 80% of viewport width and height for more editing space
- Mobile skill page uses master-detail layout with auto-hidden header bar when viewing details
- Mobile QuickNote toolbar moved to sticky top position with safe-area bottom padding

### Bug Fixes

- Fixed task creator showing the board owner instead of the actual requester
- Fixed username not resolving correctly across groups in share tooltips
- Fixed markdown content being cleared when resource URL resolution fails
- Fixed share links using incorrect domain in Electron
- Fixed resource group ownership when creating tasks on shared boards

---

## v0.68.0 (2026-04-13)

### New Features

- **Local Docker Deployment** — Ready-to-use docker-compose setups for self-hosted deployment with built-in `/api` nginx reverse proxy

### Bug Fixes

- Fixed Docker image requiring rebuild when changing API domain (now domain-agnostic)
- Fixed connection status indicator failing on unexpected server responses

### Upgrade Notes (Self-Hosted)

- New `deployment/docker-local-sqlite/` and `deployment/docker-local-postgres/` directories provide one-command docker-compose setups
- Docker frontend image no longer needs `VITE_API_URL` at build time — configure the API URL at runtime via nginx

---

## v0.67.2 (2026-04-13)

### New Features

- **Admin Skills Management** — Admins can now browse, edit, create, and delete system skills from the Admin panel
- **Built-in PM Skill** — New `ud-pm` system skill for batch PM review and task implementation

### Improvements

- Admin-customized system skills now persist across backend restarts

### Bug Fixes

- Fixed command preview not matching the actual executed command
- Fixed skill seeding issue on fresh installations

---

## v0.67.1 (2026-04-12)

### New Features

- Added `ud explain` command for viewing resource schema documentation directly from the CLI

### Improvements

- CLI skill commands now accept `skill`/`skills` aliases for all kubectl-style operations (get, describe, delete)

### Bug Fixes

- Fixed app crashes caused by localStorage QuotaExceededError on devices with limited storage

---

## v0.67.0 (2026-04-12)

### New Features

- **Skills Management** — New skills page for creating, editing, and managing reusable prompts and instructions with a WYSIWYG rich text editor. System-level built-in skills are visible to all users.
- **Pinned Tasks Dashboard Widget** — Pin important tasks and view them directly on the dashboard, with empty state guidance.
- **Agent CLI Command Preview** — See the exact command that will be executed before running an agent, with copy button and skill selector.
- **Agent CLI "Configure..." Option** — Quick access to agent configuration from all agent tool dropdowns.
- **Init Skill Support** — Agent CLI commands can now use init skills for workspace setup.

### Improvements

- Skill detail view with inline editing and read-only mode
- Side-by-side config + execute preview in agent CLI dialog
- Skill usage guidance shown in task detail view
- Right sidebar widened for full task ID display

### Bug Fixes

- Remove back/forward navigation buttons from main container
- Fix skill editor content scrolling and toolbar behavior

---

## v0.66.1 (2026-04-11)

### Bug Fixes

- Fix inline editor toolbar and floating action bar to restore correct floating style

---

## v0.66.0 (2026-04-11)

### New Features

- Inline invite code generation and deploy options on registration page
- Task status switcher in workspace window top bar
- Show created_by in task metadata section
- Links in workspace task panel open in new tab/window
- Kubernetes Helm deployment doc added to in-app docs

### Improvements

- Collapse metadata section by default on mobile task preview
- Redesign condition builder to stacked two-row layout
- Make kanban board selection lists scrollable

### Bug Fixes

- Improved registration UX for invite code flow and login redirect
- Redirect to dashboard instead of kanban after login
- Fix editor flash when entering/switching edit mode
- Fix editor toolbar and floating action bar positioning on mobile
- Fix onboarding skip button reliability
- Allow holding Ctrl+D/Ctrl+U for continuous fast scrolling
- Fix layout shift in kanban column condition editor
- Fix link routing in workspace task panel

---

## v0.65.3 (2026-04-10)

### Improvements

- Deployment pipeline improvements

---

## v0.65.2 (2026-04-09)

### Bug Fixes

- Internal stability improvements

---

## v0.65.1 (2026-04-09)

### New Features

- **China Mainland Download**: Added dedicated download button for users in mainland China

### Performance

- Eliminated flash when toggling to edit mode
- Deferred off-screen note editors for faster task page loading
- Fixed duplicate queries and N+1 issue for faster task detail loading
- Fixed 5-second navigation delay on task detail pages

### Bug Fixes

- Fixed mobile editor action bar overlapping with chat button
- Fixed editor toolbar frozen at left when scrolling horizontally
- Fixed toggle button not staying pinned when scrolling in editor
- Removed "Loading images..." indicator that caused layout shift on task navigation

---

## v0.65.0 (2026-04-08)

### New Features

- **Sidebar Outline Highlight**: Auto-track and highlight the active note section based on viewport visibility
- **Scroll-to-End Button**: Quick scroll-to-bottom button in the floating action bar
- **Keyboard Edit Shortcut**: Press `i` to enter Markdown edit mode (Vim-style insert)
- **Kanban in New Window**: Open kanban boards in a new Electron window
- **Image Size Controls**: S/M/L image size options in the TipTap editor
- **Dataflow Diagram Interaction**: Click to select/deselect nodes and edges in dataflow diagrams
- **Timer Commands**: `/timer` commands available in the command palette
- **Short ID Search**: Search tasks by short ID in the command palette
- **Mobile Toolbar Toggle**: Collapse/expand mobile editor toolbar with pinned image button
- **CLI `ud apply`**: Create resources from YAML files with `ud apply -f`, auto-detects notes
- **User-Defined Skills**: Store custom skills in the config directory

### Improvements

- **Task Detail Performance**: Lazy-loaded heavy components, deferred TipTap editors and note rendering, individual selectors — faster navigation and rendering
- **Simplified Timer**: Merged into single `/timer` command with toast feedback

### Bug Fixes

- Fixed tag suggestions overlapping the confirm button
- Fixed `i` shortcut editing the wrong section
- Fixed Mermaid fullscreen SVG flashing on zoom/scroll
- Fixed partial UUID search not working in command palette
- Fixed mobile editor toolbar not sticking to viewport bottom
- Fixed Ctrl+D/U Vim shortcuts scrolling the wrong container

---

## v0.64.0 (2026-04-07)

### New Features

- **Anthropic AI Provider**: Configure Anthropic as a backend AI provider alongside OpenAI, with simplified provider type selection
- **Task Switcher**: Quickly switch between tasks from the workspace window
- **Workspace Top Bar**: Shows status icon, task ID with copy button for quick reference
- **Vim Navigation**: Ctrl+D/U for half-page scroll, Ctrl+O/I for task visit history
- **Mermaid Fullscreen**: View mermaid diagrams in fullscreen mode
- **CLI Improvements**: `--folder` flag for uploads; `ud get` defaults to 20 results with pagination
- **Audit Cleanup**: Automatic audit log cleanup based on retention settings
- **Landing Page Redesign**: New "Private AI Butler" positioning with refreshed design

### Bug Fixes

- Fixed CLI upload folder path handling
- Fixed Chinese translation for API key expiry option
- Fixed task loading when not in local cache
- Fixed Ctrl+O/I to navigate task history instead of browser history
- Fixed landing page font weights

---

## v0.63.3 (2026-04-05)

### Improvements

- Real-time sync connections now auto-refresh every 30 minutes to prevent stale connections

### Bug Fixes

- Fixed real-time sync connections dropping unexpectedly
- Fixed task updates via real-time sync potentially causing data inconsistency

---

## v0.63.2 (2026-04-05)

### Bug Fixes

- Fixed task not refreshing when description is updated via SSE

---

## v0.63.1 (2026-04-05)

### Improvements

- Share message now uses code entry page URL with simplified sharing instructions
- "Open in new tab" replaces remote workspace action for easier multi-window workflow
- Redesigned login pages with refined flat minimal design and decorative guide lines
- Share message button is now more prominent and includes both sharing links
- Real-time updates now work in Electron workspace windows

### Bug Fixes

- Fixed find-in-page in desktop app: input losing focus after first character and stuck matches
- Fixed group invite links not being reusable (removed count limit)
- Fixed share message saying "content" instead of "task"

---

## v0.63.0 (2026-04-05)

### New Features

- Desktop: Find-in-page with Ctrl+F / Cmd+F
- CLI: New `ud local-sync` command with watch mode for real-time sync
- CLI: New `api-resources` command, enhanced help text
- CLI: `/task` alias routes and `X-UD-Channel` audit header
- CWD input field in ad-hoc execution dialog
- "Copy Share Message" button in share dialog
- Cmd+R shortcut to run task
- Restored Cmd+W close window shortcut

### Documentation

- Rewritten Quick Start page covering all entry points
- Rewritten Domain Language page with all app domains
- New Custom Clients doc page
- New Everything-as-Code doc page
- Task concept added to onboarding welcome task
- Reorganized docs sidebar structure

### Bug Fixes

- Fixed task detail sidebar height and scrollbar issues
- Fixed sidebar bottom items cut off on mobile
- Fixed docs sidebar not scrollable on mobile
- Fixed inline editor toolbar scrollable on mobile, removed popup editor
- Fixed global scrollbar CSS affecting xterm viewport
- Fixed dashboard charts -1 dimension warning
- Fixed dataflow node connection handles on fold/collapse
- Fixed parent sidebar items: click name navigates, chevron toggles fold
- Renamed "Run Ad-hoc" to "Run"

---

## v0.62.1 (2026-04-03)

### Improvements

- CLI: AI work sessions now record notes more frequently and promptly, ensuring knowledge and progress survive session interruptions

### Bug Fixes

- Fixed Windows desktop app icon background transparency

---

## v0.62.0 (2026-04-03)

### New Features

- Quick Note: Gmail-style popup with Ctrl+N shortcut, full-screen Markdown editor, sidebar entry, mobile FAB collapses on scroll
- Command Palette: SSE-based real-time cache invalidation, shows both Title/Grep search modes
- Window Management: Ctrl+Q shortcut to cycle between windows with MRU ordering
- Dataflow: resizable image/note nodes, "Copy for AI" export
- Global default AI agent setting
- "Back to App" button for authenticated users on public pages
- Updated app icons

### Bug Fixes

- Fixed command palette stale cache, task deletion cleanup
- Fixed Quick Note editor stability (tiptap lifecycle, mount guards)
- Fixed dataflow pipe delete button not working
- Fixed Markdown simplified URL rendering
- Fixed mobile FAB positioning
- Fixed Windows Codex launch path resolution
- Fixed dataflow node viewport placement

---

## v0.61.3 (2026-04-02)

### Bug Fixes

- Fixed task detail sidebar scrolling — sidebar is now independently scrollable with hidden scrollbar

---

## v0.61.2 (2026-04-02)

### Improvements

- CLI: `ud describe task` output now clarifies it already includes all notes

### Bug Fixes

- AI provider configuration now defaults to OpenAI-compatible type and no longer auto-fills endpoint URLs

---

## v0.61.1 (2026-04-02)

### Improvements

- AI: configure AI providers directly from AI-powered panels without navigating to settings

---

## v0.61.0 (2026-04-02)

### New Features

- Dataflow: raw editor mode for editing node JSON data directly
- Dataflow: cross-diagram copy/paste for nodes
- Dataflow: multiple connections for note/image nodes
- Kanban: open multiple terminal windows from column dropdown
- CLI: kubectl-style note commands (get notes, apply note, delete note)
- CLI: board name lookup, get columns, and query board commands

### Bug Fixes

- Fixed command palette navigation always targeting main window in Electron
- Fixed Ctrl+Q now shows all windows including editors
- Fixed kanban column search tooltip showing "Batch actions" instead of "Search in column"
- Removed non-functional column search button
- Unified startup loading screens to match flat/minimal design

---

## v0.60.0 (2026-04-01)

### New Features

- Draw.io editor: explicit Save / Save & Close buttons with quit confirmation dialog
- Ctrl+S triggers save & close in all resource editors
- Resource editors open in dedicated windows (desktop) or new tabs (browser)
- Ctrl/Cmd+Enter shortcut for ad-hoc action dialog
- Dataflow: blue dashed lines for image node connections
- Dataflow: { } button in field editor to convert fields to objects
- Dataflow: recursive child field creation

### Bug Fixes

- Fixed resource editor windows unable to close due to iframe beforeunload
- Fixed copy/paste shortcuts not working in all Electron windows
- Fixed new Draw.io resources saving in wrong format
- Fixed Save button in new resource editor unexpectedly closing tab/window
- Fixed JS replace() corrupting $ patterns in user prompts
- Fixed Electron startup Service Worker database error

---

## v0.59.1 (2026-03-31)

### New Features

- Dataflow: Image Nodes — new image node type with folding, Ctrl+V paste, and Draw.io export
- Dataflow: Node-level Handles — connection handles on JsonNode and ProcessNode, enlarge on hover
- Dataflow: Title Links — clickable URL links in node titles
- Dataflow: Inline Child Fields — expand child fields inline for object/array fields

### Bug Fixes

- Fixed group node border display issues
- Fixed group title positioning overlapping content
- Fixed node handles not visible when connected
- Fixed redundant blue indicator dot on JsonNode header
- Fixed image node Draw.io export for data URLs

---

## v0.59.0 (2026-03-30)

### New Features

- Share Access Code — securely share content via access codes
- Dataflow: Group Nodes — visually group related nodes, edit group name & color
- Dataflow: Note Nodes — add notes with attachments, drag-to-attach to nodes/fields, collapsible
- Dataflow: Field Editor — inline editing of field name, example, and description
- Dataflow: Multi-select Delete — bulk delete selected elements

### Bug Fixes

- Fixed command palette Cmd+Enter not opening task in new window
- Fixed Draw.io editor not using user's language preference
- Fixed dataflow grouped node export positions
- Fixed dataflow parent-child relationships lost on save/reload

---

## v0.58.4 (2026-03-29)

### New Features

- Draw.io editor: import and export local .drawio files
- Export dataflow diagrams as .drawio XML
- Checklist items link directly to subtasks via task:// protocol

### Improvements

- Onboarding reorganized into 4 top-level categories with how-to subtasks
- Onboarding defaults to English

### Bug Fixes

- Fixed white screen after Electron app updates (stale cache)
- Fixed Draw.io export list items with incorrect vertical positioning
- Fixed resource links opening unnecessarily in new windows
- Fixed welcome task checklist not mirroring full subtask tree
- Fixed Level 1 category tasks missing subtask checklists

---

## v0.58.3 (2026-03-28)

### Improvements

- Updated homepage hero copy and marketing tagline

### Upgrade Notes (Self-Hosted)

- Environment variable `ADMIN_USERNAME` has been renamed to `ADMIN_EMAIL`. Please update your deployment configuration accordingly.

### Documentation

- Added Personal → Pro/Max migration guide

---

## v0.58.2 (2026-03-27)

No end-user facing changes in this release.

This release contains internal build and release workflow updates only.

---

## v0.58.1 (2026-03-27)

No end-user facing changes in this release.

This release contains internal build and release workflow updates only.

---

## v0.58.0 (2026-03-27)

### New Features

- Dataflow canvas box selection — drag to select multiple nodes at once
- Merge/append import for dataflow diagrams — import without replacing existing work
- Topological layout for imported nodes — auto-arranged for readability
- Accept simplified AI format for dataflow graph import
- Warning shown on failed dataflow graph import
- Improved AI prompt for dataflow diagram generation
- Migrate-from-personal flag for self-hosted Pro/Max tier migration

### Improvements

- Zoom out further in dataflow canvas

### Bug Fixes

- Fixed advanced search not triggering initial search on page load
- Fixed onboarding dialog unmounting early, leaving empty task list
- Fixed terminal not auto-focusing when workspace window gains focus

---

## v0.57.0 (2026-03-26)

### New Features

- Dataflow multi-field selection — Ctrl+Click to select multiple fields with 7-color highlight palette

### Bug Fixes

- Fixed task attachments not syncing properly with resource store
- Fixed long task titles overflowing in links section

### Improvements

- Thin scrollbar applied globally for a cleaner interface

---

## v0.56.0 (2026-03-25)

### New Features

- Kanban cards show assignee avatars with assignee filter in toolbar
- Scheduled database backups with configurable backup owner
- Delete action in scheduled jobs dropdown menu
- Refresh button on resources page
- "Run Ad-hoc" moved to first position in workspace menu

### Bug Fixes

- Fixed onboarding dialog blocking existing users, now dismissible via click-outside or Escape
- Fixed cross-origin file downloads
- Fixed refresh button not resetting resource cache
- Fixed audit column migration table names and field widths
- Hidden backup UI when using PostgreSQL

---

## v0.55.1 (2026-03-24)

### New Features

- Task Assignee — assign team members to tasks directly from the task properties panel
- Audit channel tracking for better change history visibility

### Bug Fixes

- Fixed dialog overflow when displaying long content
- Fixed edit column dialog layout overflow with long conditions

---

## v0.55.0 (2026-03-24)

### New Features

- Gantt chart view for task scheduling — visualize tasks on a timeline with start and end dates
- Drag-to-resize Gantt chart bars to adjust task dates directly
- Kickoff (start date) field for tasks, enabling calendar and Gantt planning
- Updated list view icon, gallery view now supports selection

### Bug Fixes

- Fixed metadata not flowing through account/budget/expense creation
- Fixed kanban board filter being dropped when column has ORDER BY

---

## v0.54.2 (2026-03-23)

### New Features

- Batch select, delete, and move files to folders in File Storage view
- Command palette tasks now sorted by most recently updated

### Bug Fixes

- Fixed H4 and H5 heading styles missing in rich text editor
- Fixed timeline status segment being clipped when too narrow

---

## v0.54.1 (2026-03-23)

### New Features

- Edit drawio, dataflow, and text resources directly from the detail page

### Bug Fixes

- Fixed command palette text overflow in title and preview content
- Fixed workspace working directory resolution from task/board metadata in TUI

---

## v0.54.0 (2026-03-23)

### New Features

- Storage class management — Admin UI for creating, editing, deleting, and testing storage classes with backup replication, user/group/system assignment hierarchy, and resolution overview
- Fullscreen mode for Kanban board
- Heading H4 & H5 support and clear formatting in markdown/bubble menu editor

### Improvements

- CLI migration: unified metadata-based idempotent incremental migration for all entity types

### Bug Fixes

- Fixed storage class edit modal overwriting secrets with masked values

---

## v0.53.4 (2026-03-21)

### New Features

- Referral hint in workspace limit dialog — invite friends to unlock more workspaces
- Platform hints integrated into download dialog popup
- Growth trend line charts on admin dashboard

### Improvements

- Code blocks now scroll horizontally within their container
- Dialogs are scrollable on small viewports with tighter spacing
- Workspace limit description updated to mention feedback unlocks

### Bug Fixes

- Fixed ISO date format handling in growth chart X-axis labels
- Fixed dialog content overflow on small screens

---

## v0.53.3 (2026-03-20)

### Improvements

- Added a dedicated "preview in new window" button for opening detail pages in a separate window

### Bug Fixes

- Fixed detail page to always open in a new window instead of navigating away from the current view

---

## v0.53.2 (2026-03-20)

### New Features

- Resource preview: open previewed files in a new window for side-by-side viewing
- Markdown editor: translate selected text directly from the bubble menu
- Download dialog: added referral hint with profile link and Discord community link

### Bug Fixes

- Fixed Ctrl+Q keyboard shortcut not working correctly

---

## v0.53.1 (2026-03-20)

### Bug Fixes

- Fixed desktop app startup crash caused by SQLite database migration error

---

## v0.53.0 (2026-03-19)

### New Features

- Keyboard shortcuts reference section on profile page
- Workspace switcher command palette (Ctrl+Q)
- Fold/unfold all and refresh shortcuts in CLI board view

### Bug Fixes

- Fixed drawio files losing original format when saving
- Fixed Electron app singleton lock not cleaning up properly on startup
- Fixed duplicate case handling in column condition builder
- Adjusted table of contents breakpoint for better viewport compatibility
- Fixed database migration failure for pre-existing databases missing workspace_sessions table

---

## v0.52.0 (2026-03-19)

### New Features

- Configurable query widgets on dashboard with settings icon
- Customize widget size and display order
- Widget configurations are persisted server-side via preferences

### Improvements

- Query string always shown in dimmed style for better readability

### Bug Fixes

- Fixed missing group_id columns in accounts table
- Fixed dashboard store persistence merge strategy
- Fixed incorrect SQL-like query syntax format

---

## v0.51.4 (2026-03-19)

### Improvements

- Refined referral reward card with updated description
- Improved invite code section to show referral benefits

---

## v0.51.3 (2026-03-19)

### New Features

- Added invite code display and referral reward card to the profile page for easy access and copying

---

## v0.51.2 (2026-03-18)

### New Features

- Added referral reward system — earn rewards by sharing invite codes for desktop app downloads
- New download dialog with Discord community join prompt and invite code entry

---

## v0.51.1 (2026-03-18)

### Improvements

- Added Configure link to the Implementation Tool dropdown for quick access to AI provider settings

### Bug Fixes

- Fixed entity links not working in Safari browser
- Fixed kanban board not filtering by default tags in CLI TUI view
- Fixed missing translation keys for kanban prompt and hooks settings

---

## v0.51.0 (2026-03-18)

### New Features

- Redesigned Add to Board panel — shows all boards with type labels and ownership info, private boards shown as read-only, sharing warning when adding to shared boards
- Kanban AI prompt setting — configure AI prompts when creating boards
- Email and linked identity providers now displayed on profile page

### Improvements

- Board removal confirmation now shows group name and tags list
- Removal confirmation shown for all boards, not just shared ones
- Refresh buttons now show spin animation for visual feedback

### Bug Fixes

- Fixed profile page crash
- Improved Chinese translations for more natural phrasing

---

## v0.50.1 (2026-03-17)

### Improvements

- Internal maintenance and stability improvements

---

## v0.50.0 (2026-03-17)

### Improvements

- Enhanced permission auditing — bulk permission changes now correctly track who made them and emit audit events

### Bug Fixes

- Fixed bulk permission updates not tracking the updater and not emitting audit events

---

## v0.49.6 (2026-03-17)

### Improvements

- Simplified board filtering — boards now use default tags instead of raw query syntax

### Bug Fixes

- Fixed various UI glitches in board settings panel (scrollbar, borders, focus rings)

---

## v0.49.5 (2026-03-17)

### New Features

- Board query scoping — Kanban boards can now filter tasks using a board-level query, with a scope indicator badge showing when filtering is active

### Bug Fixes

- Fixed break reminder timer resetting when navigating between pages

---

## v0.49.4 (2026-03-16)

### New Features

- Added OpenCode as a built-in AI agent option
- Workspace window limit dialog now shows a thank-you message

### Bug Fixes

- Fixed workspace close events being lost during app shutdown
- Fixed Safari navigating to custom protocol URLs in markdown links

---

## v0.49.3 (2026-03-16)

### Bug Fixes

- Fixed ugly scrollbar and layout shift in Gantt charts
- Fixed Linux binary execute permissions in CI pipeline

---

## v0.49.2 (2026-03-16)

### Bug Fixes

- Fixed monthly chart click navigation not working after recharts upgrade

---

## v0.49.1 (2026-03-16)

### New Features

- Daily spending chart — new per-day summary chart on the transactions page

### Improvements

- Simplified CLI installation to npm only

### Bug Fixes

- Fixed monthly chart hover index type error

---

## v0.49.0 (2026-03-15)

### New Features

- Task Status Timeline — new Gantt chart page showing task status changes over time, letting you visualize how tasks flow through statuses
- Status Changes Feed — dashboard "Recently Updated" widget replaced with a live feed of task status changes
- Knowledge Graph Tag Filter — filter nodes by tag in the knowledge graph view
- Kanban Subtask Preview — subtasks now shown directly in the kanban card preview modal

---

## v0.48.1 (2026-03-15)

### New Features

- Task preview below search results on mobile for quick context
- Title/Grep segmented control on mobile command palette
- Section-level add task button in board list view
- Inline search and tag filter in list view

### Improvements

- Tag suggestions sorted by last used instead of alphabetical

### Bug Fixes

- Fixed focus ring clipping on title input in create task dialog

---

## v0.48.0 (2026-03-14)

### New Features

- Subtask ordering with drag-and-drop reordering
- Show all workspace windows instead of just current board
- Go-to-parent button in epic view for quick navigation
- Open-externally buttons now navigate within the current window
- CLI: `--parent` and `--subtask` flags for `ud task unlink`

### Improvements

- Optimistic updates for subtask drag-and-drop (instant visual feedback)

### Bug Fixes

- Relations graph now shows when task has only subtasks
- Fixed subtask title alignment and styling
- Fixed drag handle causing layout shift

---

## v0.47.1 (2026-03-14)

### Improvements

- Optimized Linux desktop app build pipeline

---

## v0.47.0 (2026-03-14)

### New Features

- Mermaid diagram rendering in TipTap editor with fullscreen pan-zoom preview and SVG download
- Task relationships restructure: dedicated Parent, Subtasks, and Linked sections with subtask progress bar
- CLI subtask support with `--parent` and `--subtask` flags, subtask display in task detail
- Configurable storage quota via admin system config
- Local sync frontmatter support for parent, subtasks, and linked fields

### Improvements

- Add existing task as subtask dialog for quick subtask creation

### Bug Fixes

- Fixed mermaid SVG sanitization for XML parsing on download
- Fixed fullscreen preview invisible on light mode
- Fixed resource detail page preview inconsistency
- Fixed user role not passed through upload quota validation paths
- Fixed subtask progress count not using backend data

---

## v0.46.6 (2026-03-13)

### Improvements

- Added additional showcase image for the access control feature on the homepage

---

## v0.46.5 (2026-03-13)

### Bug Fixes

- Fixed CLI binary auto-update: the desktop app now silently updates the CLI on startup
- Fixed child window size: new windows now default to a larger size showing desktop view
- Removed automatic DevTools popup that was interrupting users

---

## v0.46.4 (2026-03-13)

### Bug Fixes

- Fixed Linux dock icons displaying in grayscale instead of color (sRGB conversion)
- Child windows now open much faster (reduced fallback timer from 5s to 500ms)

---

## v0.46.3 (2026-03-13)

### Bug Fixes

- Fixed child window display issues on Linux with fallback show timer and error handling
- Fixed Electron desktop app builds for macOS and Windows by using prebuilt native binaries

---

## v0.46.2 (2026-03-13)

### Improvements

- Added mobile board selector and view toggle to kanban list page

### Bug Fixes

- Fixed database migration failing on fresh installs
- Fixed board metadata (workspace working directory) lost during updates
- Fixed tags wrapping to multiple lines
- Fixed mobile sidebar toggle visibility
- Fixed Linux desktop app terminal not rendering

---

## v0.46.1 (2026-03-12)

### Bug Fixes

- Fixed expired login sessions cached in the browser bypassing the login page and showing the onboarding dialog

---

## v0.46.0 (2026-03-12)

### Improvements

- Database upgrades now use versioned SQL migrations for more reliable schema management
- Fixed a startup crash on desktop (SQLite) caused by legacy database column cleanup

---

## v0.45.2 (2026-03-12)

### New Features

- Command palette now highlights search terms in results and shows note previews
- Navigation commands consolidated into a single /nav submenu for a cleaner command palette

### Bug Fixes

- Fixed kanban sidebar icon not navigating directly to the selected board
- Fixed /board command not navigating to the selected board correctly

---

## v0.45.1 (2026-03-12)

### Improvements

- Added integration test framework for better release quality assurance

---

## v0.45.0 (2026-03-12)

### New Features

- Command palette now supports grep search mode — press Tab to toggle between title-only and full-text search (title + description + notes)
- Added "Go to Board" button in workspace TaskPanel
- Resource preview now supports multiple text formats, markdown preview, and docx/xlsx preview
- Added text resource support for task attachments

---

## v0.44.5 (2026-03-11)

### New Features

- Added /windows command to command palette for quick window switching
- Dataflow nodes now support description fields with edit button and hover tooltip

### Improvements

- Replaced familiar features section with highlights gallery on comparison page

### Bug Fixes

- Fixed kanban window title not showing the selected board name

---

## v0.44.4 (2026-03-11)

### Bug Fixes

- Hidden history actions (floating button and context menu) for read-only shared tasks
- Fixed workspace terminal not inheriting the board's configured working directory

---

## v0.44.3 (2026-03-11)

### New Features

- Workspace now enforces a window limit; unlock more windows with a license key
- Task ID is now displayed beneath the task title in the Workspace task panel

### Bug Fixes

- Fixed finance data not refreshing after preset data cleanup or logout
- Hidden the create board button on mobile view

---

## v0.44.2 (2026-03-11)

### New Features

- Workspace switcher dropdown in workspace TaskPanel
- "Save to udctl" button in standalone editor

### Bug Fixes

- Fixed frontmatter block corruption in visual editor
- Fixed editor instances not properly separated per mode

---

## v0.44.1 (2026-03-11)

### New Features

- Inline workspace bar on kanban board page

### Bug Fixes

- Fixed page-level horizontal scroll during kanban drag
- Fixed auto-scroll continuing when cursor moves past scroll container edge
- Fixed kanban drag-to-offscreen columns and right margin
- Fixed toolbar scrolling away — now sticks below title bar
- Hidden all write actions for read-only shared tasks

---

## v0.44.0 (2026-03-10)

### New Features

- Standalone Markdown editor in the desktop app — open and edit .md files directly

### Bug Fixes

- Fixed missing custom protocols in Electron protocol filter

---

## v0.43.0 (2026-03-10)

### New Features

- k9s-style TUI overhaul: 3-section layout, two-column header with branding and context info
- TUI kanban view: vertical columns with expand/collapse, board drill-down navigation
- TUI workspace support: launch from task detail, PTY management, action picker
- Edit tasks in `$EDITOR` from TUI with frontmatter format
- Create new tasks via editor in TUI
- k9s-style `/` filter for all TUI resource views
- `:ctx` command to switch contexts, shows API URL and user info in header
- Command mode accessible from any view
- Backend liveness indicator in TUI header
- Resource shortname and plural aliases for CLI commands
- "Open Claude (task context)" workspace action

### Improvements

- Arrow up/down navigation in table while in filter mode

### Bug Fixes

- Fixed expenses table padding so DATE column is not truncated
- Fixed view not restored when leaving workspace picker
- Fixed goroutine leak on workspace detach and reattach
- Fixed TUI layout issue on workspace reattach

---

## v0.42.1 (2026-03-09)

### Improvements

- Added internationalization support for kanban board fields and placeholders

### Bug Fixes

- Fixed hooks toggle requiring correct project directory context

---

## v0.42.0 (2026-03-09)

### New Features

- Board permission system: set boards as read-only, enforce permission ceiling for tasks
- Permission toggle in board share modal
- Read-only visual feedback for shared tasks and boards
- Transfer task ownership when sharing to board's group
- Click-to-enlarge image preview in rich text editor
- Kanban: create button moved next to settings for easier access
- Project-level hook injection with per-board consent toggle

### Improvements

- Cleaner image display in rich text editor (removed border-radius)

### Bug Fixes

- Fixed drag overlay escaping board container bounds
- Code blocks now scroll horizontally instead of wrapping
- Fixed white-space handling in code blocks
- Fixed drag-and-drop error with dynamic sensors

---

## v0.41.6 (2026-03-09)

### Improvements

- Kanban drag-and-drop order now persists across page reloads

### Bug Fixes

- Fixed kanban column display query
- Fixed kanban task sorting for consistent drag-and-drop feedback
- Fixed default query sort order

---

## v0.41.5 (2026-03-09)

### Bug Fixes

- Fixed PowerShell argument mangling on Windows that could cause CLI commands to fail
- Fixed variable word-splitting in workspace commands on Windows

---

## v0.41.4 (2026-03-08)

### Improvements

- Internal code optimization and maintainability improvements

---

## v0.41.3 (2026-03-08)

### Improvements

- Desktop app workspace agent starts faster — skills prompt is now embedded at build time instead of requiring a runtime CLI call

---

## v0.41.2 (2026-03-08)

### Improvements

- CLI now defaults to official server URL (ud.oatnil.com)
- Workspace desktop actions now show a confirmation dialog instead of a tooltip hint

### Bug Fixes

- Fixed kanban board card ordering not persisting after drag-and-drop
- Fixed workspace agent command execution reliability

---

## v0.41.1 (2026-03-08)

### Bug Fixes

- Fixed infinite loop in tag condition filtering that could cause the page to freeze

---

## v0.41.0 (2026-03-08)

### New Features

- Multi-account switching: save up to 5 accounts and switch between them without logging out, available in sidebar, login page, and profile page
- Task board in CLI: `ud task` now shows which board a task belongs to
- Unified onboarding flow: visitor account creation and sample data generation are now separate steps with clear progress indication
- Scheduled jobs: Run Now promoted to a direct button for easier access; preset data cleanup defaults to disabled

### Improvements

- Preference store now persists to localStorage for instant rendering on page reload

### Bug Fixes

- Fixed chart rendering warnings in dashboard
- Fixed stale pinned tasks appearing from cache after updates

---

## v0.40.0 (2026-03-08)

### New Features

- ud vs Obsidian comparison page: full landing page with feature comparison table, familiar features checklist, and pain point solutions
- Obsidian showcase section on homepage with image gallery
- Post-login onboarding dialog with language selection
- Admin workspace management page for system-wide daemon and session monitoring
- CLI `ud apply` now supports board field for direct board task creation
- Windows remote workspace agent support via PowerShell hook script
- Refresh button on workspace monitor page
- In-app remote workspace setup guide

### Improvements

- /tasks now redirects to kanban board view
- Pinned task cache uses stale-while-revalidate for faster rendering

### Bug Fixes

- Fixed kanban card floating outside board when dragged beyond the last column

---

## v0.39.0 (2026-03-07)

### New Features

- Workspace: Full remote workspace system with daemon registration & discovery, SSE event streaming, session tracking & agent spawning, control signals (stop/read-new-instruction), action blacklist for security, and frontend trigger & viewer UI
- Real-time task note notifications via SSE for workspace updates

### Bug Fixes

- Fixed CLI unable to run ud commands in spawned Claude Code agent sessions
- Fixed CLI passing task_id as prompt to Claude Code agent
- Hardened CLI daemon with safe ID truncation, SSE backoff reset, and consistent error handling
- Fixed SSE endpoint response interceptor causing connection issues

---

## v0.38.10 (2026-03-06)

### Bug Fixes

- Removed China download option from subscription desktop section

---

## v0.38.9 (2026-03-06)

### Bug Fixes

- Fixed ad-hoc command execution starting agent without a prompt
- Improved board type selection — shared is now default with clearer descriptions

---

## v0.38.8 (2026-03-06)

### New Features

- Added directory path picker for board project settings

### Bug Fixes

- Fixed context hint ordering for better task workflow

---

## v0.38.7 (2026-03-06)

### Bug Fixes

- Fixed ud CLI skills command compatibility
- Fixed prompt context for non-Claude AI agents
- Fixed prompt handling on Windows to prevent argument splitting

---

## v0.38.6 (2026-03-06)

### Bug Fixes

- Fixed Codex CLI prompt handling to properly combine system and user prompts
- Fixed argument splitting issue when passing prompts to Codex

---

## v0.38.5 (2026-03-06)

### New Features

- CLI: Added login hint to `set-context` command and `--name/-n` flag to `login` for easier authentication

### Bug Fixes

- Fixed workspace terminal not resolving user's full PATH correctly
- Removed stale /view command from command palette

---

## v0.38.4 (2026-03-06)

### Bug Fixes

- Fixed workspace launch failing on Windows due to PowerShell command parsing issues

---

## v0.38.3 (2026-03-06)

### New Features

- Dashboard account and budget widgets now show recent items
- Dashboard transaction widget shows 3 most recent transactions
- CLI: New migrate command for server-to-server data migration

### Bug Fixes

- Fixed dashboard accounts donut chart color inconsistencies
- Fixed dashboard accounts widget layout misalignment with budget and transactions widgets
- Fixed CLI saved-query and task-view list response formats

---

## v0.38.2 (2026-03-06)

### Improvements

- Internal stability and tooling improvements

---

## v0.38.1 (2026-03-06)

### New Features

#### System Info Viewer

- Admins can view database type, version, and size metadata directly in System Config

#### Dataflow Export as AI Prompt

- Copy dataflow diagrams as structured prompts for use with AI tools

#### Delete Tasks from Saved Queries

- Delete tasks directly from saved query result lists without navigating away

### Improvements

- AI assistant now describes its current task context
- Predefined saved query names and preset data cleanup jobs translated in Chinese/English

### Bug Fixes

- Fixed dataflow copy prompt to produce importable JSON format
- Fixed CLI install configuration

---

## v0.38.0 (2026-03-05)

### New Features

#### Board Creation Experience

- New visible "Create Board" button in kanban header for easy board creation
- Create Board dialog now includes advanced settings (description, visibility), expanded by default
- System boards guide you to create your own custom boards

#### Preset Data for New Users

- New users automatically receive sample data to explore the app
- Tag-based cleanup lets you remove all preset data with one click when ready

#### Desktop CLI Auto-Configuration

- Desktop app automatically configures CLI personal context on login — no manual setup needed

### Improvements

- Simplified onboarding from 30 to 10 tasks with more accurate content
- Shared board description better explains collaboration features

### Bug Fixes

- Fixed crash when clicking Create Board button
- Fixed preset data notice with cleanup link on welcome task
- Fixed Windows CLI path setup issue

---

## v0.37.9 (2026-03-05)

### Improvements

- Desktop app now automatically installs the ud CLI and configures Claude Code hooks on startup — no manual setup needed

### Bug Fixes

- Fixed Windows CLI path mismatch between install and workspace terminal
- Removed manual CLI install option from profile page (now automatic)

---

## v0.37.8 (2026-03-05)

### Bug Fixes

- Fixed Windows CLI compatibility issue
- Fixed desktop app package identification

---

## v0.37.7 (2026-03-05)

### Improvements

- Homepage showcase updated with resources feature images for a richer visual experience

---

## v0.37.6 (2026-03-05)

### New Features

- Added "Download Desktop App" button to the home page for easy access to the desktop client
- CLI now supports get/describe commands for expenses, budgets, and accounts

---

## v0.37.5 (2026-03-04)

### Improvements

- Main window close confirmation dialog now supports Chinese and English

---

## v0.37.4 (2026-03-04)

### New Features

#### Board Terminal

- Open AI agent terminals directly from kanban board headers, with support for multiple concurrent terminals
- Choose specific AI agents for individual actions and launch ad-hoc workspace actions

#### Real-Time Status Updates

- Workspace status now updates in real-time via Server-Sent Events for faster and more reliable updates

#### Close Confirmation

- The app now asks for confirmation before closing the main window when child windows (workspaces) are open, preventing accidental data loss

### Bug Fixes

- Fixed board terminal prompts including unnecessary task context
- Agents can now be started interactively when no prompt is provided
- Fixed agent selection dropdown display layering issue

---

## v0.37.3 (2026-03-04)

### New Features

#### Epic View

A new subtask tree visualization page showing task hierarchy:

- Navigate from task detail to Epic View for a full subtask tree
- Expand/collapse all nodes to quickly browse or focus on specific branches
- Quick-add subtasks directly within the tree
- Clickable task titles for fast navigation to task details

#### Subtask Progress Indicator

- Task list items and task detail page show subtask completion progress
- Progress bar displayed in linked tasks section

#### Workspace Event History

- Monitor page now tracks workspace status changes over time
- Workspaces auto-marked as idle on open for accurate event tracking

### Improvements

- Mobile hero section uses horizontal pill tabs for better browsing

### Bug Fixes

- Fixed kanban cards disappearing on refresh and after creating a new card
- Fixed workspace event history not always showing on monitor page

---

## v0.37.2 (2026-03-04)

### Bug Fixes

- Fixed workspace actions causing infinite re-render loop

---

## v0.37.1 (2026-03-04)

### New Features

#### Interactive Feature Showcase

- Home page feature cards now support click interaction with multi-image galleries, auto-rotation, left/right navigation, and click-to-enlarge lightbox
- Added "Try Now" button for visitors to instantly try the platform from the home page
- Updated descriptions for tasks, finance, workspace, resources, and localsync features

#### Workspace Window Status Indicator

- Workspace window titles now show status emoji for at-a-glance monitoring

### Bug Fixes

- Fixed infinite request loop when loading kanban columns
- Fixed infinite loop in agent selector
- Fixed linked task sorting to use update time consistently
- Removed non-functional Export PDF button from mobile view

---

## v0.37.0 (2026-03-04)

### New Features

#### Workspace Settings Redesign

- Settings page reorganized into CLI, Workspace, and Integrations sections for clearer navigation
- Built-in workspace actions and agent CLIs now visible as read-only items in settings
- Click on built-in actions and agents to view their full details

#### Configurable Agent CLIs & Per-Task Working Directory

- Add custom agent CLIs for workspace automation
- Configure working directory per task for context-aware CLI commands
- CLI context configuration available in board & task workspace

#### Quick Custom Action Access

- "Add Custom Action..." link added to workspace dropdown for quick access
- Custom action form now pre-filled with useful examples instead of empty placeholders

### Improvements

- Board settings and kanban dropdown menus fully localized (i18n)

### Bug Fixes

- Fixed custom action prompts containing unnecessary placeholders

---

## v0.36.9 (2026-03-03)

### New Features

- Workspace actions now use a template system for better organization
- Agents show a green "Planning" status when in plan mode
- New "Check Implementation" action in workspace dropdown

### Bug Fixes

- Removed invalid "shell" option from board implementation tool choices

---

## v0.36.8 (2026-03-03)

### Bug Fixes

- Adjusted workspace status dot size on kanban cards to match adjacent icons

---

## v0.36.7 (2026-03-03)

### Bug Fixes

- Fixed workspace status dot showing on kanban cards even when no workspace window is open

---

## v0.36.6 (2026-03-03)

### New Features

#### Resource Tags

- Resources now support tags for better organization and filtering

#### Kanban Agent Status

- Workspace agent status is now displayed directly on kanban cards

### Bug Fixes

- Unified workspace status colors for a more consistent look

---

## v0.36.5 (2026-03-03)

### New Features

#### Workspace Enhancements

- Added "Open Shell" option to workspace dropdown for quick terminal access
- Agent now knows the current task ID, enabling more context-aware assistance

### Bug Fixes

- Fixed kanban task creation dialog focusing on description instead of title
- Fixed workspace agent status not updating during permission and input dialogs

---

## v0.36.4 (2026-03-03)

### Improvements

- Removed calculator widget from expense and income dialogs for a cleaner interface
- Idle agent status now uses blue color for better visual distinction from working status

### Bug Fixes

- Fixed vertical scrolling not working on remaining public pages

---

## v0.36.3 (2026-03-03)

### New Features

#### Workspace Monitor

- New workspace monitor page for a bird's-eye view of all active workspaces
- Quickly accessible from the command palette
- Workspace task panels include a shortcut to open tasks in the main window for editing

### Improvements

- Status icons displayed alongside task titles in workspace panels

### Bug Fixes

- Fixed status icon alignment in workspace task panels

---

## v0.36.2 (2026-03-02)

### Improvements

- Desktop app profile page now shows a hint to install the CLI from Integrations

### Bug Fixes

- Fixed workspace limit dialog redirecting to wrong section
- Fixed vertical scrolling not working on public pages (subscribe, contact, docs)

---

## v0.36.1 (2026-03-02)

### Improvements

- Window titles now show WK/Task prefix for easy identification

### Bug Fixes

- Fixed double horizontal scrollbar on kanban page
- Fixed agent status cross-contamination between workspaces

---

## v0.36.0 (2026-03-02)

### New Features

#### AI Workspace Real-Time Status Detection

- Workspace windows now show real-time AI agent status (working/idle/offline)
- Status displayed as emoji prefix in window titles for quick recognition
- Idle status uses amber indicator for better attention

#### Task Pinning

- Pin/unpin button on task detail page to keep important tasks at the top

#### Electron Task Windows

- Open dedicated windows for tasks in the desktop app for parallel workflows
- Window titles display the task name for easy identification

#### Registration Language Preference

- Language preference selector added to the registration form

### Improvements

- Workspace notes now sorted by creation time (newest first)

---

## v0.35.7 (2026-03-01)

### New Features

#### Workspace Experience Improvements

- Workspace window titles now display the task name for easy identification
- Start implementation directly from the kanban task preview modal

### Improvements

- A confirmation dialog now appears before redirecting to the CLI install page

---

## v0.35.6 (2026-03-01)

### New Features

#### ud CLI Resource Sync Enhancements

- Added `--concurrent` flag for faster file synchronization
- Added filtering flags for selective file synchronization

### Bug Fixes

- Fixed scrollbar visibility in kanban columns while keeping scroll functionality

---

## v0.35.5 (2026-03-01)

### New Features

#### Break Reminder Widget

A new dashboard widget to help you take regular breaks:

- Countdown timer with customizable intervals (supports hours, minutes, seconds, e.g. "2m3s")
- In-app popup alerts with editable reminder titles
- Sound beep fallback when system notifications are suppressed

#### Transaction Widget

The dashboard expense widget has been upgraded to a transaction widget with a donut chart for visual income/expense breakdown.

#### Saved Query Improvements

- Duplicate saved queries with one click
- Create query dialog upgraded to a sheet drawer with preset query shortcuts
- Added "AI gen without Kanban" preset query

### Bug Fixes

- Fixed multiple break reminder issues (notification delivery, countdown display, timer stopping)
- Fixed popup title showing fixed text instead of custom message
- Fixed toggle not blocked when input has errors

---

## v0.35.4 (2026-03-01)

### New Features

#### Task Custom Metadata

View all metadata fields on task details and add custom key-value fields to any task.

#### Saved Query Task Actions

Change task status and share tasks to boards directly from saved query result rows.

### Bug Fixes

- Fixed task session creation failing with non-ASCII titles

---

## v0.35.3 (2026-02-28)

### New Features

#### Budget Share-to-Group

Share budgets with groups using Unix-style permission controls (read/write/admin) for collaborative budget management.

### Bug Fixes

- Fixed cash flow summary not rendering on mobile when subcategories exist but data is empty

---

## v0.35.2 (2026-02-28)

### New Features

#### Workspace Window Limit for Personal Tier

Personal tier users can now open up to 2 implementation windows at a time. An upgrade prompt appears when the limit is reached, with a link to get a Pro license.

#### Personal Tier Credentials Display

Personal tier users can now view their default login credentials on the profile page, making it easy to use with the CLI or other clients.

#### CLI Availability Check

The app now checks if the ud CLI is installed when using "Start Implementation" and prompts you to install it if needed.

---

## v0.35.1 (2026-02-28)

### New Features

#### Install CLI from Desktop App

You can now install the ud command-line tool directly from the desktop app — no need to install via Homebrew separately. Go to Settings > Integrations to set it up.

- One-click install with automatic system PATH configuration
- Shows installation status and path
- Detects externally installed CLI (e.g., via Homebrew)

#### Task Detail Refresh

Added a refresh button to task detail pages for quickly reloading the latest data.

### Bug Fixes

- Fixed monthly cash flow chart not displaying correctly on mobile

---

## v0.35.0 (2026-02-28)

### New Features

#### Workspace: AI-Powered Task Implementation

Start implementing tasks directly from the Kanban board with the new embedded terminal workspace:

- New "Start Implementation" button on the task detail page to kick off implementation
- Embedded terminal workspace launches Claude Code with your task context
- Board-level project directory configuration ensures the workspace opens in the right location

#### Monthly Income/Expense Chart

New bar chart on the transactions page showing monthly income vs. expenses at a glance, collapsed by default for a cleaner layout.

### Improvements

- Board edit dialog converted to a drawer layout with project directory configuration

---

## v0.34.7 (2026-02-27)

### New Features

#### Command Palette Preview

The command palette now includes a preview panel with a split layout for viewing task descriptions.

### Improvements

- Identity providers settings page now supports Chinese and English

### Bug Fixes

- Fixed active view not auto-refreshing after localsync pushes tasks

---

## v0.34.6 (2026-02-27)

### Bug Fixes

- Fixed cross-domain API URL handling for self-hosted deployments
- Fixed identity config page redirect URL display

---

## v0.34.5 (2026-02-26)

### New Features

#### Budget Monthly View

A new monthly budget view with a month picker for viewing and managing budgets by month, making it easier to track spending over time.

#### Budget Concepts Page

New documentation page explaining budget concepts and domain language to help you understand budget management terminology.

### Improvements

- AI "Feel Lucky" feature now includes source task references for better context

### Bug Fixes

- Fixed budget page layout issues on mobile devices

---

## v0.34.4 (2026-02-26)

### New Features

#### Feel Lucky Dashboard Widget

A new "Feel Lucky" widget on the dashboard for knowledge exploration — randomly discover and explore content from your knowledge base.

#### AI Provider Internationalization

AI provider configuration dialog and settings section now fully support Chinese and English.

### Improvements

- Added how-to guide for configuring AI providers

### Bug Fixes

- Fixed how-to guide navigation redirect
- Fixed file upload paths for task-from-vision and task-from-image
- Fixed AI provider startup configuration
- Improved AI error handling in Feel Lucky feature

---

## v0.34.3 (2026-02-25)

### New Features

#### Content Outline (Table of Contents)

A new content outline on the task detail page that automatically detects headings in the visible section:

- Navigate headings in both task descriptions and notes
- Available in both normal view and zen mode
- Smooth fade-in/fade-out animation

#### Redesigned Sidebar Toggle

New sidebar toggle with a vertical line and round button on the right edge, providing a cleaner and more elegant design.

#### Zen Mode Improvements

- Added right-edge back button for easy navigation
- Content outline (TOC) available in zen mode

#### Auto-collapse Sidebar

Left sidebar auto-collapses on task detail pages for more reading space.

### Improvements

- Auto-focus editor and position cursor at double-click location
- TOC hides automatically when editing content
- Wider content outline for better readability
- Removed Export PDF action button for cleaner task detail interface

### Bug Fixes

- Fixed print view to keep page numbers while hiding browser header
- Fixed sidebar toggle position to avoid scrollbar overlap
- Fixed content outline repositioning when sidebar state changes

---

## v0.34.2 (2026-02-25)

### New Features

#### Deadline Display in Kanban View

Tasks with deadlines now display the due date directly in both kanban list view and kanban cards, making it easier to track time-sensitive tasks at a glance.

#### @ Mention Menu in Editor

Type `@` in the rich text editor to bring up a mention menu. Quickly reference tasks, budgets, and other entities by searching and selecting from the popup menu.

### Bug Fixes

- Fixed deadline date format to show year when the deadline is not in the current year
- Fixed deadline date format to respect locale settings (Chinese/English)
- Improved deadline positioning inline after task title for better visual alignment
- Fixed alignment consistency for deadline badges across list rows
- Fixed arrow key navigation in the @ mention menu
- Fixed Chrome extension source code link URL

---

## v0.34.1 (2026-02-24)

### New Features

- Command palette: added `/localsync` command to quickly trigger local sync

### Bug Fixes

- Fixed task owner unable to edit task when shared as read-only
- Fixed local sync failing to parse filenames with spaces

---

## v0.34.0 (2026-02-23)

### New Features

#### Flat File Local Sync

Local sync now uses flat `.md` files instead of nested UUID folders, making it easier to browse and edit tasks in your file explorer or Obsidian.

#### Wikilink & Markdown Link Resolution

`[[wikilinks]]` and `[text](./file.md)` links between tasks are automatically resolved during sync, preserving cross-references between your tasks.

#### Full Push to Remote

New button to force-push all local files to the app at once.

#### Task Navigation History

Browser-style back/forward navigation arrows on the task detail page for quickly switching between tasks.

### Improvements

- Push/pull buttons now clearly show direction (Local → App, App → Local)
- Bare `.md` files with no frontmatter are accepted as tasks with default fields
- Local Sync promoted to its own section in Settings

### Bug Fixes

- Fixed macOS dock icon sizing and proportions
- Navigation arrows always visible with cached fallback

---

## v0.33.2 (2026-02-20)

### New Features

#### Account Asset Trend Chart

Multi-line asset trend chart on the accounts homepage for visualizing asset changes:

- Defaults to 3-month view with toggleable time ranges
- Chart is collapsible (collapsed by default), click to expand
- Data points marked at actual history dates

#### Account History Comments

Added comment field to account history records for documenting each change.

#### CSV Export

Export account data as CSV files directly from the browser.

#### Resource Metadata

Resource upload flow now supports adding metadata, with a new metadata update endpoint.

#### CLI Folder Sync

New `ud sync resource` command for recursively syncing local folders to the cloud.

### Improvements

- Visitor mode shows enriched account history preset data for better trend visualization

### Bug Fixes

- Fixed trend chart X-axis ticks showing the same date repeatedly
- Fixed historical dates being lost when generating preset account history
- Fixed visitor account history not aligned to consistent time points

---

## v0.33.1 (2026-02-20)

### New Features

#### Command Palette Hint Bar Enhancements

- Added toggle to hide/show the keyboard shortcut hint bar for a cleaner workspace
- Added "Open in New Tab" and "Copy Link" shortcuts with clickable hint labels
- Shortcut hints now display with text labels for better readability

#### npm Distribution for ud CLI

ud CLI is now available via npm: `npm install -g @oatnil/ud`

### Improvements

- Web Clipper now supports both Markdown and SingleFile HTML formats
- Updated installation documentation with npm and Homebrew methods

---

## v0.33.0 (2026-02-19)

### New Features

#### Predefined Saved Queries for New Users

New users automatically receive a set of predefined saved queries upon account creation, making it easier to get started.

#### CLI Kanban Board Commands

New CLI commands for kanban boards: get, describe, and board add.

#### Income Preset Data for Visitors

Visitor accounts now include preset income data for a more complete demo experience.

### Improvements

- Personal tier access tokens now last 7 days, reducing the need for frequent re-login
- Homepage architecture diagram now includes clear descriptions for each component

### Bug Fixes

- Fixed transaction filters row height and alignment on mobile devices

---

## v0.32.0 (2026-02-18)

### New Features

#### Income Tracking & Unified Transactions Page

A new income tracking feature and unified transactions page to manage all your finances in one place:

- Add and track income with a dedicated detail page and transaction click-through
- Unified transactions page showing both expenses and income together
- Auto-fill default title when creating income entries

#### Cash Flow Summary

New cash flow summary on the transactions page:

- View real-time income and expense totals
- Multi-currency support with separate buckets per currency
- Automatic refresh when expenses or income are added or deleted

#### Budget Progress Tracking

New budget progress bars in the transactions sidebar for at-a-glance budget monitoring:

- Individual progress bars for each budget
- Total expense/budget summary progress bar

#### Blind Mode

New blind mode toggle on the transactions page to hide financial amounts for privacy.

#### Task PDF Export

Export tasks with their notes as PDF files for offline sharing and archiving.

### Improvements

- Simplified transaction icons and amount colors for a cleaner look
- More compact cash flow summary layout

### Bug Fixes

- Fixed expenses not using the budget's currency when created from a budget
- Fixed queue tasks list page auto-refreshing unnecessarily

---

## v0.31.1 (2026-02-15)

### Improvements

#### Website Showcase Redesign

- App showcase section redesigned with auto-playing slideshow featuring real product screenshots
- SaaS subscription section redesigned with improved visual layout
- Architecture diagram now supports interactive node previews — click nodes to see actual app screens
- Architecture diagram updated with Desktop App, Apple Shortcuts, and storage option nodes

### Bug Fixes

- Fixed dialog accessibility issues

---

## v0.31.0 (2026-02-15)

### New Features

#### Web Clipper (Chrome Extension)

New Chrome browser extension to save web pages as udctl tasks:

- Click the extension icon, edit the title, and save the entire page
- Captures full-page HTML snapshots using SingleFile technology
- Snapshots are automatically attached as resources to the new task
- Web Clipper section added to the subscribe page with documentation link

#### CLI Multi-Account Support

New `--context` flag for ad-hoc context switching in the CLI:

- Quickly access different accounts/servers without changing the default context
- Example: `ud --context work get task` to temporarily use the work context
- In-app documentation updated with full multi-account usage guide

---

## v0.30.1 (2026-02-14)

### Bug Fixes

- Fixed build errors for improved application stability

---

## v0.30.0 (2026-02-14)

### New Features

#### Filesystem-Style Resource Browsing

The resources page now provides a file system-like browsing experience:

- Create folders to organize files into directories
- Breadcrumb navigation for quick directory switching
- Click `..` to navigate to parent directory
- Both list view and gallery view support folder browsing

#### Drag-and-Drop File Management

- Drag files onto folders to move them
- Drag files from desktop to upload directly into the current directory

#### Sortable File List

- Click column headers (Name, Size, Created, Updated) to sort files
- Arrow indicators show current sort direction

#### Quick Task Input in Kanban

- Quickly add tasks with AI creation directly from kanban list view

### Improvements

- AI-recognized expense receipts are automatically filed to `/system/expense-from-vision/`
- AI-recognized task images are automatically filed to `/system/task-from-vision/`

---

## v0.29.1 (2026-02-13)

### Improvements

- Saved queries now display a refresh icon for quick re-execution

---

## v0.29.0 (2026-02-13)

### New Features

#### Budget Projection Ledger

View projected budget balance over time with the new projection ledger.

#### Budget Breakdown Timeline

A new timeline view showing budget plans and one-time adjustments:

- Add plans and adjustments directly from the breakdown timeline
- Sidebar shows related expenses for a complete budget overview

#### Quick Navigation Links

- Navigate directly from an expense to its linked account
- Navigate directly from an expense to its linked budget
- Add expenses directly from the budget detail page

### Improvements

- Account link icon now always visible when an account is set on an expense
- Currency field shown (read-only) when creating a budget for clarity

### Bug Fixes

- Fixed budget dialogs using hardcoded CNY instead of the budget's own currency
- Fixed date format issues in plan and adjustment dialogs
- Fixed timeline alignment issues
- Fixed redundant top bar in editor source mode
- Fixed default theme in preference subscription

---

## v0.28.5 (2026-02-13)

### New Features

#### AI Translation

Select any text and translate it using AI directly from the bubble menu.

#### Enhanced AI Bubble Menu

- Added "Ask AI" button for quick AI assistance when editing
- Added copy button to easily copy AI-generated results
- Visual checkmark feedback after copying

### Bug Fixes

- Fixed crashes that could occur when using AI text refinement
- Fixed AI chat input auto-resize behavior

---

## v0.28.4 (2026-02-12)

Build failed - superseded by v0.28.5.

---

## v0.28.3 (2026-02-12)

### Bug Fixes

- Fixed AI chat causing excessive network requests when tasks were selected as context

---

## v0.28.2 (2026-02-12)

### Improvements

- AI chat now sends task notes as context to the AI provider, enabling more informed responses

### Bug Fixes

- Fixed floating action buttons appearing on budget detail page
- Fixed kanban task preview modal showing stale data

---

## v0.28.1 (2026-02-12)

### New Features

#### Queue Tasks Page

A new page for viewing and monitoring background queue tasks. Retry failed tasks with one click.

### Bug Fixes

- Fixed empty state display in the queue page

---

## v0.28.0 (2026-02-11)

### New Features

#### UDQ Inline Task Query Blocks

Embed dynamic task queries directly in Markdown documents. Use `udq` code blocks to query tasks by status, priority, tags, and more — results render live inline.

#### Discord Community

Added a Discord invite link to the contact page for easy access to the community.

### Bug Fixes

- Fixed sidebar overlapping fullscreen editors (DrawIO diagrams, Mind Maps)
- Fixed duplicate API key label on profile page
- Fixed profile page content not using full available width

---

## v0.27.2 (2026-02-10)

### New Features

#### CLI File Upload & Attachment

Upload files and attach resources to tasks directly from the terminal — no need to open the web app.

- `ud upload resource <file>` — Upload a file to your resource library
- `ud attach resource <resource-id> --entity-type <type> --entity-id <id>` — Attach a resource to a task or other entity
- Upload and attach in one step by specifying the target entity during upload

---

## v0.27.1 (2026-02-10)

### New Features

#### Dataflow AI Generation

Generate dataflow diagrams using AI directly in the diagram editor. Supports multiple AI providers — describe your data flow in natural language and get a diagram instantly.

### Improvements

- Sidebar auto-hides when editing diagrams for more workspace

---

## v0.27.0 (2026-02-10)

### New Features

#### Tag Management Page

A new dedicated page for browsing and managing your tags. The left panel shows all tags with usage counts, and the right panel displays tasks for the selected tag.

- Master-detail two-column layout for easy navigation
- Sort tags by most used, alphabetical, or recent
- Search to filter tags quickly
- View all tasks associated with a tag, with pagination
- Delete unused tags directly from the list

---

## v0.26.0 (2026-02-09)

### New Features

#### Tag Autocomplete

All tag inputs now show smart suggestions from your existing tags. Suggestions appear immediately when you focus the input — no typing required. The suggestion dropdown stays open when selecting multiple tags for faster batch tagging.

### Improvements

- Tags now display as `#tag` pill badges consistently across the app
- Tag names now support special characters

### Bug Fixes

- Fixed tag suggestions not refreshing after saving task tags

---

## v0.25.5 (2026-02-09)

### New Features

#### kubectl-style CLI Commands

The CLI now supports `get`, `describe`, `apply`, `delete` as top-level commands for managing tasks, making operations more intuitive.

### Improvements

- Saved query task rows can now be opened in a new tab
- In-app CLI documentation updated with kubectl-style command reference
- Query docs now link to full documentation site

---

## v0.25.4 (2026-02-08)

### New Features

#### Sidebar Advanced Search

Added advanced search entry point in the sidebar for quick navigation to the search page.

#### CLI Note Apply Command

New `ud task note apply` command to create or update task notes directly from the CLI.

### Improvements

- Admin pages (users, roles, groups) now use mobile-first card layouts for better browsing on mobile devices

### Bug Fixes

- Fixed command palette selecting extra items when pressing Ctrl/Cmd+Enter in link modal

---

## v0.25.3 (2026-02-08)

### New Features

#### Natural Language Search

Search your data using natural language queries in the advanced search page, no need to remember complex query syntax.

---

## v0.25.2 (2026-02-08)

### Improvements

- Query builder simple mode now supports all field types (text, number, date, boolean, select, etc.) with appropriate input controls for each type

### Bug Fixes

- Fixed CONTAINS_ALL query generating incorrect syntax in the query builder

---

## v0.25.0 (2026-02-07)

### New Features

#### Saved Queries

Save and reuse your frequently used task search queries for quick access. Expandable task rows let you view descriptions and notes inline without navigating to the detail page.

#### Sidebar Collapsible Sections

Navigation items are now organized into collapsible sections with clean divider labels, making the sidebar more organized and easier to navigate.

### Improvements

- Updated application icons

### Bug Fixes

- Fixed duplicate task creation when pressing Ctrl+Enter in Kanban view
- Fixed custom field support in saved query validation and autofill

---

## v0.24.0 (2026-02-06)

### New Features

#### Kanban Task Creation Matches Column Conditions

When creating a task from a specific column, the task automatically inherits the column's filter values. For example, creating a task in the "High Priority" column will automatically set it as high priority.

#### Custom Field Namespace System

Custom field names now support Unicode characters including Chinese, allowing you to name fields more naturally.

### Improvements

- Kanban column actions now support Chinese/English i18n
- System boards show an edit protection warning to prevent accidental modifications
- User-type enum fields supported in kanban column conditions

### Bug Fixes

- Fixed custom field metadata prefix handling in task detail panel
- Fixed shared boards not appearing in "Add to Board" modal
- Fixed user candidate prefetching and caching

---

## v0.23.0 (2026-02-05)

### New Features

#### Advanced Kanban Filtering and Querying

Kanban boards now support more powerful task filtering capabilities to help you find exactly what you need.

- String fields support fuzzy matching (LIKE, ILIKE) and null checks (IS NULL, IS NOT NULL)
- Number fields support full comparison operators (equals, greater than, less than, etc.)
- Enum fields support IN operator with multi-select for matching multiple values at once
- Added 8 new queryable fields: Status, Scheduled Date, Due Date, Started Time, Paused Time, Completed Time, Tag IDs, Priority

#### Custom Fields Improvements

- Custom field keys are now auto-generated, eliminating manual input
- Kanban cards now display task status
- Custom field dropdowns now show usernames instead of user IDs for better clarity

#### Command Palette Enhancement

Command palette now auto-detects and looks up entity UUIDs, making it easy to quickly locate tasks, budgets, and other resources.

#### User Experience Improvements

- Slash menu reordered: Task List moved to the top, Text formatting to the bottom, matching usage frequency
- Added Chinese translation support for Kanban interface

### Bug Fixes

- Fixed user field dropdown options not populating in Kanban
- Fixed custom fields not refreshing when task tags change
- Fixed Kanban query string parsing for comparison operators
- Fixed Kanban IN operator query formatting
- Fixed i18n translation key paths for field names
- Fixed field names not updating when language changes

### Improvements

- User dropdowns now refresh automatically when opened, ensuring up-to-date data
- Enhanced Chinese translations throughout Kanban interface

---

## v0.22.2 (2026-02-03)

### New Features

#### Trash & Recycle Bin

Tasks can now be safely deleted with the ability to restore them later.

- View deleted tasks in the new Trash page
- Restore accidentally deleted tasks with one click
- Kanban boards show a recycle bin widget in the sidebar

### Improvements

- Keyboard shortcuts now accessible via command palette

### Bug Fixes

- Fixed loading spinners appearing unnecessarily on kanban columns
- Fixed task deletion causing brief flicker in todo list
- Improved state handling when deleting tasks

---

## v0.22.1 (2026-02-03)

### New Features

#### Dashboard Quick Search

Added a command palette widget to the dashboard. Click to quickly search tasks, expenses, and commands without memorizing keyboard shortcuts.

#### Kanban Tag Filtering Enhancement

- Support "not contains" operator for filtering tasks without specific tags
- Clearer "contains/not contains" labels in condition configuration

#### CLI Improvements

- Require confirmation before marking tasks as done to prevent accidental completion

### Bug Fixes

- Fixed tag query consistency in Kanban boards
- Improved column configuration form layout
- Fixed issue where empty boards couldn't add columns

---

## v0.22.0 (2026-02-02)

### New Features

#### Kanban Card Transfer Actions

Cards can now automatically trigger preset actions when moving between columns:
- Support for column exit actions (exitAction)
- Smart break logic to prevent duplicate triggers
- Multiple actions are merged for efficient execution

#### ud-cli Task Linking Commands

New `link` and `unlink` commands to associate and disassociate tasks

### Improvements

- Personal tier users can now see dedicated feature entry points

### Bug Fixes

- Fixed kanban column actions not saving correctly in some cases
- Fixed default column action generation when creating boards

---

## v0.21.11 (2026-02-02)

### Improvements

#### Kanban Column Sort Order

Set sort order when creating kanban columns for more flexible task organization.

### Bug Fixes

- Fixed slash menu keyboard navigation scroll and Enter key issues in markdown editor

---

## v0.21.10 (2026-02-01)

### New Features

#### CLI Apply Command

New kubectl-style `apply` command for managing tasks using YAML files:

```bash
ud task apply -f task.yaml
```

#### Kanban Custom Field Sorting

Kanban now supports sorting by custom fields with intelligent direction labels based on field type.

### Bug Fixes

- Fix custom field sorting to properly handle null values
- Fix CLI status values to use correct format
- Fix private board updates to allow owners proper access
- Improve error messages for board permission issues

---

## v0.21.9 (2026-01-31)

### Improvements

#### Board Type Selection

When creating boards, you can now choose the board type (private or shared), giving you more flexibility in organizing tasks.

#### Simplified Private Boards

Private boards no longer create unnecessary groups, making personal task management cleaner and simpler.

---

## v0.21.8 (2026-01-31)

### New Features

#### CLI Task Notes

Add notes, progress updates, and comments to tasks via CLI for seamless human-AI collaboration.

```bash
# Add a progress note
ud task note add abc123 "✓ Auth module done"

# List all notes for a task
ud task note list abc123

# Delete a note
ud task note delete abc123 note-id
```

This enables workflows where AI agents can log progress while humans track and provide context.

---

## v0.21.7 (2026-01-31)

### New Features

#### Custom Field Sorting

Task lists now support sorting by custom fields, allowing you to organize tasks based on project-specific fields.

#### CLI Improvements

- **Short ID Matching**: Use task ID prefixes to quickly select tasks without typing the full ID
- **Batch Update Command**: New `task apply` command for file-based batch updates

```bash
# Use short IDs to operate on tasks
ud task get abc     # Matches tasks starting with "abc"

# Batch update tasks from file
ud task apply tasks.yaml
```

---

## v0.21.6 (2026-01-31)

### New Features

#### Natural Language Task Query

Query your tasks using natural language from the CLI:

```bash
ud nlquery "show me tasks due this week"
ud nlquery "what are my high priority tasks?"
```

---

## v0.21.5 (2026-01-31)

### New Features

#### CLI Multi-Account Support

Manage multiple accounts and API endpoints with kubectl-style commands:

- **Multi-context management**: Easily switch between personal and work accounts
- **Multi-server support**: Configure development, staging, and production servers
- **Environment variable overrides**: Support for CI/CD scenarios

Common commands:
- `ud config get-contexts` - List all configured contexts
- `ud config use-context work` - Switch to work account
- `ud login --context staging` - Login to a specific context

### Documentation

- Added comprehensive CLI multi-context authentication guide

---

## v0.21.1 (2026-01-30)

### Improvements

#### CLI Installation Experience

- **Version Check**: CLI now supports `ud --version` command to verify installation
- **One-liner Install**: Subscribe page CLI section now has a copyable one-liner install command

---

## v0.21.0 (2026-01-30)

### New Features

#### Command Line Interface (CLI)

A brand new terminal tool for managing tasks from the command line:

- **TUI Interactive Mode**: Run `ud` to enter a visual terminal interface
  - Vim-style keybindings (j/k to move, gg/G to jump, / to search, etc.)
  - Browse task list and detail views
  - Create, edit, and delete tasks directly

- **File Picker**: Press `f` to open an fzf-like fuzzy search
  - Select files from current directory to create tasks
  - First line becomes title, rest becomes description
  - Binary files are automatically skipped

- **One-shot Commands**: Perfect for scripts and automation
  - `ud task list` - List tasks
  - `ud task create "title"` - Create a task
  - `ud task done <id>` - Mark task as done

- **AI Agent Integration**: Let Claude Code, Cursor, and other AI tools access your tasks

#### CLI Downloads

- **New CLI Download Section**: Added to subscribe page with support for macOS, Linux, and Windows
- **Complete Documentation**: New CLI docs page with installation, configuration, and usage instructions

---

## v0.20.3 (2026-01-29)

### Improvements

#### Kanban List View Enhancements

- **Column Settings Edit**: Click the settings button next to column headers in list view to edit column filters and sort order
- **Create Kanban Guide**: When clicking settings on the "All Tasks" system board, a helpful dialog appears encouraging you to create your own custom kanban for more flexible configuration

---

## v0.20.2 (2026-01-29)

### New Features

#### Kanban List View

A new list view mode for kanban boards, offering a more flexible way to browse tasks:

- **List View Mode**: Switch to list view on kanban page to see tasks in table format
- **All Tasks Board**: New system-level "All Tasks" board for viewing all private tasks
- **Board Selector**: Quickly switch between boards from the list page header

#### Task Detail Page Improvements

- **Desktop Sticky Sidebar**: The task detail sidebar now stays fixed in the viewport while scrolling

### Improvements

- **Navigation Update**: Tasks menu now links directly to kanban list view
- **Segmented Control Redesign**: Sidebar header now uses segmented controls for more intuitive interaction
- **Column Sorting**: Kanban columns now support ORDER BY configuration
- **Search Preview**: Added search preview link in column edit dialog

### Bug Fixes

- **Task Detail Sidebar**: Fixed sticky sidebar positioning
- **Kanban Translations**: Fixed missing i18n translations
- **Expense Date Format**: Fixed date format when updating expenses
- **Custom Field Queries**: Fixed custom field handling in kanban queries

---

## v0.20.1 (2026-01-29)

### New Features

#### Smart Kanban Drag & Drop

When dragging a task to a new column, the system intelligently updates task properties to match the target column's conditions:

- **Automatic property updates**: Task fields are automatically set to match target column requirements
- **Smart cleanup**: Properties only relevant to the source column are automatically cleared
- **Tag handling**: Tags are intelligently added or removed, not overwritten

#### Multi-Column Task Display

- **Tasks can appear in multiple columns**: If a task matches the conditions of multiple columns, it will appear in all matching columns
- **Independent card operations**: Each card instance can be dragged independently

#### Custom Field Filtering for Kanban

- **Custom field support**: Column match conditions now support custom fields for filtering
- **Flexible condition combinations**: Combine status, tags, and custom fields to create precise task views

#### Kanban Documentation

- **New kanban documentation**: Added documentation link in the board info hover card for easy access to usage guide

### Improvements

- **Column settings dialog**: Click column title to open dialog for easier viewing and editing of column name and match conditions

---

## v0.20.0 (2026-01-28)

### New Features

#### Kanban Edit Mode

A new kanban layout editing feature for more flexible task view management:

- **Layout Edit Mode**: Click "Edit Layout" button to enter edit mode
  - Inline column name editing - double-click to modify
  - Edit board conditions and column filters directly
  - Use status dropdown for quick condition selection
  - Drag columns to reorder

- **Condition Editor**: Display current filter conditions next to board title
  - Edit raw query string directly
  - Click to navigate to search page and view matches

#### Mind Map Enhancements

- **Status Color Display**: Task nodes now show different colors based on status, instantly identify task progress

#### Task View Sorting

- **Per-Section Sorting**: Configure independent sort rules for each section
- **View Default Sorting**: Pre-set sort configuration when creating views

#### Command Palette Improvements

- **Keyboard Shortcut Hints**: Display shortcuts for task creation and selection
- **Clearer Shortcut Display**: Improved visual presentation of keyboard shortcuts

### Improvements

- **Kanban Performance**: Column reordering uses optimistic updates for smoother interactions
- **View Editing**: Root-level filters can now be edited (with warning)

### Bug Fixes

- **Mind Map Stability**: Fixed tooltip display issues
- **Kanban Status Selection**: Fixed status value matching issues

---

## v0.19.1 (2026-01-27)

### Documentation Improvements

- **AI Chat Clarification**: Clearer explanation of communication modes for different AI providers, helping you better understand how AI features work
- **Version Numbering Guide**: Added explanation of version numbers in release notes, so you understand what each version means
- **Migration Guide**: Added data migration instructions for v0.18.0, helping self-hosted users upgrade smoothly
- **AI Assistance Tips**: Added AI assistance tips to query syntax documentation
- **Quick Access to Updates**: "What's New" button now links directly to the full release notes page

---

## v0.19.0 (2026-01-27)

### New Features

#### Mind Map

Visualize and organize your tasks with mind maps!

- **Task Hierarchy Mind Map**: Click "Mind Map" button in task detail page to view tasks and subtasks as a mind map
  - Automatically generate mind map from task relationships
  - Click nodes to navigate to task details
  - Clearly visualize task hierarchy

- **Mind Map Editor**: Add mind maps as task attachments
  - Click "Add Mind Map" in task attachments section
  - Create nodes and connections freely
  - Drag nodes to rearrange
  - Double-click to edit node content
  - Export as image

---

## v0.18.0 (2025-01-24)

### New Features

#### Resource Management Enhancements

- **One-to-Many Resource Links**: A single file can now be linked to multiple tasks, budgets, or accounts
  - Example: Link one design file to multiple related tasks
  - View all linked items on resource detail page

- **Quick Upload**: New upload button in resources page header for easier file uploads

### Improvements

- **Accounts, Budgets, Expenses Pages**: Faster loading and smoother interactions
- **Attachment Management**: Fixed several issues with attachment deletion and display
- **UI Polish**: Simplified button styles for a cleaner interface

### Upgrade Notes (Self-Hosted Users)

If you're upgrading from a previous version to v0.18.0, you need to run the following migration script to migrate existing resource associations:

```sql
-- Migration script: Migrate resource associations to new link table
-- This migrates entity_type/entity_id data from resources table
-- to the new resource_entity_links many-to-many join table.
-- Run AFTER the new table has been created by GORM AutoMigrate.
-- Safe to run multiple times (uses INSERT OR IGNORE).

INSERT OR IGNORE INTO resource_entity_links (
    id,
    resource_id,
    entity_type,
    entity_id,
    created_at,
    created_by,
    updated_at,
    updated_by
)
SELECT
    lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' ||
          substr(hex(randomblob(2)),2) || '-' ||
          substr('89ab',abs(random()) % 4 + 1, 1) ||
          substr(hex(randomblob(2)),2) || '-' || hex(randomblob(6))) as id,
    r.id as resource_id,
    r.entity_type,
    r.entity_id,
    COALESCE(r.created_at, datetime('now')) as created_at,
    r.owner_id as created_by,
    COALESCE(r.updated_at, datetime('now')) as updated_at,
    r.owner_id as updated_by
FROM resources r
WHERE r.entity_type IS NOT NULL
  AND r.entity_type != ''
  AND r.entity_id IS NOT NULL
  AND r.entity_id != ''
  AND NOT EXISTS (
    SELECT 1 FROM resource_entity_links rel
    WHERE rel.resource_id = r.id
      AND rel.entity_type = r.entity_type
      AND rel.entity_id = r.entity_id
  );
```

**How to run**:
1. Connect to your database file using an SQLite client
2. Execute the above SQL script
3. Restart the application

---

## Previous Versions

For earlier version history, please refer to the project's Git commit log.
