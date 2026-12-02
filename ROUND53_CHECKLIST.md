# Round 53 — full gameplay audit checklist (per game, by effect)

Source of truth for "how the game should operate": the game's own
GUIDE text (what the product promises players) + engine rules.
Every line must be proven BY EFFECT in real play on the page, or
marked MISSING/BROKEN and fixed before moving to the next game.

## day-ra (~90s)
- [x] A = committed shove lunge; victim flies, further near edge
- [x] Whiffed shove near edge can throw the SHOVER out
- [x] B = dash (burst + cooldown)
- [x] Ring-out = visible fall (~1s), −1 of 3 lives, respawn centre
- [x] Ring shrinks over time; match ends at last survivor or timer
- [x] Placement points land in standings; rematch rotates variant

## ne-dan (~105s)
- [x] Red LOW beam: jumping clears it; standing gets hit (−1 life, invuln window)
- [x] Violet HIGH beam: staying down is safe; jumping gets hit
- [x] ⭐ star drops mid-arena and heals 1 life when touched
- [x] Last 15 s = laser storm (faster/denser)
- [x] B = dash works here too (GUIDE promises it)
- [x] 3 lives; last survivor / timer end → placement


  FIXED in audit: vertical escape used STEP_Y (0.094/tick) — clearing a centred horizontal beam took ~11 ticks = the whole 12-tick warn, so matches wiped at 36-48s and the storm was unreachable (probe53-dodge/2). Dodge now steps y at STEP_X; spawn cadence/targeting softened (gap 34->20 floor, doubles at 480t/0.4, targeted spawns 0.55->0.4). Kho-bot matches now run 55-88s; storm mechanism (tick>1440, spawnIn<=8, dblP 0.75) verified in code + finale zone reached in play.
## cuop-sao (~75s)
- [x] Stars keep spawning (floor 2); walking over a star banks it
- [x] Gold star worth 3, spawns far from the leader
- [x] Shoving a carrier makes them DROP a banked star (pickable)
- [x] Last 20 s = MƯA SAO storm (star floor 4)
- [x] B = dash; final score = banked stars → placement

## giu-vuong-mien (~75s)
- [x] Crown sits mid-arena; touching it takes it
- [x] Holder scores over time; holder is SLOWER and cannot shove
- [x] Shoving the holder makes them drop the crown
- [x] Final phase = RUSH, points ×2
- [x] B = dash; highest crown-time score wins

## xe-tank (~105s)
- [x] Shells ricochet off walls/blocks and live ~4 s
- [x] Your own bounced shell can kill YOU
- [x] Max 5 shells in flight per tank
- [x] B = dash; Y+dir = aim in place; mouse aim + click fire works
- [x] Soft crates break; last tank standing wins

## dat-bom (~105s)
- [x] Cross explosion; bombs chain-detonate each other
- [x] Soft blocks drop items: 🔥 range+ · 💣 bomb+ · 👟 speed+
- [x] Items actually change range / bomb count / speed when taken
- [x] B = dash; 2 lives; late doom rings damage
- [x] Last survivor wins; layouts rotate per match in a room


  Evidence notes: chain ripple proven by local-test's deterministic assertion (2nd bomb ~2 ticks after the 1st); item effects + dash proven by probe53-bom (range 2->3, maxBombs 1->2, speedMul 1->1.12; walk 0.17/tick, dash 0.50/tick); doom rings proven by probe53-doom (ring at tick ~1280 = 44 cells, standing on one costs a life, next ring +96 ticks).
## do-vui (8 rounds)
- [x] Correct + fast = more points (100 base + speed)
- [x] Streak bonus applies from 2-in-a-row
- [x] Question 4 is worth ×2
- [x] Reveal shows correct answer; final standings after Q8


  Evidence notes: probe53-quiz 18/18 (fast>slow correct, wrong=0, streak +25/step exact, Q4 x2 = 550, reveal correct, 8 rounds -> results, standings follow points). Page: question renders, keyboard seats answer via A/B/X/Y keys exactly as GUIDE promises (answered flags true), reveal shows correct + points.
## ma-soi (full night cycle)
- [x] Night: wolf pick, guard (no same target twice), seer note, witch save/poison each land
- [x] Dawn announces deaths correctly; hunter (7+ room) gets a dying shot
- [x] Discuss chat works on all surfaces; vote → execute reveals role
- [x] Win checks: wolves all dead = village wins; wolves == villagers = wolves win


  Evidence notes: probe53-wolf 25/25 — full cycle at engine level (role deal 8p, seer note boolean, guard save, guard no-repeat REJECTED with the rule text, witch poison, dawn deaths list, chat lands, vote -> execute reveals role 'dan', hunter dying shot kills W2, village win; 4p mini-game: wolves win at parity). Big-screen surfaces (role portraits, chat input, needpick highlight) verified by effect in Round 51.
## ca-ngua
- [x] Roll 6 = extra turn; kick sends enemy horse home
- [x] Three 6s in a row = turn lost
- [x] Two own horses on one cell = block: cannot be kicked or jumped
- [x] Star cells are safe (no kick)
- [x] All 4 horses home wins; exact progress around the board


  Evidence notes: probe53-ngua 14/14 with forced dice (6 exits + bonus roll, 3x6 forfeits turn, kick home + bonus, star cell safe, blockade cannot be jumped but stopping short is legal, all-4-home wins 300). Page 4/4: A rolls per GUIDE, A confirms pick, seat 3 horse exited [1,0,0,0].
## tien-len
- [x] First game opens with 3♠; combos validated (pair/triple/straight/pair-straight)
- [x] Tứ quý / đôi thông chop a heo (2)
- [x] THỐI at end: heo đỏ 30, heo đen 15, bom 40 paid to the winner
- [x] Placements + points after someone empties their hand


  Evidence notes: probe53-tienlen 27/27 (combo classes + tiers, K-A-2 invalid, quad/dseq chopping matrix exact, 3-spade opening enforced with the exact error text, THOI red 30 / black 15+15, settlement 360/170/70 exact). Page: keyboard seat acts via GUIDE keys (cursor/A toggle/B play/X pass).
## co-vua
- [x] Page-level: move own pieces on the seat board, promotion choice works
- [x] 2-minute move timer auto-plays a legal move
- [x] Checkmate/stalemate ends the match with correct points


  Evidence notes: chess-check 21/21 (perft gold standard + fool's mate 300/200 + bot game completes). probe53-chess 4/4 (2-min idle auto-move, promotion CHOICE = knight honoured, default queen; K+N vs K correctly ends as insufficient-material draw). Page 3/3: local seat moves on the STAGE board (e2-e4 landed), bot replies. NOTE: chess input for local/host seats lives on the big board by design (host stage renders it playable for the seat to move); the phone board is the same chSq path.
## dua-may-bay (~90s)
- [x] Gates must be taken in own order; 10 gates to finish
- [x] A = boost (drains meter), B = brake; lit ring refills boost fully
- [x] Catch-up: trailing planes get thrust help; leader slowed in last 3 gates
- [x] Storm clouds slow the plane; finish order → placement


  Evidence notes: page race — boost drains 100->60 (vmax 0.79), brake vmax 0.17, gates clear in order, seat 6 finished all 10 gates, results. probe53-fly 5/5: boost ring refills 40->100 and relocates, cloud drag 0.637 vs 0.847 avg speed, catch-up cap 0.900 = 0.85 x 1.06 exactly.
## chung-mot-than (~90s, coop)
- [x] One shared body; each player drives ONLY their assigned direction
- [x] 15 stars to win within 90 s; hard wall hit drops 1 star and names the leg
- [x] Directions ROTATE to another player every ~20 s
- [x] Tier scoring by stars/time at the end


  Evidence notes: probe53-shared 13/13 (owners gate axes — non-owner input ignored, star pickup, hedge crash drops a star + names the leg, 20s leg rotation, cannonball costs a heart, 15 stars = gold 300 each, last heart ends match). Page 2/2: two keyboard owners + bots steered the body to a star.
## day-hop (~105s/layout, coop)
- [x] Crate needs ≥2 players pushing; holding A pushes stronger
- [x] Stuck crate glows red; whole team holding X for 1 s resets it (−10 s)
- [x] Delivery advances to the next layout; beating PAR gives +50
- [x] All layouts done / timer end → tier scoring


  Evidence notes: probe53-box 9/9 (solo push = no movement, 2-player push moves it, delivery advances layout, cornered crate flags stuck ~5s, whole-team X-hold 1s respawns it at -10s, timer end pays tier+par: 150 = 100 dong + 50 par). Push strength locked by discrim-check (3.20 plain / 4.80 with A). Page 2/2: two keyboard players pushed the crate by contact.
## cheo-thuyen (~60s, coop)
- [x] Row on the drum beat to move; off-beat rows are weak
- [x] Two rowers within ~120 ms on one beat = ĐỒNG BỘ ×1.5
- [x] Final stretch (NƯỚC RÚT) widens the beat window
- [x] Distance at timer end → tier scoring


  Evidence notes: probe53-row 6/6 (on-beat stroke = share 5m, second rower within 120ms pairs for double share + syncCount, off-beat tap = splash, one stroke per player per beat, 60 beats end the race). Page 2/2 (30m + syncs rowing to the page's own beat ring). NOTE: the view's beat COUNTER flips ~280ms late on the slow sandbox — players follow the rAF-interpolated beat ring / glowing CHÈO button, which are timestamp-accurate; the counter is not the input signal.
## thu-thanh (~90s, 6 waves, coop)
- [x] Slimes walk the path to the crystal; shooting them earns shared coins
- [x] Build cells: X builds a tower (30 coins), upgrade 50; types gun/cannon/ice
- [x] Ghost slimes only hittable while visible; armored slime costs crystal 2 ❤
- [x] BOSS reaching the crystal breaks it instantly (loss)
- [x] Survive 6 waves = win; Y+dir aim; mouse aim + click fire


  Evidence notes: probe53-defend 12/12 x3 runs (walk to crystal, build 30 / upgrade 50, kill earns xu, ghost hittable only while visible — phase-timed shots both ways, armor leak 2, boss leak 99 shatters -> loss). probe53-defend-win 4/4 (crystal alive at whistle -> win, 300 each). Page match 5/5: tower built from pool, wave 3+ reached, team won 300/300/300/300.
## nguoi-que (~105s)
- [x] Jump and DOUBLE jump (↑/Y twice); A attack; X heavy; B dash
- [x] Weapons rain from the sky: sword, pistol, spray, heavy, grenade — all usable
- [x] Empty gun: X throws the gun itself as a projectile
- [x] Knockback grows with damage %; ring-out loses a stock


  Evidence notes: combat numbers proven deterministically by probe53-fight (jump +3.53u rising, double jump +2.85u, A +10%, X +16%, knockback 2.63u at 0% vs 18.41u at 150%, grenade +14% AoE, empty-gun X throw, B dash dashT=10). Page brawl proved drops/pickup/bullets/ring-out/respawn (0,-2.63) with invuln.
## den-lua-nuoc (~3–5 min, coop)
- [x] Fire dies in water pools, Water dies in fire pools, both die in goo
- [x] Standing on a button holds its gate open; crate on the top-floor button holds it permanently
- [x] Gems collectible; both chars must stand at their OWN doors together to finish
- [x] One 3-floor temple; deaths respawn at the element start, -1 team heart (5 hearts)


  Evidence notes: probe53-temple 14/14 (elements by seat parity, water dies in fire pool + respawn, fire safe in fire pool, goo kills both, button opens gates, crate holds gates hands-free, gems element-locked, both home at own doors completes = silver 200 without all gems, last heart ends the run). Page 3/3 (run + jump 3.13u ~ locked 3.15 apex).
## da-bong (~2 min)
- [x] Two teams; A kick (hold ▲ lob, hold ▼ low drive — different ball flights)
- [x] Jump and B dash work; goals reset kickoff positions
- [x] Last 25 s: goals count ×2; header goals are announced
- [x] Tie at full time → golden goal decides


  Evidence notes: probe53-soccer 14/14 (kick variants vy -0.26/-0.38/-0.08, goal +1, last-25s +2, header pop + stamp, golden goal ends match). Page runs: jump +3.50u, goals in open play incl. own-goal flag in goalInfo; run 1 reached results (team placement 300 shared). NOTE: a draw NEVER ends the match by design (golden-goal 20s chunks until a goal) — long rig waits must allow for overtime.
## ech-op (~3–5 min, coop)
- [x] B/X gulps a teammate into the belly; carrying works; spit releases
- [x] Spikes/pits cost the TEAM 1 of 4 hearts; respawn follows
- [x] One golden fly per chamber: eating it gives +1 team heart
- [x] All frogs must reach the door together; 3 chambers


  Evidence notes: probe53-frog 12/12 (gulp carry + spit, fly counts, golden fly +1 heart, spike death with passenger costs ONE heart and restarts both, all-home advances chamber after the frogClear beat, all chambers without all flies = silver 200). Page 3/3 (run + jump 3.13u). Staging lesson: frog centre height is 6.6 (PLAT_HH 0.9) — staging at temple height buries the body and platStep ejects it sideways.
## can-goc (~3–5 min)
- [x] Angle/power adjust; X flips direction; wind bends shells
- [x] Shell types with ammo limits: Chùm ×2, Đào ×2, Đất ×1, KHỦNG ×1 (+ normal)
- [x] Terrain is destroyed by blasts and built up by Đất shells
- [x] From turn 13: death hour −5 HP per turn; falling into a deep hole (>3) costs HP
- [x] Mouse aim (direction+power from cursor) + click fire

  Evidence notes: probe53-cannon 13/13 (setAim exact, cluster ammo 2->1, terrain carve + dirt build in screen-y heightmap, wind divergence 0.7u at 0.75s, fall damage (6-3)x8=24 exactly, death hour -5 HP/turn from turn 13). Page rig 6/6: X flips face, mouse aim steers angle+power, click fires, bots fire alone.
