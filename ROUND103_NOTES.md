# ROUND 103 — Đóng 3 mục còn mở của Vòng 102

Cây nguồn: build `d2804bffe5` (Vòng 102, đang live) → build `5dd53b5679` sau sửa đổi duy nhất của vòng này.
**Chưa deploy, chưa commit** — chờ duyệt. Rig cục bộ: `~/workspace/rig` cổng 8791.
Hồ sơ máy yếu dùng xuyên suốt: SwiftShader + throttle CPU 4×, viewport 1920×1017 (mục 2) / cửa sổ 12 s của probe101 (mục 1).

---

## Mục 1 — Đuôi longtask ở Đua Máy Bay + Đá Bóng (chơi local, máy yếu): KHÔNG sửa code — đuôi của Đá Bóng đã truy được nguồn (chuyển pha ghi bàn), đuôi của Đua Máy Bay không tái hiện

### Trước (build d2804bffe5, probe101, local, ghế 2 + 3 bot 'kho', 12 s × 3 lượt mỗi game)

| Game | Lượt | Longtask | Max (ms) | Tổng (ms) | Lệch đồng bộ ghế mình med/p90 | Lệch bot p90 |
|---|---|---|---|---|---|---|
| dua-may-bay | 1 | 0 | – | 0 | 0.141 / 0.182 | 0.199–0.235 |
| dua-may-bay | 2 | 0 | – | 0 | 0.151 / 0.195 | (cùng dải) |
| dua-may-bay | 3 | 0 | – | 0 | 0.148 / 0.189 | (cùng dải) |
| da-bong | 1 | 0 | – | 0 | 0.070 / 0.151 | (cùng dải) |
| da-bong | 2 | 0 | – | 0 | 0.039 / 0.177 | (cùng dải) |
| da-bong | 3 | 0 | – | 0 | 0.035 / 0.159 | (cùng dải) |

Số của audit 101 (5 longtask ~165 ms ở fly, 5 ~188 ms ở soccer trong 12 s) **không tái hiện ở cả 6 lượt** — khớp với kết luận Vòng 102: số longtask trên CPU sandbox dùng chung dao động 0–7 giữa các lượt của cùng một build.

### Cửa sổ dài + truy nguồn (probe103-long 24 s, probe103-attr 30–60 s, bọc render/patchPositions/cvFlush/rafLoop/localTick/advance)

- **Đua Máy Bay, 24 s:** 1 longtask ×73 ms @6189 ms; advance max 22.3 ms đúng một lần; không trùng sự kiện nào của game. Lượt attr 30 s: 568 render, **0 rebuild, 0 longtask**, rafLoop chậm nhất 17.2 ms. Qua cổng không đổi viewSig → không rebuild. → Đuôi của audit là nhiễu phiên/harness, không phải sink trong code.
- **Đá Bóng, 24 s:** 4 longtask 92/115/104/117 ms @9888/12404/12521/20128 ms. Sự kiện: ghi bàn @10023 ms, bóng về giữa sân @12629 ms — **3 longtask đầu cụm đúng vào hai chuyển pha ghi bàn → đá lại**; cái @20128 ms không có sự kiện pha nào được ghi.
- **Đá Bóng, attr 60 s (1 bàn thắng):** tại khung ghi bàn: render **27.8 ms kèm rebuild toàn trang** (app HTML 6320 ký tự), localTick 30.7 ms, rafLoop **73.4 ms**, cvFlush 41 ms ở khung kế; longtask 107/85/50 ms cụm quanh đó. Tại khung đá lại: render 17.3 ms rebuild, rafLoop 60.3 ms, cvFlush 40.8 ms; longtask 101/86 ms. Cả 60 s chỉ có **2 rebuild** (vào/ra pha 'goal'). Lượt 30 s không bàn thắng: 553 render, 0 rebuild, longtask chỉ 64 ms lúc khởi động + 70 ms @6202 ms.
- **Cơ chế** (`src/page.mjs`): `render()` (dòng 4775) dựng lại toàn bộ `app.innerHTML` mỗi khi `viewSig(v)` đổi và có reflow cưỡng bức (`void app.offsetWidth` + gắn lại class 'vin'). Sau rebuild, `cvFlush` (5839) dọn canvas cha đã chết, `cvParentEntry` (5792) tạo canvas MỚI cho `#afield` mới, `cvDescribe` (5506) đọc lại hàng loạt `getBoundingClientRect()` trên DOM vừa dựng. Chuyển pha ghi bàn của Đá Bóng xếp chồng rebuild (~28 ms) + đỉnh cvFlush/rafLoop (41–73 ms) thành cụm 2–3 longtask/bàn thắng. Con số 188 ms của audit không tái hiện; cụm đo được là 85–117 ms.

### Quyết định

Không sửa code cho mục này. Lý do: (a) Đua Máy Bay — không có gì để sửa, số audit không tái hiện qua 3 lượt + 2 cửa sổ dài; (b) Đá Bóng — thuốc chữa (tránh rebuild toàn trang khi đổi pha trong trận / giữ canvas qua rebuild) là thay đổi kiến trúc, chạm đúng đường hình học cvDescribe mà Mục 2 vừa kiểm chứng ở vòng này; cắt vội một cụm 85–117 ms chỉ xảy ra lúc ghi bàn là đánh đổi rủi ro cao lấy lợi nhỏ. Ghi nhận thành phát hiện có số đo, để vòng sau quyết định riêng nếu muốn xử lý.

### Sau (kiểm tra điểm sau sửa đổi của Mục 2, cùng hồ sơ, 12 s × 1 lượt)

| Game | Longtask | Max (ms) | Tổng (ms) | Ghế mình med/p90 | Bot p90 |
|---|---|---|---|---|---|
| dua-may-bay | 1 | 57 | 57 | 0.145 / 0.229 | 0.221–0.240 |
| da-bong | 3 | 153 | 265 | 0.062 / 0.159 | 0.138–0.171 |

Độ lệch đồng bộ giữ nguyên dải trước; longtask vẫn trong dải nhiễu/cụm-chuyển-pha đã ghi. Sửa đổi của Mục 2 (chỉ thêm một `classList.contains` mỗi mover mỗi khung) không làm regress.

Dữ liệu thô: `~/workspace/nay-party-shots/r103/item1-before-{fly,soccer}-run{1,2,3}.json`, `item1-long24a-*.json`, `item1-attr{1,2}-*.json`, `item1-after-*.json`.

---

## Mục 2 — Soi mắt phép sửa fieldRectOf (Vòng 102) trên cả 25 game: ĐẠT 25/25 host + 16/16 màn hình riêng; tìm và sửa 1 lỗi thật (nhân vật vẽ 2 lần ở Giữ Vương Miện)

Cách làm: `probe103-shots.mjs` — phòng host-run (host + 1 người chơi từ xa 'Own103' xem màn hình riêng), ghế 2 + bot 'kho' (game 2 người: 1 bot), chụp giữa ván ở 1920×1017. Ảnh: `~/workspace/nay-party-shots/r103/game-<id>-host.png` và `game-<id>-own.png` (41 ảnh). Mọi ảnh đều do chính người làm vòng này xem.

### Bảng verdict từng game (host / own)

| Game | Host | Own | Ghi chú |
|---|---|---|---|
| day-ra | ĐẠT | ĐẠT | Nhân vật đứng đúng trên mặt sàn tròn |
| cuop-sao | ĐẠT | ĐẠT | Blob đúng vị trí sao/nền |
| ne-dan | ĐẠT | ĐẠT | Tường laze quét đúng, blob đúng chỗ |
| giu-vuong-mien | **LỖI → ĐÃ SỬA** | **LỖI → ĐÃ SỬA** | Xem mục riêng bên dưới |
| xe-tank | ĐẠT | ĐẠT | Sprite tăng là hình chiếu cạnh xoay sẵn — không phải lệch |
| dat-bom | ĐẠT | ĐẠT* | Host: blob/bom đúng ô lưới. *Own: tràn dọc (mục "phát hiện sẵn có") |
| ma-soi | ĐẠT | — | Game không thuộc 16 game thời gian thực |
| ca-ngua | ĐẠT | — | Ngựa giữa ô chuồng |
| tien-len | ĐẠT | — | Nhãn "Máy vừa đánh" bị quạt bài che một phần — lớp hiển thị sẵn có |
| co-vua | ĐẠT | — | Quân giữa ô |
| co-caro | ĐẠT (một phần) | — | Hình học bàn đã kiểm; chưa có nước đi nào trong ảnh (phím giữ không tác dụng ở caro) — quân caro là nội dung ô (div), không phải mover của fieldRectOf nên không bị ảnh hưởng |
| o-an-quan | ĐẠT | — | Sỏi giữa ô, tượng quan giữa ô quan |
| co-hum | ĐẠT | — | 16 lính đúng giao điểm, hùm đúng đỉnh thoi |
| chieu-tuong | ĐẠT | — | Quân đúng điểm lưới |
| dua-may-bay | ĐẠT | ĐẠT* | Host: máy bay/thẻ tên trùng vị trí; cắt ở mép sân là theo thiết kế. *Own: mover chỉ là thẻ tên, không có sprite máy bay (mục "phát hiện sẵn có") |
| chung-mot-than | ĐẠT | ĐẠT | Quả bóng chung đúng vị trí |
| day-hop | ĐẠT | ĐẠT | Hộp đúng trên bệ; nhãn "ĐÍCH" bị tranh nền che một nửa — mỹ thuật sẵn có |
| cheo-thuyen | ĐẠT | ĐẠT | Thanh tiến trình chồng nhãn nhẹ, đọc được — sẵn có. Own là nút CHÈO theo thiết kế |
| thu-thanh | ĐẠT | ĐẠT | Nhân vật/slime đúng nền |
| nguoi-que | ĐẠT | ĐẠT | Chân đúng mặt bệ; ảnh own chụp lúc nhân vật bị đánh văng đang rơi — không phải lệch |
| den-lua-nuoc | ĐẠT | ĐẠT | Đế nhân vật đúng mặt bệ; own dùng hình orb đơn giản theo thiết kế màn hình riêng |
| da-bong | ĐẠT | ĐẠT* | Host: chân đúng vạch sân, gôn thẳng hàng. *Own: tràn dọc (bên dưới) |
| ech-op | ĐẠT | ĐẠT | Ếch đúng mặt đất/bề mặt lá sen. Phải bấm nút "Bắt đầu chơi" thật trên thẻ hướng dẫn mới vào ván (xem ghi chú quy trình) |
| can-goc | ĐẠT | ĐẠT | Pháo đúng đường địa hình, quỹ đạo xuất phát từ miệng nòng |

Không game nào bị phép dời ~5 px làm lệch/cắt/tràn thêm. Mọi mover ngồi đúng neo gameplay của chúng.

### Lỗi thật tìm được: Giữ Vương Miện vẽ mỗi nhân vật HAI lần

- Ảnh host + own: mọi ghế LOCAL hiện 2 lần ở 2 vị trí khác nhau (9 nhân vật cho 5 ghế); ghế từ xa hiện đúng 1 lần.
- Truy nguồn (`probe103-dup.mjs`, dữ kiện `dup-crown.json`): `ablobCount = 5` (mô phỏng chỉ có 1), vị trí blob gương và view trùng nhau; cả 5 ablob đều `_cvReady = true` nhưng class đúng `"ablob"` — **thiếu class `cvhide`** nên bản sao DOM không bị ẩn trong khi canvas vẫn vẽ.
- Gốc rễ: `cvRefreshReady` (`src/page.mjs`, ~dòng 5593) chỉ thêm `cvhide` ở chuyển trạng thái chưa-sẵn-sàng → sẵn-sàng, nhưng `patchAttrs` ghi đè `className` toàn bộ cho class trạng thái, xoá mất `cvhide`: crown dòng 6741 `nn.className = 'ablob' + (holder…)` chạy MỖI lần apply (không guard); temple dòng 6639 (achar 'home', có guard đổi `_cl`) và ech-op dòng 6681 (afrog đổi trạng thái, có guard `dataset.st`) cùng khiếm khuyết ở tần suất thấp hơn.
- Ẩn bản sao DOM không mất gì về hình: `.ablob.holder svg { filter: none }` chỉ là ngoại lệ filter; hình vương miện là mover DOM riêng `acrown`, không bị canvas che.

### Sửa (thay đổi code DUY NHẤT của Vòng 103)

Trong `cvRefreshReady`: khẳng định lại class mỗi lượt thay vì chỉ khi chuyển trạng thái —
`if (ready) { e._cvReady = true; if (e.el.classList && !e.el.classList.contains('cvhide')) e.el.classList.add('cvhide'); }` kèm comment "Round 103". `cvRefreshReady` được gọi mỗi khung từ `cvDraw` (~dòng 5862) nên class bị xoá được khôi phục trước lần vẽ kế.

Kiểm chứng sau sửa (build `5dd53b5679`): probe dup — cả 5 ablob đều mang `cvhide` (`ablob cvhide`, `ablob pose-r2 cvhide`, `ablob holder cvhide`…); chụp lại crown host + own: đúng 5 nhân vật, mỗi cái 1 thẻ tên, vương miện đội trên đầu người giữ. Chụp lại den-lua-nuoc host + own: không vẽ đôi. Diff: `src/page.mjs` +12/−2 dòng (worker.mjs là bản lắp lại).

### Phát hiện sẵn có (KHÔNG do phép dời của Vòng 102, KHÔNG sửa ở vòng này — để vòng sau quyết)

1. **Màn hình riêng của Đua Máy Bay: máy bay chỉ là thẻ tên, không có sprite.** Trang từ xa không có phần tử `.aplane` nào; `pfieldHTML` (bộ dựng sân riêng, ~dòng 7149–7157) cho fly dùng bản sao orb mặc định `orbSVG(p.color, 62)` (fly không nằm trong danh sách blobArt của nó); `cvDescribe` cho kind 'blob' không thấy cấu trúc orbwrap/bighead → descriptor không có raster/img → `cvRefreshReady` coi như sẵn sàng ("thẻ tên là toàn bộ mover") → bản sao DOM bị ẩn, canvas chỉ vẽ thẻ tên. **Vị trí vẫn đúng** (thẻ ghế 5 kiểm chứng tại đúng tọa độ PX/PY của nó, thẻ nổi ~60 px trên điểm neo như thiết kế). Host vẽ máy bay đúng qua `.aplane` + planeArt. Dữ kiện: `probe103-planes.mjs`, ảnh `diag-fly-own.png`.
2. **Màn hình riêng tràn dọc ở 1920×1017** với da-bong và dat-bom: sân riêng khớp chiều ngang nên cao hơn khung nhìn (sân fly đo 1882×1058.6, canvas 1944×1161) — thân cầu thủ/bóng và hàng mê cung dưới + người chơi hồng nằm dưới nếp gấp. Host letterbox đúng. CSS kích thước sân không bị Vòng 102 chạm vào → tính chất sẵn có của bề mặt own (vốn chủ yếu là bề mặt điện thoại). Ở ech-op và den-lua-nuoc own cũng hơi cắt mép dưới cùng họ này.

### Ghi chú quy trình (ech-op)

Lượt chụp đầu để ech-op kẹt ở thẻ hướng dẫn: phòng có 5 người trong khi ech-op tối đa 4 — `startGame` trả lỗi đúng ("Ếch Ộp Phiêu Lưu chỉ chơi được tối đa 4 người chơi…", kiểm chứng bằng `probe103-frogdbg2.mjs`: 5 người → `ok:false` kèm thông báo; 4 và 2 người → vào countdown). Chụp lại bằng `probe103-frog.mjs`: phòng 4 người + bấm nút "Bắt đầu chơi" THẬT đã render (data-cmd="guideStart") → phase 'frog' trên cả hai trang. Không phải lỗi sản phẩm.

---

## Mục 3 — Nhãn vòng của Đẩy Ra ở chế độ host-run qua vòng 1: ĐẠT trên cả hai bề mặt

Cách làm (`probe103-item3.mjs`, phòng 888058): host (ghế local 2, thụ động) + 1 khách từ xa Own103 (thụ động) → host-run thật (`hostRun: true` trên trang host). Không ai đẩy ai → vòng 1 **hoà** ở mốc 22 s và chơi lại — đúng trigger gốc của lỗi "Vòng 11/1".

Kết quả ở đầu vòng 2 (phase countdown):

| Bề mặt | Nhãn đọc được | round / target |
|---|---|---|
| Host | "Vòng 2 · thắng 5 vòng là thắng trận" | 2 / 5 |
| Khách từ xa | "Vòng 2 · thắng 5 vòng là thắng trận" | 2 / 5 |

Ảnh bằng chứng (đã xem): `item3-dayra-round2-host.png` — nhãn nằm trên số đếm ngược "2 · Chuẩn bị…", footer ghi "VÁN CHẠY TRÊN MÁY NÀY — bạn bè nối qua mạng"; `item3-dayra-round2-remote.png` — tiêu đề "Đẩy Ra Khỏi Sàn" + cùng nhãn + đếm ngược. Phép sửa roundLabel của Vòng 102 (trước đây chỉ kiểm ở local) nay đã kiểm ở host-run trên cả hai bề mặt.

---

## Bộ kiểm tra (build 5dd53b5679, sau sửa đổi)

| Bộ | Kết quả |
|---|---|
| local-test | ĐẠT — 706 assertions |
| deep-drive | ĐẠT — 588 checks, 0 failures |
| discrim-check | ĐẠT (gồm temple apex 3.19/3.20, air 1750 ms, dx 5.160) |
| hostile-check | ĐẠT — 125 |
| hostrun-check | ĐẠT — 39 |
| rtc-check | ĐẠT — 39 |
| ack-check | ĐẠT — 68 |
| spectator-check | ĐẠT — 108 |
| spectator-sweep-check | ĐẠT — 1714, 27 checkpoints / 25 games |
| telemetry-check | ĐẠT — 45 |
| telemetry-verify-check | ĐẠT — 56 |
| edge-carry-check | ĐẠT — 20 |
| Per-game: caro / chess / ctu / hum / oaq / laser | ĐẠT — 34 / 21 / 32 / 23 / 27 / 21 |
| node --check | ĐẠT — `src/page.mjs`, `worker.mjs`, và script nhúng trích từ trang rig phục vụ thật (541,603 byte) |

Không bộ nào cần chạy lại vì flake ở vòng này.

---

## Bị quên / Chưa kiểm chứng được

- **Cảm giác trên máy của người dùng + hành vi 144 Hz + độ lớn trên mạng thật**: vẫn là phán quyết của người dùng. Sandbox rAF bị khóa 60 Hz; rig không có làn WebSocket; sandbox rớt UDP (không chứng minh được WebRTC thật). Vòng này không tuyên bố gì về ba thứ đó.
- **Cụm longtask lúc ghi bàn của Đá Bóng (85–117 ms/bàn thắng, máy yếu)**: đã truy nguồn và ghi số, **chưa xử lý** — thuốc chữa là thay đổi kiến trúc render/canvas, cần quyết định riêng. Cái longtask 153 ms ở lượt kiểm sau-sửa cũng thuộc họ này/khung nhiễu đã ghi, chưa tách riêng được từng cái.
- **Hai phát hiện sẵn có ở Mục 2 chưa sửa**: (1) mover Đua Máy Bay ở màn hình riêng chỉ có thẻ tên, không sprite máy bay; (2) sân riêng tràn dọc ở 1920×1017 (da-bong, dat-bom rõ nhất; ech-op, den-lua-nuoc nhẹ). Cả hai có trước Vòng 102, ngoài phạm vi 3 mục đã duyệt.
- **Cờ Caro**: ảnh host chưa có nước đi nào (probe giữ phím không tạo nước ở caro; quân là nội dung ô nên fieldRectOf không chạm tới) — hình học bàn + ô đã kiểm, vị trí quân sau khi đặt chưa được chụp ở vòng này.
- **Temple 'home' và frog đổi trạng thái**: cùng khiếm khuyết className như crown và được cùng một sửa đổi bao phủ theo cấu trúc (cvRefreshReady chạy mỗi khung), nhưng chưa chụp được khoảnh khắc một nhân vật temple về đích / ếch đổi trạng thái để xác nhận bằng mắt như crown.
- **Ếch Ộp**: 4 người chơi nhưng chỉ thấy 3 con ếch riêng trong ảnh host — nhất quán với cơ chế nuốt/vác nhau của game (ếch trong bụng không vẽ riêng) hoặc trùng vị trí xuất phát; chưa tách bạch được hai khả năng, và đây không phải lỗi lệch vị trí.
- Chưa deploy, chưa commit (theo lệnh của vòng). Chưa kiểm trên link thật — vòng này toàn bộ chạy trên rig cục bộ.
