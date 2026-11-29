# Round 46 — per-game control audit (all surfaces, by effect) + render-divergence hunt

User orders (2026-11-29 15:31–15:32): (1) still flickering/vanishing when playing, picture doesn't match inputs/reality — check carefully; (2) check EXTREMELY carefully the content of the play buttons and every way of playing, game by game.

## Flicker/divergence hunt — method and results

- Local play (user's main path), rig-r46-flicker: per-frame DOM tracking (MutationObserver + computed style) across xe-tank/dat-bom/thu-thanh/nguoi-que/cuop-sao/day-ra/da-bong, ~925 frames each: **vanish-reappear 0 in every game**; opacity dips only a handful on ablob/sball (death/kickoff fades, by design).
- Host render of a remote player (rig-r46-remote, poll transport): 479 frames — missing 0, invisible 0, jumps >1.2u 0, reversals 1 (= the commanded direction change; engine truth also 1), longest frozen run 40 frames = the rig's own poll cadence (no WS on the rig).
- Phone own-character (rig-r46-phone): cuop-sao clean (frozen ≤5). dat-bom initially showed missing 125/421 + frozen 156 — **instrument artifact**: the bomber match had ENDED (bots died fast on the dense board) and the sampler kept watching the results screen. Proven by rig-r46-phone4 sig tracking (phase flipped to results at ~6 s). Lesson repeated: check the room phase before declaring a render bug.
- Frame fit at exactly 1920×1080 (rig-r46-frame): field 1735×976 fully inside the viewport — no edge cropping.
- Live server (ws-push-probe, real deployment): push gaps median 61 ms, p90 79 ms, max 105 ms, **0 gaps > 150 ms** over 140 in-arena pushes. Server path healthy.
- REAL BUG FOUND in the render path: `blobsView` (xe-tank/dat-bom/thu-thanh) never carried the `pm` pad bitmask, unlike the day-ra/ne-dan/cuop-sao/crown branches — so remote humans in tank/defend were NEVER predicted on other screens (predPadFor's pm branch was dead for them) and rendered by pure interpolation. Fixed: blobsView now sets pm for humans (same pattern as the other branches). Verified end-to-end: phone holds Y → host view pm = 128.
- PRED_GAMES += dat-bom (its view already carried vx/vy; now pm too). Measured after: phone own-blob in dat-bom — missing 0, invisible 0, jumps 1, longest frozen run **2 frames** over poll transport.
- NOT reproducible here (stated plainly to the user): their home Wi-Fi bursts at play time and their own machine/GPU. Asked for the specific game + situation (local vs remote friends) if it persists.

## Control catalogue (CONTROL_CATALOG_R46.md)

All 21 games × GUIDE kb/phone/mouse, GAME_CTL, web phone pad, APK pad, panel hints — quoted verbatim and compared against what the engine actually reads. Static flags: 1 serious, 5 medium, 4 light. Every fix below was verified BY EFFECT before/after (standing guide-text gate).

## Effect probes (decisive, engine-level)

- probe-r46b (bomber dash): walk step 0.17/tick; with a B edge: **0.50/tick for 4 ticks**, 3/3 reps identical → the engine HAS a dash in Đặt Bom. (An earlier 16-tick displacement probe flip-flopped — wall/bot interference; per-tick step is the clean measure.) The Round 41 APK comment "Đặt Bom has NO dash in the engine" was FALSE.
- probe-r46 (soccer kick): ball vy after kick — plain −0.29, hold ▲ −0.40 (lob), hold ▼ −0.10 (low) → both modifiers real; phone pads had no ▲/▼ to hold.

## Fixes shipped

Page (src/page.mjs):
- PAD_SPEC dat-bom: + B 'LƯỚT'. PAD_SPEC thu-thanh: + Y 'NGẮM'. PAD_SPEC xe-tank: new entry [B LƯỚT, A BẮN, Y NGẮM] (was the default A/B-only branch).
- da-bong phone pad: holdable ▲ 'BỔNG' / ▼ 'SỆT' buttons (.udrow inside the padwrap so the cluster transplant keeps them).
- Hint text: frog phone hints B/X→B and A/Y→A (pad has only A/B); temple phone hint "A hoặc Y"→"A".
- GUIDE: cheo-thuyen phone line now names the real button (Nút CHÈO!); nguoi-que kb line rewritten (no down input; ↑/Y jump, double jump); day-hop kb+phone add B: lướt; da-bong phone line mentions giữ ▲/▼; GAME_CTL dat-bom adds B: lướt.
Engine (src/engine2.mjs): blobsView pm for humans (above).

APK v2.4 (versionCode 15; repo emu2812/nay-party-android commit e84f7c5; Actions run 46244547465 success; 86,517 B; sha256 2e00bbc1b97fa36d6de9ca293ef801a7dd75c6ccec19497523b81f81170e3834; fresh debug key → uninstall old first):
- **dua-may-bay screen added (flyPad)** — gameScreen had NO branch; APK players got a bare "Đang chơi" card and could not play at all. DiscPad + A TĂNG TỐC + B PHANH + gates/boost line refreshed in place (tvFlyLine).
- gunPad: bomber gains B LƯỚT (false comment corrected); thu-thanh gains Y NGẮM; xe-tank gains Y NGẮM; hints updated.
- soccerPad: holdable ▲ BỔNG / ▼ SỆT PadButtons (B_U/B_D) under the cluster; hint updated.

## Verification

- Web pads by effect/bit: bomber B button present + dash through the real pad; tank/defend Y → padState y:true → host-view pm 128; soccer ▲/▼ → padState u/d true (kick effect probe-proven); dat-bom disc-right → pm 8.
- rig-buttons-fx full audit green on rerun (one nguoi-que jump(Y) failure traced to the rig's 'vua' bot interfering mid-measurement; clean-session debug measured Δy 4.37; isolated reruns pass Δy 1.04 ×2).
- Battery: local-test 699, deep-drive 504/0, discrim 7 PASS, laser 21/21, chess 21/21, hostile 105/0; extracted page script node --check OK.
- Deploy: commit 18bcddf, deployment 741bda24; live build 90277c7707; live page sha256 == rig page sha256 (21425970…); new markers present live.
- APK dex contains dua-may-bay / TĂNG TỐC / NGẮM / BỔNG; manifest versionName 2.4 confirmed. Physical touch on a real phone remains the user's final check (cannot be run here).
