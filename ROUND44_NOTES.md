# Round 44 — Phối hợp 3 màn hình + hình ảnh vào sâu + ngắm bắn (29/11/2026)

Ba lệnh: (1) trạng thái người chơi chưa phối hợp nhuần nhuyễn giữa máy
tính / điện thoại / tay cầm; (2) hình ảnh còn xấu và thiếu; (3) bàn chơi
còn dễ, thiếu chi tiết hay. Sau đó người dùng nói rõ thêm: MỌI game đều
xấu như nhau (chỉ đích danh Cá Ngựa không thấy ngựa, Người Que xấu mù)
và các nút bắn / nút định hướng bắn còn rất kém.

## Phần 1 (build d979c13ef1)
- Sân trên điện thoại (pfield) trước đây TRỐNG: chỉ có nhân vật, thiếu
  khối chắn Xe Tăng, ô gỗ/đá Đặt Bom, ụ súng + pha lê Thủ Thành, sàn
  Người Que, gạch/hồ/cổng Đền, buồng Ếch. Đã bổ sung đầy đủ; đếm kiểm
  chứng khớp màn hình lớn từng game (rig-phone44: 8=8, 75=75, 28=28,
  4=4, 6=6).
- Né Laze: tia TRUY ĐUỔI — từ giây 30, 30% tia bám theo một người chơi
  trong pha cảnh báo (viền cam đứt nét), khóa khi bắn.
- Đặt Bom: GIỜ TỬ THẦN — 25 giây cuối, mỗi 6 giây một vòng ô hóa đá đỏ
  ép vào giữa; đứng lên ô đá mất mạng (đi qua damageBlob chuẩn).

## Phần 2 (build e4c1a6ce5c)
- Bộ sprite Canva mới (vẽ chi tiết hơn): xe tăng, máy bay, bom, pha lê,
  thuyền, bóng, ngọc, ếch, ngựa — cắt nền, nhuộm sẵn 12 màu người chơi
  (bảng nhuộm của ngựa phải hiệu chuẩn riêng vì lông nâu khác gốc teal
  của linh vật). Bài học: scale ép vuông làm méo hình — phải cắt viền
  trong suốt (PIL getbbox) rồi mới scale, và thẻ img chỉ khóa MỘT chiều.
- Cá Ngựa: quân cờ từ vòng tròn màu + số → NGỰA THẬT nhuộm màu người
  chơi + huy hiệu số.
- Người Que: vẽ lại thành võ sĩ mập khỏe — đầu có mặt + băng trán màu
  người chơi, thân dày, tay chân đậm; giữ nguyên bảng tư thế cũ nên
  vũ khí và hiệu ứng đánh không lệch.
- Đặt Bom / Thủ Thành / Đá Bóng: nhân vật từ orb trơn → linh vật Canva
  (Thủ Thành giữ nòng súng ngắm, Bóng giữ áo đội).
- Xe Tăng / Máy Bay: sprite thật, xoay theo hướng di chuyển/nòng súng
  (img rotate tĩnh 90°/45° cộng với transform của bộ máy viết sẵn).
- Ếch: sprite ếch nhuộm màu + huy hiệu bụng khi cõng bạn. Đền: ngọc
  lửa/nước thành hình ngọc thật. Chèo Thuyền: thuyền gỗ thay emoji.
- NGẮM BẮN (lệnh "nút định hướng bắn kém"): Xe Tăng + Thủ Thành có
  NGẮM TẠI CHỖ — giữ Y + phím hướng: nòng xoay theo hướng, thân đứng
  yên. Kiểm chứng bằng hiệu quả (probe-aim): thân lệch 0.000, nòng từ
  (−1,0) → (0,1), thả Y đi lại bình thường. Đại Bác: tốc độ chỉnh góc
  1.25 → 1.75°/tick, lực 1.5 → 2.2/tick.

Hồi quy: local-test 699 (một lần trượt ở đoạn Ma Sói local do timeout
— chạy lại xanh, cùng họ flake đã biết), deep-drive 505/0, discrim 7,
laser 21/21, chess 21/21, hostile 105/0. CHƯA có phán quyết của người
dùng về cảm giác ngắm bắn và hình ảnh mới.
