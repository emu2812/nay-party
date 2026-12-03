# Round 70 — Bốn cách chơi theo đúng định nghĩa của người dùng (03/12/2026)

Người dùng tự định nghĩa lại (22:47): (1) mỗi người một máy tính qua web;
(2) nhiều người chơi trên CÙNG một máy tính; (3) mỗi người một tay cầm
riêng, theo dõi trên màn hình chung (web trên máy tính); (4) GIAO THOA
cả ba — một phòng trộn mọi cách, mỗi người chơi tự chọn cách của mình.
Kèm theo đó là phàn nàn 22:44: trang chủ không có đường vào phòng cho
người mở web trên máy khác (mục vào phòng cũ ghi "Vào bằng điện thoại
(tay cầm)" và nằm cuối trang).

## Đã làm

- **Chế độ phòng thứ tư `mix`**: POST /api/rooms nhận mode 'mix'
  (main.mjs). Sảnh mix = sảnh màn hình chung (mã khổng lồ + link) nhưng
  mọi đường vào đều mở: ghế phím, điện thoại tay cầm, link từ xa.
- **Cách chơi là lựa chọn của TỪNG người chơi** (không còn của phòng):
  join nhận `pref: 'own' | 'ctrl'`; buildView ghi đè `view.screen`
  theo từng người (own → 'none' + `view.as='own'`; ctrl → 'tv') nên
  mọi cổng giao diện cũ đi theo đúng lựa chọn. Phòng online ép 'own'
  cho tất cả. Hành động `setPref` đổi lựa chọn ngay trong sảnh
  (playerAction, mọi phase).
- **Trang chủ**: thẻ tạo thứ tư "🔀 Giao thoa cả 3 cách" (createMix);
  mục vào phòng đổi tên "🚪 Vào phòng có sẵn" với HAI nút: "🖥️ Vào và
  chơi ngay trên máy này" (joinOwn) và "🎮 Vào làm tay cầm — xem màn
  hình chung" (join). Tự vào khi gõ đủ 6 số: máy rộng → own, điện
  thoại → ctrl. Mở bằng link mời (?code=) tự cuộn tới thẻ vào phòng.
- Sảnh người chơi (phòng tv/kb/mix) có hàng đổi cách chơi
  (setPref own/ctrl, nút đang chọn tô xanh). Chip "cần người chơi"
  của phòng mix nói đúng cả ba đường vào.

## Kiểm chứng

- probe70.mjs 13/13: trang chủ đủ 4 nút tạo + 2 nút vào; tạo mix qua
  giao diện thật (mode 'mix', sảnh đủ mã/link/ghế phím/hộp chủ phòng);
  bạn A vào kiểu own (màn riêng + hàng đổi cách chơi), bạn B vào kiểu
  ctrl rồi đổi sang own ngay trong sảnh; vào game cả hai đều có sân
  đầy đủ; phòng online ép own; phòng TV mặc định ctrl, chọn own thì
  được own. Ảnh: mix-lobby.png, mix-own-player.png (đã xem).
- probe68 8/8, probe66 8/8, probe65 12/12, probe62 23/23.
- local-test 698 ALL PASSED; discrim PASS; laser 21; chess 21;
  hostile 105/0; deep-drive 504/0 (chạy lại sau 1 lần trượt pump
  Tiến Lên đã biết).
- Deploy: build beb251cb8f, deployment 9161952f6d0648e4b0e9e84b46d495d9,
  commit e07c465. Link thật khớp bản thử từng byte; phòng mix tạo
  thật trên link sống: mode 'mix', người vào kiểu own nhận as 'own'.
