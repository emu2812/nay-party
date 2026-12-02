# Round 51 — Ma Sói on the big screen: portraits, panel chat, pick visibility

User report (2026-12-02): in Ma Sói you cannot pick a designated
person, there are no wolf/villager images anywhere, and you cannot
type in the discussion — "everything is boring, not a game".

Investigation, by effect on the real page (rig-r51-wolf,
rig-r51-wolfphone): the engine, the local-panel pick lists, the
phone-web buttons and chat, and the APK screen all work — night
picks, seer notes, votes and phone chat were each landed and read
back from engine state. What was actually missing is specific to
the big-screen keyboard seats the user plays on:

1. NO PORTRAITS on that surface. The six Canva role portraits were
   only referenced by the phone role cards. The panel peek showed
   the role as text only; the village showed emoji faces; death
   reveals were text chips.
2. NO CHAT INPUT anywhere on the big screen. Discussion chat
   existed only on phones, so a group playing on one computer
   could not discuss at all — the core of Werewolf was missing
   for them. The stage even told them to use their phones.
3. Picking lived only as a small list in the corner panel, with
   nothing on the main screen saying so, and no signal for which
   seat is still expected to pick.

Fixes (page.mjs only, no engine change):

- Peek in the local panel now shows the role portrait
  (`.wolfportrait.sm`) next to the role name.
- Public role reveals carry portraits: a badge on the village seat
  when a role is public (dead players, end-of-game reveal), the
  dawn death rows, the execution reveal line, and the final
  standings rows.
- Each local panel gets a discussion chat row during the discuss
  phase: input + Gửi button, Enter also sends, sent through the
  existing localAct → playerAction 'chat' relay. Drafts and focus
  survive panel re-renders (value/focus are captured and restored
  in renderLocalPanels). The LK key handler already ignores keys
  from input elements, so typing never drives a pad.
- Found by the chat rig (dbg51-chat): #localpanels is
  pointer-events:none and the panels are display-only, so the
  chat row sets `pointer-events: auto` — only that row is
  clickable, the rest of the panel stays click-through.
- A panel whose seat has a pending pick (lkOptions non-null) gets
  the `needpick` class: gold border + glow.
- Stage hints for keyboard seats under the night and vote bars,
  worded short so the corner panels cannot clip them; the night
  line no longer claims all secrets live on phones, and the
  discuss placeholder says discussion can be typed in the panel.

Verified by playing (rig-r51-wolf, roles forced as fixture):
wolfVote landed on the cursor target, seerPick + note landed,
peek screenshot shows the Sói portrait, panel chat message landed
in the engine chatLog AND appeared in the big-screen chat box
(screenshot viewed), both panels carried needpick at the vote,
both votes landed on their cursor targets, 0 page errors.
Phone-web path re-verified end-to-end (rig-r51-wolfphone):
seer tap, chat to the big screen, vote tap — all landed.

Battery: local-test 698, deep-drive 505/0, discrim PASS,
laser 21/21, chess 21/21, hostile 105/0, probe-r47/r47b PASS.
Live build 9b7e677ef9, page byte-identical to the rig.

## About the Round 50 video the user judged jerky

They were right about the file. day-ra-post5.mp4 was assembled
from a screencast taken at 30 fps while the page ran under a 4×
CPU throttle — its motion is visibly choppier than the live page,
so it was a bad witness and should not have been sent as proof of
smoothness. The same session's position log shows the renders
tracking truth tightly (bots mean divergence 0.03–0.08u, p90
≤ 0.19u; local seats p90 ≤ 0.34u; worst episodes are ~200 ms
knockback chases). A new recording (day-ra-clean60.mp4) was made
with no throttle and assembled on the frames' real wall-clock
cadence at a true 60 fps: 12 respawns, 12 snapped, max divergence
1.31u. Sandbox recording still contends with the game for 1.5
shared CPUs (sampler p90 frame time 41 ms), so even this file is
not the live page; the user's own machine remains the verdict.
