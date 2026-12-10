# Round 107 — Beacon đo máy thật + kiểm toán chậm toàn đường chơi (Half A + Half B)

Bối cảnh: sau Round 97–106 người dùng vẫn báo lag nặng ở MỌI game trên máy thật
(~144 Hz, Windows Chrome, laptop vừa), trong khi rig sandbox (SwiftShader,
rAF trần 60 Hz, DPR 1, composite ≈ 0) liên tục chứng nhận cải thiện mà máy
thật không cảm nhận được. Round này KHÔNG tuyên bố "hết lag". Việc của nó:
(1) dựng beacon đo khung hình trên chính máy người dùng để vòng sau sửa theo
số thật; (2) rà soát chậm toàn bộ đường chơi, chỉ sửa cái chứng minh được sai.
Trạng thái: CHƯA deploy, CHƯA commit (chờ lệnh). Engine/sim không đụng
(discrim xanh). Chỉ sửa `src/main.mjs`, `src/page.mjs`; `worker.mjs` do
`node build.mjs` sinh.

## 1. Beacon (Half A) — thiết kế

- Trang (`src/page.mjs`, bộ thu `PF`): `perfFrame(dt)` nhận delta mà
  `rafLoop` đã tính sẵn — một nhánh, một lần ghi vào ring buffer
  Float32Array(8192) cấp phát trước, vài bộ đếm; không cấp phát, không DOM,
  không đọc đồng hồ. `perfApply()` đếm mỗi lần áp view (localApply / poll /
  WS). `perfTick()` chạy trên timer 150 ms có sẵn của `tick()` quyết định
  vòng đời segment (bắt đầu/kết thúc trận, đổi chế độ, flush định kỳ ~30 s).
  Flush thêm khi trận kết thúc, khi tab ẩn (`visibilitychange`/`pagehide`).
  Gửi fire-and-forget `sendBeacon` → `POST /api/perf` (dự phòng fetch
  keepalive), bọc try/catch, không retry: beacon hỏng phải vô hình với game.
  Longtask qua `PerformanceObserver('longtask')` khi có; không có thì suy từ
  khoảng khung > 50 ms (`lt.src` ghi rõ nguồn).
- Máy chủ (`src/main.mjs`): `POST /api/perf` nhận một báo cáo, XÂY LẠI từ
  whitelist trường số/enum/chuỗi có trần (`perfSanitize`) — client lỗi hay
  độc không nhét được tên người chơi, mã phòng, token vào lưu trữ. Lưu mảng
  tối đa 200 báo cáo mới nhất, TTL 7 ngày, một khoá `perf:reports:v1` trong
  KV ROOMS có sẵn (một put mỗi flush, vài put mỗi trận — xa dưới hạn mức ghi
  free tier). Đọc-modify-ghi: hai client flush cùng lúc có thể mất một báo
  cáo; KV nhất quán cuối có thể trả danh sách cũ ~1 phút — chấp nhận được
  cho beacon chẩn đoán. Lỗi lưu trữ nuốt thành 204; rác trả 400.
- Đọc số: `GET /api/perf?limit=N` (mặc định 50, tối đa 200) trả
  `{ok, count, kv, reports}` cũ→mới. Không auth (app không có auth): endpoint
  lộ thống kê khung + hình dáng thiết bị (viewport, DPR, số lõi, chuỗi GPU,
  UA) — không có danh tính. Đây là đánh đổi đã biết, ghi rõ ở đây.
- Netmeter hiện thêm `· p99 Xms · tác vụ dài N` ở nhịp 500 ms có sẵn
  (percentile lấy mẫu phụ ≤1024 điểm, đo được ~10 µs/lần), nhãn tiếng Việt,
  không ghi DOM theo khung. Ảnh chụp đã xem: dòng meter đọc rõ trên sân.
- Hình dạng báo cáo (v1): `ts, build, seg, flush(periodic|end|hide), game,
  mode(local|host-run-host|host-run-remote|do-run-own-screen|controller),
  role, hr, seats, bots, winMs, frames, buf, ft{p50,p90,p99,max,mean,over50},
  fps, hz (ước lượng tần số quét từ p05 delta khung, snap về mức panel phổ
  biến), lt{src,n,ms}, apply{n,rate}, stalls, vw, vh, dpr, hc, dm, gl, ua`
  + `serverTs` máy chủ đóng. Phân loại host-run-remote dựa vào dấu
  `hrRemote=1` trang chủ nhà đóng lên view relay (view mirror vốn không có
  dấu hostRun) hoặc kết nối RTC đang sống.

### Kiểm chứng Half A trên rig (Half B chạy lại toàn bộ, có bằng chứng)

Rig `~/workspace/rig/server.mjs` cổng 8791, khởi động lại sau build;
puppeteer `~/workspace/boottest/probe107-beacon.mjs` + `probe107-beacon2.mjs`
(một browser/trang — trang nền headless không có rAF). `node --check` xanh:
mọi `src/*.mjs`, `worker.mjs`, và script trang trích từ HTML phục vụ thật
(586.170 ký tự, 0 backtick, 0 `${}`, 0 backslash, check xanh).

- Local (Đẩy Ra, 34 s, phím thật): flush `periodic` ở ~30 s + flush `end`
  khi thoát; fps 59,9, hz 60, p99 16,7, apply 16/s; longtask cấy 130–150 ms
  được observer bắt (lt n=1) và hiện trên netmeter.
- Host-run (chủ nhà + khách own-screen): hai báo cáo đúng chế độ
  `host-run-host` (fps 59,7, apply 14,6/s) và `host-run-remote` (59,3,
  apply 9,5/s, hr=1), p50/p99 16,7/16,8.
- DO-run (chặn engine.js ở trang chủ nhà) + tay cầm: `do-run-own-screen`
  host + player (fps ~57, apply ~9,4/s) và `controller` (57,9, 9,5/s).
- Overhead bộ thu: `perfFrame` 13 ns/khung (2 triệu lần gọi), `perfMeterText`
  ~10 µs ở nhịp 500 ms. ≈ 0 như yêu cầu.
- 0 lỗi trang trong mọi probe. Không tìm thấy khiếm khuyết Half A phải sửa;
  một lưu ý: số `frames` trong báo cáo periodic của probe bị phồng bởi chính
  vòng đo overhead của probe (2 triệu lần gọi tay) — artefact của probe,
  không phải lỗi bộ thu.

## 2. Bản đồ nhịp (cadence map) — đọc mã từng đường

Nhịp tồn tại đồng thời: sim 60 Hz (1/60 s, trong trang ở local/host-run,
trong DO ở DO-run); rAF theo panel (60/144 Hz); áp view local tối đa
1/50 ms (20/s, cổng `_applyAt`, phase đổi thì ngay); `liveFeed` neo dày mỗi
khung đã step; `hrPump` đẩy view khách tối đa 1/75 ms + beat 1 s, kéo input
HTTP 120 ms (1 s khi WS sống hoặc push đang chảy); poll HTTP 120 ms trong
trận khi WS chết (cổng 150 ms), safety-net 900 ms khi WS sống, 800 ms nền;
tick pump host→DO 30 ms (chặn <30 ms, bỏ qua nếu state vừa đến <25 ms);
alarm DO dự phòng 250 ms khi có người lái, 62,5 ms khi không; `tick()` UI
150 ms; netmeter 500 ms; versionCheck mỗi 200 tick (~30 s); watchdog trong
tick. Nội suy: người khác/bot trễ một tick sim (16,7 ms) ở local/host-page,
bộ đệm 75–160 ms ở đường mạng (sizing theo p90 khoảng push, glide ≤2 ms/
khung); nhân vật của mình: dự đoán tích phân (7 game PRED) hoặc trễ 12 ms
ngoài vòng (OWN_DELAY); đạn trễ tối đa 25 ms.

Chỗ nhịp đập nhau / đập với panel 144 Hz:

- Sim 60 Hz vs rAF 144 Hz: 2,4 khung/step — nội suy một-tick che được, nhưng
  mọi chi phí theo-khung (rafLoop, cvFlush, clear+composite canvas) nhân
  2,4× so với rig 60 Hz. Đây là hệ số rig không bao giờ thấy.
- Áp view 50 ms vs đẩy khách 75 ms: phách 150 ms; khách nhận view ở nhịp
  75 ms nhưng neo chỉ mới ở nhịp áp 50 ms của chủ nhà.
- Glide độ trễ render từng chạy MỘT LẦN MỖI MOVER mỗi khung (lỗi, đã sửa —
  mục 4): độ trễ bước ~2 ms × số mover/khung thay vì ≤2 ms/khung, và mover
  đầu/cuối vòng lặp render ở hai độ trễ khác nhau trong cùng một khung.
- Apply đo thật trên rig (đường HTTP, rig không có WS): local 11,6–16/s,
  host-run-host 14,6/s, remote/DO/controller ~9,3–9,6/s — dưới trần thiết kế
  (20/13,3/s) vì cổng 50/75 ms chỉ được kiểm khi khung/timer chạy; trên máy
  yếu khung thưa thì apply thưa theo, neo già đi đúng lúc máy đã chậm.

Độ trễ input→photon ước lượng từ mã (chưa gồm composite/màn hình thật):

- Local/host-run-host, nhân vật mình (PRED): phím → trạng thái pad ngay →
  khung rAF kế tích phân dự đoán: ≤6,9 ms ở 144 Hz (≤16,7 ở 60) + 1 khung
  trình bày. Ngoài PRED: trễ 12 ms + ngoại suy neo (chính xác giữa tick).
- Local, người khác/bot: chậm hơn sự thật ~16,7 ms (một tick) + 1 khung —
  mượt nhưng trễ cố định.
- Host-run-remote: input RTC/WS → step sim kế của chủ nhà ≤16,7 ms → cổng
  đẩy ≤75 ms → mạng → áp+render; nhân vật mình được dự đoán tại chỗ nên
  cảm giác phím ~1 khung, người khác qua bộ đệm 75–160 ms. Trường hợp xấu
  input→mắt người khác ≈ 75 (cổng) + 75–160 (bộ đệm) + mạng.
- DO-run own-screen: pad WS → DO advance (pump 30 ms của chủ nhà hoặc alarm)
  → broadcast; mình dự đoán tại chỗ, người khác bộ đệm 75–160 ms.
- Tay cầm: pad gửi ngay theo sự kiện (RTC ưu tiên, WS, HTTP dự phòng);
  không render thế giới; đĩa chạm vẽ ngay tại chỗ.

## 3. Đo lại đường xấu nhất ở throttle ×10 (1920×1080, SwiftShader)

`probe107-x10.mjs` (số từ chính báo cáo beacon) + `probe107-attr.mjs`
(wrap hàm + mutation + longtask). Cảnh báo: sandbox 1,5 CPU dùng chung,
nhiều browser tranh nhau; số tuyệt đối chỉ để xếp hạng, không phải máy thật.

- Local Đẩy Ra ×10: 39,4 fps, p90 33,4, p99 83,3, longtask 14 (2.292 ms),
  apply 12,3/s. Attribution: rafLoop 234 ms/s, cvFlush 95, cvDrawMover 76,
  localApply 48, liveFeed 22, patchPositions 21, moveEl 19 (ms/s, đã gồm
  lạm phát của wrap + chờ throttle).
- Host-run host ×10 (khách không throttle): chủ nhà 11,0 fps, p50 83,3,
  p99 500, longtask 141 (13.694 ms/21 s), apply 7,7/s; khách 40,1 fps
  (cũng bị tranh CPU). Attribution chủ nhà: localTick 223, hrPump 159
  (buildView từng ghế + stringify + gửi mỗi 75 ms, nằm TRONG callback rAF),
  cvFlush 58, localApply 51 ms/s.
- DO-run own ×10: trang own 8,4 fps, p50 100, p99 416, longtask 153
  (16.039 ms), apply 4,7/s. Attribution: cvFlush 86–110, patchPositions 41,
  poll 51 (áp view qua HTTP trên rig), arenaFX 13 ms/s.
- Local Thủ Thành ×10: 6,8–8,9 fps — nặng nhất trong các cảnh đo; cvFlush
  ~110, localApply ~80, patchPositions ~55 ms/s; mutation vẫn thấp
  (7–8/s) — chi phí là JS+canvas, không phải DOM churn.
- Mutation DOM mọi cảnh: 0–8/s. Âm thanh: node WebAudio tạo theo sự kiện
  (beep/toneDrop/noiseBurst), không theo khung. Animation CSS vô hạn trong
  trận: chỉ bombPulse (Đặt Bom). Netmeter/timer: rẻ, đã đo.

## 4. Sửa chữa đã chứng minh (trước/sau)

1. **Đưa tính độ trễ render ra khỏi vòng mover** (`rafLoop`): trước đây
   `freshGaps` + percentile slice/sort chạy MỖI MOVER MỖI KHUNG và glide
   ≤2 ms/khung bị nhân theo số mover (lỗi ngữ nghĩa, mục 2). Nay tính một
   lần/khung trước vòng lặp; local/host-page snap một tick và không đọc lịch
   sử mạng như cũ; toàn bộ chú thích lý do Round 32/52/57/73/97 giữ nguyên
   tại chỗ nội suy. Trước/sau (attribution ×10, 12 s): freshGaps
   local 2.080→21 lần gọi, host-run-host 528→19, DO-own 407→116 (≈ số khung
   + netmeter); microbench một lần tính 19–39 µs ở ×10 (≈2–4 µs không
   throttle) × mover × tần số quét là phần bị xoá. FPS ×10 nhiễu do tranh
   CPU dùng chung — không tuyên bố tăng fps từ số này.
2. **`ownMover` bỏ regex**: parse tiền tố chuỗi thay `RegExp.exec`, chạy mỗi
   mover mỗi khung (7.111 lần/12 s attribution local ×10). Cùng ngữ nghĩa
   (ablob/aplane/achar/afrog-<seat>, sharedblob).
3. **Cache pad giải mã của khách** trong `predPadFor`: object pad mới mỗi
   lần gọi mỗi khung → cache theo ghế, chỉ giải mã lại khi bitmask đổi.
   Caller chỉ đọc.

Không sửa đoán những thứ chỉ beacon máy thật mới kết luận được (mục 5).

## 5. Giả thuyết chờ dữ liệu beacon (KHÔNG sửa đoán)

1. **Composite/clear canvas ở 144 Hz + DPR**: canvas mover phủ sân + bleed,
   backing = (sân+72)×(sân+112) × min(DPR,2) × scale; clear+composite mỗi
   rAF. Ở 1920×1080, DPR 1,25–2, đó là ~3–7 Mpx/khung × 144 khung/s trên
   iGPU vừa. Governor chất lượng chỉ hạ scale khi draw JS ≥8 ms và khung
   chậm >25 ms — chi phí composite GPU không nằm trong drawMs, và render
   60 fps trên panel 144 Hz (gap 16,7 ms) không bao giờ bị coi là "chậm".
   Beacon kết luận: `hz`≈144 + `dpr`>1 + fps≈60 nhưng p99 cao / longtask
   nhiều → đây là thủ phạm chính; hướng sửa khi đó: trần DPR thấp hơn,
   governor nhìn cả gap so với hz, hoặc vẽ canvas cách khung ở >90 Hz.
2. **Longtask từ áp view** (buildView+render+patchPositions ở nhịp 50 ms
   local / mỗi push mạng): beacon `lt.n/ms` cao trong khi fps trung bình
   khá → giật do tác vụ dài, không phải thiếu fps. Rig ×10 cho thấy
   localApply+patchPositions là khối JS lớn thứ hai sau canvas.
3. **hrPump trong callback rAF của chủ nhà**: khi chơi với bạn bè, chủ nhà
   gánh buildView+stringify mỗi 75 ms ngay trong khung. Beacon mode
   host-run-host so với local cùng game sẽ lộ phần này.
4. **Apply thưa trên máy yếu** (neo già): `apply.rate` thấp hơn hẳn trần
   20/13,3/… trong khi fps còn khá → cổng theo-khung đang bỏ nhịp.
5. **Độ trễ bộ đệm người khác 75–160 ms** cảm nhận như "lag" dù fps đẹp:
   beacon không đo trực tiếp; suy từ mode + apply.rate + nhịp push. Chỉ
   chỉnh khi số khung đã đẹp mà người dùng vẫn chê.

## 6. Cổng kiểm tra

Toàn bộ xanh: local-test (706), discrim (mục tiêu vật lý giữ nguyên),
hostile (125), hostrun (39), rtc (39), ack (68), spectator-sweep (1.714),
telemetry (45), caro/chess/ctu/hum/oaq/laser, edge-carry (20 — lần này
xanh ngay). deep-drive (588) và spectator-check (108): lần chạy đầu trong
battery mỗi cái lỗi một assert tiến-lên theo đồng hồ thật; chạy lại 2 lần
liên tiếp đều xanh, cây sạch (stash) cũng xanh — ghi nhận là flaky thời
gian, không loại trừ tuyệt đối tương tác, nhưng mã trang không được các
test này thực thi và thay đổi main chỉ thêm endpoint. Chơi phím thật sau
sửa: Đẩy Ra + Thủ Thành local ×10, host-run, DO-own — 0 lỗi trang, ảnh
chụp sân/netmeter đã xem, hình ảnh nguyên vẹn.

## Bị quên / Chưa kiểm chứng được

- **Chưa deploy, chưa commit** — beacon chưa có trên link thật; chưa có một
  báo cáo nào từ máy người dùng. Mọi kết luận về máy thật đều chờ dữ liệu đó.
- Tần số quét thật, DPR thật, GPU thật của máy người dùng: chưa biết, beacon
  sẽ cho (`hz/dpr/gl/vw/vh/hc/dm`).
- Composite GPU, vsync 144 Hz, cảm giác phím trên máy thật: sandbox không
  đo được (SwiftShader, trần 60 Hz, DPR 1).
- Đường WS thật (production) không chạy trên rig (rig HTTP thuần): nhịp
  apply/push production suy từ mã, chưa đo trực tiếp; RTC thật giữa hai máy
  cũng chưa đo trong vòng này.
- Tay cầm điện thoại thật (chạm, rung, nghiêng máy): chỉ đo trang controller
  trên desktop rig.
- deep-drive/spectator flaky một lần (mục 6) — chưa truy đến gốc rễ flake.
- Endpoint `GET /api/perf` không auth lộ thống kê thiết bị (đã nêu mục 1) —
  nếu muốn khoá, cần quyết định riêng.
- Thủ Thành ×10 nặng nhất trong các cảnh đo nhưng chưa attribution riêng
  theo từng hệ con (slime/shell/tháp) ngoài mức hàm.
