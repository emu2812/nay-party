# Round 74 — Lobby invite QR (2026-12-04)

Trigger: the TV/mix host lobby text had long promised "quét mã QR phía trên" but no QR existed. A proactive message offered the choice; the user tapped "Làm mã QR đi" (08:22) — that approval also covered the library download (an earlier attempt on 2026-12-03 timed out awaiting approval).

## Library
- qrcode-generator@1.4.4 (Kazuhiko Arase, MIT) from cdn.jsdelivr.net, vendored at `vendor/qrcode.js` (56,658 B). Verified in Node: `qrcode(0,'M')` → 33 modules for an invite URL, `createSvgTag` works.
- build.mjs bakes it into main.mjs at the `/*__QR_BUNDLE__*/` marker as `const QR_JS = JSON.stringify(...)`, replaces `__QRV__` in page.mjs with the sha10 hash. main.mjs serves `/qrcode.js` with immutable caching, mirroring `/engine.js`.

## BUILD INCIDENT (lesson)
First build used `String.replace(marker, plainString)` — the library contains `$'`/`$&` sequences, which String.replace treats as substitution patterns → corrupted worker.mjs (SyntaxError, rig refused to start). Fix: ALL bakes in build.mjs (ENGINE_BUNDLE, PAGE_V, QR_BUNDLE) now use replacer FUNCTIONS. Keep it that way for any future bake.

## Integration (page.mjs)
- `QRV` state + `qrLoad()` (lazy script tag `/qrcode.js?v=__QRV__`) + `paintQr()` called at the top of `tick()` (no-op without `#qrImg`, skips if already painted for the current code). Draws `qrcode(0,'M')` of `location.origin + '/?code=' + S.view.code` via `createSvgTag({cellSize:5, margin:4, scalable:true})` into `#qrImg`.
- QR box HTML in hostHTML right after the share row, gated `!S.phoneMode && !S.kbRoom` → TV and mix host lobbies only (exactly where the phoneHelp promise lives; QR sits above the green host-plays box so "phía trên" is truthful). CSS: `.qrimg svg` 172×172, white bg, 3px #EBD9BE border.

## Verification
- probe74 ALL PASS (QR SVG drawn in a TV host lobby on the rig; box 172×172; 0 page errors).
- DECODE PROOF: screenshot of the QR element decoded with OpenCV — the standard `cv2.QRCodeDetector` FAILED (empty string); `cv2.QRCodeDetectorAruco` decoded it exactly: `http://localhost:8791/?code=483594` == the room's invite URL. (OpenCV installed in a venv at /tmp/qrvenv; system pip is PEP-668-blocked.)
- Battery: local-test 699, deep-drive 504/0, hostile 105/0, probes 70 13/13, 66 8/8, 68 8/8.
- Deployed alone first as 9da03ccc35014f12812e8b51d1ffb32d (commit 328c924), live page byte-identical to rig, live /qrcode.js byte-identical to the vendored file (one mid-propagation read briefly mismatched; a recheck confirmed sha equality). Superseded the same morning by the Round 75 deploy.
