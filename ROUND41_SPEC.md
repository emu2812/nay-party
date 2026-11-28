# ROUND 41 SPEC — Deep upgrade: gameplay depth + character actions + how-to screens

User verdict on Round 40 (2026-11-28 21:37): every game "quá đơn giản, nhàm chán,
chả có lý thú, chả đúng gì cả". New order: make each game as close as possible
to its reference in BOTH gameplay depth and visuals. Surface polish is not
enough — the missing ingredient in almost every game is SYSTEMS: items,
hazards, escalation, comeback mechanics, round structure, decisions.

This spec is the implementation blueprint. Per game: (1) why the reference is
fun, (2) what we most likely lack, (3) upgrades ranked by fun-impact per
effort, (4) character action/animation set, (5) pre-game how-to screen
content, (6) what "giống tối đa" concretely means.

## Global constraints (apply to every item below)

- Flat 2D, code-drawn only. No sprite sheets, no heavy effects. 60 fps on the
  weak profile is a hard gate — every visual item must be CSS transforms /
  opacity / pre-rendered flat shapes, never per-frame DOM rebuilds.
- All gameplay numbers are engine-side and deterministic-testable; every new
  system needs a discrim-style probe proving it changes outcomes.
- Escalation is mandatory in every timed game: the last ~25% of a match must
  be mechanically different (faster, denser, double points, arena change).
  A match that plays identically at second 5 and second 85 is a defect.
- Comeback is mandatory in every scored game: the leader must become a
  bigger target or the trailer must get a real tool. No runaway winners.
- Short rounds, instant rematch. Party rhythm: 60–120 s per round/match.

## Shared system A — Character action/animation framework

One shared flat-shape character renderer for all arena games (blob/stick
base + per-game costume parts). States are driven by engine flags the engine
already has or gains cheaply; the renderer only swaps pose/transform —
zero layout cost.

Core state set (implement once, reuse everywhere):
`idle` (breathing bob) · `run` (2-frame leg/body tilt cycle, lean into
movement) · `jump` (stretch up) · `fall` (squash anticipation) · `land`
(squash 80 ms) · `dash` (horizontal stretch + tilt) · `hit` (flash white
1 frame + knockback tilt) · `stun` (stars circling head, wobble) · `dead`
(flatten + fade, or pop) · `win` (bounce loop) · `lose` (droop).
Per-game sections list only the EXTRA states that game needs.
Per-player colour is a palette swap on the same shapes. Facing flips by
scaleX(-1). All animation via CSS classes on the existing mover element;
state changes are class changes, not DOM rebuilds.

## Shared system B — Pre-game how-to screen

Shown after the host picks a game, before the match starts, on the big
screen AND mirrored on each phone. Host presses Start (A / Enter) when
everyone is ready; also auto-starts after 20 s if all seats have pressed
Ready. Skimmable in ~5 seconds. Fixed layout, never more than this:

```
┌──────────────────────────────────────────────┐
│  <GAME NAME>            <players> · <~time>   │
│  <GOAL: one line, big text>                  │
│  ──────────────────────────────────────────  │
│  ⌨️ Keyboard:  <keys for this game>           │
│  📱 Phone:     <buttons for this game>       │
│  ★ <special rule / tip 1>                    │
│  ★ <special rule / tip 2>  (max 2)           │
│  [ Sẵn sàng? Chủ phòng bấm A để bắt đầu ]    │
└──────────────────────────────────────────────┘
```

Rules: goal line ≤ 12 words; controls name ONLY the buttons this game
actually uses; tips are the two rules a first-time player would break;
icons match the on-screen button labels exactly. Per-game content is
specified in each game's section 5. Bots need no screen. Returning to
lobby and re-picking re-shows it (cheap, and it is the teaching moment).

### ⚠ VERIFICATION GATE — all existing guide text is UNVERIFIED

User correction 2026-11-28 21:43: the guidance texts already in the
product (game-card descriptions, in-match banner lines, phone panel
labels, GAME_CTL / PAD_SPEC control summaries) are WRONG in places.
Treat every existing control claim as a hypothesis, not a source.
Round 39 already proved the failure mode twice by effect-testing:
Đẩy Hộp's label promised "A: đẩy mạnh" while the engine ignored A
entirely, and Chung Một Thân rendered A/B buttons that did nothing.
Both looked correct in the text and were dead in the engine.

Therefore, before any how-to screen ships:
1. Every control line in every game's section 5 must be PROVEN BY
   EFFECT — press the claimed input on the real page (keyboard seat
   AND phone), observe the claimed engine result (state delta, not
   animation). Unproven lines do not ship; the screen shows only
   proven controls.
2. The same effect-proof pass must re-audit ALL pre-existing text:
   game-card descriptions, in-match banners, phone labels, control
   summaries. Any claim that fails is fixed in the text OR in the
   engine — never left as a lie in either direction.
3. The section-5 contents in this spec were written from engine-truth
   notes, but they inherit this gate: they are claims to verify, not
   verified facts.

Suspected text/behaviour mismatches to check FIRST (from research and
prior rounds — suspicions, not verdicts):
- day-ra: any text saying B "xô/đẩy" — the current engine's B is a
  dash; knockback comes from body contact. Text and verb disagree
  until Round 41 G1 lands the real shove.
- giu-vuong-mien: control text may describe shove/steal behaviour the
  active crown variant (slow vs lock) does not implement.
- thu-thanh: any text implying the player aims — guns auto-aim; A only
  fires. Wording must not promise aiming that doesn't exist.
- can-goc: X (flip facing) exists in the engine; check whether ANY
  surface (phone panel, banner, card) actually tells the player.
- cheo-thuyen: card text may describe continuous rowing; the engine
  reads discrete stroke taps. Describe the tap, not the metaphor.
- chung-mot-than: A/B were removed from the phone panel in Round 39 —
  check no surviving text (card, banner) still mentions buttons.
- ma-soi / ca-ngua: keyboard-seat claims (vote cursor, dice roll) run
  through panel-key paths separate from the pad path — each claimed
  key needs its own effect proof on a keyboard seat, not just phone.
- ech-op: text may say B "nuốt/bắt" only — X also gulps in the engine;
  either document both or remove one.
- nguoi-que: Round 39 added "Y: nhảy" to the text late — re-prove
  every listed key (U and Y both jump; A attacks; X heavy) by effect.

---

## 1. do-vui → Kahoot

**1. Why the reference is fun.** Speed is half the game: points =
(1 − (response_time / timer) / 2) × 1000, so a correct answer is worth
1000 early and never less than 500 — every question is a race, not a test.
Ritual rhythm per question: question-only suspense screen → answers appear
→ timer pressure → reveal with answer-distribution bars (you SEE how many
picked each wrong answer) → leaderboard after EVERY question with rank
movers called out → final podium. Double-points questions spike tension.
Streak flames reward consistency.

**2. What we lack.** Flat points per correct answer (or none), no speed
component, no between-question leaderboard drama, no reveal stats, no
podium, questions all worth the same, no suspense beat before answers.

**3. Upgrades (ranked).**
- G1. Kahoot scoring formula exactly: (1 − (t/T)/2) × 1000 per question,
  wrong = 0. One line of math, transforms the game. [S]
- G2. Leaderboard screen after every question (top 5, ▲▼ rank deltas,
  streak flame at 3+). [S]
- G3. Reveal screen: correct tile pulses, bar chart of how many picked
  each answer, per-player "+967" floaters. [S]
- G4. Question intro beat: question text alone 2 s, then tiles slam in;
  last 5 s the timer bar turns red and ticks. [S]
- G5. Every 4th question is ×2 points, announced with a "ĐIỂM ×2" banner. [S]
- G6. Final podium: top 3 on blocks, confetti = flat falling rects. [S]
- G7. Question variety: true/false rounds (2 tiles), and "ai nhanh nhất"
  lightning questions with a 5 s timer. [M]
- V1. Keep Round-40 Kahoot tiles; add big countdown ring around the
  question number; stage background shifts hue per question. [S]

**4. Character actions.** No arena character. Podium avatars use the
shared set: `idle`, `win` (bounce), `lose` (droop). Phone side: tile press
= squash animation; correct = green flash + checkmark pop; wrong = shake.

**5. How-to screen.**
- Goal: "Trả lời đúng và nhanh nhất để ghi nhiều điểm nhất."
- ⌨️: "Phím 1–4 / A B X Y: chọn đáp án tương ứng với 4 ô màu."
- 📱: "Chạm vào ô màu có hình giống đáp án bạn chọn."
- ★ "Càng trả lời nhanh điểm càng cao — đúng chậm vẫn được nửa điểm."
- ★ "Câu điểm ×2 xuất hiện mỗi 4 câu. Chuỗi đúng liên tiếp có lửa 🔥."

**6. "Giống tối đa" =** a spectator who knows Kahoot can predict every
screen transition: intro → race → reveal bars → leaderboard shuffle →
podium, and scores are visibly driven by milliseconds.

---

## 2. day-ra → Bloop Sumo / Gang Beasts push arena

**1. Why the reference is fun.** Bloop Sumo: shove (B) is a committed
lunge with cooldown — whiffing near the edge kills YOU. The ring is the
enemy: positioning and edge-awareness beat button speed. Gang Beasts adds
grabbing: hold a rival, drag them to the edge, both can fall — plus
environmental hazards (fans, conveyors) and floppy desperation climbs
back onto the platform. Escalation in both: the safe space shrinks or
the arena itself attacks you.

**2. What we lack.** Bump-only contact physics (walk into people to push
them), no committed shove move, no cooldown decisions, no grab, static
full-size ring for 105 s, no hazards, no rounds structure.

**3. Upgrades (ranked).**
- G1. Real shove: B = lunge (fast dash 0.25 s, 1.3 s cooldown shown as a
  ring under the player). Hit = strong knockback scaled by victim's
  distance to centre; whiff near edge = self-danger. This one move is
  the whole game. [M]
- G2. Shrinking ring from 60% of match time: ring contracts in 3 steps
  with a 3 s warning outline; final size ~40%. Forces endgame contact. [S]
- G3. Rounds structure: first to win 3 rounds (round = last one standing),
  round winner wears a crown marker next round and is worth bonus focus. [S]
- G4. Comeback: a player who has lost 2 rounds in a row starts the next
  round "nặng" — 20% harder to knock back. [S]
- G5. One hazard variant per board rotation: centre fan that periodically
  blows everyone outward; ice ring (low friction); bumper pillars. [M]
- G6. Grab-lite: holding B near a rival grabs for up to 1.5 s (both move
  at half speed, grabber steers); release throws. Only if G1–G3 land
  cleanly — highest risk item. [L]
- V1. Ring drawn as a sumo dohyō: thick rim, clay texture = two flat
  tones; outside = dark drop shadow so the edge reads instantly. [S]
- V2. Dust puff (flat circle scale+fade) on every shove hit; screen-edge
  danger vignette flashes on a player who is 1 hit from falling. [S]

**4. Character actions.** Shared set + `shove` (lean-forward lunge pose),
`grabbed` (arms up, wiggle), `teeter` (edge wobble, arms windmilling —
plays when standing in the outer 10% of the ring; this is a readability
feature, not decoration), `fall` (spin + shrink into the drop).

**5. How-to screen.**
- Goal: "Đẩy mọi đối thủ ra khỏi vòng. Còn lại cuối cùng là thắng."
- ⌨️: "D-Pad/WASD: di chuyển · Phím B/F: xô mạnh."
- 📱: "D-Pad: di chuyển · Nút B: xô (có hồi chiêu, xô hụt gần mép rất nguy hiểm)."
- ★ "Vòng sẽ thu nhỏ dần ở cuối trận — đừng đứng rìa vòng."
- ★ "Xô trúng người gần mép bay xa hơn người ở giữa."

**6. "Giống tối đa" =** players scream at whiffed shoves near the edge,
the ring shrink creates a forced brawl ending every round, and nobody
wins by passively standing in the middle.

---

## 3. ne-dan → laser-dodge arena (Bloop Laser Dodge / Cannon Chaos family)

**1. Why the reference is fun.** Telegraphing is the game: every beam
warns (thin line + sound riser) before it fires, so deaths always feel
fair and dodgeable. Patterns escalate: single beams → parallel pairs →
crosses → sweeps → near-full-screen with one safe pocket. Survival is
scored by time; the last 20 s are visibly unfair and that's the point —
the winner is who panics least. Occasional "bonus" pickups reward
risking a dash into a hot zone.

**2. What we lack.** (Our version already has warn/fire beams, low/high
types, lives — the base is comparatively good.) Likely lacks: pattern
variety beyond single/double beams (sweeps, crosses, tracking beams),
escalation curve tied to elapsed time, any reason to move except
survival, near-miss reward, distinct phases.

**3. Upgrades (ranked).**
- G1. Pattern library + timeline: beams fire in composed patterns —
  cross (+), X, parallel walls with one gap, rotating sweep from a
  corner emitter, pincer from both sides. Pattern difficulty tier
  unlocks every 20 s. [M]
- G2. Star drops: a star appears mid-arena every ~15 s, worth +1 life
  back (max 3) or +points in score mode; it spawns in dangerous spots
  on purpose. Risk/reward movement. [S]
- G3. Near-miss bonus: passing within 0.5u of a firing beam without
  dying grants +points and a "SÁT!" floater — rewards brave positioning. [S]
- G4. Final 15 s "BÃO LAZE": beam gap at minimum, double spawns, screen
  frame pulses red. Announced. [S]
- G5. One tracking beam variant: an emitter locks onto the current
  leader and sweeps toward them slowly — leader-targeting comeback. [M]
- V1. Emitter turrets drawn at beam origins (they telegraph direction);
  beam core = white, jacket = colour, both flat rects. [S]
- V2. Arena floor grid darkens where a beam is about to fire (the
  warning is spatial, not just the line). [S]

**4. Character actions.** Shared set; extras: `dodge-flash` (afterimage
tilt on dash), `burned` (death = char silhouette flashes then pops —
distinct from other games' deaths), `panic` (idle variant in final 15 s:
faster bob). No attack states — this game has no attack button and the
how-to must say so.

**5. How-to screen.**
- Goal: "Sống sót lâu nhất dưới mưa laze. Chạm laze mất 1 mạng."
- ⌨️: "D-Pad/WASD: chạy · Phím A: nhảy qua tia thấp · Phím B: lướt."
- 📱: "D-Pad: chạy · A: nhảy · B: lướt nhanh."
- ★ "Tia đỏ thấp phải NHẢY qua. Tia tím cao phải ĐỨNG YÊN cúi xuống."
- ★ "Đường mờ là cảnh báo — tia chỉ bắn sau khi đường sáng lên."

**6. "Giống tối đa" =** deaths always traceable to a warning the player
saw and misjudged; the final 15 s look impossible yet someone survives;
players move INTO danger voluntarily for stars.

---

## 4. cuop-sao → Bloop Party star-grab modes

**1. Why the reference is fun.** In Bloop's collect-and-steal family
(Fruit Thief / Chicken Catch pattern): items spawn in the open, carrying
makes you a target, a shove knocks your loot loose, and scores swing
because nothing is banked until time-up (or banking itself is a trip
into danger). Gold variants worth more spawn late/far. The fun is the
steal chain: grab → run → get shoved → scramble for the dropped item.

**2. What we lack.** Stars are likely walk-over pickups that bank
instantly and permanently; no carrying, no stealing, no reason to
interact with other players at all; spawn pattern uniform; leader runs
away uncatchable.

**3. Upgrades (ranked).**
- G1. Carry-and-bank: walking over a star picks it up (carried stars
  shown stacked over the head, max 3); stars only score when deposited
  at your corner base. Carrying slows you 5% per star. This single
  change creates routes, risk and interaction. [M]
- G2. Shove steals: B shove (shared with day-ra, 1.3 s cooldown) knocks
  ONE carried star loose from the victim; it lands nearby, anyone can
  grab it. [S once day-ra G1 exists]
- G3. Gold star events: every ~20 s a gold star (3 pts) spawns at the
  arena point FARTHEST from the current leader, with a beam of light
  marker. Comeback + map movement. [S]
- G4. Final 20 s "MƯA SAO": star spawn rate ×2, gold worth ×2, bases
  shrink (deposit radius smaller). Announced. [S]
- G5. Base camping guard: standing in your own base >3 s gives no
  deposit benefit — deposit is instant on touch, so instead: bases
  rotate positions every 30 s (swap diagonally) to break camping. [S]
- V1. Carried stars orbit the carrier's head (flat, transform-only);
  bases = coloured corner pads with the owner's icon and live count. [S]
- V2. Spawn-in beam + sparkle so a new star is readable across the
  arena within 200 ms. [S]

**4. Character actions.** Shared set + `carry` (arms up, stack wobble
while running), `drop` (star pop-out on shove hit), `deposit` (happy
hop + stars fly to the score chip). Shove pose shared with day-ra.

**5. How-to screen.**
- Goal: "Nhặt sao mang về góc nhà của bạn để ghi điểm. Nhiều sao nhất thắng."
- ⌨️: "D-Pad/WASD: chạy · Phím B/F: xô đối thủ rơi sao."
- 📱: "D-Pad: chạy · B: xô — đối thủ rơi 1 sao, nhặt lại được."
- ★ "Đeo sao chưa có điểm — phải mang về góc màu của bạn mới tính."
- ★ "Đeo càng nhiều sao chạy càng chậm. Sao vàng = 3 điểm."

**6. "Giống tối đa" =** every star is a small story (grabbed, carried,
stolen, re-grabbed, banked); the leader is hunted, not ignored; the
score can flip in the last 20 s.

---

## 5. giu-vuong-mien → Bloop "Keep the Crown" (exact reference)

**1. Why the reference is fun (measured from bloopparty.com itself).**
Crown sits centre; wearing it scores +1/second, so the wearer is a
walking scoreboard everyone hunts. Wearer runs slower and CANNOT shove —
holding = pure evasion: weaving around the 4 bushes and 4 stone pillars
on the checkered arena. Shove (B, 1.3 s cooldown) knocks the crown off;
it flies ~1/5 of the arena in the hit direction; whoever just lost it
can't re-grab for 0.8 s (no instant re-pickup ping-pong). At 42 s of 60
the floor turns pink — THE RUSH: points ×2, wearer even slower, shove
recharges faster. The whole design is leader-pressure + endgame spike.

**2. What we lack.** Our crown variant has holder slow/lock variants but
likely: no shove-to-steal as the core verb (or a weak one), no crown
physics on knock-off (it teleports or drops at feet), no pickup lockout,
no arena obstacles to weave around, no rush phase with changed rules.

**3. Upgrades (ranked).**
- G1. Port the reference numbers wholesale: +1/s (×2 in rush), wearer
  −15% speed (−25% in rush), wearer cannot shove, shove cooldown 1.3 s
  (0.9 s in rush), crown flies 1/5 arena on knock-off, 0.8 s lockout
  for the loser. [S — mostly constants]
- G2. Arena furniture: 4 pillars + 4 bushes in a fixed symmetric layout.
  Pillars block movement; bushes hide the wearer's crown icon (not the
  body) — mind games. [S]
- G3. Rush at 70% elapsed: floor tint changes, banner "GẤP ĐÔI ĐIỂM!",
  rules above apply. [S]
- G4. Anti-turtle: wearing the crown in a corner region >4 s makes the
  crown "nóng" — it pops off by itself. Corners stop being a solution. [S]
- V1. Crown rendered ON the head, tilted when running; a shrinking
  gold ring under the wearer shows the whole room who to chase; score
  chip ticks up audibly/visually each second. [S]
- V2. Knock-off: crown arcs with a spin and a landing ring marker so
  everyone reads where it went. [S]

**4. Character actions.** Shared set + `wear-crown` (crown sits on head,
slight proud bounce while idle), `shove` (shared), `crown-lost` (hands
to head, 0.3 s), `hide` (in bush: body alpha 0.55, eyes only — flat
opacity, cheap).

**5. How-to screen.**
- Goal: "Đội vương miện càng lâu càng nhiều điểm. Đội lâu nhất thắng."
- ⌨️: "D-Pad/WASD: chạy · Phím B/F: xô văng vương miện khỏi đầu đối thủ."
- 📱: "D-Pad: chạy · B: xô (người đang đội miện không xô được)."
- ★ "Đang đội miện chạy chậm hơn — luồn qua cột đá và bụi cây để thoát."
- ★ "Cuối trận điểm ×2 và miện càng nặng — đừng giữ khư khư ở góc."

**6. "Giống tối đa" =** numerically the reference: same tick rate, same
rush timing, same lockout; a Bloop player's instincts transfer 1:1.

---

## 6. xe-tank → Tank Trouble

**1. Why the reference is fun.** One mechanic, perfectly tuned: bullets
RICOCHET and persist — your own shot can come back and kill you, so
every trigger pull is a calculation. The maze is regenerated every
round, so nobody memorizes a map; skill = reading angles. Max 5 of your
bullets alive at once (fire discipline). Weapon crates spawn in the
maze and flip rounds: laser (instant beam + aim line showing the bounce
path), double barrel, shotgun spread, homing missile, mines, gatling,
shield. Structure: quick last-tank-standing rounds, first to N round
wins; dying to your own bullet is the signature comedy.

**2. What we lack.** Likely: bullets die on first wall contact or live
too briefly; no bullet cap; fixed layouts only (variants exist but are
hand-made, not generated); no weapon crates; no self-kill comedy because
bullets don't persist; rounds end by points/time rather than clean
last-standing rounds.

**3. Upgrades (ranked).**
- G1. Ricochet bullets with lifetime: bounce off walls at true angles,
  live ~4 s or 6 bounces, max 5 alive per tank, OWN bullets are lethal
  to the owner after the first bounce. This is the game. [M]
- G2. Round structure: last-tank-standing rounds (~30–60 s), new maze
  each round, first to 3 round-wins takes the match; round banner +
  running round score. [S]
- G3. Procedural maze generator: grid maze with guaranteed connectivity
  and 4 symmetric spawn pockets; seed = room layout counter so rematch
  = new maze. Replaces hand variants for this game. [M]
- G4. Weapon crates (pick 4 to start): laser (beam + bounce aim-line),
  shotgun (5-pellet spread), double barrel (2-round burst), shield
  (4 s). One weapon held at a time, limited ammo, then back to cannon. [M]
- G5. Mines as a 5th crate later: drop behind, proximity trigger,
  beeps faster as tanks approach. [M]
- G6. Draw rule: if the last two tanks die within 0.5 s (incl. by their
  own ricochets), round is a draw — no point. Reference-authentic. [S]
- V1. Tanks drawn with a rotating turret separate from the hull; tread
  marks fade behind moving tanks (flat, capped count). [S]
- V2. Ricochet spark tick on every bounce + a faint predicted first-
  bounce line for YOUR tank only while aiming still (helps new players
  learn angles — reference laser aim-line idea, toned down). [M]

**4. Character actions.** Tanks: `drive` (treads scroll, hull rocks),
`turret-turn` (independent), `fire` (muzzle flash + recoil 2px),
`shielded` (ring), `explode` (hull pops into 4 flat shards + smoke
circle), `win` (turret spins). No legs — the shared blob set does not
apply; this is a vehicle rig, specified separately.

**5. How-to screen.**
- Goal: "Bắn hạ mọi xe tăng khác. Sống sót cuối mỗi vòng, thắng 3 vòng trước."
- ⌨️: "D-Pad/WASD: lái · Phím A/F: bắn · Nhặt thùng để đổi vũ khí."
- 📱: "D-Pad: lái xe · A: bắn · B: lướt né."
- ★ "Đạn NẢY vào tường và sống rất lâu — đạn của bạn cũng giết chính bạn."
- ★ "Mỗi xe chỉ có tối đa 5 viên đạn đang bay. Đừng xả bừa."

**6. "Giống tối đa" =** bank shots around corners are the dominant kill
method, self-ricochet deaths happen every match, and every round opens
on a maze nobody has seen.

---

## 7. dat-bom → Bomberman

**1. Why the reference is fun.** Grid pressure: bombs are area-denial
timers — placing one starts a 2 s negotiation about space. Cross-shaped
blasts are blocked by walls, chain-react into other bombs, and destroy
soft blocks, which drop the power-up economy that IS the progression:
Flame+ (longer blast), Bomb+ (more concurrent bombs), Speed+, Kick
(push a bomb sliding), Pierce, Remote. Early game is farming blocks;
late game is monsters with 8-length flames duelling in an opened arena.
Deaths come from being cornered by geometry you misread. Some versions
add skull (curse) pickups and sudden-death arena shrink.

**2. What we lack.** Likely: fixed bomb count/range all match, soft
blocks drop nothing (or nothing meaningful), no kick, no chain-reaction
drama because bombs are sparse, no escalation, blast reads poorly.

**3. Upgrades (ranked).**
- G1. Power-up drops from soft blocks (~35% drop rate): Flame+, Bomb+,
  Speed+, Kick. Visible icons, first-come race to grab. This is the
  core progression loop. [M]
- G2. Chain reactions guaranteed and readable: a bomb caught in a blast
  detonates after 120 ms (not instantly) so chains ripple visibly. [S]
- G3. Kick (from drop): walking into your own/any bomb kicks it sliding
  until it hits a wall/player; sliding bomb still explodes on timer. [M]
- G4. Sudden death at 20 s left: outer ring of the grid becomes lethal
  in a spiral (hard blocks rain / walls close), shrinking the duel. [M]
- G5. Skull drop (rare, ~8%): picking it up curses YOU (reverse controls
  6 s / speed swap) — Bomberman's signature troll item; touching
  another player passes it. [S]
- G6. Kill-feed scoring option for big lobbies: if time expires, most
  kills wins, then fewest deaths — keeps aggression rewarded. [S]
- V1. Bombs pulse faster as the fuse burns (scale throb + tick marks);
  blast = flat cross with a white core frame then colour frame. [S]
- V2. Soft blocks crack (one overlay line) when adjacent to a blast
  before breaking next time — communicates the grid state. Optional. [S]

**4. Character actions.** Shared set + `place` (crouch-drop pose 0.15 s),
`kick` (leg swing), `panic` (when standing in a marked blast line:
arms up — pure readability), `burned` death (char flash, shared with
ne-dan), `cursed` (spiral eyes while skull active).

**5. How-to screen.**
- Goal: "Đặt bom phá thùng, hạ đối thủ. Sống sót cuối cùng (hoặc hạ nhiều nhất) là thắng."
- ⌨️: "D-Pad/WASD: đi · Phím A/F: đặt bom · Phím B: lướt."
- 📱: "D-Pad: đi · A: đặt bom · B: lướt né."
- ★ "Phá thùng gỗ rơi vật phẩm: lửa dài hơn, thêm bom, chạy nhanh, đá bom."
- ★ "Bom nổ theo hình chữ thập và kích nổ dây chuyền — đừng đứng ở góc chết."

**6. "Giống tối đa" =** the first 20 s are farming, the last 20 s are
high-stat duels in a shrinking arena, and every death is a geometry
mistake the victim can name.

---

## 8. ma-soi → Werewolf / Mafia (Jackbox presentation)

**1. Why the reference is fun.** The game is talking: hidden roles,
night actions in secret, day debate, and the vote. Tension comes from
information asymmetry and social reads, not mechanics. Jackbox's lesson
is presentation: a narrator voice-over of the night ("Đêm xuống…"),
dramatic per-phase screens, roles revealed theatrically at death, and
enough roles to keep the meta unstable — Seer (investigate), Doctor
(save), Hunter (revenge shot), plus villagers; wolves win by parity,
village wins by elimination. Timers force the debate to a decision.

**2. What we lack.** Our version has roles and phases; likely lacks:
role variety beyond wolf/villager/seer/guard, narrative presentation
(phase text is functional, not dramatic), death reveals, vote tension
(tie handling, accusation order), endgame role-reveal screen, and any
reason the day phase is fun for dead players.

**3. Upgrades (ranked).**
- G1. Add 2 roles: Thợ Săn (when killed, immediately shoots one player)
  and Phù Thủy-lite for 8+ lobbies: one save potion + one poison potion
  per game. Role mix scales by player count (table in code). [M]
- G2. Narrator presentation: every phase transition gets a full-screen
  story card with a typed-out line and a distinct background (night
  village → dawn → debate hall); night results announced as story
  ("Sáng nay, làng tìm thấy…") without naming how they died. [S]
- G3. Vote drama: votes appear one-by-one with a drumbeat interval,
  ties → the tied players get 20 s defence each, then revote; still
  tied → no execution (wolves' favourite outcome). [S]
- G4. Ghost play: dead players see a "hội đồng ma" panel — they can
  send one anonymous hint emoji per day (limited set) so elimination
  isn't spectating death. [M]
- G5. End screen: full role reveal grid, "MVP làng" (seer accuracy /
  wolf survival), and the night-by-night recap list. [S]
- G6. Anti-stall: discussion timer scales (90 s day 1 → 60 s later),
  night action timeout = random/no action, AFK seat auto-skips twice
  then is marked inactive. [S]
- V1. Player grid cards flip (CSS rotateY) on death to a grey tombstone
  with the role icon — the flip is the drama. [S]
- V2. Role portraits: this is the one place Canva art was agreed for —
  flat portraits per role on the phone secret screen; fallback = flat
  code icon until art arrives. [S]

**4. Character actions.** No arena. Card avatars: `alive-idle`, `sleep`
(night: eyes closed overlay), `accuse` (pointing arm when voting),
`dead-flip` (card flip), `win`/`lose` on the reveal grid.

**5. How-to screen.**
- Goal: "Sói trà trộn trong làng. Làng thắng khi loại hết sói; sói thắng khi số sói bằng số dân."
- ⌨️: "Ban đêm: làm theo hướng dẫn riêng trên ghế của bạn · Ban ngày: phím số để bỏ phiếu."
- 📱: "Giữ nút Y / chạm thẻ của bạn để xem vai bí mật. Hành động đêm và bỏ phiếu đều trên điện thoại."
- ★ "Đừng lộ vai của mình — kể cả khi bạn là dân thường."
- ★ "Người chết không được nói nữa, nhưng vẫn xem được đến cuối."

**6. "Giống tối đa" =** the day debate is the loudest part of the room,
deaths feel like story beats, and a first-time player understands their
secret job from their phone in 10 seconds.

---

## 9. ca-ngua → Ludo King

**1. Why the reference is fun.** Dice drama with real decisions: roll a
6 to launch; choose WHICH token to move (the only decision, and it's
rich — race, block, or kill?); landing on an enemy sends them home
(kills grant another turn); two own tokens on one square form a
blockade nobody can pass or capture; star squares are safe; home
column is a safe corridor where exact-roll finishing creates endgame
tension; a 6 also grants another turn, but three 6s in a row forfeit.
Comeback is built in: a token one step from home can still be killed
at the door in non-safe squares, and a laggard's fresh token can kill
the leader's runner.

**2. What we lack.** Likely: auto-move or first-token-only movement,
no blockade rule, safe squares missing or partial, extra-turn rules
inconsistent, no three-6 forfeit, finish not requiring exact roll,
dice feel (no roll animation/anticipation), tokens visually identical
in a stack.

**3. Upgrades (ranked).**
- G1. Full rule set, verified against Ludo King: launch on 6, extra
  turn on 6 / capture / token-home, three consecutive 6s = forfeit,
  capture sends victim home, blockade (2+ own on a square) blocks
  passing AND capture, star squares safe (8 marked squares incl.
  starts), exact roll to enter the centre. Write a rule-probe suite —
  this game is rules, the suite IS the product. [M]
- G2. Real choice UI: after rolling, legal tokens glow; tap/press to
  choose; if only one legal move exists it auto-plays after 0.6 s so
  the game never stalls. Timeout 15 s → auto-pick (prefer capture >
  launch > advance leader). [M]
- G3. Dice theatre: dice tumbles 0.5 s with faces cycling, lands with a
  bounce; a rolled 6 gets a gold flash. On the phone of the roller too. [S]
- G4. Capture moment: victim token does a slow sad walk back home along
  the track (fast-forwarded), killer gets a "ĐÃ ĐÁ!" banner. The walk
  is the punishment everyone watches. [S]
- G5. Endgame: last token per player triggers "về đích" fanfare state;
  standings continue for 2nd/3rd instead of ending at first finisher
  in 3–4 player games (party scoring needs full placement). [S]
- V1. Board at Ludo King fidelity: coloured home yards with 4 token
  cradles, star marks on safe squares, home columns in player colours,
  centre triangle finish. Flat, static, one render. [S]
- V2. Stacked tokens offset in a 2×2 mini-grid inside the square so
  counts are readable; current player's tokens pulse. [S]

**4. Character actions.** Tokens: `hop` (arc move square-to-square —
the signature Ludo motion), `captured` (spin + shrink), `walk-home`
(sad trudge, head down), `launch` (pop out of yard with a ring),
`finish` (token dives into the centre with sparkle), `idle-glow`
(current player's tokens breathe).

**5. How-to screen.**
- Goal: "Đưa cả 4 ngựa về chuồng đích trước mọi người."
- ⌨️: "Phím A/F: tung xúc xắc · D-Pad: chọn ngựa · A: đi ngựa đã chọn."
- 📱: "Chạm nút tung xúc xắc, chạm vào ngựa sáng để di chuyển."
- ★ "Phải ra 6 mới xuất chuồng được. Đá trúng ngựa địch = nó về chuồng + bạn đi thêm lượt."
- ★ "Ô có sao là ô an toàn. Hai ngựa cùng ô = chốt chặn, không ai qua được."

**6. "Giống tối đa" =** every roll presents a genuine choice, captures
feel brutal and public, and the exact-roll finish produces groans —
if a rules lawyer who plays Ludo King finds no divergence, it passes.

---

## 10. tien-len → Tiến Lên (real rules, real presentation)

**1. Why the reference is fun.** It's Vietnam's national card game; the
fun is hand-reading and the chặt (chop) drama: a lone 2 (heo) rules the
table until a bomb lands — tứ quý or đôi thông chops it, and thối heo
(holding a 2 or bomb when someone finishes) costs real penalty points.
First game must start with 3♠. Combos: singles, pairs, triples,
straights (3+, no 2s), đôi thông (3+ consecutive pairs), tứ quý.
Instant-win hands (sảnh rồng, 6 đôi, tứ quý heo…) are jackpots. Going
out first while others hold many cards multiplies their loss.

**2. What we lack.** Likely gaps vs real rules: chop rules partial
(đôi thông lengths vs tứ quý hierarchy), thối heo/thối bomb penalties
missing, instant-win detection missing, card-count-based scoring
flattened to placement only, no "must beat or pass" clarity UI, no
last-played-combo display, bots that don't count cards.

**3. Upgrades (ranked).**
- G1. Rules completion + probe suite: full chop table (3 đôi thông
  chặt heo + tứ quý nhỏ; 4 đôi thông chặt tứ quý/heo/3 đôi thông),
  thối heo (2 đỏ ×2, 2 đen ×1 rates), thối tứ quý/đôi thông, instant
  wins (sảnh rồng, đồng hoa, 6 đôi, 5 đôi thông, tứ quý 2), 3♠-first
  rule on game 1, must-include-3♠ opening play. Probe every rule. [M]
- G2. Scoring with teeth: placement points PLUS penalties — cards left
  in hand cost per card past 10; thối penalties transfer to the winner.
  Standings swing = drama. [S]
- G3. Table readability: centre shows the combo to beat with its type
  label ("Đôi thông ×3 — chặt!"), each seat shows card count + a
  face-down fan; your playable cards lift, unplayable dim (but never
  auto-play for the player). [S]
- G4. Chop theatre: a chop lands with a screen-shake-lite (2px, 100 ms)
  + "CHẶT!" stamp over the table; heo played gets a crown icon until
  answered. [S]
- G5. Bot brains by level: Khó bots count played cards (track heos and
  bombs seen), hold bombs for heos, and dump low cards early. [M]
- G6. Turn timer 20 s with auto-pass ONLY if no legal play; if a play
  exists, auto-play the lowest legal combo (never a bomb, never a heo
  unless it's the only play). [S]
- V1. Real card faces (ranks + suits, 2 = red regardless of suit per VN
  convention display), table = green felt ellipse, played combos fan
  neatly instead of stacking. [S]

**4. Character actions.** No characters. Card animations: `deal`
(staggered fly-in), `play` (slide to centre), `chop` (slam + stamp),
`pass` (grey "BỎ" chip), `win-hand` (cards fan + glow on instant win).

**5. How-to screen.**
- Goal: "Đánh hết bài trên tay trước. Nhất ăn tất, bét mất nhiều nhất."
- ⌨️: "D-Pad: chọn lá · A: chọn/bỏ chọn · B: đánh · X: bỏ lượt."
- 📱: "Chạm lá để chọn, nút ĐÁNH để ra bài, BỎ LƯỢT để nhường."
- ★ "Ván đầu phải ra 3♠. Heo (2) bị chặt bởi tứ quý và đôi thông — đừng ra heo sớm."
- ★ "Cầm heo/bom đến cuối mà chưa ra được là THỐI — bị phạt điểm nặng."

**6. "Giống tối đa" =** a real Tiến Lên player can execute every play
they can in a real game, gets punished by every real penalty, and the
chop moments are the loudest seconds of the match.

---

## 11. co-vua → chess.com

**1. Why the reference is fun.** Chess is chess — the fun is the game
itself plus chess.com's clarity layer: coordinates on the board edges,
captured-pieces tray with material diff (+2), last-move and check
highlights, a live move list, the clock as a weapon (flagging is a real
win path), promotion picker, and an unambiguous end banner naming the
result ("Checkmate — White wins", "Draw by stalemate"). Post-game:
rematch in one click, accuracy graph (skip for us).

**2. What we lack.** Engine rules are already full (castling, en
passant, promotion, mate/stalemate/material/50-move/threefold — Round
33-39 work). Likely lacks presentation parity: captured tray + material,
move list, check/last-move highlights, clock pressure (our 120 s/turn
auto-move is a party adaptation — keep), end-reason banner, rematch
flow polish.

**3. Upgrades (ranked).**
- G1. Captured tray + material diff beside each player bar, updated per
  capture. [S]
- G2. Highlights: last-move from/to squares, king square red pulse in
  check, legal-move dots on the selected piece (phone board). [S]
- G3. Move list panel (algebraic, auto-scroll, current move bold) —
  on the big screen side column; tapping a move does nothing (no
  takeback in rated party play). [S]
- G4. End banner with the exact reason (chiếu hết / hết nước đi /
  hòa thiếu quân / hòa 50 nước / hòa lặp 3 lần / hết giờ) + one-tap
  rematch with colours swapped. [S]
- G5. Bot personality by level: Dễ hangs pieces occasionally and never
  sees mate-in-2; Vừa depth 2; Khó depth 3 + prefers captures/checks
  in ties. (Depth exists; add the blunder model to Dễ.) [S]
- G6. Optional party clock: 5 min per side for the whole game INSTEAD
  of per-turn idle-move, selectable by host — flagging becomes real. [M]
- V1. chess.com palette already matched (#EEEED2/#769656); add
  coordinate labels a–h / 1–8 on the board edges. [S]

**4. Character actions.** Pieces: `slide` (smooth transform to target
square — never teleport), `capture` (captured piece shrinks into the
tray), `castle` (king and rook slide simultaneously), `promote`
(piece pops with a ring then swaps), `check` (king square pulse),
`mate` (losing king tips over — rotate 90°, the universal symbol).

**5. How-to screen.**
- Goal: "Chiếu hết vua đối thủ. Hết nước hợp lệ mà không bị chiếu = hòa."
- ⌨️: "Chơi trên điện thoại là chính · Bàn phím: D-Pad di chuyển ô chọn · A: chọn/đi."
- 📱: "Chạm quân của bạn, chạm ô sáng để đi. Ăn quân, phong hậu đều tự hiện lựa chọn."
- ★ "Quá 2 phút không đi, máy tự đi một nước bất kỳ — đừng rời máy."
- ★ "Nhập thành, bắt tốt qua đường, phong cấp đều theo luật chuẩn."

**6. "Giống tối đa" =** a chess.com player sits down and finds every
affordance where they expect it; the only deliberate divergence is the
party idle rule, and the how-to screen states it openly.

---

## 12. dua-may-bay → arcade plane gate racers

**1. Why the reference is fun.** Speed with a line to follow: gates in
sequence give a racing line; the skill is carrying momentum through
turns (cut inside, exit wide). Boost pads/rings reward the risky line;
hazards (storm clouds, birds, crosswinds) punish greed; near-miss
bonuses pay for flying close to obstacles; positions swap constantly
because the leader's next gate is everyone's target. Short laps,
photo finishes.

**2. What we lack.** Our version has gates, thrust/momentum, boost
meter, brake, storm clouds — a decent base. Likely lacks: a visible
racing-line aid (next-gate arrow exists? if not, add), rubber-banding,
hazard variety, position drama (live position readout), lap structure,
near-miss reward.

**3. Upgrades (ranked).**
- G1. Rubber-band (party law): planes >8u behind the leader get +6%
  thrust, the leader gets −3% in the final third. Invisible, keeps the
  pack together; disclose in how-to as "luật bắt kịp". [S]
- G2. Boost rings: floating rings between gates — flying through one
  fills the boost meter fully; they sit OFF the direct line so taking
  one is a decision. [S]
- G3. Wind gusts: announced gusts (arrow + strength at screen top) push
  all planes for 4 s; tailwind gates appear downwind. [M]
- G4. Live positions: big 1st/2nd/3rd chips update per gate pass, and
  the minimap strip at the bottom shows all planes as dots on the
  course line. [S]
- G5. Final lap / final 3 gates: "VÒNG CUỐI" banner, gates turn gold,
  storm clouds drift (move slowly) instead of sitting static. [S]
- V1. Speed lines at the screen edges when boosting (flat streaks,
  transform-only); clouds get flat grey shading layers so depth reads. [S]
- V2. Each plane trails a short fading ribbon in player colour —
  positions readable at a glance. [S]

**4. Character actions.** Planes: `bank` (tilt toward turn direction —
mandatory, this is the feel), `boost` (nose stretch + flame cone),
`brake` (nose up, flaps), `buffet` (shake inside storm cloud),
`gate-pass` (quick barrel-roll flourish — rotate 360° over 0.4 s,
transform only), `finish` (loop + confetti trail).

**5. How-to screen.**
- Goal: "Bay qua đủ 10 cổng theo thứ tự, về đích đầu tiên."
- ⌨️: "D-Pad/WASD: lái · A: tăng tốc (có thanh năng lượng) · B: phanh gấp cua."
- 📱: "D-Pad: lái · A: tăng tốc · B: phanh."
- ★ "Cổng tiếp theo có mũi tên chỉ — bay qua vòng sáng để nạp đầy tăng tốc."
- ★ "Mây giông làm máy bay chậm và rung — né nếu đang dẫn đầu."

**6. "Giống tối đa" =** the pack stays together to the last gate,
positions visibly swap every few seconds, and the winner is decided by
line choice, not by who memorized the course.

---

## 13. chung-mot-than → Bloop "Four-Legged Bloop" (exact reference)

**1. Why the reference is fun (measured from bloopparty.com itself).**
One Bloop belongs to everyone: each player owns ONE direction (with 3
players one owns two; with 2, pairs). The team steers it through a
hedge maze collecting 15 stars in 90 s. Chaos systems: LEG SWAPS —
every 20 s, then 14 s, then 8 s in the last third, everyone gets a new
direction (announced). Slamming a hedge too fast knocks a star loose
(it flies off, must be re-collected) and THE RESPONSIBLE LEG FLASHES
RED — blame is public and hilarious. From 30% in: spikes rise in
corners (1.2 s warning ring), oil slicks make corridors slidey, rolling
rocks arrive later. Gold stars in the last third count double. The end
screen names who hit the most hedges and who did the most work.

**2. What we lack.** Our version has the shared body + per-player
direction ownership. Likely lacks: a maze (open field?), star target +
timer as a win condition (vs endless), leg swaps, crash penalties with
blame, hazards, gold stars, end-screen callouts.

**3. Upgrades (ranked).**
- G1. Port the reference structure whole: hedge maze (2–3 layouts),
  15 stars to win, 90 s, star counter big centre-top. [M]
- G2. Leg swaps on the reference cadence (20 s → 14 s → 8 s), with a
  1 s "ĐỔI CHÂN!" flash showing each player their NEW direction on
  their phone + a chip by the body. [S]
- G3. Crash rule: hitting a hedge above speed threshold knocks one
  collected star loose (lands nearby, re-collectable); the leg whose
  direction caused impact flashes red on the body and on that phone. [M]
- G4. Hazards on schedule: corner spikes (1.2 s warning ring) from
  30 s, 2 oil slicks from 45 s, one rolling rock lane from 60 s. [M]
- G5. Gold stars (×2) only in the last 30 s, spawning far from the body. [S]
- G6. End screen callouts: "Chân phá hoại" (most hedge hits) and "Chân
  chăm chỉ" (most distance pushed) — party points ranked by stars
  helped minus crashes, as the reference does. [S]
- V1. The body grows 4 visible legs/feet in player colours that step
  when their direction is held — you can SEE who is pushing. [S]
- V2. Maze hedges = dark green blocks with lighter top face; oil =
  glossy ellipse; spike warning ring in red. All flat. [S]

**4. Character actions.** The shared body: `push-N/E/S/W` (the matching
coloured leg steps + body leans that way), `idle-squabble` (legs tap
impatiently when inputs conflict), `crash` (body squashes into hedge,
star pops out), `swap-flash` (all legs flash on leg swap), `win`
(legs dance in sequence), `slip` (legs splay on oil).

**5. How-to screen.**
- Goal: "Cùng lái MỘT nhân vật nhặt đủ 15 sao trong 90 giây. Cả đội cùng thắng."
- ⌨️: "Mỗi người chỉ giữ được MỘT hướng của mình — xem mũi tên màu của bạn."
- 📱: "Chỉ nút hướng được giao cho bạn mới có tác dụng. Hướng sẽ bị đổi giữa trận!"
- ★ "Đâm mạnh vào hàng rào làm rơi 1 sao — và chân gây đâm sẽ bị bêu đỏ."
- ★ "Cứ ~20 giây lại ĐỔI CHÂN: nhìn điện thoại để biết hướng mới của bạn."

**6. "Giống tối đa" =** numerically and structurally the reference:
same star target, same swap cadence, same blame mechanic; the room
argues about whose leg crashed — that argument IS the game.

---

## 14. day-hop → Sokoban co-op

**1. Why the reference is fun.** Sokoban's tension is irreversibility:
a crate pushed into a corner is dead, and everyone saw who did it.
Co-op multiplies this: pushing requires coordination (our ≥2-pushers
rule is a good invention — keep), routes must be planned aloud, and
the "one more crate" greed before the timer ends is the classic risk.
Good Sokoban levels are puzzles with a story: easy first crate, a
gate that needs sequencing, a final crate that punishes the obvious
route.

**2. What we lack.** Layouts exist (3, cycling per delivery) and the bot
brain was fixed in Round 40. Likely lacks: deadlock feedback (a crate
ruined = silent failure until timer), move/step economy or par scoring,
a "reset crate" pressure valve, level variety beyond 3, planning aids
(ghost of crate path), celebration per delivery sized to effort.

**3. Upgrades (ranked).**
- G1. Deadlock detection + mercy reset: if a crate sits in a dead
  corner (not on a goal) for 5 s, it glows red and the team can hold
  X together (all players, 1 s) to respawn THAT crate at its start —
  costs 10 s off the clock. Failure becomes a decision, not a death
  sentence. [M]
- G2. More layouts: 6 total, ordered easy → devious, incl. one 2-crate
  layout where both crates are on the field at once and can block each
  other (true Sokoban). [M]
- G3. Par scoring: each layout has a par time; beating par = bonus
  points and a "NHANH HƠN PAR!" stamp; team score = deliveries +
  bonuses. Gives skilled teams a target beyond finishing. [S]
- G4. Push preview: while 2+ players touch a crate, a faint arrow
  shows the crate's push direction (summed intent) — planning becomes
  visible, arguments get shorter. [S]
- G5. A-shove tuning stays (Round 39/40 calibration is locked — do not
  touch push physics; add nothing that changes 3.20/4.80 probe numbers).
- V1. Goals glow-breathe; a delivered crate docks with a clunk + the
  goal fills solid gold permanently for that level. [S]
- V2. Floor markings: subtle grid + worn path tiles on the intended
  route of layout 1 only (tutorial by environment). [S]

**4. Character actions.** Shared set + `push` (lean 30° into the crate,
legs churning — plays only while actually moving the crate), `strain`
(A-shove: deeper lean + sweat drop), `blocked` (shrug when pushing a
crate that can't move — teaches the rule without text), `celebrate`
(per-delivery hop, scaled: bigger for par-beating deliveries).

**5. How-to screen.**
- Goal: "Cùng đẩy thùng vào ô đích. Giao càng nhiều thùng càng nhiều điểm."
- ⌨️: "D-Pad/WASD: đi · Giữ A/F khi đẩy = đẩy mạnh hơn."
- 📱: "D-Pad: đi · Giữ A: đẩy mạnh."
- ★ "Phải có ÍT NHẤT 2 người cùng chạm thùng thùng mới nhúc nhích."
- ★ "Thùng kẹt góc chết sẽ phát sáng đỏ — cả đội giữ X để đặt lại, mất 10 giây."

**6. "Giống tối đa" =** teams talk plans before touching the crate,
deadlocks are visible events with a priced escape, and a fast clean
delivery feels earned (par), not just done.

---

## Shared system C — Discussion chat strip (compact, phase-scoped)

User addition 2026-11-28 21:44: games that need discussion get a small
chat panel. This is a STRIP, not a messaging app: no threads, no DMs,
no history beyond the current phase, no images/emoji picker.

**Where it appears.** Big screen: a slim column on the right edge of
the stage (max 22% width) OR a bottom strip (max 25% height) — chosen
per game so it never covers the play field; it exists ONLY during the
discussion phase and slides away when the phase ends. Phone: an input
row pinned above the player's panel (text field + GỬI button) plus the
last 3 messages echoed under it, so a player can follow while typing.

**Message flow.** Phone/keyboard input → playerAction `chat` →
server validates (sender is a live seat in this room, phase allows
chat, caps below) → appended to room chat log → broadcast in the next
state view to ALL screens (big screen, all phones). Every message is
rendered as: coloured name chip (seat colour + name) + text. No
anonymous messages in versus games (Ma Sói ghost hints in §8 G4 are a
separate, deliberately anonymous mechanic — do not merge them).
Keyboard seats type via a host-panel input (Enter to focus/send) —
the host screen is shared, so keyboard-seat chat is attributed to the
seat whose scheme pressed Enter with the input focused from their
panel; if that attribution is ambiguous, keyboard seats use their
phones. Keep v1 simple: chat input lives on phones + the host's own
seat panel.

**Caps (hard, server-side).**
- Length: 120 characters per message, truncated display at 2 lines.
- History: last 30 messages kept, older dropped; log wiped at every
  phase change and at match end (nothing persists between matches).
- Rate: 1 message per 1.5 s per seat; burst of 3 then hard stop;
  violations silently dropped (no error spam).
- Content: plain text only; strip HTML/tags server-side; a small
  profanity mask is OPTIONAL and off by default (friends' room).
- Dead players in Ma Sói: cannot send during day discussion (they are
  dead — the how-to screen already says so); they see the strip
  read-only.

**Per-game application.**
- ma-soi (PRIMARY): strip visible during the day discussion phase
  only; hidden at night (night is secret actions — chat at night
  would leak who is awake/active) and hidden during the vote reveal.
  Discussion timer and chat share the phase. This strip is where the
  debate in §8 happens for remote players; in-room players will talk
  aloud AND type — both are fine, the strip is the record.
- tien-len (OPTIONAL banter): no discussion phase exists; a
  collapsed-by-default strip may sit under the table for table talk,
  sendable on your own turn or while waiting. If it costs any layout
  clarity on the phone board, drop it — Tiến Lên is playable without.
- day-hop (PLANNING BEAT, optional): a 10 s planning beat before each
  new layout where the crate is frozen and the strip is open; closes
  the moment anyone pushes. Only if G1–G4 land and time remains.
- All other 18 games: NO chat. Real-time arena games must never ask
  players to type; quiz/vote inputs are buttons, not text.

---

## 15. cheo-thuyen → rowing / timing-stroke racers

**1. Why the reference is fun.** Rowing games are rhythm games in
disguise: power comes from stroke TIMING, not mash speed. A stroke has
a cycle (catch → pull → release); pulling again too early wastes the
stroke, a perfectly-timed pull at the moment the oar "catches" gives a
surge. In crew boats, synchrony multiplies: two rowers pulling together
move the boat more than the sum of two solo pulls — so the team skill
is calling/keeping a rhythm under pressure, and the last 100 m is a
sprint where rhythm usually collapses. Buoys mark lanes; drifting out
of lane costs distance.

**2. What we lack.** Our engine reads discrete stroke taps (g.hits /
splash) — likely each tap = fixed impulse, so mashing wins and there is
no timing skill, no synchrony bonus, no reason to watch anything.
Single flat speed, no course structure, no sprint phase.

**3. Upgrades (ranked).**
- G1. Stroke cycle: after a tap, the oar needs a recovery window
  (~0.55 s); a tap inside the window gives only 30% impulse ("vội"),
  a tap in the perfect zone at the end of recovery (a shrinking ring
  on the phone + a ripple ring at the boat) gives 130% ("ĐÚNG NHỊP!").
  Mashing becomes the worst strategy — the game inverts. [M]
- G2. Crew synchrony: in 2-rower boats, taps within 120 ms of each
  other = "ĐỒNG BỘ" ×1.5 combined impulse and a gold splash; the boat
  shows a metronome flash both rowers can lock to. [S]
- G3. Course: 3 buoy gates per lane that must be passed inside; cutting
  a buoy = +2 s penalty marker. Gives the straight line a shape. [S]
- G4. Final stretch (last 20% of distance): "NƯỚC RÚT" — recovery
  window shrinks 25%, perfect zone widens slightly; sprinting is a
  different skill from cruising. Announced by banner + water colour. [S]
- G5. Comeback current: boats >6u behind get a visible following
  current (+8% impulse) — disclosed in how-to ("dòng nước bắt kịp"). [S]
- V1. Water shows stroke ripples at each oar (expanding flat ellipses,
  capped, transform/opacity only); perfect strokes ripple gold. [S]
- V2. Progress bar per boat at the top with buoy ticks — race position
  readable without looking at the water. [S]

**4. Character actions.** Rowers: `stroke` (lean back + arms pull,
0.25 s), `recover` (lean forward, oar feathers), `perfect` (stroke +
gold flash + bigger splash), `sync-pair` (both rowers' stroke poses
mirror on a synchrony hit), `celebrate` (oars raised at the finish).

**5. How-to screen.**
- Goal: "Chèo thuyền về đích trước. Chèo đúng nhịp nhanh hơn chèo nhiều."
- ⌨️: "Phím A/F: chèo một nhịp · Xem vòng tròn co lại — bấm khi vòng khép kín là đúng nhịp."
- 📱: "Nút A: chèo · Bấm đúng lúc vòng nhịp khép = cú chèo vàng, thuyền vọt mạnh."
- ★ "Bấm liên tục bừa bãi làm thuyền chậm — nhịp đều mới nhanh."
- ★ "Thuyền 2 người: chèo CÙNG lúc được cộng hưởng ×1.5."

**6. "Giống tối đa" =** the winner is the boat with the steadiest
rhythm, spectators can SEE synchrony happen, and frantic mashing
visibly loses to calm timing.

---

## 16. thu-thanh → Bloons TD (co-op defence, players as mobile towers)

**1. Why the reference is fun.** Bloons is an economy under pressure:
every pop earns cash, cash becomes towers/upgrades, and waves escalate
in COMPOSITION, not just count — layered enemies (pop one, a weaker
one pops out inside), fast ones, tanks, splitters, immunities (lead
needs explosives, camo needs detection), and periodic MOAB-class
bosses with huge HP that split into a flood when they break. Between
waves you breathe, spend, and re-plan; a leak costs lives equal to
what escaped. The fun is the build diverging to meet a announced
threat ("round 40: first MOAB").

**2. What we lack.** Our version: players run and gun slimes (auto-aim,
A fires) defending a crystal — real-time action defence, no waves with
compositions, no enemy taxonomy, no economy/build phase, no boss, leak
cost flat, difficulty = spawn rate only.

**3. Upgrades (ranked).**
- G1. Wave structure: numbered waves with a composition table (like
  Bloons rounds): W1–2 basic slimes; W3 fast small; W4 armoured (2 HP
  shell); W5 splitters (big → 3 small); W6 mixed rush; W7 ghost slimes
  (only hit while they flicker visible — our camo analogue); W8 BOSS
  "Slime Khổng Lồ" (huge HP bar, splits into 6 medium at death).
  8 waves ≈ 6–7 min is too long — compress: 6 waves, ~5 min match. [M]
- G2. Between-wave build phase (12 s): the team earns xu from kills;
  ANY player can spend the SHARED pool at build pads (4 fixed pads
  near the crystal): turret types — Pháo (splash, slow rate), Tên
  (fast single), Băng (slows slimes in radius). One upgrade level per
  turret (+damage or +rate, choose by standing on the pad and pressing
  A/B). This is the Bloons build decision, compressed. [L — biggest
  item in this section, highest payoff]
- G3. Leak cost by enemy: basic 1 HP, fast 1, armoured 2, splitter 2,
  boss-leak = instant loss (it reaches the crystal = shatters it). [S]
- G4. Player gun upgrades bought individually in the same build phase
  (damage+ / rate+ / pierce) — personal vs team spending tension. [S]
- G5. Wave banner theatre: "ĐỢT 4 — SLIME GIÁP!" with the incoming
  type icons, 3 s before the wave starts; boss wave gets a red frame. [S]
- V1. Slime types visually distinct by silhouette, not just colour:
  spikes on armoured, small+fast = narrow, ghost = dashed outline. [S]
- V2. Crystal cracks progressively (3 crack overlays at 66/33% HP);
  turret pads show ghost silhouettes of what will be built. [S]

**4. Character actions.** Defenders: shared set + `shoot` (recoil +
muzzle tick), `build` (crouch + hammer tap on pads), `upgrade-cheer`
(on purchase), `panic` (when a slime passes the last defence line —
readability), boss: `wobble-walk`, `split-pop` (boss bursts into
mediums), ghost slime: `flicker` (opacity cycle — the tell).

**5. How-to screen.**
- Goal: "Giữ pha lê qua 6 đợt slime. Slime chạm pha lê làm nứt nó."
- ⌨️: "D-Pad/WASD: chạy · A/F: bắn (súng tự ngắm) · B: lướt."
- 📱: "D-Pad: chạy · A: bắn · B: lướt né."
- ★ "Giữa các đợt có 12 giây xây tháp: đứng lên ô xây, bấm A để dựng/nâng cấp."
- ★ "Slime ma chỉ bắn được khi nó hiện hình. Slime giáp phải phá vỏ trước."

**6. "Giống tối đa" =** the team argues about spending between waves,
wave compositions force different answers, and the boss wave is a
scheduled crisis everyone prepares for — Bloons' loop at party scale.

---

## 17. nguoi-que → Stick Fight: The Game

**1. Why the reference is fun.** Chaos from systems colliding: weapons
RAIN from the sky constantly (pistols, uzi, AK, sniper, grenade
launcher, the infamous snake gun), every gun has recoil that physically
moves the shooter (skilled players fly with recoil), thrown empty
weapons still hurt, headshots deal double, and the ENVIRONMENT kills
as much as players do — spikes, lava, spike balls, exploding barrels,
collapsing platforms. Rounds are 20-second bursts; first to win X
rounds wears the crown. Nobody is ever out of the fight for long.

**2. What we lack.** Our version already has sword + gun pickups on
floating platforms (Round 27+). Likely lacks: weapon variety beyond 2,
weapon rain cadence (pickups are sparse/static), recoil as movement,
throwing, environmental hazards, collapsing platforms, round structure
(single long match?), damage feedback (headshot/zone differences).

**3. Upgrades (ranked).**
- G1. Weapon rain: a new weapon drops at a random platform every ~7 s
  (announced by a falling shadow + whistle tick), max 2 on field
  (existing cap). Roster to 5: Kiếm (melee), Súng lục (balanced),
  Súng phun (3-pellet spread, short range), Súng nặng (slow, huge
  knockback), Lựu (arcing explosive, 3 shots). Each with distinct
  silhouette + colour so the drop is readable mid-fight. [M]
- G2. Throw your weapon: X with an empty (or any) gun throws it —
  a hit deals real damage + knockback; the disarmed player is back to
  fists (weak but fast). Stick Fight's signature desperation move. [S]
- G3. Recoil movement: Súng nặng and Súng phun push the shooter back
  noticeably; firing downward while airborne = recoil jump. One
  constant per weapon; no new input. [S]
- G4. Hazards per board variant: spike strip on one platform edge
  (instant kill), one exploding barrel (shot/hit = AoE + big
  knockback), one platform that cracks and collapses 1 s after being
  stood on, respawns after 5 s. Rotate which variant per rematch. [M]
- G5. Round structure: first to win 3 rounds (round = last standing,
  ~30 s cap, then smallest-damage-taken wins), round winner gets a
  crown marker; match ends with a real winner instead of timer soup. [S]
- G6. Damage zones lite: hits to the head (upper third) deal ×1.5 and
  show a "ĐẦU!" tick — cheap version of headshots given flat figures. [S]
- V1. Weapon drops fall with a parachute-less straight drop + landing
  bounce; the falling shadow is the telegraph. [S]
- V2. Fighters hold weapons visibly in hand (icon at hand position,
  aims with facing); empty gun greys out before the throw hint. [S]

**4. Character actions.** Stick rig extras on the shared set:
`punch` (arm jab), `sword-swing` (arc slash), `aim` (arm + gun point
with facing), `shoot` (arm recoil), `throw` (overarm toss), `hit-head`
(head snap back), `spiked` (flat on spikes), `barrel-blast` (star-burst
launch — body straight, limbs splayed, the comedy pose), `crown-idle`
(round winner's crown bounce).

**5. How-to screen.**
- Goal: "Đánh bay/hạ mọi đối thủ. Thắng 3 vòng trước là thắng trận."
- ⌨️: "D-Pad/WASD: chạy · A/F: đánh/bắn · X: chém mạnh / ném vũ khí · B: lướt · Y hoặc ↑: nhảy."
- 📱: "D-Pad: chạy/nhảy · A: đánh/bắn · X: đòn mạnh/ném · B: lướt."
- ★ "Vũ khí rơi từ trời liên tục — nhặt súng mạnh trước khi đối thủ nhặt."
- ★ "Súng hết đạn vẫn ném được. Có thùng nổ và gai trên sân — chúng giết cả bạn."

**6. "Giống tối đa" =** every 10 seconds a new weapon changes the
fight, deaths come from barrels/spikes/recoil mistakes as often as
from hits, and rounds end fast with a crowned winner — controlled
chaos, never a static duel.

---

## 18. den-lua-nuoc → Fireboy & Watergirl

**1. Why the reference is fun.** Complementarity as a lock-and-key
system: Fireboy walks through lava but dies in water, Watergirl the
reverse, green goo kills both. Levels are built so NEITHER can finish
alone: one holds a pressure plate (doors/lifts only work while held)
while the other crosses, then they swap; levers toggle permanently;
boxes get pushed onto plates to free both hands; elevators time-share.
Gems are colour-coded (red only Fireboy, blue only Watergirl, white
either) so routes interleave. Both must stand in their own doors
simultaneously. Rooms come in types — normal, puzzle, and SPEED rooms
with a target time — graded by time + gems.

**2. What we lack.** Our temple already has chars, gems, doors, tier
grading (Đồng/Bạc/Vàng). Likely lacks mechanical variety across rooms:
if every room is "walk and jump to the doors", the co-op is decorative.
Suspects: plates that must be HELD (vs toggles everywhere), pushable
boxes, elevators/moving platforms, goo, colour-gem routing, speed
rooms, death = instant room restart (needed for pace).

**3. Upgrades (ranked).**
- G1. Held pressure plates + doors: plate doors close the moment the
  plate empties; at least 2 rooms built around hold-and-cross-then-swap.
  This mechanic IS Fireboy & Watergirl. [M]
- G2. Pushable boxes: a box can hold a plate, block goo paths, or be
  stood on for height. Push = walk into it (reuse day-hop contact
  feel, single-player strength). [M]
- G3. Element hazards completed: lava pools (safe: fire char), water
  pools (safe: water char), green goo (kills both) — with the death =
  instant fade + room restart in <1.5 s, no penalty screen. [S]
- G4. Elevators + timed doors: lever toggles a lift permanently;
  one door on a 6 s timer after a button press (dash-for-it rooms). [M]
- G5. Room set expansion with types labelled on the map: 2 puzzle
  rooms (G1/G2 mechanics), 1 speed room (par time tight, grade is
  mostly time), colour-gem routes that force crossing paths. [M]
- G6. Gem accounting per char: end-of-room panel shows red gems by
  Fire, blue by Water — a char who skipped "their" gems sees it. [S]
- V1. Doors glow only when their char is near + both-doors-ready =
  both glow gold (the finish condition is visible, not guessed). [S]
- V2. Element pools shimmer (two flat tones alternating slowly);
  plate visibly depresses; lift has a direction arrow. [S]

**4. Character actions.** Both chars: shared set + `push` (lean into
box), `plate-stand` (weight-down pose), `door-enter` (step in + fade
with door glow), `melt` (death in wrong element: sink + bubble),
`goo-death` (green flash + sink), `gem-grab` (reach pose + gem flies
to the room counter).

**5. How-to screen.**
- Goal: "Đưa cả hai nhân vật về đúng cửa của mình, nhặt đủ ngọc trên đường."
- ⌨️: "Người chơi Lửa: WASD · Người chơi Nước: phím mũi tên (hoặc mỗi người một điện thoại)."
- 📱: "D-Pad: chạy · A/Y: nhảy · Đứng lên nút để giữ cửa mở cho bạn."
- ★ "Lửa đi qua dung nham nhưng chết trong nước. Nước thì ngược lại. Chất xanh giết cả hai."
- ★ "Cửa chỉ mở khi có người (hoặc thùng) đè lên nút — phải thay nhau giữ cửa."

**6. "Giống tối đa" =** rooms are unsolvable solo by construction,
players must talk ("giữ nút đi, tôi qua trước"), and the grade screen
rewards the pair's coordination, not individual speed.

---

## 19. da-bong → side-view head soccer (Soccer Physics / Heads Arena; Bloop Soccer endgame rules)

**1. Why the reference is fun.** Big heads make heading the core skill:
the ball is huge, bouncy and chaotic; goals come from jump timing and
positioning under the arc, not dribbling precision. Own goals are
constant comedy. The genre's spice: ball variants (beach ball floats,
heavy ball drops), sudden events, and endgame rules — Bloop Soccer's
version: goals count ×2 in the last 25 s and a tie goes to GOLDEN GOAL
(next goal wins), so no match ever ends in a shrug. Crowd noise and a
big GOAL banner do the theatre.

**2. What we lack.** Our side-view build has gravity, jump headers,
kick (A) with lob/low-drive modifiers, dash (B) — a sound base after
the Round-40 repaint. Likely lacks: tie resolution (draws?), endgame
stakes, ball variety, header-specific reward, goal theatre, any
difference between minute 1 and minute 3.

**3. Upgrades (ranked).**
- G1. Endgame rules, ported: last 25 s goals ×2 (banner announces
  "BÀN THẮNG ×2"); tie at full time → golden goal, first goal wins,
  ball restarts centre each 20 s of overtime. [S]
- G2. Header goals count double fanfare (and in ×2 time, they are the
  jackpot): heading is the genre skill — detect ball-contact from the
  head zone on a goal and stamp "ĐÁNH ĐẦU!" on the banner. Score stays
  1 goal; the stamp is status, not points. [S]
- G3. Ball variants per round (best-of-3 rounds, each ~60 s): round 1
  standard, round 2 beach ball (floatier, slower fall), round 3 heavy
  ball (fast drop, stronger kicks). Round card shows the ball icon. [M]
- G4. Kickoff countdown + scorer celebration lock (1.2 s, scorer's
  team bounces, conceding team droops) — rhythm and theatre. [S]
- G5. Own-goal stamp: "PHẢN LƯỚI!" in the conceding colour — the
  genre's signature moment deserves naming, not hiding. [S]
- V1. Crowd band (Round 40 repaint) gets a wave animation on goals:
  rows offset-bounce once, transform-only, 0.6 s. [S]
- V2. Ball spin (rotation follows horizontal velocity) + a soft shadow
  ellipse on the ground under the ball — landing prediction is a
  readability feature in this genre. [S]

**4. Character actions.** Shared set + `header` (neck stretch + head
tilt at contact), `kick` (leg swing), `save` (full-stretch dive when
dashing toward own goal), `own-goal` (hands on head), `celebrate`
(team bounce), `concede` (droop), `kickoff-idle` (toe taps).

**5. How-to screen.**
- Goal: "Ghi bàn vào lưới đối thủ. Nhiều bàn hơn khi hết giờ là thắng."
- ⌨️: "D-Pad/WASD: chạy · ↑/Y: nhảy đánh đầu · A/F: sút · B: lướt."
- 📱: "D-Pad: chạy · Y: nhảy · A: sút (giữ ↑ = bổng, giữ ↓ = sệt) · B: lướt."
- ★ "25 giây cuối bàn thắng tính ×2. Hòa thì đá bàn vàng — bàn tiếp theo thắng luôn."
- ★ "Đánh đầu là vũ khí chính: canh bóng rơi, nhảy đúng lúc."

**6. "Giống tối đa" =** matches end with ×2-time attacks and golden
goals, own goals get named and laughed at, and every round's ball
changes how the game is played.

---

## 20. ech-op → arcade frog / tongue-catch games

**1. Why the reference is fun.** One verb — flick the tongue — tuned by
range, timing and target value. Flies have types: commons (1 pt), fast
small darts (3 pts, tiny hit window), golden rares (5 pts, cross the
screen once, everyone sees them), and hazards mixed in: bees/wasps —
catch one and you're stunned / lose points, so target SELECTION under
time pressure is the skill. Consecutive catches build a combo
multiplier that a single miss resets — greed vs safety on every flick.
Frogs reposition by hopping between pads; the best spot changes as
swarms drift.

**2. What we lack.** Our version: frogs hop (U/A/Y), aim L/R, gulp
(B/X), flies wander. Likely lacks: fly taxonomy (all flies equal),
combo system, hazards, tongue range as a readable mechanic (can the
player SEE max range?), golden events, endgame escalation, scoring
differentiation beyond count.

**3. Upgrades (ranked).**
- G1. Fly taxonomy: common (1), speedy (3, small + zigzag), tanky big
  (2 gulps? no — 1 gulp, 2 pts, slow), GOLDEN (5 pts, spawns every
  ~20 s with a chime + light trail, crosses once and leaves). One
  spawn table, four silhouettes. [M]
- G2. Bee hazard: bees drift through from mid-match; gulping one =
  −3 pts + 1.5 s stun (tongue retracted, frog dizzy). Bees are drawn
  unmistakably (stripes + angry icon). Missing a fly is free; eating
  wrong is not. [S]
- G3. Combo meter: consecutive catches without a miss ×1 → ×2 (5
  streak) → ×3 (10 streak); the multiplier shows over the frog and the
  streak breaks loudly. Points, not just count. [S]
- G4. Tongue range ring: holding aim shows a faint arc of max tongue
  range for YOUR frog (own-phone + own frog on stage) — converts
  guessing into skill. [S]
- G5. Final 15 s "BÃO RUỒI": spawn rate ×2, speedy fraction up, one
  last golden at 5 s left. Announced. [S]
- V1. Flies get flight trails by type (gold = sparkle dots, speedy =
  motion dashes) — value readable before the frog commits. [S]
- V2. Lily pads in a loose arc with subtle bobbing; frogs' eyes TRACK
  the nearest fly (pupils only — 2px transforms, huge life gain). [S]

**4. Character actions.** Frogs: `idle-blink` (eyes close 0.1 s every
few sec), `eye-track` (pupils follow nearest fly), `aim-lean` (body
tilts toward aim), `tongue-flick` (tongue extends in 60 ms, holds
40 ms, retracts — the fastest animation in the game, must stay crisp),
`gulp` (throat bulge + swallow), `miss` (tongue snaps back empty,
small head shake), `stung` (dizzy swirl + tongue lolling), `win`
(hop loop with crown if 1st).

**5. How-to screen.**
- Goal: "Bắt nhiều ruồi nhất trước khi hết giờ."
- ⌨️: "←/→ hoặc D-Pad: ngắm · A/F hoặc B: thè lưỡi bắt · ↑/Y: nhảy đổi chỗ."
- 📱: "D-Pad ◀▶: ngắm · Nút B/X: thè lưỡi · Y: nhảy."
- ★ "Ruồi vàng = 5 điểm, xuất hiện rất nhanh. ONG thì đừng bắt — mất điểm và choáng."
- ★ "Bắt liên tiếp không trượt được nhân điểm ×2, ×3. Trượt là mất chuỗi."

**6. "Giống tối đa" =** every flick is a target-selection decision,
golden flies stop the room mid-match, and a bee mistake is visible to
everyone — the scoreboard separates aim from luck.

---

## 21. can-goc → Worms / Pocket Tanks

**1. Why the reference is fun.** Two artillery traditions, one core:
unseen-trajectory problem-solving under wind. Pocket Tanks: a WEAPON
HAND — before the match you draft weapons (pick 10 of 20), each usable
ONCE, spanning damage, dirt-creation, dirt-removal and chaos; damage
dealt = score, so even a losing position farms points; terrain is a
weapon (bury the enemy, dig yourself out). Worms: HP per worm,
destructible terrain with tanks/worms FALLING into craters, turn
timer, supply crates between turns, and sudden death (water rises /
HP drains) that ends campers' games. The comedy is explosion kick:
tanks fly.

**2. What we lack.** Our version: turn-based aim (U/D angle, L/R
power, X flip, A fire) with wind and terrain — the skeleton is right.
Likely lacks: weapon variety (one shell type?), HP as a visible race,
terrain destruction with falling, crates, sudden death, any reason not
to repeat the same shot every turn.

**3. Upgrades (ranked).**
- G1. Weapon hand (Pocket Tanks, compressed): each player holds 3
  weapon cards per match, chosen on their phone at match start from 5
  random (tap 3) — Đạn thường (∞), Đạn chùm (splits into 3), Đạn đào
  (small blast, big crater), Đạn đất (creates terrain — bury/defend),
  Đạn khủng (1 use, huge blast + kick). Limited ammo for all but
  standard. Choice + scarcity = the game. [M]
- G2. Terrain truth: shells carve craters, dirt shells add terrain,
  tanks SLIDE/FALL into new craters and take fall damage >3u drop.
  (If terrain is already destructible, verify falling exists — it is
  the half that creates comedy.) [M]
- G3. HP bars over tanks + damage numbers float from every hit
  (Pocket Tanks' damage-as-score feel inside a Worms HP race). [S]
- G4. Sudden death after turn 12: "NƯỚC DÂNG" — the bottom 10% of the
  field floods over 3 turns (touching water = tank destroyed) OR if
  flooding fights the terrain system, HP drain −5/turn for all.
  Pick flooding if terrain supports it; campers must move. [M]
- G5. Supply crate between turns (every 3 turns): parachutes onto the
  field; shooting it (or it being caught in a blast) grants the
  nearest tank +15 HP or a random weapon card. Gives mid-field value. [S]
- G6. Explosion kick kept and celebrated: tanks launched by blasts
  show a spin while airborne; landing in water/off-field = destroyed
  regardless of HP ("BAY RA NGOÀI!"). [S]
- V1. Aim dotted prediction: first 0.4 s of trajectory as fading dots
  (standard shell only, and NOT for Đạn khủng) — teaches the arc
  without solving wind. Worms gives a crosshair; Pocket Tanks gives
  none; dots-for-standard-only is the party compromise. [S]
- V2. Terrain in two tones (surface line + body) so craters and dirt
  additions read instantly; water line animated at sudden death. [S]

**4. Character actions.** Tanks: `aim` (barrel rotates smoothly, tank
braces), `fire` (recoil + muzzle flash), `hit` (shake + smoke puff),
`launched` (spin while airborne — see G6), `fall` (tilt to terrain
angle on landing), `drown` (sink + bubbles at sudden death),
`win` (barrel salute — raises to vertical), card UI: `card-pick`
(flip), `card-spent` (greys + tears).

**5. How-to screen.**
- Goal: "Phá hết xe tăng đối thủ bằng pháo. Còn xe sống là thắng."
- ⌨️: "↑/↓: chỉnh góc · ←/→: chỉnh lực · X: quay mặt · A/F: BẮN."
- 📱: "D-Pad ▲▼: góc · ◀▶: lực · X: quay mặt · A: bắn · Chọn đạn trên điện thoại trước khi bắn."
- ★ "Nhìn cờ gió trên cùng: gió đẩy đạn đi. Đạn chùm và đạn khủng có số lượng giới hạn."
- ★ "Đất bị phá sụp — xe rơi xuống hố bị mất máu. Đào đất cũng là vũ khí."

**6. "Giống tối đa" =** every turn starts with a real choice (which
card, what angle into this wind), the terrain at the end looks nothing
like the start, and sudden death guarantees an ending.

---

## PRIORITY — upgrade these 6 first

Ordered by perceived quality jump per unit of effort, given the user's
verdict was about DEPTH, not polish:

1. **dat-bom (Bomberman power-up economy).** The reference's core loop
   (break blocks → race for drops → escalating duels) is entirely
   missing and is mostly a drop table + 4 item effects on an engine
   that already has bombs, blocks and blasts. Highest depth-per-effort
   in the catalog; Bomberman is also a reference the user named.
2. **xe-tank (Tank Trouble ricochet + rounds + crates).** One mechanic
   (persistent ricochet, own bullets lethal) converts a plain shooter
   into the reference. Bullet physics + a round wrapper; mazes can
   start from existing variants before the generator lands.
3. **do-vui (Kahoot scoring + rhythm).** Pure presentation/math on an
   existing quiz: speed formula, per-question leaderboard, reveal
   bars, podium. Cheapest item on this list, and quiz is the game a
   casual group opens first — it sets the quality expectation for
   everything after it.
4. **giu-vuong-mien (port Bloop's exact crown rules + rush).** The
   reference numbers are known to the decimal (this spec §5); the work
   is constants, one arena layout and the rush phase. Small effort,
   and it makes one game provably "giống tối đa" end-to-end — an early
   proof that the round delivers what it promises.
5. **nguoi-que (Stick Fight weapon rain + hazards + rounds).** The
   engine already has platforms and two weapons; variety (5 weapons,
   throw, recoil, one hazard set, round structure) is additive, not
   structural. Stick-fight chaos is the most "party" feel per item in
   the catalog.
6. **chung-mot-than (port Four-Legged Bloop structure).** Maze + star
   target + leg swaps + blame flash turns a novelty into the
   reference's proven co-op. Medium effort, but it is the only pure
   co-op-versus-the-game mode besides thu-thanh/den-lua-nuoc, and its
   end-screen callouts are exactly the social moments the user says
   are missing ("lý thú").

Why not the others first: ca-ngua/tien-len/co-vua are rules-completion
work — necessary, high-trust, but invisible as a "quality jump" in a
screenshot or a first minute of play; they form wave 2 alongside
ma-soi's presentation pass. thu-thanh's build phase is the single
biggest item in the spec (L) — schedule it once the wave-1 systems
(shove, ricochet, drops) exist to reuse. da-bong/cuop-sao/day-ra share
the shove system built in wave 1 (day-ra G1), so their upgrades get
cheaper after it lands.
