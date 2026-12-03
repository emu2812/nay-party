# Round 66 — three setups, three different experiences (2026-12-03)

User order (21:08): "Mỗi chế độ thì mọi thứ phải khác nhau chứ
không chung được" — Round 65's shared pages with per-mode
wording were not enough; each setup now gets its own screens.

1. TV room (shared screen + phone controllers): the phone is
   now a PURE CONTROLLER — playerGame no longer renders the
   mini field at all in screen 'tv' rooms (name, lives, disc,
   action buttons, hint; verified: no #afield in the DOM, disc
   hold still moves the blob, zero page errors without a
   field). The game lives on the TV, as the mode promises.
2. Online room (everyone on their own machine): the player's
   field is their whole screen — pfield renders in 'onstage'
   form with stage-sized movers (mascot 38px on phones,
   deskplay 48px on desktop), furniture and backdrops as
   before. TV-mode's controller page and the online stage
   page are now visibly different screens (screenshots in
   nay-party-shots/r63/: tv-phone-controller.png,
   online-phone-stage.png).
3. Lobbies split: TV keeps the giant code + link below.
   Online leads with the invite LINK, code shrinks to mini
   boxes under it. Same-machine leads with the seats: mini
   code, NO link row, and the host box keeps only the
   keyboard button (phone buttons are another setup's
   furniture). Mode flag: S.hostKb turned out to be a
   ONE-SHOT auto-seat flag (hostKbAutoSeat consumes it), so
   the durable mode flag is the new S.kbRoom (set by
   createKb, cleared by create/createPhone/leave, persisted
   in the session).

Verification: probe66 8/8 (all three lobbies by DOM, TV
controller field-less + pad by effect, online onstage +
38px movers); probe65 12/12; probe62 23/23 (one 22/23 run
under load, clean on rerun); local-test ALL PASSED x2
(700/699 — two earlier pump timeouts under battery load,
at the wolf pump and line 2733, both green alone twice);
discrim PASS; laser 21/21; chess 21/21; hostile 105/0;
deep-drive 505/0; page script OK.
