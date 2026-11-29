# Round 43 — Tăng độ khó toàn diện (29/11/2026)

Lệnh: "Các màn chơi ít chướng ngại, độ khó thấp, chơi không thích" — tăng mật
độ chướng ngại + nhịp khó ở mọi game có bàn chơi. Số vật lý phân biệt
(tank 5.330, nhảy 4.20/3.15, đẩy hộp 3.20/4.80) giữ nguyên — kiểm chứng
discrim 7/7 PASS sau khi sửa.

- Xe Tăng: +2 khối mỗi bàn → đã phát [8, 12, 10, 13, 12] (sau khi máy chủ
  tự gỡ khối gần điểm sinh). Khối mới đặt ở hàng trên/dưới, ngoài làn lái
  xuất phát (bài học vòng 42).
- Đặt Bom: gỗ 0,70 → 0,78 (bàn Sân Mở +0,04) — bàn gần như kín gỗ kiểu
  Bomberman thật; bot BFS vẫn chơi được (deep-drive xanh).
- Né Laze: nhịp tia dày hơn (26→11 tick thay vì 30→13), tia đôi sớm hơn
  (tick 256) và dễ ra hơn (50%), cặp song song 35% từ tick 560, tia chéo
  30% từ tick 800, bão cuối trận nhịp tối đa 8 tick. laser-check 21/21.
- Giữ Vương Miện: RUSH (điểm ×2) bắt đầu ở 60% trận thay vì 70%.
- Đẩy Ra: vòng thu hẹp nhanh hơn ~25% (mỗi 26 tick thay vì 32).
- Thủ Thành: slime ra nhanh hơn ~20% (nhịp 40→16 tick thay vì 48→20).
- Đua Máy Bay: +2 đám mây mỗi biến thể (7/10/9/13).
- Người Que: +1 sàn tầng giữa-cao (y −2.45) mỗi bàn — thêm đường leo và
  điểm đứng giao tranh.
- Chung Một Thân: mê cung Cổ điển hết trống (4 rào góc), 3 mê cung còn
  lại mỗi cái +1 tường.
- Đẩy Hộp: par siết ~20% (20/24/28/32/28/36/40).
- Ếch Ộp: tim đội 5 → 4 (giữ nguyên các tuyến đường đã kiểm chứng —
  không thêm gai vì đường bot/ếch đi đã căn chính xác).

Hồi quy: local-test 698, deep-drive 505/0, discrim 7 PASS, laser 21/21,
chess 21/21, hostile 105/0. Sự cố trong lúc làm: comment chèn giữa khai
báo const FROG_HEARTS làm hỏng cú pháp — đã sửa và ghi nhớ không chèn
comment giữa chuỗi khai báo. Live build 45446f722a, khớp bản kiểm.
CHƯA có phán quyết cảm giác chơi của người dùng.
