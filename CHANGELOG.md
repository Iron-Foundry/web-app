# Changelog

All notable changes to web-app are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

`package.json` holds the version and is the single source of truth for it.
Bump with `npm version --no-git-tag-version patch|minor` (or `prerelease`).
A MAJOR bump is the maintainer's call and is never made automatically. The bump
happens once, when the accumulated work is about to be pushed - not per
component. Entries land under Unreleased until then.

## [Unreleased]

### Removed

- Parties: the `/parties` page with its menu link and link card, the Notification Categories tab of Rank Mappings, and the Party Panel section of Discord Config.
- The Teamup calendar on the Calendar page.
- The Trackscape option of the source filter on the staff frenzy Submissions table.
- The WebSocket view of the staff Services page, with its connected clients, active guilds and dispatched messages. The plugin sockets it counted are gone. The `clansocket` module of api-backend shows the clan chat lines by kind, as a stacked chart and a totals table.
- The Comp Schedule and Ballot Tokens control panel pages and the ballot token card on the profile page. Another project now owns these systems.

### Added

- The Calendar page, in the Foundry menu, shows competitions, PVM Frenzy, Tile Race and the scheduled events of the Discord server together. The timeline holds thirteen weeks, with a boss and the first places on each event. The list shows the events by day beside a reader. An event opens with its text, its facts, its standings and the interested members. Staff with the edit permission of the `calendar` page can upload a banner to an event and remove it. Staff create, edit and cancel Discord events there, in a form that shows the finished event beside its fields.
- The Suggestions and Bug Reports pages of the members area have a submit button. It opens the form of the Feedback Board, and the new post shows at the top of the list.
- A link to the site shows a moving card in the lava look. Home shows a player of each clan gem on the shore of the lake, with the members, the loot value and the total EHB. Each leaderboard has its own card, and Ranking and Collection Logs show the top 3. A competition shows its boss behind the podium, its dates and its top 3. A guide, a plugin and a member have their own text, Clan Rules shows all six rules, and the other pages show their title. An app that plays no moving images shows the first frame. The Export Top 5 image has the same look.
- Home and the leaderboards have the lava look. On Home, one stream of metal runs down the page past the raids, the clan's numbers, the achievements and the ranks, and cools behind the reader. Under reduced motion the stream stands still.
- Killcounts and Personal Bests open on a 3D arena of basalt columns in a lava pool. The boss plays its idle animation, and the top 3 stand on the podium in the gear of their clan rank. Beside it is the top 10, with View all for the rest, and under it all boards by group. Personal Bests shows one board for each activity, with its modes, team sizes and kinds of time as choices. A team record shows all its members with their ranks, and says how many have no recorded name.
- Collection Logs shows the highest logs as columns, as tall as the logs are full, with the full list under them. It has a search.
- Cluescrolls shows the tiers as casket steps. A pressed step rises with its caskets and its top player, and shows its records and what its reward casket drops.
- Ranking shows all ranked players as one mountain, with the top 3 on the summit. A pressed column rises with its player, and a search with fewer than five matches raises all of them. The panel beside it shows the points and opens the breakdown. The clan rank and WOM rank spreads filter the mountain and the table. It has a search.
- The rank filter of the leaderboards shows the gem of each rank and how many records hold it. A player without a gem wears the Sapphire gear. A browser without 3D shows the boss image and the lists.
- The frenzy Players page has a Community Votes section above the players, with a card for each of Luckiest Spoon, 5x Rate Champion, Hardest Grinder and Best Vibe. A card shows the leader with their player and boss in 3D, the leader's vote count, and the next four players with their counts. A player of the event votes with Vote or Change, which opens a search of the event's players without themselves, and can remove their vote there. A visitor sees Log in to vote, and a member who is not signed up sees that only the event's players can vote. The counts refresh when the page comes back into view and after a vote.
- A Players page at `/activities/frenzy/players`, linked beside Board on the frenzy page while teams play. A card for each player shows the player in the gear of their clan rank against their top boss, both animated in 3D, their points by kind and their top 3 bosses. The player and the boss stand in a hall of the game's stone brick, lit in the team colour, on the game's marble floor in 3D with seams in the team colour. The boss tiles keep a wash in the team colour. Up to 12 of the player's rarest drops spiral up round the player and the boss, each over a dark backing and with a thin trail: its colour is the drop's Grand Exchange price, and its length its rarity. A drop fades in at the floor and out before the top. Under reduced motion the drops stand still. A press on a card opens the player with all their boss cards and goals, and their event stats: how far behind the event leader they are, their Wise Old Man numbers and their points per day. Compare on up to four cards, then Compare in the tray, shows the players side by side with the best of each stat in gold. Filters pick a team and sort by points or name. A rank that is unknown or not a gem wears the Zenyte gear. Under reduced motion the models stand still.
- The page CSP lets the browser fetch OSRSClans 3D models and the images inside them.
- Staff pick an OSRS sprite for each tier of a frenzy board. The board shows it beside the tier's name. In the template editor, the sprite field sits in the tier's header.
- The frenzy event page shows the event's submission counts: Total Submissions, Rejected Submissions, Auto Accepted Submissions and Manual Submissions Accepted. The total includes submissions that wait for review.

- The staff frenzy Submissions table has a Credit button on each row. It opens a search of the submission's team, and staff credit the submission to the teammate they pick. The status and the points stay the same.
- Lava flows in the foot of a frenzy boss row with Frenzy active and through its empty places, with embers and a warm light. Rows that touch share one lava. It never covers text, and it also plays under reduced motion.
- All frenzy cards show "Frenzy 1.25x" beside the rates button. It turns green once each item on the card has one copy, and the card points then include it. A hover explains the rule and counts the items still to go.
- The frenzy card editor opens the rate source dialog after you pick an item, when OSRSClans has a rate for that item. A pick of a different item clears the old item's rate, so the item does not keep a rate that is not its own.
- The frenzy card editor has a Points multiplier field. It scales the points of all items on the card, and the drop and kill rates stay the same.

- A Group button on a frenzy KC milestone adds up to two more bosses whose kills count towards the same tiers. The milestone is named for its bosses, such as `Callisto / Artio`. Calculate uses the average of their EHB rates, and the rate line names each boss's rate. No boss of a group shows in another row's search.

- A Clan Goals page at `/goals`, in the Community menu. It shows the goals of all members by year, with a player search and the open player beside the list. A member sees their own goals in a part over the list, and edits, removes or marks them as complete there. Unfinished goals move on to the next year with their progress, and show the month they started under their name.

### Changed

- The Control Panel is a page at `/control-panel` in the lava look, with all its pages in a sidebar and an address for each page. An old `?cp=` link opens the same page. Its pages have new layouts, and one save bar with Undo covers all changes of a page. On Permissions, one save covers the page rights and the admin bypass of a role. Long lists scroll in a box that ends at the fold, and the staff frenzy submissions load more as you scroll. Info Panel shows its message as Discord posts it. Tile Race and Tile Repository keep their layout.
- The Staff page has a Tickets & Support team with SplinterTwin, Akili and Dawnblush, and lists LD Blowie under Senior Moderators.
- The staff portal, Staff, About, Clan Rules, Login, the Feedback Board, the members area, Resources & Guides, Plugins, Staff Resources, the competitions and PVM Frenzy have the lava look of Home.
- The PVM Frenzy board is one table with a row for each boss. All items show with their image and their own value, and an item that the team does not hold is grey. The event page compares the teams in it. The milestones and the multipliers stand in two lists under it, and a milestone opens its tiers in a dialog.
- The search on the staff All Tickets page also finds words in the transcripts of closed tickets. It searches all tickets, where it searched only the newest 200. The transcript of a found ticket shows the count of the matches, with buttons for the match before and after.
- Your submissions on a frenzy team page shows 4 submissions and scrolls to the rest. The height follows the first 4 rows, so a row with a wrapped date still fits.
- The frenzy milestone and activity cards show each tier's threshold over the points it pays, green once reached, and T4 shows the multiplier beside its points. On your own team page, an activity or milestone that Wise Old Man tracks shows "Wise Old Man" in place of Submit, and the submit panel's search leaves it out.
- The frenzy template editor leaves out of the boss and activity search, and of the skill and clue lists, each name already on the card as an activity or a milestone, so a card cannot name one twice.
- A frenzy activity or milestone has its own points for each tier, T1 points to T4 points, in place of one Points/tier value. The team page sums the points of each reached tier and shows the total as the max. A template has a Points/EHB field. On a Kill Count or Experience milestone, Calculate fills the four tier points with the hours to reach each threshold times Points/EHB, from the WOM ironman EHB rate of the boss or the highest EHP rate of the skill. A line under the name shows the rate, or says that there is none. Staff can still edit the points.
- The frenzy team page scores each copy of an item up to its Required count at the item's points, and each next copy up to its Dup required count at half. The card points and the score preview match the API.

### Fixed

- The Calendar page stays open in Chrome when you leave the timeline. It showed "Something went wrong" on a change to the list or to another page.
- The site opens when the browser's storage fails. It stopped with an error before it showed a page. It uses the dark theme, shows the visitor as signed out, and the API key sign-in says that the browser could not save it.
- Discord Config shows the name of the channel of a role panel and of the party panel. It showed the channel's id.
- Discord Config shows no editor when one of its settings could not load. It showed the setting as empty, and a save replaced the stored value.
- Ticket Config keeps an unsaved text unsaved when you upload or remove an image of the same ticket type. The page then showed the text as stored.
- The staff Ranking page shows the PvM and skill shares, the rank bar and the count of each rank filter. The shares and the bar were missing and all counts were 0, because the page read them from a route that does not send them.
- The staff Ranking page shows all ranks that hold a player, in its bar, its filters and the preview. It left out Rank 7 to Rank 10.
- Run Now on the staff Ranking page says when the run did not start.
- A service on the staff Services page opens on a module it has. discord-utils and discord-event opened on "No data", because the page asked them for the `endpoints` module of api-backend.
- Page Permissions and Rank Mappings say when they could not load, and show no editor then. They opened an empty editor, and a save of it replaced all stored values.
- Ranking, Badges, RuneLite Configs and Deprecated Content say when their list could not load. They showed an empty list.
- A member stays on a badge's list when the removal of the badge fails, and the dialog shows the error.
- A direct link to a staff page, or a refresh of it, stays on that page. It went to the staff overview, because the site checked the access before the permissions had loaded.
- Staff Performance and Staff Involved on the staff All Tickets page leave out the bot, which closes idle tickets.
- The staff All Tickets page says when the tickets could not be loaded.
- A link card shows all of its text and its whole scene. The lowest line of text was cut off, and the scene ran past the right edge.
- A competition over both modes of Tombs of Amascut shows them as one raid, as the other raids do. The expert mode had a wrong metric name.
- A link to a leaderboard has the title of the leaderboards. It had the title of Home.
- On Staff Portal → Surveys, "New template" shows to a role with the create permission on Staff - Surveys, which the API checks to save a new template. It showed to a role with edit, so a role without create saw the button and got a refusal on save.
- The survey template editor has a Delete button for a role with the delete permission. It asks for a confirm, and a template that has answers is kept, with the reason shown.
- The 3D models in the frenzy player dialog stay inside their boxes and keep up with the dialog's scroll. Each model of the dialog now draws into its own box. The boss tiles drew on one canvas over the window, so they showed over the dialog's head and trailed the scroll by a frame.
- The frenzy Players page fits a phone screen with no sideways scroll. A player card grew wider than the column, because the card's points legend could not shrink beside its donut. The legend now wraps under the donut on a narrow card, and the page's card grids keep each card to its column.
- The 3D models on the frenzy Players page stay in their cards and keep their size while the page scrolls. The cards share one model scale, which grew each time a card came near the screen, so all models jumped in size. The card heads now draw once all their models are measured. The model canvas scrolls with the cards and draws a quarter of the screen past each edge, and the page has no rubber band at its ends. On a phone, the models stretched when the address bar hid.
- A frenzy player card with the same player gear and top boss as an earlier card shows its models and floor. It showed only the wall.
- The frenzy team charts split a card bonus or a goal tier between the players by share. The player who unlocked the bonus got all of it. One player's chart shows only their own share of each submission.
- The frenzy event countdown shows days and hours, or hours and minutes, on the event page and the home banner. It shows "Ended" after the end. The event page and the staff event list show the start and end with the time and the zone of the browser.
- The frenzy chart tooltips list the teams or players from the highest points to the lowest, in the order of the lines on the chart. The order followed the team or player list.
- The frenzy card editor keeps the KPH field open while you type a kill rate for an item whose rate source has no kill rate. The field closed after the first digit, so "90" saved as 9.
- The frenzy team page's Points over time chart draws one line for each player, each player's running total in its own colour, in place of one team line. The tooltip lists the 10 highest players at that point. The Type and Player filters still apply.
- The frenzy team page's Points over time chart draws its line, and the competition team chart draws its bars. Both read the theme colour through `hsl()`, which the hex theme tokens make invalid, so the browser drew nothing.
- The frenzy milestone boss search finds the regular Nightmare for "The Nightmare". The search ignores case, apostrophes and a leading "The", so "phosanis" finds Phosani's Nightmare and "gauntlet" finds The Gauntlet.
- The frenzy milestone editor offers Sailing as an Experience skill.
- The frenzy player contribution chart showed only every other player name in a large team. Each player now gets a row of 22px, the chart grows with the team from its 220px minimum, and every name shows.
- The frenzy card editor starts fresh for each card it opens. The Game Sources text of one card no longer shows on the next card.
- The frenzy page shows the standings, the charts, the leaderboard and the Board link once the draft is complete, also while signups stay open for the backup list. The standings link to each team page, where a player finds the Submit buttons.
- The multiplier import box keeps a fixed height and scrolls inside, and the dialog scrolls when it is taller than the screen. A long pasted list no longer pushes the Review button off the screen.
- A frenzy multiplier unlocks when the team holds one of each required item, on any card. The team page looks up the item names across the `tier.source.item` progress keys, so the multiplier panel, the card factors and the score preview count the items a team holds. One copy is enough, whatever count the card asks for.

### Added

- The frenzy staff event page has Create WOM Competition in its head row while the event has no competition. It asks to confirm, creates a WOM team competition with the event's teams and players, and fills the WOM Competition ID field. Sync WOM takes its place once the event has one.
- The own frenzy team page opens with a Plan section, with Priorities and Needs in the section rail. The team captain orders a priority list of card items and whole sources, and moves, removes and adds entries. Each source card has a flag marker that a member presses to show the team they need items from that source. The Needs table lists each flagged source and who flagged it.
- A frenzy item submission asks the player to confirm when their own account sent the same item in the last 30 minutes and that submission is auto accepted, approved or held for review. The question names each such submission, its outcome, its source and its time.
- The frenzy staff submission filters have Likely duplicates. It lists the manual item submissions sent while ClanSocket held the same drop, each with its approve and reject controls.
- The frenzy event editor has Trusted Sources checkboxes for ClanSocket and Web, and each box saves on change. A sure submission from a trusted source is approved without review. Any other trusted source the event holds stays.
- A proof image in the frenzy staff submission table opens over the page, the same way a feedback attachment does. Before, it opened in a new tab. A press outside the image closes it.
- A ClanSocket row in the frenzy staff submission table shows the source the game named, as "Game: Artio".
- The frenzy card editor has a Game Sources field. It takes more names the game sends for the card's drops, separated by commas, such as Artio, Callisto.
- An item row in the frenzy staff submission table has a Move button. It opens a search of the active card. Staff pick the right card item, then Move keeps the status, and Move and Approve approves it too. The team is rescored under the new item.
- The game broadcast field on the frenzy staff page has a row of 23 colour swatches, from dark red to white, each named on hover. A swatch wraps the selected text in a game `<col>` tag, or puts an empty tag pair at the caret. A preview under the field shows the line in its colours. Clear Colours removes every tag. A colour that would take the line past 200 characters is refused.
- The frenzy template editor's Multipliers tab has an Import JSON button. It reads a pasted or uploaded list of multipliers, an object with a `multipliers` list, or a whole template, and drops fields such as `unlocked`. A staff member then steps through each multiplier, edits it, and keeps or skips it. A source or item name that matches nothing on the template shows in yellow. The kept multipliers then replace the list, or update the ones with the same name and add the rest.

### Fixed

- The frenzy Discord Channels card waits up to five minutes for a setup, and until every team has its channels. It stopped after 30 seconds, before a rate-limited setup reported back.
- The frenzy staff event editor shows the start and end times in the browser's time zone. The boxes showed UTC after a save and reopen.
- The frenzy staff submission table refreshes after an approve, a reject or a delete.
- An image upload that fails shows an error, and several images picked at once all upload.

### Added

- A signed-up player submits for their own frenzy team on the team page: a panel searches the card, and each item, activity and milestone has a Submit button that opens a dialog. Each submission needs at least one proof image. Your submissions lists the player's own submissions with the status and the staff note, and a pending one can be withdrawn.
- The frenzy staff submission table opens on Pending, with a count for each status, a Proof column, a note for the player on each rejection, and a confirm before delete.
- The frenzy staff event page has a Submission feed webhook field.
- The PVM Frenzy staff page has a Game broadcast field that shows a message, up to 200 characters, in the game chat of every clan member online with ClanSocket.

- The frenzy staff event page has a Rules field and a Discord Channels card. The card creates, re-syncs and tears down the event's Discord categories, roles and channels, and shows how many teams have channels.
- The frenzy submission feed labels ClanSocket submissions and can filter by them.
- While frenzy draft picks run, a bar stays at the top of the draft page with the captain on the clock in large gradient text that pulses, the next three captains, and the last pick. The captain on the clock sees "Your pick". Each captain pick takes the whole screen for three seconds with the player's name, and flashes the pick in the snake grid, Recent picks and the team roster.
- After the frenzy draft completes, the signup field tells a member that signing up, or their unplaced signup, puts them on the backup list. The line goes away once staff place them on a team.

### Fixed

- A refused frenzy draft action, such as a pick on a stale view, now reloads the draft at once instead of keeping the stale view.

### Changed

- The item icons on a frenzy card carry a hard 1px black outline inside a glow in the site's colours: a thin blue rim, orange to the upper right and blue to the lower left.
- The frenzy draft pool and team rosters show each member's in-game clan rank, under the header "In-game rank", in place of the ranking tier. The rank filter lists Sapphire to Zenyte in ladder order. Points and the strongest-first order still come from the ranking.

### Security

- The embed cards render with satori 0.63, which escapes text in the SVG it writes. Each card root sets `boxSizing: "border-box"`, because satori now sizes boxes as `content-box`. Without it, the padding pushed the right edge and the footer off the card.
- The DOM test environment uses happy-dom 21.0.4, which fixes a code execution advisory in the test tool.

### Added

- The frenzy event page in the Control Panel lists all signups. Staff switch the RSN of a signup, set its captain wish, or drop it. After the draw, a captain cannot be dropped.
- On the frenzy draft page, staff drop a drafted member from the event through the member's move menu, after the draft is complete.
- Each team on the complete draft page has a sub button for staff. It searches members without a team and puts the chosen member onto the team. A sub shows a "sub" tag.
- Home shows the Iron Foundry poster card from OSRS Clans beside the Who we are text, and under it on narrow screens. The page policy lets `https://osrsclans.cc` load in a frame.
- Until the draft starts picking, the frenzy event page lists the current signups, strongest first, with search, a rank filter, clan rank, points and each member's time offset.
- While an active frenzy event has signups open, the event page shows the whole event board (all tiers and cards, activities, milestones and multipliers) in place of the standings, charts and leaderboards.
- In the frenzy template editor, staff move tiers up and down, and the board, the team pages and the editor show the tiers in that order. Each tier has a points multiplier, such as 1.1 for Medium, that scales its items' points above the base.
- A frenzy card's image in its top left is half its old size: 36px in place of 72px, for NPC stills, sprites, item images and the item mosaic alike.
- A frenzy card shows up to 9 item rows. A longer card scrolls inside, with a fade and a chevron at the foot until the last row. The chevron scrolls further down.
- The event board has its own page at `/activities/frenzy/board`. Outside signups, a "Board" button on the event page opens it.
- In the frenzy template editor, the card name lists the matching collection log pages as you type, without regard to capitals or apostrophes. Picking one, such as K'ril Tsutsaroth or Chambers of Xeric, names the card after it and adds the page's drops the card lacks. Each drop takes its rate from the fastest OSRSClans source, so The Gauntlet takes Corrupted Gauntlet rates. Guaranteed drops, such as the Gauntlet cape, stay out. A free-text name, such as Slayer, adds nothing.
- The PVM Frenzy draft page at `/activities/frenzy/draft`. It shows whose turn it is, the snake grid of rounds and captains, the pool of signups with search and a rank filter, the recent picks, and every team's full roster. The page updates live on each pick. The captain on turn picks with "Pick", and staff pick for an absent captain. Staff move members between teams after the draft.
- The frenzy event editor has a captain draft section. Staff choose Full draft or Top Picks, the top picks per captain, and the captains from the signups, then draw the order, start the draft or reset it.
- The frenzy signup offers "Willing to captain a team", and each signup or change sends the browser's time zone.
- On the draft page a signed-in viewer sees how far each captain's and member's time is ahead of or behind their own, such as "+2h" or "-5h 30m", in the pool, the snake grid and the rosters.
- PVM Frenzy signups: while staff have signups open, a signed-in member signs up for the active event from the event page, picks which linked account to compete with, switches it or withdraws. Staff open and close signups from the event editor.

### Removed

- The frenzy template editor's point cap, tier budget, Recalculate and point lock controls.
- The Bingo page at `/bingo`, its Community menu link, and its board and team data.
- The OSRS world map: the tile marker editor, preview and guide embed, and the `/map-test` page.

### Changed

- The home page clan stats show The Fractured Archive kills in purple. Loot value and Tombs of Amascut are yellow, Chambers of Xeric is green, and Theatre of Blood stays red.
- Recent achievements sits on its own row beneath Rank structure on the home page.
- The frenzy template editor shows each item's points as they follow from a fixed cap of 1,000,000 for all items at full completion, by hours per drop. The points change as items and rates change.
- Frenzy card points are whole numbers, with .5 rounding up.
- The site wears the Monogram skin: near-black surfaces, an orange accent, neutral borders, a light mode in warm white, and gradient fills on the main buttons and the brand. Cards no longer glow on hover.
- The top bar carries the I/F logo, the three section menus as plain text, Staff, and the profile menu with the role in its colour. The pages of the current section sit in a row under the bar. On staff pages that row carries the staff pages.
- The footer lists the three sections as columns beside Links and Follow, with square social buttons.
- The members area uses a rail beside the content: your name, the seven pages and Settings. Under the md breakpoint the page row carries the members pages, and the floating menu button is gone.
- The Dashboard puts your figures in one strip under the welcome line, then Account Ranks, Badges and Name Changes, the activity feed, and competitions with their status as a word.
- The Profile puts its figures in one strip under your name. The Skills and Goals cards switch accounts with underlined names in place of round buttons.
- Tickets, Surveys, Applications, Suggestions, Bug Reports and Settings take the same page head and flat panels. A list that fails to load says so in place of showing as empty.
- Suggestions and Bug Reports in the members area edit your own open post in the Feedback Board's edit dialog.
- Rotating an API key asks in a dialog of the site, not in the browser's confirm box.
- Home opens with the live or upcoming competition as a notice above a hero of the logo, the title, the Discord and Wise Old Man buttons and the clan photo. The event banners sit side by side, the seven clan stats show as tiles in their own colours, Who we are sits beside Recent achievements, and the ranks show in their gem colours.
- About, Rules and Our Team take the gradient page title and flat panels. Our Team shows extra roles on keyboard focus as well as on hover.
- All page titles use the gradient, and labels and filter buttons are flat in place of round pills.
- Login shows the I/F mark over the Discord and API key panels. Calendar frames the Teamup calendar in a panel. Shared goals use the flat goal rows.
- The Feedback Board and Leaderboards switch tabs with underlined text in place of filled buttons. The ToA Overall and Challenge switch is underlined words as well.
- Parties: the vibe and status are coloured words, the roster is plain names, and the create, edit and notification forms open in the site's dialog. The time picker and the Join-as account choice use the site's own select in place of the browser's.
- Competitions: the plugin notice, the competition picker with status as words, and the picked competition's head with its countdown take flat panels.
- Resources and Guide: the category cards, recently updated entries and the article foot (dates, the useful reaction, copy and export) take flat panels.
- Tile Race: the head shows Rolls paused, the next event and the days left as coloured words.
- The Feedback Board shows Edit on the author's own open post. Edit opens the Submit form with the post's fields and saves through `PATCH /feedback/{id}`. Edit no longer shows on a post that has left Open, because the API refuses that edit.
- Signed-out visitors see the staff avatars on the Our Team page.
- The Ranking page has no Filter button. The button opened an empty control.
- The Tile Race progress bar stops its loop when the reader sets `prefers-reduced-motion`.
- The frenzy and tile race pages show Manage to staff with `frenzy.admin` / `tilerace.admin` edit, the same ids the Control Panel pages and the API check.
- The asset manager, the guide icon picker, the item name map, skill icons, bank tags and tile race item icons read OSRSClans. Item downloads offer the OSRSClans sizes (36 x 32 to 512 x 455) and sprite downloads scale 1x to 16x, all as WebP.
- RuneLite tile marker configs no longer show on the site, and a `[[tilemarker:...]]` embed in a guide renders as nothing. The stored configs and embeds stay.
- The Reference Data page reads OSRSClans. It has a tab per OSRSClans category, a search, and each source's kill rate. A source opens a dialog with its drop table, grouped by the Wiki headings, with item images and hours a drop.
- The PVM Frenzy event page shows the teams in one standings table, with a column per tier. The points charts sit on the page under it, not in a sheet.
- The PVM Frenzy team page shows all tiers, activities, milestones, multipliers and charts on one page, with a section rail.
- A frenzy source card shows its image, a yellow item at the base count and a green item with its duplicate. Its title turns yellow and green by the same rule. The (i) button shows the kill rate and the chance and hours a drop of each item.
- The staff template editor is a workspace: tiers and cards on the left, the picked card in the middle, and the template fields, budgets and actions on the right.
- The version history shows both sides of each change.

- The frenzy rate picker names a kill rate that staff set in Foundry as "Foundry".
- Staff with `frenzy.admin` edit set, change and remove a Foundry kill rate in the Reference Data source dialog, for a source that OSRSClans gives none.
- A frenzy card can be a typed group, such as Slayer or Miscellaneous, that holds items from several sources.
- A frenzy item takes its drop chance and kill rate from a picked OSRSClans loot rate row. A row with no kill rate leaves KPH to set by hand.
- A frenzy card takes its image from an OSRSClans NPC, an OSRSClans sprite or one of its items. With no image, it shows its item images.

### Fixed

- The frenzy card image, card name and item searches wait until typing settles (400 ms) before they search, and keep the last results on screen until the new ones arrive, so they no longer flicker or send a request per pause.
- A card image result whose image fails to load stays in the picker as a blank tile; before, the picker dropped such tiles and could end on "No images found" while it held results.
- A request that fails with 502, 503 or 504 is no longer retried, so a failing OSRSClans gets no extra load from the site.
- OSRS item and sprite images load from Foundry's image route, which keeps a copy, in place of OSRSClans. The page policy no longer lets the browser fetch from OSRSClans.
- The frenzy card image picker searches for the current card's name each time it opens. It no longer keeps the first card's name.
- The card image picker shows "No images found" when no result has an image. It no longer shows an empty grid.
- The card image and item searches wait until typing stops, so they no longer send a request on each keystroke.
- Leaving the frenzy item search without a pick shows the item's own name again.

## [1.12.0] - 2026-08-18

### Removed

- The recap's "Approved proofs, cumulative" chart. The tiles-per-day chart
  beside it carried the same story, and now runs full width.

### Changed

- The recap calls a submitted requirement a tile, not a proof: "Tiles approved",
  "Tiles submitted per day", "Approved tiles per participant". People on a team
  are participants, not racers, and a participant's count is "Tiles proven".

## [1.11.1] - 2026-08-18

### Fixed

- A stopped tile race shows its recap. The page only counted an event as over
  when it was flagged finished or its end date had passed, so an event that was
  simply stopped kept rendering the board. `/tilerace/active` returns the live
  event whenever there is one, so `is_active: false` is now taken as the answer
  rather than re-deriving it from the board state.

## [1.11.0] - 2026-08-18

### Added

- The tile race Controls tab has an "End the event" card: pick the winning team
  from a list ordered by board position, or no winner, and end it. Rolls lock
  and the public page swaps to the recap. Until now the only thing that could
  end an event was a finish pad with its `ends_game` trigger on; the stop button
  in the events list deactivates the event, which hides it rather than
  concluding it. The card takes over the old Game Over panel and still offers
  Reset Game once the event is finished, now naming the recorded winner.

## [1.10.0] - 2026-08-18

### Added

- The tile race page shows an event recap once the event has ended. When nothing
  else is running or scheduled the recap takes the place of the board: the
  winner, five event totals, a stepped chart of every team's position over time,
  cumulative approved proofs, submissions per day by verdict, final standings,
  top contributors and the rosters as they stood at close. Racers removed during
  the event are excluded from every per-racer and per-team proof count, and the
  contributor panel says how many were dropped.
- While another event is running or scheduled, the finished board stays and the
  recap folds away behind a "Show recap" button, with the next event named in
  the header.

### Fixed

- A finished tile race no longer shows "Ends today" forever, no longer polls for
  new rolls every three seconds, and no longer plays the roll animation for
  rolls it loads. The countdown badge is computed from `ends_at` with no upper
  bound on the past, so any past end date read as ending now.

## [1.9.0] - 2026-08-02

### Changed

- The tile race Recent Rolls panel carries the event's full roll history in its
  own scroll area. It fetched only the newest 25 rolls and grew the page as they
  arrived; it now fetches every roll and, on large screens, matches the height of
  the team-card column beside it, scrolling within that height (capped at 24rem
  when the layout stacks).

## [1.8.0] - 2026-08-02

### Changed

- The tile race path editor draws its cells with the same `BoardCell` component
  as the public board, so a builder cell shows the full-size tile icon, its
  title, the modifier badges and the description/requirement tooltip instead of
  a step number and a 12px icon. Tooltips are suppressed while a draw or erase
  drag is in flight.

### Added

- Tiles already on the board carry an `xN` count in the builder's tile picker,
  and the tag row gains Placed / Not Placed filters that stack with the tag and
  search filters.

## [1.7.0] - 2026-08-02

### Changed

- The tile race board reads the masked public payload. Fog of war is now the
  server's call, so the client no longer receives the tiles it draws as `?`.
  Membership and the signup panel key off `my_team_id` / `my_signup` instead of
  scanning a roster the response no longer carries, and the shared board
  components are typed against `TileRacePublicEvent` / `TileRacePublicTeam`.

- The competition metric tabs are split into labelled rows - Skills, Bosses,
  Raids, Activities, Computed - each sorted alphabetically and wrapping instead
  of running off the page. Raid metrics are lifted out of the boss list, and a
  metric the config does not know shows up under Other rather than disappearing.

### Added

- A slim team progress bar above the tile race board. Every team sits on it as a
  circular icon puck at its share of the path, and hovering or clicking a puck
  opens a popover with the team's percent complete and its step out of the
  board's total. Teams sharing a step zigzag above and below the track, which
  keeps each one clickable on a tighter horizontal spread than a single row
  allows. The
  track is a rounded multi-hue gradient that pans and hue-cycles on two
  out-of-phase timers, over a blurred primary-gold backdrop glow.

## [1.6.0] - 2026-08-01

### Added

- A Trap tile in the board builder. Its dice count and faces are chosen when the
  trap is placed. A trap-only cell is drawn like any other tile - the bear trap
  icon from the cache service in the cell body, "Trap" as its caption, and a
  tooltip stating the dice and that a team springs it once - on the public board
  and in the builder grid alike. A cell that also carries an assigned tile keeps
  that tile in the body and shows the trap as a corner badge. Traps never gate
  the roll button, since they carry no requirements.

## [1.5.1] - 2026-08-01

### Changed

- Recent Rolls rows carry the team's icon instead of a colour dot, falling back
  to the team initial on its colour when no icon is set, and the dice glyph is
  drawn in the primary gold.

## [1.5.0] - 2026-08-01

### Added

- A "Submissions" review queue on the tile race Controls tab: proof thumbnails,
  the requirement each submission covers, and Approve / Reject / Delete per row,
  filtered by review status. Rejecting takes a reason.
- Team cards show a "Rolled back" badge when a rejected submission has sent a
  team behind the point it had reached.

### Changed

- The roll button now unlocks on a claim rather than a staff tick, and its
  blocked tooltip reads "Submit proof for the current tile first".

## [1.4.0] - 2026-08-01

### Added

- The RSN on a tile race roster row is now a picker over the member's linked
  accounts, so a signup made on the wrong account can be corrected after the
  teams are drawn without moving anyone off their team. A typed name covers
  staff-added members who have no linked account.
- A "Channel Permissions" card on the tile race Controls tab toggles what each
  team's role may do in its own Discord channels: pin messages, delete
  messages, mention everyone and roles, threads, edit their channels, and voice
  moderation. Changes apply to the channels that already exist, so a live event
  keeps its channels and their history.

## [1.3.1] - 2026-08-01

### Changed

- Team markers on the tile race board are twice as large, so team colours,
  icons and initials are readable at a glance. The markers fan out further
  apart when several teams share a cell.

## [1.3.0] - 2026-07-31

### Added

- A Pause toggle on the tile race Controls tab blocks every team from rolling
  without ending the game. The roll button goes dead for everyone with a reason
  in its tooltip, the public page carries a "Rolls paused" badge, and the API
  refuses a roll regardless of what the browser sends.
- A Discord Channels card on Controls creates and tears down the event's
  Discord shape: one category holding a captains channel plus a text and voice
  channel per team, each locked to that team's role. The buttons only queue the
  work, so the card re-reads the event on a timer until the bot reports back and
  says so if it never does.
- Teams can be renamed and given an icon from the Teams tab. Item icons come
  from the cache service by id, NPC art from the wiki. A rename reaches Discord
  straight away when the event is provisioned, so the role and both channels
  cannot drift from the name shown on the site.

### Fixed

- Dice count and sides now save. Both inputs were uncontrolled and committed on
  blur only, so a value the server clamped kept being displayed as typed and a
  change made without leaving the field was silently dropped. They are
  controlled, re-sync to the event, and commit through an explicit Save.
- The board redraws for everyone when any team rolls, not only for whoever
  clicked. Only the roll list was polled; team positions and the fog of war
  horizon derived from them sat in a five-minute cache, so other viewers kept
  the board they loaded with and the fog never lifted.

## [1.2.1] - 2026-07-31

### Changed

- The public tile race page fits a third team card per row from 1280px up, and
  widens from 1152px to 1408px there to keep the cards readable at that count.
  A seventeen-team event drops from nine rows of teams to six. Nothing changes
  below 1280px.

## [1.2.0] - 2026-07-31

### Added

- The tile race admin Teams tab is now a two-column roster board: the unassigned
  pool on the left, team cards on the right. Set a team size and hit Generate
  Teams to build the teams from the signup pool - no more creating each team by
  hand first - and Reset to Signups puts everyone back in the pool. Every member
  row carries a team dropdown, a captain toggle and a remove button, so rosters
  can be adjusted by hand at any point. Members can be added who never signed
  up, for replacements. An optional "every team gets a raider" pass balances
  CoX/ToB/ToA kill count across teams at a threshold you set; qualifying members
  are marked and any team the constraint could not satisfy shows a "no raider"
  warning. The crown on each member row appoints that member as captain,
  replacing the team's current one, so a shortage of captain volunteers at
  signup no longer matters; a team left without one shows a "no captain"
  warning.
- The profile's WOM Stats card shows overall XP, the player's top three skills
  by XP, and their ironman EHP/EHB. Overall XP had a slot in the card already
  but never rendered: the snapshot the API stores kept only the skills the
  ranking config scores, and `overall` is not one of them.

### Fixed

- The music socket is allowed by the Content Security Policy. `connect-src`
  carried the API's `https` origin only, and a CSP source expression with a
  scheme matches that scheme alone, so `wss://` to the very same host was
  refused and the player never connected in production. The websocket origin is
  now derived from the API origin the same way `musicSocketUrl` derives it.

## [1.1.0] - 2026-07-29

### Added

- Cover art on the queue, on Up next and on Now Playing, with a placeholder of
  the same size when a track has none so rows keep their alignment. The art is
  carried on every track the browser sends - added to the queue, saved to a
  playlist, reordered within one - because dropping it in a write deletes it
  from the saved playlist, and nothing downstream can look it up again.
- Deleting a playlist and removing a track from one both ask first. Both
  buttons sit beside controls that only rename, share or reorder, and a deleted
  playlist is not recoverable.
- Each track in an opened playlist can be queued on its own, not only the
  playlist whole. The saved row is sent as it stands, so the bot queues the
  track that was saved rather than searching its title again. Available on
  shared playlists too, on the same rule the whole-playlist Queue button uses:
  seeing it is enough, and only a live session you are in is required.
- Now Playing names whoever requested the track and the Activity feed names
  whoever acted, instead of printing a Discord id. The bot attaches the name
  when it writes the record; the id is shown only when it could not.
- A Music panel, opened from the profile menu and built like the Control Panel:
  one dialog, a grouped nav, and one page at a time. Now Playing carries the
  player and the transport controls, Queue drag-reorders and saves itself as a
  playlist, Playlists creates, shares, deletes and queues, and Activity shows
  who did what to the session.
- A mini player pinned to the bottom of every page while something is playing,
  with the track, its progress, pause and skip. Clicking the track opens the
  panel.
- One WebSocket for the whole page, shared by the panel and the mini player. It
  authenticates with its first frame, reconnects with a growing backoff, and is
  the only thing that keeps the player current - the progress bar is
  extrapolated locally between state changes rather than polled.
- Controls are disabled unless the viewer is in the voice channel, which is the
  same rule the Discord panel enforces, so neither surface can drive a channel
  nobody is sitting in. That answer is re-asked whenever the listener count
  changes, so joining a channel unlocks the controls without a reload.
- The queue and activity lists are re-read whenever the session changes, not
  only when this page caused the change. A track queued from Discord moved the
  count on screen while the rows kept showing whatever they held when the page
  was opened.
- The seek bar commits on release rather than while dragging, holds where it was
  dropped until the bot confirms the move, and sends a whole number of
  milliseconds. The extrapolated position is built from a float timestamp, so
  without rounding every seek was refused by the API and the bar did nothing.
- Dragging the seek bar shows the target time in a readout above the thumb,
  tracking it as it moves and clearing on release.
- The seek bar and the mini player's progress bar glide between ticks instead of
  stepping once a second. The position still advances on a one-second timer; a
  matching linear transition fills in the gap, so the motion is continuous
  without the page re-rendering at frame rate. Suppressed while dragging, and
  reset per track so a new track does not slide backwards to zero.
- Both sliders feed the drag back into their own value. A Radix slider given a
  `value` is fully controlled and only commits when its own value changed, so
  the volume slider was inert twice over - the thumb would not move and pointer
  drags sent nothing at all, leaving it stuck at whatever the session opened on.
- A session nothing has been heard from for two and a half minutes is dropped.
  A killed bot publishes no closing notice, so silence is the only signal that
  it has gone.
- Shuffle is a lit toggle rather than a one-shot button, and Now Playing states
  the loop, shuffle and volume in force under the controls.
- Playlist import: paste a YouTube or YouTube Music playlist link and it is
  saved whole, keeping the name the source gave it. Spotify is not offered -
  Spotify serves a playlist, album or artist page only to a signed-in account,
  so those links cannot be imported at all and the page now says so instead of
  inviting a paste that always fails.
- A History page listing everything the session has already played, newest
  first, with a button to queue any of it again and a button opening a dialog
  that saves it into a playlist. The Discord panel shows the last ten; the web
  page shows the whole list the bot still keeps. Saving needs no voice channel,
  queueing does.
- A Clan Stats page: minutes listened, tracks played, skips, sessions, where the
  audio actually streamed from, and the most-played recordings over a chosen
  window. Nothing on it is per member, because the counters behind it carry no
  user id at all.
- Track search, shared by the queue and the playlist editor: search a source or
  paste a link, then add one result or all of them. Searching needs no session,
  so a playlist can be built with nothing playing.
- The queue and playlists have the same full set of edits from the web - add,
  remove and reorder. Playlists additionally create, rename, share and delete,
  and none of that needs a voice channel; only queueing into a live session
  does.
- Discord ids are carried as strings throughout. They are 64-bit snowflakes and
  JavaScript rounds anything above 2^53, which silently pointed the control
  check at the wrong channel and made every playlist read as someone else's.

## [1.0.1] - 2026-07-28

### Fixed

- `typescript` is now an explicit devDependency. It was only present as a
  transitive peer of `openapi-typescript`, so a bump of that package could have
  removed `tsc` and broken `bun run typecheck`.
- `typecheck` and `gen:api-types` invoke their tool's JS entry point through
  `bun` instead of the `node_modules/.bin` shim. The shims are platform
  specific, so a WSL shell sharing the Windows `node_modules` on `/mnt/c` found
  only `tsc.exe` and failed with `tsc: command not found`.

## [1.0.0] - 2026-07-28

Versioning baseline. The site has been in production; 1.0.0 is adopted as the starting point rather than reconstructing its history. The package was also renamed from `bun-react-template` to `web-app`.
