# Round 64 — three play setups, each with its own mechanism (2026-12-03)

User: "Thêm cả cơ chế phù hợp cho mỗi người trên một máy khác, tất
cả chung một máy lại khác, tất cả chơi chung một màn hình nhưng mỗi
người chơi trên 1 tay cầm khác nhau."

The three setups already existed as flows (TV host / createKb /
createPhone) but were scattered and unlabelled, and a remote player
on a computer got phone-sized movers. Now:
1. Home screen = an explicit 3-way picker, each card named by the
   situation with a one-line description:
   - 📺 "Chung một màn hình — mỗi người một điện thoại" (create)
   - ⌨️ "Chung một máy — mỗi người một bộ phím" (createKb, desktop)
   - 🌐 "Mỗi người một máy" (createPhone → "Tạo phòng online")
2. The host lobby prints the next step for the ACTIVE setup
   (S.phoneMode → send-the-link line; S.hostKb → add keyboard
   seats line; else → enter-the-code-on-phones line).
3. Mode "each on their own machine": a joined player on a wide
   screen (≥1100 px) gets #app.deskplay — the player field's
   movers scale to desktop size (mascot 30→48 px, ball 15→26,
   slime 17→30, names 9→13 px…). render() toggles the class.
   Desktop players could already drive their pad by keyboard
   (player-role KB_MAP); unchanged.

probe64-modes 7/7 (home cards present; deskplay engaged; mover
picture 48 px; no page errors). Two probe artifacts diagnosed on
the way: openHost([]) lands in a lobby, not the home page; and a
player page created without the rig's art interception loses its
mascot images (onerror removes them) — not a product bug.

STILL OPEN: a scannable QR code in the lobby. The lobby's
phoneHelp text already promises one ("quét mã QR phía trên") but
no QR exists. Vendoring the MIT qrcode-generator library needs
one network download (cdn.jsdelivr.net) — the attempt on
2026-12-03 19:47 timed out waiting for the user's approval and
was NOT retried. When approved: embed the lib in page.mjs,
render the invite URL as an inline SVG QR in the host lobby,
validate by decoding a screenshot (OpenCV), fix the phoneHelp
text to match reality either way.
