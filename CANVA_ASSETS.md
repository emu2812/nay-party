# CANVA ASSETS — Nảy Party (brief làm ảnh, 29/11/2026)

Lệnh người dùng 29/11/2026 07:29 (giờ VN): "dùng canva pro này để tạo hết đồ họa
tất cả các game cho đẹp cho thú vị". Phiên Canva đã đăng nhập tài khoản
Nguyễn Hải Linh (NHL), main agent đang làm trong phiên đó.
File này là bản brief chính xác để khỏi đoán sai tên game / kích cỡ / chỗ gắn.

## Nguồn sự thật

- Danh sách game + mô tả: `src/engine1.mjs:83-105` (21 game).
- Vai Ma Sói: `src/engine1.mjs:275-280` (6 vai).
- Màu nền thẻ game: `GCOLORS` trong `worker.mjs` (20 mục — **thiếu `ne-dan`**,
  xem mục "Cần kiểm" dưới).
- Thẻ game hiện tại: `<button class="gamecard" style="background:GCOLORS[id]">`
  chỉ có chữ (tên + mô tả + phím tắt), **chưa có khe `<img>` nào** — gắn ảnh
  thẻ cần sửa code thêm `<img>` lên đầu mỗi thẻ. Logo sảnh hiện là chữ
  "nảy" + 2 blob vẽ bằng code (`blobSVG`) + chữ PARTY nhiều màu.
  Vai Ma Sói hiện chỉ hiện emoji (🐺🔮🛡️🧙🏹🧑‍🌾), chưa có ảnh.

## Khóa phong cách (áp cho cả 29 ảnh)

- Minh họa phẳng (flat illustration), màu tươi, nền trong suốt (PNG) trừ nền sảnh.
- **Không có chữ trong ảnh** — tên game đã có sẵn bằng chữ trên thẻ.
- Nhân vật trong ảnh KHÔNG dùng làm nhân vật trong sân đấu: nhân vật/đạn
  trong sân vẫn vẽ bằng code (đổi màu theo người chơi, 60fps) — quyết định
  đã thống nhất với người dùng 28/11, không đổi.

## 1. Linh vật + logo — 1 ảnh

| File | Nội dung | Kích cỡ |
|---|---|---|
| `mascot.png` | Linh vật Nảy Party: 2 blob tròn vui nhộn (xanh + hồng, giống blobSVG hiện tại) nhảy/ reo, PNG nền trong suốt | 512×512 |

Gắn: thay 2 blobSVG ở logo sảnh chính + trang chủ (`.logo` trong `worker.mjs`).

## 2. Ảnh thẻ game — 21 ảnh (ưu tiên làm trước, đúng lệnh "tất cả các game")

Mỗi ảnh là một cảnh minh họa đặc trưng của game đó, khung ngang, PNG
(không cần trong suốt). Tên file = đúng `id` game để gắn thẳng vào code.

| # | File | Tên game trên thẻ | Cảnh minh họa gợi ý |
|---|---|---|---|
| 1 | `do-vui.png` | Đố Vui Tốc Độ | 4 ô đáp án màu ▲◆●■ kiểu Kahoot, đồng hồ bấm giờ |
| 2 | `day-ra.png` | Đẩy Ra Khỏi Sàn | 2 blob xô nhau trên sàn tròn, một blob sắp rơi mép |
| 3 | `ne-dan.png` | Né Laze | Blob nhảy qua tia laze đỏ thấp, tia tím cao phía trên |
| 4 | `cuop-sao.png` | Cướp Sao | Blob với tay bắt sao vàng, sao rơi lả tả |
| 5 | `giu-vuong-mien.png` | Giữ Vương Miện | Blob đội vương miện vàng chạy, các blob khác đuổi theo |
| 6 | `xe-tank.png` | Xe Tăng Đấu Trường | 2 xe tăng đối đầu sau thùng gỗ, đạn bay |
| 7 | `dat-bom.png` | Đặt Bom | Bom đen tròn ngòi cháy giữa mê cung tường gỗ, vụ nổ chữ thập |
| 8 | `ma-soi.png` | Ma Sói | Làng ban đêm, trăng tròn, bóng sói + dân làng nghi ngờ nhau |
| 9 | `ca-ngua.png` | Cờ Cá Ngựa | Bàn cờ cá ngựa 4 màu, xúc xắc đang lăn, ngựa về đích |
| 10 | `tien-len.png` | Tiến Lên Miền Nam | Tay bài 13 lá, lá heo đỏ nổi bật |
| 11 | `co-vua.png` | Cờ Vua | Bàn cờ 8×8, vua + hậu đối đầu, quân trắng viền đậm |
| 12 | `dua-may-bay.png` | Đua Máy Bay | Máy bay nhỏ xuyên cổng vòng màu, mây giông |
| 13 | `chung-mot-than.png` | Chung Một Thân | Quả bóng lớn 4 người cùng đẩy 4 hướng |
| 14 | `day-hop.png` | Đẩy Hộp Về Đích | Thùng gỗ lớn trên đường mê cung về ô đích phát sáng |
| 15 | `cheo-thuyen.png` | Chèo Thuyền | Thuyền dài, cả đội chèo cùng nhịp trên sông |
| 16 | `thu-thanh.png` | Thủ Thành | Tháp pháo bắn đàn slime xanh, pha lê phía sau |
| 17 | `nguoi-que.png` | Người Que Đại Chiến | 2 người que đấu võ trên sàn nổi, một cầm kiếm |
| 18 | `den-lua-nuoc.png` | Đền Lửa & Nước | 2 nhân vật lửa đỏ + nước xanh vượt đền, cổng đá |
| 19 | `da-bong.png` | Đá Bóng Đầu To | 2 cầu thủ đầu to tranh bóng trước gôn, khán đài |
| 20 | `ech-op.png` | Ếch Ộp Phiêu Lưu | 2 chú ếch xanh, một nuốt bạn vào bụng, ruồi vàng bay |
| 21 | `can-goc.png` | Đại Bác Căn Góc | Đại bác căn góc bắn đạn cong qua đồi, gió thổi |

Kích cỡ: 800×450 (16:9), đặt lên đầu thẻ `.gamecard` (CSS hiện tại:
`border-radius:24px; padding:18px`, thẻ nền màu GCOLORS — ảnh đè lên nền
màu đó, bo góc theo thẻ). Giữ nguyên màu nền thẻ làm viền/khung.

## 3. Chân dung vai Ma Sói — 6 ảnh

PNG nền trong suốt, 512×512, chân dung nửa người, cùng phong cách phẳng:

| File | Vai | Gợi ý |
|---|---|---|
| `role-soi.png` | Sói 🐺 | Sói xám, mắt vàng, trăng sau lưng |
| `role-tien-tri.png` | Tiên Tri 🔮 | Áo choàng tím, quả cầu pha lê phát sáng |
| `role-bao-ve.png` | Bảo Vệ 🛡️ | Khiên lớn, áo giáp xanh |
| `role-phu-thuy.png` | Phù Thủy 🧙 | Mũ nhọn, lọ thuốc, khói tím |
| `role-tho-san.png` | Thợ Săn 🏹 | Cung tên, áo nâu rừng |
| `role-dan.png` | Dân Làng 🧑‍🌾 | Nông dân, mũ rơm, áo caro |

Gắn: màn hiện vai Ma Sói (thay emoji icon ở `engine1.mjs:275-280`) và
khung chat bàn luận nếu cần.

## 4. Nền sảnh — 1 ảnh

| File | Nội dung | Kích cỡ |
|---|---|---|
| `lobby-bg.png` | Nền sảnh chính: bầu trời tiệc tùng phẳng, bóng bay + confetti nhẹ, vùng giữa trống để chữ/thẻ nổi | 1920×1080 (JPG/PNG, không trong suốt) |

## Cần kiểm trước khi gắn (phát hiện khi soạn brief, chưa kiểm trên link thật)

- `GCOLORS` thiếu mục `'ne-dan'` (Né Laze): 20 mục cho 21 game. Kiểm trên
  trang thật xem thẻ Né Laze có bị mất màu nền không; nếu có thì thêm màu
  (đề xuất `#7C3AED` tím laze) cùng lúc gắn ảnh.
- Sau khi có ảnh: chụp lại sảnh + màn vai Ma Sói trên link thật, xem từng
  ảnh bằng mắt trước khi báo xong (chuẩn kiểm chứng các vòng trước).

## Thứ tự làm

1. 21 ảnh thẻ game (lệnh trực tiếp của người dùng) → 2. 6 chân dung Ma Sói →
   3. linh vật → 4. nền sảnh. Xong từng ảnh tải về, đặt tên đúng bảng trên,
   rồi gắn vào trang + deploy + chụp kiểm chứng.
