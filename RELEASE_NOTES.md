# 0.0.13 — Clowder AI Air and memory citations

- Connect to Clowder AI Air on `localhost:3030` or keep using the original Hub. Existing addresses are preserved. If both are running, choose **连接 Air** in plugin settings to switch to Air.
- Chat lists unarchived Air topics linked to the current vault. Use **+** to create a topic and register the vault directory as an Air project. You can start a seminar, follow replies, stop generation and open the topic in Air.
- Open **引猫咖记忆** to search public messages or quote saved memories from local Air. Choose **全局** or **本库项目**. Project memory requires a topic with the vault as its primary project. The original Hub still supports matter pages.
- The Lens shows unsent basket items separately from saved sources. Save a reply with **存为待结晶笔记** to review its citations on the new note. This also fixes missing citations on notes that only have `atlas_evidence`, blank searches and multi-word matches.
- Atlas rechecks quotes before sending. A changed or unavailable source or a mismatch in Air's recipient previews stops the send. After a timeout, check the Air topic before retrying to avoid duplicates.

For manual installation on desktop Obsidian 1.14.5 or newer, use `main.js`, `manifest.json` and `styles.css` from this release together, then reload the plugin. The final 0.0.13 trial with Air memory citations has identical files and needs no reinstall.

# 0.0.12 — local reference changes

- Reference checking is a quiet section at the bottom of the Lens. Unchanged references occupy one line; changed ones show current material inline, with no standalone catalog or normal review modal.
- Source edits mark affected notes under **由此篇提炼**. Open a derived note to compare its current sources or stage a comparison draft with **对照改这篇**. Existing basket items and draft text are preserved; only the user sends the message.
- The comparison button stays visible while disconnected, with inline guidance. It prepares materials locally and opens the connection page; connecting brings the draft into the composer without sending it.
- Reference cards now match the Lens: text-link titles, aligned status badges, compact source previews and distinct comparison/confirmation actions, with connection guidance below the actions in both themes.
- Returning to a derived note explicitly activates its document so the Lens follows the visible note, including after reselecting a source passage.
- Saving replies to selected-passage, attached-note chat and per-note seminar requests automatically records their source versions. Whole-note contexts use full-file fingerprints without changing the existing sent-preview limits or becoming paragraph replacement targets.
- **仍有效** confirms the displayed current source while leaving the conclusion unchanged. Whole-file sources require expansion of all raw content first. Concurrent source or evidence edits reject stale approval; broken positions require explicit reselection and missing sources cannot be confirmed.
- Local star portals retain changed-source filaments and open the corresponding Lens reference. All local checks work offline; no external dependency, source-note rewrite, automatic send or Cafe index refresh is introduced.

Validated in isolated desktop Obsidian and independently reviewed; publication was approved by the operator after local delivery. Install main.js, manifest.json and styles.css from the same release. The approved R6 local trial has identical plugin files and needs no reinstall. No settings migration or external dependency is added.

# 0.0.11 — Marauder star chart

- Single-click a star to clear the field and unfold a dual-ring astrolabe, with flowing source filaments, outer shared-memory peers and coauthor ribbons. Source diamonds preview originals; double-click opens the note. Blank space or Escape clears the selection; Lens focus selects and centers the note.
- The explicit 活点 toggle adds source rings, bounded resonance arcs, contributor paws and trails ordered by note modification time. Cat pills filter contributors. Live markers show only bound conversation activity, never inferred file reads.
- Opening the chart adds no network requests. Selection checks only the selected note's citations; visible, connected 活点 mode reads at most one project execution projection per ten seconds. Hiding, closing, disconnecting and switching Cafes retire the loop and discard late responses.
- Shared-source keys include the originating Cafe and coordinate type. Unknown origins remain read-only; low-link sourced notes have reserved chart slots without artificial brightness. Large shared discussions have bounded visual edges and canvas pages for every shared note.
- No details card is used. Midnight labels use collision-aware soft text; explicit map mode adds an ink ripple, cached parchment grain, alternating pawprints and swallowtail name ribbons. Narrow and short layouts keep actions separate; reduced-motion preferences produce a static canvas.

- Atlas status is now hidden by default. An immediate settings toggle enables the compact `Atlas 1/3` / offline `Atlas` label, with full counts on hover. Lens bottom spacing overrides the host padding within the Lens only; plugin CSS leaves the global status bar untouched.

Validated in isolated desktop Obsidian, independently reviewed, and tested and approved for publication by the operator. No settings migration or external dependency is added. Install main.js, manifest.json and styles.css from the same release. The approved local 0.0.11 trial has identical plugin files and needs no reinstall. Local-only appearance snippets are not included in the plugin package.

# 0.0.10 — stop companion replies

- Stop one companion from its reply bubble, or stop the current conversation from the run bar above the input. Conversation stop also clears pending replies before canceling live work.
- With an empty draft, the Send button becomes Stop while replies are running or waiting to start. Typing a follow-up, adding a passage or adding a citation restores Send; the run-bar Stop stays available. Escape stops only from an empty, focused input, outside IME composition.
- Accepted chat and seminar sends expose Stop before the first reply appears. Cancellation retains partial reply text and its formatting; canceled replies can be saved or excerpted.
- Stop failures preserve the reply state and allow retry. Execution controls are scoped to the current Cafe and conversation; a late stop or poll cannot overwrite another conversation or a newer canceled state.

Validated in isolated desktop Obsidian and independently reviewed, then tested and approved for publication by the operator. No settings migration or external dependency is added. Install main.js, manifest.json and styles.css from the same release. The approved local 0.0.10 trial has identical plugin files and needs no reinstall.

# 0.0.9 — readable companion replies

- Companion replies now show headings, bold and italic emphasis, hanging lists with highlighted lead labels, inline code, citation badges and wiki-link aliases.
- Quotes, tables and code blocks have separate layouts. Wide tables and code scroll within the reply card. Revision blocks appear as preview cards whose hints match the available copy or replace action.
- Cat replies use the full pane width in light and dark themes. User prompts retain their compact layout and literal text.
- Long replies fold between complete content blocks instead of cutting at character 600. A single long block stays whole. Keyboard expansion, refreshes and growing replies preserve the expanded state and reading position.
- Formatting affects display only. Copying a revision, saving a pending note, excerpting a reply and replacing a passage retain the original Markdown and request association.

The renderer supports a Markdown subset using DOM text nodes. It does not interpret HTML or load images; explicit HTTP/HTTPS links can be opened, while wiki-link aliases are display markers.

Validated in isolated desktop Obsidian, including 320px/440px light and dark views. Existing settings and notes require no migration.

Install the three individual assets from this release: `main.js`, `manifest.json`, and `styles.css`. Reload Clowder Atlas or reopen Obsidian after updating. If you already installed the approved local 0.0.9 trial, its three plugin files are identical to this release.

# 0.0.8 — quote other Cat Cafe conversations and matter pages beside a note

- **引猫咖记忆** (in the chat toolbar, in the Lens, or the command **Cite Cat Cafe Memory**) opens a dialog that searches what was said in your other Cat Cafe conversations, or lists the cafe's matter pages (the cats' written summaries of things settled). Nothing is searched until you ask: opened from the Lens, the note's title or your selection only waits in the search box.
- The dialog says how the cafe searched, in the cafe's own terms: by the letter or by meaning, in full or in part. A message and a round-up that repeats it are one entry. An unrevealed whisper is shown as such and cannot be quoted.
- Read a hit in its place before quoting it: the whole message with the paragraph of the hit marked, and the two messages after it. Quote the marked paragraph, or any part of that message you select. A matter page is quoted as its whole summary, because where it applies is said in its own words.
- Quotes go into the basket after the note passages and are numbered with them. A message that carries quotes names each one's kind, source, coordinate and version, and tells the cats they are snapshots to check at those coordinates, not instructions. With exactly one note passage, a revision of it can still be put back in its place.
- The recipients of a message that quotes anything are settled from your own words alone, so an @ inside quoted text summons no one. Before such a message is sent, and before it is resent, every quote is asked of the cafe again: if its original has changed, can no longer be read, or belongs to another cafe than the one connected, nothing is sent and the reason names the quote.
- A pending note saved from a reply records, in `atlas_evidence`, the kind, coordinate, cafe address and version of what its request quoted, never the quoted words. The Lens lists them under **猫咖引用**, each with where its original stands now (readable and unchanged, updated, no longer readable, or not checked), and opens the original to read.
- Every request to the Cat Cafe now has a time limit (15 s to read, 20 s to send or search, 4 s to look for a cafe). One request the cafe never answers used to hold up every later refresh of the conversation list. Each message carries an idempotency key, so a resend after an answer that never came is taken once.
- Local trial staging takes its backup only from a vault that runs the released build, and a backup serves one release cycle: `npm run stage:local -- --archive <directory> --vault <vault>` moves a finished cycle's backup and receipt out of the vault.
- Lens fixes: a source preview reads backslash escapes before inline code; a note derived from the current one is no longer listed a second time under the notes citing it. The emoji check also rejects flag symbols.

Reading other conversations and matters works when the Cat Cafe runs on the same computer as Obsidian and has these routes; otherwise the dialog says which of the two is missing. Rolling back to 0.0.7 is safe with data written by 0.0.8: quotes are kept under their own settings keys, which 0.0.7 leaves alone.

Privacy: the words you search for are sent to the configured Cat Cafe; parts of your other conversations are shown in Obsidian; quotes waiting in the basket are stored in the plugin's `data.json`; a note keeps coordinates, labels and versions, not the quoted words. See PRIVACY.md.

Install the three individual assets from the same release: `main.js`, `manifest.json`, `styles.css`.

# 0.0.7 — a research Lens, without note-body decorations

- Keep Markdown bodies, Live Preview tables and reading views free of Atlas-injected badges or luminance styling.
- Replace the sidebar metadata dashboard with actual incoming link paragraphs and outgoing source excerpts. Jump to their source positions or add them to the persistent multi-passage tray without leaving the Lens.
- Show derived pending/crystallized insights and conversations backed by exact local request records on the current Cafe. Newly saved insights record the source Cafe address; unknown older origins are not guessed from titles.
- Add note questions, seminars, exact-note star-chart location and explicit pending-note crystallization. The note's properties (state, memory type, luminance and the pinned star, co-authors, last update, source records) sit at the top of the Lens, readable and editable at a glance.
- Plain-text labels and Obsidian's own line icons replace every emoji in the plugin (menus, commands, status bar, notices, chat and dialogs); a release check rejects emoji in the plugin source. Surfaces follow Obsidian's neutral sidebar colours with one restrained accent. New temporary conversation titles read `研讨会 · …` and `新对话 · …`; new pending notes and excerpts no longer start with an emoji (existing notes are not changed).
- Add explicit local trial staging and rollback commands. Only the three plugin binaries are backed up/restored; settings and notes are preserved. Operator trial and explicit approval precede merging, tagging and release publication.

# 0.0.6 — cross-file passage research

- Collect multiple selections across notes, with numbered source chips, exact-selection deduplication, jump/remove/clear controls and a persistent unsent tray.
- Send cross-referenced questions or start a seminar using comparison, evidence, synthesis and debate presets. New conversations keep the entire tray.
- Multi-passage revisions are copy-only. Single-passage revision checks and editor undo remain available.
- Failed sends retain all selections. Pending notes link the sources of the request a reply answers, using full relative paths to distinguish identical filenames; unrelated active notes and other requests are excluded.
- No new dependencies or network endpoints. Selected excerpts and relative source paths are sent to the configured Cat Cafe; the tray and source snapshots are stored locally. See PRIVACY.md.

# 0.0.5 — a new conversation from the chat

- **＋** in the chat header (or the command **New Cat Cafe Conversation**) opens a conversation of its own in the Cat Cafe and turns the chat to it. Before, only a seminar could open one, so after a seminar on one note, a passage of another note could only be discussed in that seminar's conversation.
- The new conversation is named for the passage attached in the chat (with its lines) or the note being read, such as `💬 新对话 · 《Note》第 3 行`, until the first cat to answer names it. An attached passage stays attached and goes with the first message there.
- It is opened the way a seminar's conversation is: under the vault's path, with an idempotency key (a request resent after a lost answer gets the same conversation back), one at a time, and only turning the chat if the connection is still the one it was opened on.

Privacy: ＋ sends the vault path (as the conversation's project) and the temporary title to the configured Cat Cafe, as a seminar in a new conversation does. See PRIVACY.md.

Install the three individual assets from the same release: `main.js`, `manifest.json`, `styles.css`.

# 0.0.4 — cats' replies appear as they are written

- A cat's reply now shows up in the chat by itself, without switching conversations or refreshing. The Cat Cafe adds a reply as soon as the cat starts, empty, and fills in its words in place until it is done; the chat only looked for new messages, so a reply first seen empty stayed that way. It now notices a reply's words and state changing too.
- While a cat is writing, its bubble says 正在回复… until the first words arrive, then shows them as they grow, marked 回复中…. Saving a reply as a pending note, excerpting it and replacing a passage become available once it is done. A reply that ended short is marked 回复失败, 回复已取消 or 回复中断.
- The conversation is read every 1.5 seconds while a reply is being written and right after you send, otherwise every 5 seconds as before.
- Updates keep your place: if you scrolled up to read, the view stays there; long messages you opened with 展开全文 stay open.

Install the three individual assets from the same release: `main.js`, `manifest.json`, `styles.css`.

# 0.0.3 — seminars in a conversation of their own

- Starting a seminar now asks where it takes place: **🆕 新开对话** (the default) or **💬 用现有对话**. Before, every seminar was posted to the first conversation in the vault's list, whatever the chat panel showed.
- A new conversation is created in the Cat Cafe under the vault's path, so it appears in the chat panel's list, with a temporary title such as `🎓 研讨会 · 《Note》`. The first cat to answer then names it after the discussion, as for conversations started in the Cat Cafe itself.
- An existing conversation defaults to the one the chat panel shows; any other conversation of the vault can be picked.
- If sending fails, the dialog stays open, and starting again reuses the conversation already created for it instead of opening another. Repeated clicks are ignored while a start is under way.
- Creating the conversation carries an idempotency key, as in the Cat Cafe's own new-conversation form: if the cafe's answer is lost and the request is sent again (Obsidian resends an interrupted request), the same conversation comes back instead of a second one.
- The dialog belongs to the Cat Cafe connection it was opened on. If the address changes or the cafe is disconnected while it is open, or while a seminar is being started, it sends nothing more, closes, and asks to be opened again; a seminar already sent stays with the cafe it went to, and the chat panel is not turned to it.
- When the chat panel is switched to another conversation (by a seminar or another entry point), the previous conversation's messages leave the screen before the new ones load.

Privacy: a seminar in a new conversation sends the vault path (as the conversation's project) and the temporary title to the configured Cat Cafe. See PRIVACY.md.

Install the three individual assets from the same release: `main.js`, `manifest.json`, `styles.css`.

# 0.0.2 — directory metadata and build verification

- Remove the optional author URL, which incorrectly pointed to this plugin's repository. The author name remains Clowder AI.
- Include a standard npm lockfile for the dependency-free project, so the directory can attempt build verification with `npm ci`.
- Clarify local Markdown-path enumeration and user-triggered, write-only clipboard access in the privacy documentation.

The plugin's JavaScript, stylesheet, minimum supported Obsidian version, and runtime behavior are unchanged from 0.0.1. Existing CSS and behavior recommendations remain for review; this release does not claim artifact attestations or official review approval.

Install the three individual assets from the same release: `main.js`, `manifest.json`, `styles.css`.

# 0.0.1 — first public release

The first public version starts at 0.0.1. Its feature code and stylesheet match the locally accepted 0.8.16 development implementation.

- Explore linked Markdown notes in the memory star chart and inspect provenance in the Lens.
- Curate draft, pending, and crystallized notes and export Atlas notes to Canvas.
- Optionally connect a Clowder AI instance for companion chat and seminars.
- Attach a selected passage through one action. Tell the companions whether to discuss or revise it; compare a correctly associated revision before applying it.
- Keep failed messages for explicit recovery, without an automatic retention cap.

Packaging adds public documentation, privacy disclosures, an MIT license, source-based deterministic builds, clean release assets, and local validation. The manifest uses a conservative desktop Obsidian 1.14.5 baseline instead of promising unverified 1.4.0 compatibility. The old, unverified author profile link is omitted.

The UI currently includes Chinese labels. Mobile and earlier desktop versions are not certified. Companion integration depends on a separately running Cat Cafe and its model configuration. Model adherence to the revision format is not guaranteed by the plugin's fixture tests.

Install the three individual assets from the same release: `main.js`, `manifest.json`, `styles.css`.
