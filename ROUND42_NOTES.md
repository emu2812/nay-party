# Round 42 — Bốn bề mặt + ảnh vào trong game (29/11/2026)

Lệnh của người dùng: nút vẫn chưa tối ưu (web máy tính + web điện thoại); ảnh chỉ
làm bề nổi, chưa vào trong game nên game vẫn chán; rà code cực kỹ trên 4 bề mặt
(web điện thoại, web máy tính, hình ảnh trong game, APK tay cầm); thiết bị phải
phối hợp mượt; "lấy ảnh để tạo code hành động"; chướng ngại vật + chuyển tiếp
quá ít/không thú vị → bổ sung thật nhiều, càng vui càng tốt.

## Bề mặt 1 — Web điện thoại (nút)
- Game nhìn ngang (Người Que, Đền, Đá Bóng, Ếch Ộp): thay đĩa tròn bằng hai nút
  ◀ ▶ 86px — hết bấm nhầm lên/xuống. Kiểm chứng rig-pads42: giữ ▶ là pad r chạy.
- PAD_SPEC bỏ nút trùng: Đền bỏ Y nhảy trùng (còn 1 nút A nhảy); Ếch bỏ Y nhảy
  trùng + X nuốt trùng (còn A nhảy, B nuốt/nhả).
- Nút hành động to hơn: .abtn 78→82px, nút kim cương 58→64px.
- GUIDE (luận văn trên điện thoại) sửa theo đúng nút mới ở 4 game.

## Bề mặt 2 — Web máy tính (bàn phím)
- Sơ đồ 2 (Mũi tên): nút hành động chuyển từ , . M / (tay phải, xa tay lái)
  sang cụm tay trái X/Z/C/V cạnh phím mũi tên. rig-kb42 kiểm chứng không chéo ghế.

## Bề mặt 4 — APK tay cầm v2.3
- buildLRPair: 4 game nhìn ngang dùng cặp ◀ ▶ thay đĩa tròn.
- Đền bỏ Y nhảy trùng; Ếch bỏ X nuốt trùng + Y nhảy trùng; Đẩy Hộp nhãn A khớp
  web ("ĐẨY MẠNH"). versionCode 14 / 2.3, 86.517 B,
  sha256 c050cc82… — cài phải gỡ bản cũ (khoá ký mới mỗi lần build).

## Bề mặt 3 — Ảnh vào TRONG game (Canva Pro)
- Linh vật Canva cắt nền + nhuộm sẵn 12 màu người chơi (bộ lọc CSS bị chế độ
  hiệu năng chặn nên phải nhuộm trước bằng ffmpeg) → nhân vật chính ở 5 game
  (Đẩy Ra, Né Laze, Cướp Sao, Giữ Vương Miện, Đẩy Hộp) + sân nhỏ trên điện thoại;
  khung hành động chạy/nhảy/rơi/lướt áp lên cả ảnh (poseTick chọn cả img).
- 17 ảnh nền sân đấu Canva 1920×1080 → WebP 1600 (12–48 KB/tấm) gắn vào sân
  của 15 game đấu trường + sân khấu Đố Vui + làng Ma Sói, phủ tối nhẹ giữ rõ
  nhân vật; màu phẳng cũ nằm dưới làm dự phòng. Nền Thủ Thành bị Canva chèn
  hai vạch xanh lá hai bên → đã cắt bỏ (crop 220px mỗi bên).
- Vật thể Canva: slime 7 biến thể màu (thường/nhanh/giáp/tách/nhỏ/ma/boss) thay
  đĩa màu ở Thủ Thành; sao vàng có mặt cười thay sao chữ ở Cướp Sao (sao vàng)
  + sao chặng Chung Một Thân; vương miện vàng thay SVG ở Giữ Vương Miện.
  Lỗi bắt được khi kiểm: sao thường→vàng giữ nút chữ nên ảnh không hiện — đã
  sửa điều kiện canh sang querySelector('img').
- Đo fps hồ sơ yếu (SwiftShader + throttle 4×, bộ đếm rAF độc lập, ảnh nạp
  thật qua chặn-request): xe-tank/thu-thanh/day-ra/cuop-sao/nguoi-que/
  den-lua-nuoc đều 60–61 fps, 0 lần dựng lại DOM — nền tĩnh không tốn khung.

## Chướng ngại vật / màn / nội dung mới
- Xe Tăng: +2 vật cản mỗi bàn (tổng 6/10/8/11) + bàn 5 "Đại Mê Cung" (10 khối).
  Bài kiểm vật lý xe tăng từng rớt 5.330→4.170 vì tường mới chắn làn lái —
  đã dời tường, KHÔNG sửa số kiểm chứng.
- Đặt Bom: mật độ gỗ 0,62→0,70; bàn Sân Mở +4 cột đá; thêm bàn 5 "Xương Cá"
  (21 cột xương cá).
- Người Que: +1 sàn cao mỗi bàn (cùng nhịp 2.63 để bước nhảy đo được vẫn tới)
  + bàn 4 "Sàn Bậc Thang" (6 sàn).
- Chung Một Thân: mê cung 4 "Rào Chữ T". Đẩy Ra: biến thể 4 cột trụ to (r=3,2).
- Đẩy Hộp: bàn 7 par 50. Đua Máy Bay: biến thể "Bão Tố" (11 mây, cổng xa).
- Đố Vui: +14 câu hỏi (ngân hàng ~30→44 câu).
- Chuyển tiếp: hiệu ứng mở màn khi đổi màn hình (vin), bục trao giải mọc lên
  so le, băng rôn đội thắng nảy vào, pháo giấy rơi ở màn kết quả.

## Hồi quy + triển khai
- local-test 699, deep-drive 504–505/0, discrim 7 PASS, laser 21/21,
  chess 21/21, hostile 105/0. Một lần local-test rớt ở ván bóng đá bot
  (quá giờ vàng) — chạy lại đạt; họ lỗi dao động đã biết.
- Live build 97028c69e8; trang live khớp byte với bản kiểm; CDN ảnh 200.
- CHƯA có phán quyết cảm giác chơi của người dùng — đó vẫn là chốt cuối.
  Ảnh sân vận động Đá Bóng là sân nhìn từ trên (Canva chỉ trả vậy) — hơi lệch
  thể loại nhìn ngang, đã báo trong báo cáo gửi người dùng.
