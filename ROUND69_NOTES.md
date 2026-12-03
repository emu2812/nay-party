# Round 69 — separation audit, screen by screen (2026-12-03)

User order: "check kỹ xem đúng tách kỹ chưa". Audited every
screen x mode x role by effect (diag-modes, diag-results,
probe68/66/65). Two contaminations found and removed:

1. The ONLINE lobby still offered the same-machine setup's
   furniture: a "+ Phím" (add keyboard seat) button on every
   empty seat card, the hostPlayKb button, and the whole
   "Chủ phòng cũng chơi" box — pointless in a room whose
   creator already sits in a seat as a player. All gone in
   online rooms (seat cards gate on !noTV; the box renders
   only when !phoneMode). Verified: the online lobby's command
   set is now sound/fs/reload/copyLink/hostLeave/addBot/
   plMode/quickStart only. The "need a player" chip in online
   rooms now points at the invite link instead of keyboards.
2. The GUIDE card told every player every device's lines.
   A player now reads only their own device's line (desktop
   width -> keyboard line; phone -> phone line); other seats'
   per-key lines and the "Chuột (ghế phím 1)" line are
   host-only. The host keeps all audiences' lines.

Verified clean and left alone: TV lobby (giant code, host
box), KB lobby (one deliberate footnote explaining the mini
code's backup purpose), online creator results (played a
full Đố Vui match by clicking answers on the player page:
8 answers registered, results are the player results + the
host strip, no stage). Inherent and stated: the big stage
itself is shared by the TV and same-machine setups (both
ARE one shared screen; they differ in lobby, panels, keys),
and the controller APK is a controller in every mode by
design.

Battery: local-test ALL PASSED x4 standalone (698/699;
the soccer golden-goal pump crash at line 2733 recurred
twice under battery load — unbounded overtime vs a fixed
pump budget, pre-existing since before Round 68), discrim
PASS, laser 21, chess 21, hostile 105/0, deep-drive 504/0,
probe62 23/23, probe65 12/12, probe66 8/8, probe68 8/8.
