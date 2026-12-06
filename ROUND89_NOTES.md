# Round 89 — Thu nhỏ quân Cờ Hùm + Cờ Chiếu Tướng

Lệnh của người dùng: quân hai game này to quá, chắn hết bản đồ. Chỉ sửa render trong `src/page.mjs` (+ build lại `worker.mjs`); engine, luật, vật lý không đụng. Chưa deploy, chưa commit (bản rig: build `7088714ce4`).

## Kiểm tra click trước khi sửa

Cả hai game: mỗi điểm có sẵn một hình tròn bắt click vô hình `r=12` (đơn vị SVG) trong `<g data-cmd="hmSq"/"ctSq">` — lớn hơn cả đĩa quân cũ lớn nhất (hùm r=10, tướng r=11). Thu nhỏ đĩa hiển thị không làm vùng bấm nhỏ đi; giữ nguyên r=12.

## Hình học bàn

- Cờ Hùm: khoảng cách điểm gần nhất = điểm lưới ↔ tâm ô kề = √(0.5² + 0.5²) = 0.7071 ô lưới = **16.97 đơn vị SVG** (render thực đo: 81.3px ở bàn 594px, tỉ lệ 4.79px/đơn vị).
- Chiếu Tướng: khoảng cách điểm đều = 24 đơn vị SVG (render: 116.1px ở bàn 600px, tỉ lệ 4.84px/đơn vị).

## Thay đổi (đơn vị SVG)

### Cờ Hùm (`humBoardHTML`)
| Phần tử | Trước | Sau | Tỉ lệ render |
|---|---|---|---|
| Lính (đĩa) | r=7 (Ø14) | **r=5.7 (Ø11.4)** | Ø54.6px = **67.2%** khoảng cách gần nhất (trần 70%) |
| Hùm (đĩa) | r=10 (Ø20) | **r=7 (Ø14)** | Ø67.1px = **82.5%** khoảng cách gần nhất (trần 85%) |
| Chữ L / H | font 9 / 12 | font 7.5 / 10 | chiều cao chữ render ~40px / ~53px (yêu cầu ≥ ~13px) |
| Vòng chọn quân | r=13 cố định | theo quân: lính 8.3, hùm 9.6 (= bán kính + 2.6) | |
| Vòng nước đi trước | r=10 | theo quân vừa đi: 8.3 / 9.6 | |
| Marker đích | dot r=4, vòng ăn r=5 + tâm 2.2 | giữ nguyên (đã đạt chuẩn vòng 87: ≤45% khoảng cách lưới 24) | Ø8 = 33%, Ø10 = 41.7% |

Khe hở thực tế giữa hai đĩa gần nhất: lính–lính 26.7px, hùm–lính 20.4px — không đĩa nào chạm đĩa nào.

### Cờ Chiếu Tướng (`ctuBoardHTML`)
| Phần tử | Trước | Sau | Tỉ lệ render |
|---|---|---|---|
| Quân (đĩa) | r=9 (Ø18 = 75%) | **r=6.9 (Ø13.8)** | Ø66.8px = **57.5%** khoảng cách điểm (dải 55–60%) |
| Tướng (đĩa) | r=11 (Ø22 = 91.7%) | **r=8.4 (Ø16.8)** | Ø81.3px = **70.0%** khoảng cách điểm (dải 68–72%); vòng vàng là viền đĩa nên tự co theo |
| Chữ Q / T | font 10 / 13 | font 8 / 10.5 | chiều cao chữ render ~42px / ~56px |
| Vòng chọn quân | r=13 cố định | theo quân: quân 9.5, tướng 11 | |
| Vòng nước đi trước | r=10 | theo quân vừa đi: 9.5 / 11 | |
| Vòng đích ăn | r=13.5 cố định | theo quân đích: 9.5 / 11 | |
| Chấm đích đi thường | r=7 (Ø14 = 58%, dễ nhầm là quân) | **r=4.5** (Ø9 = 37.5%) | |
| Vòng CHIẾU! | r=16, nhãn lệch −19/+28 | r=12.5 (= tướng + 4.1), nhãn −17/+26 | |

## Kiểm chứng

- Ảnh giữa ván 1920×1080 (probe `~/workspace/boottest/shot-r89.mjs`, rig bản mới): [hum-small.png](sandbox://workspace/nay-party-shots/r89/hum-small.png), [ctu-small.png](sandbox://workspace/nay-party-shots/r89/ctu-small.png) — đã tự xem: lưới + đường chéo hiện rõ giữa các quân ở cả hai bàn, không đĩa nào chạm nhau, hai phe và chữ L/H/Q/T đọc ngay. Số đo hình học DOM lưu ở `~/workspace/nay-party-shots/r89/geometry.json`.
- Script trang trích từ trang rig: `node --check` OK.
- Battery: hum-check 23/23, ctu-check 32/32, local-test 700 assertions ALL PASSED.
