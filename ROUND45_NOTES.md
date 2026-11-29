# ROUND 45 — Rà từng game: hài hòa / nổi bật / phím nhanh nhạy (29/11/2026)

Lệnh người dùng: xem lại từng game xem đã hài hòa nổi bật chưa, phím
cách chơi đã nhanh nhạy chưa, cho người kiểm tra từng game check kỹ.
Kèm theo đó, bản chờ từ cuối Vòng 44 (ngắm bằng chuột + gợi ý phím
thật) đã lên sóng đầu vòng này (build 3c8cdff1e7).

## Cách kiểm
- Chụp ảnh thật GIỮA VÁN đủ 21 game (rig-r45-shots), tự xem từng ảnh.
- Đo fps hồ sơ máy yếu (SwiftShader + throttle 4×, 1920×1080, bộ đếm
  rAF độc lập) đủ 15 game sân đấu (rig-r45-fps).
- Bấm nút đo HIỆU QUẢ lên engine đủ 17 lượt kiểm (rig-buttons-fx).
- Hồi quy: local-test 699–700, deep-drive 504–505/0, discrim 7 PASS,
  laser 21/21, chess 21/21, hostile 105/0.

## Kết quả đo
- fps máy yếu: 15/15 game đạt 59–60 fps; khung hình đứng (gap > 34ms)
  0–2 khung trong cửa sổ 8 giây mỗi game — mức nhiễu của máy ảo.
- Nút bấm theo hiệu quả: di chuyển/bắn/đặt bom/nhảy/tăng tốc/chèo —
  TẤT CẢ có tác dụng thật lên engine. Một "FAIL" Ếch Ộp nhảy (Y) là
  lỗi của rig: Vòng 42 đã bỏ nút Y trùng trên pad ếch (nhảy = A),
  engine vẫn nhận Y từ bàn phím; đã sửa rig sang A → đạt (Δy 0,84).

## Lỗi hình ảnh tìm thấy và đã sửa (kèm ảnh trước/sau r45-*/r45fix-*)
1. Cướp Sao: nền trời sao của Canva có sẵn hàng chục ngôi sao trang
   trí → sao thật cần nhặt bị chìm. Đã phủ tối nền (.14 → .42) + sao
   vàng có vòng hào quang trắng. Sau sửa: sao vàng nổi bật hẳn.
2. Giữ Vương Miện: hai dải xám hai bên — do CHÍNH ảnh Canva bị chèn
   dải xám ở mép. Đã cắt ảnh bỏ hai dải. Sau sửa: sảnh phủ kín.
3. Đá Bóng: nền sân vận động KHÔNG HỀ hiện — một quy tắc CSS phẳng
   nằm SAU quy tắc nền đã ghi đè im lặng từ Vòng 42. Đã gỡ quy tắc
   đó (biến thể băng giá chuyển thành lớp phủ trên cùng ảnh) + vẽ
   lại nền Canva mới nhìn NGANG đúng thể loại (khán đài + đèn pha
   trên, cỏ dưới). Bóng phóng to 3,4% → 4,4% cho dễ thấy.
4. Ếch Ộp: ảnh nền cũ giữa khung là khoảng xám chết. Vẽ lại bằng
   Canva: ao sen xanh ngọc phủ kín cả giữa khung. Sau sửa: khác hẳn.
5. Gợi ý phím: bản sửa cuối Vòng 44 sót hai dạng chữ — "Phím A"
   (viết hoa, Chèo Thuyền) và "A/B/X/Y" (Đố Vui). Đã bổ sung vào
   lkLocalizeKeys; Ma Sói đã hiện đúng "Giữ phím E" cho ghế WASD.

## Từng game — kết luận sau khi xem ảnh
- Đạt, hài hòa, cái quan trọng nổi bật: Đẩy Ra, Né Laze, Xe Tăng,
  Đặt Bom, Người Que, Đại Bác, Thủ Thành, Đền Lửa & Nước, Đẩy Hộp,
  Cá Ngựa, Ma Sói, Tiến Lên, Cờ Vua, Đố Vui (đáp án to rõ kiểu
  Kahoot), Đua Máy Bay (cổng đánh số rõ, máy bay sprite).
- Đã sửa trong vòng này: Cướp Sao, Giữ Vương Miện, Đá Bóng, Ếch Ộp.
- Chèo Thuyền: thuyền + vòng nhịp nổi bật; mặt nước hơi tối/trống —
  đúng tính chất đường đua dài, chưa đổi.
- Chung Một Thân: thân chung + sao đích rõ; tường mê cung Cổ điển
  là các khối xanh đậm đơn giản — chưa đổi trong vòng này.

## Chưa khẳng định
- Cảm giác chơi thật trên máy người dùng vẫn là phán quyết cuối;
  vòng này không tuyên bố "đã hay". Chuột ngắm (Xe Tăng/Thủ Thành)
  và gợi ý phím thật đã lên sóng cùng vòng — chờ người dùng thử.
