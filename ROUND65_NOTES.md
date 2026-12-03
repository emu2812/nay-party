# Round 65 — guidance fits the setup (2026-12-03)

User order: controls + on-screen imagery + guidance must fit each
of the three setups — (1) everyone on their own machine, (2) all on
one machine, (3) one shared screen, each player on their own
controller. Audit found the player-facing layer assumed a TV
always exists and that every player holds a phone pad:

1. ONLINE rooms had no identity. POST /api/rooms now accepts
   {screen:'none'} (sent by the "Mỗi người một máy" creation
   flow); buildView exposes v.screen ('tv' default). noTV(v)
   gates every player-facing TV reference: lobby wait, results
   wait, K.O. screens (x3), Ma Sói death/night lines, fly/chess/
   tien-len/cannon result lines now say "ngay tại đây" /
   "Đợi chủ phòng…" in online rooms; TV rooms unchanged.
2. Online cannon players aimed BLIND: their view showed buttons
   and told them to read terrain+wind "on the TV". cgFieldHTML
   renders their own battlefield (Canva backdrop, terrain,
   cannons with HP + turn ring, aim dots, wind) — above the
   steppers on their turn, and in the waiting branch. TV-room
   players get no extra field (verified both ways, probe65).
3. Desktop players (own machine, wide screen) drive the pad from
   their real keyboard (KB_MAP) but every hint spoke phone
   language — and their physical A key moves LEFT. Pad games now
   append one mapping line for wide-screen players only:
   WASD/arrows move · F=A · G=B · Q=X · E=Y.
4. Phone-mode host lobby tagline no longer tells the host to
   "open Nảy Party on your phone and enter the code" (they ARE
   the phone); it names the code/link for friends instead.
5. Guide card: the phone line is hidden when everyone present
   is a keyboard seat (pure same-machine rooms).

Test fix: Audit Y expected the pre-Round-64 button label
"Tạo phòng chơi trên điện thoại"; Round 64 relabelled it
"Tạo phòng online" — assertion updated with a comment.

Verification: probe65 12/12 (flag both ways, lobby wording both
ways, desktop line present/absent by width, cannon field
present online / absent on TV, no page errors); probe62 23/23;
local-test 700 ALL PASSED; discrim PASS; laser 21/21;
chess 21/21; hostile 105/0; deep-drive 504/0; page script OK.

Side finding (user report "Đại Bác: bấm BẮN / kéo ngắm không
ăn"): on the current build both work — measured drag 45°/60 →
38°/64 with no fire on release (diag-cannon5), panel BẮN fires
(diag-cannon4, phase -> boom). The user's tab had been open
across three deploys (Rounds 62/63/64); the page only
self-reloads between games, so their page predates the Round 62
controls. Told the user: reload once (F5), then retry.
