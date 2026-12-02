# Round 52 — PREP (chưa chạy): video clean60 + chơi thật cho mọi game còn lại

Chuẩn bị ngày 2026-12-02 19:36 (+07:00), từ lệnh mới nhất của người dùng.
Chưa chạy rig, chưa sửa code, chưa deploy — bản này chỉ là kế hoạch đã rà
soát để vòng chính chạy ngay, không phải kết quả vòng 52.

## Lệnh của người dùng (2026-12-02 19:35 giờ địa phương)

> "Vẫn còn giaạt lắm ở mọi game khác hãy check kỹ như video ấy ở tất cả
> mọi game. Đồng thời trải nghiệm với tư cách người chơi thực tế đi nào"

"Video ấy" = video Đẩy Ra clean60 gửi kèm báo cáo vòng 51
(`~/workspace/nay-party-shots/r50/day-ra-clean60.mp4`): quay không bóp CPU,
lắp theo nhịp đồng hồ thật ở 60fps thật. Người dùng muốn cùng cách kiểm đó
cho mọi game khác, chơi như người chơi thật — không chỉ đọc code, không chỉ
chụp ảnh tĩnh.

## Trạng thái đã kiểm chứng lúc chuẩn bị

- Link thật https://nay-party.nguyenhailinh140101.workers.dev/ trả HTTP 200,
  trang phục vụ chứa đúng build vòng 51 `9b7e677ef9` (kiểm bằng curl
  2026-12-02 19:36 +07:00). Vòng 51 (Ma Sói: ảnh vai, ô gõ bàn luận trong
  panel, viền vàng needpick) đang live.
- Lưu ý: bản ghi tracking Nảy Party vẫn ghi "Round 50 is live in build
  0bbb3507d0" (cập nhật cuối 2026-12-01 20:36Z) — chưa cập nhật vòng 51.
  Khi báo cáo vòng 52 thì cập nhật luôn trạng thái này cho đúng build live.

## Vì sao vòng 50 chưa đủ — khoảng trống đã đọc kỹ

Vòng 50 chơi đủ 21 game nhưng CHỈ Đẩy Ra có video; 20 game còn lại mỗi game
chỉ 3 ảnh tĩnh (`sw-<game>-{1,2,3}.png` trong `~/workspace/nay-party-shots/r50/`),
không có phim chuyển động. Vòng 51 chỉ quay lại Đẩy Ra (clean60) và chụp
ảnh Ma Sói (4 ảnh trong `r51/`), không quay một đêm Ma Sói đầy đủ.
Các điểm vòng 50 ghi nhận nhưng chưa sửa / chưa chứng minh lại bằng sự kiện thật:

- Né Laze: báo động "maxDiv 7.24" bị gạt là artefact của bộ lấy mẫu — chưa
  quay lại lúc chết vì tia để chứng minh.
- Giữ Vương Miện: một cú hất văng quá đà ~1,4u, ổn định sau ~150ms — ghi là
  "bounded, self-correcting" nhưng chưa sửa; người dùng vẫn có thể cảm thấy.
- Cướp Sao: 12 "teleport" là cú xô bay, chân lý nhảy tới 6u trong một tick,
  hình uốn về trong ~4 khung — chưa quay cận cảnh lúc sao bị ăn / bị xô.
- Người Que: 53 "glide" gạt là bay do hất; 1 lần hồi sinh ổn định sau 5 khung
  chứ không khớp ngay khung đầu; ghế lái chết sớm vì driver ngẫu nhiên chơi dở.
- Đá Bóng: một khung ảnh giấu ghế Phím 2 sau cột gôn — chỉ đối chiếu bằng số.
- Màn hình điện thoại của người chơi từ xa: bộ lấy mẫu bị đói vì tab nền treo
  (rAF suspend) — CHƯA kiểm được, vòng 50 đã nói thẳng.
- Các game còn lại (Xe Tăng, Đặt Bom, Thủ Thành, Đua Máy Bay, Căn Góc,
  Chung Một Thân, Đẩy Hộp, Chèo Thuyền, Đền Lửa & Nước, Ếch Ộp, Đố Vui,
  Cờ Cá Ngựa, Tiến Lên, Cờ Vua) chỉ có ảnh tĩnh, không có video lúc sự kiện
  diễn ra (chết, ăn, nổ, ghi bàn, chiếu hết...).

## Phạm vi vòng 52

21 game trong `GAMES` (`src/engine1.mjs`): do-vui, day-ra, ne-dan, cuop-sao,
giu-vuong-mien, xe-tank, dat-bom, ma-soi, ca-ngua, tien-len, co-vua,
dua-may-bay, chung-mot-than, day-hop, cheo-thuyen, thu-thanh, nguoi-que,
den-lua-nuoc, da-bong, ech-op, can-goc.

- Đẩy Ra: đã có clean60 (12/12 hồi sinh khớp) — chỉ kiểm điểm lại, không quay
  lại từ đầu trừ khi sửa gì chạm tới nó.
- Ma Sói: quay một đêm đầy đủ trên màn hình lớn + ghế bàn phím để phim hoá
  đúng 3 sửa chữa vòng 51 (chọn người, ảnh vai, gõ bàn luận).
- 19 game còn lại: mỗi game một video clean60 (không throttle, 60fps thật)
  + ảnh đã xem từng khung ở khoảnh khắc xấu nhất.

## Luật phương pháp (rút từ các vòng trước — không được phá)

1. Không bóp CPU khi quay; lắp video theo nhịp đồng hồ thật, 60fps thật.
   Video post5 (30fps + throttle 4×) đã bị người dùng chê đúng — không dùng
   lại kiểu đó làm bằng chứng.
2. Xem hết video từng khung TRƯỚC khi gửi — đã có lần gửi video chứa khung
   đóng băng gần 1 giây mà không tự thấy.
3. Kiểm bằng sự kiện thật, không chỉ vào game: phải kích hoạt đúng sự kiện
   (chết, hồi sinh, bị xô, ăn sao, nổ, ghi bàn...) rồi mới kết luận.
4. Chơi bằng phím có chủ đích như người chơi (đi, nhảy, giữ ép tường, chọn
   người), không dùng driver ngẫu nhiên rồi kết luận game sạch.
5. Môi trường quay sandbox tranh 1,5 CPU với game (sampler p90 41ms ở vòng 51)
   nên video vẫn không bằng trang thật — nói thẳng điều này, và phán quyết
   cuối vẫn là cảm giác trên máy người dùng.
6. Màn hình điện thoại người chơi từ xa phải quay ở tab foreground (rAF không
   bị treo), nếu không thì ghi rõ là chưa kiểm được, không suy diễn.

## Sự kiện phải kích hoạt cho từng game (checklist)

- day-ra: ngã khỏi sàn + hồi sinh tại chỗ (đã có clean60).
- ne-dan: chết vì tia thấp (nhảy trễ) + tia cao (đứng yên sai lúc).
- cuop-sao: sao bị người khác ăn ngay trước mặt; bị xô rơi sao.
- giu-vuong-mien: bị cướp vương miện; hất văng lúc giữ vương miện (đo overshoot).
- xe-tank: đạn nảy tường trúng mình; chết thành bóng ma 0.25; ngắm bằng chuột.
- dat-bom: giữ phím ép tường/khối 5 giây (rig-r50-wall); nổ dây chuyền.
- thu-thanh: slime lọt qua; xây/nâng tháp; boss.
- nguoi-que: nhặt vũ khí; bị đánh văng khỏi sàn + hồi sinh.
- da-bong: ghi bàn; bàn vàng; sút lên/xuống.
- dua-may-bay: qua cổng; dính mây giông; bắt kịp người dẫn đầu.
- can-goc: bắn phá địa hình; rơi hố mất máu.
- chung-mot-than: rẽ gấp với thân chung; va rào.
- day-hop: thùng kẹt góc + đặt lại; về đích.
- cheo-thuyen: chèo lệch nhịp rồi trúng nhịp; nước rút.
- den-lua-nuoc: giữ cổng cho nhau; về đúng cửa.
- ech-op: nuốt/vác nhau qua gai; chết vì gai/hố.
- do-vui: trả lời đúng/sai; câu nhân đôi; đổi hạng.
- ma-soi: một đêm đầy đủ — sói chọn mồi, tiên tri soi, bàn luận gõ trong
  panel, bỏ phiếu, chết lộ vai kèm ảnh.
- ca-ngua: thảy xúc xắc; đá ngựa; hai ngựa chồng thành chốt.
- tien-len: chặt heo; hết bài; phạt THỐI.
- co-vua: chiếu; nhập thành; phong cấp (đường điện thoại, vì màn hình lớn
  không có ô nhập nước đi theo thiết kế).

## Hồi quy sau sửa

Chạy đủ bộ như vòng 50/51 trước khi deploy: local-test, deep-drive,
discrim, laser, chess, hostile, probe-r47/r47b + rig riêng của vòng 52.
Deploy lên link thật, kiểm tra page byte-identical với bản đã rig.

## Không làm trong vòng này

- Không nhắc lại chuyện trả phí giọng đọc / Drive (người dùng đã chốt giữ
  miễn phí, và đã từ chối đăng nhập qua thẻ bảo mật).
- Không tự chọn game để cắt — chỉ sửa game người dùng nêu, chỉ xoá game
  người dùng chỉ đích danh.
- Không gửi video chưa tự xem hết.
