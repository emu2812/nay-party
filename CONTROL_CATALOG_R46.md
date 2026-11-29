# Catalogue điều khiển Nảy Party — Vòng 46

Kiểm kê tĩnh toàn bộ "lời hứa điều khiển" tới người chơi trên 4 bề mặt (màn hình lớn/web máy tính, web điện thoại, APK tay cầm, panel trong game) đối chiếu với engine (src/engine1.mjs + src/engine2.mjs — mọi lần đọc pad đều nằm ở engine2.mjs; engine1.mjs không đọc `g.pad`).

Nguồn trích dẫn:
- `GUIDE` và `GAME_CTL`: src/page.mjs dòng 1650–1700.
- Pad web điện thoại: `PAD_SPEC` (page.mjs ~5275), `abtnsHTML` / `moveHTML` / `lrHTML` / `discHTML`, và các panel trong `phonePanelHTML` (~4490–4840).
- Panel ghế phím (màn hình lớn): `lkPanelBody` (~5799–5874), `lkLocalizeKeys` (~5898).
- APK: ~/workspace/nay-party-android/src/com/nayparty/controller/MainActivity.java, `gameScreen` dispatch ~2465.
- Engine: các hàm tick/intent và `playerAction` (engine2.mjs ~6345).

## Lớp plumbing dùng chung (điều kiện để hiểu các "khẳng định phím")

- **Pad chuẩn**: 8 bit `{u,d,l,r,a,b,x,y}`. Mọi bề mặt (bàn phím ghế local, pad web điện thoại, APK) đều gửi cùng định dạng này qua action `pad`.
- **Ghế phím trên màn hình lớn (LK)**: 4 sơ đồ phím (LK_SCHEMES): WASD {A=F, B=G, X=Q, Y=E}, Mũi tên {A=X, B=Z, X=C, Y=V}, Numpad {A=0, B=Enter, X=7, Y=9}, IJKL {A=O, B=P, X=U, Y=;}. Panel ghế phím dùng `lkLocalizeKeys` để dịch "phím A/B/X/Y" thành phím thật của ghế đó. Màn hình hướng dẫn (guideHTML) in thêm một dòng sơ đồ phím thật cho từng ghế local.
- **Người chơi web điện thoại dùng bàn phím vật lý (KB_MAP)**: W/↑=u, S/↓=d, A/←=l, D/→=r, F/,=a, G/.=b, Q/M=x, E//=y; lớp `pkTranslate` dịch thêm: do-vui (a/b/x/y → đáp án 0–3), cheo-thuyen (a → action `tap`), ca-ngua (a → action `roll`).
- **Chuột trên màn hình lớn (host)**: click trái vào sân = pad A của ghế local đầu tiên, click phải = pad B (mọi game). Riêng can-goc: di chuột = action `setAim`; riêng xe-tank/thu-thanh: di chuột = action `aim` (ngắm nòng theo con trỏ). GUIDE chỉ khai `mouse:` cho đúng 5 game: xe-tank, dat-bom, thu-thanh, nguoi-que, can-goc.
- **Game rời rạc** (do-vui, ma-soi, ca-ngua, tien-len, co-vua, cheo-thuyen): engine KHÔNG đọc bit pad nào; chỉ đọc các action (`answer`, `wolfVote/wolfGuard/wolfSeer/wolfWitch/wolfShoot/vote/chat`, `roll`, `move`, `play/pass`, `chessMove`, `tap`). Mọi khẳng định "phím A/Y/↑↓" cho các game này sống ở lớp dịch của trang (lkTranslate / lkOptions / lkTienLenKey), không phải engine.

---

## 1. day-ra — Đẩy Ra Khỏi Sàn

**GUIDE**
- kb: `D-Pad: di chuyển · A: xô đối thủ văng xa (có hồi chiêu) · B: lướt né`
- phone: `D-Pad: di chuyển · A: xô · B: lướt`

**GAME_CTL**: `🎮 D-Pad: di chuyển · A: xô · B: lướt`

**Pad web điện thoại**: đĩa tròn (disc) + cặp nút A = `ĐẨY`, B = `Lướt` (nhánh chung day-ra/ne-dan trong phonePanelHTML).

**APK**: `arenaPad` — DiscPad + A `A\nĐẨY`, B `B\nLướt`. Hint: "Đẩy đối thủ ra khỏi sàn!".

**Gợi ý trong game**: panel ghế phím không có thân chữ (game pad thuần). Banner sân chỉ nói mục tiêu.

**Engine (simulateTick, engine2 ~763)**: đọc u/d/l/r (di chuyển), `a` GIỮ = xô (mv.shove, có hồi chiêu shoveCd), `b` cạnh lên = lướt (dash). Không đọc x/y.

**⚠️ Lệch**: Không thấy lệch tĩnh. Mọi khẳng định đều có nút thật và engine đọc thật.

---

## 2. cuop-sao — Cướp Sao

**GUIDE**
- kb: `D-Pad: di chuyển · A: xô đối thủ cho rơi sao · B: lướt né`
- phone: `D-Pad: di chuyển · A: xô · B: lướt`

**GAME_CTL**: `🎮 D-Pad: di chuyển · A: xô rơi sao · B: lướt`

**Pad web điện thoại**: disc + A `ĐẨY`, B `Lướt`; hint panel: "Bay qua sao là nhặt · A: ĐẨY xô đối thủ cho rơi sao của họ".

**APK**: `versusPad` — DiscPad + A `A\nXÔ`, B `B\nLướt`. Hint tương tự web.

**Engine (simulateStealTick ~1394)**: `collectMoves`: u/d/l/r di chuyển, `a` = xô (applyShoves — nạn nhân rơi 1 sao đã cất), `b` cạnh lên = lướt. Không đọc x/y.

**⚠️ Lệch**: Không thấy lệch tĩnh. (Nhãn nút A trên web là "ĐẨY" trong khi hành động là "xô" — hint panel đã giải thích rõ, không tính là lệch.)

---

## 3. ne-dan — Né Laze

**GUIDE**
- kb: `D-Pad: di chuyển · A: NHẢY qua tia đỏ thấp · B: lướt né`
- phone: `D-Pad: di chuyển · A: nhảy · B: lướt`

**GAME_CTL**: `🎮 D-Pad: di chuyển · A: nhảy qua tia đỏ · B: lướt`

**Pad web điện thoại**: disc + A `NHẢY`, B `Lướt`.

**APK**: `arenaPad` — DiscPad + A `A\nNHẢY`, B `B\nLướt`. Hint: "Tia ĐỎ thấp: NHẢY · Tia TÍM cao: ĐỨNG YÊN".

**Gợi ý trong game**: banner sân (page.mjs ~2330): "Né laze! Tia ĐỎ thấp: bấm A để NHẢY qua · Tia TÍM cao: đứng yên dưới đất".

**Engine (simulateDodgeTick ~980)**: u/d/l/r di chuyển, `a` cạnh lên = nhảy (air = JUMP_TICKS), `b` cạnh lên = lướt. Không đọc x/y.

**⚠️ Lệch**: Không thấy lệch tĩnh.

---

## 4. giu-vuong-mien — Giữ Vương Miện

**GUIDE**
- kb: `D-Pad: di chuyển · A: xô (người giữ mũ không xô được) · B: lướt né`
- phone: `D-Pad: di chuyển · A: xô · B: lướt`

**GAME_CTL**: `🎮 D-Pad: di chuyển · A: xô cướp mũ · B: lướt`

**Pad web điện thoại**: disc + A `ĐẨY`, B `Lướt`; hint: "Đeo mũ là có điểm mỗi giây — giữ càng lâu càng nhiều điểm! Người khác xô bạn là rơi mũ."

**APK**: `versusPad` — DiscPad + A `A\nXÔ`, B `B\nLướt`. Hint: "Đeo vương miện = +điểm/giây · Xô người giữ để cướp!".

**Engine (simulateCrownTick ~1507)**: `collectMoves` + applyShoves với `skipSeat = người giữ mũ` (người giữ không xô được — khớp GUIDE), `a` = xô, `b` cạnh lên = lướt. Không đọc x/y.

**⚠️ Lệch**: Không thấy lệch tĩnh.

---

## 5. xe-tank — Xe Tăng

**GUIDE**
- kb: `D-Pad: lái xe · A: bắn · B: lướt · Y + hướng: ngắm tại chỗ (hull đứng yên)`
- phone: `D-Pad: lái · A: bắn · B: lướt · Y + hướng: ngắm tại chỗ`
- mouse: `Chuột: ngắm · Click: bắn · Click phải: lướt`

**GAME_CTL**: `🎮 D-Pad: lái xe · A: bắn · B: lướt · Y + hướng: ngắm tại chỗ`

**Pad web điện thoại**: disc + A `BẮN`, B `Lướt` (nhánh chung xe-tank/dat-bom/thu-thanh; xe-tank KHÔNG có PAD_SPEC riêng). **Không có nút Y.** Hint panel: "Nòng súng hướng theo hướng di chuyển cuối · A: bắn (hồi 1 giây)".

**APK**: `gunPad` — DiscPad + A `A\nBẮN`, B `B\nLướt`. **Không có nút Y.** Hint: "Nòng hướng theo hướng đi · Đạn nảy tường, nảy nhiều có thể trúng chính bạn!".

**Engine**: `collectMoves` (u/d/l/r lái, `a` cạnh lên = bắn — processGuns/mv.burst, tối đa 5 đạn sống, đạn nảy tường), `b` cạnh lên = lướt; `y` GIỮ + hướng = ngắm tại chỗ (simulateTankTick chuyển hướng thành aimx/aimy, hull đứng yên); action `aim` (chuột màn hình lớn) ghi đè hướng nòng khi còn mới (~16 s). Không đọc x.

**⚠️ Lệch**:
- **GUIDE dòng phone hứa "Y + hướng: ngắm tại chỗ" nhưng pad web điện thoại không có nút Y** (chỉ A/B), APK cũng không có nút Y. Ngắm-Y chỉ dùng được ở ghế phím vật lý; ngắm-chuột chỉ có ở màn hình lớn. Người chơi điện thoại không có cách nào ngắm tại chỗ.
- GAME_CTL (dòng màn hình lớn) có Y — đúng với ghế phím, nhưng người chơi điện thoại đọc cùng dòng này trên máy mình sẽ không tìm thấy Y.

---

## 6. dat-bom — Đặt Bom

**GUIDE**
- kb: `D-Pad: đi · A: đặt bom · B: lướt né vụ nổ`
- phone: `D-Pad: đi · A: đặt bom · B: lướt`
- mouse: `Click vào sân: đặt bom · Click phải: lướt`

**GAME_CTL**: `🎮 D-Pad: chạy · A: đặt bom` (không nhắc B)

**Pad web điện thoại**: disc + **chỉ một nút A `ĐẶT BOM`** (PAD_SPEC dat-bom: order ['a']). Không có nút B. Hint panel: "A: đặt bom (mỗi người 1 quả một lúc) · Bom nổ sau 2 giây, tránh xa hình chữ thập!".

**APK**: `gunPad` nhánh dat-bom — DiscPad + **chỉ A `A\nĐẶT BOM`**, không có B. Comment trong mã nguồn APK ghi: "Đặt Bom has NO dash in the engine — a B button there was dead" (xem lệch bên dưới).

**Engine (simulateBomberTick ~2371)**: dùng `collectMoves` + `moveBlobsWalled` — cả hai đều xử lý `b` cạnh lên thành dash (dashBoost ×3 tốc độ, có dashCd), giống mọi game arena khác. `a` cạnh lên (mv.burst) = đặt bom. Không đọc x/y. **Tức là engine CÓ đọc B = lướt trong Đặt Bom.**

**⚠️ Lệch**:
- **GUIDE dòng phone hứa "B: lướt" nhưng cả pad web điện thoại lẫn APK đều không có nút B cho game này** — người chơi điện thoại không bấm được, dù engine có hỗ trợ lướt.
- **Comment trong MainActivity.java khẳng định engine không có dash của Đặt Bom — mâu thuẫn với code engine hiện tại** (collectMoves → moveBlobsWalled áp dashBoost cho bomber). Cần kiểm chứng bằng hiệu quả thực tế (bấm B ở ghế phím trong ván bomber, đo tốc độ) để chốt: nếu dash chạy thật thì phải thêm nút B vào 2 pad điện thoại; nếu có chỗ nào vô hiệu hoá dash riêng cho bomber thì phải sửa GUIDE.
- GAME_CTL không nhắc B (khớp với pad điện thoại, lệch với GUIDE kb).

---

## 7. nguoi-que — Người Que (Stick Fight)

**GUIDE**
- kb: `D-Pad: di chuyển · A: đánh / bắn · X: đòn mạnh / loạt đạn (khi cầm súng) · B: lướt · Y hoặc ↑: nhảy`
- phone: `Hai nút ◀ ▶: di chuyển · A: đánh · X: mạnh · B: lướt · Y: nhảy`
- mouse: `Click vào sân: đánh · Click phải: lướt`

**GAME_CTL**: `🎮 D-Pad: di chuyển · A: đánh/bắn · X: đòn mạnh/loạt đạn · B: lướt · Y: nhảy`

**Pad web điện thoại**: cặp ◀ ▶ (move 'lr') + cụm kim cương: A `ĐÁNH`, B `LƯỚT`, X `ĐÁNH MẠNH`, Y `NHẢY` (PAD_SPEC diamond). Hint panel rất chi tiết: "▲ hoặc Y: nhảy (nhấn 2 lần = nhảy đôi) · A: đánh/bắn (lại gần là tự nhặt vũ khí) · X: đòn mạnh (kiếm) / loạt đạn (súng) · Súng HẾT ĐẠN: A = đánh bằng báng súng, X = NÉM súng vào đối thủ · B: lướt." + dòng riêng theo vũ khí đang cầm (kiếm: "A chém · X chém cực mạnh"; súng: "A bắn · X loạt 3 viên"; shotgun: "A bắn 3 viên đạn chùm"; heavy/grenade: chỉ A).

**APK**: `fightPad` — cặp ◀ ▶ + kim cương A `A\nĐÁNH`, B `B\nLƯỚT`, X `X\nĐÁNH MẠNH`, Y `Y\nNHẢY`. Hint: "A ĐÁNH · X ĐÁNH MẠNH · B LƯỚT · Y NHẢY · % càng cao càng dễ bị đánh văng".

**Engine (fightIntent ~4087)**: l/r di chuyển; nhảy = cạnh lên của `u` HOẶC `y` (tối đa 2 lần nhảy — nhảy đôi); `a` cạnh lên = đánh/bắn (súng hết đạn: A = quật báng — fightSwing); `x` cạnh lên = đòn mạnh (kiếm: chém mạnh; súng: loạt 3 viên; súng hết đạn: X = ném súng — đạn loại 'thrown'); `b` cạnh lên = lướt. **Không đọc `d`.**

**⚠️ Lệch**:
- Nhẹ: GUIDE dòng kb nói "D-Pad: di chuyển" nhưng engine không đọc hướng xuống (d) trong game này — di chuyển chỉ trái/phải, lên = nhảy. Dòng phone đã chính xác ("Hai nút ◀ ▶"). Không có nút chết nào bị hứa, chỉ là diễn đạt lỏng.
- Các khẳng định còn lại (nhảy đôi, báng súng, ném súng, loạt 3 viên) đều khớp code engine.

---

## 8. da-bong — Đá Bóng Đầu To

**GUIDE**
- kb: `←/→: chạy · A: sút · ↑ hoặc Y: nhảy đánh đầu · B: lướt`
- phone: `Hai nút ◀ ▶: chạy · A: sút · Y: nhảy · B: lướt`

**GAME_CTL**: `🎮 D-Pad: chạy · A: sút · Y: nhảy · B: lướt`

**Pad web điện thoại**: cặp ◀ ▶ + hàng nút [Y `NHẢY`, B `LƯỚT`, A `SÚT`] (PAD_SPEC). Hint panel: "A = SÚT về phía bạn đang quay mặt (giữ ▲ khi bấm A = sút bổng, ▼ = sút sệt) · ▲/Y = nhảy đánh đầu · B = lướt."

**APK**: `soccerPad` — cặp ◀ ▶ + A `A\nSÚT`, B `B\nLƯỚT`, Y `Y\nNHẢY`. Hint: "A: SÚT · B: LƯỚT · Y/▲: NHẢY · Đưa bóng vào gôn đối thủ!".

**Engine (soccerIntent ~4662 + soccerKick ~4707)**: l/r chạy; nhảy = cạnh lên `u` hoặc `y`; `a` cạnh lên = sút; `b` cạnh lên = lướt; **khi sút, engine đọc `u` đang giữ → sút bổng, `d` đang giữ → sút sệt** (soccerKick đọc pad.u/pad.d trực tiếp).

**⚠️ Lệch**:
- **Hint panel web điện thoại hứa "giữ ▲ khi bấm A = sút bổng, ▼ = sút sệt" nhưng pad điện thoại của game này chỉ có ◀ ▶ — không có nút ▲/▼ nào để giữ.** Cả APK cũng dùng cặp ◀ ▶, không có lên/xuống. Sút bổng/sút sệt chỉ làm được ở ghế phím vật lý. Khẳng định đúng với engine nhưng không tới được tay người chơi điện thoại.

---

## 9. dua-may-bay — Đua Máy Bay

**GUIDE**
- kb: `Phím hướng: lái (có quán tính) · A: tăng tốc (có thanh năng lượng) · B: phanh cua`
- phone: `D-Pad: lái · A: tăng tốc · B: phanh`

**GAME_CTL**: `🎮 Gamepad: phím hướng lái · A tăng tốc · B phanh cua`

**Pad web điện thoại**: disc + A `TĂNG TỐC`, B `PHANH`. Hint: "Giữ phím hướng để lái (máy bay có quán tính!) · A: tăng tốc · B: phanh cua · né mây giông ⛈️".

**APK**: **KHÔNG CÓ.** `gameScreen` trong MainActivity.java không có nhánh nào cho 'dua-may-bay' (toàn file không chứa chuỗi 'dua-may-bay') → rơi xuống màn hình chung "Đang chơi: <tên game>" không có bất kỳ nút điều khiển nào.

**Engine (stepFly ~3315)**: đọc u/d/l/r (lái, có quán tính), `a` giữ = tăng tốc (trừ thanh boost), `b` giữ = phanh. Không đọc x/y.

**⚠️ Lệch**:
- **NGHIÊM TRỌNG: người chơi bằng APK tay cầm không thể chơi Đua Máy Bay** — app không hiện pad nào cho game này, trong khi engine đọc pad đầy đủ và hai bề mặt web đều có pad hoàn chỉnh. Đây là một input của engine không bề mặt APK nào phơi ra (thiếu cả màn hình).

---

## 10. can-goc — Đại Bác Căn Góc

**GUIDE**
- kb: `↑↓: chỉnh góc · ←→: chỉnh lực · X: đổi hướng · Y: đổi loại đạn · A: bắn`
- phone: `D-Pad: chỉnh góc và lực · X: đổi hướng · A: bắn · Chọn đạn bằng các nút đạn trên điện thoại`
- mouse: `Di chuột để ngắm (hướng + lực theo vị trí chuột) · Click: bắn`

**GAME_CTL**: `🎮 D-Pad: chỉnh góc & lực · X: đổi hướng · Y: đổi đạn · A: bắn`

**Pad web điện thoại**: disc (▲▼ chỉnh góc, ◀▶ chỉnh lực) + hàng nút [Y `ĐỔI ĐẠN`, X `HƯỚNG`, A `BẮN`] (PAD_SPEC) + **5 nút đạn trực tiếp** trên panel pha ngắm (Thường/Chùm/Đào đất/Lấp đất/Nặng, kèm số đạn còn) gửi action `weapon`→`setWeapon`. Hint panel: "Giữ ▲▼ để chỉnh GÓC · giữ ◀▶ để chỉnh LỰC · X = đổi hướng nòng · A = BẮN!".

**APK**: `cannonAim` (UI riêng, không phải pad bit thường): hàng 5 nút đạn (action `setWeapon`), 4 nút giữ-lặp "− GÓC"/"GÓC +"/"− LỰC"/"LỰC +" (gửi action `setAim` kèm angle/power/face), nút "⇋ ĐỔI HƯỚNG", nút "🔥 BẮN" (bật bit pad A trong 200 ms → engine bắn qua kênh pad). Aim khởi tạo từ trạng thái pháo trên máy chủ, mỗi lượt một lần.

**Engine (stepCannon ~5217 + playerAction)**: pad: `u/d` giữ = góc ±1.75°/tick, `l/r` giữ = lực ±2.2/tick, `x` cạnh lên = lật hướng, `y` cạnh lên = chuyển loại đạn còn đạn, `a` cạnh lên = bắn. Action `setAim` {angle, power, face} và `setWeapon` {weapon} ghi cùng các trường đó (chỉ ghế đang tới lượt, chỉ trong pha aim).

**⚠️ Lệch**: Không thấy lệch tĩnh. Lưu ý (không phải lệch): web điện thoại có HAI đường chọn đạn song song — nút Y (xoay vòng) và 5 nút đạn trực tiếp — cả hai đều chạy thật.

---

## 11. thu-thanh — Thủ Thành

**GUIDE**
- kb: `D-Pad: di chuyển · A: bắn · B: lướt · X: xây / nâng tháp khi đứng trên ô · Y + hướng: ngắm tại chỗ`
- phone: `D-Pad: đi · A: bắn · B: lướt · X: xây tháp · Y + hướng: ngắm tại chỗ`
- mouse: `Chuột: ngắm · Click: bắn · Click phải: lướt`

**GAME_CTL**: `🎮 D-Pad: di chuyển · A: bắn · B: lướt · X: xây tháp · Y + hướng: ngắm tại chỗ`

**Pad web điện thoại**: disc + hàng nút [B `LƯỚT`, A `BẮN`, X `XÂY THÁP`] (PAD_SPEC). **Không có nút Y.** Hint panel: "Đứng trên ô trống + bấm X để XÂY THÁP (30 xu), đứng trên tháp cũ + X để NÂNG CẤP (50 xu) · Slime tới pha lê là cả đội mất tim!".

**APK**: `gunPad` nhánh thu-thanh — DiscPad + A `A\nBẮN`, B `B\nLướt`, X `X\nXÂY THÁP`. **Không có nút Y.** Hint: "Đứng trên ô + X: XÂY/NÂNG tháp · Đừng để slime chạm pha lê!".

**Engine (simulateDefendTick ~3905 + processGuns)**: `collectMoves` (u/d/l/r, `a` cạnh lên = bắn, `b` cạnh lên = lướt); `x` cạnh lên khi đứng trên ô tháp (bán kính 1.4) = xây (30 xu) / nâng cấp (50 xu), bot không làm được việc này; `y` giữ + hướng = ngắm tại chỗ (như xe-tank); action `aim` (chuột màn hình lớn) cũng ngắm được.

**⚠️ Lệch**:
- **GUIDE dòng phone hứa "Y + hướng: ngắm tại chỗ" nhưng pad web điện thoại và APK đều không có nút Y** — giống hệt lệch của xe-tank (mục 5). Ngắm tại chỗ chỉ có ở ghế phím và bằng chuột ở màn hình lớn.

---

## 12. do-vui — Đố Vui

**GUIDE**
- kb: `A / B / X / Y: chọn đáp án 1–4`
- phone: `Chạm đáp án trên điện thoại`

**GAME_CTL**: `📱 Mỗi người chạm đáp án trên điện thoại của mình`

**Pad web điện thoại**: không có pad — 4 nút đáp án chạm (action `answer` + choice 0–3), khoá sau khi chọn.

**APK**: `doVui` — 4 nút đáp án chạm (action `answer`), khoá theo vòng (lockKey).

**Gợi ý trong game**: panel ghế phím: "⌨️ A/B/X/Y = chọn đáp án 1–4" (đã được lkLocalizeKeys dịch sang phím thật của ghế, vd ghế WASD thấy "F/G/Q/E = chọn đáp án 1–4").

**Engine (playerAction `answer`)**: chỉ đọc action `answer` {choice 0–3}, chỉ trong pha question, mỗi ghế một lần. Việc dịch phím A/B/X/Y → choice 0/1/2/3 do lớp trang đảm nhiệm (lkTranslate ở ghế local màn hình lớn; pkTranslate cho người chơi web điện thoại dùng bàn phím).

**⚠️ Lệch**: Không thấy lệch tĩnh.

---

## 13. ma-soi — Ma Sói

**GUIDE**
- kb: `Giữ Y: xem vai của bạn · ↑↓ chọn người · A: xác nhận`
- phone: `Chạm để chọn trên điện thoại`

**GAME_CTL**: `📱 Mỗi người dùng điện thoại của mình — vai trò là bí mật!`

**Pad web điện thoại**: không có pad — các nút chạm theo pha: chọn mục tiêu sói/bảo vệ/tiên tri (action wolfVote/wolfGuard/wolfSeer), phù thủy (witchSave / witchDone), thợ săn bắn phát cuối (wolfShoot), bỏ phiếu treo cổ (vote), ô chat ban ngày (chat). Ảnh chân dung Canva theo vai.

**APK**: `maSoi` — cùng các nút chạm theo pha như web điện thoại, cộng ô nhập chat.

**Gợi ý trong game**: panel ghế phím (lkPanelBody): "🤫 Giữ phím Y để xem vai trò" (Y đã localize, vd "Giữ phím E" ở ghế WASD); danh sách chọn có chân trang "Phím lên/xuống: chọn · A: xác nhận" (cũng đã localize phím A).

**Engine (playerAction)**: không đọc bit pad. Chỉ đọc các action: `wolfVote`, `wolfGuard`, `wolfSeer`, `wolfWitch`, `wolfShoot`, `vote`, `chat` (chat chỉ pha discuss, người chết không chat được). "Giữ Y xem vai" và "↑↓ + A chọn" là lớp trang: giữ Y = cờ peek phía client (chỉ hiện vai của chính ghế đó), ↑↓/A do lkOptions/lkTranslate dịch thành action tương ứng.

**⚠️ Lệch**: Không thấy lệch tĩnh.

---

## 14. ca-ngua — Cờ Cá Ngựa

**GUIDE**
- kb: `A: thảy xúc xắc · ↑↓ chọn ngựa · A: xác nhận`
- phone: `Chạm nút thảy xúc xắc / chọn ngựa trên điện thoại`

**GAME_CTL**: `📱 Chạm để thảy xúc xắc trên điện thoại`

**Pad web điện thoại**: không có pad — nút "🎲 THẢY XÚC XẮC" (action `roll`) và các nút ngựa (action `move` + horse).

**APK**: `caNgua` — nút "🎲 THẢY XÚC XẮC" (action `roll`), nút từng ngựa kèm gợi ý (action `move`).

**Gợi ý trong game**: panel ghế phím: "🎲 Lượt của bạn — nhấn phím A để thảy xúc xắc!" (phím A đã localize, vd ghế WASD hiện "nhấn phím F"); khi phải chọn ngựa: "Phím lên/xuống: chọn · A: xác nhận".

**Engine (playerAction)**: chỉ đọc action `roll` và `move` {horse}. Dịch phím do lkTranslate (A → roll) và lkOptions (↑↓ + A → move) đảm nhiệm.

**⚠️ Lệch**: Không thấy lệch tĩnh.

---

## 15. tien-len — Tiến Lên

**GUIDE**
- kb: `Theo bảng điều khiển của ghế: chọn lá rồi đánh hoặc bỏ lượt`
- phone: `Chạm lá bài trên điện thoại để chọn, bấm Đánh / Bỏ lượt`

**GAME_CTL**: `📱 Đánh bài trên điện thoại của bạn`

**Pad web điện thoại**: không có pad — chạm lá bài để chọn/bỏ chọn, nút "ĐÁNH BÀI" (action `play`), "BỎ LƯỢT" (action `pass`).

**APK**: `tienLen` — lá bài chạm được, "ĐÁNH BÀI" (play), "BỎ LƯỢT" (pass), "BỎ CHỌN" (chỉ xoá chọn phía client).

**Gợi ý trong game**: panel ghế phím có chân trang: "◀▶ chọn lá · A lật chọn · B đánh · X bỏ lượt".

**Engine (playerAction)**: chỉ đọc action `play` {cards} và `pass`. Lớp ghế phím lkTienLenKey dịch: ◀▶ di chuyển con trỏ, A lật chọn lá, B = đánh (play), X = bỏ lượt (pass); các phím lên/xuống/Y bị nuốt (không tác dụng).

**⚠️ Lệch**: Không thấy lệch tĩnh. GUIDE dòng kb diễn đạt mơ hồ nhưng không hứa phím nào sai.

---

## 16. co-vua — Cờ Vua

**GUIDE**
- kb: `Chơi trên bảng ở màn hình phụ của ghế`
- phone: `Chạm quân rồi chạm ô đích trên điện thoại`

**GAME_CTL**: `📱 Chơi trên bảng cờ ở màn hình phụ / điện thoại`

**Pad web điện thoại**: không có pad — bàn cờ chạm (chọn quân → ô đích), phong cấp mặc định thành Hậu; panel có dòng "💡 Phong cấp mặc định thành Hậu.".

**APK**: **không có màn cờ vua** — theo thiết kế, Cờ Vua chỉ chơi qua trình duyệt web (điện thoại mở web). Không có nhánh 'co-vua' trong gameScreen.

**Engine (playerAction `chessMove`)**: chỉ đọc action `chessMove` {from, to} (luật đầy đủ: nhập thành, bắt tốt qua đường, phong cấp, chiếu hết/hết nước đi...). Không đọc pad.

**⚠️ Lệch**: Không tính là lệch — mọi bề mặt đều nói rõ chơi trên bảng chạm; APK không hứa gì về cờ vua. Ghi nhận để phân biệt với trường hợp dua-may-bay (mục 9), nơi GAME_CTL/GUIDE hứa "gamepad" nhưng APK không có pad.

---

## 17. chung-mot-than — Chung Một Thân

**GUIDE**
- kb: `Mỗi ghế giữ MỘT hướng (xem chip màu trên màn hình lớn) · D-Pad của bạn chỉ chạy hướng của bạn`
- phone: `D-Pad: bạn chỉ điều khiển được hướng của mình (xem màu của bạn)`

**GAME_CTL**: `🎮 Mỗi người chơi giữ một hướng — phối hợp để đi chung!`

**Pad web điện thoại**: chỉ disc (không nút hành động); chip "Bạn giữ: ◀ ▶" liệt kê hướng của ghế; đường viền sân tô màu theo người giữ hướng.

**APK**: `sharedBody` — chỉ DiscPad, các hướng KHÔNG thuộc về mình bị làm mờ (dimDirs); không nút A/B.

**Engine (simulateSharedTick ~1625)**: chỉ đọc u/d/l/r, và mỗi trục chỉ nhận input của ghế SỞ HỮU hướng đó. Không đọc a/b/x/y của bất kỳ ai.

**⚠️ Lệch**: Không thấy lệch tĩnh. (Người chơi vẫn bấm được mọi hướng trên disc, nhưng engine chỉ nghe hướng của mình — các bề mặt đều nói rõ điều này.)

---

## 18. day-hop — Đẩy Hộp Về Đích

**GUIDE**
- kb: `D-Pad: di chuyển · A: giữ để đẩy mạnh · X (cả đội giữ): đặt lại khi kẹt`
- phone: `D-Pad: di chuyển · A: đẩy mạnh · X: đặt lại`

**GAME_CTL**: `🎮 D-Pad: di chuyển · A: đẩy mạnh · B: lướt · X: cả đội giữ để đặt lại`

**Pad web điện thoại**: disc + hàng nút [B `LƯỚT`, A `ĐẨY MẠNH`, X `ĐẶT LẠI`] (PAD_SPEC). Hint panel: "Hai người cùng đứng sát thùng và cùng đẩy một hướng thùng mới nhúc nhích · Giữ A để đẩy mạnh hơn. CẢ ĐỘI giữ X để đặt lại (−10 giây) khi thùng kẹt góc!".

**APK**: `boxPush` — DiscPad + A `A\nĐẨY MẠNH`, B `B\nLướt`, X `X\nĐẶT LẠI`. Hint: "Hai người cùng đẩy một hướng mới đi! Thùng kẹt góc: cả đội giữ X đặt lại".

**Engine (simulateBoxTick ~1841)**: `collectMoves`: u/d/l/r di chuyển, `b` cạnh lên = lướt (dashBoost áp thật trong tick này), `a` GIỮ = trọng lượng đẩy ×2 (mv.shove — đẩy nhanh tới 1.5×); đặt lại: TẤT CẢ người thật cùng giữ `x` liên tục 16 tick khi thùng kẹt góc → reset, −10 giây. Bot không bao giờ đặt shove.

**⚠️ Lệch**: Không thấy lệch tĩnh. (GUIDE không nhắc B/lướt nhưng GAME_CTL và cả hai pad đều có — thiếu sót nhỏ về đầy đủ, không phải hứa sai.)

---

## 19. cheo-thuyen — Chèo Thuyền

**GUIDE**
- kb: `A: chèo đúng nhịp trống vàng`
- phone: `A: bấm đúng nhịp trống để chèo`

**GAME_CTL**: `🎮 Gamepad: A bấm theo nhịp trống vàng để chèo`

**Pad web điện thoại**: không có pad — **một nút chạm lớn "CHÈO!"** (action `tap`). Không có nút nào ghi "A".

**APK**: `rowBoat` — một nút lớn "CHÈO!" (action `tap`), dòng chữ "Bấm khi nút cháy VÀNG = đúng nhịp".

**Gợi ý trong game**: panel ghế phím: "🚣 Phím A = chèo theo nhịp!" (phím A đã localize).

**Engine (playerAction `tap`)**: không đọc bit pad nào. Chỉ action `tap`: cú bấm trong cửa sổ ±ROW_WINDOW_MS quanh nhịp trống mới tính là một mái chèo (mỗi người một mái mỗi nhịp); hai người bấm cách nhau ≤120 ms trong cùng nhịp = đồng bộ ×1.5. Lớp trang dịch phím A của ghế phím (lkTranslate) và của người chơi web-dùng-bàn-phím (pkTranslate) thành action `tap`.

**⚠️ Lệch**:
- Nhẹ: **GUIDE dòng phone ghi "A: bấm đúng nhịp..." nhưng bề mặt điện thoại không có nút A** — nút thật ghi "CHÈO!". Hành động tồn tại và đúng nhịp, chỉ sai nhãn so với GUIDE.

---

## 20. den-lua-nuoc — Đền Lửa & Nước

**GUIDE**
- kb: `D-Pad: di chuyển · A hoặc ↑: nhảy`
- phone: `Hai nút ◀ ▶: di chuyển · A: nhảy`

**GAME_CTL**: `🎮 D-Pad: di chuyển · A: nhảy`

**Pad web điện thoại**: cặp ◀ ▶ + **chỉ một nút A `NHẢY`** (PAD_SPEC: order ['a']). Hint panel: "Lửa 🔥 đi cửa lửa, Nước 💧 đi cửa nước — đừng chạm hồ của nhau (hồ xanh lá là độc cho cả hai!) · Đứng lên nút để mở cổng cho bạn · A hoặc Y: nhảy."

**APK**: `templePad` — cặp ◀ ▶ + A `A\nNHẢY`. Comment mã nguồn: "←/→ run, ↑, A or Y jumps; B and X don't exist in this game, so they are hidden".

**Engine (templeIntent ~4434)**: l/r di chuyển; nhảy = cạnh lên của `u` HOẶC `a` HOẶC `y`. Không đọc b/x/d. Thùng gỗ đẩy được có thể đè giữ nút cổng (templeCrateStep).

**⚠️ Lệch**:
- Nhẹ: **hint trong panel web điện thoại ghi "A hoặc Y: nhảy" nhưng pad điện thoại chỉ có nút A** — không có Y để bấm. Engine có đọc Y thật, nhưng chỉ ghế phím vật lý mới có. GUIDE dòng phone và GAME_CTL đều chỉ ghi A (đúng).

---

## 21. ech-op — Ếch Ộp

**GUIDE**
- kb: `←/→: đi · A hoặc Y: nhảy · B: nuốt / nhả bạn`
- phone: `Hai nút ◀ ▶: đi · A: nhảy · B: nuốt / nhả bạn`

**GAME_CTL**: `🎮 D-Pad: chọn hướng · A: nhảy · B: nuốt / nhả`

**Pad web điện thoại**: cặp ◀ ▶ + [A `NHẢY`, B `NUỐT / NHẢ`] (PAD_SPEC). Hint panel: "Đi tới cuối phòng cùng nhau! Cạnh đồng đội bấm B/X: NUỐT bạn vào bụng — vác qua gai, qua hồ độc (nhả ra cũng B/X) · A/Y = nhảy."

**APK**: `frogPad` — cặp ◀ ▶ + A `A\nNHẢY`, B `B\nNUỐT / NHẢ`. Hint: "Cạnh đồng đội bấm NUỐT/NHẢ để nuốt · Đang vác bấm lại để nhả ra". Comment đầu hàm ghi "B and X both gulp/spit on the server" nhưng pad không vẽ nút X.

**Engine (frogIntent ~4917)**: l/r di chuyển; nhảy = cạnh lên `u`/`a`/`y`; nuốt/nhả = cạnh lên `b` HOẶC `x`. Ếch đang ở trong bụng bạn (passenger) thì không điều khiển được gì.

**⚠️ Lệch**:
- **Hint panel web điện thoại ghi "bấm B/X" và "A/Y = nhảy" nhưng pad điện thoại không có nút X lẫn Y** — chỉ có A và B. Engine đọc cả X (nuốt) và Y (nhảy), nhưng trên điện thoại hai phím đó không tồn tại; người chơi điện thoại chỉ dùng được B và A. GUIDE dòng phone đã đúng (chỉ A/B); lệch nằm ở hint trong panel.

---

## Tổng hợp các lệch (flags)

### Nghiêm trọng
1. **dua-may-bay — APK không có màn điều khiển nào.** MainActivity.java không có nhánh cho game này; người chơi APK chỉ thấy "Đang chơi: Đua Máy Bay" và không bấm được gì, dù engine đọc đủ u/d/l/r/a/b. (Mục 9)

### Trung bình — GUIDE/hint hứa phím không có trên bề mặt điện thoại
2. **xe-tank — GUIDE phone hứa "Y + hướng: ngắm tại chỗ"**, pad web điện thoại và APK đều không có nút Y. (Mục 5)
3. **thu-thanh — GUIDE phone hứa "Y + hướng: ngắm tại chỗ"**, cả hai pad điện thoại đều không có Y (chỉ B/A/X). (Mục 11)
4. **dat-bom — GUIDE phone hứa "B: lướt"**, cả hai pad điện thoại chỉ có nút A. Đồng thời comment trong APK khẳng định "engine không có dash" mâu thuẫn với đường code engine hiện tại (collectMoves → moveBlobsWalled có dashBoost cho bomber) — cần một phép đo hiệu quả để chốt trước khi sửa phía nào. (Mục 6)
5. **da-bong — hint panel web điện thoại hứa "giữ ▲ = sút bổng, ▼ = sút sệt"**, nhưng pad điện thoại (web + APK) chỉ có ◀ ▶, không có ▲/▼; engine đọc thật pad.u/pad.d lúc sút (soccerKick). Chỉ ghế phím làm được. (Mục 8)
6. **ech-op — hint panel web điện thoại ghi "B/X" và "A/Y"**, pad điện thoại chỉ có A và B; X/Y là input engine có thật nhưng chỉ ghế phím mới bấm được. (Mục 21)

### Nhẹ — nhãn/diễn đạt
7. **den-lua-nuoc — hint panel web điện thoại ghi "A hoặc Y: nhảy"**, pad chỉ có A. (Mục 20)
8. **cheo-thuyen — GUIDE phone ghi "A: bấm đúng nhịp"**, nút thật trên điện thoại ghi "CHÈO!" (đúng action `tap`, sai nhãn). (Mục 19)
9. **nguoi-que — GUIDE kb ghi "D-Pad: di chuyển"**, engine không đọc hướng xuống; dòng phone đã chính xác. (Mục 7)
10. **day-hop — GUIDE không nhắc B/lướt** dù GAME_CTL và cả hai pad đều có và engine áp thật. Thiếu, không sai. (Mục 18)

### Ghi nhận thêm (không phải lệch với người chơi)
- APK còn chứa nguyên các màn hình của những game ĐÃ BỊ XOÁ khỏi sản phẩm (son-san, chia-cuop, keo-co, cao-boi, ke-gia-mao, giai-ma-chung, nhanh-tay, doan-so, nho-mau, dua-bam) — mã chết, không tới được từ gameScreen của 21 game hiện tại, nhưng là rác nên dọn khi sửa APK cho dua-may-bay.
- xe-tank: engine không bao giờ đọc `x` — không bề mặt nào hứa X cho xe-tank (đúng).
- can-goc web điện thoại có hai đường chọn đạn (nút Y xoay vòng + 5 nút đạn trực tiếp) — cả hai đều chạy, chỉ là trùng lặp.
- co-vua vắng mặt trên APK là theo thiết kế (mọi bề mặt đều nói chơi trên bảng chạm qua web), khác hẳn trường hợp dua-may-bay.
