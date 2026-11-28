# Round 40 — per-game visual/layout + gameplay audit (2026-11-28)

User order 21:11 + 21:14: per game, one at a time, check (1) interface
matches big sites, (2) convenient to play, (3) layout/distribution
correct, (4) gameplay fun/quality. Method: real mid-match screenshots
of all 21 games (rig-shots-r40), viewed one by one against references
(Bloop Party, Kahoot, chess.com, Ludo King, Jackbox, Bomberman, Poki).

## Fixes shipped (build ddb163b8e1, deployment 5c407dd1, commit 9c07d3b)

Page (render-only unless noted):
1. Đố Vui → Kahoot tiles: QSHAPES ▲◆●■, colours #E21B3C/#1368CE/
   #D89E00/#26890C, white text, correct tile keeps colour + white
   outline. Applied on host stage, myseat panel, player page.
2. Cờ Vua: white pieces washed out because .chpc.w relied on
   text-shadow, which the perf strip kills in play. Now
   -webkit-text-stroke: 1.6px #191919 (not stripped).
3. Chèo Thuyền: .water 300px → min(48vh, 540px); boats 88 → 118px.
4. Đẩy Hộp crate: flat brown slab → plank background (repeating
   gradient survives the perf strip), 5px dark border, 📦 30 → 64px.
5. Ếch Ộp flies: 15px near-black (invisible on dark teal — the main
   objective was the least visible object) → 27px with light halo.
6. Cướp Sao stars 34 → 47px, gold 50 → 66px.
7. Đua Máy Bay planes 40 → 57px.
8. Người Que: floating platforms get an 11px ::after lip (visual
   only, below the physics surface); stick figure 64 → 77px.
9. Cờ Cá Ngựa dice face 48 → 64px on the big screen (CSS only; the
   dice already existed — audit shot was pre-roll).
10. Banner fade: the .baloo instruction line overlaid the field's
    top row for the whole match (worst in Đặt Bom). tick() now
    fades it after 8 s. Keyed by match identity
    (id|phase|round|endsAt), NOT element identity — the stage
    re-renders on score changes, which reset the first version's
    timer forever. DOM-verified: opacity 0 at t+17s in Cướp Sao.
11. Đá Bóng repaint: pitch art was top-down (stripes, centre line,
    centre circle) but the game is SIDE-VIEW head soccer. CSS now
    paints crowd/sky/pitch bands; centre markings deleted.

Engine (real bug):
12. Đẩy Hộp bots pushed the crate AWAY from the goal. Probe:
    crate (-8.6,0) → pinned at (-13.6,0) in ~8 s. Causes: bots
    aimed straight at the stand point, got body-blocked at the
    crate's goal-side face, and their approach intent kept
    pressing (push sums any contact intent); stand point sat
    inside dirIntent's deadzone so final correction rounded to 0;
    no centring while pushing, so the crate couldn't pass the
    wall gate. botBrainBox rewritten: goal-dir frame (along /
    perpOff), flank staging point when head-on, tangential
    walk-around when in contact on the wrong side, push intent
    aimed at the goal centre (centres the bot behind the crate).
    Plus a bot-only gate in simulateBoxTick: a bot contact counts
    only when its intent presses into the crate (dot < 0). Human
    contacts always count — the summed-intent model is the
    calibrated human physics; an all-player gate cost exactly one
    push-tick in the local-test box assertion (crate +2.4 vs the
    calibrated +2.8) and was narrowed to bots only for that reason.
    Proof: probe-box-bots delivers layout 0 and rotates to
    layout 1; probe-box-a still 3.20 plain / 4.80 with A.

## Judged OK, untouched
Căn Góc, Ma Sói, Tiến Lên, Thủ Thành, Đền Lửa & Nước, Xe Tăng
(classic layout sparse by design; variants carry 6–9 blocks),
Chung Một Thân, Đặt Bom layout. Đá Bóng players lining the bottom
is correct for side-view head soccer (kickoff y = 7.1, ground slab).

## Bomber pace probe (no change)
Idle human + 5 vua bots, 3 trials: match lengths 108 s / 10.8 s /
108 s — fast burns happen but are not the norm; no defect proven.

## Battery (final build)
local-test 700 · deep-drive 505/0 · discrim PASS · laser 21/21 ·
chess 21/21 · hostile 105/0 · rig-local-all FLAGGED 0 · extracted
page script node --check OK. Live: /api/version ddb163b8e1, live
page sha256 == rig page sha256 (d8bdaa5a…), live quickstart probe
reached box phase in room 916219.

## Canva agreement (same evening)
User offered Canva Pro. Agreed: Canva art only OUTSIDE arenas
(mascot/logo, game-card art, Ma Sói role portraits); in-arena
characters stay flat code-drawn. No spec list sent yet.
