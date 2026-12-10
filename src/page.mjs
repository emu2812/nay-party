const PAGE = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<title>Nảy Party — Game tiệc trên TV, điện thoại làm tay cầm</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Quicksand:wght@500;700&display=swap" rel="stylesheet">
<style>
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
html, body { margin: 0; padding: 0; overscroll-behavior: none; }
body { font-family: 'Quicksand', sans-serif; background: #FFF6E9; color: #4A3226; min-height: 100vh; }
h1, h2, h3, .baloo { font-family: 'Baloo 2', cursive; }
.wrap { max-width: 1120px; margin: 0 auto; padding: 18px 16px 40px; }
.card { background: #fff; border-radius: 28px; border: 3px solid #EBD9BE; padding: 22px; }
.center { text-align: center; }
.btn { display: inline-block; border: none; cursor: pointer; font-family: 'Baloo 2', cursive; font-weight: 800;
  font-size: 20px; color: #fff; padding: 13px 28px; border-radius: 999px; background: #B08968;
  box-shadow: 0 4px 0 rgba(0,0,0,.18); transition: transform .06s, box-shadow .06s; }
.btn:active { transform: translateY(4px); box-shadow: 0 1px 0 rgba(0,0,0,.18); }
.btn.blue { background: #4FA8E8; box-shadow: 0 4px 0 #2F7FBF; }
.btn.pink { background: #F77FB0; box-shadow: 0 4px 0 #D6538A; }
.btn.green { background: #58C472; box-shadow: 0 4px 0 #379A54; }
.btn.purple { background: #A78BFA; box-shadow: 0 4px 0 #7E63D8; }
.btn.orange { background: #FFB35C; box-shadow: 0 4px 0 #E08A2E; }
.btn.small { font-size: 15px; padding: 8px 16px; }
.btn.ghost { background: #FFF1DE; color: #8A5A33; box-shadow: 0 3px 0 #E4C9A2; }
.btn.off { opacity: .45; pointer-events: none; }
.logo { display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; }
.logo .word { font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 58px; color: #4A3226; letter-spacing: 1px; }
.logo .party span { display: inline-block; font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 34px; color: #fff;
  padding: 2px 10px; border-radius: 12px; margin: 0 2px; transform: rotate(-3deg); }
.tagline { font-size: 19px; font-weight: 700; color: #7C4F27; margin-top: 6px; }
.codeboxes { display: flex; gap: 10px; justify-content: center; margin: 10px 0; }
.qrbox { text-align: center; margin-top: 12px; }
.qrimg { display: inline-block; line-height: 0; }
.qrimg svg { width: 172px; height: 172px; background: #fff; border: 3px solid #EBD9BE; border-radius: 14px; }
.codebox { width: 74px; height: 92px; background: #fff; border-radius: 16px; font-family: 'Baloo 2', cursive; font-weight: 800;
  font-size: 54px; color: #4A3226; display: flex; align-items: center; justify-content: center;
  border: 3px solid #FFE3B3; }
.seats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 14px; margin-top: 14px; }
.seat { background: #FFFDF8; border-radius: 24px; padding: 14px 10px; text-align: center; border: 3px dashed #EBD9BE; position: relative; }
.seat.filled { border: 3px solid #FFE3B3; background: #fff; }
.seat .nm { font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 19px; margin-top: 4px; }
.seat .sc { font-weight: 700; color: #9C744C; }
.blobbob { display: inline-block; }
/* FLAT: bob removed — blobs stay still, no idle motion. */
.chip { display: inline-block; background: #FFF1DE; color: #8A5A33; font-weight: 700; font-size: 14px; padding: 4px 12px; border-radius: 999px; margin: 2px; }
.chip.hot { background: #FFE1EC; color: #C2437E; }
.chip.cool { background: #E1F0FF; color: #2F6FBF; }
.games { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-top: 16px; }
.gamecard { border-radius: 24px; padding: 18px; color: #fff; cursor: pointer; text-align: left; border: none; font-family: inherit;
  box-shadow: 0 6px 0 rgba(0,0,0,.15); transition: transform .08s; display: flex; flex-direction: column; height: 100%; }
.gamecard .meta { font-weight: 800; font-size: 15px; opacity: .95; margin: 0 0 4px; }
.gamecard .foot { margin-top: auto; padding-top: 8px; }
.gamecard:active { transform: translateY(4px); }
.gamecard h3 { margin: 0 0 4px; font-size: 24px; }
.gamecard p { margin: 0; font-weight: 700; opacity: .92; }
.stage { border-radius: 32px; padding: 12px 10px; color: #fff; min-height: 400px; border: 3px solid rgba(255,255,255,.35); position: relative; overflow: hidden; }
.pstage { touch-action: none; overscroll-behavior: none; }
.stage h2 { margin: 0 0 4px; font-size: 27px; }
/* Big-screen readability (UI reference pass): the in-stage instruction
   banner is the most-read line of every game — one size everywhere,
   big enough to read from the sofa. */
.stage .baloo { font-size: 28px !important; line-height: 1.25; }
.g-do-vui { background: #4F7BE8; }
.g-ma-soi { background: #4A2A85; }
.g-ca-ngua { background: #B45309; }
.g-co-vua { background: #14532D; }
.g-co-caro { background: #0F4C5C; }
.g-o-an-quan { background: #7C2D12; }
.g-co-hum { background: #3F6212; }
.g-chieu-tuong { background: #581C87; }
.g-dua-may-bay { background: #7FB2E0; }
.g-tien-len { background: #0F766E; }
.tlchips { display: flex; flex-wrap: wrap; gap: 7px; justify-content: center; margin: 8px 0; }
.tlcard2 { display: inline-block; background: #FFFDF5; color: #26314A; border-radius: 9px; padding: 7px 10px; font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 21px; line-height: 1.1; box-shadow: 0 2px 0 rgba(0,0,0,.25); }
.tlcard2.red { color: #D81F3C; }
.tlcard2.sm { font-size: 15px; padding: 4px 7px; border-radius: 7px; }
.tltable { background: rgba(0,0,0,.22); border: 2px dashed rgba(255,255,255,.35); border-radius: 20px; padding: 12px 10px; margin: 8px auto; max-width: 860px; }
.tlhand { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 10px 0; }
button.tlcard { background: #FFFDF5; color: #26314A; border: none; border-radius: 9px; min-width: 50px; padding: 10px 4px 8px; font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 19px; line-height: 1.05; cursor: pointer; box-shadow: 0 2px 0 rgba(0,0,0,.3); transition: transform .07s; }
button.tlcard.red { color: #D81F3C; }
button.tlcard.sel { transform: translateY(-11px); outline: 3px solid #FFC93D; box-shadow: 0 2px 0 rgba(0,0,0,.3); background: #FFF3C4; }
button.tlcard b { display: block; font-size: 21px; }
button.tlcard i { display: block; font-style: normal; font-size: 18px; }
.tlstage { background: #7C4A21; border-radius: 240px; padding: 13px; max-width: 1140px; margin: 10px auto; }
.tlfelt { position: relative; height: 500px; border-radius: 220px; background: #0B6E39; border: 3px solid #E9C46A; overflow: hidden; }
.tlcoin { display: inline-block; margin-top: 2px; background: rgba(0,0,0,.5); color: #FFD76A; font-weight: 800; font-size: 13px; border-radius: 999px; padding: 1px 9px; }
.tlfelt::before { content: ''; position: absolute; left: 6%; right: 6%; top: 9%; bottom: 9%; border: 2px solid rgba(255,255,255,.16); border-radius: 30px; }
.tlseat { position: absolute; transform: translate(-50%, -50%); text-align: center; width: 132px; z-index: 2; }
.tlava { width: 60px; height: 60px; border-radius: 50%; border: 3px solid #E9C46A; background: #173F2C; display: flex; align-items: center; justify-content: center; margin: 0 auto; overflow: hidden; }
.tlseat.turn .tlava { border: 4px solid #FFC93D; background: #7A5410; }
.tlname { display: inline-block; margin-top: 4px; background: #0B0E1A; color: #fff; border: 2px solid #fff; border-radius: 999px; padding: 1px 10px; font-weight: 800; font-size: 14px; max-width: 128px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tlseat.turn .tlname { background: #FFC93D; color: #4A2503; border-color: #FFC93D; }
.tlfan { position: relative; height: 42px; margin-top: 3px; }
.tlfan i { position: absolute; left: 50%; top: 0; width: 27px; height: 39px; margin-left: -13px; border-radius: 4px; border: 2px solid #fff; background: #2B6CB0 repeating-linear-gradient(45deg, rgba(255,255,255,.28) 0 4px, rgba(255,255,255,0) 4px 8px); }
.tlfan i:nth-child(1) { transform: rotate(-17deg); transform-origin: 50% 100%; }
.tlfan i:nth-child(3) { transform: rotate(17deg); transform-origin: 50% 100%; }
.tlcnt { position: absolute; left: 50%; bottom: -7px; transform: translateX(-50%); background: #0B0E1A; color: #FFC93D; border: 2px solid #FFC93D; border-radius: 999px; padding: 0 8px; font-weight: 800; font-size: 13px; }
.tlbadge { display: inline-block; margin-top: 9px; background: #5B6472; color: #fff; border-radius: 999px; padding: 1px 10px; font-weight: 800; font-size: 13px; }
.tlbadge.gold { background: #FFC93D; color: #4A2503; }
.tlcenter { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); text-align: center; width: 76%; z-index: 1; }
.tlwho { color: #DFF5E5; font-weight: 800; font-size: 17px; margin-bottom: 9px; }
.tlbig { display: inline-block; background: #FFFDF5; color: #26314A; border: 2px solid #D8DEE9; border-radius: 12px; width: 82px; height: 118px; padding-top: 9px; font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 35px; line-height: 1.05; margin: 0 -9px; vertical-align: top; }
.tlbig i { display: block; font-style: normal; font-size: 31px; }
.tlbig.red { color: #D81F3C; }
.tlkind { display: inline-block; margin-top: 12px; background: #FFC93D; color: #4A2503; border-radius: 999px; padding: 2px 16px; font-weight: 800; font-size: 16px; }
.wolfscene { position: relative; height: 480px; border-radius: 26px; overflow: hidden; background-color: #0C1830; background-image: radial-gradient(2px 2px at 22px 30px, rgba(255,255,255,.85) 50%, transparent 51%), radial-gradient(1.5px 1.5px at 70px 84px, rgba(255,255,255,.55) 50%, transparent 51%), radial-gradient(1.5px 1.5px at 118px 44px, rgba(255,255,255,.7) 50%, transparent 51%); background-size: 150px 120px, 210px 170px, 260px 200px; border: 3px solid #0B0E1A; margin: 10px auto; max-width: 940px; }
.wpine { position: absolute; bottom: 24px; width: 56px; background: #060D1D; clip-path: polygon(50% 0, 76% 32%, 63% 32%, 85% 60%, 69% 60%, 90% 90%, 57% 90%, 57% 100%, 43% 100%, 43% 90%, 10% 90%, 31% 60%, 15% 60%, 37% 32%, 24% 32%); z-index: 0; }
.whouse::after { content: ''; position: absolute; left: 50%; top: 58%; width: 16%; height: 14%; margin-left: -8%; background: #FFD76A; opacity: .9; border-radius: 1px; }
.worb::before { content: ''; position: absolute; inset: -16px; border-radius: 50%; background: rgba(255,244,214,.13); }
.wolfscene.day { background-color: #7FB2E0; background-image: none; }
.wolfscene.day .whouse::after { opacity: 0; }
.wolfscene.day .wpine { background: #2C4A73; }
.worb { position: absolute; right: 38px; top: 24px; width: 62px; height: 62px; border-radius: 50%; background: #F5F0D8; }
.wolfscene.day .worb { background: #FFD93D; }
.whouses { position: absolute; left: 0; right: 0; bottom: 0; height: 92px; display: flex; align-items: flex-end; gap: 7px; padding: 0 12px; }
.whouse { flex: 1; position: relative; background: #0D1526; clip-path: polygon(0 100%, 0 34%, 50% 0, 100% 34%, 100% 100%); }
.wolfscene.day .whouse { background: #3D5A80; }
.wseat { position: absolute; transform: translate(-50%, -50%); text-align: center; width: 118px; z-index: 2; }
.wava { width: 56px; height: 56px; border-radius: 50%; border: 3px solid #E9C46A; background: #1D3557; display: flex; align-items: center; justify-content: center; margin: 0 auto; overflow: hidden; }
.wseat.dead .wava { border-color: #5B6472; background: #101623; }
.wname { display: inline-block; margin-top: 3px; background: #0B0E1A; color: #fff; border: 2px solid #fff; border-radius: 999px; padding: 0 9px; font-weight: 800; font-size: 13px; max-width: 114px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wstat { display: inline-block; margin-top: 2px; background: rgba(11,14,26,.78); color: #DFF5E5; border-radius: 999px; padding: 0 8px; font-size: 12px; font-weight: 700; }
.wstat.role { background: #7A1F2B; color: #FFE9EC; }
.wcenter { position: absolute; left: 50%; top: 45%; transform: translate(-50%, -50%); text-align: center; z-index: 1; }
.wemblem { font-size: 62px; line-height: 1; }
.wctext { display: inline-block; margin-top: 6px; background: rgba(11,14,26,.8); color: #fff; border-radius: 999px; padding: 3px 16px; font-weight: 800; font-size: 16px; }
.tlp { display: inline-block; padding: 3px 8px; margin: 2px 1px; border-radius: 8px; background: rgba(255,255,255,.13); font-weight: 800; font-size: 17px; }
.tlp.red { color: #FF9DB0; }
.tlp.sel { background: #FFC93D; color: #26314A; }
.tlp.sel.red { color: #B3122F; }
button.tlp { border: 0; cursor: pointer; font: inherit; pointer-events: auto; }
.lpanel .tlbtns { display: flex; gap: 6px; margin-top: 5px; pointer-events: auto; }
.lpanel.tlwide { width: 512px; max-width: 96vw; }
.tlhand { display: flex; gap: 3px; margin: 3px 0; }
.tlhand .tlp { flex: 1 1 0; min-width: 0; margin: 0; padding: 6px 0; text-align: center; font-size: 16.5px; white-space: nowrap; overflow: hidden; }
.aimrow { display: flex; gap: 4px; align-items: center; margin-top: 4px; flex-wrap: wrap; pointer-events: auto; }
.aimrow .alab { font-weight: 800; min-width: 30px; }
.aimbtn { pointer-events: auto; border: 1px solid rgba(255,255,255,.35); background: rgba(255,255,255,.14); color: #fff; border-radius: 8px; padding: 4px 9px; font-weight: 800; font-size: 14px; cursor: pointer; font-family: 'Baloo 2', cursive; line-height: 1.15; }
.aimbtn.sel { background: #FFC93D; color: #26314A; border-color: #FFC93D; }
.aimbtn.fire { background: #E0392B; border-color: #FF8A7A; font-size: 17px; padding: 7px 16px; }
.aimbtn:disabled { opacity: .4; cursor: default; }
.aimbtn.onlight { color: #26314A; border-color: rgba(38,49,74,.45); background: rgba(38,49,74,.08); }
.aimbtn.onlight.sel { background: #FFC93D; color: #26314A; border-color: #E0A800; }
.tlp.cur { outline: 2px solid #7BE0B8; }
.wolfgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; margin-top: 12px; }
.wolfcard { background: rgba(255,255,255,.92); color: #4A3226; border-radius: 18px; padding: 10px 6px; text-align: center; font-weight: 700; }
.wolfcard.dead { opacity: .62; filter: grayscale(.8); }
.wolfcard .rolechip { display: inline-block; margin-top: 4px; padding: 2px 10px; border-radius: 999px; background: #312E81; color: #fff; font-size: 13px; }
.ngrow { display: flex; gap: 14px; align-items: stretch; margin-top: 6px; }
.ngrow .ngmid { flex: 0 0 auto; min-width: 0; width: calc(100vh - 166px); width: calc(100dvh - 166px); max-width: 58%; margin: 0 auto; }
.chrow { display: flex; gap: 14px; align-items: stretch; justify-content: center; margin-top: 6px; }
.chboard { display: grid; grid-template-columns: repeat(8, 1fr); width: 100%; margin: 0 auto; border: 4px solid #3E2723; border-radius: 10px; overflow: hidden; flex: 0 0 auto; }
.chboard.small { max-width: 430px; }
.chsq { position: relative; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; border: 0; padding: 0; margin: 0; font-family: inherit; }
.chsq.lite { background: #EEEED2; } .chsq.dark { background: #769656; }
.chsq.last { background: #F6F669; } .chsq.dark.last { background: #BACA2B; }
.chsq.check { background: #E05252 !important; }
.chsq.sel { background: #F7EC4B !important; }
.chsq.tgt::after { content: ''; position: absolute; width: 30%; height: 30%; border-radius: 50%; background: rgba(20, 60, 20, .35); }
.chsq.tgtcap::after { content: ''; position: absolute; inset: 4%; border-radius: 50%; border: 4px solid rgba(20, 60, 20, .35); background: transparent; }
.chpc { font-size: 42px; line-height: 1; pointer-events: none; }
.chboard.small .chpc { font-size: 31px; }
.chpc.w { color: #FAFAF5; -webkit-text-stroke: 2.8px #191919; paint-order: stroke fill; text-shadow: 0 0 2px #000, 0 0 6px rgba(0,0,0,.7), 0 2px 3px rgba(0,0,0,.55); }
.chpc.b { color: #161616; text-shadow: 0 0 3px rgba(255,255,255,.35), 0 2px 2px rgba(0,0,0,.3); }
.chcoord { position: absolute; font-size: 10px; font-weight: 700; pointer-events: none; }
.chcoord.rk { left: 2px; top: 1px; } .chcoord.fl { right: 3px; bottom: 1px; }
.chsq.lite .chcoord { color: #769656; } .chsq.dark .chcoord { color: #EEEED2; }
.chside { flex: 0 0 264px; min-width: 0; background: rgba(255,255,255,.14); border-radius: 16px; padding: 10px 12px; }
/* Round 95: the three Round-85 board games carry only a few lines of
   side content — stop stretching their panels to the full board height
   (45-75% of each panel was an empty translucent slab). Chess keeps
   the stretched panel; its content fills it. */
.g-co-caro .chside, .g-co-hum .chside, .g-chieu-tuong .chside { align-self: flex-start; }
.chside .muted { color: #EFE3C0; }
.chside h3 { margin: 0 0 8px; font-size: 17px; }
.chcap { font-size: 25px; letter-spacing: 1px; min-height: 30px; }
.chcap .chpc { font-size: 25px; }
.crboard { display: grid; grid-template-columns: repeat(15, 1fr); width: 100%; margin: 0 auto; border: 3px solid #5D3A1A; border-radius: 8px; overflow: hidden; background: #E8C07A; flex: 0 0 auto; }
.crboard.small { max-width: 430px; }
.crsq { position: relative; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; border: 0; border-right: 1px solid rgba(93,58,26,.5); border-bottom: 1px solid rgba(93,58,26,.5); padding: 0; margin: 0; background: #F3D189; font-family: inherit; }
.crsq.last { background: #FFE066; }
/* Round 87: win cell was #FF9F1C (X mark only 2.45:1). Gold fill lifts
   both marks past 3:1 (X 3.29, O 3.54) and the inset orange frame keeps
   the win line distinct from the pale last-move cell. */
.crsq.win { background: #FFC93D; outline: 3px solid #D97706; outline-offset: -3px; }
/* Round 87: prose rows in the caro side panel — .chatrow is flex, which
   split a rules sentence into separately-wrapping columns. */
.chatrow.block { display: block; }
/* Round 87: legend rows get a dark pill and lightened marks — the board
   mark colours on the old translucent pill measured 1.26/1.36:1. */
.g-co-caro .chside .chatrow.leg { background: rgba(8,16,20,.55); }
.g-co-caro .chside .crmk.x { color: #FF9D9D; }
.g-co-caro .chside .crmk.o { color: #A8C8FF; }
.crmk { font-size: 30px; line-height: 1; pointer-events: none; font-family: 'Baloo 2', cursive; font-weight: 800; }
.crboard.small .crmk { font-size: 15px; }
/* Round 95: on the PLAYER stage the small board variants scale with the
   space actually available — the 430/400px caps are phone sizes, and on
   a desktop player page they shrank the board to ~15% of the stage
   (the same failure Round 94 fixed for OAQ). The host seat panel uses
   the same small variants outside .pstage and keeps the compact caps. */
.stage.pstage .crboard.small { max-width: min(660px, 100%); }
.stage.pstage .crboard.small .crmk { font-size: clamp(15px, 3.2vw, 25px); }
.stage.pstage .hmboard.small { max-width: min(560px, 100%); }
.crmk.x { color: #D81F3C; }
.crmk.o { color: #1565D8; }
.oqboard { display: grid; grid-template-columns: minmax(0, 0.85fr) repeat(5, minmax(0, 1fr)) minmax(0, 0.85fr); grid-template-rows: 1fr 1fr; gap: 6px; width: 100%; margin: 0 auto; flex: 0 0 auto; }
.oqboard.small { max-width: 560px; }
.oqcell { position: relative; background-color: #F7E3B0; background-image: url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/oaq-mat.webp"); background-size: 150px; background-repeat: repeat; border: 2px solid #8A5A2B; border-radius: 14px; min-height: 120px; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4px 2px; margin: 0; color: #3E2723; font-family: inherit; width: 100%; min-width: 0; overflow: hidden; box-sizing: border-box; }
.oqboard.small .oqcell { min-height: 58px; }
.oqcell.quan { background: #EFC65C; border-color: #6D4C1E; border-radius: 46px; grid-row: span 2; }
.oqcell.sel { outline: 4px solid #FFC93D; outline-offset: -2px; }
/* Round 87: the dead-quan cell used opacity:.55, which dimmed its label
   to 2.58:1. The dimming now lives in the cell colour alone — the label
   stays full opacity (5.46:1) and a step larger. */
.oqcell.dead { background: #C99B4A; }
.oqcell.dead .oqlab { opacity: 1; font-size: 13px; }
.oqcell.play { cursor: pointer; }
.oqnum { font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 28px; line-height: 1.05; }
.oqboard.small .oqnum { font-size: 19px; }
/* Round 96: dan pits show real pebble stones (oaq-pebble.png) instead of
   text dots, and the quan pit shows the Canva mandarin figure. */
.oqdots { display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: 2px; max-width: 92%; min-height: 15px; }
.oqpeb { width: 16px; height: auto; display: block; pointer-events: none; }
.oqboard.small .oqpeb { width: 10px; }
.oqfig { height: 92px; width: auto; display: block; pointer-events: none; }
.oqboard.small .oqfig { height: 40px; }
.oqquan { font-size: 46px; line-height: 1.05; }
.oqboard.small .oqquan { font-size: 27px; }
.oqlab { font-size: 12px; font-weight: 700; opacity: .75; }
/* Round 94: OAQ stage composition — the board group (banner, last-move,
   row labels, board) is one centred column; the board sits on a backing
   that hugs it instead of a stage-filling tint slab, and the player
   stage's 'small' board scales fluidly to the full 1240px board on
   desktop (it was hard-capped at 560px, which is why a remote player's
   own screen showed a tiny board in a huge empty stage). */
.stage.g-o-an-quan:has(> .oqcol) { display: flex; flex-direction: column; min-height: calc(100dvh - 178px); }
.stage.g-o-an-quan .oqcol { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center; }
/* Round 96: the board-scene photo sits UNDER the wrap's translucent brown
   layer — as the stage backdrop its carved pits formed a second, misaligned
   board behind the functional grid; as the wrap's tray surface only its wood
   grain and mat show through the padding rim and the 6px cell gaps. */
.stage.g-o-an-quan .oqwrap { width: 100%; max-width: 1288px; margin: 10px auto 0; background: linear-gradient(rgba(56,30,10,.55), rgba(56,30,10,.55)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/oaq-boardscene.webp") center / cover; border: 2px solid rgba(255,205,120,.35); border-radius: 24px; padding: 16px 20px 18px; box-shadow: 0 12px 32px rgba(20,8,0,.35); box-sizing: border-box; }
@media (max-width: 560px) { .stage.g-o-an-quan .oqwrap { padding: 12px 10px 14px; } }
.stage.pstage .oqboard.small { max-width: min(1240px, 100%); }
.stage.pstage .oqboard.small .oqcell { min-height: clamp(58px, 6.4vw, 120px); }
.stage.pstage .oqboard.small .oqnum { font-size: clamp(19px, 1.7vw, 28px); }
.stage.pstage .oqboard.small .oqquan { font-size: clamp(27px, 2.7vw, 46px); }
.stage.pstage .oqboard.small .oqpeb { width: clamp(10px, 1vw, 16px); }
.stage.pstage .oqboard.small .oqfig { height: clamp(54px, 8vw, 92px); }
.hmboard { width: 100%; margin: 0 auto; flex: 0 0 auto; display: block; }
.hmboard.small { max-width: 400px; }
.hmboard text { user-select: none; pointer-events: none; font-family: 'Baloo 2', cursive; }
@media (max-width: 900px) { .chrow { flex-direction: column; } .chside { width: 100%; } }
.g-dua-may-bay { background: #7FB2E0; }
.g-dua-may-bay.afield, .afield.g-dua-may-bay { background-color: #7FB2E0; }
.afield.flysky { background-color: #7FB2E0; background-image: repeating-linear-gradient(0deg, rgba(255,255,255,.13) 0 26px, transparent 26px 92px); }
.aplane { position: absolute; width: 0; height: 0; z-index: 5; }
.aplaneIc { position: absolute; left: 0; top: 0; transform: translate(-50%, -50%); font-size: 57px; line-height: 1; }
.aplane .aname { position: absolute; left: 0; top: 27px; transform: translateX(-50%); }
.aboost { position: absolute; left: -16px; top: 30px; width: 32px; height: 5px; border-radius: 3px; background: rgba(11,14,26,.45); overflow: hidden; }
.aboost i { display: block; height: 100%; background: #FFC93D; }
.agate { position: absolute; width: 74px; height: 74px; margin: -37px 0 0 -37px; border-radius: 50%; border: 6px solid #fff; z-index: 2; pointer-events: none; }
.agatezone { position: absolute; width: 13.75%; height: 24.44%; margin: -6.875% 0 0 -6.875%; border-radius: 50%; border: 2px dashed #fff; z-index: 1; pointer-events: none; } /* Round 88B: the fly gate's capture zone drawn at exactly FLY_GATE_R (2.2u diameter 4.4u = 13.75% of the 32u-wide field); margin % is width-based on both axes and the field is exactly 32:18, so -6.875% centres it on both axes */
.aring2 { position: absolute; transform: translate(-50%, -50%); font-size: 40px; z-index: 1; pointer-events: none; opacity: .9; }
.acloud { position: absolute; transform: translate(-50%, -50%); font-size: 44px; z-index: 1; opacity: .92; pointer-events: none; }
.pgate { position: absolute; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 50%; border: 4px solid #fff; z-index: 2; pointer-events: none; }
.ahand { position: absolute; left: 62%; top: 34%; font-size: 24px; line-height: 1; pointer-events: none; z-index: 3; }
.abullet { position: absolute; width: 11px; height: 11px; margin: -5px 0 0 -5px; border-radius: 50%; background: #FFD23D; border: 2px solid #B45309; z-index: 4; pointer-events: none; }
.aboomfx { position: absolute; transform: translate(-50%, -50%); font-size: 58px; z-index: 5; pointer-events: none; }
.acrate.stuck { background: #7F1D1D; border: 3px solid #EF4444; border-radius: 10px; }
.acrate.tcrate { width: 46px; font-size: 30px; text-align: center; }
.adodgestar { position: absolute; transform: translate(-50%, -50%); font-size: 30px; z-index: 3; pointer-events: none; }
.stormchip { position: absolute; top: 8px; left: 50%; transform: translateX(-50%); background: #C0392B; color: #fff; font-weight: 800; padding: 4px 14px; border-radius: 999px; z-index: 6; font-size: 19px; pointer-events: none; }
.stage.g-ne-dan.storm .afield { background: #57102E; }
.awpnitem { position: absolute; transform: translate(-50%, -50%); font-size: 30px; z-index: 3; pointer-events: none; }
.ngside { flex: 1 1 0; min-width: 0; background: rgba(0,0,0,.28); border-radius: 16px; padding: 10px 12px; overflow: hidden; }
.ngside .muted { color: #EFE3C0; }
.ngside .rrow .muted { color: #7C4A1E; }
/* Round 83 — Ma Sói colour contrast. The global .muted #9C744C fails
   4.5:1 in all three places it appears in this game: 4.49:1 on the dark
   keyboard seat panel (.lpanel, witch "hết thuốc" lines + dead note),
   4.18:1 on the white phone seat card (#myseat, same witch lines),
   4.12:1 on the white dawn-death rows (.rrow, "Một con sói đã gục
   ngã! / Một người vô tội ra đi…"). The only .muted lines inside
   .lpanel/#myseat today are Ma Sói's, so these scoped rules touch
   this game only. Cream on the dark panel: 14.68:1; dark brown on
   white: 7.23:1. Everything else in the game already passes: night/day
   name + status pills 11–17:1, dead-role chip 8.80:1, chat rows 6.96:1,
   role chips 11.42:1, role cards 10.20:1 (measured, Round 83 notes). */
.lpanel .muted { color: #EFE3C0; }
#myseat .muted { color: #7C4A1E; }
.stage.g-ma-soi .rrow .muted { color: #7C4A1E; }
.ngside h3 { margin: 0 0 8px; font-size: 17px; }
.ngside .rrow { margin: 5px 0; padding: 6px 10px; font-size: 14.5px; }
.ngside .chatrow { font-size: 14px; }
.ngside .progbar { height: 9px; background: rgba(0,0,0,.3); border-radius: 99px; overflow: hidden; margin-top: 4px; }
.ngside .progbar i { display: block; height: 100%; border-radius: 99px; }
@media (max-width: 1100px) { .ngrow { flex-direction: column; } .ngside { width: 100%; } .ngrow .ngmid { width: 100%; max-width: 560px; } }
.ngboard { position: relative; width: 100%; padding-top: 100%; margin: 6px auto; background: #FDF6E3; border-radius: 18px; border: 3px solid rgba(0,0,0,.15); }
.ngcell { position: absolute; box-sizing: border-box; border: 1px solid rgba(0,0,0,.18); border-radius: 4px; background: #fff; }
.ngcell.safe { background: #FFE9A8; }
.ngcell.quad { border: none; border-radius: 14px; }
.ngstable { position: absolute; box-sizing: border-box; border: 2px dashed rgba(0,0,0,.25); border-radius: 50%; background: rgba(255,255,255,.85); }
.nghorse { position: absolute; box-sizing: border-box; z-index: 3; }
.nghorseimg { width: 100%; height: 100%; object-fit: contain; display: block; filter: drop-shadow(0 2px 2px rgba(0,0,0,.35)); }
.ngnum { position: absolute; right: -2px; bottom: -2px; min-width: 15px; height: 15px; border-radius: 8px; color: #1A1A1A; font-size: 10px; font-weight: 800; display: flex; align-items: center; justify-content: center; border: 1.5px solid rgba(255,255,255,.85); padding: 0 2px; }
.nghorse.turn { outline: 3px solid #FFC93D; outline-offset: 2px; }
.diceface { display: inline-flex; align-items: center; justify-content: center; width: 74px; height: 74px; border-radius: 16px; background: #fff; color: #312E81; font-size: 44px; box-shadow: 0 4px 0 rgba(0,0,0,.2); }
.bigcircle { width: 250px; height: 250px; border-radius: 50%; margin: 16px auto; display: flex; align-items: center; justify-content: center;
  font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 34px; text-align: center; padding: 20px;
  box-shadow: inset 0 -8px 0 rgba(0,0,0,.15); }
.bigcircle.wait { background: #E84F4F; color: #fff; }
.bigcircle.go { background: #3ED97E; color: #fff; animation: pop .3s ease; }
@keyframes pop { 0% { transform: scale(.6); } 60% { transform: scale(1.12); } 100% { transform: scale(1); } }
.optgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
/* Quiz stage fills the same footprint as a field stage: the card
   used to end right under the answers and leave the bottom half of
   the TV empty beige page (user's all-games interface audit). */
.stage.g-do-vui { display: flex; flex-direction: column; min-height: calc(100dvh - 178px); }
.stage.g-do-vui .optgrid { flex: 1; grid-auto-rows: 1fr; }
.stage.g-do-vui .optgrid .qopt { height: 100%; box-sizing: border-box; }
.opt { border: none; border-radius: 20px; padding: 18px; font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 24px; cursor: pointer;
  background: rgba(255,255,255,.92); color: #4A3226; box-shadow: 0 4px 0 rgba(0,0,0,.18); text-align: left; }
.opt:active { transform: translateY(3px); box-shadow: 0 1px 0 rgba(0,0,0,.18); }
.opt.right { background: #3ED97E; color: #fff; }
.opt.dim { opacity: .55; }
.opt.qopt { color: #fff; display: flex; align-items: center; gap: 12px; }
.opt.qopt .qsh { font-size: 1.15em; flex: none; }
.opt.qopt.q0 { background: #E21B3C; } .opt.qopt.q1 { background: #1368CE; } .opt.qopt.q2 { background: #D89E00; } .opt.qopt.q3 { background: #26890C; }
.opt.qopt.right { outline: 5px solid #fff; outline-offset: -5px; }
.opt.qopt { position: relative; overflow: hidden; }
.opt.qopt .qcnt { margin-left: auto; flex: none; background: rgba(0,0,0,.28); border-radius: 999px; padding: 2px 12px; font-size: 19px; }
.opt.qopt .qbar { position: absolute; left: 0; bottom: 0; height: 7px; background: rgba(255,255,255,.65); }
.rrow .delta { font-weight: 900; font-size: 15px; min-width: 30px; text-align: center; color: #8A7A6D; }
.rrow .delta.up { color: #1E9E50; }
.rrow .delta.down { color: #D43A2F; }
.stage .opt.qopt { font-size: 28px; padding: 24px 20px; min-height: 92px; }
.tbar { height: 12px; background: rgba(0,0,0,.22); border-radius: 999px; overflow: hidden; margin: 10px 0; }
.tbar i { display: block; height: 100%; background: #fff; border-radius: 999px; }
.scorebar { display: flex; gap: 8px; flex-wrap: wrap; margin: 12px 0; }
.scorechip { display: flex; align-items: center; gap: 7px; background: #fff; color: #4A3226; border-radius: 999px; padding: 4px 14px 4px 5px;
  font-weight: 700; font-size: 16px; }
.gapline { font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 19px; color: #8A5A33; }
.pads { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; max-width: 430px; margin: 16px auto; }
.pad { height: 120px; border-radius: 26px; border: none; cursor: pointer; opacity: .45; box-shadow: inset 0 -8px 0 rgba(0,0,0,.2); }
.pad.on { opacity: 1; filter: brightness(1.25); }
.pad:active { opacity: 1; }
.racebar { background: rgba(255,255,255,.25); border-radius: 999px; height: 30px; margin: 8px 0; position: relative; overflow: hidden; }
.racebar i { display: block; height: 100%; border-radius: 999px; }
.racebar b { position: absolute; left: 12px; top: 3px; color: #fff; text-shadow: 0 2px 0 rgba(0,0,0,.25); }
.tapbtn { display: block; width: min(78vw, 340px); height: min(78vw, 340px); margin: 18px auto; border-radius: 50%; border: none; cursor: pointer;
  font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 36px; color: #fff; padding: 24px;
  box-shadow: inset 0 -10px 0 rgba(0,0,0,.18); }
.tapbtn:active { transform: scale(.96); }
.tapbtn.wait { background: #E84F4F; }
.tapbtn.go { background: #3ED97E; animation: pop .3s ease; }
.tapbtn.race { background: #B45FE8; }
.keypad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; max-width: 330px; margin: 12px auto; }
.key { border: none; border-radius: 18px; padding: 16px; font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 24px;
  background: #fff; color: #4A3226; box-shadow: 0 3px 0 rgba(140,90,30,.3); cursor: pointer; }
.key:active { transform: translateY(3px); box-shadow: 0 1px 0 rgba(140,90,30,.3); }
.tapbtn, .opt, .key, .pad, .symbtn, .abtn, .disc, .btn[data-cmd="choose"], .btn[data-cmd="guessSubmit"] { touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.pressed { transform: scale(.93) !important; filter: brightness(1.25); box-shadow: 0 0 0 3px rgba(255,255,255,.8) !important; }
.guessbox { font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 44px; background: #fff; border-radius: 20px;
  padding: 8px 20px; min-height: 74px; box-shadow: inset 0 -5px 0 rgba(140,90,30,.15); }
.podium { display: flex; align-items: flex-end; justify-content: center; gap: 14px; margin-top: 26px; }
.pod { text-align: center; width: 150px; }
.pod .col { border-radius: 18px 18px 0 0; color: #fff; font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 30px;
  display: flex; align-items: flex-start; justify-content: center; padding-top: 8px; box-shadow: inset 0 -8px 0 rgba(0,0,0,.15); }
.rows { margin-top: 12px; }
.rrow { display: flex; align-items: center; gap: 10px; background: #FFFDF8; color: #4A3226; border-radius: 16px; padding: 9px 14px; margin: 7px 0; font-weight: 700; }
.rrow .pts { margin-left: auto; font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 19px; }
.cdwrap { text-align: center; padding: 30px 0; }
.cdnum { font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 150px; line-height: 1; color: #fff; text-shadow: 0 6px 0 rgba(0,0,0,.18); animation: pop .45s ease; }
/* Round 42 screen transitions (user: screens cut hard, nothing
   lively between them). Every structural render fades + rises the
   new screen in; the podium columns grow; the team banner pops.
   All transform/opacity, all outside the per-frame play path (the
   perf blanket still cancels animation mid-game). */
#app.vin > :first-child { animation: vin .22s ease-out; }
@keyframes vin { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
.podium .col { animation: colgrow .55s cubic-bezier(.2, 1.4, .4, 1); transform-origin: bottom; }
.podium .pod:nth-child(1) .col { animation-delay: .10s; animation-fill-mode: backwards; }
.podium .pod:nth-child(2) .col { animation-delay: 0s; animation-fill-mode: backwards; }
.podium .pod:nth-child(3) .col { animation-delay: .22s; animation-fill-mode: backwards; }
@keyframes colgrow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
.teambanner { animation: winpop .5s cubic-bezier(.2, 1.6, .4, 1); }
@keyframes winpop { 0% { transform: scale(.8); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
.confetti { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 60; }
.confetti i { position: absolute; top: -16px; width: 8px; height: 14px; border-radius: 2px; opacity: 0; animation: cfall linear forwards; }
@keyframes cfall { 0% { opacity: 1; transform: translateY(0) rotate(0deg); } 85% { opacity: 1; } 100% { opacity: 0; transform: translateY(102vh) rotate(680deg); } }
.cdnum.punch { animation: cdPunch .45s ease; }
@keyframes cdPunch { 0% { transform: scale(1.6); } 55% { transform: scale(.93); } 100% { transform: scale(1); } }
.g-cuop-sao { background: #241A04; }
.g-giu-vuong-mien { background: #1E0A38; }
.g-chung-mot-than { background: #1E1040; }
.g-day-hop { background: #241503; }
.g-xe-tank { background: #0B2018; }
.g-dat-bom { background: #241006; }
.g-thu-thanh { background: #06222E; }
.g-nguoi-que { background: #2A0A16; }
.g-den-lua-nuoc { background: #241305; }
.fplat { position: absolute; z-index: 1; pointer-events: none; border-radius: 7px; background: linear-gradient(to bottom, #5DBB4A 0, #5DBB4A 30%, #7A4A26 30%, #8A5A33 100%); border: 2px solid #5D3A1A; }
.fplat.oneway { background: linear-gradient(to bottom, #7ED957 0, #7ED957 34%, #A0714F 34%, #B08968 100%); border-color: #6B4A2A; }
.fplat.oneway::after { content: ''; position: absolute; left: -2px; right: -2px; top: 100%; height: 11px; background: #B08968; border: 2px solid #6B4A2A; border-top: none; border-radius: 0 0 7px 7px; }
.admg { font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 15px; line-height: 1; text-shadow: 0 2px 0 rgba(0,0,0,.5); min-height: 16px; }
.tbrick { position: absolute; z-index: 1; pointer-events: none; border-radius: 4px; background: #4A2F1B; border: 2px solid #FFC46E; }
.tpool { position: absolute; z-index: 1; pointer-events: none; border-radius: 8px 8px 4px 4px; overflow: hidden; }
/* FLAT: pool shine sweep removed. */
.tpool.red { background: #FF5A3C; }
.tpool.blue { background: #3FA9F5; }
.tpool.green { background: #8CE03A; }
/* FLAT: poolGlow removed. */
.tgem { position: absolute; width: 15px; height: 15px; margin: -7.5px 0 0 -7.5px; z-index: 2; pointer-events: none; }
.tgem i { display: block; width: 100%; height: 100%; transform: rotate(45deg); }
.tgem { width: 22px; height: 22px; margin: -11px 0 0 -11px; }
.tgem i { transform: none; background-size: contain; background-repeat: no-repeat; background-position: center; }
.tgem.lua i { background-color: #FF5A3C; background-image: url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/sprite-gem-lua.webp"); }
.tgem.nuoc i { background-color: #3FA9F5; background-image: url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/sprite-gem-nuoc.webp"); }
.tgem.taken { display: none; }
/* FLAT: gemBob removed. */
.tgate { position: absolute; z-index: 2; pointer-events: none; border-radius: 4px; background: #454E61; border: 2px solid #DCE6FF; transition: opacity .18s linear; }
.tgate.open { opacity: 0; }
.tbtn { position: absolute; z-index: 1; pointer-events: none; border-radius: 5px; background: #E8A812; border: 2px solid #FFF0BE; }
.tdoor { position: absolute; z-index: 1; pointer-events: none; border-radius: 9px 9px 3px 3px; border: 3px solid; }
.tdoor.lua { border-color: #FF7A50; background: rgba(255,110,60,.35); }
.tdoor.nuoc { border-color: #5FC2FF; background: rgba(90,180,255,.35); }
.achar { position: absolute; transform: translate(-50%, -50%); transition: left .18s linear, top .18s linear; text-align: center; z-index: 3; pointer-events: none; }
.achar svg { display: block; margin: 0 auto; }
.ablob svg.swsvg { width: 198px; height: 95px; } /* Round 88B: wide swing canvas, same scale as the 95px fighter svg */
.achar.home { filter: brightness(1.5); }
/* --- Wave 5 stages ---------------------------------------------------------
   da-bong plays in a 32 x 18 space on the wide 16:9 field; can-goc in a
   24 x 16 space on the 3:2 field; ech-op reuses the square temple field. */
.afield.wide { aspect-ratio: 95 / 48; width: min(100%, max(340px, calc((100vh - 150px) * 95 / 48))); width: min(100%, max(340px, calc((100dvh - 150px) * 95 / 48))); }
.afield.art { aspect-ratio: 16 / 9; width: min(100%, max(340px, calc((100vh - 190px) * 16 / 9))); width: min(100%, max(340px, calc((100dvh - 190px) * 16 / 9))); }
.g-da-bong { background: #0B3D1E; }
.g-ech-op { background: #2E1C07; }
.g-can-goc { background: #79BFE8; }
.spitch { position: absolute; z-index: 1; pointer-events: none; border-radius: 5px; background: #14532D; border: 2px solid #A0FFBE; }
.spitch.wall { background: linear-gradient(to right, rgba(16,24,40,.18), rgba(16,24,40,.55) 55%, rgba(16,24,40,.18)); border-color: rgba(255,255,255,.55); }
.sgoalbox { position: absolute; z-index: 0; pointer-events: none; border: 3px solid rgba(255,255,255,.9); border-radius: 4px; background: repeating-linear-gradient(45deg, rgba(255,255,255,.16) 0 6px, rgba(255,255,255,.03) 6px 12px); }
.sball { position: absolute; width: 4.4%; aspect-ratio: 1; z-index: 3; pointer-events: none; transform: translate(-50%, -50%); transition: left .18s linear, top .18s linear; background: radial-gradient(circle, rgba(255,255,255,.95) 0 52%, rgba(255,255,255,0) 70%); border-radius: 50%; }
.ballimg { width: 100%; height: 100%; display: block; }
.tankrot { display: inline-block; line-height: 0; transform-origin: 50% 50%; }
.tankimg { rotate: 90deg; display: block; }
.planeimg { rotate: 45deg; display: block; }
.bombimg { width: 36px; height: 36px; display: block; }
.pfield .bombimg { width: 20px; height: 20px; }
.crysimg { display: block; margin: 0 auto; }
.pfield .crysimg { height: 40px; }
.boatimg { rotate: 90deg; display: block; }
.frogwrap { position: relative; display: inline-block; line-height: 0; }
.frogimg { display: block; }
.frogbelly { position: absolute; left: 50%; bottom: 4%; transform: translateX(-50%); width: 36%; height: 27%; border-radius: 50%; border: 2px solid rgba(0,0,0,.35); }
.bighead { position: relative; display: inline-block; width: 46px; height: 54px; line-height: 0; }
.bighead .mascotimg { position: absolute; left: 0; top: 0; }
.bigheadbody { position: absolute; left: 9px; bottom: 0; width: 28px; height: 13px; border-radius: 6px 6px 3px 3px; border: 1.5px solid rgba(0,0,0,.3); }
.goalbanner { position: absolute; left: 50%; top: 34%; transform: translate(-50%, -50%); z-index: 6; font-family: 'Baloo 2', cursive; font-weight: 800; font-size: clamp(30px, 6.2vw, 64px); color: #FFE066; text-shadow: 0 4px 0 rgba(120,53,15,.85); animation: pop .45s ease; pointer-events: none; white-space: nowrap; }
.fspike { position: absolute; z-index: 1; pointer-events: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='14'%3E%3Cpath d='M0 14 L9 0 L18 14 Z' fill='%232E2A33'/%3E%3Cpath d='M0 14 L9 0 L18 14 Z' fill='none' stroke='%23B9B3C7' stroke-width='1.4'/%3E%3C/svg%3E"); background-repeat: repeat-x; background-position: bottom left; background-size: 18px 100%; }
.fdoor { position: absolute; z-index: 1; pointer-events: none; border-radius: 9px 9px 3px 3px; border: 3px solid #3ED97E; background: rgba(62,217,126,.35); }
.ffly { position: absolute; width: 27px; height: 27px; margin: -13.5px 0 0 -13.5px; border-radius: 50%; z-index: 2; pointer-events: none; transition: left .18s linear, top .18s linear; background: radial-gradient(circle, #26232E 0 32%, #EDEDF2 36% 100%); box-shadow: 0 0 0 3px rgba(255,255,255,.35); }
.ffly.taken { opacity: 0; }
.ffly.gold { width: 38px; height: 38px; margin: -19px 0 0 -19px; background: radial-gradient(circle, #8A5A00 0 30%, #FFD23E 38% 72%, #FFF3BF 100%); box-shadow: 0 0 0 3px rgba(255,210,62,.55), 0 0 14px 4px rgba(255,210,62,.5); }
.afrog { position: absolute; transform: translate(-50%, -50%); transition: left .18s linear, top .18s linear; text-align: center; z-index: 3; pointer-events: none; }
.afrog svg { display: block; margin: 0 auto; width: 58px; height: 58px; }
.afrog.carry svg { filter: none; }
.fcrate { position: absolute; width: 3.75%; aspect-ratio: 1; transform: translate(-50%, -50%); z-index: 2; pointer-events: none; transition: left .18s linear, top .18s linear; display: flex; align-items: center; justify-content: center; font-size: 22px; background: #8A5518; border: 3px solid #E8B96A; border-radius: 8px; }
.artwrap { position: absolute; inset: 0; }
.artwrap.cgbg { background: url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-can-goc.webp") center / cover no-repeat; }
.artwrap svg { width: 100%; height: 100%; display: block; }
.boomflash { position: absolute; border-radius: 50%; z-index: 5; pointer-events: none; transform: translate(-50%, -50%); background: rgba(255,180,80,.8); width: 13%; padding-top: 13%; opacity: .85; animation: boomPop .5s ease-out; }
@keyframes boomPop { from { width: 4%; padding-top: 4%; opacity: 1; } to { width: 19%; padding-top: 19%; opacity: 0; } }
.aframe { position: absolute; border: 3px solid #78DCFF; border-radius: 14px; pointer-events: none; }
.ablock { position: absolute; z-index: 1; pointer-events: none; border-radius: 9px; background: linear-gradient(to bottom, #D9B77C 0, #C8A35F 45%, #B08D4C 100%); border: 2px solid #7A5C28; border-top: 6px solid #EBD09A; }
.ablock.soft { background: #8A5A33; border-color: #5B3A1E; border-top-color: #C98F4E; background-image: repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 2px, transparent 2px 12px); }
.ablock.hedge { background: #256B3D; border-color: #0E3520; border-top: 6px solid #3E7C4F; background-image: radial-gradient(circle at 30% 35%, rgba(255,255,255,.14) 0 3px, transparent 4.5px), radial-gradient(circle at 70% 65%, rgba(0,0,0,.18) 0 4px, transparent 5.5px); background-size: 26px 26px, 34px 34px; }
.orbwrap { position: relative; display: inline-block; }
.abarrel { position: absolute; left: 50%; top: 50%; width: 42px; height: 11px; margin-top: -5.5px; transform-origin: 0 50%; border-radius: 4px; background: #FFC93D; pointer-events: none; }
.ashell { position: absolute; width: 17px; height: 17px; margin: -8.5px 0 0 -8.5px; border-radius: 50%; z-index: 3; pointer-events: none; background: #FFC93D; border: 2px solid #FF7A1A; }
.bhard { position: absolute; z-index: 1; pointer-events: none; border-radius: 5px; background: #374151; border: 2px solid #DCE6FF; }
.bdoom { position: absolute; z-index: 1; width: 6.25%; height: 11.1111%; transform: translate(-50%, -50%); pointer-events: none; border-radius: 5px; background: #7F1D2D; border: 2px solid #FF6B81; color: #FFD9DE; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 15px; }
.pfield .bdoom { font-size: 8px; border-width: 1px; }
.bsoft { position: absolute; z-index: 1; pointer-events: none; border-radius: 5px; background: #96622A; border: 2px solid #FFD696; }
.abomb { position: absolute; z-index: 2; transform: translate(-50%, -50%); pointer-events: none; font-size: 54px; line-height: 1; animation: bombPulse .5s ease-in-out infinite alternate; } /* Round 88B: 30px -> 54px — a solid bomb blocks its whole 2u cell (1.9u across); the picture now fills ~1.0u of it instead of 0.55u. The solid itself stays cell-sized (genre rule + Round 77 escape tuning) */
.abpv { position: absolute; width: 6.25%; height: 11.1111%; z-index: 1; pointer-events: none; background: rgba(255,80,40,.24); border: 1.5px solid rgba(255,120,60,.6); border-radius: 4px; }
.abomb .bsec { position: absolute; top: -7px; right: -11px; background: #141824; color: #FFD93D; font-size: 13px; font-weight: 800; line-height: 1.45; padding: 0 5px; border-radius: 999px; border: 1.5px solid rgba(255,217,61,.6); }
.aitem { position: absolute; z-index: 1; transform: translate(-50%, -50%); pointer-events: none; font-size: 25px; line-height: 1; background: #FFD93D; border: 3px solid #141824; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; }
@keyframes bombPulse { from { scale: 1; } to { scale: 1.22; } }
.ablast { position: absolute; z-index: 2; pointer-events: none; border-radius: 6px; background: rgba(255,140,40,.75); }
/* Hitbox truth (Round 76): slime sprites are sized FROM the engine
   radius — the visible body is 0.523 of the art canvas for every
   type, so box width % = r x 11.95 of the field width makes the
   drawn body exactly 2r wide, matching the shell hit test. The old
   fixed-px sizes (24-92px) were far smaller than the radii, so
   shells killed slimes 23-40px before visual contact. */
.aslime { position: absolute; width: 8.4%; aspect-ratio: 1; margin: -4.2% 0 0 -4.2%; z-index: 1; pointer-events: none; transition: left .18s linear, top .18s linear; background: url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/slime-basic.webp") center / contain no-repeat; }
.aslime.big { width: 12%; margin: -6% 0 0 -6%; background-image: url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/slime-boss.webp"); }
.aslime.t-fast { width: 6%; margin: -3% 0 0 -3%; background-image: url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/slime-fast.webp"); }
.aslime.t-armor { width: 10.2%; margin: -5.1% 0 0 -5.1%; background-image: url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/slime-armor.webp"); }
.aslime.t-split { background-image: url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/slime-split.webp"); }
.aslime.t-small { width: 5.4%; margin: -2.7% 0 0 -2.7%; background-image: url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/slime-small.webp"); }
.aslime.t-med { width: 10.2%; margin: -5.1% 0 0 -5.1%; background-image: url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/slime-basic.webp"); }
.aslime.t-ghost { background-image: url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/slime-ghost.webp"); }
.aslime.t-ghost.ghide { opacity: .25; }
.aslime.t-boss { width: 19.1%; margin: -9.55% 0 0 -9.55%; background-image: url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/slime-boss.webp"); }
.apad { position: absolute; transform: translate(-50%, -50%); width: 54px; height: 54px; border: 2px dashed #F5CBA7; border-radius: 12px; background: rgba(0,0,0,.25); display: flex; align-items: center; justify-content: center; font-size: 26px; z-index: 1; pointer-events: none; }
.apad.built { border-style: solid; border-color: #F39C12; background: rgba(0,0,0,.45); }
.apadlv { position: absolute; bottom: -14px; left: 50%; transform: translateX(-50%); font-size: 10px; color: #FDEBD0; white-space: nowrap; background: rgba(8,8,20,.68); padding: 0 5px; border-radius: 99px; }
.aslime i { position: absolute; top: 32%; width: 5px; height: 7px; border-radius: 50%; background: #10331C; }
.aslime i:first-child { left: 30%; } .aslime i:last-child { right: 30%; }
.acrystal { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 1; text-align: center; pointer-events: none; font-size: 44px; line-height: 1; }
.acrystal .chp { font-size: 13px; letter-spacing: 1px; }
.pips { display: flex; gap: 9px; justify-content: center; margin: 16px 0; }
.pip { width: 30px; height: 30px; border-radius: 50%; border: 3px solid rgba(255,255,255,.5); background: rgba(255,255,255,.08); }
.pip.done { background: #FFC93D; border-color: #FFE9A8; }
.pip.now { border-color: #FFC93D; }
.symbtn { font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 21px; border: none; border-radius: 16px; padding: 16px 0; color: #fff; box-shadow: 0 3px 0 rgba(0,0,0,.3); }
.symgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 12px 0; }
.impq { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 12px 0; }
.impq .qcard { background: rgba(255,255,255,.1); border: 2px solid rgba(255,255,255,.25); border-radius: 16px; padding: 14px; }
.mystep { display: inline-block; background: rgba(255,255,255,.13); border-radius: 12px; padding: 7px 13px; margin: 4px; font-weight: 800; }
.g-cheo-thuyen { background: #062A3F; }
.g-day-ra { background: #1D0B20; }
.g-ne-dan { background: #150826; }
.stage.neon-stage h2 { text-shadow: none; }
.aball { position: absolute; width: 34px; height: 34px; border-radius: 50%; z-index: 1;
  background: #FF8C42; transform: translate(-50%, -50%);
  transition: left .18s linear, top .18s linear; border: 2px solid #D63C14; }
/* Né Laze beams: plain flat divs, geometry set once by syncLasers.
   Warn blinks (the telegraph), fire is solid. Low = red, high =
   violet. The jump lifts the blob's face and leaves a flat ground
   shadow so airborne reads at a glance. */
.alaser { position: absolute; pointer-events: none; z-index: 1; }
.alaser.low { background: #FF4757; }
.alaser.track.warn { background: #FF8A00; outline: 2px dashed #FFD23E; outline-offset: 1px; }
.alaser.track.warn.high { background: rgba(255, 138, 0, .16); }
/* HIGH beams read differently by SHAPE, not just colour (UI
   reference pass — colour is never the only channel): a high beam
   is TWO bars with a gap you stay under, drawn by two child bars;
   a low beam is one solid bar you jump over. High also blinks
   slower while warning. */
.alaser.high { background: transparent; }
.alaser.high i { position: absolute; display: block; background: #B565FF; }
.alaser.h.high i { left: 0; right: 0; height: 38%; }
.alaser.h.high i:first-child { top: 0; }
.alaser.h.high i:last-child { bottom: 0; }
.alaser.v.high i { top: 0; bottom: 0; width: 38%; }
.alaser.v.high i:first-child { left: 0; }
.alaser.v.high i:last-child { right: 0; }
.alaser.warn { opacity: .8; }
.alaser.low.warn { background: repeating-linear-gradient(45deg, #FF4757 0 10px, rgba(255,71,87,.25) 10px 20px); }
.alaser.high.warn i { background: repeating-linear-gradient(45deg, #B565FF 0 10px, rgba(181,101,255,.25) 10px 20px); }
.alaser.fire { opacity: 1; }
@keyframes laserBlink { 50% { opacity: .12; } }
.ablob.air.air svg, .ablob.air.air .mascotimg { transform: translateY(-26px) scale(1.1); }
.ablob.air::after { content: ''; position: absolute; left: 50%; bottom: -4px; width: 48px; height: 10px; transform: translateX(-50%); background: rgba(0,0,0,.48); border-radius: 50%; }
.alaser .alab { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); color: #fff; font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 16px; padding: 3px 12px; border-radius: 999px; white-space: nowrap; pointer-events: none; z-index: 3; }
.alaser.low .alab { background: rgba(178, 24, 38, .92); }
.alaser.high .alab { background: rgba(96, 32, 168, .92); }
.rope { position: relative; height: 40px; border-radius: 999px; margin: 16px 0;
  background: linear-gradient(90deg, #4FA8E8 0 50%, #F77FB0 50% 100%); box-shadow: inset 0 -6px 0 rgba(0,0,0,.18); }
.rope .mid { position: absolute; left: 50%; top: -6px; bottom: -6px; width: 4px; background: #fff; transform: translateX(-50%); border-radius: 2px; }
.rope .knot { position: absolute; top: 50%; width: 34px; height: 34px; border-radius: 50%; background: #FFC93D;
  border: 4px solid #fff; transform: translate(-50%, -50%); transition: left .3s; }
.chatrow { display: flex; gap: 8px; align-items: center; background: rgba(255,255,255,.22); border-radius: 14px; padding: 7px 12px; margin: 6px 0; font-weight: 700; text-align: left; }
.chatbox { max-width: 880px; margin: 12px auto; background: rgba(20,16,40,.45); border: 2px solid rgba(255,255,255,.4); border-radius: 18px; padding: 12px 16px; }
.afield { position: relative; width: min(100%, max(340px, calc((100vh - 190px) * 16 / 9))); width: min(100%, max(340px, calc((100dvh - 190px) * 16 / 9))); aspect-ratio: 16 / 9; margin: 6px auto; border-radius: 18px;
  background: rgba(255,255,255,.06);
  border: 5px solid #241A12;
  box-shadow: inset 0 0 0 3px rgba(255,255,255,.22), inset 0 0 0 7px rgba(0,0,0,.16); }
/* Arena floors (visual pass, references: real arena/party games):
   every field gets its own flat floor tone plus a faint static
   checker so the surface reads as a designed pitch, not an empty
   box. Static backgrounds only — nothing here repaints per frame. */
.g-day-ra .afield, .g-xe-tank .afield, .g-dat-bom .afield, .g-cuop-sao .afield,
.g-giu-vuong-mien .afield, .g-chung-mot-than .afield, .g-day-hop .afield,
.g-thu-thanh .afield, .g-nguoi-que .afield, .g-ech-op .afield {
  background-image: linear-gradient(45deg, rgba(255,255,255,.026) 25%, transparent 25%, transparent 75%, rgba(255,255,255,.026) 75%), linear-gradient(45deg, rgba(255,255,255,.026) 25%, transparent 25%, transparent 75%, rgba(255,255,255,.026) 75%);
  background-size: 68px 68px; background-position: 0 0, 34px 34px; }
/* Round 42 arena backdrops (Canva): the art lives INSIDE the field
   now, under the movers. The flat background-color of each game
   stays underneath as the fallback while the image loads. */
.g-day-ra .afield { background-image: linear-gradient(rgba(8,8,24,.16), rgba(8,8,24,.16)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-day-ra.webp"); background-size: cover; background-position: center; }
.g-ne-dan .afield { background-image: linear-gradient(rgba(8,8,24,.10), rgba(8,8,24,.10)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-ne-dan.webp"); background-size: cover; background-position: center; }
.g-cuop-sao .afield { background-image: linear-gradient(rgba(8,8,24,.42), rgba(8,8,24,.42)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-cuop-sao.webp"); background-size: cover; background-position: center; }
.g-giu-vuong-mien .afield { background-image: linear-gradient(rgba(8,8,24,.16), rgba(8,8,24,.16)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-giu-vuong-mien.webp"); background-size: cover; background-position: center; }
.g-xe-tank .afield { background-image: linear-gradient(rgba(8,8,24,.10), rgba(8,8,24,.10)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-xe-tank.webp"); background-size: cover; background-position: center; }
.g-dat-bom .afield { background-image: linear-gradient(rgba(8,8,24,.22), rgba(8,8,24,.22)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-dat-bom.webp"); background-size: cover; background-position: center; }
.g-thu-thanh .afield { background-image: linear-gradient(rgba(8,8,24,.14), rgba(8,8,24,.14)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-thu-thanh.webp"); background-size: cover; background-position: center; }
.g-nguoi-que .afield { background-image: linear-gradient(rgba(8,8,24,.08), rgba(8,8,24,.08)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-nguoi-que.webp"); background-size: cover; background-position: center; }
.g-den-lua-nuoc .afield { background-image: linear-gradient(rgba(8,8,24,.14), rgba(8,8,24,.14)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-den-lua-nuoc.webp"); background-size: cover; background-position: center; }
.g-da-bong .afield { background-image: linear-gradient(rgba(8,8,24,.10), rgba(8,8,24,.10)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-da-bong.webp"); background-size: cover; background-position: center; }
.g-ech-op .afield { background-image: linear-gradient(rgba(8,8,24,.14), rgba(8,8,24,.14)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-ech-op.webp"); background-size: cover; background-position: center; }
.g-dua-may-bay .afield { background-image: linear-gradient(rgba(8,8,24,.06), rgba(8,8,24,.06)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-dua-may-bay.webp"); background-size: cover; background-position: center; }
.g-chung-mot-than .afield { background-image: linear-gradient(rgba(8,8,24,.10), rgba(8,8,24,.10)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-chung-mot-than.webp"); background-size: cover; background-position: center; }
.g-day-hop .afield { background-image: linear-gradient(rgba(8,8,24,.16), rgba(8,8,24,.16)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-day-hop.webp"); background-size: cover; background-position: center; }
.g-cheo-thuyen .afield { background-image: linear-gradient(rgba(8,8,24,.08), rgba(8,8,24,.08)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-cheo-thuyen.webp"); background-size: cover; background-position: center; }
.stage.g-do-vui { background-image: linear-gradient(rgba(8,8,24,.34), rgba(8,8,24,.34)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-do-vui.webp"); background-size: cover; background-position: center; }
.stage.g-ma-soi { background-image: linear-gradient(rgba(8,8,24,.30), rgba(8,8,24,.30)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-ma-soi.webp"); background-size: cover; background-position: center; }
/* Round 87: Canva backdrops for the 4 new board games. The art is LIGHT
   (cream paper / sand / pale clearing / peach), so each stage carries a
   deep hue-matched radial tint — near-full strength over the centre
   for caro/hum (board + banner + side-panel zone, keeping every audited text ratio),
   easing toward the edges so the art stays visible around the board —
   plus a light uniform wash. Tint strengths set from the Round 87 audit
   numbers and re-measured on the fixed screenshots (ROUND87_NOTES.md). */
.stage.g-co-caro { background-image: radial-gradient(118% 96% at 50% 42%, rgba(6,36,46,.80) 0, rgba(6,36,46,.80) 54%, rgba(6,36,46,.62) 76%, rgba(6,36,46,.42) 100%), linear-gradient(rgba(6,36,46,.18), rgba(6,36,46,.18)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-co-caro.webp"); background-size: cover; background-position: center; }
/* Round 95: caro gets the CTU treatment — the stage tint eases (above)
   so the backdrop art reads, and the title/banner lines sit on dark
   pills so their contrast no longer depends on the tint. */
.stage.g-co-caro > h2 { display: inline-block; background: rgba(6,26,34,.85); border-radius: 99px; padding: 3px 16px; }
.stage.g-co-caro > .center { background: rgba(6,26,34,.85); border-radius: 99px; padding: 3px 18px; width: fit-content; max-width: 97%; margin-left: auto; margin-right: auto; }
/* Round 95 (measured): with the tint eased, the shared translucent
   side panel fell to 3.1-5.2:1 where the light pencil art sits behind
   it — caro's panel gets a deep backing like CTU's (Round 87). Hum's
   panel measured 7.3-9.0:1 over the uniformly dark jungle art and
   keeps the shared panel. */
.stage.g-co-caro .chside { background: rgba(8,30,40,.82); }
.stage.g-o-an-quan { background-image: radial-gradient(120% 100% at 50% 50%, rgba(40,16,5,.30) 0, rgba(40,16,5,.30) 55%, rgba(40,16,5,.20) 78%, rgba(40,16,5,.10) 100%), linear-gradient(rgba(40,16,5,.05), rgba(40,16,5,.05)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-o-an-quan.webp"); background-size: cover; background-position: center 22%; }
.stage.g-co-hum { background-image: radial-gradient(115% 95% at 50% 45%, rgba(20,38,8,.82) 0, rgba(20,38,8,.82) 55%, rgba(20,38,8,.64) 78%, rgba(20,38,8,.40) 100%), linear-gradient(rgba(20,38,8,.14), rgba(20,38,8,.14)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-co-hum.webp"); background-size: cover; background-position: center; }
/* Round 95: same pill treatment as caro for the hum title/banner. */
.stage.g-co-hum > h2 { display: inline-block; background: rgba(14,26,6,.85); border-radius: 99px; padding: 3px 16px; }
.stage.g-co-hum > .center { background: rgba(14,26,6,.85); border-radius: 99px; padding: 3px 18px; width: fit-content; max-width: 97%; margin-left: auto; margin-right: auto; }
.stage.g-chieu-tuong { background-image: radial-gradient(115% 95% at 50% 45%, rgba(34,12,60,.42) 0, rgba(34,12,60,.42) 55%, rgba(34,12,60,.28) 78%, rgba(34,12,60,.15) 100%), linear-gradient(rgba(34,12,60,.08), rgba(34,12,60,.08)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-chieu-tuong.webp"); background-size: cover; background-position: center; }
/* Round 87 polish: the OAQ/CTU tints above are lightened so the courtyard
   art reads across the whole stage. The stage-level text lines of those
   two games therefore sit on dark pills (the .aname pattern), so their
   contrast no longer depends on the art behind them; the CTU board and
   side panel get their own deep panels for the same reason. */
.stage.g-o-an-quan > h2 { display: inline-block; background: rgba(18,8,2,.84); border-radius: 99px; padding: 3px 16px; }
.stage.g-chieu-tuong > h2 { display: inline-block; background: rgba(14,5,30,.84); border-radius: 99px; padding: 3px 16px; }
.stage.g-o-an-quan > .center, .stage.g-o-an-quan .center.baloo { background: rgba(18,8,2,.84); border-radius: 99px; padding: 3px 18px; width: fit-content; max-width: 97%; margin-left: auto; margin-right: auto; }
.stage.g-chieu-tuong > .center { background: rgba(14,5,30,.84); border-radius: 99px; padding: 3px 18px; width: fit-content; max-width: 97%; margin-left: auto; margin-right: auto; }
.stage.g-chieu-tuong .chside { background: rgba(24,9,48,.82); }
.g-day-ra .afield { background-color: #23235C; }
.g-xe-tank .afield { background-color: #3F7A34; }
.g-dat-bom .afield { background-color: #1E4634; }
.g-cuop-sao .afield { background-color: #2A1A4E; }
.g-giu-vuong-mien .afield { background-color: #3A2A10; }
.stage.g-giu-vuong-mien.rush .afield { background-color: #6D214F; }
.g-chung-mot-than .afield { background-color: #0E4A44; }
.g-day-hop .afield { background-color: #4A3220; }
.g-thu-thanh .afield { background-color: #26314A; }
.g-nguoi-que .afield { background-color: #3A2A4E; }
.g-ech-op .afield { background-color: #14424E; }
.g-ne-dan .afield { background-color: #0D1526; background-image: linear-gradient(rgba(120,220,255,.08) 2px, transparent 2px), linear-gradient(90deg, rgba(120,220,255,.08) 2px, transparent 2px); background-size: 46px 46px; }
.g-da-bong .afield.ice { background-image: linear-gradient(rgba(150,195,235,.40), rgba(150,195,235,.40)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-da-bong.webp"); background-size: cover; background-position: center; }
.g-dat-bom .afield { background-color: #2E7D3B; background-image: linear-gradient(45deg, #379548 25%, transparent 25%, transparent 75%, #379548 75%), linear-gradient(45deg, #379548 25%, transparent 25%, transparent 75%, #379548 75%); background-size: 92px 92px; background-position: 0 0, 46px 46px; }
.bsoft { background-image: repeating-linear-gradient(0deg, rgba(0,0,0,.16) 0 2px, transparent 2px 13px); }
.bhard { border-top: 3px solid #637691; }
.aring { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); border-radius: 50%;
  background: transparent;
  border: 2px solid rgba(120,220,255,.5); }
/* The day-ra / ne-dan ring is resized by patchPositions via transform
   scale on a fixed full-field basis (compositor work) instead of
   width/height (a full repaint of this giant bordered circle on every
   patch). The old width/height transition is gone with it: the 125ms
   patch cadence steps the shrink, which reads fine at ring speed. */
.aring.dynring { width: 100%; height: 100%; transition: transform .13s linear; }
/* Mini live field on the PHONE player page: until now a phone
   player in an arena game saw only a D-pad and a hint to watch the
   TV — anyone playing from another room or house played blind and
   (rightly) called it lag. The same patchPositions/rafLoop
   machinery drives this field; movers shrink to phone scale. */
/* Round 104 (was R103 finding #2): width:100% made the own field
   as wide as the desktop container and aspect-ratio then pushed
   its bottom below the fold (measured 1882x1059 at 1920x1017 —
   the lower rows of soccer/bomber were off-screen). Cap the width
   by viewport height like the host stage rule, with the base
   rule's 340px floor kept: on phones 100% is the smaller value
   and nothing changes. */
.afield.pfield { width: min(100%, max(340px, calc((100vh - 230px) * 16 / 9))); width: min(100%, max(340px, calc((100dvh - 230px) * 16 / 9))); margin: 0 auto 8px; }
.afield.pfield.wide { width: min(100%, max(340px, calc((100vh - 230px) * 95 / 48))); width: min(100%, max(340px, calc((100dvh - 230px) * 95 / 48))); }
.pfield .ablob svg { width: 28px; height: 28px; }
.pfield .ablob svg.swsvg { width: 58px; height: 28px; } /* Round 88B: swing canvas at the pfield scale */
.pfield .afrog svg { width: 30px; height: 30px; }
.pfield .achar svg { width: 26px; height: 26px; }
.pfield .aname { font-size: 9px; padding: 0 5px; }
.pfield .alives { font-size: 8px; }
.pfield .aball { width: 15px; height: 15px; margin: -7.5px 0 0 -7.5px; }
.pfield .ashell { width: 9px; height: 9px; margin: -4.5px 0 0 -4.5px; }
.pfield .aslime { width: 17px; height: 17px; margin: -8.5px 0 0 -8.5px; }
.pfield .aslime.big { width: 26px; height: 26px; margin: -13px 0 0 -13px; }
.pfield .abarrel { width: 19px; height: 5px; margin-top: -2.5px; }
.pfield .abomb { font-size: 27px; } /* Round 88B: scaled with the host bomb (54px) */
.pfield .astar { font-size: 15px; }
.pfield .astar.gold { font-size: 22px; }
.pfield .acrown svg { width: 27px; height: 27px; }
.pfield .tgem { font-size: 13px; }
/* Round 64 (user: a fitting mechanism for each setup — every
   player on their OWN machine): a joined player on a wide screen
   gets desktop-sized movers on their field instead of phone-sized
   ones floating in a big arena. render() toggles #app.deskplay. */
#app.deskplay .pfield .ablob svg { width: 46px; height: 46px; }
#app.deskplay .pfield .ablob svg.swsvg { width: 96px; height: 46px; } /* Round 88B: swing canvas at the deskplay pfield scale */
#app.deskplay .pfield .mascotimg { width: 48px; height: 48px; }
#app.deskplay .pfield .afrog svg { width: 48px; height: 48px; }
#app.deskplay .pfield .achar svg { width: 42px; height: 42px; }
#app.deskplay .pfield .aname { font-size: 13px; padding: 1px 8px; }
#app.deskplay .pfield .alives { font-size: 12px; }
#app.deskplay .pfield .aball { width: 26px; height: 26px; margin: -13px 0 0 -13px; }
#app.deskplay .pfield .ashell { width: 15px; height: 15px; margin: -7.5px 0 0 -7.5px; }
#app.deskplay .pfield .aslime { width: 30px; height: 30px; margin: -15px 0 0 -15px; }
#app.deskplay .pfield .aslime.big { width: 46px; height: 46px; margin: -23px 0 0 -23px; }
#app.deskplay .pfield .abomb { font-size: 43px; } /* Round 88B: scaled with the host bomb (54px) */
#app.deskplay .pfield .astar { font-size: 26px; }
#app.deskplay .pfield .astar.gold { font-size: 36px; }
#app.deskplay .pfield .acrown svg { width: 44px; height: 44px; }
#app.deskplay .pfield .tgem { font-size: 20px; }
/* Round 66: the ONLINE player's field is their whole screen
   (onstage) — movers scale up from phone-controller size so the
   game reads as a stage, not a thumbnail. Desktop online players
   additionally match the deskplay table above. */
.pfield.onstage .ablob svg { width: 36px; height: 36px; }
.pfield.onstage .ablob svg.swsvg { width: 75px; height: 36px; } /* Round 88B: swing canvas at the onstage scale */
.pfield.onstage .mascotimg { width: 38px; height: 38px; }
.pfield.onstage .afrog svg { width: 38px; height: 38px; }
.pfield.onstage .achar svg { width: 33px; height: 33px; }
.pfield.onstage .aname { font-size: 11px; padding: 1px 7px; }
.pfield.onstage .alives { font-size: 10.5px; }
.pfield.onstage .aball { width: 20px; height: 20px; margin: -10px 0 0 -10px; }
.pfield.onstage .ashell { width: 12px; height: 12px; margin: -6px 0 0 -6px; }
.pfield.onstage .aslime { width: 24px; height: 24px; margin: -12px 0 0 -12px; }
.pfield.onstage .aslime.big { width: 36px; height: 36px; margin: -18px 0 0 -18px; }
.pfield.onstage .abomb { font-size: 34px; } /* Round 88B: scaled with the host bomb (54px) */
.pfield.onstage .astar { font-size: 20px; }
.pfield.onstage .astar.gold { font-size: 28px; }
.pfield.onstage .acrown svg { width: 34px; height: 34px; }
.pfield.onstage .tgem { font-size: 16px; }
/* Round 66: mini code boxes for the lobbies where the code is
   not the main event (online: the link is; keyboard: the seats
   are). */
.codeboxes.mini .codebox { width: 46px; height: 58px; font-size: 32px; border-radius: 12px; }
.aring.danger { border-color: #FF4757; border-width: 5px; }
.apillar { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); border-radius: 50%; background: #4A3220; border: 4px solid #2A1A10; aspect-ratio: 1; z-index: 1; pointer-events: none; }
/* FLAT: ringPulse removed — danger ring is a thicker solid border now. */
.ablob { position: absolute; transform: translate(-50%, -50%); transition: left .18s linear, top .18s linear; text-align: center; z-index: 2; }
/* Round 88A: the canvas mover layer — ONE canvas per field paints
   every character mover (ablob/aplane/achar/afrog/sharedblob); the
   DOM node stays as the state/bookkeeping twin but is not painted.
   z-index 3 sits where achar/afrog already live; see ROUND88A_NOTES
   for the two layering deltas this causes (bombs/blasts, fx). */
.cvlay { position: absolute; left: 0; top: 0; pointer-events: none; z-index: 3; }
.cvhide { visibility: hidden !important; }
/* Round 105: a canvas-hidden twin is never seen — its CSS transitions
   and animations must not run either. A pose-class flip on the twin
   used to start a 160 ms transform transition on its sprite, and the
   style engine re-resolved the field subtree for the whole
   transition (the census's #2 cost stage in nearly every real-time
   game: 46-112 ms/s of UpdateLayoutTree on the weak profile). */
.cvhide, .cvhide * { transition: none !important; animation: none !important; }
/* Every frame-moved element gets its own compositor layer so the
   GPU moves it without repainting (Round 26 render diet). */
.ablob, .aball, .ashell, .aring, .astar, .acrown, .acrate, .abomb, .aslime, .tgem, .ffly, .alaser { will-change: transform; }
.ablob svg { display: block; margin: 0 auto; }
/* Character action poses (Round 41): poseTick swaps these classes on
   the mover from its real motion; the svg carries the pose so the
   name tag never flips. Transforms only — compositor-cheap. */
.ablob svg, .afrog svg, .achar svg { transition: transform .09s linear, opacity .16s linear; }
.ablob.pose-r1 svg { transform: rotate(-7deg) translateY(-2px); }
.ablob.pose-r2 svg { transform: rotate(7deg) translateY(1px); }
.ablob.pose-air svg { transform: scale(.9, 1.12); }
.ablob.pose-fall svg { transform: scale(1.08, .92); }
.ablob.pose-dash svg { transform: scale(1.2, .82); }
.mascotimg { display: block; margin: 0 auto; transition: transform .09s linear; pointer-events: none; }
.crownimg { display: block; pointer-events: none; }
.starimg { display: block; width: 42px; height: 42px; pointer-events: none; }
.astar.gold { border: 3px solid rgba(255,255,255,.92); border-radius: 50%; background: rgba(255,210,63,.30); box-sizing: border-box; padding: 3px; }
.pfield .starimg { width: 24px; height: 24px; }
.acrown .crownimg { width: 60px; height: 60px; }
.pfield .mascotimg { width: 30px; height: 30px; }
.ablob.pose-r1 .mascotimg { transform: rotate(-7deg) translateY(-2px); }
.ablob.pose-r2 .mascotimg { transform: rotate(7deg) translateY(1px); }
.ablob.pose-air .mascotimg { transform: scale(.9, 1.12); }
.ablob.pose-fall .mascotimg { transform: scale(1.08, .92); }
.ablob.pose-dash .mascotimg { transform: scale(1.2, .82); }
.ablob.hitflash .mascotimg { filter: brightness(1.7) !important; }
.ablob .mascotimg { transition: transform .16s linear, opacity .16s linear; }
.ablob.out .mascotimg, .ablob.out svg { transform: scale(.45) rotate(-16deg); opacity: .35; }
.afrog.pose-r1 svg { transform: rotate(-6deg) translateY(-3px); }
.afrog.pose-r2 svg { transform: rotate(6deg) translateY(0); }
.afrog.pose-air svg { transform: scale(.88, 1.16); }
.afrog.pose-fall svg { transform: scale(1.12, .88); }
.afrog.pose-dash svg { transform: scale(1.18, .84); }
.achar.pose-r1 svg { transform: rotate(-4deg) translateY(-2px); }
.achar.pose-r2 svg { transform: rotate(4deg) translateY(1px); }
.achar.pose-air svg { transform: scale(.94, 1.08); }
.achar.pose-fall svg { transform: scale(1.05, .95); }
.achar.pose-dash svg { transform: scale(1.14, .88); }
.ablob.holder svg { filter: none; }
.astar { position: absolute; transform: translate(-50%, -50%); z-index: 1; font-size: 47px; line-height: 1; color: #FFE066;
  pointer-events: none; }
.astar.gold { font-size: 66px; color: #FFC93D; }
/* FLAT: starBob removed — stars stay still and readable. */
.acrown { position: absolute; transform: translate(-50%, -135%); z-index: 3; pointer-events: none;
  transition: left .18s linear, top .18s linear; }
.acrate { position: absolute; width: 10%; aspect-ratio: 1; transform: translate(-50%, -50%); z-index: 2; pointer-events: none;
  transition: left .18s linear, top .18s linear; display: flex; align-items: center; justify-content: center; font-size: 64px;
  background: repeating-linear-gradient(0deg, #A9711F 0 26px, #8A5518 26px 30px); border: 5px solid #5F3D0E; border-radius: 9px; }
.agoal { position: absolute; z-index: 0; pointer-events: none; border: 3px dashed #3ED97E; border-radius: 10px;
  background: rgba(62,217,126,.14);
  display: flex; align-items: center; justify-content: center; color: #0B3D21; font-family: 'Baloo 2', cursive; font-weight: 800; letter-spacing: 2px; }
.awallseg { position: absolute; z-index: 1; pointer-events: none; border-radius: 5px;
  background: #8A5A33; border: 2px solid #5B3A1E; background-image: repeating-linear-gradient(0deg, rgba(0,0,0,.20) 0 2px, transparent 2px 14px); }
.teambanner { background: #FFC93D; color: #4A2503; border-radius: 18px; padding: 14px 18px; margin: 10px 0;
  font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 23px; text-align: center; }
.mydirs { display: flex; gap: 8px; justify-content: center; align-items: center; margin: 6px 0; font-weight: 800; }
.mydirs .dirarrow { display: inline-flex; align-items: center; justify-content: center; width: 52px; height: 52px; border-radius: 14px;
  background: #FFB03A; color: #4A2503; font-size: 28px; box-shadow: 0 3px 0 rgba(120,70,0,.55); }
.water { position: relative; height: min(48vh, 540px); border-radius: 18px; margin: 14px 0; overflow: hidden;
  background: linear-gradient(rgba(4,50,80,.10), rgba(4,50,80,.10)), url("https://raw.githubusercontent.com/emu2812/nay-party/main/art/bg-cheo-thuyen.webp"); background-size: 100% 100%; background-position: center; }
.aboat { position: absolute; bottom: 84px; font-size: 118px; line-height: 1; transform: translateX(-50%); }
.buoy { position: absolute; right: 6px; bottom: 22px; font-size: 44px; line-height: 1; }
.beating { position: absolute; left: 50%; top: 44%; width: 118px; height: 118px; margin: -59px 0 0 -59px; border-radius: 50%; pointer-events: none;
  border: 5px solid rgba(255,224,102,.9); opacity: 0; }
.tapbtn.rowbtn { background: #0369A1; }
.tapbtn.rowbtn.now { background: #FF9F1C; color: #4A2503; animation: pop .25s ease; }
.splatgrid { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(18, 1fr); grid-template-rows: repeat(10, 1fr); gap: 2px; z-index: 0; }
.scell { border-radius: 3px; background: rgba(255,255,255,.07); }
.duel-bang { font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 120px; line-height: 1.1; text-align: center; color: #FFC93D;
  text-shadow: 0 6px 0 #7C2D12; animation: pop .3s ease; }
.gamecard.soon { cursor: default; opacity: .72; filter: saturate(.55); }
.cathead { font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 26px; color: #7C4F27; margin: 20px 0 0; }
.ablob.hitflash svg { filter: brightness(1.8); }
.afield.slowmo .ablob, .afield.slowmo .aball { transition-duration: 1.15s; }
/* While the rAF interpolator is live it owns left/top on the movers:
   zero their CSS transitions so the two smoothing systems never stack
   (the loop itself applies the slow-mo time constant when .slowmo is
   on). Without rAF this rule never matches and transitions remain. */
.afield.raf-on .ablob, .afield.raf-on .aball, .afield.raf-on .ashell, .afield.raf-on .aslime,
.afield.raf-on .astar, .afield.raf-on .acrown, .afield.raf-on .acrate, .afield.raf-on .achar,
.afield.raf-on .tgem, .afield.raf-on .afrog, .afield.raf-on .sball, .afield.raf-on .fcrate,
.afield.raf-on .ffly { transition: none; }
/* Spawn pop for dynamically created field entities (shells, slimes,
   gems): the standalone scale property composes with the elements'
   own transform instead of overriding it. */
.pop { animation: spawnPop .3s ease-out; }
@keyframes spawnPop { 0% { scale: .2; opacity: 0; } 60% { scale: 1.22; opacity: 1; } 100% { scale: 1; opacity: 1; } }
/* Winner crown glow (podium + final screens). */
.crownglow { display: inline-block; }
/* FLAT: crownPulse removed. */
/* Playlist builder: queue badges on game cards. */
.gamecard { position: relative; }
.cardart { width: 100%; height: 118px; object-fit: cover; object-position: center; border-radius: 14px; display: block; margin: 0 0 10px; background: #fff; }
.guideart { width: min(420px, 80vw); height: 190px; object-fit: cover; object-position: center; border-radius: 16px; display: block; margin: 4px auto 10px; background: #fff; }
.mascot { width: 118px; height: 118px; object-fit: contain; display: block; margin: 0 auto 2px; animation: mascotbob 1.5s ease-in-out infinite; }
@keyframes mascotbob { 0%, 100% { transform: translateY(0) scale(1, 1); } 30% { transform: translateY(-13px) scale(.97, 1.03); } 55% { transform: translateY(0) scale(1.04, .94); } 70% { transform: translateY(-5px) scale(1, 1); } }
.lobbybanner { height: 168px; border-radius: 24px; margin-top: 18px; background-size: cover; background-position: center; }
.modegrid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 12px; }
.modetile.wide { grid-column: span 2; }
@media (max-width: 560px) { .modegrid { grid-template-columns: 1fr; } .modetile.wide { grid-column: span 1; } }
.modetile { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 16px 10px 13px; border-radius: 20px; border: 3px solid #EBD9BE; background: #FFF9EF; cursor: pointer; font-family: inherit; text-align: center; width: 100%; }
.modetile:active { transform: scale(.98); }
.modetile .mt-ic { font-size: 30px; line-height: 1; width: 58px; height: 58px; border-radius: 50%; background: #F1E6D2; display: flex; align-items: center; justify-content: center; }
.modetile.mt-tv .mt-ic { background: #D8ECFF; }
.modetile.mt-kb .mt-ic { background: #DDF3DC; }
.modetile.mt-on .mt-ic { background: #E6E1FF; }
.modetile.mt-ph .mt-ic { background: #FFE0EE; }
.modetile.mt-mx .mt-ic { background: #FFE9C4; }
.modetile .mt-t { font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 19px; color: #4A3220; }
.modetile .mt-d { font-size: 13px; color: #96795A; line-height: 1.35; }
.wolfportrait { width: 96px; height: 96px; border-radius: 50%; object-fit: cover; object-position: top; border: 3px solid rgba(255,255,255,.7); background: #fff; display: block; margin: 8px auto 2px; }
.wolfportrait.sm { width: 68px; height: 68px; }
.wseatport { position: absolute; top: 32px; left: 50%; margin-left: 10px; width: 32px; height: 32px; border-radius: 50%; object-fit: cover; object-position: top; border: 2px solid #FFF3DC; background: #fff; }
.rrowport { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; object-position: top; vertical-align: -10px; background: #fff; }
.lpanel.needpick { border-color: #FFC53D; box-shadow: 0 0 0 3px rgba(255,197,61,.4), 0 6px 24px rgba(0,0,0,.45); }
.lkchatrow { display: flex; gap: 6px; margin-top: 4px; pointer-events: auto; }
.lkchat { flex: 1; min-width: 0; font-size: 14px; padding: 6px 8px; border-radius: 9px; border: 1px solid rgba(255,255,255,.35); background: rgba(255,255,255,.12); color: #FFF3DC; }
.plbadge { position: absolute; top: 8px; right: 8px; min-width: 30px; height: 30px; padding: 0 7px; border-radius: 999px; background: #fff; color: #333;
  font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 17px; display: flex; align-items: center; justify-content: center; }
.gamecard.plon { outline: 4px solid #fff; outline-offset: -4px; }
.gamecard.pllock { opacity: .62; }
.afield.pulse { animation: fieldPulse .22s ease; }
@keyframes fieldPulse { 0% { transform: scale(1); } 40% { transform: scale(1.012); } 100% { transform: scale(1); } }
.afield.shake { animation: shakeA .3s ease; }
.afield.shake-big { animation: shakeB .45s ease; }
@keyframes shakeA { 0%,100% { transform: translate(0,0); } 25% { transform: translate(-4px,2px) rotate(-.4deg); } 55% { transform: translate(4px,-2px) rotate(.4deg); } 80% { transform: translate(-2px,-1px); } }
@keyframes shakeB { 0%,100% { transform: translate(0,0); } 18% { transform: translate(-9px,4px) rotate(-.8deg); } 42% { transform: translate(8px,-4px) rotate(.8deg); } 66% { transform: translate(-6px,-3px) rotate(-.5deg); } 85% { transform: translate(3px,2px); } }
.fx-spark { position: absolute; width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px; border-radius: 50%; pointer-events: none; z-index: 4;
  transition: transform .6s ease-out, opacity .6s ease-out; }
.fx-ghost { position: absolute; transform: translate(-50%, -50%); opacity: .38; pointer-events: none; z-index: 1; transition: opacity .5s ease; }
.fx-trail { position: absolute; width: 13px; height: 13px; margin: -6.5px 0 0 -6.5px; border-radius: 50%; pointer-events: none; z-index: 1;
  background: rgba(255,190,90,.85); animation: trailFade .3s ease-out forwards; }
@keyframes trailFade { from { opacity: .85; transform: scale(1); } to { opacity: 0; transform: scale(.35); } }
.awarn { position: absolute; width: 28px; height: 28px; margin: -14px 0 0 -14px; border-radius: 50%; pointer-events: none; z-index: 3;
  border: 3px solid #FF4757; animation: warnPulse .28s ease-in-out 2; }
@keyframes warnPulse { 0% { transform: scale(.6); opacity: .4; } 50% { transform: scale(1.25); opacity: 1; } 100% { transform: scale(.9); opacity: .7; } }
.ko-banner { position: absolute; left: 50%; top: 42%; transform: translate(-50%, -50%) scale(.4); opacity: 0; z-index: 6;
  text-align: center; pointer-events: none; transition: opacity .18s ease, transform .18s ease; }
.ko-banner.show { opacity: 1; transform: translate(-50%, -50%) scale(1); }
.ko-txt { font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 86px; line-height: 1; color: #FF4757; letter-spacing: 2px;
  text-shadow: 0 5px 0 #5C0A12; }
.ko-sub { display: inline-block; margin-top: 8px; font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 21px; color: #fff;
  background: rgba(5,8,18,.6); padding: 3px 16px; border-radius: 999px; border: 1px solid rgba(255,255,255,.35); }
.ko-big { font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 66px; line-height: 1.05; color: #FF4757; letter-spacing: 2px;
  text-shadow: 0 5px 0 #5C0A12; animation: cdPunch .5s ease; }
.aname { display: inline-block; font-weight: 800; font-size: 17px; color: #fff; background: #0B0E1A; padding: 2px 12px;
  border-radius: 999px; border: 2px solid rgba(255,255,255,.45); margin-top: 1px; }
.alives { font-size: 11px; color: #FFD7DE; letter-spacing: 1px; text-shadow: 0 1px 0 rgba(0,0,0,.35); min-height: 14px; }
/* Hitbox truth (Round 76): a mover's name tag / hearts / damage %
   used to sit IN FLOW under the sprite, so translate(-50%,-50%)
   centred the whole stack and the visible body floated up to ~20px
   above the physics point — hits registered before visual contact,
   worst from below, and platformer feet hovered above the ground.
   The tags now float out of flow and the SPRITE is what centres on
   the physics point. */
.ablob .aname, .achar .aname, .afrog .aname { position: absolute; left: 50%; transform: translateX(-50%); white-space: nowrap; }
/* Round 78: the name / hearts stack moved ABOVE the sprite. Below
   the sprite they hung ~1.3u past the physics point, so a character
   pressed against a crate or standing on a platform wore its name
   tag ON the block's face — the "character standing on the blocks"
   read. Above the head is the standard placement; the damage %
   keeps the closest slot, hearts above it, name on top. */
.ablob .aname { bottom: calc(100% + 32px); }
.achar .aname, .afrog .aname { bottom: 100%; margin-bottom: 1px; }
.ablob .alives { position: absolute; bottom: calc(100% + 16px); left: 50%; transform: translateX(-50%); white-space: nowrap; }
.ablob .admg { position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%); margin-bottom: 1px; white-space: nowrap; background: rgba(8,8,20,.68); padding: 0 6px; border-radius: 99px; }
.padwrap { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: 8px; }
.acol { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.udrow { display: flex; gap: 12px; }
.abtn.sm { width: 60px; height: 60px; font-size: 16px; }
.abtn.sm span { font-size: 9px; }
.dpad { display: grid; grid-template-columns: repeat(3, 62px); grid-template-rows: repeat(3, 62px); gap: 4px; }
.dbtn { border: none; border-radius: 16px; background: rgba(255,255,255,.92); color: #4A3226; font-size: 24px;
  box-shadow: 0 5px 0 rgba(0,0,0,.25); touch-action: none; user-select: none; -webkit-user-select: none; }
.dbtn:active { background: #FFD98E; }
.abtns { display: flex; gap: 12px; align-items: center; }
.disc { position: relative; width: 190px; height: 190px; border-radius: 50%; flex: none;
  background: #1B2740;
  border: 1px solid rgba(140,180,255,.4); box-shadow: 0 6px 0 rgba(0,0,0,.45);
  touch-action: none; user-select: none; -webkit-user-select: none; }
.disc svg { display: block; width: 100%; height: 100%; pointer-events: none; }
.disc .seg { fill: rgba(140,180,255,.10); }
.disc .segarr { fill: #8FB4E8; }
.disc .hub { fill: #1B2740; stroke: rgba(140,180,255,.45); stroke-width: 1.2; }
.disc[data-dir="0"] .seg0, .disc[data-dir="1"] .seg1, .disc[data-dir="2"] .seg2, .disc[data-dir="3"] .seg3, .disc[data-dir="4"] .seg4, .disc[data-dir="5"] .seg5, .disc[data-dir="6"] .seg6, .disc[data-dir="7"] .seg7 { fill: rgba(120,190,255,.55); }
.disc .knob { position: absolute; left: 50%; top: 50%; width: 62px; height: 62px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #40619A, #22345A); border: 2px solid rgba(160,200,255,.65); box-shadow: 0 4px 10px rgba(0,0,0,.5); transform: translate(-50%,-50%); pointer-events: none; }
.abtns.dia { display: grid; grid-template-columns: repeat(3, 58px); grid-template-rows: repeat(3, 58px); gap: 2px; }
.abtns.dia .abtn { width: 64px; height: 64px; font-size: 20px; }
.lrbtns { display: flex; gap: 12px; flex: none; }
.lrbtn { width: 86px; height: 86px; border-radius: 50%; border: none; font-size: 34px; font-weight: 800;
  color: #fff; background: #2B3A55; box-shadow: 0 6px 0 rgba(0,0,0,.25); touch-action: none; user-select: none; -webkit-user-select: none; }
.lrbtn.on { background: #4FA8E8; }
.abtns.dia .abtn span { font-size: 8.5px; }
.xbtn { background: #7A4FD0; }
.ybtn { background: #D9A514; }
.stage .xbtn { background: #6A32C8; box-shadow: 0 4px 0 rgba(0,0,0,.5); }
.stage .ybtn { background: #D9930D; box-shadow: 0 4px 0 rgba(0,0,0,.5); }
.abtn { width: 82px; height: 82px; border-radius: 50%; border: none; font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 25px;
  color: #fff; box-shadow: 0 6px 0 rgba(0,0,0,.25); touch-action: none; user-select: none; -webkit-user-select: none;
  display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1; }
.abtn span { font-size: 11px; font-family: 'Quicksand', sans-serif; font-weight: 700; }
.abtnA { background: #E84F4F; }
.bbtn { background: #4FA8E8; width: 64px; height: 64px; font-size: 20px; }
.stage .dbtn { background: #131A29; color: #DCE6FF; border: 1px solid rgba(140,180,255,.4);
  box-shadow: 0 4px 0 rgba(0,0,0,.5); }
.stage .dbtn:active { background: #1D2C47; transform: scale(.93);
  box-shadow: 0 2px 0 rgba(0,0,0,.5); }
.stage .abtn { box-shadow: 0 4px 0 rgba(0,0,0,.5); }
.stage .abtnA { background: #D81F3C; box-shadow: 0 4px 0 rgba(0,0,0,.5); }
.stage .abtn:active { transform: scale(.93); }
.stage .bbtn { background: #1D6FD1; box-shadow: 0 4px 0 rgba(0,0,0,.5); }
input[type=text], input[type=tel] { font-family: 'Quicksand', sans-serif; font-weight: 700; font-size: 19px; color: #4A3226;
  border: 3px solid #FFE3B3; border-radius: 16px; padding: 12px 16px; background: #FFFDF8; outline: none; }
.digits { display: flex; gap: 8px; justify-content: center; }
.digits input { width: 48px; height: 60px; text-align: center; font-family: 'Baloo 2', cursive; font-weight: 800; font-size: 30px; padding: 4px; }
#toast { position: fixed; left: 50%; bottom: 48px; transform: translateX(-50%); background: #4A3226; color: #FFF3DF; font-weight: 700;
  padding: 12px 22px; border-radius: 999px; display: none; z-index: 50; max-width: 92vw; text-align: center; }
#recon { position: fixed; left: 50%; top: 16px; transform: translateX(-50%); background: #B3261E; color: #FFE9E6; font-weight: 700;
  padding: 9px 18px; border-radius: 999px; display: none; z-index: 60; max-width: 92vw; text-align: center; }
#confetti { position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 40; }
#confetti .cf { position: absolute; top: -20px; width: 10px; height: 15px; border-radius: 2px; animation-name: fall; animation-timing-function: linear; animation-fill-mode: forwards; }
@keyframes fall { to { transform: translateY(108vh) rotate(680deg); } }
.rev { opacity: 0; transform: translateY(8px); transition: opacity .3s, transform .3s; }
.rev.shown { opacity: 1; transform: none; }
.topbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
.topbar .sp { flex: 1; }
.small { font-size: 14px; } .muted { color: #9C744C; font-weight: 700; }
@media (max-width: 720px) { .seats { grid-template-columns: repeat(2, 1fr); } .logo .word { font-size: 42px; } .codebox { width: 46px; height: 58px; font-size: 32px; } .cdnum { font-size: 110px; } .bigcircle { width: 200px; height: 200px; font-size: 27px; } }
/* --- Fullscreen stage pass -------------------------------------------------
   While a game is on (a .stage is a direct child of #app, host OR phone),
   the page wrapper goes near-full-bleed and the in-game chrome collapses
   to one compact chip row, so the play field owns the screen. The square
   fields (.afield / .ngboard) are sized by the dvh-based formulas on their
   own rules above; everything here is presentation only — positions in
   the field stay %-based, so the rAF interpolator is unaffected. In
   browsers without :has() these rules simply never match and the classic
   layout remains. */
#app:has(> .stage) { max-width: none; padding: 8px 6px 12px; }
#app:has(> .stage) .topbar { margin-bottom: 4px; }
#app:has(> .stage) .topbar .btn.small { padding: 5px 12px; font-size: 13px; }
#app:has(> .stage) .scorebar { margin: 4px 0; gap: 6px; }
#app:has(> .stage) .scorechip { font-size: 15px; padding: 2px 10px 2px 4px; }
#app:has(> .stage) .scorechip svg { width: 20px; height: 20px; }
#app:has(> .stage) > .gapline { display: none; }
.stage p.center { font-size: 13.5px; margin: 6px 0 0; line-height: 1.35; }
.stage .chatrow { padding: 5px 10px; margin: 4px 0; font-size: 14px; }
.stage .tbar { margin: 6px 0; }
.stage .diceface { width: 64px; height: 64px; font-size: 40px; border-radius: 14px; }
/* Text/card stages (quiz, werewolf village, rope, rowing…) widen to a
   generous cap instead of stretching edge-to-edge on a TV; field stages
   are excluded — they take the whole bleed. */
.stage:not(:has(.afield)):not(:has(.ngboard)) { max-width: 1180px; margin-left: auto; margin-right: auto; }
@media (min-width: 721px) {
  /* On TV-sized host screens the brand + room chip leave the play HUD:
     only the functional buttons (sound / fullscreen / leave) stay. */
  #app:has(> .stage) .topbar .baloo, #app:has(> .stage) .topbar .chip { display: none; }
}
@media (min-width: 900px) {
  /* The host's "Đổi game ✕" escape floats on the score row instead of
     eating its own line above the stage. */
  #app:has(> .stage) { position: relative; }
  #app:has(> .stage) > p:has(> [data-cmd="quitGame"]) { position: absolute; top: 44px; right: 8px; margin: 0 !important; z-index: 7; }
  #app:has(> .stage) > .scorebar { padding-right: 138px; }
}
/* Big-screen lobby / chooser / podium: use the width a TV offers.
   Phone widths are untouched (these rules start at 1500px). */
@media (min-width: 1500px) {
  .wrap { max-width: 1760px; }
  .stage:not(:has(.afield)):not(:has(.ngboard)) { max-width: 1760px; }
  .rows { display: grid; grid-template-columns: 1fr 1fr; gap: 0 18px; align-content: start; }
  .wolfgrid { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
  .games { grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); }
  .seats { grid-template-columns: repeat(auto-fit, minmax(165px, 1fr)); }
  .pod { width: 185px; }
}
/* --- 16:9 play HUD ---------------------------------------------------------
   render() stamps .playhud on #app while the host shows a field game:
   the title, timer bar, score chips and hint float OVER the stage so
   the field itself can span the TV (16:9, ~91% of a 1920px width). */
#app.playhud .stage { padding: 8px 10px; }
#app.playhud .stage > h2 { position: absolute; top: 12px; left: 18px; z-index: 10; margin: 0; pointer-events: none; font-size: 22px; background: rgba(10,12,28,.55); padding: 3px 12px 4px; border-radius: 999px; }
@media (min-width: 1100px) { #app.playhud .stage:has(> #afield) > .baloo { position: absolute; top: 12px; left: 300px; right: 300px; z-index: 8; margin: 0; text-align: center; pointer-events: none; background: rgba(11,14,26,.72); border-radius: 12px; padding: 3px 14px; } }
/* Board-game stages (ca-ngua) are NOT playhud: float the title and
   the turn banner over the stage top like the field games do, so the
   square board can use the freed vertical space (Round 75 fix4). */
@media (min-width: 1100px) {
  .stage:has(> .ngrow) { position: relative; padding-top: 54px; }
  .stage:has(> .ngrow) > h2 { position: absolute; top: 12px; left: 18px; z-index: 10; margin: 0; background: rgba(10,12,28,.55); padding: 3px 12px 4px; border-radius: 999px; }
  .stage:has(> .ngrow) > .baloo { position: absolute; top: 12px; left: 300px; right: 300px; z-index: 8; margin: 0; text-align: center; background: rgba(11,14,26,.72); border-radius: 12px; padding: 3px 14px; }
}
#app.playhud .stage > .scorebar { position: absolute; top: 10px; right: 14px; z-index: 8; margin: 0; max-width: 300px; row-gap: 4px; justify-content: flex-end; pointer-events: none; }
#app.playhud .stage > .tbar { position: absolute; top: 0; left: 0; right: 0; height: 6px; margin: 0; border-radius: 0; z-index: 9; }
#app.playhud .stage > p.center { position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%); z-index: 8; margin: 0; max-width: 94%; padding: 5px 16px; border-radius: 999px; background: rgba(10,8,20,.55); pointer-events: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#app.playhud .afield:not(.wide) { width: min(100%, calc((100vh - 104px) * 16 / 9)); width: min(100%, calc((100dvh - 104px) * 16 / 9)); margin: 0 auto; }
#app.playhud .topbar { margin-bottom: 2px; }
/* Round 49 (narrow widths): the play HUD floats the title over the
   stage at EVERY width, but the banner only floats at >=1100px —
   below that the banner flowed at the stage top UNDER the floating
   title and the two texts printed over each other (seen on phone:
   garbled double text). The stage also kept its 400px min-height,
   leaving a dead block under the field, and the fixed seat panels
   were too wide for card hands and sat under the net meter. */
@media (max-width: 1099px) {
  #app.playhud .stage:has(> #afield) { padding-top: 42px; min-height: 0; }
  #app.playhud .stage:has(> #afield) > .baloo { font-size: 17px !important; margin: 0 0 4px; background: rgba(11,14,26,.72); border-radius: 12px; padding: 3px 10px; text-align: center; }
  #app.playhud .stage > h2 { font-size: 16.5px; max-width: 74vw; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #app.playhud .stage > .scorebar { position: static; max-width: none; justify-content: flex-start; margin: 0 0 4px; }
  #app.playhud .stage > .scorebar .scorechip { font-size: 12.5px; padding: 2px 8px 2px 3px; }
}
@media (max-width: 820px) {
  .lpanel { width: 47vw; max-width: 47vw; font-size: 12.5px; padding: 7px 9px 8px; line-height: 1.3; }
  .lpanel.lp0, .lpanel.lp1 { bottom: 46px; }
  .lpanel.lp2, .lpanel.lp3 { top: 112px; }
  .lpanel .tlp { font-size: 12.5px; padding: 2px 5px; margin: 1px 0; }
}
/* PERF MODE: while a field game is playing, render() stamps .perf on
   #app (both roles) and every decorative INFINITE animation freezes.
   An infinite animation on a full-screen stage forces the compositor
   to repaint forever — the filter ones (ringPulse brightness on the
   giant ring, poolGlow on temple pools) are the worst. One-shot
   feedback (spawnPop, boomPop, trailFade, shakes, pops) is untouched.
   Gameplay signals stay live below: a pulsing bomb is a fuse timer and
   the warning marker means incoming fire — information, not decor. */
#app.perf .blobbob, #app.perf .tpool, #app.perf .tpool::after, #app.perf .tgem i,
#app.perf .ffly, #app.perf .pip.now, #app.perf .aring.danger, #app.perf .astar,
#app.perf .acrown, #app.perf .agoal, #app.perf .crownglow { animation-play-state: paused; }
/* Spawned movers carry .pop (one-shot spawnPop from scale .2): the
   pause above must never freeze THAT animation, or a spawned star
   stays a ~7px dot for the whole match — exactly what happened in
   Cuop Sao, where a human player saw no stars while bots farmed
   them. One-shot pops always run. */
#app.perf .pop { animation-play-state: running; }
#app.perf .abomb, #app.perf .awarn { animation-play-state: running; }
/* PERF MODE also sheds the per-frame paint cost: a drop-shadow filter
   on a MOVING element re-rasterizes its blur every frame, and the
   player blobs wear one each. During field play the glow goes (the
   crown holder keeps a single cheaper shadow — one element only);
   everything returns when the game ends. */
#app.perf .ablob svg, #app.perf .afrog svg, #app.perf .afrog.carry svg { filter: none; }
/* Same logic for paint: a moving element's box-shadow forces the
   browser to repaint its blurred halo every frame, and Né Đạn
   fills the field with triple-shadowed balls plus trail ghosts.
   During field play the glow shadows go; the shapes keep their
   gradient bodies, so the field still reads at a glance. */
#app.perf .aball, #app.perf .ashell, #app.perf .fx-trail, #app.perf .aring { box-shadow: none; }
/* ROUND 23 STRIP (user, 2026-11-27: "bỏ hết các đồ họa gây lag …
   sao cho cực mượt"): while a field game runs, NOTHING in the app
   may paint a shadow, filter, text-shadow or backdrop blur — the
   crown holder's last drop-shadow exception goes too. Flat fills
   and solid borders only, so a weak machine only ever composites
   flat shapes. Effects return untouched outside play. */
#app.perf *, #app.perf *::before, #app.perf *::after { box-shadow: none !important; filter: none !important; text-shadow: none !important; backdrop-filter: none !important; animation: none !important; }
/* Round 105: the blanket above kills animations but not TRANSITIONS.
   The day-ra/ne-dan shrinking ring (.aring.dynring) transitions its
   transform over .13s while the patch layer rewrites that transform
   on every apply — a permanently-running transition and a
   permanently-dirty style tree. During play the ring follows its
   writes exactly (applies land at 20-60/s; the shrink is slow). */
#app.perf .aring.dynring { transition: none !important; }
/* LITE MODE (Round 22: toggle removed from rafLoop — Round 21 FLAT
   already shed the heavy paint everywhere, and toggling mid-game cost
   a full style recalc per switch. Rules stay, unused, for a future
   round to revive deliberately.) */
body.lite .ablob svg, body.lite .afrog svg, body.lite .ablob.holder svg, body.lite .abomb, body.lite .acrystal, body.lite .astar, body.lite .aboat, body.lite .crownglow { filter: none !important; }
body.lite #afield, body.lite .card, body.lite .gamecard { box-shadow: none !important; }
body.lite .aball, body.lite .ashell, body.lite .aring, body.lite .ablob { box-shadow: none !important; }
/* Live device meter (fps / ping / push cadence) shown while playing. */
#netmeter { position: fixed; left: 50%; transform: translateX(-50%); bottom: 10px; z-index: 9998; background: rgba(10,10,20,.72); color: #B7F0C0; font: 700 12px/1.5 system-ui, sans-serif; padding: 3px 9px; border-radius: 999px; cursor: pointer; user-select: none; }
/* Local keyboard players: per-seat overlay panels on the host screen.
   The container is created by JS and appended to <body> (never inside
   #app, whose innerHTML render() rebuilds); panels are display-only —
   pointer-events none — because input arrives via window keyboard
   handlers, and peek/cursor state lives in the LK object, not the DOM. */
#localpanels { position: fixed; inset: 0; pointer-events: none; z-index: 55; }
.lpanel { position: absolute; width: 326px; max-width: 44vw; background: rgba(17,12,30,.9); color: #FFF3DC; border: 2px solid rgba(255,255,255,.16); border-radius: 14px; padding: 9px 12px 10px; font-size: 14.5px; line-height: 1.35; }
.lpanel.lp0 { left: 10px; bottom: 10px; }
.lpanel.lp1 { right: 10px; bottom: 10px; }
.lpanel.lp2 { left: 10px; top: 66px; }
.lpanel.lp3 { right: 10px; top: 66px; }
.lphead { display: flex; align-items: center; gap: 7px; font-family: 'Baloo 2', cursive; font-size: 16.5px; margin-bottom: 3px; }
.lpdot { flex: none; width: 14px; height: 14px; border-radius: 50%; box-shadow: inset 0 -3px 0 rgba(0,0,0,.25), 0 0 0 2px rgba(255,255,255,.25); }
.lpscheme { margin-left: auto; font-size: 12px; opacity: .75; font-family: 'Quicksand', sans-serif; font-weight: 700; }
.lpline { margin: 2px 0; }
.lpsecret { background: rgba(255,201,61,.14); border: 1px dashed rgba(255,201,61,.55); border-radius: 9px; padding: 5px 8px; margin: 3px 0; }
.lplist { margin: 4px 0 2px; }
.lprow { padding: 3px 9px; border-radius: 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lprow.cur { background: rgba(255,201,61,.3); outline: 1.5px solid #FFC93D; }
.lpfoot { font-size: 12px; opacity: .7; margin-top: 2px; }
/* Phone mode (hostSeat): the invite-link row in the lobby, the
   my-seat section under the stage on the host page, and the recent
   room chips on the home screen. */
.shareurl { width: min(88vw, 520px); text-align: center; font-size: 15px; font-weight: 700; padding: 9px 10px; border-radius: 12px; border: 2px solid #EBD9BE; background: #FFFDF8; color: #4A3226; }
#myseat { border: 3px solid #FFD98E; margin-top: 12px; }
#myseat.phonemode { border-color: #58C472; }
button.recentchip { cursor: pointer; border: none; font-family: inherit; }
</style>
</head>
<body>
<div id="app" class="wrap"></div>
<div id="confetti"></div>
<div id="toast"></div>
<div id="recon">Đang kết nối lại…</div>
<script>
var COLORS = { blue: '#4FA8E8', pink: '#F77FB0', green: '#58C472', purple: '#A78BFA', orange: '#FFB35C', red: '#E84F4F', cyan: '#38C6D9', yellow: '#FFC93D', lime: '#9BC53D', brown: '#B07B4F', silver: '#B8C4CE', magenta: '#D63FD0' };
var LIGHT = { blue: '#9AD1F5', pink: '#FFB3D1', green: '#A9E8B2', purple: '#CDBFFD', orange: '#FFD29B', red: '#FF9D9D', cyan: '#9AE8F5', yellow: '#FFE28A', lime: '#D3EC9B', brown: '#D9B48F', silver: '#E4EBF0', magenta: '#F2A3EC' };
var SYMNAMES = ['ĐỎ', 'XANH', 'VÀNG', 'HỒNG'];
var SYMCOLORS = ['#FF4757', '#3FA9F5', '#FFC93D', '#F77FB0'];
var LETTERS = ['A', 'B', 'C', 'D'];
var QSHAPES = ['▲', '◆', '●', '■'];
var WOLF_ROLE_NAMES = { soi: 'Sói 🐺', 'tien-tri': 'Tiên Tri 🔮', 'bao-ve': 'Bảo Vệ 🛡️', 'phu-thuy': 'Phù Thủy 🌙', 'tho-san': 'Thợ Săn 🏹', dan: 'Dân Làng 🌾' };
var DICE_FACES = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
var TL_RANKS = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];
var TL_SUITS = ['♠', '♣', '♦', '♥'];
var TL_KIND_NAMES = { single: 'Đơn', pair: 'Đôi', triple: 'Ba con', quad: 'TỨ QUÝ', seq: 'Sảnh', dseq: 'ĐÔI THÔNG' };
var TL_IW_NAMES = { dragon: 'SẢNH RỒNG', sixpairs: 'SÁU ĐÔI', quad3: 'TỨ QUÝ 3', dseq4: 'BỐN ĐÔI THÔNG' };
function tlCardLabel(id) { return TL_RANKS[id % 13] + TL_SUITS[Math.floor(id / 13)]; }
function tlCardRed(id) { var s = Math.floor(id / 13); return s === 2 || s === 3; }
function tlCardsBigHTML(cards) {
  var h = '';
  var mid = (cards.length - 1) / 2;
  for (var i = 0; i < cards.length; i++) {
    var lab = tlCardLabel(cards[i]);
    var rot = ((i - mid) * 7).toFixed(0);
    var lift = Math.abs(i - mid) * 3;
    h += '<span class="tlbig' + (tlCardRed(cards[i]) ? ' red' : '') + '" style="transform: rotate(' + rot + 'deg) translateY(' + lift + 'px)">' + lab.slice(0, -1) + '<i>' + lab.slice(-1) + '</i></span>';
  }
  return h;
}
function tlChipsHTML(cards, sm) {
  var h = '';
  for (var i = 0; i < cards.length; i++) h += '<span class="tlcard2' + (sm ? ' sm' : '') + (tlCardRed(cards[i]) ? ' red' : '') + '">' + tlCardLabel(cards[i]) + '</span>';
  return h;
}
// Rendering is deliberately PLAIN (user's order after the A/B
// experiment builds): world movers dead-reckon from the newest
// anchor — no interpolation buffer, no smoothing spring — and
// decorative effects stay muted during play (see fxMuted).
var S = { role: null, code: null, token: null, seat: null, view: null, sig: '', serverOffset: 0,
  audio: null, muted: localStorage.getItem('np_muted') === '1', lastCd: -1, lastTickSec: -1,
  fxReveal: '', fxRound: '', fxConfetti: '', blobN: 0, fxP: null, _nb: null, _koT: 0, _smT: 0,
  plMode: false, plQueue: [], raf: {}, rafLast: 0,
  phoneMode: false, mySeatSig: '', myTlSel: [], myTlSig: '',
  lastOkAt: 0, lastWsAt: 0, ackBase: '', ackN: 0, ackPend: {},
  parked: false, claimNext: false, resumeOffer: null };
// Round 92 — every page load is a distinct session INSTANCE. The
// server keeps the live instance id per seat (stamped on claim);
// an older instance that keeps sending is told takenOver and parks
// (see park()). The BroadcastChannel is the same-browser fast path
// for the same rule: a claim posted here parks any other tab
// holding the same token immediately, without waiting for a poll.
var NP_INST = 'i' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
var NP_BC = null;
try { if (typeof BroadcastChannel !== 'undefined') NP_BC = new BroadcastChannel('np_seat'); } catch (e) { NP_BC = null; }
if (NP_BC) NP_BC.onmessage = function (ev) {
  var m = ev && ev.data;
  if (m && m.k === 'claim' && S.role && S.token && m.token === S.token && m.inst !== NP_INST) park();
};
function npClaimPost() {
  S.claimNext = true;
  if (NP_BC && S.token) { try { NP_BC.postMessage({ k: 'claim', token: S.token, inst: NP_INST }); } catch (e) {} }
}
// Round 92 — PARKED: this tab's seat was taken over by a newer tab
// or device. Stop EVERYTHING outbound (poll gate, act gate, pad
// gates, socket dropped) and say so plainly. The durable
// localStorage session is deliberately NOT cleared: it belongs to
// the winning instance now; only this tab's sessionStorage copy
// goes, so a reload here lands on the resume banner, not back in
// the fight.
function park() {
  if (S.parked || !S.role) return;
  S.parked = true;
  wsDrop();
  try { sessionStorage.removeItem('np_session'); } catch (e) {}
  S.sig = '';
  render();
}
// Round 92 — a spectator whose match has ended is a PLAYER now:
// the server promoted the token into a seat (promoteSpectators),
// and the first view that carries you.seat upgrades this page in
// place — same token, same connection story, fresh claim on the
// seat key, socket rebuilt under the player role.
function specUpgrade(v) {
  if (S.role !== 'spectator' || !v || !v.you || !v.you.seat) return;
  S.role = 'player';
  S.seat = v.you.seat;
  S.sig = '';
  wsDrop();
  saveSession();
  toast('Ván đã kết thúc — bạn đã có ghế, chơi từ ván sau nhé!');
}
function el(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;'); }
function fmt(n) { var s = String(Math.round(Math.abs(n))); var out = ''; while (s.length > 3) { out = '.' + s.slice(-3) + out; s = s.slice(0, -3); } return (n < 0 ? '-' : '') + s + out; }
function playerOf(v, seat) { for (var i = 0; i < v.players.length; i++) if (v.players[i].seat === seat) return v.players[i]; return null; }
// Round 65: an online room (created from "Mỗi người một máy") has
// no big screen at all — player-facing text must not send anyone
// to "the TV" there. Rooms with a host screen keep the TV wording.
function noTV(v) { return !!v && (v.mode === 'online' || v.screen === 'none'); }
function gameMeta(v, id) { if (!v || !v.games) return null; for (var i = 0; i < v.games.length; i++) if (v.games[i].id === id) return v.games[i]; return null; }
function seatLocked(gm, n) { return !!gm && ((gm.min && n < gm.min) || (gm.max && n > gm.max)); }
function toast(msg) { var t = el('toast'); t.textContent = msg; t.style.display = 'block'; setTimeout(function () { t.style.display = 'none'; }, 3200); }
// Round 91: discrete player commands carry a client-generated aid
// (see playerActionAck in the engine). The authority's verdict
// returns as view.ack — in the action response, a state push, or a
// host-run relayed view — and noteAck matches it against the
// commands this page still awaits: a rejection toasts exactly once
// (the engine's own sentence), an ok silently resolves the wait. A
// verdict that never lands is forgotten by the poll() sweep after
// ~2.5 s — nothing alarming and no resend: the authority dedupes by
// aid, so a re-tap is simply a new command, and no control is ever
// locked while waiting (there is nothing to re-enable).
var ACK_DISCRETE_PAGE = { setAim: 1, setWeapon: 1, chat: 1, tap: 1, answer: 1, vote: 1, wolfShoot: 1, wolfVote: 1, wolfGuard: 1, wolfSeer: 1, wolfWitch: 1, roll: 1, move: 1, chessMove: 1, caroMove: 1, oaqMove: 1, humMove: 1, ctMove: 1, play: 1, pass: 1 };
function stampAid(body) {
  if (!body || !ACK_DISCRETE_PAGE[body.action] || body.aid) return;
  if (!S.ackBase) S.ackBase = 'a' + Math.random().toString(36).slice(2, 9);
  S.ackN += 1;
  body.aid = S.ackBase + ':' + S.ackN;
  S.ackPend[body.aid] = Date.now();
}
function noteAck(v) {
  var a = v && v.ack;
  if (!a || !a.ackOf || !S.ackPend[a.ackOf]) return false;
  delete S.ackPend[a.ackOf];
  if (!a.ok && a.msg) { toast(a.msg); return true; }
  return false;
}
// Round 91 (stretch, forensics B4): a neutral "n/N đã chọn" progress
// count for phases whose per-seat cast flags are ALREADY public in
// the view (Đố Vui's answered map, Ma Sói's day-vote voted map) —
// the count summarises public flags and reveals nothing new. Ma Sói
// NIGHT actions deliberately get NO count: how many night actors
// have acted would leak which roles are still alive and deciding.
function pickedCount(g, v, field, aliveOnly) {
  var n = 0, tot = 0;
  if (!g || !v || !v.players) return { n: 0, tot: 0 };
  for (var i = 0; i < v.players.length; i++) {
    var p = v.players[i];
    if (aliveOnly && g.aliveMap && !g.aliveMap[p.seat]) continue;
    tot += 1;
    if (g[field] && g[field][p.seat]) n += 1;
  }
  return { n: n, tot: tot };
}
function blobSVG(color, mood, size) {
  S.blobN += 1;
  var gid = 'bg' + S.blobN;
  var c = COLORS[color] || COLORS.blue; var l = LIGHT[color] || LIGHT.blue;
  var eyes = '', mouth = '';
  if (mood === 'reo') {
    eyes = '<path d="M28 50 Q35 41 42 50" stroke="#4A3226" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M58 50 Q65 41 72 50" stroke="#4A3226" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
    mouth = '<ellipse cx="50" cy="65" rx="9" ry="11" fill="#4A3226"/><ellipse cx="50" cy="69" rx="5.5" ry="4.5" fill="#F77FB0"/>';
  } else if (mood === 'ngacnhien') {
    eyes = '<circle cx="35" cy="48" r="6.5" fill="#4A3226"/><circle cx="65" cy="48" r="6.5" fill="#4A3226"/>';
    mouth = '<circle cx="50" cy="67" r="5.5" fill="#4A3226"/>';
  } else if (mood === 'buon') {
    eyes = '<circle cx="35" cy="50" r="5" fill="#4A3226"/><circle cx="65" cy="50" r="5" fill="#4A3226"/><path d="M27 40 L43 45 M73 40 L57 45" stroke="#4A3226" stroke-width="4" stroke-linecap="round"/>';
    mouth = '<path d="M36 72 Q50 61 64 72" stroke="#4A3226" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
  } else if (mood === 'ngu') {
    eyes = '<path d="M28 49 Q35 55 42 49" stroke="#4A3226" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M58 49 Q65 55 72 49" stroke="#4A3226" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
    mouth = '<path d="M44 66 Q50 69 56 66" stroke="#4A3226" stroke-width="4" fill="none" stroke-linecap="round"/>';
    mouth += '<text x="72" y="26" font-size="17" font-weight="bold" fill="#8A5A33">Z</text><text x="82" y="16" font-size="12" font-weight="bold" fill="#8A5A33">z</text>';
  } else {
    eyes = '<circle cx="35" cy="48" r="5" fill="#4A3226"/><circle cx="65" cy="48" r="5" fill="#4A3226"/>';
    mouth = '<path d="M34 61 Q50 75 66 61" stroke="#4A3226" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
  }
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100">'
    + '<path d="M50 4 C74 4 96 26 96 52 C96 79 75 96 50 96 C25 96 4 79 4 52 C4 26 26 4 50 4 Z" fill="' + c + '" stroke="rgba(11,16,32,.45)" stroke-width="3"/>'
    + eyes + mouth + '</svg>';
}
function crownSVG(size) {
  return '<svg width="' + size + '" height="' + Math.round(size * 0.62) + '" viewBox="0 0 100 62"><path d="M6 56 L13 16 L35 36 L50 8 L65 36 L87 16 L94 56 Z" fill="#FFC93D" stroke="#E0A92E" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="44" r="5" fill="#F77FB0"/></svg>';
}
var DARK = { blue: '#1D5C8F', pink: '#B23A72', green: '#2E7D46', purple: '#5F43B8', orange: '#C77414', red: '#A52A2A', cyan: '#177E8C', yellow: '#B8860B', lime: '#5F7D1E', brown: '#7A4A21', silver: '#6E7B87', magenta: '#8F2A87' };
function tankSVG(color, size) {
  // Round 44: Canva top-down tank sprite, pre-tinted per player
  // colour. The sprite points UP; the .tankimg CSS rotate(90deg)
  // composes with the barrel writer's rotate(atan2) on the wrapper
  // so the hull tracks the facing exactly.
  var t = BLOB_TINTS[color] ? color : 'teal';
  return '<img class="tankimg" alt="" style="height:' + size + 'px;width:auto" src="' + ART + 'sprite-tank-' + t + '.webp" onerror="this.remove()">';
}
function planeArt(color, size) {
  var t = BLOB_TINTS[color] ? color : 'teal';
  return '<img class="planeimg" alt="" style="width:' + size + 'px;height:auto" src="' + ART + 'sprite-plane-' + t + '.webp" onerror="this.remove()">';
}
// The Canva mascot as the in-game character for the blob games
// (Round 42, user order: images must drive the action, not just
// decorate). One master image, pre-tinted into one file per player
// colour. The existing pose framework animates it (run/air/fall/
// dash + facing flip) exactly like the orb it replaces.
function blobArt(color, size) {
  // Pre-tinted per-colour files (no CSS filter: perf mode strips
  // filters wholesale during play, which would un-tint sprites).
  return '<img class="mascotimg" alt="" width="' + size + '" height="' + size + '" src="' + ART + 'mascot-' + (BLOB_TINTS[color] ? color : 'teal') + '.webp" onerror="this.remove()">';
}
var BLOB_TINTS = { blue: 1, pink: 1, green: 1, purple: 1, orange: 1, red: 1, cyan: 1, yellow: 1, lime: 1, brown: 1, silver: 1, magenta: 1 };
function orbSVG(color, size, ko) {
  S.blobN += 1;
  var gid = 'og' + S.blobN;
  var c = COLORS[color] || COLORS.blue; var l = LIGHT[color] || LIGHT.blue; var d = DARK[color] || DARK.blue;
  var visor;
  if (ko) {
    visor = '<path d="M29 41 L44 56 M44 41 L29 56 M56 41 L71 56 M71 41 L56 56" stroke="#0B1020" stroke-width="5.5" stroke-linecap="round" fill="none"/>'
      + '<path d="M50 63 L45 75 L53 81" stroke="rgba(11,16,32,.5)" stroke-width="3" fill="none" stroke-linecap="round"/>';
  } else {
    visor = '<path d="M15 39 L85 39 L78 58 Q50 67 22 58 Z" fill="#0B1020"/>'
      + '<path d="M15 39 L85 39 L82 48 L18 48 Z" fill="#1B2742"/>'
      + '<path d="M27 52.5 L50 58 L73 52.5" stroke="' + l + '" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<circle cx="50" cy="44" r="2.4" fill="' + l + '"/>';
  }
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100">'
    + '<circle cx="50" cy="50" r="46" fill="' + c + '" stroke="rgba(255,255,255,.9)" stroke-width="3.5"/>'
    + '<path d="M19 65 Q50 87 81 65" stroke="' + l + '" stroke-width="3" fill="none" opacity="0.45" stroke-linecap="round"/>'
    + visor
    + '</svg>';
}
// Neon stick fighter for Người Que Đại Chiến: round head + line limbs,
// the pose follows live state (idle / run / air / atk arm swing / hit),
// and the punching arm points the fighter's facing way.
function stickSVG(colorName, pose, face) {
  // Round 44 redraw (user: the old thin-line stickman was "xau mu"):
  // a chunky little fighter — skin-tone head with a fighter face and
  // a colour headband, thick colour torso, dark slate limbs with
  // round caps, hands and boots. Same pose endpoint tables as
  // before, so the weapon hand and pose machinery line up unchanged.
  var c = COLORS[colorName] || '#fff';
  var d = DARK[colorName] || '#333';
  var f = face < 0 ? -1 : 1;
  var arms, legs;
  if (pose === 'run') { arms = [[13, 15], [35, 24]]; legs = [[13, 37], [34, 40]]; }
  else if (pose === 'air') { arms = [[13, 12], [35, 12]]; legs = [[16, 39], [33, 36]]; }
  else if (pose === 'atk') { arms = f > 0 ? [[42, 17], [16, 27]] : [[6, 17], [32, 27]]; legs = [[15, 39], [33, 40]]; }
  else if (pose === 'atkh') { arms = f > 0 ? [[47, 14], [10, 30]] : [[1, 14], [38, 30]]; legs = [[13, 40], [35, 41]]; }
  else if (pose === 'hit') { arms = [[12, 10], [36, 10]]; legs = [[14, 40], [34, 40]]; }
  else { arms = [[15, 26], [33, 26]]; legs = [[17, 41], [31, 41]]; }
  // Round 88B: swing poses get a WIDE canvas (viewBox -26..74) with
  // a visible swoosh arc whose tip reaches 1.68u from the centre —
  // the melee hit lands at 2.1u from centre, i.e. 1.67u from the
  // victim's centre to its body edge, so the arc is what connects.
  // Before this, damage landed ~0.87u before the fist visually
  // arrived. The fighter stays centred in the wide svg (centre at
  // 50%), so the twin's centring keeps it on the anchor.
  var swing = (pose === 'atk' || pose === 'atkh');
  var s = swing
    ? '<svg class="swsvg" width="198" height="95" viewBox="-26 0 100 48">'
    : '<svg width="95" height="95" viewBox="0 0 48 48">';
  if (swing) {
    var tipX = f > 0 ? 70 : -22, midX = f > 0 ? 46 : 2;
    s += '<path d="M' + (24 - f * 10) + ' 31 Q ' + midX + ' ' + (pose === 'atkh' ? '-6' : '-2') + ' ' + tipX + ' ' + (pose === 'atkh' ? '8' : '11') + '" stroke="#FFFFFF" stroke-width="' + (pose === 'atkh' ? 5.5 : 3.5) + '" stroke-linecap="round" fill="none" opacity="' + (pose === 'atkh' ? '0.75' : '0.55') + '"/>';
    s += '<path d="M' + (24 - f * 6) + ' 34 Q ' + (f > 0 ? 42 : 6) + ' 6 ' + (f > 0 ? 62 : -14) + ' 15" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.3"/>';
  }
  s += '<g stroke="#26314B" stroke-width="5.5" stroke-linecap="round">';
  s += '<line x1="24" y1="29" x2="' + legs[0][0] + '" y2="' + legs[0][1] + '"/>';
  s += '<line x1="24" y1="29" x2="' + legs[1][0] + '" y2="' + legs[1][1] + '"/>';
  s += '<line x1="24" y1="19" x2="' + arms[0][0] + '" y2="' + arms[0][1] + '"/>';
  s += '<line x1="24" y1="19" x2="' + arms[1][0] + '" y2="' + arms[1][1] + '"/>';
  s += '</g>';
  s += '<circle cx="' + legs[0][0] + '" cy="' + legs[0][1] + '" r="2.6" fill="#26314B"/>';
  s += '<circle cx="' + legs[1][0] + '" cy="' + legs[1][1] + '" r="2.6" fill="#26314B"/>';
  s += '<line x1="24" y1="15.5" x2="24" y2="29.5" stroke="' + c + '" stroke-width="8.5" stroke-linecap="round"/>';
  s += '<line x1="24" y1="24" x2="24" y2="29.5" stroke="' + d + '" stroke-width="8.5" stroke-linecap="round" opacity="0.55"/>';
  s += '<circle cx="' + arms[0][0] + '" cy="' + arms[0][1] + '" r="2.8" fill="#FFD9B3" stroke="rgba(0,0,0,.25)" stroke-width="0.8"/>';
  s += '<circle cx="' + arms[1][0] + '" cy="' + arms[1][1] + '" r="2.8" fill="#FFD9B3" stroke="rgba(0,0,0,.25)" stroke-width="0.8"/>';
  if (pose === 'atkh') s += '<line x1="24" y1="19" x2="' + arms[0][0] + '" y2="' + arms[0][1] + '" stroke="#26314B" stroke-width="8" stroke-linecap="round" opacity="0.85"/>';
  s += '<circle cx="24" cy="9" r="7" fill="#FFD9B3" stroke="rgba(0,0,0,.3)" stroke-width="1.4"/>';
  s += '<rect x="17" y="5.4" width="14" height="3" rx="1.5" fill="' + c + '" stroke="' + d + '" stroke-width="0.8"/>';
  var ex = f * 1.6;
  if (pose === 'hit') {
    s += '<path d="M' + (20.4 + ex) + ' 9.4 l2.6 2.6 M23 9.4 l-2.6 2.6 M' + (25.6 + ex) + ' 9.4 l2.6 2.6 M28.2 9.4 l-2.6 2.6" stroke="#26314B" stroke-width="1.3" stroke-linecap="round" fill="none"/>';
    s += '<ellipse cx="24" cy="14.6" rx="1.7" ry="2.1" fill="#26314B"/>';
  } else {
    s += '<circle cx="' + (21.2 + ex) + '" cy="10.2" r="1.25" fill="#26314B"/><circle cx="' + (26.8 + ex) + '" cy="10.2" r="1.25" fill="#26314B"/>';
    s += '<path d="M21.4 14.4 Q24 ' + (pose === 'atk' || pose === 'atkh' ? '13.2' : '15.6') + ' 26.6 14.4" stroke="#26314B" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
  }
  return s + '</svg>';
}
// Temple characters for Đền Lửa & Nước: a neon flame (Lửa) or droplet
// (Nước), trimmed with the player's own seat colour.
function charSVG(el, colorName) {
  var trim = COLORS[colorName] || '#fff';
  if (el === 'lua') {
    return '<svg width="95" height="104" viewBox="0 0 40 44">'
      + '<path d="M20 2 C24.5 10 30 14.5 30 24 a10 11 0 1 1 -20 0 C10 14.5 15.5 10 20 2 Z" fill="#FF5A3C" stroke="' + trim + '" stroke-width="2.6"/>'
      + '<path d="M20 16 C22.5 20.5 25 22.8 25 27.5 a5 5.5 0 1 1 -10 0 C15 22.8 17.5 20.5 20 16 Z" fill="#FFC93D"/>'
      + '<circle cx="16.5" cy="27" r="1.7" fill="#5B1503"/><circle cx="23.5" cy="27" r="1.7" fill="#5B1503"/></svg>';
  }
  return '<svg width="95" height="104" viewBox="0 0 40 44">'
    + '<path d="M20 3 C25 12 30 18 30 26 a10 10.5 0 1 1 -20 0 C10 18 15 12 20 3 Z" fill="#3FA9F5" stroke="' + trim + '" stroke-width="2.6"/>'
    + '<ellipse cx="15.5" cy="25" rx="2.6" ry="4" fill="rgba(255,255,255,.55)"/>'
    + '<circle cx="16.5" cy="27" r="1.7" fill="#06283D"/><circle cx="23.5" cy="27" r="1.7" fill="#06283D"/></svg>';
}
// Đá Bóng Đầu To players: an oversized round head in the player's own
// seat colour on a tiny team-coloured body — the head IS the hitbox star.
function bigHeadSVG(colorName, team) {
  // Round 44: the plain ball head becomes the Canva mascot (tinted
  // per player) on the same little team-shirt body.
  var shirt = team === 'do' ? '#E84F4F' : '#3FA9F5';
  return '<span class="bighead"><span class="bigheadbody" style="background:' + shirt + '"></span><img class="mascotimg" alt="" width="46" height="46" src="' + ART + 'mascot-' + (BLOB_TINTS[colorName] ? colorName : 'teal') + '.webp" onerror="this.remove()"></span>';
}
// Ếch Ộp frogs: a round frog in the seat colour; a carrying frog is
// drawn bigger with the passenger's colour glowing in its belly.
function frogSVG(colorName, bellyColorName) {
  // Round 44: the drawn frog is replaced by the Canva frog sprite,
  // pre-tinted per player colour; a carrying frog keeps a belly
  // badge in the passenger's colour (the state the old drawing
  // showed with its belly ellipse).
  var size = bellyColorName ? 56 : 46;
  var t = BLOB_TINTS[colorName] ? colorName : 'teal';
  var h = '<span class="frogwrap" style="width:' + size + 'px;height:' + size + 'px"><img class="frogimg" alt="" width="' + size + '" height="' + size + '" src="' + ART + 'sprite-frog-' + t + '.webp" onerror="this.remove()">';
  if (bellyColorName) h += '<span class="frogbelly" style="background:' + (COLORS[bellyColorName] || '#fff') + '"></span>';
  return h + '</span>';
}
// Chung Một Thân: the shared blob is a WHITE orb wearing the neon visor,
// ringed by four quarter arcs — one per direction, stroked in the seat
// colour of the player who owns that direction (up/right/down/left).
function sharedOrbSVG(v, size) {
  S.blobN += 1;
  var gid = 'sg' + S.blobN;
  var dirs = [['u', -90], ['r', 0], ['d', 90], ['l', 180]];
  var arcs = '';
  for (var i = 0; i < 4; i++) {
    var seat = v.game.owners ? v.game.owners[dirs[i][0]] : null;
    var p = seat ? playerOf(v, seat) : null;
    var col = p ? (COLORS[p.color] || '#FFFFFF') : '#FFFFFF';
    var a0 = (dirs[i][1] - 40) * Math.PI / 180, a1 = (dirs[i][1] + 40) * Math.PI / 180;
    var x0 = Math.round((50 + 46 * Math.cos(a0)) * 10) / 10, y0 = Math.round((50 + 46 * Math.sin(a0)) * 10) / 10;
    var x1 = Math.round((50 + 46 * Math.cos(a1)) * 10) / 10, y1 = Math.round((50 + 46 * Math.sin(a1)) * 10) / 10;
    arcs += '<path d="M' + x0 + ' ' + y0 + ' A46 46 0 0 1 ' + x1 + ' ' + y1 + '" stroke="' + col + '" stroke-width="7" fill="none" stroke-linecap="round"/>';
  }
  var visor = '<path d="M15 39 L85 39 L78 58 Q50 67 22 58 Z" fill="#0B1020"/>'
    + '<path d="M15 39 L85 39 L82 48 L18 48 Z" fill="#1B2742"/>'
    + '<path d="M27 52.5 L50 58 L73 52.5" stroke="#FFE066" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<circle cx="50" cy="44" r="2.4" fill="#FFE066"/>';
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100">'
    + '<circle cx="50" cy="50" r="44" fill="#E8ECF5"/>'
    + arcs
    + visor
    + '</svg>';
}
function ac() {
  if (!S.audio) { try { S.audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { S.audio = null; } }
  if (S.audio && S.audio.state === 'suspended') S.audio.resume();
  return S.audio;
}
function beep(freq, dur, type, vol, delay) {
  if (S.muted) return;
  var ctx = ac(); if (!ctx) return;
  var t0 = ctx.currentTime + (delay || 0);
  var o = ctx.createOscillator(); var gn = ctx.createGain();
  o.type = type || 'sine'; o.frequency.value = freq;
  gn.gain.setValueAtTime(vol || 0.14, t0);
  gn.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(gn); gn.connect(ctx.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function sfxTap() { beep(620, 0.06, 'triangle', 0.12); }
function sfxCorrect() { beep(660, 0.09, 'sine', 0.16); beep(880, 0.14, 'sine', 0.16, 0.08); }
function sfxWrong() { beep(200, 0.16, 'sawtooth', 0.08); beep(140, 0.2, 'sawtooth', 0.08, 0.1); }
function sfxWin() { var n = [523, 659, 784, 1046]; for (var i = 0; i < n.length; i++) beep(n[i], 0.16, 'triangle', 0.16, i * 0.1); }
function sfxCount(last) { beep(last ? 990 : 660, last ? 0.22 : 0.09, 'square', 0.1); }
function noiseBuf() {
  var ctx = ac(); if (!ctx) return null;
  if (S._nb) return S._nb;
  var len = Math.floor(ctx.sampleRate * 0.5);
  var buf = ctx.createBuffer(1, len, ctx.sampleRate);
  var ch = buf.getChannelData(0);
  for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
  S._nb = buf; return buf;
}
function noiseBurst(dur, f0, f1, vol) {
  if (S.muted) return;
  var ctx = ac(); if (!ctx) return;
  var buf = noiseBuf(); if (!buf) return;
  var t0 = ctx.currentTime;
  var src = ctx.createBufferSource(); src.buffer = buf;
  var fl = ctx.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = 1.1;
  fl.frequency.setValueAtTime(f0, t0);
  fl.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
  var gn = ctx.createGain();
  gn.gain.setValueAtTime(vol, t0);
  gn.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(fl); fl.connect(gn); gn.connect(ctx.destination);
  src.start(t0); src.stop(t0 + dur + 0.05);
}
function toneDrop(f0, f1, dur, vol) {
  if (S.muted) return;
  var ctx = ac(); if (!ctx) return;
  var t0 = ctx.currentTime;
  var o = ctx.createOscillator(); var gn = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(f0, t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
  gn.gain.setValueAtTime(vol, t0);
  gn.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(gn); gn.connect(ctx.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function sfxThud() { toneDrop(120, 42, 0.16, 0.32); noiseBurst(0.08, 900, 300, 0.1); }
function sfxBoom() { toneDrop(90, 30, 0.5, 0.42); noiseBurst(0.42, 500, 90, 0.22); }
function sfxWhoosh() { noiseBurst(0.22, 2400, 500, 0.13); }
function sfxDash() { noiseBurst(0.16, 900, 2600, 0.09); }
function vibrate(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
function confetti(waves) {
  var box = el('confetti'); if (!box) return;
  var colors = ['#F77FB0', '#4FA8E8', '#58C472', '#A78BFA', '#FFB35C', '#FFC93D'];
  for (var w = 0; w < (waves || 1); w++) {
    (function (delayMs) {
      setTimeout(function () {
        for (var i = 0; i < 34; i++) {
          var s = document.createElement('span');
          s.className = 'cf';
          s.style.left = (Math.random() * 100) + 'vw';
          s.style.background = colors[i % colors.length];
          s.style.animationDuration = (2.1 + Math.random() * 1.7) + 's';
          s.style.animationDelay = (Math.random() * 0.35) + 's';
          if (i % 3 === 0) s.style.borderRadius = '50%';
          if (i % 4 === 0) { s.style.width = '14px'; s.style.height = '8px'; }
          box.appendChild(s);
          (function (node) { setTimeout(function () { node.remove(); }, 4800); })(s);
        }
      }, delayMs);
    })(w * 450);
  }
}
function api(path, body, cb) {
  var opt = { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json' } };
  if (body) opt.body = JSON.stringify(body);
  // Network-level failures (offline, DNS, a non-JSON reply) are flagged
  // with net:true so poll() can tell "no answer at all" apart from a real
  // JSON error the server sent on purpose.
  fetch(path, opt).then(function (r) { return r.json(); }).then(cb).catch(function () { cb({ ok: false, error: 'Mất kết nối, thử lại nhé.', net: true }); });
}
function stateUrl() { var u = '/api/rooms/' + S.code + '/state?role=' + S.role + '&token=' + encodeURIComponent(S.token) + '&inst=' + NP_INST + (S.claimNext ? '&claim=1' : ''); if (telePend && !wsOpen()) { u += '&tr=' + telePend.rtt + '&tp=' + telePend.path; telePend = null; } return u; }
// ---------------------------------------------------------------------
// Round 93 — latency telemetry (CrowdParty pattern): while THIS page
// is a remote player in a match, it assembles one compact sample
// about every 5 s — {rtt, path} — and the sample rides traffic that
// already exists: the WS ping when the socket is live (see the tick
// loop), this poll URL otherwise (stateUrl above consumes it). No
// new sockets, no new timers. The server aggregates the samples per
// match and the results screen shows one line per player. The host
// page separately accumulates its own RTC measurements (hrTele,
// near the RTC section) and ships their summary with the results
// sync — its numbers measure the actual game path.
// ---------------------------------------------------------------------
var teleNextAt = 0, telePend = null;
function teleMed(a) { if (!a || !a.length) return null; var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.floor(b.length / 2)]; }
function teleMake() {
  // My own RTC path wins when it is live AND measured: in a
  // host-run room it is the lane my inputs actually ride.
  if (rtcMe && rtcMe.pc && rtcMe.pc.connectionState === 'connected' && rtcMe.tele) {
    return { rtt: rtcMe.tele.rtt, path: rtcMe.tele.relay ? 'rtc-relay' : 'rtc-direct' };
  }
  if (wsOpen() && !wsStale()) { var m = teleMed(S._rttH); return m != null ? { rtt: m, path: 'ws' } : null; }
  return S._pollRtt != null ? { rtt: S._pollRtt, path: 'http' } : null;
}
function teleTick() {
  if (S.role !== 'player' || S.localActive || S.parked) return;
  if (!S.view || S.view.phase !== 'playing') return;
  var t = Date.now();
  // Keep my own peer's stats fresh on the same cadence (rtcReadStats
  // is the host side's reader — it only fills P.tele).
  if (rtcMe && rtcMe.pc && rtcMe.pc.connectionState === 'connected' && t - (rtcMe.statsAt || 0) > 4000) { rtcMe.statsAt = t; try { rtcReadStats(rtcMe); } catch (e) {} }
  if (t < teleNextAt) return;
  teleNextAt = t + 5000;
  var s = teleMake();
  if (s) telePend = s;
}
// ---------------------------------------------------------------------
// Round 107 — REAL-MACHINE FRAME-PERFORMANCE BEACON. Rounds 97-106
// certified smoothness in the sandbox rig (SwiftShader, 60 Hz rAF cap,
// DPR 1) and the user's real machine (~144 Hz Windows Chrome, modest
// laptop) still lags in every game: the rig proxies are not the
// machine. This collector measures the actual device during actual
// matches and ships one small aggregate JSON every ~30 s of play and
// at match end to POST /api/perf (stored server-side, 7-day TTL,
// latest ~200 reports). Frame statistics ONLY: no player names,
// no room codes, no input content.
// Overhead discipline: the per-frame hook (perfFrame, fed the delta
// rafLoop already computed) is one branch, one store into a
// preallocated ring buffer and a few counter bumps — no allocation,
// no DOM, no clock reads. Percentiles are computed only at flush
// (every ~30 s) and, downsampled, at the netmeter's existing 500 ms
// cadence. Sending is fire-and-forget (sendBeacon, else fetch
// keepalive), wrapped in try/catch, never retried: a failed beacon
// must be invisible to the game. Segment lifecycle (match start/end,
// mode, periodic flush) is decided in perfTick on tick()'s existing
// 150 ms timer, never per frame.
var PF = { on: false, key: '', game: '', mode: '', role: '', hr: 0, seats: 0, bots: 0,
  buf: new Float32Array(8192), mbuf: new Float32Array(1024), idx: 0, bufN: 0,
  frames: 0, sum: 0, max: 0, over50: 0, stalls: 0, applies: 0,
  ltN: 0, ltMs: 0, ltObs: false, winStart: 0, winStartPerf: 0, seg: 0, gl: null, glTried: false };
var PF_LT = null;
function perfLtInit() {
  if (PF_LT || PF.ltObs) return;
  try {
    if (typeof PerformanceObserver === 'undefined') return;
    PF_LT = new PerformanceObserver(function (list) {
      try {
        if (!PF.on) return;
        var es = list.getEntries();
        for (var i = 0; i < es.length; i++) {
          if (es[i].startTime >= PF.winStartPerf - 5) { PF.ltN++; PF.ltMs += es[i].duration; }
        }
      } catch (e) {}
    });
    PF_LT.observe({ entryTypes: ['longtask'] });
    PF.ltObs = true;
  } catch (e) { PF_LT = null; PF.ltObs = false; }
}
function perfFrame(dt, hadPrev) {
  if (!PF.on || !hadPrev) return;
  if (!(dt > 0)) return;
  if (dt > 1000) { PF.stalls++; return; } // hidden tab / sleep: rAF was paused, this is not a frame
  PF.buf[PF.idx] = dt;
  PF.idx = (PF.idx + 1) & 8191;
  if (PF.bufN < 8192) PF.bufN++;
  PF.frames++; PF.sum += dt;
  if (dt > PF.max) PF.max = dt;
  if (dt > 50) { PF.over50++; if (!PF.ltObs) { PF.ltN++; PF.ltMs += dt; } }
}
function perfApply() { if (PF.on) PF.applies++; }
function perfRtcOn() {
  try { return !!(typeof rtcMe !== 'undefined' && rtcMe && rtcMe.pc && rtcMe.pc.connectionState === 'connected'); } catch (e) { return false; }
}
function perfMode(v) {
  if (S.localActive) return S.hostRun ? 'host-run-host' : 'local';
  if (S.role === 'player' && v && v.as === 'ctrl') return 'controller';
  if ((v && v.hrRemote) || perfRtcOn()) return 'host-run-remote';
  if (S.role === 'host' && v && v.hostRun) return 'host-run-host';
  return 'do-run-own-screen';
}
function perfHr(v, mode) {
  return (mode === 'host-run-host' || mode === 'host-run-remote' || (v && v.hrRemote) || perfRtcOn()) ? 1 : 0;
}
function perfCounts(v) {
  var seats = 0, bots = 0;
  if (v && v.players) {
    seats = v.players.length;
    for (var i = 0; i < v.players.length; i++) if (v.players[i].type === 'bot') bots++;
  }
  PF.seats = seats; PF.bots = bots;
}
function perfResetWindow() {
  PF.idx = 0; PF.bufN = 0; PF.frames = 0; PF.sum = 0; PF.max = 0;
  PF.over50 = 0; PF.stalls = 0; PF.applies = 0; PF.ltN = 0; PF.ltMs = 0;
  PF.winStart = Date.now();
  PF.winStartPerf = (typeof performance !== 'undefined' && performance.now) ? performance.now() : 0;
}
function perfGl() {
  if (PF.glTried) return PF.gl;
  PF.glTried = true;
  try {
    var cv = document.createElement('canvas');
    var gl = cv.getContext('webgl') || cv.getContext('experimental-webgl');
    if (gl) {
      var ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) PF.gl = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '').slice(0, 160) || null;
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    }
  } catch (e) { PF.gl = null; }
  return PF.gl;
}
function perfPct(sorted, q) {
  if (!sorted.length) return 0;
  var i = Math.floor(q * (sorted.length - 1) + 0.5);
  return sorted[Math.max(0, Math.min(sorted.length - 1, i))];
}
function perfR2(x) { return Math.round(x * 100) / 100; }
function perfSend(rep) {
  try {
    var body = JSON.stringify(rep);
    if (!body || body.length > 3500) return;
    if (navigator.sendBeacon && navigator.sendBeacon('/api/perf', body)) return;
    if (typeof fetch === 'function') fetch('/api/perf', { method: 'POST', headers: { 'content-type': 'application/json' }, body: body, keepalive: true }).catch(function () {});
  } catch (e) {}
}
function perfFlush(reason, endSeg) {
  try {
    var nowMs = Date.now();
    var winMs = Math.max(1, nowMs - PF.winStart);
    if (PF.on && PF.frames >= 30 && PF.bufN >= 30) {
      var a = PF.buf.slice(0, PF.bufN); a.sort();
      var mean = PF.sum / PF.frames;
      // Estimated display refresh: the 5th-percentile frame delta
      // clusters on the vsync interval even when the game renders
      // below refresh (a 72 fps render on a 144 Hz panel still shows
      // occasional 6.9 ms deltas); snap to a common panel rate when
      // close, else report the raw estimate.
      var p05 = perfPct(a, 0.05);
      var hz = null;
      if (p05 >= 2 && p05 <= 40) {
        var rawHz = 1000 / p05;
        var rates = [30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 180, 240];
        var best = null, bestErr = 1e9;
        for (var i = 0; i < rates.length; i++) {
          var err = Math.abs(rates[i] - rawHz) / rates[i];
          if (err < bestErr) { bestErr = err; best = rates[i]; }
        }
        hz = bestErr <= 0.06 ? best : Math.round(rawHz);
      }
      perfSend({ v: 1, ts: nowMs, build: (typeof PAGE_V !== 'undefined' ? PAGE_V : ''), seg: PF.seg, flush: reason,
        game: PF.game, mode: PF.mode, role: PF.role, hr: PF.hr, seats: PF.seats, bots: PF.bots,
        winMs: winMs, frames: PF.frames, buf: PF.bufN,
        ft: { p50: perfR2(perfPct(a, 0.5)), p90: perfR2(perfPct(a, 0.9)), p99: perfR2(perfPct(a, 0.99)), max: perfR2(PF.max), mean: perfR2(mean), over50: PF.over50 },
        fps: Math.round(10000 / mean) / 10, hz: hz,
        lt: { src: PF.ltObs ? 'observer' : 'gap', n: PF.ltN, ms: Math.round(PF.ltMs) },
        apply: { n: PF.applies, rate: Math.round(PF.applies * 10000 / winMs) / 10 },
        stalls: PF.stalls,
        vw: window.innerWidth || 0, vh: window.innerHeight || 0,
        dpr: Math.round((window.devicePixelRatio || 1) * 100) / 100,
        hc: navigator.hardwareConcurrency || null,
        dm: navigator.deviceMemory || null,
        gl: perfGl(),
        ua: String(navigator.userAgent || '').slice(0, 180) });
    }
  } catch (e) {}
  PF.seg++;
  perfResetWindow();
  if (endSeg) { PF.on = false; PF.key = ''; }
}
function perfTick() {
  try {
    var v = S.view;
    var playing = !!(v && v.phase === 'playing' && v.game && S.role && !S.parked);
    if (!playing) { if (PF.on) perfFlush('end', true); return; }
    var mode = perfMode(v);
    var key = v.game.id + '|' + mode;
    if (!PF.on || PF.key !== key) {
      if (PF.on) perfFlush('end', true);
      perfLtInit();
      PF.on = true; PF.key = key; PF.game = v.game.id; PF.mode = mode; PF.role = S.role;
      PF.hr = perfHr(v, mode);
      perfCounts(v);
      perfResetWindow();
      return;
    }
    PF.role = S.role; PF.hr = perfHr(v, mode); perfCounts(v);
    if (Date.now() - PF.winStart >= 30000 && PF.frames > 0) perfFlush('periodic', false);
  } catch (e) {}
}
function perfMeterText() {
  try {
    if (!PF.on || PF.bufN < 30) return '';
    var stride = Math.ceil(PF.bufN / 1024);
    var m = 0;
    for (var i = 0; i < PF.bufN; i += stride) PF.mbuf[m++] = PF.buf[i];
    var s = PF.mbuf.subarray(0, m); s.sort();
    var p99 = s[Math.min(m - 1, Math.floor(0.99 * m))];
    return ' · p99 ' + Math.round(p99) + 'ms · tác vụ dài ' + PF.ltN;
  } catch (e) { return ''; }
}
try {
  document.addEventListener('visibilitychange', function () { if (document.hidden && PF.on) perfFlush('hide', false); });
  window.addEventListener('pagehide', function () { if (PF.on) perfFlush('hide', true); });
} catch (e) {}
// Rig/debug handle (same pattern as __NP_ENGINE): lets the test rig
// read collector state and time the per-frame hook. No game data.
window.__NP_PERF = { frame: perfFrame, apply: perfApply, tick: perfTick,
  flush: function () { perfFlush('end', true); },
  state: function () { return { on: PF.on, game: PF.game, mode: PF.mode, role: PF.role, frames: PF.frames, bufN: PF.bufN, applies: PF.applies, ltN: PF.ltN, ltObs: PF.ltObs, seg: PF.seg }; } };
// Stale-view watchdog. poll()'s own failure counter only counts failures
// spaced >=600ms apart, so when polls fail FAST (flaky WiFi against the
// 120ms in-game poll) an outage never registers and the screen can sit
// frozen on the last good frame forever. noteOk() stamps every successful
// state application; watchdog() (driven from tick) shows a reconnecting
// badge after 3s of silence and self-heals with ONE location.reload()
// after 8s — the session restores from sessionStorage and rejoins the
// same room view. The reload budget (one per 60s) is kept in
// sessionStorage so it survives the reload itself; on the home screen
// (no role) the watchdog is inert and the badge stays hidden.
function noteOk() {
  S.lastOkAt = Date.now();
  var b = el('recon'); if (b) b.style.display = 'none';
}
function watchdog() {
  var b = el('recon');
  if (S.parked) { if (b) b.style.display = 'none'; return; }
  if (!S.role || !S.code) { if (b) b.style.display = 'none'; return; }
  if (!S.lastOkAt) { S.lastOkAt = Date.now(); return; }
  var stale = Date.now() - S.lastOkAt;
  if (stale <= 3000) { if (b) b.style.display = 'none'; return; }
  if (b) b.style.display = 'block';
  if (stale > 8000) {
    var last = 0;
    try { last = +sessionStorage.getItem('np_reload_at') || 0; } catch (e) {}
    if (Date.now() - last > 60000) {
      try { sessionStorage.setItem('np_reload_at', String(Date.now())); } catch (e) {}
      location.reload();
    }
  }
}
var lastPollAt = 0;
function poll() {
  if (!S.code || S.parked) return;
  // Round 22: while a local game runs, the engine in this page IS the
  // source of truth — there is no server state to fetch, and the HTTP
  // poll + wsEnsure churn below only competes with the game for the
  // main thread and the network. localStop() clears S.localActive, so
  // the safety-net poll resumes on its own for the next game.
  if (S.localActive) return;
  // Round 91: forget discrete commands whose verdict never arrived
  // (2.5 s) — silently, by design (see stampAid/noteAck).
  var ackCut = Date.now() - 2500;
  for (var ackK in S.ackPend) if (S.ackPend[ackK] < ackCut) delete S.ackPend[ackK];
  wsEnsure();
  // While the WebSocket channel is live it pushes every change the
  // moment it happens, so polling demotes itself to a ~2s safety net.
  // The moment the socket drops, this gate opens and the normal rates
  // (800ms base + 120ms in-game) resume on their own.
  var tPoll = Date.now();
  // While a game is playing the safety net tightens to ~900ms: a
  // stalled push channel then freezes the screen for under a second
  // instead of up to ~3s. Other phases keep the relaxed ~2s gate.
  var gateMs = (S.view && S.view.phase === 'playing') ? (wsAlive() ? 900 : 150) : 2000;
  if (wsOpen() && tPoll - lastPollAt < gateMs) return;
  lastPollAt = tPoll;
  var pollT0 = Date.now();
  api(stateUrl(), null, function (v) {
    if (v && v.ok) { S._pollRtt = Date.now() - pollT0; S.claimNext = false; if (v.takenOver) { park(); return; } specUpgrade(v); if (v._sig) rtcSigScan(v._sig); S.failN = 0; S.failSince = 0; if (!viewStale(v) && !S.localActive) { var gapP = Date.now(); if (S.lastStateAt) { S._gapH = S._gapH || []; S._gapHT = S._gapHT || []; S._gapH.push(gapP - S.lastStateAt); S._gapHT.push(gapP); if (S._gapH.length > 20) { S._gapH.shift(); S._gapHT.shift(); } } S.lastStateAt = gapP; S._lastSrc = 'http'; perfApply(); S.view = v; noteServerTime(v.serverNow); render(); patchPositions(v); hostKbAutoSeat(v); hrMaybeAdopt(v); } noteOk(); return; }
    if (v && v.net) {
      // No answer at all (offline / DNS / non-JSON reply): the room may
      // well still exist, so keep waiting — but never spin on the
      // connecting screen forever. Count only failures spaced >=600ms
      // apart (the 120ms fast poll during games must not be able to fake
      // a long outage) and give up after 5 counted failures spanning
      // at least ~3 seconds of continuous silence.
      var t = Date.now();
      if (!S.failSince) S.failSince = t;
      if (t - (S.failLast || 0) >= 600) { S.failN = (S.failN || 0) + 1; S.failLast = t; }
      if (S.failN >= 5 && t - S.failSince >= 3000) {
        if (wsOpen()) {
          // The WS channel is still feeding fresh state, so this session
          // is demonstrably alive even while HTTP polls are failing:
          // never let the poll path tear it down.
          S.failN = 0; S.failSince = 0; S.failLast = 0;
          return;
        }
        if (S.view && (S.view.phase === 'playing' || S.view.phase === 'results' || S.view.phase === 'podium')) {
          // Mid-match (or on the results/podium screens) a dead connection
          // must NOT nuke the host session: the room lives on server-side,
          // and the stale-view watchdog recovers more gently (badge, then
          // one session-restoring reload). Just restart the failure count
          // and keep waiting for the watchdog to escalate.
          S.failN = 0; S.failSince = 0; S.failLast = 0;
          return;
        }
        S.failN = 0; S.failSince = 0;
        clearSession();
        toast('Mất kết nối với phòng, về trang chính nhé.');
      }
      return;
    }
    // The server answered with a JSON error: any silence streak is over.
    S.failN = 0; S.failSince = 0;
    if (v && v.error && v.error.indexOf('Không thấy phòng này') >= 0) {
      // The room is gone (expired after its TTL or older than the current
      // storage): this saved session can never work again. Leave for the
      // home screen instead of polling a dead room forever.
      clearSession();
      toast('Phòng đã đóng hoặc hết hạn, tạo phòng mới nhé.');
    } else if (v && v.error && v.error.indexOf('Phiên ') === 0) clearSession(); // Round 38: only a dead SESSION ('Phiên ... không hợp lệ') may clear the session — generic rejections like 'Hành động không hợp lệ.' / 'Đáp án không hợp lệ.' must not nuke a live room
  });
}
var PAGE_V = '__PAGEV__';
var vchkN = 0;
function versionCheck() {
  // Between games only: if the server has a newer build than this
  // open tab, reload once — a stale tab must never keep playing an
  // old version (it would miss fixes like LOCAL PLAY entirely).
  // Never yank a game in progress (local or server); every other
  // phase — lobby, choosing, results — is fair game, and localStop
  // calls this directly so back-to-back local games cannot carry
  // an old build through a whole session.
  if (!S.code) return;
  if (S.view && S.view.phase === 'playing') return;
  fetch('/api/version').then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.build || j.build === PAGE_V) return;
    var last = +(sessionStorage.getItem('np_vreload') || 0);
    var lastFor = '';
    try { lastFor = sessionStorage.getItem('np_vreload_for') || ''; } catch (e) {}
    // Anti-loop guard applies only to the SAME target build: a
    // second deploy within 5 minutes must still reach the tab.
    if (Date.now() - last < 300000 && lastFor === j.build) return;
    try { sessionStorage.setItem('np_vreload', '' + Date.now()); sessionStorage.setItem('np_vreload_for', j.build); } catch (e) {}
    location.reload();
  }).catch(function () {});
}
// ---------------------------------------------------------------------
// LOCAL PLAY: when a room holds ONLY people at this screen (keyboard
// seats, the host's own seat) plus bots, the game simulation runs IN
// THIS PAGE from the shared engine (served at /engine.js) instead of
// on the server. The picture then answers to this machine's frame
// clock alone — a stalled network cannot touch it. Rooms WITH remote
// players use the host-run relay further below (Round 86): the same
// in-page engine runs the match, the server only relays. The
// server room remains the membership shell; when a local game ends,
// its score deltas sync back in one small action.
// ---------------------------------------------------------------------
var L = { room: null, active: false, synced: true, startScores: null, timer: null, engLoading: false, syncTries: 0, hrAck: 0, hrDirty: false, hrPhaseKey: '', hrSpecSeen: -1, hrPullAt: 0, hrPushAt: 0, hrBeatAt: 0, hrQuitAt: 0, hrTimer: null, rtcSeqMap: null, hrSpecCount: 0 };
function engReady() { return !!window.__NP_ENGINE; }
// Invite QR (Round 74): the QR library (Arase, MIT) is served at
// /qrcode.js and loaded lazily the first time a host lobby shows
// the QR box; paintQr draws the invite link as an inline SVG.
var QRV = { loading: false, code: '' };
function qrLoad() {
  if (window.qrcode || QRV.loading) return;
  QRV.loading = true;
  var sc = document.createElement('script');
  sc.src = '/qrcode.js?v=__QRV__';
  sc.onload = function () { QRV.loading = false; paintQr(); };
  sc.onerror = function () { QRV.loading = false; };
  document.head.appendChild(sc);
}
function paintQr() {
  var box = el('qrImg');
  if (!box || !S.view || !S.view.code) return;
  if (QRV.code === S.view.code && box.innerHTML) return;
  if (!window.qrcode) { qrLoad(); return; }
  try {
    var url = (location.origin || (location.protocol + '//' + location.host)) + '/?code=' + S.view.code;
    var qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    box.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 4, scalable: true });
    QRV.code = S.view.code;
  } catch (e) {}
}
function engLoad() {
  if (engReady() || L.engLoading) return;
  L.engLoading = true;
  var sc = document.createElement('script');
  sc.src = '/engine.js?v=__ENGV__';
  sc.onload = function () { L.engLoading = false; };
  sc.onerror = function () { L.engLoading = false; };
  document.head.appendChild(sc);
}
function localEligible() {
  var v = S.view;
  if (S.role !== 'host' || !v || !v.players) return false;
  if (v.playlist && v.playlist.active) return false;
  for (var i = 0; i < v.players.length; i++) { var p = v.players[i]; if (p.type === 'human' && !p.local && !p.hostSeat) return false; }
  return true;
}
// ---------------------------------------------------------------------
// HOST-RUN (Round 86, the Bloop model): when the room HAS remote
// humans, the match still runs in THIS page's engine — the server
// room becomes a relay. Remote inputs arrive through the relay
// queue (WebSocket {type:'input'} frames, plus an HTTP hrPull lane
// carrying the same queue), are applied to the mirror with the very
// same playerAction every input already flows through, and the
// per-seat views the mirror produces are pushed back through the
// server for fan-out. The heartbeat rides the view push; if this
// page stops beating for over 3 s the server ends the match on the
// current standings instead of freezing the room. Rooms whose
// creator plays on the player page (S.hostPlayer) never engage —
// they keep the server-run model, as do playlist rooms.
// ---------------------------------------------------------------------
function hostRunEligible() {
  var v = S.view;
  if (S.role !== 'host' || S.hostPlayer || !v || !v.players) return false;
  if (v.playlist && v.playlist.active) return false;
  for (var i = 0; i < v.players.length; i++) { var p = v.players[i]; if (p.type === 'human' && !p.local && !p.hostSeat) return true; }
  return false;
}
function hrAbortSend() {
  api('/api/rooms/' + S.code + '/action', { role: 'host', token: S.token, action: 'hrAbort' }, function (v) {
    if (v && v.ok && !S.localActive) { S.view = v; S.sig = ''; render(); }
  });
}
function hostRunBegin(v, body) {
  if (S.localActive || !engReady() || !v || !v.hostRun) return false;
  if (!body) body = { action: 'startGame', game: v.hostRun.game };
  if (body.action !== 'replay' && !body.game) return false;
  S.view = v; noteServerTime(v.serverNow); noteOk();
  var room = localMirror();
  if (!room) { hrAbortSend(); return false; }
  // The server room already sits at 'playing' (the relay marker),
  // but the mirror's own start gate wants the pre-start phase:
  // a rematch starts from results, a fresh start from the chooser.
  room.phase = body.action === 'replay' ? 'results' : 'choosing';
  L.room = room;
  var err = null;
  try { err = localDispatch(body); } catch (e) { err = 'engine-error'; }
  if (err || !room.game) {
    L.room = null;
    hrAbortSend();
    if (err && err !== 'engine-error') toast(err);
    return false;
  }
  L.active = true; S.localActive = true; S.hostRun = true; L.synced = false; L.syncTries = 0; L.syncNextAt = 0;
  L.hrAck = 0; L.hrDirty = true; L.hrPhaseKey = ''; L.hrSpecSeen = -1; L.hrPullAt = 0; L.hrPushAt = 0; L.hrBeatAt = 0; L.hrAckPushed = {}; L.hrSpecCount = 0;
  L.rtcSeqMap = {}; // Round 88B: fresh pad-seq guard per match — it seeds from the first pad it sees, and the player's counter is monotonic for their whole tab session (persisted across reloads), so a reset guard can never shadow a live counter
  L.startScores = {};
  for (var i = 0; i < room.players.length; i++) L.startScores[room.players[i].seat] = room.players[i].score || 0;
  if (typeof requestAnimationFrame !== 'function') L.timer = setInterval(localTick, 31);
  // Round 86: unlike a purely local game, a host-run match has
  // OTHER people's screens depending on this page — if the host
  // tab loses the foreground, the browser starves its rAF loop
  // and the runner would stall (and be reaped) through no fault of
  // the players. A slow backup timer keeps the sim + relay alive
  // in that case; advance() is time-based, so while rAF is healthy
  // these extra calls simply find nothing due.
  if (L.hrTimer) clearInterval(L.hrTimer);
  L.hrTimer = setInterval(function () { if (S.hostRun) { try { localTick(); } catch (e) {} } }, 250);
  // Round 88B: open the direct WebRTC peers to the remote players
  // (rtcHostService keeps them up from here; seats whose NATs
  // refuse a direct path simply stay on the relay).
  try { rtcHostEnsurePeers(); } catch (e) {}
  toast('Ván này chạy ngay trên máy này, bạn bè nối vào qua máy chủ.');
  return true;
}
// A host view carrying the hostRun marker reaches an idle host page
// (the start response was lost, or this tab reloaded mid-match):
// adopt the runner role rather than leaving friends in a shell.
function hrMaybeAdopt(v) {
  if (!v || !v.hostRun || S.localActive) return;
  if (S.role !== 'host' || S.hostPlayer || !engReady()) return;
  if (L.hrQuitAt && Date.now() - L.hrQuitAt < 5000) return;
  hostRunBegin(v, null);
}
// Apply ONE remote input body for ONE seat to the mirror — the
// single funnel every host-run input crosses, whether it arrived
// through the Round-86 relay queue or a Round-88B data channel.
function hrApplyOne(seat, body) {
  var E = window.__NP_ENGINE; if (!E || !L.room || !body) return false;
  // Round 88B: pads carry the sender's per-seat seq on BOTH lanes
  // (the RTC 'input' channel and the relay queue). The engine's
  // guard (rtcSeqAccept) drops any snapshot that is not newer than
  // the last one applied for that seat: a relayed pad can never
  // rewind a fresher RTC state, and the same snapshot delivered
  // twice can never double-latch an edge.
  if (body.action === 'pad' && typeof body.seq === 'number') {
    var seqOk = E.rtcSeqAccept ? E.rtcSeqAccept(L.rtcSeqMap || (L.rtcSeqMap = {}), seat, body.seq, rtcPadSig(body.pad)) : true;
    if (!seqOk) return false;
  }
  var pl = null;
  for (var j = 0; j < L.room.players.length; j++) if (L.room.players[j].seat === seat) { pl = L.room.players[j]; break; }
  if (!pl) return false;
  // Round 91: discrete commands go through the ack wrapper — the
  // verdict is recorded on the mirror (room._ackLast) and rides the
  // next pushed view back to the issuing player, closing the
  // Round-86 silence. A dual-delivered command (relay + RTC) hits
  // the wrapper's aid cache and never applies twice.
  try {
    if (E.playerActionAck) E.playerActionAck(L.room, pl, body);
    else E.playerAction(L.room, pl, body);
  } catch (e) { return false; }
  L.hrDirty = true; // Round 100 (P1): every successful remote apply dirties the mirror for hrPump's change check
  return true;
}
function hrApplyItems(items) {
  if (!items || !items.length || !L.room) return;
  if (!window.__NP_ENGINE) return;
  var sorted = items.slice().sort(function (a, b) { return a.id - b.id; });
  var applied = false;
  for (var i = 0; i < sorted.length; i++) {
    var it = sorted[i];
    if (!it || typeof it.id !== 'number' || it.id <= (L.hrAck || 0)) continue;
    L.hrAck = it.id;
    if (it.body && hrApplyOne(it.seat, it.body)) applied = true;
  }
  if (applied) localApply();
}
// Round 102: one applier for the relay-drain payload, however it
// arrived — the hrPull response and (now) the hrPush response carry
// the same fields.
function hrPullApply(v) {
  if (!S.hostRun) return;
  if (v && v.code === 'SESSION_TAKEN') { park(); return; }
  if (v && v.ok && v.hostRun === false) { localStop(); poll(); return; } // the server ended the match (this runner was reaped)
  if (v && v.ok && v.sig) rtcSigScan(v.sig); // Round 88B: signaling drained with the pull
  if (v && v.ok && typeof v.spec === 'number') L.hrSpecCount = v.spec; // Round 92: mid-match spectators waiting for the public view
  if (v && v.ok && v.items) hrApplyItems(v.items);
}
function hrPump() {
  var t = Date.now();
  // Round 88B: keep the direct WebRTC peers alive (create, re-offer
  // unanswered ones, sample their stats) on the same frame clock.
  try { rtcHostService(); } catch (e) {}
  // Input pull (HTTP lane). The WebSocket lane delivers the same
  // queue as {type:'input'} frames; entry ids dedupe the two.
  // Round 100 (P1): while the socket is provably alive it carries
  // BOTH lanes (inputs above, RTC signaling frames — both deduped),
  // so the HTTP pull drops to a 1 s backstop that still drains
  // anything a half-open socket blackholed and still notices a
  // server-side reap / takeover within a second. The moment the
  // socket goes quiet (wsAlive false) the 120 ms pull resumes.
  // Round 102: on the HTTP lane the push response now drains the
  // same queues (see main.mjs), so while pushes are flowing the
  // standalone pull is only a 1 s backstop too — during active
  // play inputs arrive on the 75 ms push cadence, FASTER than the
  // old 120 ms pull, and the page makes ~8 fewer fetches a second
  // (fetch initiation was the dominant hrPump cost under throttle).
  // When pushes stall (a quiet turn-based position) the 120 ms
  // pull resumes unchanged.
  var pullEvery = wsAlive() ? 1000 : ((t - (L.hrPushAt || 0)) < 250 ? 1000 : 120);
  if (t - (L.hrPullAt || 0) >= pullEvery) {
    L.hrPullAt = t;
    api('/api/rooms/' + S.code + '/action', { role: 'host', token: S.token, action: 'hrPull', inst: NP_INST }, hrPullApply);
  }
  // View push + heartbeat: at most one push per 75 ms, and only
  // when the game state actually moved — a quiet turn-based
  // position costs one beat a second.
  // Round 100 (P1): the change check is a DIRTY FLAG, not the old
  // per-gate JSON.stringify of the whole game. Every mutation of
  // the mirror crosses a page funnel that sets L.hrDirty: a
  // stepped sim (localTick), a remote apply (hrApplyOne), a host
  // action (localDispatch), a mouse aim (sendAim). The old
  // signature stringified the full game state at every 75 ms gate
  // just to learn what those funnels already know — and during
  // real-time play it ALWAYS differed, so the stringify was pure
  // waste exactly when the frame budget was tightest (Round 99
  // measured the gated pump work at ~67 ms/s under throttle; the
  // CPU profile attributes most of the remainder to the pull/push
  // transports, which the pull gate above now also diets on the
  // live WS path). A cheap phase key (scalars only) covers the
  // one mutation class with no funnel: playlist auto-start's
  // phase/game transitions ride inside advance(), and the key
  // catches any phase edge the steppers' stepped>0 might straddle.
  var due = t - (L.hrPushAt || 0) >= 75;
  var beatDue = t - (L.hrBeatAt || 0) >= 1000;
  if (!due && !beatDue) return;
  var E = window.__NP_ENGINE; if (!E || !L.room) return;
  var pkey = L.room.phase + '|' + (L.room.game ? L.room.game.id + '|' + L.room.game.phase : '');
  var changed = !!L.hrDirty || pkey !== L.hrPhaseKey;
  // Round 91: a seat holding an unpushed command verdict is dirty
  // even when the game state stands still — a rejected move changes
  // nothing, but its ack must still ride the next push or the
  // player hears silence (the Round-86 gap). The verdict lives in
  // the view itself (buildView attaches room._ackLast), so the
  // serialized diff below picks the seat up on its own.
  var ackDirty = false;
  if (L.room._ackLast) {
    if (!L.hrAckPushed) L.hrAckPushed = {};
    for (var ai2 = 0; ai2 < L.room.players.length; ai2++) {
      var ap2 = L.room.players[ai2];
      if (ap2.type !== 'human' || ap2.local || ap2.hostSeat) continue;
      var av2 = L.room._ackLast[ap2.seat];
      if (av2 && L.hrAckPushed[ap2.seat] !== av2.ackOf) { ackDirty = true; break; }
    }
  }
  if (!changed && !beatDue && !ackDirty) return;
  L.hrDirty = false; L.hrPhaseKey = pkey; L.hrPushAt = t; L.hrBeatAt = t;
  var views = {};
  if (changed || ackDirty) {
    // Round 100 (P1): no per-seat stringify compare any more. The
    // compare existed to skip seats whose view stood still — but
    // it stringified every seat's full view at every gate to find
    // out, and during play the answer was always "changed". A seat
    // whose view genuinely stood still (a secret-phase action by
    // someone else) now receives an identical view one extra time;
    // the receiving page's render is signature-gated, so the cost
    // is one frame of network, never a repaint.
    for (var i = 0; i < L.room.players.length; i++) {
      var p = L.room.players[i];
      if (p.type !== 'human' || p.local || p.hostSeat) continue;
      var vw = null;
      try { vw = E.buildView(L.room, 'player', p.seat); } catch (e) { vw = null; }
      if (!vw) continue;
      vw.hrRemote = 1; // Round 107: the relayed view carries no hostRun marker (the mirror has none) — stamp it so the receiving page's perf beacon can classify host-run-remote vs DO-run
      views[p.seat] = vw;
      if (vw.ack && L.hrAckPushed) L.hrAckPushed[p.seat] = vw.ack.ackOf;
    }
  }
  // Round 92: while the server room has mid-match spectators, the
  // public projection rides the same push under key 0 — built from
  // the mirror by the same buildView the server uses, so a
  // spectator in a host-run room sees exactly what a spectator in
  // a server-run room sees.
  // Round 100 (P1): the spectator view is a pure projection of the
  // mirror, so it is rebuilt exactly when the mirror changed (or
  // the spectator count did) — the old per-gate stringify compare
  // of it is gone with the seat compares.
  if (L.hrSpecCount > 0 && (changed || ackDirty || L.hrSpecCount !== L.hrSpecSeen)) {
    var svw = null;
    try { svw = E.buildView(L.room, 'spectator', null); } catch (e) { svw = null; }
    if (svw) { svw.hrRemote = 1; views[0] = svw; } // Round 107 stamp, as above
  }
  if (L.hrSpecCount !== L.hrSpecSeen) L.hrSpecSeen = L.hrSpecCount;
  if (wsOpen() && wsConn) {
    try { wsConn.send(JSON.stringify({ type: 'hrViews', views: views, ack: L.hrAck || 0 })); return; } catch (e) {}
  }
  api('/api/rooms/' + S.code + '/action', { role: 'host', token: S.token, action: 'hrPush', views: views, ack: L.hrAck || 0, inst: NP_INST }, hrPullApply); // Round 102: the push response drains the relay queues too
}
// ---------------------------------------------------------------------
// Round 88B — WebRTC DIRECT transport (Bloop's topology, forensics
// §2.2–2.3): in a host-run room the HOST page opens one
// RTCPeerConnection per remote player. Two data channels per peer:
// 'input' {ordered:false, maxRetransmits:0} carries pad STATE
// messages stamped with the player's per-seat monotonic seq (the
// host drops any seq that is not newer — head-of-line blocking is
// designed out, exactly Bloop's rule); 'control' {ordered:true}
// carries the discrete game actions (moves, votes, chat, cannon
// aim/fire, quiz answers) that must never be lost. On the same home
// network the data path is the LAN itself; across the internet it
// is still peer-to-peer. ICE is public STUN only — completely free,
// NO TURN: a pair whose NATs refuse a direct path simply never
// connects, and that seat keeps the Round-86 relay (which never
// went away). An RTC failure is NEVER a disconnect (Round 80): it
// only changes which lane the next input takes.
// Signaling rides the existing room channel: SDP/ICE frames go over
// the room WebSocket when it is open, else as an HTTP rtcSignal
// action; the server forwards them socket-to-socket AND queues
// them (drained via hrPull on the host, _sig on a player's
// /state), and every frame carries a sender sid that receivers
// dedupe — a frame delivered by both lanes is applied once.
// ---------------------------------------------------------------------
var RTC_ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] };
var rtcSidN = 0;
var rtcSigSeen = {};
var rtcPeers = {};     // host side: seat -> peer record
var rtcPeerWait = {};  // host side: seat -> do-not-recreate-before timestamp (failed pairs back off)
var rtcMe = null;      // player side: my single peer record
var hrTele = {};       // Round 93, host side: seat -> { samples: [rtt...], relay } accumulated from this page's own RTC stats reads while it runs a match; the summary rides the results sync (see hrTeleSummary)
function rtcCandJson(c) { try { return c.toJSON ? c.toJSON() : c; } catch (e) { return c; } }
function rtcSignal(frame) {
  if (!S.code || !S.token) return;
  frame.type = 'rtc';
  frame.sid = ++rtcSidN;
  if (wsOpen()) { try { wsConn.send(JSON.stringify(frame)); return; } catch (e) {} }
  var f = { kind: frame.kind, sid: frame.sid };
  if (frame.sdp) f.sdp = frame.sdp;
  if (frame.candidate) f.candidate = frame.candidate;
  var body = { role: S.role, token: S.token, action: 'rtcSignal', frame: f };
  if (frame.to != null) body.to = frame.to;
  api('/api/rooms/' + S.code + '/action', body, function () {});
}
function rtcSigAccept(key, sid) {
  if (!sid) return true;
  var s = rtcSigSeen[key];
  if (!s) s = rtcSigSeen[key] = {};
  if (s[sid]) return false;
  s[sid] = 1;
  var ks = Object.keys(s);
  if (ks.length > 240) {
    ks.sort(function (a, b) { return a - b; });
    for (var i = 0; i < ks.length - 240; i++) delete s[ks[i]];
  }
  return true;
}
function rtcSigScan(frames) {
  if (!frames || !frames.length) return;
  for (var i = 0; i < frames.length; i++) {
    var fr = frames[i];
    if (!fr) continue;
    try { if (S.role === 'host') rtcHostSignal(fr); else rtcPlayerSignal(fr); } catch (e) {}
  }
}
function rtcPadSig(pad) {
  if (!pad) return '';
  return (pad.u ? '1' : '0') + (pad.d ? '1' : '0') + (pad.l ? '1' : '0') + (pad.r ? '1' : '0') + (pad.a ? '1' : '0') + (pad.b ? '1' : '0') + (pad.x ? '1' : '0') + (pad.y ? '1' : '0');
}
function rtcAddIce(P, cand) {
  if (!P || !cand) return;
  if (P.pc.remoteDescription && P.pc.remoteDescription.type) P.pc.addIceCandidate(cand).catch(function () {});
  else P.pendingIce.push(cand);
}
function rtcFlushIce(P) {
  var q = P.pendingIce || []; P.pendingIce = [];
  for (var i = 0; i < q.length; i++) { try { P.pc.addIceCandidate(q[i]).catch(function () {}); } catch (e) {} }
}
// --- host side -------------------------------------------------------
function rtcHostSignal(fr) {
  if (!S.hostRun || !fr || fr.seat == null) return;
  if (!rtcSigAccept('p' + fr.seat, fr.sid)) return;
  var P = rtcPeers[fr.seat];
  if (!P) { rtcHostEnsurePeers(); P = rtcPeers[fr.seat]; if (!P) return; }
  if (fr.kind === 'answer' && fr.sdp) {
    P.gotAnswer = true;
    P.pc.setRemoteDescription(fr.sdp).then(function () { rtcFlushIce(P); }).catch(function () {});
  } else if (fr.kind === 'ice' && fr.candidate) {
    rtcAddIce(P, fr.candidate);
  }
}
function rtcHostEnsurePeers() {
  if (!S.hostRun || !L.room) return;
  if (typeof RTCPeerConnection === 'undefined') return;
  for (var i = 0; i < L.room.players.length; i++) {
    var p = L.room.players[i];
    if (p.type === 'human' && !p.local && !p.hostSeat && !rtcPeers[p.seat] && Date.now() >= (rtcPeerWait[p.seat] || 0)) rtcHostCreatePeer(p.seat);
  }
}
function rtcHostCreatePeer(seat) {
  var pc = null;
  try { pc = new RTCPeerConnection(RTC_ICE); } catch (e) { return; }
  var P = { pc: pc, seat: seat, pendingIce: [], gotAnswer: false, retries: 0, lastOfferAt: 0, statsAt: 0, tele: null };
  rtcPeers[seat] = P;
  // Bloop's channel pair, verbatim configuration (forensics §2.3):
  // control reliable+ordered, input fire-and-forget.
  P.input = pc.createDataChannel('input', { ordered: false, maxRetransmits: 0 });
  P.control = pc.createDataChannel('control', { ordered: true });
  P.input.onmessage = function (ev) { rtcHostPad(seat, ev.data); };
  P.control.onmessage = function (ev) { rtcHostControl(seat, ev.data); };
  pc.onicecandidate = function (ev) { if (ev.candidate) rtcSignal({ kind: 'ice', candidate: rtcCandJson(ev.candidate), to: seat }); };
  pc.onconnectionstatechange = function () {
    if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
      // Not a disconnect and not an error the player can see: the
      // seat's inputs simply keep riding the relay. A failed pair
      // backs off before one recreation attempt, so two hostile
      // NATs cost a few signal frames a minute, never a stall.
      try { pc.close(); } catch (e) {}
      if (rtcPeers[seat] === P) delete rtcPeers[seat];
      rtcPeerWait[seat] = Date.now() + 15000;
    }
  };
  rtcHostOffer(P);
}
function rtcHostOffer(P) {
  P.lastOfferAt = Date.now();
  if (!P.pc || P.pc.signalingState === 'closed') return;
  P.pc.createOffer().then(function (off) { return P.pc.setLocalDescription(off); }).then(function () {
    if (P.pc.localDescription) rtcSignal({ kind: 'offer', sdp: rtcCandJson(P.pc.localDescription), to: P.seat });
  }).catch(function () {});
}
function rtcHostPad(seat, data) {
  if (!S.hostRun || !L.room) return;
  var m = null; try { m = JSON.parse(data); } catch (e) { return; }
  if (!m || !m.pad) return;
  if (hrApplyOne(seat, { action: 'pad', pad: m.pad, seq: m.seq })) localApply();
}
function rtcHostControl(seat, data) {
  if (!S.hostRun || !L.room) return;
  var m = null; try { m = JSON.parse(data); } catch (e) { return; }
  if (!m || !m.body || !m.body.action) return;
  if (hrApplyOne(seat, m.body)) localApply();
}
function rtcHostService() {
  if (!S.hostRun) return;
  rtcHostEnsurePeers();
  var t = Date.now();
  for (var seat in rtcPeers) {
    var P = rtcPeers[seat]; if (!P) continue;
    // An offer the polls may have eaten (a drained signal queue is
    // destructive): re-offer a few times, then let the relay be
    // the answer for this seat — silently, by design.
    if (!P.gotAnswer && P.lastOfferAt && t - P.lastOfferAt > 3000 && P.retries < 3) { P.retries++; rtcHostOffer(P); }
    if (P.pc.connectionState === 'connected' && t - (P.statsAt || 0) > 5000) {
      P.statsAt = t;
      rtcReadStats(P);
    }
  }
}
function rtcReadStats(P) {
  if (!P.pc.getStats) return;
  P.pc.getStats().then(function (stats) {
    var pair = null; var locals = {};
    stats.forEach(function (r) {
      if (r.type === 'local-candidate') locals[r.id] = r;
      if (r.type === 'candidate-pair' && typeof r.currentRoundTripTime === 'number' && (r.state === 'succeeded' || r.nominated)) { if (!pair || r.state === 'succeeded') pair = r; }
    });
    if (!pair) return;
    var lc = locals[pair.localCandidateId];
    var ctype = lc ? (lc.candidateType || '') : '';
    P.tele = { relay: ctype === 'relay', rtt: Math.round(pair.currentRoundTripTime * 1000) };
    // Round 93: while THIS page runs the match (host-run), every
    // stats read of a host peer is also a telemetry sample for the
    // results sync. rtcReadStats serves the player side too (rtcMe)
    // — the rtcPeers identity check keeps those reads out of the map.
    if (rtcPeers[P.seat] === P) {
      var ht = hrTele[P.seat] || (hrTele[P.seat] = { samples: [], relay: false });
      ht.samples.push(P.tele.rtt);
      if (ht.samples.length > 90) ht.samples.shift();
      ht.relay = P.tele.relay;
    }
  }).catch(function () {});
}
// Round 93: aggregate this page's per-seat RTC samples for the
// results sync — the math mirrors teleAgg in the shared engine
// exactly (median + nearest-rank p90), so a host-measured line and
// a server-aggregated line mean the same thing.
function hrTeleSummary() {
  var out = {};
  for (var seat in hrTele) {
    var e = hrTele[seat]; if (!e || !e.samples.length) continue;
    var b = e.samples.slice().sort(function (x, y) { return x - y; });
    var n = b.length;
    var med = n % 2 ? b[(n - 1) / 2] : Math.round((b[n / 2 - 1] + b[n / 2]) / 2);
    out[seat] = { path: e.relay ? 'rtc-relay' : 'rtc-direct', med: med, p90: b[Math.max(0, Math.ceil(0.9 * n) - 1)], n: n };
  }
  return out;
}
// Compact per-player path readout for the host's meter line:
// "BanXa: trực tiếp 12ms" when the peer is direct, "BanXa: qua máy
// chủ" while a seat's inputs still ride the relay. No new panels.
function rtcTeleText() {
  var parts = [];
  if (!S.view || !S.view.players) return '';
  for (var i = 0; i < S.view.players.length; i++) {
    var p = S.view.players[i];
    if (p.type !== 'human' || p.local || p.hostSeat) continue;
    var P = rtcPeers[p.seat];
    if (P && P.tele && !P.tele.relay) parts.push(p.name + ': trực tiếp ' + P.tele.rtt + 'ms');
    else if (P && P.tele && P.tele.relay) parts.push(p.name + ': qua máy chủ');
    else if (P && P.pc.connectionState === 'connected') parts.push(p.name + ': trực tiếp');
    else parts.push(p.name + ': qua máy chủ');
  }
  return parts.length ? ' · ' + parts.join(' · ') : '';
}
function rtcHostCloseAll() {
  for (var seat in rtcPeers) { var P = rtcPeers[seat]; if (P && P.pc) { try { P.pc.close(); } catch (e) {} } }
  rtcPeers = {};
  rtcPeerWait = {};
}
// --- player side -----------------------------------------------------
function rtcPlayerSignal(fr) {
  if (!fr) return;
  if (!rtcSigAccept('host', fr.sid)) return;
  if (fr.kind === 'ice') { if (rtcMe) rtcAddIce(rtcMe, fr.candidate); return; }
  if (fr.kind !== 'offer' || !fr.sdp) return;
  if (typeof RTCPeerConnection === 'undefined') return;
  // A fresh offer always wins: it means the host (re)started the
  // runner or is retrying a pair that never answered.
  if (rtcMe && rtcMe.pc) { try { rtcMe.pc.close(); } catch (e) {} rtcMe = null; }
  var pc = null;
  try { pc = new RTCPeerConnection(RTC_ICE); } catch (e) { return; }
  var P = { pc: pc, input: null, control: null, pendingIce: [] };
  rtcMe = P;
  pc.ondatachannel = function (ev) {
    if (ev.channel.label === 'input') P.input = ev.channel;
    else if (ev.channel.label === 'control') P.control = ev.channel;
  };
  pc.onicecandidate = function (ev) { if (ev.candidate) rtcSignal({ kind: 'ice', candidate: rtcCandJson(ev.candidate) }); };
  pc.setRemoteDescription(fr.sdp).then(function () {
    rtcFlushIce(P);
    return pc.createAnswer();
  }).then(function (ans) { return pc.setLocalDescription(ans); }).then(function () {
    if (pc.localDescription) rtcSignal({ kind: 'answer', sdp: rtcCandJson(pc.localDescription) });
  }).catch(function () {});
}
function rtcPlayerClose() {
  if (rtcMe && rtcMe.pc) { try { rtcMe.pc.close(); } catch (e) {} }
  rtcMe = null;
}
// Send one discrete game action over the direct control channel.
// Returns false — and the caller falls back to the relay — whenever
// the channel is not provably open. Membership actions NEVER take
// this lane: leaving the room and the display preference live on
// the server room, not in the host's mirror.
function rtcControlSend(body) {
  if (!rtcMe || !rtcMe.control || rtcMe.control.readyState !== 'open') return false;
  if (!rtcMe.pc || rtcMe.pc.connectionState !== 'connected') return false;
  if (!body || !body.action) return false;
  if (body.action === 'leave' || body.action === 'closeRoom' || body.action === 'setPref') return false;
  try { rtcMe.control.send(JSON.stringify({ body: body })); return true; } catch (e) { return false; }
}
function localMirror() {
  var E = window.__NP_ENGINE; var v = S.view; if (!E || !v) return null;
  var room = E.newRoom(v.code, 'local');
  // Round 34: board rotation (the engine's layoutPick) counts matches
  // per room object — a fresh mirror per match would deal the classic
  // board forever, so the counters live on the page and are shared
  // into each mirror by reference (picks mutate them in place).
  if (!S._laySeed) S._laySeed = {};
  room._lay = S._laySeed;
  // Round 67/68: the mirror must keep the room's setup — an
  // online (phoneMode) room has no TV even when the match runs
  // locally, and every screen keys off view.mode / view.screen.
  room.screen = S.phoneMode ? 'none' : 'tv';
  room.mode = S.phoneMode ? 'online' : (S.kbRoom ? 'kb' : (S.mixRoom ? 'mix' : 'tv'));
  room.phase = v.phase;
  room.lastGame = v.lastGame || null;
  room.players = [];
  L.mirrorSeats = {};
  for (var i = 0; i < v.players.length; i++) {
    var p = v.players[i];
    L.mirrorSeats[p.seat] = true;
    room.players.push({ seat: p.seat, name: p.name, type: p.type, difficulty: p.difficulty || 'vua', score: p.score || 0, local: p.local ? true : undefined, scheme: p.scheme || 0, hostSeat: p.hostSeat ? true : undefined, pref: p.pref || undefined, token: 'local-' + p.seat });
  }
  return room;
}
function localApply() {
  var E = window.__NP_ENGINE; if (!E || !L.room) return;
  perfApply(); // Round 107 beacon: view-apply rate (local + host-run-host path)
  L._applyAt = Date.now(); // Round 99: shared apply clock — every publish path stamps it, the play-phase publishers respect it
  var v = E.buildView(L.room, 'host', null);
  // NOTE: S.sig must NOT be cleared here. Clearing it defeats
  // render()'s signature gate and rebuilds the entire app DOM on
  // every tick — under software rendering that saturates the
  // raster threads and collapses the frame rate to single digits
  // (found by weak-profile bisection, 2026-11-24). The server push
  // path never clears it either; structural changes flow through
  // the signature exactly as they do there.
  S.view = v; render(); patchPositions(v);
}
// Round 100 (B4): frame-rate anchor feed — the render-side half of
// Bloop's in-sim smoothing, adopted after measurement (see
// ROUND100_NOTES). localApply publishes a full view at most every
// 50 ms (Round 99 P0), so between applies the interpolation anchors
// are up to three sim steps stale and the render extrapolates past
// the newest one — the residual sync deviation Rounds 97-99 could
// not remove. The sim itself steps at 60 Hz on this page (Round
// 98); feeding moveEl straight from the engine state after every
// stepped frame makes the anchor stream as dense as the sim, so
// the one-tick render delay interpolates inside the newest window
// instead of extrapolating beyond it. A deep-compare (probe100-
// b4compare) proved buildView's mover fields are the engine's own
// fields rounded to 2dp for every family — blobs, chars, frogs,
// ball, shared, crate, crown — so the feed changes anchor DENSITY
// only, never the values' meaning. Fly is the one exception: the
// view's planes are derived in buildView, so the feed sources the
// engine's blobs (same seats, same x/y/vx/vy). Everything else
// patchPositions does (classes, texts, dyn registries) stays on
// the apply path untouched; this feed only calls moveEl.
function feedEl(node, x, y, sc, vx, vy) {
  // Own movers are EXCLUDED: they ride tuned paths of their own
  // (full pad prediction in PRED_GAMES, the 12 ms OWN_DELAY
  // extrapolation elsewhere — Rounds 49/50/60/97) whose anchor
  // cadence is part of the tuning; the A/B's first run confirmed
  // it (fly's own plane got slightly worse with dense anchors
  // while every interpolated mover improved). ownMover() also
  // covers 'sharedblob', the co-op body every local seat steers.
  if (node && !ownMover(node.id)) moveEl(node, x, y, sc, vx, vy);
}
function liveFeed() {
  var eg = L.room && L.room.game;
  var vg = S.view && S.view.game;
  if (!eg || !vg || eg.id !== vg.id || eg.phase !== vg.phase) return;
  var prevT = S._anchorT;
  S._anchorT = Date.now(); // the engine's own clock domain: buildView stamps views with engine now(), which IS Date.now()
  try {
    var id = eg.id, bs, bn;
    if (eg.blobs && id !== 'dua-may-bay') {
      var sc = id === 'da-bong' ? 'soc' : 'std';
      for (bs in eg.blobs) { bn = el('ablob-' + bs); if (bn) feedEl(bn, eg.blobs[bs].x, eg.blobs[bs].y, sc, eg.blobs[bs].vx, eg.blobs[bs].vy); }
    }
    if (id === 'dua-may-bay' && eg.blobs) {
      for (bs in eg.blobs) { bn = el('aplane-' + bs) || el('ablob-' + bs); if (bn) feedEl(bn, eg.blobs[bs].x, eg.blobs[bs].y, 'std', eg.blobs[bs].vx, eg.blobs[bs].vy); }
    }
    if (id === 'da-bong' && eg.ball) { var bl = el('sball'); if (bl) feedEl(bl, eg.ball.x, eg.ball.y, 'soc', eg.ball.vx, eg.ball.vy); }
    if (eg.chars) { for (bs in eg.chars) { bn = el('achar-' + bs); if (bn) feedEl(bn, eg.chars[bs].x, eg.chars[bs].y, 'std', eg.chars[bs].vx, eg.chars[bs].vy); } }
    if (eg.crateT) { bn = el('acrateT'); if (bn) feedEl(bn, eg.crateT.x, eg.crateT.y, 'std'); }
    if (eg.frogs) { for (bs in eg.frogs) { var fg = eg.frogs[bs]; if (fg.state === 'in') continue; bn = el('afrog-' + bs); if (bn) feedEl(bn, fg.x, fg.y, 'std', fg.vx, fg.vy); } }
    if (eg.shell) { bn = el('shellpt'); if (bn) feedEl(bn, eg.shell.x, eg.shell.y, 'std', eg.shell.vx, eg.shell.vy); }
    if (eg.crown) { bn = el('acrown'); if (bn) { var cx = eg.crown.x, cy = eg.crown.y, cvx = eg.crown.vx || 0, cvy = eg.crown.vy || 0; if (eg.crown.holder && eg.blobs && eg.blobs[eg.crown.holder]) { var hb = eg.blobs[eg.crown.holder]; cx = hb.x; cy = hb.y; cvx = hb.vx || 0; cvy = hb.vy || 0; } feedEl(bn, cx, cy, 'std', cvx, cvy); } }
    if (id === 'chung-mot-than' && eg.star) { bn = el('cstar'); if (bn) feedEl(bn, eg.star.x, eg.star.y, 'std', 0, 0); }
    if (id === 'day-hop' && eg.crate) { bn = el('acrate'); if (bn) feedEl(bn, eg.crate.x, eg.crate.y, 'std', eg.crate.vx, eg.crate.vy); }
    if (id === 'cheo-thuyen' && eg.distance != null) { bn = el('aboat'); if (bn) { var bpct = Math.max(0, Math.min(100, eg.distance / (eg.course || 400) * 100)); feedEl(bn, 4 + bpct * 0.9, 0, 'pct'); } }
  } catch (e) {}
  S._anchorT = prevT;
}
function localDispatch(body) {
  var E = window.__NP_ENGINE; if (!E || !L.room) return 'Phòng tại chỗ chưa sẵn sàng.';
  E.advance(L.room);
  var err = E.hostDispatch(L.room, body);
  E.advance(L.room);
  L.hrDirty = true; // Round 100 (P1): host actions dirty the mirror (see hrPump)
  localApply();
  return err;
}
function localStart(body) {
  var room = localMirror();
  if (!room) return false;
  L.room = room;
  var err = null;
  try { err = localDispatch(body); } catch (e) { err = 'engine-error'; }
  if (err || !room.game) { L.room = null; if (err && err !== 'engine-error') toast(err); return false; }
  L.active = true; S.localActive = true; L.synced = false; L.syncTries = 0;
  L.startScores = {};
  for (var i = 0; i < room.players.length; i++) L.startScores[room.players[i].seat] = room.players[i].score || 0;
  api('/api/rooms/' + S.code + '/action', { role: 'host', token: S.token, action: 'localPlay', on: true, inst: NP_INST }, function () {});
  // Round 22: NO second clock. The local engine used to advance on its
  // own 31ms timer while rafLoop rendered on the frame clock — under a
  // bursty load the two clocks drifted and bunched, which reads as
  // judder even when the average fps looks like 60. Advance now runs
  // inside rafLoop (see localTick's call site there): one clock, a
  // frame is drawn exactly when the sim steps for it. advance() is
  // time-based (ticks fire on nextTickAt, with catch-up), so stepping
  // it per frame cannot change game speed. Only a browser without
  // requestAnimationFrame keeps the old timer as a fallback.
  if (typeof requestAnimationFrame !== 'function') L.timer = setInterval(localTick, 31);
  toast('Đang chơi TẠI CHỖ trên máy này — mạng lag cũng không ảnh hưởng ván này.');
  return true;
}
function localTick() {
  // Round 22: called once per animation frame from rafLoop — NOT from
  // a timer any more. One clock drives sim + render in local mode.
  if (!L.active || !L.room) return;
  var E = window.__NP_ENGINE;
  try {
    // Round 100 (P2): per-call catch-up budget for the engine (see
    // advance() in the engine): while THIS page's frame driver is
    // healthy (last advance ≤ 200 ms ago — rAF alive at any sane
    // refresh rate) a call runs at most 3 substeps (50 ms of sim)
    // and the steppers resync-drop the rest — Bloop's MAXDT
    // 0.05 s, forced to their exact value per user order Round 100
    // (was 6 in the first P2 pass): a hitch becomes a brief
    // slow-motion beat instead of an 18–22 ms catch-up spike.
    // When the driver itself was starved (background tab on the
    // 250 ms backup timer, a long sleep) there is no frame budget
    // to protect and the full catch-up (30) runs exactly as
    // before — the arithmetic exception stands (a flat cap would
    // run those drivers at a fraction of game speed).
    var advNow = Date.now();
    var advGap = L._advAt ? advNow - L._advAt : 16;
    L._advAt = advNow;
    var stepped = E.advance(L.room, advGap > 200 ? 30 : 3);
    if (stepped > 0) L.hrDirty = true; // Round 100 (P1): a stepped sim is a changed mirror — hrPump's dirty flag replaces its per-gate full-game JSON signature
    // Apply when the sim actually changed something, not once per
    // frame: steppers return true only when they acted, and rAF runs
    // 4x faster than the 16 Hz sim — rebuilding the entire view
    // (players, standings, the game view, one private view per
    // keyboard seat) on every frame was pure allocation churn whose
    // GC pauses land as periodic judder even though the average
    // frame rate reads a clean 60. Phase changes (playlist
    // auto-start, results, lobby) apply too, and non-playing phases
    // re-apply once a second for their countdown labels. Actions
    // still apply instantly through localDispatch; rafLoop keeps
    // interpolating mover positions between the stepped applies.
    var lg = L.room.game;
    var akey = L.room.phase + '|' + (lg ? lg.id + '|' + lg.phase : '')
      + (L.room.phase === 'playing' ? '' : '|' + Math.floor(Date.now() / 1000));
    // Round 99: decouple the VIEW-apply rate from the SIM rate. Round
    // 98's 60 Hz sim made stepped>0 true on every frame, so the full
    // buildView+render+patchPositions pipeline ran 60x/s instead of
    // the 16x/s the render interpolation was designed around — on a
    // modest CPU (or a 144 Hz frame budget) that multiplier, not the
    // steppers, is what collapsed the frame rate (probe99 A/B +
    // in-page intervention, ROUND99_NOTES.md). During play, applies
    // are capped at one per 50 ms — the interpolation anchors bridge
    // exactly as they did at 16 Hz — while phase changes (akey) and
    // the countdown stay instant, and discrete actions keep their own
    // immediate localApply through localDispatch.
    var keyChanged = akey !== L._applyKey;
    var inCountdown = !!(lg && lg.phase === 'countdown');
    if (keyChanged || (stepped > 0 && (inCountdown || Date.now() - (L._applyAt || 0) >= 50))) { L._applyKey = akey; localApply(); }
    if (stepped > 0) liveFeed(); // Round 100 (B4): dense anchors from live engine state (see liveFeed)
    L._tickStrikes = 0;
  } catch (e) {
    // Round 100 (B1): per-callback error containment, Bloop's rule
    // (forensics §3.1: the loop catches each callback's error and
    // carries on). A single transient throw in one frame's step
    // used to abort the WHOLE local match to the server path
    // (localAbort) — a sneeze killed the game. Now a strike is
    // counted and the frame is skipped; only THREE CONSECUTIVE
    // failures abort, so a genuinely corrupt state still falls
    // back exactly as before, just one or two frames later.
    L._tickStrikes = (L._tickStrikes || 0) + 1;
    if (L._tickStrikes >= 3) { L._tickStrikes = 0; localAbort(); }
    return;
  }
  // The local engine ticking proves this page is alive. Server contact
  // is gated off while local (poll/tick/pump, Round 22), so without
  // this stamp the stale-view watchdog would reload the page mid-game
  // the moment the network went quiet.
  S.lastOkAt = Date.now();
  // Round 86: while this page runs a match for remote friends, the
  // relay pump rides the same frame clock: pull their inputs, push
  // their views, beat the heartbeat.
  if (S.hostRun && L.room.phase === 'playing') { try { hrPump(); } catch (e) {} }
  if (L.room.phase === 'playing') L.wasPlaying = true;
  if (L.room.phase === 'results' && !L.synced && Date.now() >= (L.syncNextAt || 0)) { L.synced = true; localSyncResults(); }
  else if (L.room.phase === 'lobby') localStop();
  else if (L.room.phase === 'choosing' && L.wasPlaying) { localStop(); poll(); }
}
function localSyncResults() {
  var room = L.room; if (!room) return;
  var deltas = {};
  for (var i = 0; i < room.players.length; i++) { var p = room.players[i]; var d = (p.score || 0) - (L.startScores[p.seat] || 0); if (d) deltas[p.seat] = d; }
  var bots = [];
  for (var j = 0; j < room.players.length; j++) { var bp = room.players[j]; if (bp.type === 'bot' && !(L.mirrorSeats && L.mirrorSeats[bp.seat])) bots.push({ seat: bp.seat, difficulty: bp.difficulty || 'vua' }); }
  api('/api/rooms/' + S.code + '/action', { role: 'host', token: S.token, action: 'syncLocalResults', deltas: deltas, bots: bots, lastGame: room.lastGame || null, net: hrTeleSummary(), inst: NP_INST }, function (v) {
    if (v && v.ok) { localStop(); S.view = v; S.sig = ''; render(); if (L.pendingStart) { var pb = L.pendingStart; L.pendingStart = null; act(pb); } }
    else if (L.active) { L.syncTries++; if (L.syncTries <= 5) { L.synced = false; L.syncNextAt = Date.now() + 3000; } else if (L.pendingStart) { var pb2 = L.pendingStart; L.pendingStart = null; L.startScores = {}; for (var k = 0; k < room.players.length; k++) L.startScores[room.players[k].seat] = room.players[k].score || 0; L.synced = false; L.syncTries = 0; L.syncNextAt = 0; try { localDispatch(pb2); } catch (e) {} } }
  });
}
function localStop() {
  if (L.timer) { clearInterval(L.timer); L.timer = null; }
  if (L.hrTimer) { clearInterval(L.hrTimer); L.hrTimer = null; }
  L.active = false; S.localActive = false; L.room = null;
  S.hostRun = false; L.hrAck = 0; L.hrDirty = false; L.hrPhaseKey = ''; L.hrSpecSeen = -1; L.hrSpecCount = 0;
  rtcHostCloseAll(); L.rtcSeqMap = null; // Round 88B: peers belong to the match that just ended
  hrTele = {}; // Round 93: telemetry samples belong to the match that just ended too
  // A local game just ended: this is the exact moment a stale tab
  // must catch a newer build, before the next game starts.
  versionCheck();
}
function localAbort() {
  // Any engine fault drops back to the server path for the next
  // game; the current local game is abandoned rather than risked.
  localStop();
  toast('Chế độ chơi tại chỗ gặp lỗi — ván sau sẽ chạy qua máy chủ như cũ.');
}
var PLAYER_VERBS = { answer: 1, choose: 1, vote: 1, symbol: 1, roll: 1, move: 1, wolfPick: 1, witchSave: 1, witchDone: 1, witchPoisonClear: 1, tlCard: 1, tlPlay: 1, tlPass: 1, tlClear: 1, setAim: 1, setWeapon: 1, tap: 1, chat: 1 };
function act(body, cb) {
  if (S.parked) { if (cb) cb({ ok: false, error: 'parked' }); return; }
  // Round 92: every server action carries this page's instance id
  // (and the one-shot claim while a claim is pending) so the
  // takeover stamp can arbitrate between tabs.
  body.inst = NP_INST;
  if (S.claimNext) body.claim = 1;
  // Round 68: the online creator plays through the player page —
  // their game verbs belong to their seat, not to the host.
  if (S.hostPlayer && S.hSeat != null && PLAYER_VERBS[body.action]) { localAct(S.hSeat, body); if (cb) cb({ ok: true }); return; }
  if (S.localActive && body.action !== 'leave' && body.action !== 'closeRoom') {
    // Round 38: a start-type tap while the mirror sits at 'results'
    // with its score sync still outstanding must NOT create the
    // rematch on the mirror: when the sync lands, its callback calls
    // localStop() and would tear the new match down with the old
    // mirror (the tap is silently eaten), and the new match would
    // inherit match 1's startScores snapshot besides. Defer the tap
    // instead: it fires the moment the sync lands (fresh mirror,
    // fresh snapshot), or on the mirror if the sync dies for good.
    if ((body.action === 'replay' || body.action === 'startGame' || body.action === 'quickStart') && L.room && L.room.phase === 'results') {
      L.pendingStart = body;
      if (cb) cb({ ok: true });
      return;
    }
    if (body.action === 'toChoosing' || body.action === 'quitToChoosing') L.pendingStart = null;
    // Round 86: quitting a host-run match must also end it on the
    // server (its room holds only the relay marker, no game) —
    // fire the server action alongside the mirror dispatch below,
    // and stamp the quit so the adoption net does not immediately
    // re-engage on the not-yet-updated server view.
    if (body.action === 'quitToChoosing' && S.hostRun) {
      L.hrQuitAt = Date.now();
      api('/api/rooms/' + S.code + '/action', { role: 'host', token: S.token, action: 'quitToChoosing', inst: NP_INST }, function () {});
    }
    var lerr = null;
    try { lerr = localDispatch(body); } catch (e) { lerr = null; }
    if (lerr) toast(lerr);
    if (cb) cb(lerr ? { error: lerr } : { ok: true });
    return;
  }
  if ((body.action === 'startGame' || body.action === 'quickStart' || body.action === 'replay') && !S.localActive && engReady() && localEligible()) {
    if (localStart(body)) { if (cb) cb({ ok: true }); return; }
  }
  // Round 86: a room WITH remote humans — ask the server to mark
  // the match host-run (hr: 1) and, when the marker comes back,
  // run it in this page's engine. If the server declines (playlist
  // room, a race), its answer is an ordinary started view and is
  // applied exactly like a normal server start.
  if ((body.action === 'startGame' || body.action === 'quickStart' || body.action === 'replay') && !S.localActive && engReady() && hostRunEligible()) {
    var hbody = {};
    for (var hk in body) hbody[hk] = body[hk];
    hbody.hr = 1; hbody.role = S.role; hbody.token = S.token;
    api('/api/rooms/' + S.code + '/action', hbody, function (v) {
      if (v && v.ok && v.hostRun) { hostRunBegin(v, body); if (cb) cb({ ok: true }); return; }
      if (v && v.ok && !viewStale(v)) { S.view = v; noteServerTime(v.serverNow); S.sig = ''; noteOk(); render(); }
      else if (v && v.error && v.error.indexOf('Phiên ') === 0) clearSession();
      else if (v && v.error) toast(v.error);
      if (cb) cb(v);
    });
    return;
  }
  // Round 91: stamp a command id on discrete player verbs BEFORE
  // either lane carries them — the verdict finds its way back by
  // aid whichever lane delivers it (see noteAck).
  if (S.role === 'player') stampAid(body);
  // Round 88B: a remote player's discrete game verbs ride the
  // direct WebRTC 'control' channel while it is open (ordered +
  // reliable — a move, vote or answer must never be lost). The
  // view still arrives by push exactly as it does for a relayed
  // action, and any send failure falls through to the relay below.
  if (S.role === 'player' && rtcControlSend(body)) { if (cb) cb({ ok: true }); return; }
  body.role = S.role; body.token = S.token;
  api('/api/rooms/' + S.code + '/action', body, function (v) {
    if (v && !v.net) S.claimNext = false;
    if (v && v.code === 'SESSION_TAKEN') { park(); if (cb) cb(v); return; }
    if (v && v.ok && !viewStale(v)) { S.view = v; noteServerTime(v.serverNow); S.sig = ''; noteOk(); render(); }
    else if (v && v.error && v.error.indexOf('Không thấy phòng này') >= 0) { clearSession(); toast('Phòng đã đóng hoặc hết hạn, tạo phòng mới nhé.'); }
    else if (v && v.error && v.error.indexOf('Phiên ') === 0) clearSession(); // Round 38: only a dead SESSION ('Phiên ... không hợp lệ') may clear the session — generic rejections like 'Hành động không hợp lệ.' / 'Đáp án không hợp lệ.' must not nuke a live room
    else if (v && v.error) { if (!noteAck(v)) toast(v.error); }
    if (cb) cb(v);
  });
}
// Tiến Lên sends: like act(), but a rejected play must NEVER clear
// the session — act() drops the session on errors containing
// 'không hợp lệ', which is exactly the wording of this game's rules
// errors ('Bài không hợp lệ.'). Errors only toast, and the player's
// card selection (S.tlSel) survives the rejection untouched.
function tlSend(body) {
  // Round 91: Tiến Lên plays/passes are discrete commands — stamp
  // the aid before either lane (see stampAid).
  stampAid(body);
  // Round 88B: Tiến Lên plays ride the direct control channel too
  // (see act) — a rejected play still just leaves the state
  // unchanged, exactly as a relayed one does in a host-run room.
  if (rtcControlSend(body)) return;
  body.role = S.role; body.token = S.token; body.inst = NP_INST;
  api('/api/rooms/' + S.code + '/action', body, function (v) {
    if (v && v.code === 'SESSION_TAKEN') { park(); return; }
    if (v && v.ok && !viewStale(v)) { S.view = v; noteServerTime(v.serverNow); S.sig = ''; noteOk(); render(); }
    else if (v && v.error) { if (!noteAck(v)) toast(v.error); }
  });
}
// ---------------------------------------------------------------------
// WebSocket live channel. Once a session exists the page also opens a
// socket to the room: the server pushes the personalized view the
// moment it changes (no poll delay) and pad snapshots ride the socket
// instead of a fresh HTTP round trip per press. HTTP stays the full
// fallback: while the socket is open, poll() demotes itself to a ~2s
// safety net (see poll), and if the socket dies the normal poll rates
// resume automatically while a reconnect is retried with backoff
// (1s, 2s, 5s, then every 10s) — the session itself is never touched,
// and every pushed state stamps noteOk() exactly like a poll, so the
// stale-view watchdog keeps working off the same freshness signal.
// ---------------------------------------------------------------------
var wsConn = null;
var wsBackoff = 0;
var wsTimer = null;
var WS_BACKOFFS = [1000, 2000, 5000, 10000];
function wsUrl() {
  var proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
  return proto + location.host + '/api/rooms/' + S.code + '/ws?role=' + S.role + '&token=' + encodeURIComponent(S.token) + '&inst=' + NP_INST + (S.claimNext ? '&claim=1' : '');
}
function wsOpen() { return !!wsConn && wsConn.readyState === 1; }
// Push-channel watchdog (SMOOTH5). The stale-view watchdog above cannot
// see a silently dead socket: while playing, the 900ms safety poll keeps
// stamping noteOk() with fresh views, so the screen never looks stale —
// yet sendPad/sendLocalPad keep preferring the corpse socket (readyState
// still 1) and the player's inputs vanish. Track push freshness on its
// own signal: S.lastWsAt is stamped ONLY when a pushed state is applied
// below (never on open, never by polls) and cleared whenever a fresh
// socket is created, so a new socket is never judged before its first
// push. During real arena play views change every tick, so 2s of push
// silence mid-play means the channel is dead.
// Round 79: gap samples older than 12 s are history, not cadence —
// without expiry the meter (and the render delay) kept quoting the
// sparse lobby/countdown gaps for minutes into a quiet game.
function freshGaps(vals, times) {
  if (!vals || !vals.length) return vals;
  if (!times || times.length !== vals.length) return vals;
  var cut = Date.now() - 12000, out = [];
  for (var i = 0; i < vals.length; i++) if (times[i] > cut) out.push(vals[i]);
  return out;
}
function wsAlive() {
  // Provably alive: open AND something arrived on the socket within
  // the last 1.5s. lastWsMsgAt is stamped on EVERY message (state,
  // pong, error, bye) and at open; the app-level ping runs every 1s
  // while playing, so a live socket is re-proven about once a second.
  return wsOpen() && !!S.lastWsMsgAt && Date.now() - S.lastWsMsgAt < 1500;
}
function wsStale() {
  if (!wsOpen()) return false;
  if (!S.view || S.view.phase !== 'playing') return false;
  if (!S.view.game || S.view.game.phase === 'countdown') return false;
  // Round 80: "stale" = not provably alive (see wsAlive) — a routing
  // signal only, never a reason to close anything.
  // Round 79: staleness means TOTAL socket silence. The old rule used
  // the last STATE PUSH — but in turn-based games (chess, Tiến Lên,
  // Cá Ngựa, Ma Sói) a perfectly healthy socket pushes nothing for
  // minutes, so the watchdog dropped it every ~2 s, the page fell
  // back to the 800 ms HTTP poll, moves confirmed at poll cadence
  // and the meter showed "nhịp ~2000ms" (measured live in chess).
  // The 1 s app-level ping now keeps a live socket provably alive:
  // its pong is traffic. A blackholed connection (NAT/proxy eating
  // the return path) never pongs, so the corpse case is still
  // caught — after 3.5 s of complete silence.
  return !wsAlive();
}
function wsWatchdog() {
  // Round 80 (user order 2026-12-04 23:19): the page NEVER tears a
  // connection down — not mid-game, not ever. A silent socket stays
  // open; it merely stops being the preferred lane. wsStale() routes
  // pads/aim over the serialized HTTP lane and ungates the fast
  // shadow poll, and the moment any traffic arrives on the socket
  // again it is preferred once more — no reconnect, no gap, nothing
  // for the player to notice. A socket the BROWSER itself closes
  // still reconnects through onclose/wsSchedule.
}
function wsEnsure() {
  if (!S.code || !S.role || !S.token || S.parked) return;
  if (wsConn || wsTimer) return; // already open/connecting, or a retry is scheduled
  if (typeof WebSocket === 'undefined') return;
  var sock = null;
  try { sock = new WebSocket(wsUrl()); } catch (e) { wsSchedule(); return; }
  wsConn = sock;
  S.lastWsAt = 0;
  S.wsOpenAt = Date.now();
  sock.onopen = function () { wsBackoff = 0; S.lastWsMsgAt = Date.now(); if (S.claimNext) S.claimNext = false; };
  sock.onmessage = function (ev) {
    var msg = null;
    try { msg = JSON.parse(ev.data); } catch (e) { return; }
    if (!msg) return;
    // Round 79: ANY traffic on the socket (a pong counts) proves the
    // return path is alive. Liveness and state-push freshness are
    // different signals and are tracked separately from here on.
    S.lastWsMsgAt = Date.now();
    if (msg.type === 'takenover') {
      // Round 92: the server says a newer instance owns this seat.
      park();
      return;
    }
    if (msg.type === 'state' && msg.view && msg.view.ok) {
      if (msg.view.takenOver) { park(); return; }
      specUpgrade(msg.view);
      // Applied EXACTLY like a successful poll: fresh view, fresh
      // server-offset, watchdog stamp, render. The push-freshness stamp
      // is separate: only a real pushed state proves the socket lives.
      var gapNow = Date.now();
      // Round 57: during local play the pushed states belong to the
      // idle server room, not to the game on screen — recording their
      // (multi-second) gaps poisons the render-delay history the
      // local mirror is then judged by. The poll handler already
      // gates on !S.localActive; the socket handler now does too.
      if (!S.localActive && S.lastStateAt) { S._gapH = S._gapH || []; S._gapHT = S._gapHT || []; S._gapH.push(gapNow - S.lastStateAt); S._gapHT.push(gapNow); if (S._gapH.length > 20) { S._gapH.shift(); S._gapHT.shift(); } }
      // WS-only gap history: the poll fallback (120 ms in play) also
      // feeds _gapH, so the mixed history cannot tell whether the
      // socket itself delivers at tick rate. The render buffer and
      // the meter read the socket's own cadence when it has samples.
      if (!S.localActive && S.lastWsAt) { S._gapWs = S._gapWs || []; S._gapWsT = S._gapWsT || []; S._gapWs.push(gapNow - S.lastWsAt); S._gapWsT.push(gapNow); if (S._gapWs.length > 20) { S._gapWs.shift(); S._gapWsT.shift(); } }
      S._lastSrc = 'ws';
      S.lastStateAt = gapNow;
      S.lastWsAt = gapNow;
      S.failN = 0; S.failSince = 0; if (!S.localActive) { perfApply(); S.view = msg.view; noteServerTime(msg.view.serverNow); render(); patchPositions(msg.view); } noteOk();
      hrMaybeAdopt(msg.view);
    } else if (msg.type === 'input' && msg.items) {
      // Round 86: relayed remote inputs for the match THIS page
      // runs (host-run). Ids dedupe them against the HTTP pull lane.
      if (S.hostRun) hrApplyItems(msg.items);
    } else if (msg.type === 'rtc') {
      // Round 88B: a WebRTC signaling frame on the instant lane
      // (the same frame is also queued server-side — the sid
      // dedupe in rtcHostSignal/rtcPlayerSignal applies it once).
      if (S.role === 'host') rtcHostSignal(msg); else rtcPlayerSignal(msg);
    } else if (msg.type === 'pong') {
      if (msg.t) { S._rttH = S._rttH || []; S._rttH.push(Date.now() - msg.t); if (S._rttH.length > 10) S._rttH.shift(); }
    } else if (msg.type === 'error' && msg.error) {
      // Round 91: a socket-carried rejection may bring its ack —
      // noteAck toasts it once and resolves the wait; older frames
      // without an ack toast exactly as before.
      if (!noteAck(msg)) toast(msg.error);
    } else if (msg.type === 'bye') {
      // The server is closing this socket for a fatal reason; the
      // safety-net poll arbitrates what happens to the session.
      try { sock.close(); } catch (e) {}
    }
  };
  sock.onclose = function () { if (wsConn === sock) wsConn = null; wsSchedule(); };
  sock.onerror = function () { try { sock.close(); } catch (e) {} };
}
function wsSchedule() {
  if (wsTimer) return;
  if (!S.code || !S.role) return;
  var d = WS_BACKOFFS[Math.min(wsBackoff, WS_BACKOFFS.length - 1)];
  wsBackoff += 1;
  wsTimer = setTimeout(function () { wsTimer = null; wsEnsure(); }, d);
}
function wsDrop() {
  if (wsTimer) { clearTimeout(wsTimer); wsTimer = null; }
  wsBackoff = 0;
  if (wsConn) { var s = wsConn; wsConn = null; s.onclose = null; try { s.close(); } catch (e) {} }
}
function serverNow() { return Date.now() + S.serverOffset; }
// Clock discipline: a view's serverNow is stamped when the server
// GENERATED it, so (serverNow - receipt time) = true offset MINUS
// that view's transit delay. Adopting every sample raw (the old
// code) baked each delivery's jitter straight into the clock —
// anchor ages wobbled by the full jitter swing and rendered goals
// teleported back and forth (measured: 78 one-frame jumps > 0.3
// units and ~3 s of frozen frames in 10 s on a swinging connection).
// Track the MAXIMUM sample instead: transit can only subtract from
// it, so the maximum is the least-contaminated estimate (the
// fastest delivery), and jitter stops moving the clock. A sample
// hours below the current estimate means the clock itself stepped
// — re-seed then.
// A state view older than the one already on screen must never
// replace it. The HTTP poll (every ~900ms in play) and action
// responses are generated when the request lands and arrive a
// round trip later, by which time the WebSocket has usually
// delivered something newer: applying the stale copy regressed
// the whole view (ring radius pulsing backwards, HUD flicker,
// anchor statistics poisoned) roughly once a second.
function medOf(a) { if (!a || !a.length) return null; var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.floor(b.length / 2)]; }
function pctOf(a, q) { if (!a || !a.length) return null; var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.min(b.length - 1, Math.floor(b.length * q))]; }
function viewStale(v) {
  return !!(v && S.view && typeof v.serverNow === 'number' && typeof S.view.serverNow === 'number' && v.serverNow < S.view.serverNow);
}
function noteServerTime(sn) {
  if (!sn) return;
  var now = Date.now();
  var sample = sn - now;
  if (S.serverOffset == null || sample > S.serverOffset || S.serverOffset - sample > 3600000) S.serverOffset = sample;
  // Rolling delivery stats for the interpolation buffer: how far
  // apart anchors are generated, how long they take to arrive, and
  // how much that arrival time spreads (jitter). The buffer below
  // sizes itself from all three.
  var tr = Math.max(0, (now + (S.serverOffset || 0)) - sn);
  if (S._lastSn && sn > S._lastSn) {
    S._ivH = S._ivH || []; S._ivH.push(sn - S._lastSn); if (S._ivH.length > 24) S._ivH.shift();
  }
  if (sn !== S._lastSn) {
    S._trH = S._trH || []; S._trH.push(tr); if (S._trH.length > 24) S._trH.shift();
    S._lastSn = sn;
  }
  if (S._ivH && S._ivH.length >= 4 && S._trH && S._trH.length >= 4) {
    var med = function (a) { var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.floor(b.length / 2)]; };
    // Render delay for non-predicted movers. This used to be a full
    // anchor interval + transit (>=100 ms by construction): the
    // player's own blob is predicted at ~now while shells and other
    // players rendered 100+ ms in the past — two different time
    // frames on one field, so in Né Đạn a shell visually 1 unit
    // away was already hitting you. Ballistic movers extrapolate
    // exactly, so the buffer only needs to cover transit plus a
    // third of an interval of jitter slack.
    S.transitMs = med(S._trH);
    var trH = S._trH.slice().sort(function (a, b) { return a - b; });
    var spread = trH.length ? trH[Math.floor(trH.length * 0.9)] - med(S._trH) : 0;
    S.interpMs = Math.min(260, Math.max(35, med(S._trH) + med(S._ivH) * 0.35 + Math.min(Math.max(spread, 0), 120)));
  }
}

var DUR = { 'do-vui': 15000 };
// One-line controls hint printed on every chooser card (Bloop-style:
// the card itself teaches the game before anyone taps it).
var GAME_CTL = {
  'do-vui': '📱 Điện thoại: chạm đáp án đúng thật nhanh',
  'day-ra': '🎮 D-Pad: chạy · A: đẩy · B: lướt',
  'ne-dan': '🎮 D-Pad: chạy · A: NHẢY · B: lướt',
  'cuop-sao': '🎮 D-Pad: chạy · A: xô rơi sao · B: lướt',
  'giu-vuong-mien': '🎮 D-Pad: chạy · A: xô người giữ · B: lướt',
  'xe-tank': '🎮 D-Pad: lái xe · A: bắn · B: lướt · Y + hướng: ngắm tại chỗ',
  'dat-bom': '🎮 D-Pad: chạy · A: đặt bom · B: lướt',
  'ma-soi': '📱 Điện thoại: chọn hành động mỗi đêm',
  'ca-ngua': '📱 Điện thoại: tung xúc xắc & chọn ngựa',
  'co-vua': '📱 Điện thoại: chạm quân của bạn rồi chạm ô đích để đi',
  'co-caro': '📱 Điện thoại: chạm ô trống để đặt quân của bạn',
  'o-an-quan': '📱 Điện thoại: chạm ô dân của bạn rồi chọn hướng rải',
  'co-hum': '📱 Điện thoại: chạm quân của bạn rồi chạm điểm đích để đi',
  'chieu-tuong': '📱 Điện thoại: chạm quân của bạn rồi chạm điểm đích để đi',
  'dua-may-bay': '🎮 Gamepad: phím hướng lái · A tăng tốc · B phanh cua',
  'tien-len': '📱 Điện thoại: chọn bài & đánh',
  'chung-mot-than': '🎮 D-Pad: mỗi người lái một hướng của thân chung',
  'day-hop': '🎮 D-Pad: đẩy hộp · A: đẩy mạnh · B: lướt · X (cả đội giữ): đặt lại thùng kẹt',
  'cheo-thuyen': '🎮 A: chèo theo nhịp trống',
  'thu-thanh': '🎮 D-Pad: di chuyển · A: bắn slime · B: lướt · X: xây/nâng tháp khi đứng trên ô xây · Y + hướng: ngắm tại chỗ',
  'nguoi-que': '🎮 D-Pad: di chuyển · A: đánh/bắn · X: đòn mạnh/loạt đạn · B: lướt · Y: nhảy · nhặt 🗡️🔫 trên sàn',
  'den-lua-nuoc': '🎮 D-Pad: chạy · A: nhảy',
  'da-bong': '🎮 D-Pad: chạy · A: sút · B: lướt · Y: nhảy',
  'ech-op': '🎮 D-Pad: chọn hướng · A: nhảy · B: nuốt / nhả',
  'can-goc': '🎮 D-Pad: chỉnh góc & lực · X: đổi hướng · Y: đổi đạn · A: bắn'
};
// Pre-game how-to content (Round 41). Every control named here was
// proven by effect (press -> engine result) in the Round 39/41
// audits; do not add a control line that has not been pressed and
// observed. kb/phone use pad terms (D-Pad/A/B/X/Y) — each keyboard
// seat's own key set is shown in its seat panel.
var GUIDE = {
  'do-vui': { t: '~3 phút · 8 câu', goal: 'Trả lời đúng và nhanh nhất để ghi nhiều điểm nhất', kb: 'A / B / X / Y: chọn đáp án 1–4', phone: 'Chạm 1 trong 4 ô đáp án màu', tips: ['Điểm mỗi câu: đúng được 100–200 điểm — càng nhanh càng gần 200, đúng trong 0,5 giây đầu được trọn 200, đúng lúc hết giờ vẫn còn 100', 'Đúng liên tiếp có điểm chuỗi cộng thêm', 'Câu 4 là câu ĐIỂM ×2 — đừng bỏ lỡ'] },
  'day-ra': { t: '~90 giây', goal: 'Đẩy hết đối thủ khỏi sàn tròn — sống sót đến cuối', kb: 'D-Pad: chạy · A: lao xô · B: lướt', phone: 'D-Pad: chạy · A: lao xô · B: lướt', tips: ['Xô hụt cũng lao người về phía trước — xô hụt sát mép là tự rơi đấy', 'Đối thủ càng đứng gần mép, bị xô càng bay xa'] },
  'ne-dan': { t: '~105 giây', goal: 'Sống sót qua hết các tia laze', kb: 'D-Pad: chạy · A: nhảy · B: lướt', phone: 'D-Pad: chạy · A: nhảy · B: lướt', tips: ['Tia đỏ thấp: nhảy qua · Tia tím cao: đứng yên — nhảy lên là trúng', 'Sao ⭐ rơi giữa sân hồi 1 mạng — và 15 giây cuối là BÃO LAZE'] },
  'cuop-sao': { t: '~75 giây', goal: 'Nhặt nhiều sao nhất — sao vàng bằng 3 sao thường', kb: 'D-Pad: chạy · A: xô đối thủ rơi sao · B: lướt', phone: 'D-Pad: chạy · A: xô đối thủ rơi sao · B: lướt', tips: ['Xô người đang giữ nhiều sao rồi nhặt sao rơi', 'Sao vàng luôn xuất hiện xa người đang dẫn đầu — và 20 giây cuối là MƯA SAO'] },
  'giu-vuong-mien': { t: '~75 giây', goal: 'Giành vương miện và giữ càng lâu càng tốt', kb: 'D-Pad: chạy · A: xô người giữ · B: lướt', phone: 'D-Pad: chạy · A: xô người giữ · B: lướt', tips: ['Đang đội vương miện thì chạy chậm hơn và không xô được ai', 'Cuối trận vào pha RUSH: điểm ×2 — giành miện lúc này lời nhất'] },
  'xe-tank': { t: '~105 giây', goal: 'Bắn hạ hết xe tăng đối thủ', kb: 'D-Pad: lái · A: bắn · B: lướt · Y + hướng: ngắm tại chỗ', phone: 'D-Pad: lái · A: bắn · B: lướt · Y + hướng: ngắm tại chỗ', mouse: 'Chuột: ngắm · Click: bắn · Click phải: lướt', tips: ['Đạn NẢY vào tường và sống ~4 giây — đạn của bạn sau khi nảy cũng giết chính bạn', 'Mỗi xe chỉ có tối đa 5 viên đạn đang bay — đừng xả bừa'] },
  'dat-bom': { t: '~105 giây', goal: 'Phá tường gỗ, nổ hạ hết đối thủ — sống sót cuối cùng', kb: 'D-Pad: đi · A: đặt bom · B: lướt', phone: 'D-Pad: đi · A: đặt bom · B: lướt', mouse: 'Click vào sân: đặt bom · Click phải: lướt', tips: ['Phá thùng gỗ rơi vật phẩm: 🔥 lửa dài hơn · 💣 thêm bom · 👟 chạy nhanh hơn', 'Bom nổ hình chữ thập và kích nổ dây chuyền — đừng đứng ở góc chết'] },
  'ma-soi': { t: '~5–10 phút', goal: 'Dân: tìm và treo hết sói · Sói: thịt dân đến khi bằng số dân', kb: 'Giữ Y: xem vai của bạn · ↑↓ chọn người · A: xác nhận', phone: 'Xem vai bí mật, chạm chọn người mỗi đêm và khi bỏ phiếu', tips: ['Ban ngày bàn luận trong khung chat trước khi bỏ phiếu', 'Thợ Săn (phòng 7+ người) khi chết được bắn một người cuối cùng — đừng treo nhầm'] },
  'ca-ngua': { t: '~5–10 phút', goal: 'Đưa cả 4 ngựa về chuồng trước mọi người', kb: 'A: thảy xúc xắc · ↑↓ chọn ngựa · A: xác nhận', phone: 'Chạm xúc xắc để thảy, chạm ngựa để đi', tips: ['Thảy 6, ĐÁ trúng ngựa địch, hoặc đưa ngựa về đích = được thảy thêm lượt. Ba số 6 liên tiếp thì mất lượt', 'Hai ngựa của bạn chung một ô = CHỐT CHẶN: địch không đá được cũng không nhảy qua được. Ô có sao là ô an toàn'] },
  'tien-len': { t: '~5 phút', goal: 'Đánh hết bài trên tay trước mọi người', kb: 'Theo bảng điều khiển của ghế: di chuyển, chọn bài, đánh', phone: 'Chạm bài để chọn, bấm Đánh để ra bài', tips: ['Tứ quý và đôi thông chặt được heo (lá 2)', 'THỐI: còn cầm heo/bom khi có người về nhất là mất điểm vào tay họ — heo đỏ 30, heo đen 15, bom 40'] },
  'co-vua': { t: '~5–15 phút', goal: 'Chiếu hết vua đối thủ', kb: 'Chơi trên bảng ở màn hình phụ của ghế', phone: 'Chạm quân của bạn rồi chạm ô đích', tips: ['Mỗi nước tối đa 2 phút — quá giờ máy đi thay 1 nước hợp lệ', 'Có đủ nhập thành, bắt tốt qua đường, phong cấp'] },
  'co-caro': { t: '~5–10 phút', goal: 'Xếp 5 quân của bạn thẳng hàng (ngang, dọc hoặc chéo) trước đối thủ', kb: 'Chơi trên bảng ở màn hình phụ của ghế', phone: 'Chạm ô trống để đặt quân', tips: ['Nối đủ 5 quân liên tiếp là thắng — nối thừa hơn 5 vẫn tính thắng', 'Mỗi nước tối đa 2 phút — quá giờ máy đi thay 1 nước hợp lệ', 'Thấy đối thủ có hàng 4 hở một đầu là phải chặn ngay ở đầu đó'] },
  'co-hum': { t: '~5–10 phút', goal: 'Lính: vây hùm hết nước đi · Hùm: ăn đủ 8 lính', kb: 'Chơi trên bảng ở màn hình phụ của ghế', phone: 'Chạm quân của bạn rồi chạm điểm đích', tips: ['Người ngồi trước cầm LÍNH (16 quân ở tâm các ô) và đi trước; người sau cầm HÙM (1 quân trong chuồng) — hai bên không đối xứng', 'Mọi quân đi 1 điểm theo vạch tới điểm trống. Lính không ăn quân; hùm ăn bằng cách nhảy qua 1 lính kề, đáp xuống điểm trống ngay sau nó — mỗi lượt nhảy 1 lần', 'Mỗi nước tối đa 2 phút — quá giờ máy đi thay 1 nước hợp lệ'] },
  'chieu-tuong': { t: '~5–10 phút', goal: 'Chiếu bí tướng đối thủ, hoặc làm đối thủ hết nước đi', kb: 'Chơi trên bảng ở màn hình phụ của ghế', phone: 'Chạm quân của bạn rồi chạm điểm đích', tips: ['Bàn 5x5: mỗi bên 1 Tướng + 9 Quân xếp kín 2 hàng sau, hàng giữa trống. Mọi quân đi 1 điểm theo vạch (cả đường chéo) tới điểm trống; Quân không bao giờ ăn quân', 'Chỉ TƯỚNG mới ăn: nhảy qua 1 quân CỦA MÌNH (quân đệm) kề bên, đáp xuống quân địch ngay sau đệm. Tướng địch không bao giờ bị ăn', 'Nước đi để tướng của mình bị chiếu là bị cấm. Đầu lượt bị chiếu mà không gỡ được = chiếu bí, thua; hết nước đi cũng thua. 200 nước không ăn quân thì hoà'] },
  'o-an-quan': { t: '~5–10 phút', goal: 'Ăn nhiều điểm hơn đối thủ: 1 dân = 1 điểm, 1 quan = 10 điểm', kb: 'Chơi trên bảng ở màn hình phụ của ghế', phone: 'Chạm ô dân của bạn rồi bấm Rải trái / Rải phải', tips: ['Bốc hết dân trong 1 ô của bạn, rải từng viên theo vòng. Ô kề sau viên cuối có dân thì bốc rải tiếp; ô kề trống mà ô sau nữa có quân thì ĂN ô đó — ăn dây chuyền được nhiều ô', 'Trận kết thúc khi cả hai quan đều bị ăn (hoặc một bên không rải lại nổi): dân còn trong ô của ai, người đó được cộng thêm vào phần đã ăn', 'Bản này KHÔNG dùng luật quan non — quan ăn được bất cứ lúc nào', 'Đầu lượt mà cả 5 ô của bạn đều trống: bạn phải rải lại 5 dân từ phần đã ăn, mỗi ô 1 viên; phần đã ăn không đủ 5 dân là trận kết thúc ngay'] },
  'dua-may-bay': { t: '~90 giây', goal: 'Bay qua 10 cổng theo thứ tự của bạn trước mọi người', kb: 'D-Pad: lái · A: tăng tốc · B: phanh', phone: 'D-Pad: lái · A: tăng tốc · B: phanh', tips: ['Bay qua vòng sáng để nạp ĐẦY thanh tăng tốc ngay', 'Luật bắt kịp: ai bị bỏ xa được tăng nhẹ lực đẩy, người dẫn đầu ở 3 cổng cuối bị giảm nhẹ — đoàn đua luôn sát nhau. Mây giông làm máy bay chậm lại — né ra'] },
  'chung-mot-than': { t: '~90 giây', goal: 'Cùng lái MỘT nhân vật nhặt đủ 15 sao trong 90 giây', kb: 'D-Pad: bạn chỉ lái được đúng hướng của mình', phone: 'D-Pad: bạn chỉ lái được đúng hướng của mình', tips: ['Đâm mạnh vào hàng rào làm rơi 1 sao — chân gây đâm bị bêu tên', 'Cứ ~20 giây lại ĐỔI CHÂN: hướng của bạn sẽ sang người khác'] },
  'day-hop': { t: '~105 giây mỗi bàn', goal: 'Cả đội cùng đẩy thùng vào ô đích, qua hết các bàn', kb: 'D-Pad: đi · giữ A: đẩy mạnh · B: lướt · giữ X (cả đội): đặt lại thùng kẹt', phone: 'D-Pad: đi · giữ A: đẩy mạnh · B: lướt · giữ X (cả đội): đặt lại thùng kẹt', tips: ['Cần ít nhất 2 người cùng đẩy thùng mới nhúc nhích', 'Thùng kẹt góc sẽ sáng đỏ — cả đội giữ X 1 giây để đặt lại, mất 10 giây. Giao nhanh hơn giờ PAR được +50 điểm'] },
  'cheo-thuyen': { t: '~60 giây', goal: 'Cả đội chèo đúng nhịp đưa thuyền đi xa nhất', kb: 'A: bấm đúng nhịp trống để chèo', phone: 'Nút CHÈO!: bấm đúng nhịp trống để chèo', tips: ['Hai người chèo cùng một nhịp gần như cùng lúc = ĐỒNG BỘ ×1.5', 'Đoạn cuối (NƯỚC RÚT): cửa sổ nhịp rộng hơn — cứ mạnh dạn chèo'] },
  'thu-thanh': { t: '~90 giây · 6 đợt', goal: 'Giữ pha lê qua 6 đợt slime — hạ slime kiếm xu, xây tháp giữ nhà', kb: 'D-Pad: di chuyển · A: bắn · B: lướt · X: xây/nâng tháp trên ô xây · Y + hướng: ngắm tại chỗ', phone: 'D-Pad: di chuyển · A: bắn · B: lướt · X: xây/nâng tháp trên ô xây · Y + hướng: ngắm tại chỗ', mouse: 'Chuột: ngắm · Click: bắn · Click phải: lướt', tips: ['Xu là của CHUNG cả đội: đứng lên ô xây, bấm nút XÂY để dựng tháp súng/pháo/băng (30 xu, nâng cấp 50)', 'Slime ma chỉ trúng đạn khi đang hiện hình · Slime giáp chạm pha lê trừ 2 ❤ · BOSS chạm pha lê là vỡ ngay'] },
  'nguoi-que': { t: '~105 giây', goal: 'Đánh văng hết đối thủ khỏi sàn', kb: '◀ ▶: di chuyển · ↑ hoặc Y: nhảy (nhấn 2 lần = nhảy đôi) · A: đánh/bắn · X: đòn mạnh · B: lướt', phone: 'Hai nút ◀ ▶: di chuyển · A: đánh · X: mạnh · B: lướt · Y: nhảy', mouse: 'Click vào sân: đánh/bắn · Click phải: lướt', tips: ['Vũ khí rơi từ trời liên tục: kiếm, súng lục, súng phun, súng nặng, lựu đạn', 'Súng hết đạn đừng vứt — bấm nút ĐÒN MẠNH để NÉM cả khẩu súng vào đối thủ'] },
  'den-lua-nuoc': { t: '~3–5 phút', goal: 'Lửa và Nước cùng về đúng cửa của mình', kb: 'D-Pad: di chuyển · A hoặc ↑: nhảy', phone: 'Hai nút ◀ ▶: di chuyển · A: nhảy', tips: ['Lửa không được chạm nước, Nước không được chạm lửa', 'Đứng lên nút bấm để giữ cổng mở cho bạn mình qua — hoặc ĐẨY THÙNG lên nút ở tầng trên cùng để giữ cổng mở hẳn, rảnh cả hai tay'] },
  'da-bong': { t: '~2 phút', goal: 'Ghi nhiều bàn hơn đội bạn', kb: 'D-Pad: chạy · A: sút · ↑ hoặc Y: nhảy · B: lướt', phone: 'Hai nút ◀ ▶: chạy · A: sút · Y: nhảy · B: lướt · giữ ▲ khi sút = bổng, giữ ▼ = sệt', tips: ['25 giây cuối: mỗi bàn thắng tính ×2 — dồn lên tấn công!', 'Hoà khi hết giờ thì đá BÀN VÀNG: đội ghi bàn tiếp theo thắng ngay. Đánh đầu ghi bàn được hô danh ĐÁNH ĐẦU'] },
  'ech-op': { t: '~3–5 phút', goal: 'Cả đội ếch vượt hết các phòng tới cửa — đừng để hết tim', kb: '←/→: đi · A hoặc Y: nhảy · B: nuốt / nhả bạn', phone: 'Hai nút ◀ ▶: đi · A: nhảy · B: nuốt / nhả bạn', tips: ['Nuốt bạn vào bụng để vác qua chỗ cao và bãi gai', 'Mỗi phòng có 1 ruồi VÀNG to phát sáng: ăn vào được +1 tim cho cả đội. Chạm gai hoặc rơi xuống hố là cả đội mất 1 tim'] },
  'can-goc': { t: '~3–5 phút', goal: 'Bắn hạ hết pháo đối thủ bằng đạn pháo căn góc', kb: '↑↓: chỉnh góc · ←→: chỉnh lực · X: đổi hướng · Y: đổi loại đạn · A: bắn', phone: 'D-Pad: chỉnh góc và lực · X: đổi hướng · A: bắn · Chọn đạn bằng các nút đạn trên điện thoại', mouse: 'Kéo chuột trên sân để ngắm (hướng + lực theo đường kéo) · Click (không kéo): bắn', tips: ['Tay đạn có hạn: Chùm ×2 (nổ 3 điểm), Đào ×2 (hố sâu, ít sát thương), Đất ×1 (đắp đồi, chôn đường), KHỦNG ×1 (nổ lớn + hất văng xe)', 'Từ lượt 13: GIỜ TỬ THẦN — mỗi lượt mọi xe mất 5 HP. Xe rơi xuống hố sâu hơn 3 ô cũng mất máu'] }
};
function guideHTML(v, isHost) {
  var gid = v.guide;
  var gm = gameMeta(v, gid);
  var gd = GUIDE[gid] || {};
  if (!gm) return '<div class="card center"><h2>Đang tải…</h2></div>';
  var h = '<div class="card center" style="max-width:860px;margin:10px auto;text-align:center">';
  h += '<div class="baloo" style="font-size:40px;color:' + (GCOLORS[gid] || '#333') + '">' + esc(gm.name) + '</div>';
  h += '<img class="guideart" alt="" src="' + ART + 'card-' + gid + '.webp" onerror="this.remove()">';
  h += '<p class="muted" style="margin:2px 0 10px">' + (gm.min === gm.max ? gm.min : gm.min + '–' + gm.max) + ' người · ' + esc(gd.t || '') + '</p>';
  h += '<div class="baloo" style="font-size:27px;line-height:1.3;margin:8px 0 14px">🎯 ' + esc(gd.goal || gm.desc) + '</div>';
  h += '<div style="text-align:left;max-width:640px;margin:0 auto;font-size:19px;line-height:1.55">';
  // One instruction line PER keyboard seat, written in that seat's
  // own physical keys with the actions attached. The old layout — a
  // generic pad-language line ("D-Pad: chạy · A: lao xô") plus a tiny
  // grey mapping table ("A=F B=G") — made the Phím 1 player combine
  // two lines mentally to learn that F shoves; the user rejected it
  // with screenshots (2026-12-02). The generic line remains only when
  // the room has no keyboard seats at all.
  var localsGd = (v.players || []).filter(function (gp) { return gp.local; });
  // Round 69: a PLAYER reading the guide gets the line for the
  // device in their own hands — desktop players are not told
  // about phone controls, phone players are not told about
  // keyboard keys. The host keeps every audience's lines.
  var deskSelf = isHost || window.innerWidth >= 1100;
  if (gd.kb && localsGd.length && isHost) {
    localsGd.forEach(function (gp) {
      h += '<p style="margin:6px 0">⌨️ <b>' + esc(gp.name) + '</b> (' + esc((LK_SCHEMES[gp.scheme || 0] || {}).name || '') + '): ' + esc(lkSeatKb(gid, gp.seat, v, gp.scheme || 0)) + '</p>';
    });
  } else if (gd.kb && deskSelf) h += '<p style="margin:6px 0">⌨️ <b>Bàn phím:</b> ' + esc(gd.kb) + '</p>';
  // Round 65: the phone line is guidance for phone players —
  // in a room where everyone present sits at this machine's
  // keyboards (and nobody plays from a phone) it is noise.
  var anyPhoneGd = (v.players || []).some(function (gp) { return gp.type === 'human' && !gp.local; });
  if (gd.phone && (anyPhoneGd || !localsGd.length) && (isHost || !deskSelf)) h += '<p style="margin:6px 0">📱 <b>Điện thoại:</b> ' + esc(gd.phone) + '</p>';
  // The mouse line names a host-screen seat ("ghế phím 1") — it
  // is the big screen's guidance, never a player's.
  if (gd.mouse && isHost) h += '<p style="margin:6px 0">🖱️ <b>Chuột (ghế phím 1):</b> ' + esc(gd.mouse) + '</p>';
  if (gd.tips) for (var ti = 0; ti < gd.tips.length; ti++) h += '<p style="margin:6px 0">★ ' + esc(gd.tips[ti]) + '</p>';
  h += '</div>';
  if (isHost) {
    var nP = v.players.length;
    h += '<p style="margin:18px 0 4px"><button class="btn green" style="font-size:24px;padding:14px 42px" data-cmd="guideStart">▶ Bắt đầu chơi</button></p>';
    if (gm.min && nP < gm.min) h += '<p class="small muted">Thiếu ' + (gm.min - nP) + ' người — bấm Bắt đầu sẽ tự thêm Máy vừa đủ.</p>';
    h += '<p style="margin:6px 0 0"><button class="btn ghost" data-cmd="guideBack">← Chọn game khác</button></p>';
  } else {
    h += '<p class="baloo" style="font-size:21px;margin:16px 0 4px">Đọc cách chơi nhé — chờ chủ phòng bấm bắt đầu…</p>';
  }
  h += '</div>';
  return h;
}
window.addEventListener('keydown', function (ev) {
  if (ev.code !== 'Enter' || ev.repeat) return;
  var t0 = ev.target;
  if (t0 && t0.id === 'myChatText') { var b1 = document.querySelector('[data-cmd="myChatSend"]'); if (b1) { ev.preventDefault(); b1.click(); } return; }
  if (t0 && t0.id === 'chatText') { var b2 = document.querySelector('[data-cmd="chatSend"]'); if (b2) { ev.preventDefault(); b2.click(); } return; }
  if (t0 && t0.classList && t0.classList.contains('lkchat')) { var b3 = document.querySelector('[data-cmd="lkChatSend"][data-seat="' + t0.getAttribute('data-seat') + '"]'); if (b3) { ev.preventDefault(); b3.click(); } return; }
  if (S.role !== 'host' || !S.view || !S.view.guide) return;
  var t = ev.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  var btn = document.querySelector('[data-cmd="guideStart"]');
  if (btn) { ev.preventDefault(); btn.click(); }
});
// Mouse play for the host's first keyboard seat (Round 41): on the
// big screen the mouse is a second hand for that seat — press on the
// stage = A (shoot / place / act), right-press = B — and in Đại Bác
// Căn Góc moving the mouse aims through the engine's setAim while
// click fires. Inert when the host has no keyboard seat.
var MS = { aimAt: 0, lastAim: '' };
function mouseSeat() {
  if (!S.view || S.role !== 'host') return null;
  for (var i = 0; i < S.view.players.length; i++) if (S.view.players[i].local) return S.view.players[i].seat;
  return null;
}
function mousePad(bit, down) {
  var seat = mouseSeat(); if (seat == null) return;
  var st = lkState(seat);
  if (st.pad[bit] === down) return;
  st.pad[bit] = down; sendLocalPad(seat);
}
document.addEventListener('pointerdown', function (ev) {
  if (S.role !== 'host' || !S.view || S.view.phase !== 'playing' || !S.view.game) return;
  if (!ev.target || !ev.target.closest || !ev.target.closest('.stage')) return;
  // Cannon game (Round 62): a stage press STARTS an aim drag and
  // never fires on the way down — drag to aim, release to stop, and
  // only a press released without dragging counts as the fire
  // click (handled in the pointerup listener). This holds for the
  // mouse and for touch alike, so crossing the stage on the way to
  // the panel buttons can no longer wreck a carefully set aim.
  if (S.view.game.id === 'can-goc') {
    if (ev.button === 0) MS.dragAim = { x: ev.clientX, y: ev.clientY, moved: false };
    return;
  }
  if (ev.button === 0) mousePad('a', true);
  else if (ev.button === 2) mousePad('b', true);
});
document.addEventListener('pointerup', function (ev) {
  if (MS.dragAim) {
    var wasDrag = MS.dragAim.moved; MS.dragAim = null;
    if (!wasDrag && ev.button === 0) { mousePad('a', true); setTimeout(function () { mousePad('a', false); }, 90); }
    return;
  }
  if (ev.button === 0) mousePad('a', false);
  else if (ev.button === 2) mousePad('b', false);
});
document.addEventListener('contextmenu', function (ev) {
  if (ev.target && ev.target.closest && ev.target.closest('.stage')) ev.preventDefault();
});
document.addEventListener('pointermove', function (ev) {
  var v = S.view;
  if (!MS.dragAim) return;
  if (MS.dragAim.x != null && Math.hypot(ev.clientX - MS.dragAim.x, ev.clientY - MS.dragAim.y) > 6) MS.dragAim.moved = true;
  if (!MS.dragAim.moved) return;
  if (S.role !== 'host' || !v || v.phase !== 'playing' || !v.game || v.game.id !== 'can-goc' || v.game.phase !== 'aim') return;
  // Aim for the seat whose turn it is when that seat is local to
  // this screen; otherwise fall back to the first local seat.
  var seat = null;
  if (v.game.turn != null && v.locals) for (var li = 0; li < v.locals.length; li++) if (v.locals[li].seat === v.game.turn) seat = v.game.turn;
  if (seat == null) seat = mouseSeat();
  if (seat == null || v.game.turn !== seat) return;
  var c = v.game.cannons && v.game.cannons[seat]; if (!c) return;
  var fld = document.getElementById('afield') || document.querySelector('.stage'); if (!fld) return;
  var r = fld.getBoundingClientRect(); if (!r.width || !r.height) return;
  var cx = r.left + (c.x + 16) / 32 * r.width;
  var cy = r.top + (c.y + 9) / 18 * r.height;
  var dx = ev.clientX - cx, dy = cy - ev.clientY;
  if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
  var face = dx >= 0 ? 1 : -1;
  var ang = Math.round(Math.atan2(Math.max(dy, 0), Math.abs(dx)) * 180 / Math.PI);
  ang = Math.max(5, Math.min(85, ang));
  var dist = Math.sqrt(dx * dx + dy * dy);
  var pow = Math.max(4, Math.min(100, Math.round(dist / (r.height * 0.55) * 100)));
  var key = ang + '/' + pow + '/' + face;
  var now = Date.now();
  if (key === MS.lastAim || now - MS.aimAt < 70) return;
  MS.lastAim = key; MS.aimAt = now;
  localAct(seat, { action: 'setAim', angle: ang, power: pow, face: face });
});
// Mouse aim for the gun games (Round 44b): moving the mouse over the
// stage points the first local seat's turret at the cursor; the
// existing stage clicks already fire (A) and dash (B). The vector
// goes through the same channels as a local pad (mirror engine, WS,
// HTTP) as an 'aim' action the engine stores per seat.
function sendAim(seat, x, y) {
  if (!S.code) return;
  if (S.localActive && L.room) {
    var E = window.__NP_ENGINE;
    for (var pi = 0; pi < L.room.players.length; pi++) { var pl = L.room.players[pi]; if (pl.seat === seat) { try { E.playerAction(L.room, pl, { action: 'aim', x: x, y: y }); L.hrDirty = true; } catch (e) {} break; } }
    return;
  }
  if (wsOpen() && !wsStale()) { try { wsConn.send(JSON.stringify({ action: 'aim', forSeat: seat, x: x, y: y })); return; } catch (e) {} }
  api('/api/rooms/' + S.code + '/action', { role: 'host', token: S.token, action: 'aim', forSeat: seat, x: x, y: y }, function () {});
}
document.addEventListener('pointermove', function (ev) {
  var v = S.view;
  if (S.role !== 'host' || !v || v.phase !== 'playing' || !v.game) return;
  if (v.game.id !== 'xe-tank' && v.game.id !== 'thu-thanh') return;
  if (!ev.target || !ev.target.closest || !ev.target.closest('.stage')) return;
  var seat = mouseSeat(); if (seat == null) return;
  var b = v.game.blobs && v.game.blobs[seat]; if (!b || !b.alive) return;
  var fld = document.getElementById('afield'); if (!fld) return;
  var r = fld.getBoundingClientRect(); if (!r.width || !r.height) return;
  var fx = (ev.clientX - r.left) / r.width * 32 - 16;
  var fy = (ev.clientY - r.top) / r.height * 19.2 - 9.6;
  var dx = fx - b.x, dy = fy - b.y;
  var len = Math.sqrt(dx * dx + dy * dy); if (len < 0.4) return;
  var ux = Math.round(dx / len * 100) / 100, uy = Math.round(dy / len * 100) / 100;
  var key = seat + '|' + ux + '|' + uy;
  var now = Date.now();
  if (key === S._gunAimKey && now - (S._gunAimAt || 0) < 120) return;
  if (now - (S._gunAimAt || 0) < 50) return;
  S._gunAimKey = key; S._gunAimAt = now;
  sendAim(seat, ux, uy);
});
// Canva Pro art set (Round 41): mascot, per-game card art, Ma Soi
// role portraits, lobby background — hosted from the public repo so
// the worker script stays lean; every use carries onerror removal
// so a missing file never breaks the layout.
var ART = 'https://raw.githubusercontent.com/emu2812/nay-party/main/art/';
var WOLF_ART = { 'soi': 'wolf-soi', 'tien-tri': 'wolf-tien-tri', 'bao-ve': 'wolf-bao-ve', 'phu-thuy': 'wolf-phu-thuy', 'tho-san': 'wolf-tho-san', 'dan': 'wolf-dan' };
var GCOLORS = {
  'do-vui': '#6BCBFF',
  'ma-soi': '#1E1B4B', 'ca-ngua': '#78350F', 'co-vua': '#14532D', 'co-caro': '#0F4C5C', 'o-an-quan': '#9A3412', 'co-hum': '#65A30D', 'chieu-tuong': '#9333EA', 'dua-may-bay': '#7FB2E0',
  'tien-len': '#134E4A',
  'day-ra': '#4A0E24',
  'cuop-sao': '#8A5A00', 'giu-vuong-mien': '#5B21B6',
  'chung-mot-than': '#312E81', 'day-hop': '#92400E',
  'cheo-thuyen': '#0C4A6E',
  'xe-tank': '#14532D', 'dat-bom': '#7C2D12',
  'thu-thanh': '#0E7490',
  'nguoi-que': '#7F1D1D', 'den-lua-nuoc': '#451A03',
  'da-bong': '#14532D', 'ech-op': '#713F12',
  'can-goc': '#0C4A6E',
  'ne-dan': '#7C3AED'
};
function noX2(id) { return id === 'day-ra' || id === 'ne-dan' || id === 'cuop-sao' || id === 'giu-vuong-mien' || id === 'chung-mot-than' || id === 'day-hop' || id === 'cheo-thuyen' || id === 'xe-tank' || id === 'dat-bom' || id === 'thu-thanh' || id === 'nguoi-que' || id === 'den-lua-nuoc' || id === 'da-bong' || id === 'ech-op' || id === 'can-goc' || id === 'tien-len'; }
function roundLabel(g) {
  // Round 102: day-ra has no fixed round total — rounds replay until
  // a seat's round-win tally reaches the target, so the old label
  // read "Vòng 11/1" on the live check and looked like corrupt data.
  // State the win condition in words instead of a denominator.
  if (g.id === 'day-ra') return 'Vòng ' + g.round + ' · thắng ' + (g.roundTarget || 5) + ' vòng là thắng trận';
  return 'Vòng ' + g.round + '/' + g.totalRounds;
}
function isActionGame(id) { return id === 'day-ra' || id === 'ne-dan' || id === 'cuop-sao' || id === 'giu-vuong-mien' || id === 'chung-mot-than' || id === 'day-hop' || id === 'cheo-thuyen' || id === 'xe-tank' || id === 'dat-bom' || id === 'thu-thanh' || id === 'nguoi-que' || id === 'den-lua-nuoc' || id === 'da-bong' || id === 'ech-op'; }
function topbarHTML(v, isHost) {
  var h = '<div class="topbar"><span class="baloo" style="font-size:24px">Nảy Party</span>';
  h += '<span class="chip cool">Phòng ' + esc(v.code) + '</span>';
  h += '<span class="sp"></span>';
  h += '<button class="btn small ghost" data-cmd="sound">' + (S.muted ? 'Bật tiếng' : 'Tắt tiếng') + '</button>';
  if (isHost) h += '<button class="btn small ghost" data-cmd="fs">Toàn màn hình</button>';
  h += '<button class="btn small ghost" data-cmd="reload">Đổi phòng</button></div>';
  return h;
}
function scoreStrip(v) {
  var h = '<div class="scorebar">';
  for (var i = 0; i < v.standings.length; i++) {
    var p = playerOf(v, v.standings[i]);
    if (!p) continue;
    h += '<span class="scorechip">' + blobSVG(p.color, p.mood, 30) + ' ' + esc(p.name) + ' · <b>' + fmt(p.liveScore) + '</b></span>';
  }
  h += '</div>';
  if (v.gap && v.players.length > 1) {
    var top = playerOf(v, v.gap.topSeat); var second = playerOf(v, v.gap.secondSeat);
    if (top && second) {
      h += '<div class="gapline">' + (v.gap.diff > 0
        ? esc(top.name) + ' đang dẫn trước ' + esc(second.name) + ' ' + fmt(v.gap.diff) + ' điểm'
        : esc(top.name) + ' và ' + esc(second.name) + ' đang hoà điểm dẫn đầu!') + '</div>';
    }
  }
  return h;
}
// Tiến Lên hand chips + action buttons, shared by the phone page
// (prefix 'tl', selection in S.tlSel, sends via tlSend) and the host
// page's my-seat section (prefix 'myTl', selection in S.myTlSel,
// sends via the forSeat relay): the same chips and buttons — only
// the command names and the selection store differ.
function tlHandHTML(hand, sel, pfx) {
  var h = '<div class="tlhand">';
  for (var i = 0; i < hand.length; i++) {
    var cid = hand[i];
    var lab2 = tlCardLabel(cid);
    h += '<button class="tlcard' + (tlCardRed(cid) ? ' red' : '') + (sel.indexOf(cid) >= 0 ? ' sel' : '') + '" data-cmd="' + pfx + 'Card" data-i="' + cid + '"><b>' + lab2.slice(0, -1) + '</b><i>' + lab2.slice(-1) + '</i></button>';
  }
  return h + '</div>';
}
function tlBtnsHTML(g, sel, pfx) {
  return '<p class="center">'
    + '<button class="btn green" data-cmd="' + pfx + 'Play"' + ((g.myTurn && sel.length) ? '' : ' disabled style="opacity:.45"') + '>Đánh bài (' + sel.length + ')</button> '
    + ((g.myTurn && g.table && !g.myPassed) ? '<button class="btn orange" data-cmd="' + pfx + 'Pass">Bỏ lượt</button> ' : '')
    + (sel.length ? '<button class="btn ghost" data-cmd="' + pfx + 'Clear">Bỏ chọn</button>' : '')
    + '</p>';
}
// The host's own Tiến Lên selection, keyed by the myHand signature —
// the same discipline as the phone's S.tlSel: it survives re-renders
// and rejected plays, and resets only when the hand itself changes.
function myTlSync(g) {
  var hand = (g && g.myHand) || [];
  var sig = hand.join(',');
  if (S.myTlSig !== sig) { S.myTlSig = sig; S.myTlSel = []; }
  if (!S.myTlSel) S.myTlSel = [];
  return hand;
}
// ---------------------------------------------------------------------
// My-seat section (phone mode). When the host also sits in the room
// (hostSeat), buildView attaches their own player view as v.myView;
// the host page renders it as a control block directly under the
// stage. Every send goes through localAct() with forSeat = the host's
// seat — the same relay the keyboard seats use, and never act(): a
// rules error ('Bài không hợp lệ.' and friends) must never clear the
// host's session. renderMySeat() repaints the block on its own
// signature from every render() call, because the private view can
// change while the public stage signature stands still.
// ---------------------------------------------------------------------
function mySeatHTML(v) {
  return '<div id="myseat" class="card' + (S.phoneMode ? ' phonemode' : '') + '">' + mySeatInner(v) + '</div>';
}
var MYSEAT_INTER = { 'tien-len': 1, 'ma-soi': 1, 'ca-ngua': 1, 'do-vui': 1, 'co-vua': 1, 'co-caro': 1, 'o-an-quan': 1, 'co-hum': 1, 'chieu-tuong': 1 };
function renderMySeat() {
  var box = el('myseat');
  if (!box) { S.mySeatSig = ''; return; }
  var v = S.view;
  if (S.role !== 'host' || !v || !v.myView || v.phase !== 'playing' || !v.game) {
    if (S.mySeatSig !== '') { S.mySeatSig = ''; box.style.display = 'none'; }
    return;
  }
  box.style.display = '';
  var g = v.game;
  var sig = MYSEAT_INTER[g.id]
    ? g.id + '|' + g.phase + '|' + JSON.stringify(v.myView) + '|' + (S.myTlSel || []).join(',') + '|ch' + (S.chSel == null ? '' : S.chSel) + ':' + (S.chSelFor || '')
    : g.id + '|' + g.phase;
  if (sig === S.mySeatSig) return;
  var ci = el('myChatText');
  var cval = ci ? ci.value : null;
  var cfocus = !!ci && document.activeElement === ci;
  var caret = -1;
  if (cfocus) { try { caret = ci.selectionStart; } catch (e) {} }
  S.mySeatSig = sig;
  box.innerHTML = mySeatInner(v);
  if (cval !== null) {
    var ni = el('myChatText');
    if (ni) {
      ni.value = cval;
      if (cfocus) { ni.focus(); try { ni.setSelectionRange(caret < 0 ? cval.length : caret, caret < 0 ? cval.length : caret); } catch (e) {} }
    }
  }
}
function mySeatInner(v) {
  var g = v.myView;
  var seat = mySeatOf(v);
  if (!g || seat == null) return '';
  var me = playerOf(v, seat);
  var h = '<div class="baloo" style="font-size:21px">🎮 Ghế của tôi — ' + esc(me ? me.name : '') + '</div>';
  if (!v.game || v.game.phase === 'countdown') return h + '<p class="center" style="margin:6px 0 0">⏳ Chuẩn bị…</p>';
  function nm(s2) { var p = playerOf(v, s2); return p ? p.name : ''; }
  function pickBtns(cmd, kind, excludeSelf, guardSeat) {
    var out = '<div class="optgrid">';
    for (var i = 0; i < v.players.length; i++) {
      var p = v.players[i];
      if (g.aliveMap && !g.aliveMap[p.seat]) continue;
      if (excludeSelf && p.seat === seat) continue;
      var dis = guardSeat != null && p.seat === guardSeat;
      out += '<button class="opt" data-cmd="' + cmd + '"' + (kind ? ' data-kind="' + kind + '"' : '') + ' data-i="' + p.seat + '"' + (dis ? ' disabled style="opacity:.45"' : '') + '>' + esc(p.name)
        + (p.seat === seat ? ' (bạn)' : '')
        + (kind === 'wolfVote' && (g.wolfTeam || []).indexOf(p.seat) >= 0 ? ' 🐺 (đồng đội)' : '')
        + (dis ? ' · đêm qua đã bảo vệ' : '') + '</button>';
    }
    return out + '</div>';
  }
  if (g.id === 'tien-len') {
    if (g.phase === 'tlWin') {
      h += '<p class="center baloo" style="font-size:19px">🏆 ' + esc(nm(g.winner)) + ' thắng!' + (g.instantWin ? ' ⚡ TỚI TRẮNG — ' + (TL_IW_NAMES[g.instantWin.kind] || '') + '!' : '') + (g.myRank ? ' Bạn về hạng ' + g.myRank + ' · +' + fmt(g.points ? (g.points[seat] || 0) : 0) + ' điểm' : '') + '</p>';
      return h;
    }
    if (g.phase === 'cards') {
      var handT = myTlSync(g);
      if (g.table) {
        h += '<p class="center" style="margin:4px 0">Trên bàn — ' + esc(nm(g.table.seat)) + ' · ' + (TL_KIND_NAMES[g.table.kind] || '') + '</p>';
        h += '<div class="tlchips">' + tlChipsHTML(g.table.cards, true) + '</div>';
      } else h += '<p class="center" style="margin:4px 0">🃏 Bàn trống</p>';
      if (g.myRank) {
        h += '<p class="center baloo" style="font-size:19px">🏆 Bạn đã hết bài — về hạng ' + g.myRank + '!</p>';
      } else {
        if (g.myTurn) {
          h += '<p class="center baloo" style="font-size:19px">' + (g.table ? '⚔️ LƯỢT CỦA BẠN — chọn bài để CHẶN!' : '👑 LƯỢT CỦA BẠN — bạn cầm cái, chọn bài để đánh!') + '</p>';
          if (g.mustInclude3) h += '<p class="center"><span class="chip hot">Lượt đầu tiên của trận: bộ bạn đánh phải có lá 3♠!</span></p>';
        } else if (g.myPassed) {
          h += '<p class="center">✋ Bạn đã bỏ lượt vòng này — đợi vòng mới…</p>';
        } else {
          h += '<p class="center">Lượt của ' + esc(nm(g.turn)) + ' — chuẩn bị bài của bạn…</p>';
        }
        h += tlHandHTML(handT, S.myTlSel, 'myTl');
        h += tlBtnsHTML(g, S.myTlSel, 'myTl');
        h += '<p class="center small">Chạm vào lá bài để chọn / bỏ chọn — bộ không hợp lệ sẽ bị báo lỗi và lựa chọn vẫn được giữ nguyên.</p>';
      }
    }
    return h;
  }
  if (g.id === 'co-vua') {
    if (g.phase === 'chessEnd' && g.result) {
      h += '<p class="center baloo" style="font-size:19px">' + (g.result.winner ? (g.result.winner === seat ? '🏆 BẠN THẮNG — ' : '🏆 Đối thủ thắng — ') + esc(g.result.reason) + '!' : '⚖️ HOÀ — ' + esc(g.result.reason)) + '</p>';
      return h;
    }
    if (g.phase === 'chess') {
      h += '<p class="center baloo" style="font-size:19px">' + (g.turn === seat ? '♟️ LƯỢT CỦA BẠN (' + (g.myColor === 'w' ? '⚪ Trắng' : '⚫ Đen') + ')' : 'Lượt của đối thủ…') + (g.check ? ' · CHIẾU!' : '') + '</p>';
      h += chessBoardHTML(g, seat, g.myLegal || [], g.myColor === 'b', true);
      h += '<p class="center small">Chạm quân rồi chạm ô đích để đi.</p>';
    }
    return h;
  }
  if (g.id === \'co-caro\') {
    if (g.phase === \'caroEnd\' && g.result) {
      h += \'<p class="center baloo" style="font-size:19px">\' + (g.result.winner ? (g.result.winner === seat ? \'🏆 BẠN THẮNG — \' : \'🏆 Đối thủ thắng — \') + esc(g.result.reason) + \'!\' : \'⚖️ HOÀ — \' + esc(g.result.reason)) + \'</p>\';
      return h;
    }
    if (g.phase === \'caro\') {
      var myMkS = g.marks ? g.marks[seat] : 0;
      h += \'<p class="center baloo" style="font-size:19px">\' + (g.turn === seat ? \'LƯỢT CỦA BẠN (\' + (myMkS === 1 ? \'X đỏ\' : \'O xanh\') + \')\' : \'Lượt của đối thủ…\') + \'</p>\';
      h += caroBoardHTML(g, seat, myMkS === 2, true);
      h += \'<p class="center small">Chạm ô trống để đặt quân — nối 5 quân thẳng hàng là thắng.</p>\';
    }
    return h;
  }
  if (g.id === \'o-an-quan\') {
    if (g.phase === \'oaqEnd\' && g.result) {
      h += \'<p class="center baloo" style="font-size:19px">\' + (g.result.winner ? (g.result.winner === seat ? \'🏆 BẠN THẮNG!\' : \'🏆 Đối thủ thắng!\') : \'⚖️ HOÀ!\') + \'</p>\';
      if (g.lastEvent) h += \'<p class="center">\' + esc(g.lastEvent) + \'</p>\';
      return h;
    }
    if (g.phase === \'oaq\') {
      h += \'<p class="center baloo" style="font-size:19px">\' + (g.turn === seat ? \'🗿 LƯỢT CỦA BẠN — chạm 1 ô dân của bạn rồi chọn hướng rải\' : \'Lượt của đối thủ…\') + \'</p>\';
      if (g.lastEvent) h += \'<p class="center small">\' + esc(g.lastEvent) + \'</p>\';
      h += oaqBoardHTML(v, g, seat, g.mySide === 1, true);
    }
    return h;
  }
  if (g.id === \'co-hum\') {
    if (g.phase === \'humEnd\' && g.result) {
      h += \'<p class="center baloo" style="font-size:19px">\' + (g.result.winner ? (g.result.winner === seat ? \'🏆 BẠN THẮNG — \' : \'🏆 Đối thủ thắng — \') + esc(g.result.reason) + \'!\' : \'⚖️ HOÀ — \' + esc(g.result.reason)) + \'</p>\';
      return h;
    }
    if (g.phase === \'hum\') {
      h += \'<p class="center baloo" style="font-size:19px">\' + (g.turn === seat ? \'LƯỢT CỦA BẠN (\' + (g.mySide === \'hum\' ? \'🐯 HÙM\' : \'🐷 LÍNH\') + \') — Hùm đã ăn \' + (g.cap || 0) + \'/8 lính\' : \'Lượt của đối thủ…\') + \'</p>\';
      h += humBoardHTML(v, g, seat, g.myLegal || [], false, true);
      h += \'<p class="center small">Chạm quân của bạn rồi chạm điểm đích. Hùm nhảy qua lính kề để ăn.</p>\';
    }
    return h;
  }
  if (g.id === \'chieu-tuong\') {
    if (g.phase === \'ctuEnd\' && g.result) {
      h += \'<p class="center baloo" style="font-size:19px">\' + (g.result.winner ? (g.result.winner === seat ? \'🏆 BẠN THẮNG — \' : \'🏆 Đối thủ thắng — \') + esc(g.result.reason) + \'!\' : \'⚖️ HOÀ — \' + esc(g.result.reason)) + \'</p>\';
      return h;
    }
    if (g.phase === \'ctu\') {
      h += \'<p class="center baloo" style="font-size:19px">\' + (g.turn === seat ? \'LƯỢT CỦA BẠN\' : \'Lượt của đối thủ…\') + (g.check && g.turn === seat ? \' · <span style="color:#FF8A8A">TƯỚNG CỦA BẠN ĐANG BỊ CHIẾU!</span>\' : \'\') + \'</p>\';
      h += ctuBoardHTML(v, g, seat, g.myLegal || [], g.mySide === 1, true);
      h += \'<p class="center small">Chạm quân của bạn rồi chạm điểm đích. Chỉ Tướng mới ăn quân, bằng cách nhảy qua quân đệm của mình.</p>\';
    }
    return h;
  }
  if (g.id === 'ma-soi') {
    h += '<div class="center"><span class="chip ' + (g.myRole === 'soi' ? 'hot' : 'cool') + '" style="font-size:16px">Vai của bạn: ' + (WOLF_ROLE_NAMES[g.myRole] || '') + '</span></div>';
    if (WOLF_ART[g.myRole]) h += '<img class="wolfportrait" alt="" src="' + ART + WOLF_ART[g.myRole] + '.webp" onerror="this.remove()">';
    if (g.phase === 'hunterShot') {
      if (g.hunterSeat === seat) { h += '<div class="baloo" style="font-size:19px">🏹 Bạn là THỢ SĂN! Trước khi ngã xuống, hãy bắn một người:</div>' + pickBtns('myWolf', 'wolfShoot', true, null); }
      else { var hnm = nm(g.hunterSeat); h += '<p class="center baloo" style="font-size:19px">🏹 ' + esc(hnm) + ' là Thợ Săn — đang nhắm phát bắn cuối cùng…</p>'; }
    } else if (!g.myAlive) {
      h += '<p class="center">💀 Bạn đã chết — theo dõi tiếp trên bàn chung nhé!</p>';
    } else if (g.phase === 'night') {
      if (g.myRole === 'soi') {
        if (g.myWolfVote == null) { h += '<div class="baloo" style="font-size:19px">🐺 Chọn con mồi đêm nay:</div>' + pickBtns('myWolf', 'wolfVote', true, null); }
        else h += '<p class="center baloo" style="font-size:19px">Đã chọn con mồi: ' + esc(nm(g.myWolfVote)) + '<br><span style="font-size:16px">Phiếu sói đã vào: ' + (g.wolfVotesIn || 0) + '/' + (g.wolfTeam || []).length + '</span></p>';
      } else if (g.myRole === 'bao-ve') {
        if (g.myGuardPick == null) { h += '<div class="baloo" style="font-size:19px">🛡️ Đêm nay bạn bảo vệ ai?</div>' + pickBtns('myWolf', 'wolfGuard', false, g.myGuardLast); }
        else h += '<p class="center baloo" style="font-size:19px">🛡️ Đang bảo vệ: ' + esc(nm(g.myGuardPick)) + '</p>';
      } else if (g.myRole === 'tien-tri') {
        if (g.mySeerPick == null) { h += '<div class="baloo" style="font-size:19px">🔮 Đêm nay bạn soi ai?</div>' + pickBtns('myWolf', 'wolfSeer', true, null); }
        else { var seenW = (g.mySeerNotes || []).some(function (n2) { return n2.seat === g.mySeerPick && n2.wolf; }); h += '<p class="center baloo" style="font-size:19px">🔮 ' + esc(nm(g.mySeerPick)) + (seenW ? ' LÀ SÓI! 🐺' : ' là dân lành ✅') + '</p>'; }
        if (g.mySeerNotes && g.mySeerNotes.length) {
          h += '<p class="center small" style="margin:4px 0 0">📖 Sổ tay: ';
          for (var sn2 = 0; sn2 < g.mySeerNotes.length; sn2++) h += esc(nm(g.mySeerNotes[sn2].seat)) + (g.mySeerNotes[sn2].wolf ? ' 🐺' : ' ✅') + (sn2 < g.mySeerNotes.length - 1 ? ' · ' : '');
          h += '</p>';
        }
      } else if (g.myRole === 'phu-thuy') {
        if (g.myWitchDone) h += '<p class="center baloo" style="font-size:19px">🌙 Đã quyết định xong — đi ngủ thôi!</p>';
        else if (!g.wolvesIn) h += '<p class="center">🌙 Đợi bầy sói chọn xong con mồi… · ⚗️ cứu ×' + (g.mySaveLeft || 0) + ' · ☠️ độc ×' + (g.myPoisonLeft || 0) + '</p>';
        else {
          h += '<p class="center baloo" style="font-size:19px">Con mồi của sói đêm nay: ' + (g.myVictim ? esc(nm(g.myVictim)) + (g.myVictim === seat ? ' (CHÍNH LÀ BẠN!)' : '') : '—') + '</p>';
          if ((g.mySaveLeft || 0) > 0) h += '<p class="center"><button class="btn ' + (g.myWitchSave ? 'green' : 'ghost') + '" data-cmd="myWitchSave">' + (g.myWitchSave ? '⚗️ ĐÃ CHỌN CỨU — bấm để huỷ' : '⚗️ Dùng thuốc cứu người này') + '</button></p>';
          else h += '<p class="center muted">Thuốc cứu đã dùng hết.</p>';
          if ((g.myPoisonLeft || 0) > 0) {
            h += '<div class="baloo" style="font-size:18px">☠️ Đầu độc ai? ' + (g.myWitchPoison ? '(đang chọn: ' + esc(nm(g.myWitchPoison)) + ')' : '(chưa chọn)') + '</div>' + pickBtns('myWolf', 'wolfPoison', true, null);
            if (g.myWitchPoison) h += '<p class="center"><button class="btn small ghost" data-cmd="myWitchClear">Bỏ chọn đầu độc</button></p>';
          } else h += '<p class="center muted">Thuốc độc đã dùng hết.</p>';
          h += '<p class="center"><button class="btn pink" data-cmd="myWitchDone">Xác nhận — đi ngủ</button></p>';
        }
      } else {
        h += '<p class="center">😴 Bạn là dân làng — ngủ ngon, đợi trời sáng…</p>';
      }
    } else if (g.phase === 'dawn') {
      h += '<p class="center baloo" style="font-size:19px">' + (g.dawnDeaths && g.dawnDeaths.length ? '☀️ Đêm qua làng mất: ' + g.dawnDeaths.map(function (d3) { return esc(nm(d3.seat)); }).join(', ') : '☀️ Đêm qua bình yên — không ai ra đi!') + '</p>';
    } else if (g.phase === 'discuss') {
      h += '<div class="baloo" style="font-size:19px">🗣️ Bàn luận: ai là sói?</div>';
      if (g.chatLog) for (var mcI = Math.max(0, g.chatLog.length - 8); mcI < g.chatLog.length; mcI++) { var mcp = playerOf(v, g.chatLog[mcI].seat); h += '<div class="chatrow">' + blobSVG(mcp ? mcp.color : 'blue', 'cuoi', 24) + ' <b>' + esc(mcp ? mcp.name : '') + ':</b> ' + esc(g.chatLog[mcI].text) + '</div>'; }
      if (g.myAlive) h += '<p class="center"><input type="text" id="myChatText" maxlength="60" placeholder="Nói gì đó…" style="width:min(70vw,300px)"> <button class="btn small blue" data-cmd="myChatSend">Gửi</button></p>';
      else h += '<p class="center muted">Bạn đã chết — chỉ theo dõi bàn luận thôi.</p>';
    } else if (g.phase === 'vote') {
      if (g.voted && g.voted[seat]) h += '<p class="center baloo" style="font-size:19px">Đã bỏ phiếu! Đợi kết quả…</p>';
      else { h += '<div class="baloo" style="font-size:19px">⚖️ Treo cổ ai? Chọn người bạn nghi là sói:</div>' + pickBtns('myVote', null, true, null); }
      var vc93 = pickedCount(g, v, 'voted', true);
      h += '<p class="center muted" style="margin:2px 0">⚖️ Đã bỏ phiếu: ' + vc93.n + '/' + vc93.tot + '</p>';
    } else if (g.phase === 'execute') {
      h += '<p class="center baloo" style="font-size:19px">' + (g.exec && g.exec.seat ? '⚖️ ' + esc(nm(g.exec.seat)) + ' bị treo cổ — là ' + (WOLF_ROLE_NAMES[g.exec.role] || '') : '⚖️ Hôm nay không ai bị treo cổ.') + '</p>';
    } else if (g.phase === 'wolfEnd') {
      h += '<p class="center baloo" style="font-size:19px">' + (g.winner === 'soi' ? '🐺 Bầy sói thắng!' : '🎉 Dân làng thắng!') + ' · Bạn +' + fmt(g.points ? (g.points[seat] || 0) : 0) + ' điểm</p>';
    }
    return h;
  }
  if (g.id === 'ca-ngua') {
    if (g.phase === 'ngWin') {
      h += '<p class="center baloo" style="font-size:19px">🏆 ' + esc(nm(g.winner)) + ' thắng!</p>';
    } else if (g.myTurn && g.phase === 'roll') {
      h += '<p class="center baloo" style="font-size:19px">🎲 LƯỢT CỦA BẠN!</p>';
      h += '<p class="center"><button class="btn pink" data-cmd="myRoll" style="font-size:22px;padding:14px 30px">THẢY XÚC XẮC</button></p>';
      h += '<p class="center small">Thảy 6 để xuất chuồng và được thảy tiếp · Ba lần 6 liên tiếp là mất lượt!</p>';
    } else if (g.myTurn && g.phase === 'pick') {
      h += '<p class="center baloo" style="font-size:19px">Bạn thảy được: ' + (g.dice || '') + ' chấm — chọn ngựa để đi:</p>';
      if (g.myLegal && g.myLegal.length) {
        h += '<div class="optgrid">';
        for (var ml2 = 0; ml2 < g.myLegal.length; ml2++) h += '<button class="opt" data-cmd="myMove" data-i="' + g.myLegal[ml2].horse + '">🐴 Ngựa ' + (g.myLegal[ml2].horse + 1) + '<br><span style="font-size:15px">' + esc(g.myLegal[ml2].hint) + '</span></button>';
        h += '</div>';
      } else h += '<p class="center">Không có nước đi nào — đợi qua lượt…</p>';
    } else {
      h += '<p class="center">Lượt của ' + esc(nm(g.turn)) + (g.dice ? ' · vừa thảy ' + g.dice + ' chấm' : '') + ' — xem bàn cờ ở bàn chung.</p>';
    }
    return h;
  }
  if (g.id === 'do-vui') {
    if (g.phase === 'question') {
      h += '<div class="baloo" style="font-size:19px">' + esc(g.question || '') + '</div>';
      if (g.mine == null) {
        h += '<div class="optgrid">';
        for (var a4 = 0; a4 < 4; a4++) h += '<button class="opt qopt q' + a4 + '" data-cmd="myAnswer" data-i="' + a4 + '"><span class="qsh">' + QSHAPES[a4] + '</span>' + LETTERS[a4] + '. ' + esc(g.options[a4]) + '</button>';
        h += '</div>';
      } else h += '<p class="center baloo" style="font-size:19px">Đã trả lời! Đợi mọi người…</p>';
    } else if (g.phase === 'reveal' && g.reveal) {
      var okA = g.mine != null && g.mine === g.reveal.correct;
      h += '<p class="center baloo" style="font-size:19px">' + (okA ? 'ĐÚNG RỒI!' : 'Chưa đúng!') + ' Đáp án đúng: ' + LETTERS[g.reveal.correct] + '. ' + esc(g.options[g.reveal.correct]) + ' · +' + fmt(g.reveal.points[seat] || 0) + ' điểm</p>';
    }
    return h;
  }
  if (g.id === 'can-goc') {
    // Round 67: Đại Bác is turn-based and a full player UI for it
    // exists (the phone player's) — but this panel fell through
    // to the action-game refusal below, so a host sitting in
    // their own seat (online creator, or "Ngồi vào ghế" on the
    // big screen) had NO aim controls, NO fire button and dead
    // keys while the game waited on their turn. The seat now
    // gets the same controls as a phone player, wired through
    // localAct for this seat.
    var mc = g.myCannon;
    if (!mc) { h += '<p class="center">Đang tải pháo…</p>'; return h; }
    if (!mc.alive) {
      h += '<div class="center"><div class="ko-big">💥</div><div class="baloo" style="font-size:22px">Pháo của bạn đã bị phá huỷ!</div><p>' + (noTV(v) ? 'Đợi kết quả ngay tại đây nhé…' : 'Xem mọi người căn góc trên TV, đợi kết quả nhé…') + '</p></div>';
    } else if (g.phase === 'aim' && g.myTurn) {
      h += '<div class="center baloo" style="font-size:21px">🎯 LƯỢT CỦA BẠN! 🌬️ Gió: ' + (!g.wind ? 'không gió' : (g.wind > 0 ? '→ ' + g.wind : '← ' + (-g.wind))) + '</div>';
      h += '<div class="center baloo" style="font-size:24px">Góc: ' + mc.angle + '° · Lực: ' + mc.power + ' · Hướng: ' + (mc.face > 0 ? '▶' : '◀') + '</div>';
      if (noTV(v)) h += cgFieldHTML(v, g);
      h += '<div class="aimrow" style="justify-content:center"><span class="alab">Góc</span>'
        + '<button class="aimbtn onlight" data-cmd="myAimStep" data-da="-5">−5</button><button class="aimbtn onlight" data-cmd="myAimStep" data-da="-1">−1</button><button class="aimbtn onlight" data-cmd="myAimStep" data-da="1">+1</button><button class="aimbtn onlight" data-cmd="myAimStep" data-da="5">+5</button>'
        + '<span class="alab">Lực</span>'
        + '<button class="aimbtn onlight" data-cmd="myAimStep" data-dp="-5">−5</button><button class="aimbtn onlight" data-cmd="myAimStep" data-dp="-1">−1</button><button class="aimbtn onlight" data-cmd="myAimStep" data-dp="1">+1</button><button class="aimbtn onlight" data-cmd="myAimStep" data-dp="5">+5</button>'
        + '<button class="aimbtn onlight" data-cmd="myAimFace">⇋ Hướng</button></div>';
      var WLAB2 = { std: '🔘 Thường ∞', cluster: '✳️ Chùm', dig: '⛏️ Đào', dirt: '⛰️ Đất', mega: '☄️ KHỦNG' };
      var wsel2 = g.myWeapon || 'std'; var wammo2 = g.myAmmo || {};
      h += '<div class="optgrid">';
      ['std', 'cluster', 'dig', 'dirt', 'mega'].forEach(function (wk) {
        var left2 = wk === 'std' ? '∞' : (wammo2[wk] || 0);
        h += '<button class="opt' + (wsel2 === wk ? ' sel' : '') + '" data-cmd="myWeapon" data-w="' + wk + '"' + (left2 === 0 ? ' disabled style="opacity:.4"' : '') + '>' + WLAB2[wk] + (wk === 'std' ? '' : ' ×' + left2) + '</button>';
      });
      h += '</div>';
      h += '<p class="center" style="margin:8px 0 2px"><button class="aimbtn" data-cmd="myFire" style="background:#E63946;color:#fff;font-size:21px;padding:12px 42px;border-radius:14px">🔥 BẮN</button></p>';
      h += '<p class="center small">Chỉnh góc/lực bằng các nút trên, chọn đạn, rồi bấm BẮN. Đạn bay theo vòng cung và bị gió đẩy — căn cho khéo.</p>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 30000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    } else {
      var turnPM = g.turn ? playerOf(v, g.turn) : null;
      h += '<div class="center baloo" style="font-size:20px">' + (g.phase === 'shell' || g.phase === 'boom' ? '💥 Đạn đang bay… / Vừa nổ!' : 'Lượt của ' + esc(turnPM ? turnPM.name : '') + ' — đợi tới lượt bạn') + '</div>';
      if (noTV(v)) { h += '<p class="center">Pháo của bạn: ❤️ ' + mc.hp + '/100 · 🌬️ Gió: ' + (!g.wind ? 'không gió' : (g.wind > 0 ? '→ ' + g.wind : '← ' + (-g.wind))) + '</p>'; h += cgFieldHTML(v, g); }
      else h += '<p class="center">Pháo của bạn: ❤️ ' + mc.hp + '/100 · Xem địa hình và gió trên TV để tính trước phát bắn của mình.</p>';
    }
    return h;
  }
  // Any other game (real-time pads and friends): the host's own seat
  // has no touch controls on this screen — say so plainly instead of
  // rendering dead buttons.
  return h + '<p class="center" style="margin:6px 0 0">Game hành động cần bàn phím hoặc điện thoại — quay lại sảnh rồi bấm “⌨️ Chơi bằng phím ngay trên máy này” là chơi được ngay trên máy này.</p>';
}
function seatCard(v, seat) {
  var p = playerOf(v, seat);
  if (!p) {
    var h = '<div class="seat"><div style="opacity:.45">' + blobSVG('orange', 'ngu', 84) + '</div>';
    h += '<div class="nm muted">P' + seat + ' · Trống</div>';
    if (seat >= 2 && (v.phase === 'lobby' || v.phase === 'choosing')) {
      h += '<button class="btn small orange" data-cmd="addBot" data-seat="' + seat + '">+ Máy</button>';
      var nLoc0 = 0; for (var li0 = 0; li0 < v.players.length; li0++) if (v.players[li0].local) nLoc0++;
      // Round 69: an ONLINE room has no keyboard seats on the
      // host's machine — that is the same-machine setup's
      // furniture, and it stays out of this lobby.
      if (nLoc0 < 4 && !noTV(v)) h += ' <button class="btn small blue" data-cmd="addLocal" data-seat="' + seat + '">+ Phím</button>';
    }
    return h + '</div>';
  }
  var h2 = '<div class="seat filled">';
  h2 += '<span class="blobbob">' + blobSVG(p.color, p.mood, 84) + '</span>';
  h2 += '<div class="nm">' + esc(p.name) + '</div>';
  h2 += '<div class="sc">P' + seat + ' · ' + fmt(p.score) + ' điểm</div>';
  if (p.type === 'bot') {
    h2 += '<div><span class="chip hot">MÁY · ' + esc(p.diffLabel) + '</span></div>';
    if (v.phase === 'lobby' || v.phase === 'choosing') {
      h2 += '<div style="margin-top:6px"><button class="btn small ghost" data-cmd="cycleBot" data-seat="' + seat + '">Đổi mức máy</button> ';
      h2 += '<button class="btn small ghost" data-cmd="removeBot" data-seat="' + seat + '">Xoá máy</button></div>';
    }
  } else if (p.local) {
    h2 += '<div><span class="chip cool">NGƯỜI CHƠI · BÀN PHÍM</span></div>';
    h2 += '<div class="small muted" style="margin-top:4px">' + esc(LK_SCHEME_SUMMARY[p.scheme || 0] || '') + '</div>';
    if (v.phase === 'lobby' || v.phase === 'choosing') {
      h2 += '<div style="margin-top:6px"><button class="btn small ghost" data-cmd="cycleScheme" data-seat="' + seat + '">Đổi bộ phím</button> ';
      h2 += '<button class="btn small ghost" data-cmd="removeBot" data-seat="' + seat + '">Xoá phím</button></div>';
    }
  } else if (p.hostSeat) {
    h2 += '<div><span class="chip hot">CHỦ PHÒNG · ĐANG CHƠI</span></div>';
    if (v.phase === 'lobby' || v.phase === 'choosing') {
      h2 += '<div style="margin-top:6px"><button class="btn small ghost" data-cmd="hostLeave">Rời ghế</button></div>';
    }
  } else {
    h2 += '<div><span class="chip cool">NGƯỜI CHƠI</span></div>';
  }
  return h2 + '</div>';
}
function hostHTML(v) {
  var h = topbarHTML(v, true);
  if ((v.phase === 'lobby' || v.phase === 'choosing') && v.guide) return h + guideHTML(v, true);
  if (v.phase === 'lobby' || v.phase === 'choosing') {
    h += '<div class="card"><div class="logo"><span class="word">nảy</span>' + blobSVG('blue', 'reo', 54) + blobSVG('pink', 'cuoi', 54) + '<span class="party"><span style="background:#4FA8E8">P</span><span style="background:#F77FB0">A</span><span style="background:#FFB35C">R</span><span style="background:#58C472">T</span><span style="background:#A78BFA">Y</span></span></div>';
    // Round 66: each setup's lobby leads with ITS OWN main
    // event. Online: the invite LINK is the way in, so it comes
    // first and the code shrinks to a footnote. Same-machine:
    // the code and link are side doors — small code, no link
    // row, the seats below are the lobby. TV: the giant code
    // IS the lobby, unchanged.
    var shareRow66 = '<p class="center" style="margin:10px 0 0">🔗 Link mời bạn bè: <input class="shareurl" id="shareLink" readonly value="' + esc((location.origin || (location.protocol + '//' + location.host)) + '/?code=' + v.code) + '"> <button class="btn small blue" data-cmd="copyLink">Sao chép link</button></p>';
    if (S.phoneMode) {
      h += '<p class="center tagline">🌐 Phòng online của bạn đã sẵn sàng — gửi link này cho bạn bè, họ mở trên máy của họ là vào chơi:</p>';
      h += shareRow66;
      h += '<p class="center" style="margin:12px 0 0">hoặc nhập mã phòng:</p>';
      h += '<div class="codeboxes mini">';
    } else if (S.kbRoom) {
      h += '<p class="center tagline">⌨️ Phòng chơi chung một máy — thêm người ở các thẻ ghế phía dưới, mỗi người một bộ phím riêng. Mã phòng (chỉ cần nếu có bạn muốn vào bằng điện thoại):</p>';
      h += '<div class="codeboxes mini">';
    } else if (S.mixRoom) {
      h += '<p class="center tagline">🔀 Phòng giao thoa — màn hình này là sân chung; thêm người bằng phím ở các thẻ ghế, bạn bè nhập mã trên điện thoại làm tay cầm, hoặc mở link dưới đây để chơi trên máy của họ:</p>';
      h += '<div class="codeboxes">';
    } else {
      h += '<p class="center tagline">Mở Nảy Party trên điện thoại, nhập mã phòng:</p>';
      h += '<div class="codeboxes">';
    }
    for (var i = 0; i < v.code.length; i++) h += '<div class="codebox">' + esc(v.code[i]) + '</div>';
    h += '</div>';
    if (!S.phoneMode && !S.kbRoom) h += shareRow66;
    // Round 74: the invite QR the lobby text has long promised
    // ("quét mã QR phía trên"). Drawn by paintQr() once the
    // vendored QR library lazily loads; the box only exists in
    // the TV and mix lobbies, where friends join from phones.
    if (!S.phoneMode && !S.kbRoom) h += '<div class="qrbox"><div class="qrimg" id="qrImg"></div><p class="center" style="margin:6px 0 0">📷 Quét mã này bằng camera điện thoại để vào phòng ngay</p></div>';
    var kbFreeT = 0, kbLocT = 0;
    for (var liT = 0; liT < v.players.length; liT++) if (v.players[liT].local) kbLocT++;
    if (kbLocT < 4) for (var fsT = 2; fsT <= 12; fsT++) if (!playerOf(v, fsT)) { kbFreeT = fsT; break; }
    var canKbT = !('ontouchstart' in window) || (window.matchMedia && matchMedia('(pointer:fine)').matches);
    // Round 64/66: the lobby tells each setup its own next step
    // (online and same-machine say it in their taglines above;
    // the TV lobby keeps its line here).
    if (!S.phoneMode && !S.kbRoom) h += '<p class="center baloo" style="margin:12px 0 0;font-size:17px">📺 Bạn bè ngồi cùng phòng: mở Nảy Party trên điện thoại, nhập mã 6 số ở trên là vào làm tay cầm.</p>';
    // Round 69: in an ONLINE room the creator already sits in a
    // seat as a player — the "host also plays" box (a TV-room
    // route into a seat) has no job here and leaves the lobby.
    if (!S.phoneMode) {
      h += '<div style="border:3px solid #58C472;border-radius:16px;padding:10px 12px;margin:12px 0 4px;background:rgba(88,196,114,.10)">';
      h += '<div class="center baloo" style="font-size:19px;margin-bottom:8px">🎮 Chủ phòng cũng chơi — chọn cách chơi của bạn</div>';
      h += '<p class="center" style="margin:0">';
      if (kbFreeT && canKbT) h += '<button class="btn green" data-cmd="hostPlayKb" data-seat="' + kbFreeT + '">⌨️ Chơi bằng bàn phím máy này</button> ';
      // Round 66: in a same-machine room the phone routes are a
      // different setup's furniture — they leave the box.
      if (!S.kbRoom) {
        h += '<button class="btn blue" data-cmd="hostPhone">📱 Chơi bằng điện thoại</button> ';
        if (!mySeatOf(v)) h += '<button class="btn ghost" data-cmd="hostJoinBtn">Ngồi vào ghế trên màn hình này</button>';
      }
      h += '</p>';
      if (S.phoneHelp && !S.kbRoom) h += '<p class="center" style="margin:8px 0 0">Mở Nảy Party trên điện thoại của bạn, nhập mã phòng <b>' + esc(v.code) + '</b> hoặc quét mã QR phía trên — bạn vào như một người chơi bình thường.</p>';
      h += '</div>';
    }
    h += '<div class="seats">';
    for (var s = 1; s <= 12; s++) h += seatCard(v, s);
    h += '</div>';
    // Round 92: who is watching (mid-match joiners, promoted at
    // match end — in the lobby they are simply members-to-be).
    if (v.spectators && v.spectators.length) {
      h += '<p class="center" style="margin-top:10px">';
      for (var spi = 0; spi < v.spectators.length; spi++) h += '<span class="chip cool">👀 ' + esc(v.spectators[spi].name) + ' đang xem — chơi từ ván sau</span> ';
      h += '</p>';
    }
    var humans = 0; for (var j = 0; j < v.players.length; j++) if (v.players[j].type === 'human') humans++;
    h += '<p class="center" style="margin-top:14px">';
    if (humans < 1) h += '<span class="chip hot">' + (noTV(v) ? 'Cần ít nhất 1 người chơi — gửi link mời bạn bè vào phòng' : (S.mixRoom ? 'Cần ít nhất 1 người chơi — thêm ghế phím ở thẻ ghế, hoặc bạn bè vào bằng mã/link ở trên' : (S.kbRoom ? 'Cần ít nhất 1 người chơi — thêm ghế phím ở các thẻ ghế phía dưới' : 'Cần ít nhất 1 người chơi (điện thoại hoặc bàn phím)'))) + '</span>';
    else if (v.players.length < 2) h += '<span class="chip hot">Thêm Máy hoặc rủ thêm bạn để đủ 2 người</span>';
    else h += '<span class="chip cool">Sẵn sàng! Chọn một game bên dưới để bắt đầu</span>';
    h += '</p>';
    h += '</div>';
    // Game chooser, grouped by category: versus games race for
    // placement points; co-op games score the whole team one tier.
    // In playlist mode the same cards become queue toggles instead of
    // one-tap starts, with numbered badges showing the queue order.
    function gameCard(gm) {
      // Seat-range lock (same pattern in both modes): a game whose
      // [min, max] excludes the current seat count shows WHY, and a
      // tap explains instead of mysteriously failing.
      var nP = v.players.length;
      var rangeTxt = (gm.min === gm.max ? gm.min : gm.min + '–' + gm.max) + ' người';
      var lockWhy = '';
      if (gm.min && nP < gm.min) lockWhy = '🔒 Cần ít nhất ' + gm.min + ' người chơi (đang có ' + nP + ')';
      else if (gm.max && nP > gm.max) lockWhy = '🔒 Tối đa ' + gm.max + ' người chơi (đang có ' + nP + ')';
      // Standard card anatomy (layout reference pass, Bloop-style):
      // name -> player-count meta right under the name -> one-line
      // rule -> controls -> status/scoring footer PINNED to the
      // bottom edge, so every card in a row is the same height and
      // the feet line up.
      var head = '<img class="cardart" loading="lazy" alt="" src="' + ART + 'card-' + gm.id + '.webp" onerror="this.remove()"><h3>' + esc(gm.name) + '</h3><p class="meta">' + rangeTxt + '</p><p>' + esc(gm.desc) + '</p>'
        + (GAME_CTL[gm.id] ? '<p class="small">' + GAME_CTL[gm.id] + '</p>' : '');
      if (S.plMode) {
        var qi = S.plQueue.indexOf(gm.id);
        return '<button class="gamecard' + (qi >= 0 ? ' plon' : '') + (lockWhy ? ' pllock' : '') + '" style="background:' + GCOLORS[gm.id] + '" data-cmd="plToggle" data-game="' + gm.id + '">'
          + (qi >= 0 ? '<span class="plbadge">' + (qi + 1) + '</span>' : '')
          + head
          + (lockWhy ? '<p class="small foot">' + lockWhy + '</p>' : '<p class="small foot">' + (qi >= 0 ? 'Đã chọn · chạm để bỏ khỏi hàng chờ' : 'Chạm để thêm vào hàng chờ') + '</p></button>');
      }
      if (lockWhy) {
        if (gm.min && nP < gm.min) {
          return '<button class="gamecard" style="background:' + GCOLORS[gm.id] + '" data-cmd="quickStart" data-game="' + gm.id + '">' + head + '<p class="small foot">▶ Thiếu ' + (gm.min - nP) + ' người — chạm để thêm Máy và chơi ngay</p></button>';
        }
        return '<button class="gamecard pllock" style="background:' + GCOLORS[gm.id] + '" data-cmd="startLocked" data-game="' + gm.id + '">' + head + '<p class="small foot">' + lockWhy + '</p></button>';
      }
      return '<button class="gamecard" style="background:' + GCOLORS[gm.id] + '" data-cmd="start" data-game="' + gm.id + '">' + head + '</button>';
    }
    // Playlist builder: arm the mode, tap cards to queue them, then
    // start the chain — or take a preset (random 5 / everything).
    h += '<div class="card center" style="margin-top:12px">';
    if (!S.plMode) {
      h += '<button class="btn purple" data-cmd="plMode">🔁 Chế độ liên hoàn</button>';
    } else {
      h += '<div class="baloo" style="font-size:21px">🔁 Chế độ liên hoàn</div>';
      h += '<p style="margin:6px 0">Chạm vào các game bên dưới để xếp hàng chờ · đã chọn ' + S.plQueue.length + ' game</p>';
      if (S.plQueue.length) {
        h += '<p class="small" style="margin:4px 0">';
        for (var qi2 = 0; qi2 < S.plQueue.length; qi2++) { var qm = gameMeta(v, S.plQueue[qi2]); h += '<span class="chip cool">' + (qi2 + 1) + '. ' + esc(qm ? qm.name : S.plQueue[qi2]) + '</span>'; }
        h += '</p>';
      }
      h += '<p style="margin:8px 0 0"><button class="btn green" data-cmd="plStart">▶ Chơi liên hoàn (' + S.plQueue.length + ' game)</button> ';
      h += '<button class="btn blue" data-cmd="plRandom">🎲 Ngẫu nhiên 5 game</button> ';
      h += '<button class="btn orange" data-cmd="plAll">🏆 Tất cả game</button> ';
      h += '<button class="btn ghost" data-cmd="plMode">Tắt liên hoàn</button></p>';
      // Round 100: PARTY_SIZES presets, forced to Bloop's values
      // [5, 8, 10] per user order — one tap fills the queue with
      // that many random seat-legal games (the free-form builder
      // above stays untouched).
      h += '<p class="small" style="margin:6px 0 0">Bộ ván nhanh: <button class="btn small ghost" data-cmd="plPreset" data-n="5">5 ván</button> <button class="btn small ghost" data-cmd="plPreset" data-n="8">8 ván</button> <button class="btn small ghost" data-cmd="plPreset" data-n="10">10 ván</button></p>';
    }
    h += '</div>';
    h += '<div class="cathead">🏆 Đấu với nhau</div><div class="games">';
    for (var k = 0; k < v.games.length; k++) if (v.games[k].cat !== 'coop') h += gameCard(v.games[k]);
    h += '</div>';
    h += '<div class="cathead">👥 Hợp tác</div><div class="games">';
    for (var k2 = 0; k2 < v.games.length; k2++) if (v.games[k2].cat === 'coop') h += gameCard(v.games[k2]);
    h += '</div>';
    return h;
  }
  if (v.phase === 'playing' && v.game) {
    h += scoreStrip(v);
    h += '<p style="text-align:right;margin:2px 0 0"><button class="btn small ghost" data-cmd="quitGame" title="Bỏ game đang chơi, về màn hình chọn game — điểm ván này không tính">Đổi game ✕</button></p>';
    h += '<div class="stage g-' + v.game.id + (isActionGame(v.game.id) ? ' neon-stage' : '') + '">' + hostStage(v) + '</div>';
    if (v.myView) h += mySeatHTML(v);
    return h;
  }
  if (v.phase === 'results') return h + resultsHTML(v, true);
  if (v.phase === 'podium') return h + podiumHTML(v, true);
  if (v.phase === 'final') return h + finalHTML(v, true);
  return h + '<div class="card center"><h2>Đang tải…</h2></div>';
}
function countdownHTML(g) {
  var title = g.id === 'ma-soi' ? 'Đêm ' + g.round : (g.id === 'ca-ngua' || g.id === 'tien-len') ? 'Bắt đầu nào!' : roundLabel(g) + (g.finalRound && !noX2(g.id) ? ' · VÒNG QUYẾT ĐỊNH ×2' : '');
  return '<div class="cdwrap"><div class="baloo" style="font-size:30px">' + title + '</div>'
    + (g.layoutName && g.layoutName !== 'Cổ điển' ? '<div class="baloo" style="font-size:21px;color:#FFC93D">🗺️ Bàn: ' + esc(g.layoutName) + '</div>' : '')
    + '<div class="cdnum" id="cdnum">3</div><div class="baloo" style="font-size:24px">Chuẩn bị…</div></div>';
}
// Shared client helpers for the two platformer games (wave 4): rect
// geometry in the arena's % space, stick-fighter pose + damage colour.
function rectStyle(r) { return 'left:' + PX(r.x) + '%;top:' + PY(r.y) + '%;width:' + (r.w / 32 * 100) + '%;height:' + (r.h / 18 * 100) + '%'; }
// Đá Bóng Đầu To maps its 38 x 19.2 space onto the wide field.
function rectStyleS(r) {
  return 'left:' + ((r.x + 19) / 38 * 100) + '%;top:' + ((r.y + 9.6) / 19.2 * 100) + '%;width:' + (r.w / 38 * 100) + '%;height:' + (r.h / 19.2 * 100) + '%';
}
function pctS(x, y) { return { l: (x + 19) / 38 * 100, t: (y + 9.6) / 19.2 * 100 }; }
function fightPose(b) {
  if (!b.alive || b.hit) return 'hit';
  if (b.hvy) return 'atkh';
  if (b.atk) return 'atk';
  if (!b.ground) return 'air';
  if (Math.abs(b.vx || 0) > 0.1) return 'run';
  return 'idle';
}
function dmgColor(d) { return d >= 100 ? '#FF5A3C' : d >= 50 ? '#FFC93D' : '#7BE0B8'; }
// Round 106: soccer goal banner/line builders, shared by the
// full stage render and the phase-aware partial render.
function soccerBannerText(g) { return (g.goalInfo.golden ? '🌟 BÀN VÀNG! ' : 'GÔÔÔL! ') + (g.goalInfo.team === 'do' ? '🔴' : '🔵') + (g.goalInfo.double ? ' ×2' : ''); }
function soccerLineHTML(v, g) { var gp8 = g.goalInfo.by ? playerOf(v, g.goalInfo.by) : null; return (gp8 ? esc(gp8.name) + (g.goalInfo.ownGoal ? ' đá phản lưới nhà! 😱' : ' ghi bàn!') : 'Vào rồi!') + (g.goalInfo.header ? ' ⚽💥 ĐÁNH ĐẦU!' : '') + (g.goalInfo.double ? ' Bàn thắng tính ĐÔI!' : ''); }
function hostStage(v) {
  var g = v.game;
  if (g.phase === 'countdown') return countdownHTML(g);
  var h = '<h2>' + esc(g.name) + (g.id === 'ma-soi' ? ' · Đêm ' + (g.night || g.round) : (g.id === 'ca-ngua' || g.id === 'tien-len') ? '' : ' · ' + roundLabel(g) + (g.finalRound && !noX2(g.id) ? ' · ×2' : '')) + '</h2>';
  var t = serverNow();
  if (g.id === 'do-vui') {
    if (g.phase === 'question' || g.phase === 'reveal') {
      h += '<div class="baloo" style="font-size:30px">' + esc(g.question) + (g.double ? ' <span class="chip hot" style="font-size:19px;vertical-align:middle">⭐ ĐIỂM ×2</span>' : '') + '</div>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - DUR['do-vui']) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
      var dist = null, distMax = 1;
      if (g.phase === 'reveal' && g.reveal && g.reveal.choices) {
        dist = [0, 0, 0, 0];
        for (var dSeat in g.reveal.choices) { var dCh = g.reveal.choices[dSeat]; if (dCh != null && dist[dCh] != null) dist[dCh] += 1; }
        for (var dI = 0; dI < 4; dI++) if (dist[dI] > distMax) distMax = dist[dI];
      }
      h += '<div class="optgrid">';
      for (var a = 0; a < 4; a++) {
        var cls = 'opt qopt q' + a;
        if (g.phase === 'reveal' && g.reveal) cls += (a === g.reveal.correct ? ' right' : ' dim');
        h += '<div class="' + cls + '"><span class="qsh">' + QSHAPES[a] + '</span>' + LETTERS[a] + '. ' + esc(g.options[a]) + (dist ? '<span class="qcnt">' + dist[a] + ' người</span><i class="qbar" style="width:' + Math.round(dist[a] / distMax * 100) + '%"></i>' : '') + '</div>';
      }
      h += '</div>';
      if (g.phase === 'question') {
        h += '<div class="scorebar">';
        var qc91 = pickedCount(g, v, 'answered', false);
        h += '<span class="scorechip">✋ ' + qc91.n + '/' + qc91.tot + ' đã trả lời</span>';
        for (var b = 0; b < v.players.length; b++) { var q = v.players[b]; h += '<span class="scorechip">' + blobSVG(q.color, q.mood, 28) + ' ' + esc(q.name) + ' ' + (g.answered && g.answered[q.seat] ? '✓' : '…') + '</span>'; }
        h += '</div>';
      } else if (g.reveal) {
        // Rank movement since the previous question: previous totals
        // are the current totals minus this question's gains.
        var prevRank = {};
        var prevArr = v.standings.slice().sort(function (s1, s2) { return ((g.points[s2] || 0) - (g.reveal.points[s2] || 0)) - ((g.points[s1] || 0) - (g.reveal.points[s1] || 0)); });
        for (var pI = 0; pI < prevArr.length; pI++) prevRank[prevArr[pI]] = pI;
        h += '<div class="rows">';
        for (var c = 0; c < v.standings.length; c++) { var rp = playerOf(v, v.standings[c]); var pts = g.reveal.points[rp.seat] || 0; var stk = g.reveal.streaks[rp.seat] || 0; var dRank = (prevRank[rp.seat] != null ? prevRank[rp.seat] : c) - c; var dHtml = dRank > 0 ? '<span class="delta up">▲' + dRank + '</span>' : (dRank < 0 ? '<span class="delta down">▼' + (-dRank) + '</span>' : '<span class="delta">–</span>'); h += '<div class="rrow">' + dHtml + blobSVG(rp.color, rp.mood, 34) + ' ' + esc(rp.name) + (stk >= 2 ? '<span class="chip hot">Chuỗi đúng ×' + stk + '</span>' : '') + '<span class="pts">' + (pts > 0 ? '+' : '') + fmt(pts) + '</span></div>'; }
        h += '</div>';
      }
    }
  } else if (g.id === 'day-ra') {
    if (g.phase === 'arena') {
      h += '<div class="baloo" style="font-size:25px">Đẩy hết đối thủ ra khỏi vòng tròn! Sàn đang thu hẹp dần…</div>';
      h += '<div class="afield" id="afield"><div class="aring dynring" id="aring" style="transform:translate(-50%,-50%) scale(' + (g.arenaR * 25 / 300) + ')"></div>' + (g.pillar ? '<div class="apillar" style="width:14.4%"></div>' : '') + '' + '<div class="ko-banner" id="kobanner"><div class="ko-txt">K.O.!</div><div><span class="ko-sub" id="kosub"></span></div></div>';
      for (var aI = 0; aI < v.players.length; aI++) { var ap = v.players[aI]; h += '<div class="ablob" id="ablob-' + ap.seat + '" style="left:50%;top:50%;color:' + COLORS[ap.color] + '">' + blobArt(ap.color, 62) + '<div class="aname">' + esc(ap.name) + '</div><div class="alives" id="alives-' + ap.seat + '"></div></div>'; }
      h += '</div>';

    }
  } else if (g.id === 'ne-dan') {
    if (g.phase === 'dodge') {
      h += '<div class="baloo" style="font-size:25px">Né laze! Tia ĐỎ thấp: NHẢY qua · Tia TÍM cao: đứng yên dưới đất</div>';
      h += '<div class="afield" id="afield"><div class="aring dynring" id="aring" style="transform:translate(-50%,-50%) scale(' + (g.arenaR * 25 / 300) + ')"></div>' + (g.pillar ? '<div class="apillar" style="width:14.4%"></div>' : '') + '<div class="stormchip" id="stormChip" style="display:none">🌩️ BÃO LAZE!</div><div class="adodgestar" id="adodgestar" style="display:none">⭐</div>' + '<div class="ko-banner" id="kobanner"><div class="ko-txt">K.O.!</div><div><span class="ko-sub" id="kosub"></span></div></div>';
      for (var dI = 0; dI < v.players.length; dI++) { var dp = v.players[dI]; h += '<div class="ablob" id="ablob-' + dp.seat + '" style="left:50%;top:50%;color:' + COLORS[dp.color] + '">' + blobArt(dp.color, 62) + '<div class="aname">' + esc(dp.name) + '</div><div class="alives" id="alives-' + dp.seat + '"></div></div>'; }
      h += '</div>';

    }
  } else if (g.id === 'cuop-sao') {
    if (g.phase === 'steal') {
      h += '<div class="baloo" style="font-size:25px">Nhặt sao vàng, xô đối thủ cho rơi sao! Sao lớn = 3 sao thường</div>';
      h += '<div class="afield" id="afield"><div class="aring" id="aring"></div><div class="stormchip" id="stealStormChip" style="display:none">🌟 MƯA SAO!</div>';
      for (var aI2 = 0; aI2 < v.players.length; aI2++) { var ap2 = v.players[aI2]; h += '<div class="ablob" id="ablob-' + ap2.seat + '" style="left:50%;top:50%;color:' + COLORS[ap2.color] + '">' + blobArt(ap2.color, 62) + '<div class="aname">' + esc(ap2.name) + '</div></div>'; }
      h += '</div>';
      h += '<div class="scorebar">';
      for (var bI = 0; bI < v.players.length; bI++) { var bp = v.players[bI]; h += '<span class="scorechip">' + orbSVG(bp.color, 26) + ' ' + esc(bp.name) + ' · ★ <span id="bankn-' + bp.seat + '">' + (g.banked ? (g.banked[bp.seat] || 0) : 0) + '</span></span>'; }
      h += '</div>';
    }
  } else if (g.id === 'giu-vuong-mien') {
    if (g.phase === 'crown') {
      h += '<div class="baloo" style="font-size:25px">Giành vương miện và giữ càng lâu càng tốt! Bị xô là rơi vương miện</div>';
      h += '<div class="afield" id="afield"><div class="aring" id="aring"></div><div class="acrown" id="acrown" style="left:50%;top:50%"><img class="crownimg" alt="" width="60" height="60" src="' + ART + 'sprite-crown.webp" onerror="this.remove()"></div>';
      for (var cI3 = 0; cI3 < v.players.length; cI3++) { var cp3 = v.players[cI3]; h += '<div class="ablob" id="ablob-' + cp3.seat + '" style="left:50%;top:50%;color:' + COLORS[cp3.color] + '">' + blobArt(cp3.color, 62) + '<div class="aname">' + esc(cp3.name) + '</div></div>'; }
      h += '</div>';
      h += '<div class="scorebar">';
      h += '<span class="scorechip" id="rushChip" style="display:none;background:#E84393;color:#fff">🔥 RUSH — ĐIỂM ×2!</span>';
      for (var hI = 0; hI < v.players.length; hI++) { var hp = v.players[hI]; h += '<span class="scorechip">' + orbSVG(hp.color, 26) + ' ' + esc(hp.name) + ' · 👑 <span id="holdn-' + hp.seat + '">' + (g.hold ? (g.hold[hp.seat] || 0) : 0) + '</span></span>'; }
      h += '</div>';
    }
  } else if (g.id === 'chung-mot-than') {
    if (g.phase === 'shared') {
      h += '<div class="scorebar"><span class="scorechip">⭐ Sao: <b id="checkn">' + (g.checks || 0) + '</b>/15</span><span class="scorechip">Tim đội: <b id="teamhearts">' + '❤'.repeat(Math.max(0, g.hearts || 0)) + '</b></span><span class="scorechip" id="swapChip" style="display:none;background:#7C4DFF;color:#fff">🔄 ĐỔI CHÂN!</span><span class="scorechip" id="crashChip" style="display:none;background:#D43A2F;color:#fff"></span>';
      var dirNames = { u: '▲ Lên', r: '▶ Phải', d: '▼ Xuống', l: '◀ Trái' };
      var dirKeys = ['u', 'r', 'd', 'l'];
      for (var oI = 0; oI < 4; oI++) { var op = g.owners ? playerOf(v, g.owners[dirKeys[oI]]) : null; if (op) h += '<span class="scorechip">' + dirNames[dirKeys[oI]] + ': ' + esc(op.name) + '</span>'; }
      h += '</div>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - 90000) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
      h += '<div class="afield" id="afield"><div class="aring" style="width:95%;height:91.1%"></div>';
      if (g.walls) for (var wI = 0; wI < g.walls.length; wI++) h += '<div class="ablock hedge" style="' + rectStyle(g.walls[wI]) + '"></div>';
      if (g.star) h += '<div class="astar gold" id="cstar" style="left:' + PX(g.star.x) + '%;top:' + PY(g.star.y) + '%"><img class="starimg" alt="" src="' + ART + 'sprite-star.webp" onerror="this.remove()"></div>';
      h += '<div class="ablob" id="sharedblob" style="left:50%;top:50%">' + sharedOrbSVG(v, 66) + '<div class="aname">CẢ ĐỘI</div></div>';
      h += '</div>';
    }
  } else if (g.id === 'day-hop') {
    if (g.phase === 'box') {
      h += '<div class="scorebar"><span class="scorechip">📦 Đã giao: <b id="delivn">' + (g.deliveries || 0) + '</b> hộp</span><span class="scorechip">Mê cung ' + ((g.layout || 0) + 1) + '/' + (g.layoutCount || 3) + '</span><span class="scorechip" id="parChip" style="display:none;background:#B7791F;color:#fff">⚡ NHANH HƠN PAR! +50</span><span class="scorechip" id="stuckChip" style="display:none;background:#C0392B;color:#fff">📦 Thùng kẹt góc! Cả đội giữ X để đặt lại (−10 giây)</span><span class="scorechip" id="resetChip" style="display:none">↩️ Đã đặt lại thùng (−10 giây)</span></div>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 75000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
      h += '<div class="afield" id="afield">';
      if (g.goal) h += '<div class="agoal" style="' + rectStyle(g.goal) + '">ĐÍCH</div>';
      if (g.walls) for (var wI = 0; wI < g.walls.length; wI++) { var wl = g.walls[wI]; h += '<div class="awallseg" style="' + rectStyle(wl) + '"></div>'; }
      h += '<div class="acrate" id="acrate" style="left:50%;top:50%">📦</div>';
      for (var pI3 = 0; pI3 < v.players.length; pI3++) { var pp3 = v.players[pI3]; h += '<div class="ablob" id="ablob-' + pp3.seat + '" style="left:50%;top:50%;color:' + COLORS[pp3.color] + '">' + blobArt(pp3.color, 58) + '<div class="aname">' + esc(pp3.name) + '</div></div>'; }
      h += '</div>';
    }
  } else if (g.id === 'cheo-thuyen') {
    if (g.phase === 'row') {
      h += '<div class="baloo" style="font-size:25px">Cả đội chèo theo nhịp — bấm đúng nhịp vàng mới tiến!</div>';
      h += '<div class="scorebar"><span class="scorechip">🚣 Đã đi: <b id="rowdist">' + Math.round(g.distance || 0) + '</b>/' + (g.course || 400) + ' m</span><span class="scorechip">Nhịp <b id="rowbeat">' + (g.beat || 1) + '</b>/' + (g.beats || 45) + '</span><span class="scorechip" id="syncChip" style="display:none;background:#B7791F;color:#fff">✨ ĐỒNG BỘ ×1.5!</span><span class="scorechip" id="sprintChip" style="display:none;background:#0E7490;color:#fff">🏁 NƯỚC RÚT — nhịp dễ trúng hơn!</span></div>';
      h += '<div class="racebar"><i id="rowprog" style="background:#38BDF8;width:0%"></i><b>Tiến độ về đích</b></div>';
      h += '<div class="water"><div class="beating" id="beating"></div><div class="aboat" id="aboat" style="left:5%"><img class="boatimg" alt="" style="height:115px;width:auto" src="' + ART + 'sprite-boat.webp" onerror="this.remove()"></div><div class="buoy">🏁</div></div>';
      h += '<div class="tbar"><i data-start="' + g.rowStart + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
      h += '<div class="scorebar">';
      for (var rI3 = 0; rI3 < v.players.length; rI3++) { var rp3 = v.players[rI3]; h += '<span class="scorechip">' + orbSVG(rp3.color, 26) + ' ' + esc(rp3.name) + ' · trúng nhịp <span id="rowhit-' + rp3.seat + '">' + (g.hits ? (g.hits[rp3.seat] || 0) : 0) + '</span></span>'; }
      h += '</div>';
    }
  } else if (g.id === 'xe-tank') {
    if (g.phase === 'tank') {
      h += '<div class="baloo" style="font-size:25px">Lái xe tăng, bắn hạ đối thủ! Núp sau thùng chắn — đạn không xuyên qua được</div>';
      h += '<div class="afield" id="afield"><div class="aframe" style="left:2.5%;top:4.44%;width:95%;height:91.11%"></div><div class="ko-banner" id="kobanner"><div class="ko-txt">K.O.!</div><div><span class="ko-sub" id="kosub"></span></div></div>';
      if (g.blocks) for (var kI = 0; kI < g.blocks.length; kI++) { var kb = g.blocks[kI]; h += '<div class="ablock' + (kb.soft ? ' soft' : '') + '" style="' + rectStyle(kb) + '"></div>'; }
      for (var tI2 = 0; tI2 < v.players.length; tI2++) { var tp2 = v.players[tI2]; var fc = g.facing ? g.facing[tp2.seat] : null; var deg = fc ? Math.round(Math.atan2(fc.y, fc.x) * 180 / Math.PI) : 0; h += '<div class="ablob" id="ablob-' + tp2.seat + '" style="left:50%;top:50%;color:' + COLORS[tp2.color] + '"><span class="orbwrap"><span class="tankrot" id="barrel-' + tp2.seat + '" style="transform:rotate(' + deg + 'deg)">' + tankSVG(tp2.color, 62) + '</span></span><div class="aname">' + esc(tp2.name) + '</div><div class="alives" id="alives-' + tp2.seat + '"></div></div>'; }
      h += '</div>';
    }
  } else if (g.id === 'dat-bom') {
    if (g.phase === 'bomber') {
      h += '<div class="baloo" style="font-size:25px">Đặt bom phá tường gỗ, thổi bay đối thủ! Né xa vụ nổ chữ thập</div>';
      h += '<div class="afield" id="afield">';
      if (g.hard) for (var hI2 = 0; hI2 < g.hard.length; hI2++) h += '<div class="bhard" style="left:' + (g.hard[hI2][0] * 6.25 + 3.125) + '%;top:' + (g.hard[hI2][1] * 11.1111) + '%;width:6.25%;height:11.1111%"></div>';
      if (g.soft) for (var sI4 = 0; sI4 < g.soft.length; sI4++) h += '<div class="bsoft" id="bsoft-' + g.soft[sI4][0] + ',' + g.soft[sI4][1] + '" style="left:' + (g.soft[sI4][0] * 6.25 + 3.125) + '%;top:' + (g.soft[sI4][1] * 11.1111) + '%;width:6.25%;height:11.1111%"></div>';
      for (var bI4 = 0; bI4 < v.players.length; bI4++) { var bp4 = v.players[bI4]; h += '<div class="ablob" id="ablob-' + bp4.seat + '" style="left:50%;top:50%;color:' + COLORS[bp4.color] + '">' + blobArt(bp4.color, 56) + '<div class="aname">' + esc(bp4.name) + '</div><div class="alives" id="alives-' + bp4.seat + '"></div></div>'; }
      h += '</div>';
    }
  } else if (g.id === 'thu-thanh') {
    if (g.phase === 'defend') {
      h += '<div class="scorebar"><span class="scorechip">💎 Pha lê: <b id="crystalhp">' + (g.crystal ? g.crystal.hp : 10) + '</b>/10</span><span class="scorechip">🟢 Đã hạ: <b id="killn">' + (g.kills || 0) + '</b> slime</span><span class="scorechip">🌊 Đợt <b id="waven">' + (g.wave || 1) + '</b>/6 · <span id="wavename">' + esc(g.waveName || '') + '</span></span><span class="scorechip" style="background:#B7791F;color:#fff">💰 Xu chung: <b id="xun">' + (g.xu || 0) + '</b></span></div>';
      h += '<div class="afield" id="afield"><div class="aring" style="width:95%;height:91.1%"></div>';
      (g.pads || []).forEach(function (pd, pdi) { var ic = pd.type === 'cannon' ? '💥' : pd.type === 'ice' ? '❄️' : '🔫'; h += '<div class="apad" id="apad-' + pdi + '" style="left:' + ((pd.x + 16) / 32 * 100) + '%;top:' + ((pd.y + 9.6) / 19.2 * 100) + '%">' + ic + '<span class="apadlv" id="apadlv-' + pdi + '"></span></div>'; });
      h += '<div class="acrystal"><img class="crysimg" alt="" style="height:64px;width:auto" src="' + ART + 'sprite-crystal.webp" onerror="this.remove()"><div class="chp" id="crystalhearts">' + (g.crystal ? '❤'.repeat(Math.max(0, g.crystal.hp)) : '') + '</div></div>';
      for (var dI4 = 0; dI4 < v.players.length; dI4++) { var dp4 = v.players[dI4]; var fc2 = g.facing ? g.facing[dp4.seat] : null; var deg2 = fc2 ? Math.round(Math.atan2(fc2.y, fc2.x) * 180 / Math.PI) : 0; h += '<div class="ablob" id="ablob-' + dp4.seat + '" style="left:50%;top:50%;color:' + COLORS[dp4.color] + '"><span class="orbwrap">' + blobArt(dp4.color, 62) + '<span class="abarrel" id="barrel-' + dp4.seat + '" style="transform:rotate(' + deg2 + 'deg)"></span></span><div class="aname">' + esc(dp4.name) + '</div></div>'; }
      h += '</div>';
    }
  } else if (g.id === 'nguoi-que') {
    if (g.phase === 'fight') {
      h += '<div class="afield" id="afield">';
      (g.platforms || []).forEach(function (pf) { h += '<div class="fplat' + (pf.oneWay ? ' oneway' : '') + '" style="' + rectStyle(pf) + '"></div>'; });
      for (var fI = 0; fI < v.players.length; fI++) {
        var fp = v.players[fI]; var fb = g.blobs[fp.seat];
        h += '<div class="ablob" id="ablob-' + fp.seat + '" style="left:' + PX(fb.x) + '%;top:' + PY(fb.y) + '%;color:' + COLORS[fp.color] + '">'
          + '<div class="admg" id="dmg-' + fp.seat + '" style="color:' + dmgColor(fb.dmg || 0) + '">' + (fb.dmg || 0) + '%</div>'
          + '<span id="fig-' + fp.seat + '">' + stickSVG(fp.color, fightPose(fb), fb.face) + '</span><span class="ahand" id="ahand-' + fp.seat + '"></span>'
          + '<div class="alives" id="alives-' + fp.seat + '">' + '♥'.repeat(Math.max(0, fb.lives)) + '</div>'
          + '<div class="aname">' + esc(fp.name) + '</div></div>';
      }
      h += '</div>';
    }
  } else if (g.id === 'den-lua-nuoc') {
    if (g.phase === 'temple') {
      h += '<div class="scorebar"><span class="scorechip">🔥 Ngọc lửa: <b id="gemlua">' + (g.gemCount ? g.gemCount.lua : 0) + '</b>/5</span><span class="scorechip">💧 Ngọc nước: <b id="gemnuoc">' + (g.gemCount ? g.gemCount.nuoc : 0) + '</b>/5</span><span class="scorechip">Tim đội: <b id="temphearts">' + '❤'.repeat(Math.max(0, g.hearts || 0)) + '</b></span></div>';
      h += '<div class="afield" id="afield">';
      (g.solids || []).forEach(function (s) { h += '<div class="tbrick" style="' + rectStyle(s) + '"></div>'; });
      (g.pools || []).forEach(function (pl) { h += '<div class="tpool ' + pl.kind + '" style="' + rectStyle(pl) + '"></div>'; });
      (g.buttons || []).forEach(function (bt) { h += '<div class="tbtn" style="' + rectStyle(bt) + '"></div>'; });
      if (g.doors) { h += '<div class="tdoor lua" style="' + rectStyle(g.doors.lua) + '"></div>'; h += '<div class="tdoor nuoc" style="' + rectStyle(g.doors.nuoc) + '"></div>'; }
      (g.gates || []).forEach(function (gt, gi) { h += '<div class="tgate' + (g.gateOpen ? ' open' : '') + '" id="gate-' + gi + '" style="' + rectStyle(gt) + '"></div>'; });
      (g.gems || []).forEach(function (gm) { h += '<div class="tgem ' + gm.el + (gm.taken ? ' taken' : '') + '" id="tgem-' + gm.id + '" style="left:' + PX(gm.x) + '%;top:' + PY(gm.y) + '%"><i></i></div>'; });
      if (g.crateT) h += '<div class="acrate tcrate" id="acrateT" style="left:' + PX(g.crateT.x) + '%;top:' + PY(g.crateT.y) + '%">📦</div>';
      for (var tI = 0; tI < v.players.length; tI++) {
        var tp = v.players[tI]; var tc = g.chars[tp.seat];
        if (!tc) continue;
        h += '<div class="achar' + (tc.home ? ' home' : '') + '" id="achar-' + tp.seat + '" style="left:' + PX(tc.x) + '%;top:' + PY(tc.y) + '%">' + charSVG(tc.el, tp.color) + '<div class="aname">' + esc(tp.name) + '</div></div>';
      }
      h += '</div>';
    }
  } else if (g.id === 'ma-soi') {
    var deadRole = {};
    if (g.deadList) for (var dL = 0; dL < g.deadList.length; dL++) deadRole[g.deadList[dL].seat] = g.deadList[dL].role;
    var wbanner = { night: '🌙 ĐÊM ' + (g.night || 1) + ' — LÀNG ĐANG NGỦ…', dawn: '☀️ BÌNH MINH ĐÊM ' + (g.night || 1), hunterShot: '🏹 PHÁT BẮN CUỐI CÙNG CỦA THỢ SĂN!', discuss: '🗣️ BÀN LUẬN — AI LÀ SÓI?', vote: '🗳️ BỎ PHIẾU TREO CỔ', execute: '⚖️ KẾT QUẢ BỎ PHIẾU', wolfEnd: '🏁 TRỜI SÁNG HẲN — KẾT THÚC!' };
    h += '<div class="center baloo" style="font-size:27px">' + (wbanner[g.phase] || '') + '</div>';
    var wNight = g.phase === 'night';
    var wEmb = { night: '🌙', dawn: '🌅', hunterShot: '🏹', discuss: '🗣️', vote: '🗳️', execute: '⚖️', wolfEnd: '🏁' }[g.phase] || '🐺';
    var wTxt = { night: 'Cả làng đang ngủ…', dawn: 'Trời sáng rồi!', hunterShot: 'Thợ Săn đang nhắm bắn…', discuss: 'Ai là sói trong làng?', vote: 'Làng treo cổ ai?', execute: 'Kết quả bỏ phiếu', wolfEnd: (g.winner === 'soi' ? '🐺 Bầy sói thắng!' : '🎉 Dân làng thắng!') }[g.phase] || '';
    h += '<div class="wolfscene' + (wNight ? '' : ' day') + '"><div class="worb"></div><i class="wpine" style="left:0.5%;height:128px"></i><i class="wpine" style="left:7%;height:96px"></i><i class="wpine" style="right:7%;height:104px"></i><i class="wpine" style="right:0.5%;height:136px"></i><div class="whouses">'
      + '<div class="whouse" style="height:64px"></div><div class="whouse" style="height:84px"></div><div class="whouse" style="height:56px"></div><div class="whouse" style="height:78px"></div><div class="whouse" style="height:62px"></div><div class="whouse" style="height:88px"></div><div class="whouse" style="height:58px"></div></div>'
      + '<div class="wcenter"><div class="wemblem">' + wEmb + '</div><div><span class="wctext">' + wTxt + '</span></div></div>';
    var nW = v.players.length;
    for (var wS = 0; wS < nW; wS++) {
      var wp2 = v.players[wS];
      var aliveW = !g.aliveMap || g.aliveMap[wp2.seat];
      var angW = (-90 + wS * 360 / nW) * Math.PI / 180;
      var wx = 50 + 43 * Math.cos(angW), wy = 47 + 34 * Math.sin(angW);
      var roleW = deadRole[wp2.seat] || (g.phase === 'wolfEnd' && g.roles ? g.roles[wp2.seat] : null);
      h += '<div class="wseat' + (aliveW ? '' : ' dead') + '" style="left:' + wx.toFixed(1) + '%;top:' + wy.toFixed(1) + '%">'
        + '<div class="wava">' + blobSVG(wp2.color, aliveW ? wp2.mood : 'buon', 44) + '</div>' + (roleW && WOLF_ART[roleW] ? '<img class="wseatport" alt="" src="' + ART + WOLF_ART[roleW] + '.webp" onerror="this.remove()">' : '')
        + '<div class="wname">' + esc(wp2.name) + '</div><div>';
      if (!aliveW) h += '<span class="wstat role">💀 ' + (WOLF_ROLE_NAMES[roleW] || 'Đã chết') + '</span>';
      else if (g.phase === 'night') h += '<span class="wstat">😴 đang ngủ</span>';
      else if (g.phase === 'vote') h += '<span class="wstat">' + (g.voted && g.voted[wp2.seat] ? '✓ đã bỏ phiếu' : 'đang nghĩ…') + '</span>';
      else if (g.phase === 'wolfEnd' && roleW) h += '<span class="wstat role">' + (WOLF_ROLE_NAMES[roleW] || '') + '</span>';
      else h += '<span class="wstat">còn sống</span>';
      h += '</div></div>';
    }
    h += '</div>';
    if (g.lastShot && g.lastShot.night === (g.night || 1) - 1 && (g.phase === 'night' || g.phase === 'dawn')) { var lsb2 = playerOf(v, g.lastShot.by); var lst2 = g.lastShot.target ? playerOf(v, g.lastShot.target) : null; h += '<div class="center baloo" style="font-size:21px">🏹 Thợ Săn ' + esc(lsb2 ? lsb2.name : '') + (lst2 ? ' đã bắn ' + esc(lst2.name) + ' — đó là ' + (WOLF_ROLE_NAMES[g.lastShot.role] || '') + '!' : ' đã không bắn ai.') + '</div>'; }
    if (g.phase === 'night') {
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 45000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
      h += '<p class="center">Sói đang săn mồi · Bảo Vệ đang canh giữ · Tiên Tri đang soi · Phù Thủy đang cân nhắc hai lọ thuốc — tất cả đều bí mật!</p>';
      if (v.locals && v.locals.length) h += '<p class="center" style="font-size:17px">⌨️ Ghế bàn phím: xem vai và chọn người ngay trong panel ở góc của bạn (phím nào đã ghi sẵn trong panel). Panel viền vàng = chờ bạn chọn.</p>';
    } else if (g.phase === 'dawn') {
      if (g.dawnDeaths && g.dawnDeaths.length) {
        h += '<div class="baloo center" style="font-size:24px">Đêm qua, làng đã mất:</div><div class="rows">';
        for (var dI = 0; dI < g.dawnDeaths.length; dI++) { var dd = g.dawnDeaths[dI]; var dp5 = playerOf(v, dd.seat); if (dp5) h += '<div class="rrow">' + blobSVG(dp5.color, 'buon', 34) + (WOLF_ART[dd.role] ? ' <img class="rrowport" alt="" src="' + ART + WOLF_ART[dd.role] + '.webp" onerror="this.remove()">' : '') + ' ' + esc(dp5.name) + '<span class="chip hot">' + (WOLF_ROLE_NAMES[dd.role] || '') + '</span><span class="muted">' + (dd.role === 'soi' ? 'Một con sói đã gục ngã!' : 'Một người vô tội ra đi…') + '</span></div>'; }
        h += '</div>';
      } else {
        h += '<div class="baloo center" style="font-size:25px">🌿 Một đêm yên bình — không ai phải ra đi!</div>';
      }
    } else if (g.phase === 'hunterShot') {
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 20000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
      var hsp = g.hunterSeat ? playerOf(v, g.hunterSeat) : null;
      h += '<div class="center baloo" style="font-size:25px">🏹 ' + esc(hsp ? hsp.name : '') + ' là THỢ SĂN — trước khi ngã xuống, hãy chọn một người để bắn cùng!</div>';
    } else if (g.phase === 'discuss') {
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 60000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
      if (g.lastShot && g.lastShot.night === g.night) { var lsb = playerOf(v, g.lastShot.by); var lst = g.lastShot.target ? playerOf(v, g.lastShot.target) : null; h += '<div class="center baloo" style="font-size:21px">🏹 Thợ Săn ' + esc(lsb ? lsb.name : '') + (lst ? ' đã bắn ' + esc(lst.name) + ' — đó là ' + (WOLF_ROLE_NAMES[g.lastShot.role] || '') + '!' : ' đã không bắn ai.') + '</div>'; }
      h += '<div class="chatbox"><div class="baloo" style="font-size:21px">💬 BÀN LUẬN — ai là sói?</div>';
      if (g.chatLog && g.chatLog.length) { for (var cI7 = Math.max(0, g.chatLog.length - 10); cI7 < g.chatLog.length; cI7++) { var cp7 = playerOf(v, g.chatLog[cI7].seat); h += '<div class="chatrow">' + blobSVG(cp7 ? cp7.color : 'blue', 'cuoi', 26) + ' <b>' + esc(cp7 ? cp7.name : '') + ':</b> ' + esc(g.chatLog[cI7].text) + '</div>'; } }
      else h += '<p class="center" style="margin:6px 0">Tin nhắn bàn luận sẽ hiện tại đây — gõ trên điện thoại của bạn hoặc ngay trong panel bàn phím của ghế mình.</p>';
      h += '</div>';
    } else if (g.phase === 'vote') {
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 30000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
      h += '<div class="scorebar">';
      var vc91 = pickedCount(g, v, 'voted', true);
      h += '<span class="scorechip">⚖️ ' + vc91.n + '/' + vc91.tot + ' đã bỏ phiếu</span>';
      for (var vI4 = 0; vI4 < v.players.length; vI4++) { var vp5 = v.players[vI4]; var isDead = g.aliveMap && !g.aliveMap[vp5.seat]; h += '<span class="scorechip">' + blobSVG(vp5.color, vp5.mood, 28) + ' ' + esc(vp5.name) + ' ' + (isDead ? '💀' : (g.voted && g.voted[vp5.seat] ? 'đã bỏ phiếu ✓' : 'đang nghĩ…')) + '</span>'; }
      h += '</div>';
      if (v.locals && v.locals.length) h += '<p class="center" style="font-size:17px;margin-top:6px">⌨️ Ghế bàn phím: bỏ phiếu trong panel góc của mình (phím nào đã ghi sẵn trong panel). Panel viền vàng = chờ bạn chọn.</p>';
    } else if (g.phase === 'execute' || g.phase === 'wolfEnd') {
      if (g.exec) {
        if (g.exec.seat) { var ep2 = playerOf(v, g.exec.seat); h += '<div class="center baloo" style="font-size:26px">Làng đã treo cổ ' + (WOLF_ART[g.exec.role] ? '<img class="rrowport" alt="" src="' + ART + WOLF_ART[g.exec.role] + '.webp" onerror="this.remove()"> ' : '') + esc(ep2 ? ep2.name : '') + ' — đó là ' + (WOLF_ROLE_NAMES[g.exec.role] || '') + '!</div>'; }
        else h += '<div class="center baloo" style="font-size:25px">Phiếu hoà hoặc chưa đủ — hôm nay không ai bị treo cổ.</div>';
      }
      if (g.voteTally) {
        h += '<div class="rows">';
        for (var tSeat in g.voteTally) { var tp5 = playerOf(v, +tSeat); if (tp5) h += '<div class="rrow">' + blobSVG(tp5.color, tp5.mood, 30) + ' ' + esc(tp5.name) + '<span class="pts">' + g.voteTally[tSeat] + ' phiếu</span></div>'; }
        h += '</div>';
      }
    }
    if (g.phase === 'wolfEnd') {
      h += '<div class="center baloo" style="font-size:30px">' + (g.winner === 'soi' ? '🐺 BẦY SÓI THẮNG! Làng đã bị sói ăn mòn…' : '🎉 DÂN LÀNG THẮNG! Sói đã bị quét sạch!') + '</div>';
      h += '<div class="rows">';
      for (var wI = 0; wI < v.players.length; wI++) { var wp = v.players[wI]; var wr = g.roles ? g.roles[wp.seat] : null; h += '<div class="rrow">' + blobSVG(wp.color, wp.mood, 34) + (wr && WOLF_ART[wr] ? ' <img class="rrowport" alt="" src="' + ART + WOLF_ART[wr] + '.webp" onerror="this.remove()">' : '') + ' ' + esc(wp.name) + (wr ? '<span class="chip ' + (wr === 'soi' ? 'hot' : 'cool') + '">' + WOLF_ROLE_NAMES[wr] + '</span>' : '') + '<span class="pts">+' + fmt(g.points[wp.seat] || 0) + '</span></div>'; }
      h += '</div>';
    }
  } else if (g.id === 'ca-ngua') {
    var turnP = g.turn ? playerOf(v, g.turn) : null;
    if (g.phase === 'ngWin' && g.winner) {
      var winP = playerOf(v, g.winner);
      h += '<div class="center baloo" style="font-size:29px">🏆 ' + esc(winP ? winP.name : '') + ' ĐƯA CẢ 4 NGỰA VỀ CHUỒNG — THẮNG!</div>';
    } else {
      h += '<div class="center baloo" style="font-size:24px">Lượt của: ' + (turnP ? esc(turnP.name) : '') + (g.dice ? ' · <span class="diceface">' + DICE_FACES[g.dice] + '</span> ' + g.dice + ' chấm' : ' · đang chờ thảy xúc xắc…') + '</div>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 30000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    }
    // Wide layout: the square board keeps the full stage height in the
    // middle; the freed side columns carry the turn order + per-player
    // progress (left) and the event log (right), so the whole row
    // spans the TV instead of leaving two dead bands.
    h += '<div class="ngrow"><div class="ngside"><h3>Thứ tự lượt & tiến độ</h3>';
    var turnIdx = 0;
    for (var tIx = 0; tIx < v.players.length; tIx++) if (v.players[tIx].seat === g.turn) turnIdx = tIx;
    for (var nI2 = 0; nI2 < v.players.length; nI2++) {
      var np3 = v.players[(turnIdx + nI2) % v.players.length];
      var hs = g.horses ? (g.horses[np3.seat] || []) : [];
      var home3 = 0, sum3 = 0;
      for (var hI3 = 0; hI3 < hs.length; hI3++) { if (hs[hI3] === 58) home3++; sum3 += hs[hI3]; }
      var isTurn = np3.seat === g.turn && g.phase !== 'ngWin';
      h += '<div class="rrow"' + (isTurn ? ' style="outline:3px solid #FFC93D"' : '') + '>' + blobSVG(np3.color, np3.mood, 28) + '<span>' + esc(np3.name) + (isTurn ? ' <b>◀ đang đi</b>' : '') + '<br><span class="muted">🐴 về đích ' + home3 + '/4 · tiến độ ' + (g.progress ? (g.progress[np3.seat] || 0) : 0) + '</span><span class="progbar"><i style="width:' + Math.round(sum3 / 232 * 100) + '%;background:' + COLORS[np3.color] + '"></i></span></span></div>';
    }
    h += '</div><div class="ngmid">';
    h += nguaBoardHTML(v, g);
    h += '</div><div class="ngside"><h3>Diễn biến</h3>';
    if (g.log && g.log.length) for (var lI = 0; lI < g.log.length; lI++) h += '<div class="chatrow">🎲 ' + esc(g.log[lI]) + '</div>';
    else h += '<p class="muted">Chưa có diễn biến nào…</p>';
    h += '</div></div>';
  } else if (g.id === 'co-vua') {
    if (g.phase === 'chessEnd' && g.result) {
      var rwC = g.result.winner ? playerOf(v, g.result.winner) : null;
      h += '<div class="center baloo" style="font-size:30px">' + (rwC ? '🏆 ' + esc(rwC.name) + ' THẮNG — ' + esc(g.result.reason) + '!' : '⚖️ HOÀ — ' + esc(g.result.reason)) + '</div>';
    } else if (g.phase === 'chess') {
      var turnC = g.turn ? playerOf(v, g.turn) : null;
      h += '<div class="center baloo" style="font-size:24px">Lượt của: ' + (turnC ? esc(turnC.name) : '') + ' (' + (g.colors && g.colors[g.turn] === 'w' ? '⚪ Trắng' : '⚫ Đen') + ')' + (g.check ? ' · <span style="color:#FF8A8A">CHIẾU!</span>' : '') + '</div>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 120000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    }
    var playSeatC = null, legalC = [];
    if (g.phase === 'chess' && g.turn != null) {
      var tpC = playerOf(v, g.turn);
      if (tpC && (tpC.local || tpC.hostSeat)) {
        playSeatC = g.turn;
        var lvC = tpC.hostSeat ? (v.myView || {}) : ((v.localViews || {})[g.turn] || {});
        legalC = lvC.myLegal || [];
      }
    }
    h += '<div class="chrow"><div style="flex:0 0 auto;width:min(100%,70vh,940px)">' + chessBoardHTML(g, playSeatC, legalC, false, false) + '</div>' + chessSideHTML(v, g) + '</div>';
  } else if (g.id === \'co-caro\') {
    if (g.phase === \'caroEnd\' && g.result) {
      var rwR = g.result.winner ? playerOf(v, g.result.winner) : null;
      h += \'<div class="center baloo" style="font-size:30px">\' + (rwR ? \'🏆 \' + esc(rwR.name) + \' THẮNG — \' + esc(g.result.reason) + \'!\' : \'⚖️ HOÀ — \' + esc(g.result.reason)) + \'</div>\';
    } else if (g.phase === \'caro\') {
      var turnR = g.turn ? playerOf(v, g.turn) : null;
      var mkR = g.marks ? g.marks[g.turn] : 0;
      h += \'<div class="center baloo" style="font-size:24px">Lượt của: \' + (turnR ? esc(turnR.name) : \'\') + \' (\' + (mkR === 1 ? \'<span style="color:#FFB3B3">X đỏ</span>\' : \'<span style="color:#A8C8FF">O xanh</span>\') + \')</div>\';
      h += \'<div class="tbar"><i data-start="\' + (g.endsAt - (g.phaseDur || 120000)) + \'" data-end="\' + g.endsAt + \'" style="width:100%"></i></div>\';
    }
    var playSeatR = null;
    if (g.phase === \'caro\' && g.turn != null) {
      var tpR = playerOf(v, g.turn);
      if (tpR && (tpR.local || tpR.hostSeat)) playSeatR = g.turn;
    }
    h += \'<div class="chrow"><div style="flex:0 0 auto;width:min(100%,70vh,940px)">\' + caroBoardHTML(g, playSeatR, false, false) + \'</div>\' + caroSideHTML(v, g) + \'</div>\';
  } else if (g.id === \'o-an-quan\') {
    h += \'<div class="oqcol">\';
    if (g.phase === \'oaqEnd\' && g.result) {
      var rwQ = g.result.winner ? playerOf(v, g.result.winner) : null;
      h += \'<div class="center baloo" style="font-size:30px">\' + (rwQ ? \'🏆 \' + esc(rwQ.name) + \' THẮNG Ô ĂN QUAN!\' : \'⚖️ HOÀ Ô ĂN QUAN!\') + \'</div>\';
      if (g.lastEvent) h += \'<div class="center baloo" style="font-size:21px">\' + esc(g.lastEvent) + \'</div>\';
    } else if (g.phase === \'oaq\') {
      var turnQ = g.turn ? playerOf(v, g.turn) : null;
      h += \'<div class="center baloo" style="font-size:24px">Lượt rải: \' + (turnQ ? esc(turnQ.name) : \'\') + \'</div>\';
      if (g.lastEvent) h += \'<div class="center" style="font-size:17px">\' + esc(g.lastEvent) + \'</div>\';
      h += \'<div class="tbar"><i data-start="\' + (g.endsAt - (g.phaseDur || 120000)) + \'" data-end="\' + g.endsAt + \'" style="width:100%"></i></div>\';
    }
    var playSeatQ = null;
    if (g.phase === \'oaq\' && g.turn != null) {
      var tpQ = playerOf(v, g.turn);
      if (tpQ && (tpQ.local || tpQ.hostSeat)) playSeatQ = g.turn;
    }
    h += \'<div class="oqwrap">\' + oaqBoardHTML(v, g, playSeatQ, false, false) + \'</div></div>\';
  } else if (g.id === \'co-hum\') {
    if (g.phase === \'humEnd\' && g.result) {
      var rwH = g.result.winner ? playerOf(v, g.result.winner) : null;
      h += \'<div class="center baloo" style="font-size:30px">\' + (rwH ? \'🏆 \' + esc(rwH.name) + \' THẮNG — \' + esc(g.result.reason) + \'!\' : \'⚖️ HOÀ — \' + esc(g.result.reason)) + \'</div>\';
    } else if (g.phase === \'hum\') {
      var turnH = g.turn ? playerOf(v, g.turn) : null;
      h += \'<div class="center baloo" style="font-size:24px">Lượt của: \' + (turnH ? esc(turnH.name) : \'\') + \' (\' + (g.turn === g.humSeat ? \'🐯 Hùm\' : \'🐷 Lính\') + \') · Hùm đã ăn \' + (g.cap || 0) + \'/8 lính</div>\';
      h += \'<div class="tbar"><i data-start="\' + (g.endsAt - (g.phaseDur || 120000)) + \'" data-end="\' + g.endsAt + \'" style="width:100%"></i></div>\';
    }
    var playSeatH = null, legalH = [];
    if (g.phase === \'hum\' && g.turn != null) {
      var tpH = playerOf(v, g.turn);
      if (tpH && (tpH.local || tpH.hostSeat)) {
        playSeatH = g.turn;
        var lvH = tpH.hostSeat ? (v.myView || {}) : ((v.localViews || {})[g.turn] || {});
        legalH = lvH.myLegal || [];
      }
    }
    h += \'<div class="chrow"><div style="flex:0 0 auto;width:min(100%,57vh,620px)">\' + humBoardHTML(v, g, playSeatH, legalH, false, false) + \'</div>\' + humSideHTML(v, g) + \'</div>\';
  } else if (g.id === \'chieu-tuong\') {
    if (g.phase === \'ctuEnd\' && g.result) {
      var rwT = g.result.winner ? playerOf(v, g.result.winner) : null;
      h += \'<div class="center baloo" style="font-size:30px">\' + (rwT ? \'🏆 \' + esc(rwT.name) + \' THẮNG — \' + esc(g.result.reason) + \'!\' : \'⚖️ HOÀ — \' + esc(g.result.reason)) + \'</div>\';
    } else if (g.phase === \'ctu\') {
      var turnT = g.turn ? playerOf(v, g.turn) : null;
      h += \'<div class="center baloo" style="font-size:24px">Lượt của: \' + (turnT ? esc(turnT.name) : \'\') + (g.check ? \' · <span style="color:#FF8A8A">CHIẾU!</span>\' : \'\') + \'</div>\';
      h += \'<div class="tbar"><i data-start="\' + (g.endsAt - (g.phaseDur || 120000)) + \'" data-end="\' + g.endsAt + \'" style="width:100%"></i></div>\';
    }
    var playSeatT = null, legalT = [];
    if (g.phase === \'ctu\' && g.turn != null) {
      var tpT = playerOf(v, g.turn);
      if (tpT && (tpT.local || tpT.hostSeat)) {
        playSeatT = g.turn;
        var lvT = tpT.hostSeat ? (v.myView || {}) : ((v.localViews || {})[g.turn] || {});
        legalT = lvT.myLegal || [];
      }
    }
    h += \'<div class="chrow"><div style="flex:0 0 auto;width:min(100%,68vh,680px)">\' + ctuBoardHTML(v, g, playSeatT, legalT, false, false) + \'</div>\' + ctuSideHTML(v, g) + \'</div>\';
  } else if (g.id === 'tien-len') {
    if (g.phase === 'tlWin' && g.winner) {
      var winT = playerOf(v, g.winner);
      h += '<div class="center baloo" style="font-size:30px">🏆 ' + esc(winT ? winT.name : '') + ' THẮNG TIẾN LÊN!</div>';
      if (g.instantWin) h += '<div class="center baloo" style="font-size:24px;color:#FFC93D">⚡ TỚI TRẮNG — ' + (TL_IW_NAMES[g.instantWin.kind] || '') + '!</div>';
      h += '<div class="rows">';
      for (var fI = 0; fI < (g.finished || []).length; fI++) { var fp9 = playerOf(v, g.finished[fI]); h += '<div class="rrow">' + blobSVG(fp9.color, fp9.mood, 32) + ' ' + esc(fp9.name) + '<span class="chip cool">Hạng ' + (fI + 1) + '</span><span class="pts">+' + fmt(g.points[fp9.seat] || 0) + '</span></div>'; }
      h += '</div>';
    } else if (g.phase === 'cards') {
      var turnT = g.turn ? playerOf(v, g.turn) : null;
      h += '<div class="center baloo" style="font-size:24px">Lượt của: ' + (turnT ? esc(turnT.name) : '') + (g.table ? ' · cần chặn bài trên bàn' : ' · đang cầm cái') + '</div>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 30000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
      h += '<div class="tlstage"><div class="tlfelt">';
      var nP9 = v.players.length;
      for (var pI9 = 0; pI9 < nP9; pI9++) {
        var pp9 = v.players[pI9];
        var fin9 = (g.finished || []).indexOf(pp9.seat);
        var ang9 = (90 + pI9 * 360 / nP9) * Math.PI / 180;
        var sx9 = 50 + 43 * Math.cos(ang9), sy9 = 50 + 28 * Math.sin(ang9);
        var cnt9 = g.counts ? (g.counts[pp9.seat] || 0) : 0;
        h += '<div class="tlseat' + (g.turn === pp9.seat ? ' turn' : '') + '" style="left:' + sx9.toFixed(1) + '%;top:' + sy9.toFixed(1) + '%">'
          + '<div class="tlava">' + blobSVG(pp9.color, pp9.mood, 46) + '</div>'
          + '<div class="tlname">' + esc(pp9.name) + '</div>'
          + '<div><span class="tlcoin">💰 ' + ((pp9.liveScore != null ? pp9.liveScore : pp9.score) || 0) + '</span></div>';
        if (fin9 >= 0) h += '<div><span class="tlbadge gold">🏆 Hạng ' + (fin9 + 1) + '</span></div>';
        else if (cnt9 > 0) h += '<div class="tlfan"><i></i><i></i><i></i><span class="tlcnt">×' + cnt9 + '</span></div>';
        if (g.leader === pp9.seat && fin9 < 0) h += '<div><span class="tlbadge gold">Cái</span></div>';
        else if (g.passed && g.passed[pp9.seat] && fin9 < 0) h += '<div><span class="tlbadge">✋ Bỏ lượt</span></div>';
        h += '</div>';
      }
      h += '<div class="tlcenter">';
      if (g.table) {
        var tabP = playerOf(v, g.table.seat);
        h += '<div class="tlwho">' + esc(tabP ? tabP.name : '') + ' vừa đánh</div>';
        h += '<div>' + tlCardsBigHTML(g.table.cards) + '</div>';
        h += '<div><span class="tlkind">' + (TL_KIND_NAMES[g.table.kind] || '') + '</span></div>';
      } else {
        h += '<div class="tlwho" style="font-size:20px">🃏 Bàn trống — ' + (turnT ? esc(turnT.name) : '') + ' cầm cái, đánh bộ bất kỳ!</div>';
      }
      h += '</div></div></div>';
      if (g.log && g.log.length) { h += '<div style="margin-top:8px">'; for (var lI9 = 0; lI9 < g.log.length; lI9++) h += '<div class="chatrow">🃏 ' + esc(g.log[lI9]) + '</div>'; h += '</div>'; }
    }
  } else if (g.id === 'dua-may-bay') {
    h += '<div class="scorebar">';
    for (var fI3 = 0; fI3 < v.players.length; fI3++) { var fp4 = v.players[fI3]; h += '<span class="scorechip" style="border:2px solid ' + COLORS[fp4.color] + '">✈ ' + esc(fp4.name) + ' · ⭕ <b id="flygates-' + fp4.seat + '">' + (g.gatesDone ? (g.gatesDone[fp4.seat] || 0) : 0) + '</b>/10</span>'; }
    h += '</div>';
    h += '<div class="afield flysky" id="afield">';
    (g.rings || []).forEach(function (rg, rgi) { h += '<div class="aring2" id="aring-' + rgi + '" style="left:' + PX(rg.x) + '%;top:' + PY(rg.y) + '%">' + String.fromCharCode(0x2B55) + '</div>'; });
    (g.clouds || []).forEach(function (c) { h += '<div class="acloud" style="left:' + PX(c.x) + '%;top:' + PY(c.y) + '%">\u26C8\uFE0F</div>'; });
    for (var fI4 = 0; fI4 < v.players.length; fI4++) {
      var fp5 = v.players[fI4]; var fb = g.planes ? g.planes[fp5.seat] : null;
      if (!fb) continue;
      h += '<div class="aplane" id="aplane-' + fp5.seat + '" style="left:' + PX(fb.x) + '%;top:' + PY(fb.y) + '%"><span class="aplaneIc" id="aplaneIc-' + fp5.seat + '">' + planeArt(fp5.color, 57) + '</span><div class="aname">' + esc(fp5.name) + '</div><div class="aboost"><i id="aboost-' + fp5.seat + '" style="width:' + (fb.boost || 0) + '%"></i></div></div>';
    }
    h += '</div>';
  } else if (g.id === 'da-bong') {
    var sb = g.scoreboard || { do: 0, xanh: 0 };
    h += '<div class="scorebar"><span class="scorechip" style="background:#FBD5D5">🔴 Đội Đỏ: <b id="scoredo">' + sb.do + '</b></span><span class="scorechip" style="background:#CFE8FB">🔵 Đội Xanh: <b id="scorexanh">' + sb.xanh + '</b></span><span class="scorechip" id="goldenChip" style="background:#FFF3BF;' + (g.goldenGoal ? '' : 'display:none') + '">🌟 BÀN VÀNG — bàn tiếp theo THẮNG!</span><span class="scorechip" id="doubleChip" style="background:#FFE3E3;' + (g.doubleTime ? '' : 'display:none') + '">⏱️ Phút cuối — bàn thắng ×2!</span></div>';
    h += '<div class="afield wide' + (g.ice ? ' ice' : '') + '" id="afield">';
    (g.solids || []).forEach(function (s) { h += '<div class="spitch' + (s.w > 20 ? '' : ' wall') + '" style="' + rectStyleS(s) + '"></div>'; });
    h += '<div class="sgoalbox" style="' + rectStyleS({ x: -19, y: 5.4, w: 3, h: 2.6 }) + '"></div>';
    h += '<div class="sgoalbox" style="' + rectStyleS({ x: 16, y: 5.4, w: 3, h: 2.6 }) + '"></div>';
    for (var sI = 0; sI < v.players.length; sI++) {
      var sp2 = v.players[sI]; var sb2 = g.blobs[sp2.seat];
      if (!sb2) continue;
      h += '<div class="ablob" id="ablob-' + sp2.seat + '" style="left:' + ((sb2.x + 19) / 38 * 100) + '%;top:' + ((sb2.y + 9.6) / 19.2 * 100) + '%">' + bigHeadSVG(sp2.color, sb2.team) + '<div class="aname">' + esc(sp2.name) + '</div></div>';
    }
    if (g.ball) h += '<div class="sball" id="sball" style="left:' + ((g.ball.x + 19) / 38 * 100) + '%;top:' + ((g.ball.y + 9.6) / 19.2 * 100) + '%"><img class="ballimg" alt="" src="' + ART + 'sprite-ball.webp" onerror="this.remove()"></div>';
    if (g.phase === 'goal' && g.goalInfo) {
      // Round 106: stable ids + shared builders — the phase-aware
      // partial render (render()) syncs exactly these two nodes in
      // place at goal transitions instead of rebuilding the page.
      h += '<div class="goalbanner" id="goalbanner">' + soccerBannerText(g) + '</div>';
      h += '<div class="center baloo" id="goalline" style="font-size:21px;position:relative;z-index:6">' + soccerLineHTML(v, g) + '</div>';
    }
    h += '</div>';
  } else if (g.id === 'ech-op') {
    h += '<div class="scorebar"><span class="scorechip">Màn <b id="frogcham">' + (g.chamber || 1) + '</b>/' + (g.chambersTotal || 3) + '</span><span class="scorechip">Tim đội: <b id="froghearts">' + '❤'.repeat(Math.max(0, g.hearts || 0)) + '</b></span><span class="scorechip">🐝 Ruồi: <b id="frogflies">' + (g.fliesEaten || 0) + '</b>/' + (g.fliesTotal || 9) + '</span></div>';
    if (g.phase === 'frogClear') h += '<div class="center baloo" style="font-size:29px">🎉 QUA MÀN ' + (g.chamber || 1) + '! Chuẩn bị màn tiếp theo…</div>';
    h += '<div class="afield" id="afield">';
    (g.solids || []).forEach(function (s) { h += '<div class="tbrick" style="' + rectStyle(s) + '"></div>'; });
    (g.spikes || []).forEach(function (sp3) { h += '<div class="fspike" style="' + rectStyle(sp3) + '"></div>'; });
    if (g.door) h += '<div class="fdoor" style="' + rectStyle(g.door) + '"></div>';
    (g.flies || []).forEach(function (fl) { h += '<div class="ffly' + (fl.taken ? ' taken' : '') + (fl.gold ? ' gold' : '') + '" id="ffly-' + fl.id + '" style="left:' + PX(fl.x) + '%;top:' + PY(fl.y) + '%"></div>'; });
    (g.crates || []).forEach(function (cr) { h += '<div class="fcrate" id="fcrate-' + cr.id + '" style="left:' + PX(cr.x) + '%;top:' + PY(cr.y) + '%"></div>'; });
    for (var fI2 = 0; fI2 < v.players.length; fI2++) {
      var fp3 = v.players[fI2]; var ff = g.frogs[fp3.seat];
      if (!ff) continue;
      var bellyP = ff.bellySeat ? playerOf(v, ff.bellySeat) : null;
      h += '<div class="afrog' + (ff.state === 'carry' ? ' carry' : '') + '" id="afrog-' + fp3.seat + '" data-st="' + ff.state + ':' + (ff.bellySeat || '') + '" style="left:' + PX(ff.x) + '%;top:' + PY(ff.y) + '%' + (ff.state === 'in' ? ';display:none' : '') + '">' + frogSVG(fp3.color, bellyP ? bellyP.color : null) + '<div class="aname">' + esc(fp3.name) + '</div></div>';
    }
    h += '</div>';
  } else if (g.id === 'can-goc') {
    var turnP3 = g.turn ? playerOf(v, g.turn) : null;
    var windTxt = !g.wind ? 'không gió' : (g.wind > 0 ? '→ ' + g.wind : '← ' + (-g.wind));
    h += '<div class="scorebar"><span class="scorechip">Lượt: <b>' + (turnP3 ? esc(turnP3.name) : '—') + '</b></span><span class="scorechip">🌬️ Gió: <b>' + windTxt + '</b></span>';
    if (g.phase === 'aim' && turnP3 && g.cannons && g.cannons[g.turn]) h += '<span class="scorechip" id="aiminfo">Góc ' + g.cannons[g.turn].angle + '° · Lực ' + g.cannons[g.turn].power + '</span>';
    if (g.phase === 'aim' && turnP3) { var WLAB2 = { std: 'Thường', cluster: 'Chùm', dig: 'Đào', dirt: 'Đất', mega: 'KHỦNG' }; h += '<span class="scorechip">Đạn: <b>' + (WLAB2[(g.weaponSel || {})[g.turn]] || 'Thường') + '</b></span>'; }
    if (g.suddenDeath) h += '<span class="scorechip" style="background:#C0392B;color:#fff">☠️ GIỜ TỬ THẦN — mỗi lượt −5 HP!</span>';
    h += '</div>';
    if (g.phase === 'aim') h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 30000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    h += '<div class="afield art" id="afield"><div class="artwrap cgbg"><svg viewBox="0 0 320 180" preserveAspectRatio="none">';
    // Round 62: Gunny-style scene (user: the cannon game must look
    // like Gunny) — a dirt body with a grass rim and little gunner
    // tanks with faces instead of the old flat green slab +
    // lollipop circles. Round 63: the scenery behind the dirt is
    // the user's Canva Pro landscape (castle hill, lake, windmills)
    // on .artwrap.cgbg — the SVG paints no sky of its own any more.
    h += '<defs>'
      + '<linearGradient id="cgDirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C68A4B"/><stop offset=".25" stop-color="#B57A3E"/><stop offset="1" stop-color="#8A5A28"/></linearGradient>'
      + '<linearGradient id="cgGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93D967"/><stop offset="1" stop-color="#57A83B"/></linearGradient>'
      + '</defs>';
    // Terrain as corner-point ramps (smooth Gunny hills) instead of
    // per-column steps; tanks are placed from their engine y, so a
    // ramp never floats one.
    var tops = '';
    var H62 = g.heights || [];
    for (var cI = 0; cI < H62.length; cI++) { var hy = Math.round(((H62[cI] + 9) * 10) * 10) / 10; tops += (cI * 2) + ',' + hy + ' '; }
    if (H62.length) tops += '320,' + Math.round(((H62[H62.length - 1] + 9) * 10) * 10) / 10 + ' ';
    h += '<polygon points="0,180 ' + tops + '320,180" fill="url(#cgDirt)"/>';
    h += '<polyline points="' + tops + '" fill="none" stroke="rgba(96,54,16,.4)" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 1.7)"/>';
    h += '<polyline points="' + tops + '" fill="none" stroke="url(#cgGrass)" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>';
    if (g.shell && g.shell.trail && g.shell.trail.length > 1) {
      var tp9 = '';
      for (var tI9 = 0; tI9 < g.shell.trail.length; tI9++) tp9 += Math.round((g.shell.trail[tI9].x + 16) * 10) + ',' + Math.round((g.shell.trail[tI9].y + 9) * 10) + ' ';
      h += '<polyline points="' + tp9 + '" fill="none" stroke="rgba(255,240,190,.75)" stroke-width="1.6" stroke-dasharray="3 3"/>';
    }
    if (g.phase === 'aim' && g.aimDots && g.aimDots.length > 1) {
      var dp9 = '';
      for (var dI = 0; dI < g.aimDots.length; dI++) dp9 += Math.round((g.aimDots[dI].x + 16) * 10) + ',' + Math.round((g.aimDots[dI].y + 9) * 10) + ' ';
      h += '<polyline id="aimdots" points="' + dp9 + '" fill="none" stroke="#FFF3A0" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0.1 5"/>';
    }
    for (var nI = 0; nI < v.players.length; nI++) {
      var np9 = v.players[nI]; var cn = g.cannons ? g.cannons[np9.seat] : null;
      if (!cn) continue;
      var cx9 = Math.round((cn.x + 16) * 10), cy9 = Math.round((cn.y + 9) * 10);
      var colr = COLORS[np9.color] || '#fff';
      if (!cn.alive) {
        h += '<g opacity=".6"><rect x="' + (cx9 - 9.5) + '" y="' + (cy9 - 3.4) + '" width="19" height="3.4" rx="1.7" fill="#5A6472"/><path d="M' + (cx9 - 8.5) + ' ' + (cy9 - 3.4) + ' L' + (cx9 + 8.5) + ' ' + (cy9 - 3.4) + ' L' + (cx9 + 6) + ' ' + (cy9 - 6.4) + ' L' + (cx9 - 6) + ' ' + (cy9 - 6.4) + ' Z" fill="#6B7684"/><path d="M' + (cx9 - 3.4) + ' ' + (cy9 - 10.6) + ' l6.8 6.8 M' + (cx9 + 3.4) + ' ' + (cy9 - 10.6) + ' l-6.8 6.8" stroke="#FF8A7A" stroke-width="1.8"/></g>';
        continue;
      }
      var rad9 = cn.angle * Math.PI / 180;
      var pvY = cy9 - 6;
      var bx9 = Math.round(cx9 + cn.face * Math.cos(rad9) * 15), by9 = Math.round(pvY - Math.sin(rad9) * 15);
      if (g.turn === np9.seat && g.phase !== 'boom') {
        // Gunny aim furniture for the active tank: ground ring, a
        // ticked angle gauge on the facing side with a dot riding
        // at the current angle, and the turn arrow overhead.
        h += '<ellipse cx="' + cx9 + '" cy="' + (cy9 - 1) + '" rx="13.5" ry="4.2" fill="none" stroke="#FFE066" stroke-width="1.8" stroke-dasharray="4 3"/>';
        var gp9 = '';
        for (var ga9 = 5; ga9 <= 85; ga9 += 5) { var gr9 = ga9 * Math.PI / 180; gp9 += Math.round(cx9 + cn.face * Math.cos(gr9) * 17) + ',' + Math.round(pvY - Math.sin(gr9) * 17) + ' '; }
        h += '<polyline points="' + gp9 + '" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.1"/>';
        for (var gt9 = 15; gt9 <= 75; gt9 += 15) { var gtr = gt9 * Math.PI / 180; h += '<line x1="' + Math.round(cx9 + cn.face * Math.cos(gtr) * 15.2) + '" y1="' + Math.round(pvY - Math.sin(gtr) * 15.2) + '" x2="' + Math.round(cx9 + cn.face * Math.cos(gtr) * 18.8) + '" y2="' + Math.round(pvY - Math.sin(gtr) * 18.8) + '" stroke="rgba(255,255,255,.85)" stroke-width="1"/>'; }
        h += '<circle id="aimdot-' + np9.seat + '" cx="' + Math.round(cx9 + cn.face * Math.cos(rad9) * 17) + '" cy="' + Math.round(pvY - Math.sin(rad9) * 17) + '" r="2" fill="#FFE066" stroke="rgba(0,0,0,.3)" stroke-width=".6"/>';
        h += '<path d="M' + (cx9 - 3.4) + ' ' + (cy9 - 33) + ' L' + (cx9 + 3.4) + ' ' + (cy9 - 33) + ' L' + cx9 + ' ' + (cy9 - 28.5) + ' Z" fill="#FFE066" stroke="rgba(0,0,0,.3)" stroke-width=".7"/>';
      }
      h += '<line id="barrel-' + np9.seat + '" x1="' + cx9 + '" y1="' + pvY + '" x2="' + bx9 + '" y2="' + by9 + '" stroke="#33404E" stroke-width="3.6" stroke-linecap="round"/>';
      h += '<circle id="muzzle-' + np9.seat + '" cx="' + bx9 + '" cy="' + by9 + '" r="2.1" fill="#33404E"/>';
      h += '<rect x="' + (cx9 - 9.5) + '" y="' + (cy9 - 3.4) + '" width="19" height="3.4" rx="1.7" fill="#2E3B47"/>';
      h += '<circle cx="' + (cx9 - 5.5) + '" cy="' + (cy9 - 1.7) + '" r="1.15" fill="#5B7186"/><circle cx="' + cx9 + '" cy="' + (cy9 - 1.7) + '" r="1.15" fill="#5B7186"/><circle cx="' + (cx9 + 5.5) + '" cy="' + (cy9 - 1.7) + '" r="1.15" fill="#5B7186"/>';
      h += '<path d="M' + (cx9 - 8.5) + ' ' + (cy9 - 3.4) + ' L' + (cx9 + 8.5) + ' ' + (cy9 - 3.4) + ' L' + (cx9 + 6) + ' ' + (cy9 - 6.4) + ' L' + (cx9 - 6) + ' ' + (cy9 - 6.4) + ' Z" fill="' + colr + '" stroke="rgba(0,0,0,.32)" stroke-width="1"/>';
      h += '<path d="M' + (cx9 - 4.8) + ' ' + (cy9 - 6.4) + ' A4.8 4.8 0 0 1 ' + (cx9 + 4.8) + ' ' + (cy9 - 6.4) + ' Z" fill="' + colr + '" stroke="rgba(0,0,0,.32)" stroke-width="1"/>';
      var ex9 = cn.face * 1.1;
      h += '<circle cx="' + (cx9 + ex9 - 1.9) + '" cy="' + (cy9 - 4.9) + '" r="1.05" fill="#fff"/><circle cx="' + (cx9 + ex9 + 1.9) + '" cy="' + (cy9 - 4.9) + '" r="1.05" fill="#fff"/><circle cx="' + (cx9 + ex9 - 1.9 + cn.face * .35) + '" cy="' + (cy9 - 4.9) + '" r=".55" fill="#26314A"/><circle cx="' + (cx9 + ex9 + 1.9 + cn.face * .35) + '" cy="' + (cy9 - 4.9) + '" r=".55" fill="#26314A"/>';
      h += '<rect x="' + (cx9 - 10) + '" y="' + (cy9 - 26.5) + '" width="20" height="3.4" fill="rgba(0,0,0,.45)"/><rect x="' + (cx9 - 10) + '" y="' + (cy9 - 26.5) + '" width="' + Math.round(20 * Math.max(0, cn.hp) / 100) + '" height="3.4" fill="' + (cn.hp > 40 ? '#58C472' : '#FF5A3C') + '"/>';
      h += '<text x="' + cx9 + '" y="' + (cy9 + 10.5) + '" font-size="8.5" font-weight="700" fill="#fff" text-anchor="middle" style="text-shadow:0 1px 2px #000">' + esc(np9.name) + '</text>';
    }
    h += '</svg></div>';
    if (g.shell) h += '<div class="ashell" id="shellpt" style="left:' + PX(g.shell.x) + '%;top:' + PY(g.shell.y) + '%"></div>';
    if (g.boom) h += '<div class="boomflash" style="left:' + PX(g.boom.x) + '%;top:' + PY(g.boom.y) + '%"></div>';
    h += '</div>';
  }
  return h;
}
// Cờ Cá Ngựa board: geometry arrives in the view (g.board), so the
// renderer is a pure lookup — loop cells, home stretches, stables and
// one token per horse; horses sharing a cell fan out into corners.
var CHESS_GLYPH = { K: '\u265A', Q: '\u265B', R: '\u265C', B: '\u265D', N: '\u265E', P: '\u265F' };
function chessGlyphSpan(pc) { return '<span class="chpc ' + (pc === pc.toUpperCase() ? 'w' : 'b') + '">' + CHESS_GLYPH[pc.toUpperCase()] + '</span>'; }
function chessBoardHTML(g, playSeat, legal, flip, small) {
  var board = g.board || [];
  var playable = playSeat != null && g.turn === playSeat && g.phase === 'chess';
  if (playable) S.chLegalFor = { seat: playSeat, moves: legal || [] };
  var sel = (S.chSel != null && S.chSelFor === playSeat) ? S.chSel : null;
  var tgts = {};
  if (sel != null && legal) for (var li = 0; li < legal.length; li++) if (legal[li].from === sel) tgts[legal[li].to] = legal[li];
  var turnColor = g.colors ? g.colors[g.turn] : null;
  var h = '<div class="chboard' + (small ? ' small' : '') + '">';
  for (var i = 0; i < 64; i++) {
    var sq = flip ? 63 - i : i;
    var r = sq >> 3, f = sq & 7;
    var pc = board[sq];
    var cls = 'chsq ' + ((r + f) % 2 === 0 ? 'lite' : 'dark');
    if (g.lastMove && (g.lastMove.from === sq || g.lastMove.to === sq)) cls += ' last';
    if (pc && pc.toUpperCase() === 'K' && g.check && turnColor && (pc === pc.toUpperCase() ? 'w' : 'b') === turnColor) cls += ' check';
    if (sel === sq) cls += ' sel';
    if (tgts[sq]) cls += tgts[sq].cap || board[sq] ? ' tgtcap' : ' tgt';
    var inner = '';
    if (f === 0) inner += '<span class="chcoord rk">' + (8 - r) + '</span>';
    if (r === 7) inner += '<span class="chcoord fl">' + 'abcdefgh'[f] + '</span>';
    if (pc) inner += chessGlyphSpan(pc);
    if (playable) h += '<button type="button" class="' + cls + '" data-cmd="chSq" data-sq="' + sq + '" data-forseat="' + playSeat + '">' + inner + '</button>';
    else h += '<div class="' + cls + '">' + inner + '</div>';
  }
  return h + '</div>';
}
function chessSideHTML(v, g) {
  var PV = { P: 1, N: 3, B: 3, R: 3, Q: 5, K: 0 };
  var mat = function (arr) { var s = 0; (arr || []).forEach(function (pc) { s += PV[pc.toUpperCase()] || 0; }); return s; };
  var diff = mat(g.capByW) - mat(g.capByB);
  var h = '<div class="chside"><h3>Quân đã ăn' + (diff !== 0 ? ' · <span style="color:#FFC93D">' + (diff > 0 ? '⚪ Trắng +' + diff : '⚫ Đen +' + (-diff)) + '</span>' : '') + '</h3>';
  h += '<div class="chcap">' + (g.capByW || []).map(chessGlyphSpan).join('') + '</div>';
  h += '<div class="chcap">' + (g.capByB || []).map(chessGlyphSpan).join('') + '</div>';
  h += '<h3 style="margin-top:10px">Nước đi</h3>';
  var log = g.log || [];
  if (!log.length) h += '<p class="muted">Chưa có nước đi nào…</p>';
  for (var i = Math.max(0, log.length - 10); i < log.length; i++) { var lp = playerOf(v, log[i].seat); h += '<div class="chatrow">' + (lp && g.colors && g.colors[log[i].seat] === 'w' ? '⚪' : '⚫') + ' ' + esc(lp ? lp.name : '') + ': <b>' + esc(log[i].text) + '</b></div>'; }
  return h + '</div>';
}
function caroBoardHTML(g, playSeat, flip, small) {
  var board = g.board || [];
  var playable = playSeat != null && g.turn === playSeat && g.phase === 'caro';
  // Round 91B: EVERY cell is a button on the player's turn —
  // occupied ones included. Rendering an occupied cell as a plain
  // div (the pre-91B shape) swallowed the tap client-side: no
  // caroMove ever left the page, so the engine's "Ô này đã có
  // quân rồi." verdict (and its Round-91 ack toast) could never
  // happen. Chess/hum/ctu boards always rendered every point
  // clickable; caro was the only board that gated on empty.
  var winSet = {};
  (g.winLine || []).forEach(function (c) { winSet[c] = 1; });
  var h = '<div class=\"crboard' + (small ? ' small' : '') + '\">';
  for (var i = 0; i < 225; i++) {
    var cell = flip ? 224 - i : i;
    var mk = board[cell] || 0;
    var cls = 'crsq';
    if (g.lastMove === cell) cls += ' last';
    if (winSet[cell]) cls += ' win';
    var inner = mk ? '<span class=\"crmk ' + (mk === 1 ? 'x' : 'o') + '\">' + (mk === 1 ? 'X' : 'O') + '</span>' : '';
    if (playable) h += '<button type=\"button\" class=\"' + cls + '\" data-cmd=\"crSq\" data-cell=\"' + cell + '\" data-forseat=\"' + playSeat + '\">' + inner + '</button>';
    else h += '<div class=\"' + cls + '\">' + inner + '</div>';
  }
  return h + '</div>';
}
function caroSideHTML(v, g) {
  var h = '<div class=\"chside\"><h3>Quân cờ</h3>';
  for (var si = 0; si < v.players.length; si++) {
    var pl = v.players[si];
    var mk = g.marks ? g.marks[pl.seat] : 0;
    if (!mk) continue;
    h += '<div class=\"chatrow leg\"><span class=\"crmk ' + (mk === 1 ? 'x' : 'o') + '\" style=\"font-size:19px\">' + (mk === 1 ? 'X' : 'O') + '</span> ' + esc(pl.name) + (g.turn === pl.seat && g.phase === 'caro' ? ' <b>◀ đang đi</b>' : '') + '</div>';
  }
  h += '<h3 style=\"margin-top:10px\">Trận đấu</h3>';
  h += '<div class=\"chatrow block\">Đã đi: <b>' + (g.moves || 0) + '</b> nước</div>';
  h += '<div class=\"chatrow block\">Nối đủ <b>5 quân</b> thẳng hàng (ngang · dọc · chéo) là thắng — thừa hơn 5 vẫn thắng.</div>';
  return h + '</div>';
}
function oaqCellHTML(g, idx, playSeat, sel) {
  var c = (g.cells || [])[idx] || { dan: 0, quan: 0 };
  var isQ = idx === 0 || idx === 6;
  var mine = playSeat != null && g.phase === 'oaq' && g.turn === playSeat && (g.sides[playSeat] || []).indexOf(idx) >= 0 && c.dan > 0;
  var cls = 'oqcell' + (isQ ? ' quan' : '') + (sel === idx ? ' sel' : '') + (isQ && !c.quan ? ' dead' : '');
  var inner = '';
  if (isQ) {
    inner += c.quan ? '<img class=\"oqfig\" src=\"https://raw.githubusercontent.com/emu2812/nay-party/main/art/oaq-quan.png\" alt=\"Quan\"><div class=\"oqlab\">QUAN · 10 điểm</div>' : '<div class=\"oqlab\">quan đã bị ăn</div>';
    if (c.dan) inner += '<div class=\"oqnum\">' + c.dan + '</div><div class=\"oqlab\">dân</div>';
  } else {
    inner += '<div class=\"oqnum\">' + c.dan + '</div>';
    var dots = '';
    for (var d = 0; d < Math.min(c.dan, 12); d++) dots += '<img class=\"oqpeb\" src=\"https://raw.githubusercontent.com/emu2812/nay-party/main/art/oaq-pebble.png\" alt=\"\">';
    inner += '<div class=\"oqdots\">' + dots + '</div><div class=\"oqlab\">dân</div>';
  }
  // Round 91C (same class as the 91B caro gate): EVERY cell is a
  // button on the player's turn, not only the legal pits — a tap on
  // an opponent/empty pit must dispatch oaqMove so the engine's
  // rejection rides the ack back to a toast; a plain <div> swallows
  // the tap and the player hears nothing.
  var turnMine = playSeat != null && g.phase === 'oaq' && g.turn === playSeat;
  if (turnMine) return '<button type=\"button\" class=\"' + cls + (mine ? ' play' : '') + '\" data-cmd=\"oaqSq\" data-cell=\"' + idx + '\" data-forseat=\"' + playSeat + '\">' + inner + '</button>';
  return '<div class=\"' + cls + '\">' + inner + '</div>';
}
function oaqBoardHTML(v, g, playSeat, flip, small) {
  var topRow = flip ? [7, 8, 9, 10, 11] : [1, 2, 3, 4, 5];
  var botRow = flip ? [5, 4, 3, 2, 1] : [11, 10, 9, 8, 7];
  var quanL = flip ? 6 : 0, quanR = flip ? 0 : 6;
  var colOf = {};
  colOf[quanL] = 0; colOf[quanR] = 6;
  topRow.forEach(function (idx, i2) { colOf[idx] = i2 + 1; });
  botRow.forEach(function (idx, i2) { colOf[idx] = i2 + 1; });
  var sel = null;
  if (playSeat != null && S.oaqSel != null && S.oaqSelFor === playSeat && g.phase === 'oaq' && g.turn === playSeat
    && (g.sides[playSeat] || []).indexOf(S.oaqSel) >= 0 && (((g.cells || [])[S.oaqSel] || {}).dan || 0) > 0) sel = S.oaqSel;
  var topSide = flip ? 0 : 1, botSide = flip ? 1 : 0;
  var topPl = null, botPl = null;
  (v.players || []).forEach(function (pl) { var sd = g.sideOf ? g.sideOf[pl.seat] : null; if (sd === topSide) topPl = pl; if (sd === botSide) botPl = pl; });
  var pileTxt = function (pl) {
    if (!pl) return '';
    var pile = (g.piles || {})[pl.seat] || { dan: 0, quan: 0 };
    return ' · đã ăn: <b>' + (pile.dan + pile.quan * 10) + '</b> điểm (' + pile.dan + ' dân' + (pile.quan ? ' · ' + pile.quan + ' quan' : '') + ')';
  };
  var h = '';
  if (topPl) h += '<div class=\"center baloo\" style=\"font-size:19px\">Hàng của ' + esc(topPl.name) + pileTxt(topPl) + (g.turn === topPl.seat && g.phase === 'oaq' ? ' · <b>◀ đang rải</b>' : '') + '</div>';
  h += '<div class=\"oqboard' + (small ? ' small' : '') + '\">';
  h += oaqCellHTML(g, quanL, playSeat, sel);
  for (var ti = 0; ti < 5; ti++) h += oaqCellHTML(g, topRow[ti], playSeat, sel);
  h += oaqCellHTML(g, quanR, playSeat, sel);
  for (var bi = 0; bi < 5; bi++) h += oaqCellHTML(g, botRow[bi], playSeat, sel);
  h += '</div>';
  if (botPl) h += '<div class=\"center baloo\" style=\"font-size:19px\">Hàng của ' + esc(botPl.name) + pileTxt(botPl) + (g.turn === botPl.seat && g.phase === 'oaq' ? ' · <b>◀ đang rải</b>' : '') + '</div>';
  if (sel != null) {
    var leftDir = colOf[(sel + 1 + 12) % 12] < colOf[sel] ? 1 : -1;
    h += '<div class=\"center\" style=\"margin-top:8px\"><button type=\"button\" class=\"btn green\" data-cmd=\"oaqDir\" data-dir=\"' + leftDir + '\" data-forseat=\"' + playSeat + '\">⬅ Rải trái</button> <button type=\"button\" class=\"btn blue\" data-cmd=\"oaqDir\" data-dir=\"' + (-leftDir) + '\" data-forseat=\"' + playSeat + '\">Rải phải ➡</button></div>';
  }
  return h;
}
function humBoardHTML(v, g, playSeat, legal, flip, small) {
  // SVG board for Co Hum. The view carries the graph (pos + edges);
  // the pen hangs below the main square, so the board never flips —
  // the tiger's pen stays at the bottom for both players.
  var pos = (g.graph && g.graph.pos) || [], edges = (g.graph && g.graph.edges) || [];
  var pts = g.pts || [];
  var playable = playSeat != null && g.turn === playSeat && g.phase === 'hum';
  if (playable) S.hmLegalFor = { seat: playSeat, moves: legal || [] };
  var sel = (S.hmSel != null && S.hmSelFor === playSeat) ? S.hmSel : null;
  var tgts = {};
  if (sel != null && legal) for (var li = 0; li < legal.length; li++) if (legal[li].from === sel) tgts[legal[li].to] = legal[li];
  var X = function (pt) { return 14 + pos[pt][0] * 24; };
  var Y = function (pt) { return 14 + pos[pt][1] * 24; };
  var linhPl = null;
  (v.players || []).forEach(function (pl) { if (pl.seat === g.linhSeat) linhPl = pl; });
  var linhCol = linhPl ? COLORS[linhPl.color] : '#888';
  var h = '<svg class=\"hmboard' + (small ? ' small' : '') + '\" viewBox=\"0 0 124 172\" style=\"background:linear-gradient(160deg,#ECCF8F,#DBB26A);border-radius:14px\">';
  for (var ei = 0; ei < edges.length; ei++) h += '<line x1=\"' + X(edges[ei][0]) + '\" y1=\"' + Y(edges[ei][0]) + '\" x2=\"' + X(edges[ei][1]) + '\" y2=\"' + Y(edges[ei][1]) + '\" stroke=\"#101018\" stroke-width=\"2\"/>';
  if (g.lastMove) {
    var lmR = pts[g.lastMove.to] === 2 ? 9.6 : 8.3;
    h += '<circle cx=\"' + X(g.lastMove.from) + '\" cy=\"' + Y(g.lastMove.from) + '\" r=\"' + lmR + '\" fill=\"none\" stroke=\"#7C2D12\" stroke-width=\"5\"/>';
    h += '<circle cx=\"' + X(g.lastMove.from) + '\" cy=\"' + Y(g.lastMove.from) + '\" r=\"' + lmR + '\" fill=\"rgba(255,201,61,.16)\" stroke=\"#FFC93D\" stroke-width=\"2.5\"/>';
    h += '<circle cx=\"' + X(g.lastMove.to) + '\" cy=\"' + Y(g.lastMove.to) + '\" r=\"' + lmR + '\" fill=\"none\" stroke=\"#7C2D12\" stroke-width=\"5\"/>';
    h += '<circle cx=\"' + X(g.lastMove.to) + '\" cy=\"' + Y(g.lastMove.to) + '\" r=\"' + lmR + '\" fill=\"rgba(255,201,61,.16)\" stroke=\"#FFC93D\" stroke-width=\"2.5\"/>';
  }
  for (var pt = 0; pt < 45; pt++) {
    var pc = pts[pt] || 0;
    var inner = '';
    if (tgts[pt]) { if (tgts[pt].cap != null) inner += '<circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"5\" fill=\"none\" stroke=\"#D63A1F\" stroke-width=\"2.2\"/><circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"2.2\" fill=\"#D63A1F\"/>'; else inner += '<circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"4\" fill=\"#FFC93D\" stroke=\"#1A1A1A\" stroke-width=\"1.6\"/>'; }
    if (sel === pt) inner += '<circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"' + (pc === 2 ? 9.6 : 8.3) + '\" fill=\"none\" stroke=\"#7C2D12\" stroke-width=\"5.5\"/><circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"' + (pc === 2 ? 9.6 : 8.3) + '\" fill=\"none\" stroke=\"#FFC93D\" stroke-width=\"3\"/>';
    if (pc === 1) inner += '<circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"5.7\" fill=\"' + linhCol + '\" stroke=\"#1A1A1A\" stroke-width=\"1.6\"/><text x=\"' + X(pt) + '\" y=\"' + Y(pt) + '\" dy=\"3\" text-anchor=\"middle\" font-size=\"7.5\" font-weight=\"800\" fill=\"#1A1A1A\">L</text>';
    else if (pc === 2) inner += '<circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"7\" fill=\"#F59E0B\" stroke=\"#111111\" stroke-width=\"2.2\"/><text x=\"' + X(pt) + '\" y=\"' + Y(pt) + '\" dy=\"3.5\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"800\" fill=\"#111111\">H</text>';
    if (playable) h += '<g data-cmd=\"hmSq\" data-pt=\"' + pt + '\" data-forseat=\"' + playSeat + '\" style=\"cursor:pointer\"><circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"12\" fill=\"#000000\" fill-opacity=\"0\"/>' + inner + '</g>';
    else h += '<g>' + inner + '</g>';
  }
  return h + '</svg>';
}
function humSideHTML(v, g) {
  var linhPl = null, humPl = null;
  (v.players || []).forEach(function (pl) {
    if (pl.seat === g.linhSeat) linhPl = pl;
    if (pl.seat === g.humSeat) humPl = pl;
  });
  var linhLeft = 16 - (g.cap || 0);
  var h = '<div class=\"chside\">';
  h += '<div class=\"baloo\" style=\"font-size:19px\">🐷 LÍNH — ' + esc(linhPl ? linhPl.name : '') + '</div>' + (g.turn === g.linhSeat ? '<div><b>◀ đang đi</b></div>' : '');
  h += '<div>Còn <b>' + linhLeft + '</b> lính trên bàn. Vây hùm hết nước đi là thắng.</div>';
  h += '<div class=\"baloo\" style=\"font-size:19px;margin-top:10px\">🐯 HÙM — ' + esc(humPl ? humPl.name : '') + '</div>' + (g.turn === g.humSeat ? '<div><b>◀ đang đi</b></div>' : '');
  h += '<div>Đã ăn <b>' + (g.cap || 0) + '/8</b> lính. Ăn đủ 8 là thắng.</div>';
  return h + '</div>';
}
function ctuBoardHTML(v, g, playSeat, legal, flip, small) {
  // SVG board for Co Chieu Tuong: 5x5 points, grid + both diagonals.
  var pts = g.pts || [];
  var playable = playSeat != null && g.turn === playSeat && g.phase === 'ctu';
  if (playable) S.ctLegalFor = { seat: playSeat, moves: legal || [] };
  var sel = (S.ctSel != null && S.ctSelFor === playSeat) ? S.ctSel : null;
  var tgts = {};
  if (sel != null && legal) for (var li = 0; li < legal.length; li++) if (legal[li].from === sel) tgts[legal[li].to] = legal[li];
  var X = function (pt) { var c = flip ? 4 - (pt % 5) : pt % 5; return 14 + c * 24; };
  var Y = function (pt) { var r = flip ? 4 - Math.floor(pt / 5) : Math.floor(pt / 5); return 14 + r * 24; };
  var colOf = {};
  (v.players || []).forEach(function (pl) { var sd = g.sideOf ? g.sideOf[pl.seat] : null; if (sd != null) colOf[sd] = COLORS[pl.color]; });
  var turnSide = g.sideOf ? g.sideOf[g.turn] : 0;
  var h = '<svg class=\"hmboard' + (small ? ' small' : '') + '\" viewBox=\"0 0 124 124\" style=\"background:rgba(43,16,84,.93);border-radius:14px\">';
  var k;
  for (k = 0; k < 5; k++) {
    h += '<line x1=\"' + X(k) + '\" y1=\"' + Y(k) + '\" x2=\"' + X(20 + k) + '\" y2=\"' + Y(20 + k) + '\" stroke=\"rgba(255,255,255,.55)\" stroke-width=\"2\"/>';
    h += '<line x1=\"' + X(k * 5) + '\" y1=\"' + Y(k * 5) + '\" x2=\"' + X(k * 5 + 4) + '\" y2=\"' + Y(k * 5 + 4) + '\" stroke=\"rgba(255,255,255,.55)\" stroke-width=\"2\"/>';
  }
  for (var dr = 0; dr < 4; dr++) for (var dc = 0; dc < 4; dc++) {
    var a = dr * 5 + dc, b = (dr + 1) * 5 + dc + 1, c2 = (dr + 1) * 5 + dc, d2 = dr * 5 + dc + 1;
    h += '<line x1=\"' + X(a) + '\" y1=\"' + Y(a) + '\" x2=\"' + X(b) + '\" y2=\"' + Y(b) + '\" stroke=\"rgba(255,255,255,.45)\" stroke-width=\"1.6\"/>';
    h += '<line x1=\"' + X(c2) + '\" y1=\"' + Y(c2) + '\" x2=\"' + X(d2) + '\" y2=\"' + Y(d2) + '\" stroke=\"rgba(255,255,255,.45)\" stroke-width=\"1.6\"/>';
  }
  if (g.lastMove) {
    var lmPc = pts[g.lastMove.to] || 0;
    var lmR = (lmPc === 2 || lmPc === 4) ? 11 : 9.5;
    h += '<circle cx=\"' + X(g.lastMove.from) + '\" cy=\"' + Y(g.lastMove.from) + '\" r=\"' + lmR + '\" fill=\"rgba(255,201,61,.16)\" stroke=\"#FFC93D\" stroke-width=\"2.5\"/>';
    h += '<circle cx=\"' + X(g.lastMove.to) + '\" cy=\"' + Y(g.lastMove.to) + '\" r=\"' + lmR + '\" fill=\"rgba(255,201,61,.16)\" stroke=\"#FFC93D\" stroke-width=\"2.5\"/>';
  }
  for (var pt = 0; pt < 25; pt++) {
    var pc = pts[pt] || 0;
    var side = pc === 0 ? -1 : pc <= 2 ? 0 : 1;
    var isT = pc === 2 || pc === 4;
    var inner = '';
    if (tgts[pt] && tgts[pt].cap == null) inner += '<circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"4.5\" fill=\"#FFC93D\" stroke=\"#1A1A1A\" stroke-width=\"1.6\"/>';
    if (sel === pt) inner += '<circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"' + (isT ? 11 : 9.5) + '\" fill=\"none\" stroke=\"#FFC93D\" stroke-width=\"3\"/>';
    if (pc !== 0) {
      var col = colOf[side] || '#888';
      if (g.check && isT && side === turnSide) { var chAbove = Y(pt) >= 40; var chY = chAbove ? Y(pt) - 17 : Y(pt) + 26; inner += '<circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"12.5\" fill=\"none\" stroke=\"#FF5252\" stroke-width=\"3\"/><rect x=\"' + (X(pt) - 27) + '\" y=\"' + (chY - 11) + '\" width=\"54\" height=\"15\" rx=\"7.5\" fill=\"rgba(10,5,22,.85)\"/><text x=\"' + X(pt) + '\" y=\"' + chY + '\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"800\" fill=\"#FF8A8A\">CHIẾU!</text>'; }
      if (isT) inner += '<circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"8.4\" fill=\"' + col + '\" stroke=\"#FFC93D\" stroke-width=\"3\"/><text x=\"' + X(pt) + '\" y=\"' + Y(pt) + '\" dy=\"4\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"800\" fill=\"#1A1A1A\">T</text>';
      else inner += '<circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"6.9\" fill=\"' + col + '\" stroke=\"#1A1A1A\" stroke-width=\"1.6\"/><text x=\"' + X(pt) + '\" y=\"' + Y(pt) + '\" dy=\"3\" text-anchor=\"middle\" font-size=\"8\" font-weight=\"800\" fill=\"#1A1A1A\">Q</text>';
      if (tgts[pt] && tgts[pt].cap != null) inner += '<circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"' + (isT ? 11 : 9.5) + '\" fill=\"none\" stroke=\"#FF8A5C\" stroke-width=\"2.5\"/>';
    }
    if (playable) h += '<g data-cmd=\"ctSq\" data-pt=\"' + pt + '\" data-forseat=\"' + playSeat + '\" style=\"cursor:pointer\"><circle cx=\"' + X(pt) + '\" cy=\"' + Y(pt) + '\" r=\"12\" fill=\"#000000\" fill-opacity=\"0\"/>' + inner + '</g>';
    else h += '<g>' + inner + '</g>';
  }
  return h + '</svg>';
}
function ctuSideHTML(v, g) {
  var rows = ['', ''];
  var counts = [0, 0];
  (g.pts || []).forEach(function (pc) { if (pc === 1 || pc === 2) counts[0]++; else if (pc === 3 || pc === 4) counts[1]++; });
  (v.players || []).forEach(function (pl) {
    var sd = g.sideOf ? g.sideOf[pl.seat] : null;
    if (sd == null) return;
    rows[sd] = '<div class=\"baloo\" style=\"font-size:19px\">' + (sd === 0 ? '⭐' : '🌙') + ' ' + esc(pl.name) + '</div>' + (g.turn === pl.seat ? '<div><b>◀ đang đi</b></div>' : '') + '<div>Còn <b>' + counts[sd] + '</b> quân (1 Tướng + ' + (counts[sd] - 1) + ' Quân).</div>';
  });
  var h = '<div class=\"chside\">' + rows[0] + '<div style=\"margin-top:10px\">' + rows[1] + '</div>';
  h += '<div style=\"margin-top:10px\">Chiếu bí hoặc làm đối thủ hết nước đi là thắng. Tướng không bao giờ bị ăn.</div>';
  return h + '</div>';
}
function nguaBoardHTML(v, g) {
  var B = g.board; if (!B) return '';
  var CELL = 100 / 15;
  // token coordinates per horse
  var toks = [];
  for (var si = 0; si < v.players.length; si++) {
    var pl2 = v.players[si]; var bi = g.boards[pl2.seat]; var hs2 = g.horses[pl2.seat] || [];
    for (var hi = 0; hi < hs2.length; hi++) {
      var p2 = hs2[hi]; var xy = null;
      if (p2 === 0) xy = B.stable[bi][hi];
      else if (p2 <= 51) xy = B.loop[(bi * 13 + p2 - 1) % 52];
      else if (p2 <= 57) xy = B.stretch[bi][p2 - 52];
      else xy = [6 + (bi % 2) * 2, 6 + Math.floor(bi / 2) * 2];
      toks.push({ seat: pl2.seat, hi: hi, x: xy[0], y: xy[1], p: p2 });
    }
  }
  var groups = {};
  toks.forEach(function (tk) { var k = tk.x + ',' + tk.y; (groups[k] = groups[k] || []).push(tk); });
  var h = '<div class="ngboard">';
  var quadXY = [[0, 0], [9, 0], [9, 9], [0, 9]];
  // All four yards always render: a yard whose board has no player
  // used to be skipped entirely, so a 2-player board showed two big
  // bare quadrants and looked half-drawn (user screenshot 2026-12-02).
  // Empty yards render in a muted neutral tint — geometry complete,
  // clearly unoccupied.
  for (var qi = 0; qi < 4; qi++) {
    var qp = null;
    for (var qj = 0; qj < v.players.length; qj++) if (g.boards[v.players[qj].seat] === qi) qp = v.players[qj];
    h += '<div class="ngcell quad' + (qp ? '' : ' empty') + '" style="left:' + (quadXY[qi][0] * CELL) + '%;top:' + (quadXY[qi][1] * CELL) + '%;width:' + (6 * CELL) + '%;height:' + (6 * CELL) + '%;background:' + (qp ? LIGHT[qp.color] : '#E9E2D0') + '"></div>';
  }
  for (var ci = 0; ci < B.loop.length; ci++) {
    var c2 = B.loop[ci];
    var fill = '';
    if (B.safe.indexOf(ci) >= 0) fill = '';
    var startBoard = ci % 13 === 0 ? ci / 13 : -1;
    var st = 'left:' + (c2[0] * CELL) + '%;top:' + (c2[1] * CELL) + '%;width:' + CELL + '%;height:' + CELL + '%';
    if (startBoard >= 0) {
      var sp2 = null;
      for (var sj = 0; sj < v.players.length; sj++) if (g.boards[v.players[sj].seat] === startBoard) sp2 = v.players[sj];
      if (sp2) st += ';background:' + LIGHT[sp2.color];
    }
    h += '<div class="ngcell' + (B.safe.indexOf(ci) >= 0 ? ' safe' : '') + '" style="' + st + '"></div>';
  }
  for (var bi2 = 0; bi2 < B.stretch.length; bi2++) {
    var owner = null;
    for (var oj = 0; oj < v.players.length; oj++) if (g.boards[v.players[oj].seat] === bi2) owner = v.players[oj];
    // Home stretches and stable rings render for every board too —
    // skipping unowned boards left the cross arms asymmetric.
    for (var sti = 0; sti < B.stretch[bi2].length; sti++) { var sc = B.stretch[bi2][sti]; h += '<div class="ngcell" style="left:' + (sc[0] * CELL) + '%;top:' + (sc[1] * CELL) + '%;width:' + CELL + '%;height:' + CELL + '%;background:' + (owner ? LIGHT[owner.color] : '#EFE9DA') + '"></div>'; }
    for (var sbi = 0; sbi < B.stable[bi2].length; sbi++) { var sb = B.stable[bi2][sbi]; h += '<div class="ngstable" style="left:' + ((sb[0] + 0.15) * CELL) + '%;top:' + ((sb[1] + 0.15) * CELL) + '%;width:' + (0.7 * CELL) + '%;height:' + (0.7 * CELL) + '%;border-color:' + (owner ? COLORS[owner.color] : 'rgba(0,0,0,.25)') + '"></div>'; }
  }
  toks.forEach(function (tk) {
    var owner2 = playerOf(v, tk.seat);
    var grp = groups[tk.x + ',' + tk.y];
    var idx = grp.indexOf(tk);
    var many = grp.length > 1;
    var size = many ? 0.52 : 0.8;
    var ox = many ? (idx % 2) * 0.48 : 0.1;
    var oy = many ? Math.floor(idx / 2) * 0.48 : 0.1;
    h += '<div class="nghorse' + (g.turn === tk.seat && g.phase !== 'ngWin' ? ' turn' : '') + '" style="left:' + ((tk.x + ox) * CELL) + '%;top:' + ((tk.y + oy) * CELL) + '%;width:' + (size * CELL) + '%;height:' + (size * CELL) + '%"><img class="nghorseimg" alt="" src="' + ART + 'sprite-horse-' + (BLOB_TINTS[owner2.color] ? owner2.color : 'teal') + '.webp" onerror="this.remove()"><span class="ngnum" style="background:' + COLORS[owner2.color] + '">' + (tk.hi + 1) + '</span></div>';
  });
  return h + '</div>';
}
function resultsHTML(v, isHost) {
  var lg = v.lastGame;
  var h = '<div class="confetti" aria-hidden="true">';
  var ccols = ['#4FA8E8', '#F77FB0', '#58C472', '#FFC93D', '#A78BFA', '#FFB35C'];
  for (var ci = 0; ci < 16; ci++) {
    h += '<i style="left:' + ((ci * 61) % 97 + 1) + '%;background:' + ccols[ci % 6] + ';animation-duration:' + (2.6 + (ci % 5) * 0.45) + 's;animation-delay:' + ((ci % 7) * 0.22) + 's"></i>';
  }
  h += '</div>';
  h += '<div class="card center"><h2 style="margin:0">Kết quả game: ' + esc(lg.name) + '</h2></div>';
  if (lg.teamResult) {
    h += '<div class="teambanner">🏆 Cả đội đạt hạng ' + esc(lg.teamResult.tierLabel) + ' — mỗi người +' + fmt(lg.teamResult.pointsEach) + ' điểm!<br><span style="font-size:17px">Thành tích đội: ' + fmt(lg.teamResult.score) + ' ' + esc(lg.teamResult.unit) + '</span></div>';
  }
  h += scoreStrip(v);
  var seats = Object.keys(lg.points).map(function (k) { return +k; }).sort(function (a, b) { return (lg.points[b] - lg.points[a]) || (a - b); });
  // Per-game results lead with a top-3 podium (Kahoot standard:
  // the celebration gets the big visual, the rest is a compact
  // list) instead of one flat table for everyone.
  if (seats.length >= 3) {
    var t3 = seats.slice(0, 3); var rest = seats.slice(3);
    var ord = [t3[1], t3[0], t3[2]]; var hh = {}; hh[t3[0]] = 118; hh[t3[1]] = 86; hh[t3[2]] = 62;
    h += '<div class="podium" style="margin-top:14px">';
    for (var pi = 0; pi < ord.length; pi++) {
      var pp2 = playerOf(v, ord[pi]); var rk = seats.indexOf(ord[pi]) + 1;
      h += '<div class="pod">' + (rk === 1 ? '<span class="crownglow">' + crownSVG(52) + '</span><br>' : '') + '<span class="blobbob">' + blobSVG(pp2.color, 'reo', 68) + '</span><div class="baloo" style="font-size:18px">' + esc(pp2.name) + '</div><div class="col" style="height:' + hh[ord[pi]] + 'px;background:' + COLORS[pp2.color] + '">' + rk + '</div><div class="muted">' + fmt(lg.points[ord[pi]]) + ' điểm game này</div></div>';
    }
    h += '</div>';
    if (rest.length) {
      h += '<div class="card rows" style="margin-top:10px">';
      for (var ri = 0; ri < rest.length; ri++) { var rp = playerOf(v, rest[ri]); h += '<div class="rrow"><b>' + (ri + 4) + '</b>' + blobSVG(rp.color, rp.mood, 32) + ' ' + esc(rp.name) + '<span class="pts">' + fmt(lg.points[rest[ri]]) + ' điểm game này</span></div>'; }
      h += '</div>';
    }
  } else {
    h += '<div class="card rows" style="margin-top:10px">';
    for (var i = 0; i < seats.length; i++) { var p = playerOf(v, seats[i]); h += '<div class="rrow">' + blobSVG(p.color, p.mood, 38) + ' ' + esc(p.name) + '<span class="pts">' + fmt(lg.points[seats[i]]) + ' điểm game này</span></div>'; }
    h += '</div>';
  }
  // Round 93: one connection line per human, from this match's
  // telemetry (lg.net — samples aggregated server-side per seat:
  // the path they rode + median/p90). Local seats simply read
  // "tại chỗ"; bots have no connection and are skipped. The card
  // only appears when at least one seat actually reported.
  if (lg.net && Object.keys(lg.net).length) {
    var netRows = '';
    for (var ni = 0; ni < seats.length; ni++) {
      var np2 = playerOf(v, seats[ni]);
      if (!np2 || np2.type !== 'human') continue;
      var nline;
      if (np2.local || np2.hostSeat) nline = '📶 tại chỗ';
      else if (lg.net[seats[ni]]) { var ne2 = lg.net[seats[ni]]; nline = '📶 ' + (ne2.path === 'rtc-direct' ? 'trực tiếp' : 'qua máy chủ') + ' · giữa ' + ne2.med + 'ms · cao ' + ne2.p90 + 'ms'; }
      else nline = '📶 chưa đo được';
      netRows += '<div class="rrow">' + blobSVG(np2.color, np2.mood, 32) + ' ' + esc(np2.name) + '<span class="pts" style="font-size:14px">' + nline + '</span></div>';
    }
    if (netRows) h += '<div class="card rows" style="margin-top:10px"><div class="muted" style="padding:2px 2px 6px">Kết nối ván này</div>' + netRows + '</div>';
  }
  var plv = v.playlist;
  if (plv && plv.active && plv.nextName && plv.nextInSec != null) {
    h += '<div class="card center" style="margin-top:10px"><div class="baloo" style="font-size:22px">🔁 Game tiếp theo: ' + esc(plv.nextName) + '</div>';
    h += '<p style="margin:4px 0">Tự bắt đầu sau <b>' + plv.nextInSec + '</b> giây · Game ' + plv.pos + '/' + plv.total + ' trong liên hoàn</p>';
    if (isHost) h += '<p style="margin:6px 0 0"><button class="btn pink" data-cmd="plStop">⏸ Dừng liên hoàn</button></p><p class="small muted" style="margin:6px 0 0">Bấm Chơi lại hoặc Chọn game khác cũng sẽ huỷ chế độ liên hoàn.</p>';
    h += '</div>';
  }
  if (isHost) h += '<p class="center" style="margin-top:16px"><button class="btn green" data-cmd="replay">Chơi lại ngay</button> <button class="btn blue" data-cmd="toChoosing">Chọn game khác</button> <button class="btn purple" data-cmd="continue">Bục vinh quang</button></p>';
  else if (!(plv && plv.active && plv.nextName)) h += '<p class="center muted">Ván này xong rồi! Chủ phòng sẽ chọn game tiếp theo, cứ ở yên trong phòng nhé.</p>';
  return h;
}
function podiumHTML(v, isHost) {
  var h = '<div class="card center"><h2 style="margin:0">Bục vinh quang</h2>' + scoreStrip(v);
  var top = v.standings.slice(0, 3);
  var order = top.length >= 2 ? [top[1], top[0], top[2]] : top;
  var heights = {}; if (top[0]) heights[top[0]] = 150; if (top[1]) heights[top[1]] = 105; if (top[2]) heights[top[2]] = 78;
  h += '<div class="podium">';
  for (var i = 0; i < order.length; i++) {
    if (!order[i]) continue;
    var p = playerOf(v, order[i]); var rank = v.standings.indexOf(order[i]) + 1;
    h += '<div class="pod">' + (rank === 1 ? '<span class="crownglow">' + crownSVG(64) + '</span><br>' : '') + '<span class="blobbob">' + blobSVG(p.color, 'reo', 86) + '</span><div class="baloo" style="font-size:19px">' + esc(p.name) + '</div><div class="col" style="height:' + heights[order[i]] + 'px;background:' + COLORS[p.color] + '">' + rank + '</div><div class="muted">' + fmt(p.score) + ' điểm</div></div>';
  }
  h += '</div>';
  h += '<div class="rows">';
  for (var j = 0; j < v.standings.length; j++) { var q = playerOf(v, v.standings[j]); h += '<div class="rrow"><b>' + (j + 1) + '</b>' + blobSVG(q.color, q.mood, 32) + ' ' + esc(q.name) + '<span class="pts">' + fmt(q.score) + '</span></div>'; }
  h += '</div>';
  if (isHost) h += '<p class="center" style="margin-top:14px"><button class="btn green" data-cmd="replay">Chơi lại game này</button> <button class="btn blue" data-cmd="toChoosing">Chọn game khác</button> <button class="btn pink" data-cmd="finish">Kết thúc</button></p>';
  else h += '<p class="center muted">' + (noTV(v) ? 'Đợi chủ phòng…' : 'Đợi màn hình lớn…') + '</p>';
  return h + '</div>';
}
function finalHTML(v, isHost) {
  var champ = playerOf(v, v.standings[0]);
  var h = '<div class="card center"><div class="crownglow">' + crownSVG(90) + '</div><span class="blobbob">' + blobSVG(champ.color, 'reo', 130) + '</span>';
  h += '<h2 style="margin:6px 0">NHÀ VÔ ĐỊCH: ' + esc(champ.name) + '</h2><div class="baloo" style="font-size:24px">' + fmt(champ.score) + ' điểm</div>';
  h += '<div class="rows" style="text-align:left">';
  for (var i = 0; i < v.standings.length; i++) { var p = playerOf(v, v.standings[i]); h += '<div class="rrow"><b>' + (i + 1) + '</b>' + blobSVG(p.color, p.mood, 32) + ' ' + esc(p.name) + '<span class="pts">' + fmt(p.score) + '</span></div>'; }
  h += '</div>';
  if (isHost) h += '<p style="margin-top:14px"><button class="btn green" data-cmd="playAgain">Chơi lại từ đầu</button></p>';
  return h + '</div>';
}
function viewSig(v) {
  if (!v) return 'none';
  var pl = S.role === 'player';
  var g = v.game;
  var gp = null;
  if (g) {
    if (g.id === 'day-ra') {
      gp = [g.id, g.phase, g.lastRound];
    } else if (g.id === 'ne-dan') {
      gp = [g.id, g.phase, g.lastRound];
    } else if (g.id === 'cuop-sao') {
      gp = [g.id, g.phase, g.lastRound];
    } else if (g.id === 'giu-vuong-mien') {
      gp = [g.id, g.phase, g.lastRound];
    } else if (g.id === 'chung-mot-than') {
      gp = [g.id, g.phase, g.owners, g.lastRound];
    } else if (g.id === 'day-hop') {
      gp = [g.id, g.phase, g.layout, g.lastRound];
    } else if (g.id === 'cheo-thuyen') {
      gp = [g.id, g.phase, g.lastRound];
    } else if (g.id === 'xe-tank') {
      gp = [g.id, g.phase, g.lastRound];
    } else if (g.id === 'dat-bom') {
      gp = [g.id, g.phase, g.lastRound];
    } else if (g.id === 'thu-thanh') {
      gp = [g.id, g.phase, g.lastRound];
    } else if (g.id === 'nguoi-que') {
      gp = [g.id, g.phase, g.lastRound];
    } else if (g.id === 'den-lua-nuoc') {
      gp = pl ? [g.id, g.phase, g.myEl, g.myHome, g.lastRound]
        : [g.id, g.phase, g.lastRound];
    } else if (g.id === 'ma-soi') {
      gp = pl ? [g.id, g.phase, g.night, g.aliveMap, g.deadList, g.myRole, g.myAlive, g.myWolfVote, g.wolfVotesIn, g.myGuardPick, g.mySeerPick, g.mySeerNotes, g.myVictim, g.myWitchSave, g.myWitchPoison, g.myWitchDone, g.voted, g.chatLog, g.exec, g.winner, g.points, g.lastRound, g.hunterSeat, g.lastShot]
        : [g.id, g.phase, g.night, g.aliveMap, g.deadList, g.dawnDeaths, g.voted, g.chatLog, g.exec, g.voteTally, g.winner, g.roles, g.points, g.lastRound];
    } else if (g.id === 'ca-ngua') {
      gp = pl ? [g.id, g.phase, g.turn, g.dice, g.horses, g.last, g.winner, g.myLegal, g.myTurn]
        : [g.id, g.phase, g.turn, g.dice, g.horses, g.last, g.winner, g.log];
    } else if (g.id === 'co-vua') {
      gp = pl ? [g.id, g.phase, g.turn, g.board, g.result, g.myLegal]
        : [g.id, g.phase, g.turn, g.board, g.result, g.log];
    } else if (g.id === 'co-caro') {
      gp = [g.id, g.phase, g.turn, g.board, g.result, g.lastMove, g.winLine];
    } else if (g.id === 'o-an-quan') {
      gp = [g.id, g.phase, g.turn, g.cells, g.piles, g.result, g.lastEvent];
    } else if (g.id === 'co-hum') {
      gp = [g.id, g.phase, g.turn, g.pts, g.cap, g.result, g.lastMove, S.hmSel, S.hmSelFor];
    } else if (g.id === 'chieu-tuong') {
      gp = [g.id, g.phase, g.turn, g.pts, g.check, g.result, g.lastMove, S.ctSel, S.ctSelFor];
    } else if (g.id === 'dua-may-bay') {
      gp = pl ? [g.id, g.phase, g.myGate, g.gatesDone, g.finOrder, g.lastRound]
        : [g.id, g.phase, g.lastRound];
    } else if (g.id === 'tien-len') {
      gp = pl ? [g.id, g.phase, g.counts, g.table, g.turn, g.leader, g.passed, g.finished, g.log, g.myHand, g.myTurn, g.myPassed, g.myRank, g.lastRound]
        : [g.id, g.phase, g.counts, g.table, g.turn, g.leader, g.passed, g.finished, g.log, g.winner, g.instantWin, g.lastRound];
    } else if (g.id === 'da-bong') {
      gp = pl ? [g.id, g.phase, g.myTeam, g.lastRound]
        : [g.id, g.phase, g.lastRound];
    } else if (g.id === 'ech-op') {
      gp = pl ? [g.id, g.phase, g.chamber, g.myState, g.myPassengerSeat, g.myCarrierSeat, g.myDoor, g.lastRound]
        : [g.id, g.phase, g.chamber, g.lastRound];
    } else if (g.id === 'can-goc') {
      var ck = '';
      if (g.cannons) for (var cs in g.cannons) { var cc9 = g.cannons[cs]; ck += cs + ':' + cc9.hp + (cc9.alive ? 1 : 0) + ':' + cc9.face + ';'; }
      // angle/power are NOT in the signature: they change on every
      // tick while aiming, and each signature change rebuilds the
      // whole SVG stage (160-segment terrain) — the aim collapse
      // found by the weak-profile sweep. patchPositions updates
      // the barrel lines and the aim chip directly instead.
      gp = pl ? [g.id, g.phase, g.turn, g.wind, g.myTurn, g.myCannon, ck, g.boom, g.lastRound, g.myWeapon, JSON.stringify(g.myAmmo || {})]
        : [g.id, g.phase, g.turn, g.wind, ck, g.shell ? 's' : '', g.boom, g.lastRound];
    } else {
      if (pl) {
      // PLAYER signature for the tap/answer games: keep only what the
      // phone actually renders and what changes on real game events.
      // Dropped vs the host signature: g.answered / g.statuses, which
      // track the OTHER players and are never drawn on the phone.
      // Rebuilding the controls mid-press is what ate real finger
      // presses; the host signature is unchanged.
      gp = [g.id, g.phase, g.round, g.points, g.lastRound, g.reveal, g.status, g.mine, g.myStreak];
    } else {
      gp = [g.id, g.phase, g.round, g.points, g.lastRound, g.reveal, g.status, g.answered, g.statuses, g.mine];
    }
    }
  }
  var pls = v.playlist ? [v.playlist.active ? 1 : 0, v.playlist.pos || 0, v.playlist.total || 0, v.playlist.nextName || '', v.playlist.nextInSec] : 0;
  var pstruct = (v.players || []).map(function (p) { return [p.seat, p.name, p.color, p.type, p.local ? 1 : 0, p.hostSeat ? 1 : 0, p.difficulty || '']; });
  // Scores/standings/gap/bubble are NOT in the signature: they change
  // on every score, death and bot quip, and each change used to
  // rebuild the whole page mid-play (the score/death judder).
  // patchScoreboard + renderMySeat paint them in place instead.
  return JSON.stringify([v.phase, pstruct, gp, v.lastGame, pls]);
}
var FIELD_GAMES = { 'day-ra': 1, 'ne-dan': 1, 'cuop-sao': 1, 'giu-vuong-mien': 1, 'xe-tank': 1, 'dat-bom': 1, 'thu-thanh': 1, 'chung-mot-than': 1, 'day-hop': 1, 'nguoi-que': 1, 'den-lua-nuoc': 1, 'ech-op': 1, 'da-bong': 1, 'can-goc': 1 };
// The phone's control cluster for the current screen, as a key: the
// cluster's CONTENT is a pure function of this key, so while the key is
// unchanged a state push may rebuild everything AROUND the controls
// but must never rebuild the controls themselves — a rebuilt DiscPad
// or button detaches the very node a finger is holding, and the held
// direction dies mid-press (the "bấm không ăn / giữ hướng bị rơi"
// complaint). render() transplants the live cluster nodes into the
// fresh markup instead (see clusterNodes).
function playerCtrlKey(v) {
  var g = v.game; if (!g) return '';
  var myB = g.blobs ? g.blobs[S.seat] : null;
  var ko = myB && !myB.alive ? '|ko' : '';
  switch (g.id) {
    case 'day-ra': case 'ne-dan': case 'xe-tank': case 'dat-bom': case 'thu-thanh': case 'nguoi-que':
      return g.id + '|' + g.phase + ko;
    case 'ech-op':
      return g.id + '|' + g.phase + '|' + (g.myState || '');
    case 'can-goc': {
      var mc = g.myCannon;
      return g.id + '|' + g.phase + '|' + (!mc || !mc.alive ? 'ko' : g.myTurn ? 'aim' : 'wait') + '|' + (g.myWeapon || '') + '|' + JSON.stringify(g.myAmmo || {});
    }
    case 'do-vui':
      return g.id + '|' + g.phase + '|' + g.round + '|' + (g.mine == null ? 'ans' : 'done');
    case 'ma-soi': {
      var k = g.id + '|' + g.phase + '|' + (g.myRole || '') + '|' + (g.myAlive ? 'alive' : 'dead');
      if (g.phase === 'night') k += '|' + (g.myWolfVote == null ? 0 : 1) + (g.myGuardPick == null ? 0 : 1) + (g.mySeerPick == null ? 0 : 1) + '|' + (g.myWitchDone ? 'wd' : '') + (g.wolvesIn ? 'wi' : '') + '|' + (g.myWitchSave ? 'ws' : '') + '|' + (g.myWitchPoison || '');
      if (g.phase === 'vote') k += '|' + (g.voted && g.voted[S.seat] ? 'voted' : '');
      return k;
    }
    case 'ca-ngua':
      return g.id + '|' + g.phase + '|' + (g.myTurn ? 'my' : 'other') + '|' + (g.dice || 0) + '|' + (g.myLegal || []).map(function (e) { return e.horse; }).join(',');
  }
  return g.id + '|' + g.phase;
}
function clusterNodes(root) {
  var out = [];
  var pw = root.querySelector('.padwrap'); if (pw) out.push(pw);
  var tb = root.querySelector('.tapbtn'); if (tb) out.push(tb);
  var og = root.querySelector('.optgrid'); if (og) out.push(og);
  var sg = root.querySelector('.symgrid'); if (sg) out.push(sg);
  var ct = root.querySelector('#chatText'); if (ct && ct.parentElement) out.push(ct.parentElement);
  var chs = root.querySelectorAll('[data-cmd="choose"]');
  for (var i = 0; i < chs.length; i++) { var pp = chs[i].parentElement; if (pp && out.indexOf(pp) < 0) out.push(pp); }
  var rl = root.querySelector('[data-cmd="roll"]'); if (rl && rl.parentElement && out.indexOf(rl.parentElement) < 0) out.push(rl.parentElement);
  return out;
}
// Round 106: the phase-normalized soccer signature. viewSig
// embeds the game phase exactly once ("da-bong","<phase>"); the
// hostPlayer's appended myView JSON carries it as "phase":"<p>".
// Normalizing both lets render() prove that two views differ
// ONLY by the in-match phase (goal <-> soccer) — everything else
// (score, round, players, timer base) is byte-identical.
function socNormSig(v, sig) {
  var g = v && v.game;
  if (!g || g.id !== 'da-bong' || (g.phase !== 'soccer' && g.phase !== 'goal')) return null;
  var out = sig.split('"da-bong","' + g.phase + '"').join('"da-bong","*"');
  out = out.split('"phase":"' + g.phase + '"').join('"phase":"*"');
  return out;
}
// Round 106: apply ONLY what a soccer phase flip changes.
// Player surface: re-fill the #socfrag wrapper (score line +
// goal banner, or pads + timer bar). Host/spectator surface:
// create/update/remove the two in-field banner nodes. Returns
// false (caller falls back to the full rebuild) when any node
// the partial path owns is missing.
function socPartialApply(v, rv, usePlayer) {
  var g = rv.game; if (!g) return false;
  var f = el('afield'); if (!f) return false;
  if (usePlayer) {
    var fr = el('socfrag');
    if (!fr) return false;
    fr.innerHTML = soccerFragHTML(rv, g);
    return true;
  }
  var bn = el('goalbanner'), ln = el('goalline');
  if (g.phase === 'goal' && g.goalInfo) {
    if (!bn) { bn = document.createElement('div'); bn.id = 'goalbanner'; bn.className = 'goalbanner'; f.appendChild(bn); }
    var bt = soccerBannerText(g);
    if (bn._h !== bt) { bn._h = bt; bn.textContent = bt; }
    if (!ln) { ln = document.createElement('div'); ln.id = 'goalline'; ln.className = 'center baloo'; ln.style.cssText = 'font-size:21px;position:relative;z-index:6'; f.appendChild(ln); }
    var lh = soccerLineHTML(v, g);
    if (ln._h !== lh) { ln._h = lh; ln.innerHTML = lh; }
  } else {
    if (bn) bn.remove();
    if (ln) ln.remove();
  }
  return true;
}
function render() {
  var app = el('app');
  // Round 75: the ROOM's mode is the truth (Round 68) — sync the
  // session's lobby-shape flags from every host view, so a host
  // who reopens a room in a fresh tab (session flags lost) still
  // gets the furniture of the mode they actually created: an
  // online room must never sprout the TV lobby's giant code, QR
  // and host-plays box, and a same-machine room never the link.
  if (S.role === 'host' && S.view && S.view.mode) {
    S.phoneMode = S.view.mode === 'online';
    S.kbRoom = S.view.mode === 'kb';
    S.mixRoom = S.view.mode === 'mix';
  }
  // Local keyboard panels live outside #app and must repaint even when
  // the main view signature is unchanged (peek/cursor state), and clear
  // themselves when the host leaves a game — so they run on EVERY
  // render() invocation, before any early return below.
  renderLocalPanels();
  // The my-seat section (phone mode) lives inside #app but, exactly
  // like the local panels, must repaint on its own signature — the
  // host's private view can change (a dealt hand, a witch toggle)
  // while the public stage signature stands still.
  renderMySeat();
  // Round 92: a parked tab renders exactly one thing — the notice
  // that its seat lives elsewhere now. Nothing else may paint (the
  // poll is gated, the socket is dropped, act/sendPad refuse).
  if (S.parked) {
    if (app.classList) { app.classList.remove('playhud'); app.classList.remove('perf'); }
    if (S.sig !== 'park') {
      S.sig = 'park'; S.ctrlKey = '';
      app.innerHTML = '<div class="card center"><h2>🔄 Ghế này đã được mở ở nơi khác</h2><p class="muted">Cùng một ghế đang được dùng ở một tab hoặc thiết bị khác — tab này đã dừng điều khiển để hai nơi không giành nhau. Muốn chơi tiếp tại đây, về trang chính và bấm "Vào lại ghế" — lần mở mới nhất sẽ giữ ghế.</p><p><button class="btn blue" data-cmd="parkHome">Về trang chính</button></p></div>';
    }
    return;
  }
  if (!S.role) { if (app.classList) { app.classList.remove('playhud'); app.classList.remove('perf'); } if (S.sig !== 'home') { S.sig = 'home'; S.ctrlKey = ''; app.innerHTML = homeHTML(); fillHomeDefaults(); } return; }
  var v = S.view;
  if (!v) { app.innerHTML = '<div class="card center"><h2>Đang nối phòng…</h2><p class="muted">Nếu chờ lâu vẫn không vào được, phòng có thể đã đóng hoặc hết hạn.</p><p><button class="btn ghost" data-cmd="reload">Về trang chính</button></p></div>'; return; }
  // Round 91: every applied view passes here exactly once — resolve
  // any command verdict it carries (a host-run rejection reaches the
  // player ONLY this way; DO-run verdicts usually resolve earlier,
  // in the action response, and this call then no-ops).
  noteAck(v);
  if (app.classList) app.classList.toggle('playhud', !!(S.role === 'host' && !S.phoneMode && v.phase === 'playing' && v.game && FIELD_GAMES[v.game.id]));
  // PERF (the Round 23 effect strip) covers EVERY game while playing
  // — the user ordered the strip for all games, not just field games
  // (2026-11-27). playhud stays field-only: it is a layout mode for
  // the big arena, not an effects mode.
  if (app.classList) app.classList.toggle('perf', !!(v.phase === 'playing' && v.game));
  // Round 68: in an ONLINE room the creator is a player like
  // everyone else — during a match (and at results) their page
  // IS the player page (their own stage + controls), not the TV
  // host page with a panel bolted on. The lobby stays the host
  // lobby (that is where the host powers live). hpSeat is the
  // creator's seat; rv is the player-shaped view (game = myView).
  var hpSeat = (S.role === 'host' && S.phoneMode && v.phase !== 'lobby' && v.phase !== 'choosing') ? mySeatOf(v) : null;
  S.hostPlayer = hpSeat != null;
  S.hSeat = hpSeat;
  var rv = v;
  if (hpSeat != null && v.myView) { rv = {}; for (var rk in v) rv[rk] = v[rk]; rv.game = v.myView; }
  var usePlayer = S.role === 'player' || hpSeat != null;
  if (app.classList) app.classList.toggle('deskplay', !!((S.role === 'player' || S.hostPlayer) && window.innerWidth >= 1100));
  var sig = viewSig(v);
  // Round 68: the online creator's page renders from myView —
  // a myView-only change (a witch toggle, a dealt hand) must
  // repaint it even when the public signature stands still.
  if (S.role === 'host' && S.phoneMode && v.myView) sig += '|mv' + JSON.stringify(v.myView);
  var sigN = socNormSig(v, sig);
  if (sig === S.sig) return;
  // Round 106: phase-aware partial render. A soccer goal
  // celebration and the kickoff that follows differ ONLY in the
  // goal banner/line (host surface) or the player fragment —
  // the field, the movers and their canvas layer persist. When
  // the phase-normalized signature of the incoming view equals
  // the stored one and both phases are in-match, apply just that
  // delta and skip the full-page rebuild (measured Round 104:
  // 18.7–32.8 ms of JS per transition, whole-transition
  // longtasks 59–111 ms at the ×4 profile). Strictly opt-in:
  // soccer only, both surfaces checked, any missing node falls
  // back to the full rebuild below.
  if (sigN && sigN === S._socNorm && (S._socPhase === 'soccer' || S._socPhase === 'goal') && v.phase === 'playing' && rv.phase === 'playing' && rv.game && rv.game.id === 'da-bong' && (rv.game.phase === 'soccer' || rv.game.phase === 'goal') && S._socSurf === (usePlayer ? 'p' : 'h') && socPartialApply(v, rv, usePlayer)) {
    S.sig = sig; S._socNorm = sigN; S._socPhase = rv.game.phase; S._socSurf = usePlayer ? 'p' : 'h';
    if (usePlayer) { var savedSeat106 = S.seat; if (S.hostPlayer) S.seat = hpSeat; S.ctrlKey = playerCtrlKey(rv); S.seat = savedSeat106; }
    afterRender(rv);
    return;
  }
  var transplant = null;
  if (usePlayer && rv.phase === 'playing' && rv.game) {
    var savedSeatT = S.seat; if (S.hostPlayer) S.seat = hpSeat;
    var key = playerCtrlKey(rv);
    S.seat = savedSeatT;
    if (S.ctrlKey === key) transplant = clusterNodes(document);
    S.ctrlKey = key;
  } else S.ctrlKey = '';
  S.sig = sig;
  // Round 106: soccer partial-render bookkeeping — the normalized
  // signature/phase/surface of the view this DOM was built from.
  S._socNorm = sigN; S._socPhase = (rv.game && rv.game.id === 'da-bong') ? rv.game.phase : null; S._socSurf = usePlayer ? 'p' : 'h';
  S.fieldRect = null; // stage DOM is new: any cached field size is stale
  var savedSeatR = S.seat; if (S.hostPlayer) S.seat = hpSeat;
  var pageHTML = S.role === 'spectator' ? specHTML(v) : (S.role === 'host' && !usePlayer ? hostHTML(v) : playerHTML(rv));
  if (S.hostPlayer && (v.phase === 'results' || v.phase === 'podium' || v.phase === 'final')) pageHTML += '<div class="card center" style="margin-top:10px"><div class="baloo" style="font-size:17px;margin-bottom:8px">👑 Bạn là chủ phòng</div><button class="btn green" data-cmd="replay">Chơi lại ngay</button> <button class="btn blue" data-cmd="toChoosing">Chọn game khác</button>' + (v.phase === 'results' ? ' <button class="btn purple" data-cmd="continue">Bục vinh quang</button>' : '') + '</div>';
  app.innerHTML = pageHTML;
  if (app.classList) { app.classList.remove('vin'); void app.offsetWidth; app.classList.add('vin'); }
  if (transplant && transplant.length) {
    var fresh = clusterNodes(app);
    if (fresh.length === transplant.length) {
      var activeEl = document.activeElement;
      var caret = activeEl && activeEl.id === 'chatText' ? activeEl.selectionStart : -1;
      for (var ti = 0; ti < fresh.length; ti++) fresh[ti].parentNode.replaceChild(transplant[ti], fresh[ti]);
      if (activeEl && activeEl.id === 'chatText' && document.activeElement !== activeEl) {
        activeEl.focus();
        try { activeEl.setSelectionRange(caret, caret); } catch (e) {}
      }
    }
  }
  afterRender(rv);
  S.seat = savedSeatR;
}
function checkRoundWin(v) {
  var lr = v.game.lastRound; if (!lr) return;
  var key = v.game.id + ':' + lr.round + ':' + v.game.phase;
  if (S.fxRound === key) return;
  S.fxRound = key;
  var myPts = null; var max = -1; var k;
  if (lr.points) { for (k in lr.points) { if (lr.points[k] > max) max = lr.points[k]; } myPts = lr.points[S.seat]; }
  else if (lr.entries) { for (var i = 0; i < lr.entries.length; i++) { if (lr.entries[i].points > max) max = lr.entries[i].points; if (lr.entries[i].seat === S.seat) myPts = lr.entries[i].points; } }
  if (myPts != null && myPts > 0 && myPts === max) vibrate([70, 50, 70]);
}
function afterRender(v) {
  if (v.phase === 'results' && v.lastGame) {
    var k = 'r' + v.lastGame.at;
    if (S.fxConfetti !== k) { S.fxConfetti = k; confetti(1); sfxWin(); }
  }
  if (v.phase === 'podium' || v.phase === 'final') {
    var k2 = 'p' + (v.lastGame ? v.lastGame.at : 0) + v.phase;
    if (S.fxConfetti !== k2) { S.fxConfetti = k2; confetti(3); sfxWin(); }
  }
  if (S.role === 'player' && v.game) {
    if (v.game.id === 'do-vui' && v.game.phase === 'reveal' && v.game.reveal) {
      var key = 'q' + v.game.round + ':' + v.game.round;
      if (S.fxReveal !== key) {
        S.fxReveal = key;
        if (v.game.mine != null && v.game.mine === v.game.reveal.correct) { sfxCorrect(); vibrate(80); }
        else sfxWrong();
      }
    }
    checkRoundWin(v);
  }
  if (S.role === 'player' && v.phase === 'results' && v.lastGame) {
    var mine = v.lastGame.points[S.seat] || 0; var max = 0; var kk;
    for (kk in v.lastGame.points) if (v.lastGame.points[kk] > max) max = v.lastGame.points[kk];
    var key3 = 'w' + v.lastGame.at;
    if (S.fxRound !== key3) { S.fxRound = key3; if (mine > 0 && mine === max) { sfxWin(); vibrate([70, 50, 70]); } }
  }
  // The full render above rebuilt the field DOM from scratch: arena
  // pieces were created at their CSS default position (centre). Patch
  // them onto the current view NOW, in the same task, so the browser
  // never paints the centred frame (the life-loss centre-flash).
  patchPositions(v);
}
function countUp(row) {
  var out = row.querySelector('.gv'); if (!out) return;
  var gd = row.querySelector('.gd'); if (gd) gd.textContent = row.getAttribute('data-difftext') || '';
  var target = row.getAttribute('data-value');
  if (target === '' || target === null) { out.textContent = '—'; return; }
  var val = +target; var t0 = Date.now();
  var iv = setInterval(function () {
    var p = Math.min(1, (Date.now() - t0) / 600);
    out.textContent = fmt(val * p);
    if (p >= 1) clearInterval(iv);
  }, 40);
}
// Decorative effects are MUTED while a game is playing (user's
// order: strip every excess effect for smoothness). Spark bursts,
// ghosts, trails, warning pings, screen shakes and the slow-mo
// class all create DOM nodes and force style/layout work in the
// middle of play; the essential feedback that remains is the hit
// flash on the blob itself and the K.O. banner (plain class/text
// changes, no new nodes).
function fxMuted() { return !!(S.view && S.view.phase === 'playing'); }
function fxSparks(field, x, y, colorHex, n, fam) {
  if (fxMuted()) return;
  var fp = famPct(fam || 'std', x, y);
  for (var i = 0; i < n; i++) {
    var s = document.createElement('span');
    s.className = 'fx-spark';
    s.style.left = fp[0] + '%';
    s.style.top = fp[1] + '%';
    s.style.background = colorHex; s.style.color = colorHex;
    field.appendChild(s);
    var ang = Math.random() * Math.PI * 2; var dist = 22 + Math.random() * 48;
    var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
    (function (node, mx, my) {
      requestAnimationFrame(function () {
        node.style.transform = 'translate(' + mx + 'px,' + my + 'px) scale(.3)';
        node.style.opacity = '0';
      });
      setTimeout(function () { node.remove(); }, 680);
    })(s, dx, dy);
  }
}
function fxGhost(field, pos, colorName) {
  if (fxMuted()) return;
  var s = document.createElement('span');
  s.className = 'fx-ghost';
  s.style.left = PX(pos.x) + '%';
  s.style.top = PY(pos.y) + '%';
  s.innerHTML = orbSVG(colorName, 40);
  field.appendChild(s);
  requestAnimationFrame(function () { s.style.opacity = '0'; });
  setTimeout(function () { s.remove(); }, 540);
}
function fxTrail(field, ball) {
  if (fxMuted()) return;
  var s = document.createElement('span');
  s.className = 'fx-trail';
  s.style.left = PX(ball.x) + '%';
  s.style.top = PY(ball.y) + '%';
  field.appendChild(s);
  setTimeout(function () { s.remove(); }, 320);
}
function fxWarn(field, ball) {
  if (fxMuted()) return;
  var cx = Math.max(-15, Math.min(15, ball.x)), cy = Math.max(-8.5, Math.min(8.5, ball.y));
  var s = document.createElement('span');
  s.className = 'awarn';
  s.style.left = PX(cx) + '%';
  s.style.top = PY(cy) + '%';
  field.appendChild(s);
  setTimeout(function () { s.remove(); }, 580);
}
function fxKO(name) {
  var b = el('kobanner'); if (!b) return;
  var sub = el('kosub'); if (sub) sub.textContent = name + ' bị loại!';
  b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  if (S._koT) clearTimeout(S._koT);
  S._koT = setTimeout(function () { b.classList.remove('show'); }, 1600);
}
function fxShake(field, big) {
  if (fxMuted()) return;
  var cls = big ? 'shake-big' : 'shake';
  field.classList.remove('shake'); field.classList.remove('shake-big');
  requestAnimationFrame(function () { field.classList.add(cls); });
  setTimeout(function () { field.classList.remove(cls); }, big ? 480 : 330);
}
function fxSlowmo(field) {
  if (fxMuted()) return;
  field.classList.add('slowmo');
  if (S._smT) clearTimeout(S._smT);
  S._smT = setTimeout(function () { field.classList.remove('slowmo'); }, 620);
}
function fxFlash(seat) {
  var node = el('ablob-' + seat); if (!node) return;
  node.classList.remove('hitflash');
  requestAnimationFrame(function () { node.classList.add('hitflash'); });
  setTimeout(function () { node.classList.remove('hitflash'); }, 240);
}
// Round 36: a teleport (ring-out respawn, kickoff reset, a star's
// replacement) used to be a silent pop — the mover vanished at one
// spot and appeared at another with no event the eye could read,
// which players reported as "things disappear and reappear by
// themselves". The strip rules forbid new DOM nodes mid-play, so
// the materialisation reuses the sanctioned one-shot spawnPop
// animation (kept alive in perf mode for exactly this purpose):
// the mover visibly grows/fades in at its new spot.
function fxPop(node) {
  if (!node) return;
  // Round 88A: a canvas-painted mover has no painted DOM visual to
  // grow — record the pop on its raf entry and the canvas applies
  // the same fade/grow over ~300 ms (see cvDrawMover).
  var cvE = S.raf && S.raf[node.id];
  if (cvE && cvE.cv && cvE._cvReady) { cvE._popAt = performance.now(); return; }
  var now = performance.now();
  if (node._popAt && now - node._popAt < 400) return;
  node._popAt = now;
  // Round 49: the old .pop class relied on the spawnPop CSS
  // animation, but the perf strip sets animation:none !important
  // on everything during play, so the materialisation NEVER ran
  // and every teleport (ring-out respawn, kickoff) was a silent
  // pop — the user's "người biến mất rồi hiện ra". Inline styles
  // plus a transition are NOT stripped: fade/grow the visual in.
  var vis = node.querySelector('.mascotimg') || node.querySelector('svg') || node;
  vis.style.transition = 'opacity .3s ease-out, transform .3s ease-out';
  vis.style.opacity = '0';
  if (vis !== node) vis.style.transform = 'scale(.3)';
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      vis.style.opacity = '';
      if (vis !== node) vis.style.transform = '';
      setTimeout(function () { vis.style.transition = ''; }, 340);
    });
  });
}
function arenaFX(v, g) {
  var field = el('afield');
  var key = g.id + '|' + g.round + '|' + g.phase;
  if (!S.fxP || S.fxP.key !== key) {
    S.fxP = { key: key, blobs: {}, ballN: -1, nearCd: 0, trailAt: 0 };
    for (var s0 in g.blobs) S.fxP.blobs[s0] = { x: g.blobs[s0].x, y: g.blobs[s0].y, lives: g.blobs[s0].lives, alive: g.blobs[s0].alive };
    if (g.balls) S.fxP.ballN = g.balls.length;
    return;
  }
  var P = S.fxP;
  var lostLife = {};
  for (var seat in g.blobs) {
    var cur = g.blobs[seat]; var prev = P.blobs[seat];
    var pl = playerOf(v, +seat);
    var colName = pl ? pl.color : 'blue'; var colHex = COLORS[colName] || COLORS.blue;
    if (prev && prev.alive && !cur.alive) {
      if (field) { fxKO(pl ? pl.name : ''); fxShake(field, true); fxSlowmo(field); fxSparks(field, cur.x, cur.y, colHex, 16); }
      sfxBoom(); if (+seat === S.seat) vibrate([90, 40, 90]);
    } else if (prev && cur.alive && cur.lives < prev.lives) {
      lostLife[seat] = true;
      fxFlash(seat);
      if (field) { fxShake(field, false); fxSparks(field, cur.x, cur.y, colHex, 7); }
      sfxThud(); if (+seat === S.seat) vibrate(120);
    } else if (prev && cur.alive && prev.alive && field) {
      var moved = Math.hypot(cur.x - prev.x, cur.y - prev.y);
      if (moved > 1.4) {
        fxGhost(field, prev, colName);
        fxGhost(field, { x: (cur.x + prev.x) / 2, y: (cur.y + prev.y) / 2 }, colName);
        sfxDash();
      }
    }
    P.blobs[seat] = { x: cur.x, y: cur.y, lives: cur.lives, alive: cur.alive };
  }
  // Pickup bursts, same snapshot pattern: a banked star (Cướp Sao), a
  // crown changing hands (Giữ Vương Miện) and a temple gem being taken
  // each pop a small spark burst in the game's own colour.
  if (g.id === 'cuop-sao' && g.stars && g.blobs) {
    // A star that leaves the field was eaten. The pickup had NO
    // in-play feedback at all (the deposit burst is muted by the
    // strip), so the star seemed to vanish by itself. Flash the
    // eater — the sanctioned class-only channel.
    if (!P.stars) { P.stars = {}; for (var sp0 = 0; sp0 < g.stars.length; sp0++) P.stars[g.stars[sp0].id] = { x: g.stars[sp0].x, y: g.stars[sp0].y }; }
    else {
      var nowIds = {};
      for (var sp1 = 0; sp1 < g.stars.length; sp1++) nowIds[g.stars[sp1].id] = 1;
      for (var spId in P.stars) {
        if (nowIds[spId]) continue;
        var spPrev = P.stars[spId]; var bestSeat = null; var bestD = 2.2;
        for (var spSeat in g.blobs) {
          var spB = g.blobs[spSeat]; if (!spB.alive) continue;
          var spD = Math.hypot(spB.x - spPrev.x, spB.y - spPrev.y);
          if (spD < bestD) { bestD = spD; bestSeat = spSeat; }
        }
        if (bestSeat !== null) fxFlash(+bestSeat);
      }
      P.stars = {};
      for (var sp2 = 0; sp2 < g.stars.length; sp2++) P.stars[g.stars[sp2].id] = { x: g.stars[sp2].x, y: g.stars[sp2].y };
    }
  }
  if (g.id === 'cuop-sao' && g.banked && g.blobs) {
    if (!P.banked) { P.banked = {}; for (var bk0 in g.banked) P.banked[bk0] = g.banked[bk0]; }
    for (var bkS in g.banked) {
      if (P.banked[bkS] != null && g.banked[bkS] > P.banked[bkS] && field && g.blobs[bkS]) {
        fxSparks(field, g.blobs[bkS].x, g.blobs[bkS].y, '#FFD93D', 8);
        beep(1180, 0.07, 'sine', 0.1);
      }
      P.banked[bkS] = g.banked[bkS];
    }
  }
  if (g.id === 'giu-vuong-mien' && g.crown && g.blobs) {
    var holderNow = g.crown.holder || 0;
    if (P.holder === undefined) P.holder = holderNow;
    else if (holderNow && holderNow !== P.holder && field && g.blobs[holderNow]) {
      fxSparks(field, g.blobs[holderNow].x, g.blobs[holderNow].y, '#FFC93D', 10);
      beep(880, 0.08, 'triangle', 0.11);
    }
    P.holder = holderNow;
  }
  if (g.id === 'den-lua-nuoc' && g.gems) {
    if (!P.gems) { P.gems = {}; for (var gm0 = 0; gm0 < g.gems.length; gm0++) P.gems[g.gems[gm0].id] = g.gems[gm0].taken; }
    for (var gmI = 0; gmI < g.gems.length; gmI++) {
      var gmNow = g.gems[gmI];
      if (P.gems[gmNow.id] === false && gmNow.taken && field) {
        fxSparks(field, gmNow.x, gmNow.y, gmNow.el === 'lua' ? '#FF7A4D' : '#4FC3F7', 9);
        beep(990, 0.07, 'sine', 0.1);
      }
      P.gems[gmNow.id] = gmNow.taken;
    }
  }
  if (g.id === 'da-bong' && g.scoreboard) {
    var totNow = (g.scoreboard.do || 0) + (g.scoreboard.xanh || 0);
    if (P.goals === undefined) P.goals = totNow;
    else if (totNow > P.goals) {
      if (field) {
        fxShake(field, true);
        var gx9 = g.goalInfo && g.goalInfo.team === 'do' ? 17.5 : -17.5;
        fxSparks(field, gx9, 6.7, '#FFE066', 18, 'soc');
      }
      sfxWin();
      P.goals = totNow;
    }
  }
  if (g.id === 'ech-op' && typeof g.fliesEaten === 'number') {
    if (P.flies === undefined) P.flies = g.fliesEaten;
    else if (g.fliesEaten > P.flies) { beep(1180, 0.07, 'sine', 0.1); P.flies = g.fliesEaten; }
  }
  if (g.id === 'can-goc') {
    var boomAt = g.boom ? g.boom.at : 0;
    if (P.boomAt === undefined) P.boomAt = boomAt;
    else if (boomAt && boomAt !== P.boomAt) {
      if (field) { fxShake(field, true); fxSparks(field, g.boom.x, g.boom.y, '#FFB35C', 14); }
      sfxBoom();
      P.boomAt = boomAt;
    }
  }
  var ring = el('aring');
  if (ring && g.id === 'day-ra' && g.arenaR) ring.classList.toggle('danger', g.arenaR <= 5.5);
  // Né Laze needs no ball FX: the beam's own blink IS the telegraph.
}
// Create/move/remove the transient field entities (shells, slimes)
// whose DOM nodes cannot be rendered once by hostStage: they are keyed
// by server id inside #afield and pruned when the server drops them.
// Coordinate families: 'std' games simulate in a 32x18 space
// (x in [-16,16], y in [-9,9]); soccer ('soc') in 38x19.2.
function PX(x) { return (x + 16) / 32 * 100; }
function PY(y) { return (y + 9) / 18 * 100; }
function PSX(x) { return (x + 19) / 38 * 100; }
function PSY(y) { return (y + 9.6) / 19.2 * 100; }
function famPct(fam, x, y) { return fam === 'soc' ? [PSX(x), PSY(y)] : fam === 'pct' ? [x, y] : [PX(x), PY(y)]; }
// Round 76: faint blast-cross preview under every live bomb, so a
// player can SEE where the blast will reach while the fuse runs.
function syncBombPvs(g) {
  var field = el('afield'); if (!field) return;
  var reg = S._bpvReg || (S._bpvReg = {});
  var seen = {};
  (g.bombs || []).forEach(function (b) {
    (b.cells || []).forEach(function (cell, i) {
      var id = 'bpv-' + b.id + '-' + i; seen[id] = 1;
      var n = reg[id];
      if (!n || n.parentElement !== field) { n = document.createElement('div'); n.className = 'abpv'; n.id = id; field.appendChild(n); reg[id] = n; n._bk = null; }
      // Round 106: a preview cell's position is a pure function of
      // its grid cell — rewrite the styles only when the cell the
      // node stands for actually changes.
      var bk106 = cell[0] + ',' + cell[1];
      if (n._bk !== bk106) { n._bk = bk106; n.style.left = (cell[0] * 6.25 + 3.125) + '%'; n.style.top = (cell[1] * 11.1111) + '%'; }
    });
  });
  for (var id in reg) if (!seen[id]) { if (reg[id].parentElement) reg[id].remove(); delete reg[id]; }
}
function syncDyn(items, prefix, cls, decorate) {
  var field = el('afield');
  if (!field) return;
  var seen = {};
  var reg = S._dynReg || (S._dynReg = {});
  var myReg = reg[prefix] || (reg[prefix] = {});
  for (var i = 0; i < items.length; i++) {
    var it = items[i]; var id = prefix + it.id; seen[id] = 1;
    var n = el(id);
    if (!n) {
      n = document.createElement('div');
      n.id = id; n.className = cls;
      if (decorate) decorate(n, it);
      n.classList.add('pop');
      field.appendChild(n);
    }
    myReg[id] = n;
    moveEl(n, it.x, it.y, 'std', it.vx, it.vy);
  }
  // Prune from the JS registry instead of a querySelectorAll sweep
  // over the field on every apply (profiled Round 30: the sweeps
  // were a steady per-step tax in shell/slime-heavy games).
  for (var rid in myReg) if (!seen[rid]) { var rn = el(rid) || myReg[rid]; if (rn) rn.remove(); delete myReg[rid]; if (S.raf) delete S.raf[rid]; }
}
// Round 106: syncDyn decorates a node only at creation, so state
// classes that flip mid-life never reached the twin — proven on
// the pre-round build: a taken temple gem stayed visible for the
// rest of the match, and ghost slimes never flickered (the view's
// vis flag toggled while the twin's class and opacity stood
// still, so the render disagreed with the engine's hit rules).
// This guarded sync re-asserts the class string only when it
// actually changes (the canvas twin keeps its cvhide token).
function syncDynCls(items, prefix, clsOf) {
  for (var i = 0; i < items.length; i++) {
    var n = el(prefix + items[i].id); if (!n) continue;
    var c = clsOf(items[i]);
    if (n._dc106 !== c) {
      n._dc106 = c;
      n.className = c + (n.classList && n.classList.contains('cvhide') ? ' cvhide' : '');
    }
  }
}
// Index-keyed variant for the dodge/shared balls (no server id): nodes
// are nball-<index>, created/pruned as the ball count changes, so the
// host stage never rebuilds when a ball spawns.
function syncDynIdx(items, prefix, cls) {
  var field = el('afield');
  if (!field) return;
  for (var i = 0; i < items.length; i++) {
    var id = prefix + i;
    var n = el(id);
    if (!n) {
      n = document.createElement('div');
      n.id = id; n.className = cls;
      n.classList.add('pop');
      field.appendChild(n);
    }
    moveEl(n, items[i].x, items[i].y, 'std', items[i].vx, items[i].vy);
  }
  var reg2 = S._dynReg || (S._dynReg = {});
  var myReg2 = reg2[prefix] || (reg2[prefix] = {});
  for (var i2 = 0; i2 < items.length; i2++) myReg2[prefix + i2] = el(prefix + i2);
  for (var rid2 in myReg2) {
    var idx2 = +(rid2 || '').slice(prefix.length);
    if (!(idx2 >= 0 && idx2 < items.length)) { var rn2 = el(rid2) || myReg2[rid2]; if (rn2) rn2.remove(); delete myReg2[rid2]; if (S.raf) delete S.raf[rid2]; }
  }
}
// Né Laze beams, keyed by laser id. A beam's geometry never moves,
// so each element is placed once; only its class flips warn -> fire
// (which also thickens it). One or two thin flat divs on screen —
// far cheaper than the cannonball movers they replaced.
function syncLasers(lasers) {
  var field = el('afield');
  if (!field) return;
  var seen = {};
  for (var i = 0; i < lasers.length; i++) {
    var L = lasers[i];
    var id = 'laser-' + L.id;
    seen[id] = 1;
    var n = el(id);
    if (!n) {
      n = document.createElement('div');
      n.id = id;
      field.appendChild(n);
      // A new beam just telegraphed: one soft audio cue on the big
      // screen (the second warning channel), throttled so double
      // spawns do not stack.
      if (S.role === 'host' && performance.now() - (window.__lzCue || 0) > 350) { window.__lzCue = performance.now(); sfxWhoosh(); }
    }
    var key = L.axis + '|' + L.kind + '|' + L.state + '|' + (L.track ? 't' : '');
    if (n._lk !== key) {
      n._lk = key;
      n.className = 'alaser ' + L.axis + ' ' + L.kind + ' ' + L.state + (L.track ? ' track' : '');
      // Round 63 (user: cannot tell when to jump): during the warn
      // window every beam carries its own instruction pill — the
      // decision no longer depends on reading colour/shape alone.
      var kids = L.kind === 'high' ? '<i></i><i></i>' : '';
      if (L.state === 'warn') kids += '<span class="alab">' + (L.kind === 'low' ? '⬆ NHẢY!' : '⬇ ĐỨNG YÊN') + '</span>';
      n.innerHTML = kids;
      n._kids = L.kind === 'high' ? 1 : 0;
      n._thick = L.state === 'warn' ? 0.35 : 2.0; // fire thickness == the exact hit band (2 x LASER_HIT)
    }
    // Position writes run on EVERY apply, not only on class change:
    // a tracking beam's pos moves each tick during its warn phase.
    var thick = n._thick || 0.35;
    if (L.axis === 'h') {
      var hh = thick / 18 * 100;
      n.style.left = '0px'; n.style.width = '100%';
      n.style.top = (PY(L.pos) - hh / 2) + '%'; n.style.height = hh + '%';
    } else {
      var ww = thick / 32 * 100;
      n.style.top = '0px'; n.style.height = '100%';
      n.style.left = (PX(L.pos) - ww / 2) + '%'; n.style.width = ww + '%';
    }
  }
  var olds = field.querySelectorAll('.alaser');
  for (var j = 0; j < olds.length; j++) if (!seen[olds[j].id]) olds[j].remove();
}
// Bomber blast cells, keyed by grid cell: created/pruned from the live
// view so explosions no longer force a stage rebuild. Cell (c, r) of
// the 15x9 grid spans exactly 2x2 game units.
function syncBlasts(blasts) {
  var field = el('afield');
  if (!field) return;
  var seen = {};
  for (var i = 0; i < blasts.length; i++) {
    var cells = blasts[i].cells || [];
    for (var j = 0; j < cells.length; j++) {
      var c = cells[j][0], r = cells[j][1];
      var id = 'blast-' + c + '-' + r; seen[id] = 1;
      if (!el(id)) {
        var n = document.createElement('div');
        n.id = id; n.className = 'ablast';
        n.style.left = (c * 6.25 + 3.125) + '%'; n.style.top = (r * 11.1111) + '%';
        n.style.width = '6.25%'; n.style.height = '11.1111%';
        field.appendChild(n);
      }
    }
  }
  var regB = S._dynReg || (S._dynReg = {});
  var myRegB = regB['blast-'] || (regB['blast-'] = {});
  for (var sid in seen) { var sn = el(sid); if (sn) myRegB[sid] = sn; }
  for (var ridB in myRegB) if (!seen[ridB]) { var rnB = el(ridB) || myRegB[ridB]; if (rnB) rnB.remove(); delete myRegB[ridB]; }
}
// ---------------------------------------------------------------------
// rAF position interpolation, transform edition. patchPositions records
// TARGET positions (in game units) through moveEl; one
// requestAnimationFrame loop eases each element toward its target and
// writes a GPU-composited transform: translate3d(...) instead of
// left/top (no layout, no paint of the element's box). Elements sit at
// left:0/top:0 of the field; the pixel offset comes from the field rect
// and each element's own centring is appended (translate(-50%,-50%),
// or the crown's -135% hover; margin-centred pieces need nothing).
// First placement of any element SNAPS exactly to target in the same
// task as the render: the centre-flash guard is preserved. On top of
// easing, the loop EXTRAPOLATES: views carry vx/vy in units per tick,
// and the rendered target leads the last server position by a TIME
// budget (SMOOTH3: up to 400 ms of dead reckoning at the 62.5 ms
// tick), so motion runs ahead of the tick instead of trailing it —
// and when a state push is delayed, movers keep gliding on their
// last velocity for up to 400 ms instead of freezing mid-glide; the
// exponential ease (tau 40) absorbs the correction when fresh state
// lands. The loop still reads the field's .slowmo class and
// stretches its time constant ~6x. Without rAF, moveEl falls back to
// left/top percentages and the CSS transitions carry the motion.
var RAF_OK = typeof requestAnimationFrame === 'function';
var RAF_TAU = 30;
// Snapshot-interpolation delay for non-predicted movers: the render
// runs this far behind the newest anchor, between the last two
// anchors, so delivery jitter cannot move the rendered path.
var INTERP_MS = 100;
var TICK_MS_CLIENT = 1000 / 60; // Round 98: matches the engine's 1/60s sim tick
function moverMode(node) {
  var c = ' ' + (node.className || '') + ' ';
  if (c.indexOf(' acrown ') >= 0) return 'crown';
  if (c.indexOf(' ashell ') >= 0 || c.indexOf(' aslime ') >= 0 || c.indexOf(' tgem ') >= 0 || c.indexOf(' ffly ') >= 0) return 'm';
  return 'c';
}
// Round 102: the field rect used for mover placement must be the
// PADDING box. Absolutely-positioned children are placed inside the
// field's 5px border, but getBoundingClientRect measures the border
// box — every mover therefore rendered ~5px right/down of its world
// position (a constant offset that made up about half of the cannon
// shell's measured deviation in the Round 101 audit). clientWidth /
// clientHeight are the padding-box size; the origin difference is
// implicit because child coordinates start inside the border.
function fieldRectOf(p) {
  var r = p.getBoundingClientRect();
  return { left: r.left, top: r.top, width: p.clientWidth || r.width, height: p.clientHeight || r.height };
}
function writePos(e, rect) {
  var parent = e.el.parentElement;
  if (!parent) return;
  // Round 88A: canvas-painted movers skip the DOM transform write
  // entirely (that per-frame style write on dozens of nodes was the
  // render cost); cvFlush paints them from e.x/e.y after the loop.
  // Pose bookkeeping still runs — the canvas reads e._pose/e._face.
  if (e.cv && e._cvReady) { poseTick(e); return; }
  // Round 102: 'pct' movers (the rowing boat) are positioned by a
  // per-frame style.left percentage written from the interpolated
  // render state — no CSS transition/ease on the position any more
  // (the old .4s ease trailed the truth by up to 1.575 course-% p90).
  if (e.fam === 'pct') { var lv = e.x.toFixed(2) + '%'; if (e._wt !== lv) { e._wt = lv; e.el.style.left = lv; } return; }
  // The field's size is cached across frames: measuring it forces
  // a synchronous layout of the whole page, and doing that inside
  // the frame loop (or at every mover spawn) is a steady tax on
  // weak machines. The cache is dropped on window resize.
  if (parent.id === 'afield') {
    rect = rect || S.fieldRect;
    if (!rect || !rect.width) { rect = fieldRectOf(parent); if (rect.width) S.fieldRect = rect; }
  } else rect = rect || parent.getBoundingClientRect();
  if (!rect.width) return;
  var p = famPct(e.fam, e.x, e.y);
  var t = 'translate3d(' + (p[0] / 100 * rect.width).toFixed(1) + 'px,' + (p[1] / 100 * rect.height).toFixed(1) + 'px,0)';
  if (e.mode === 'c') t += ' translate(-50%,-50%)';
  else if (e.mode === 'crown') t += ' translate(-50%,-135%)';
  // Writing the same transform again still costs a style recalc on
  // weak GPUs; movers whose rendered position did not change since
  // the last write (idle players, paused balls, static pieces) skip
  // the write entirely.
  if (e._wt !== t) { e._wt = t; e.el.style.transform = t; }
  poseTick(e);
}
// Character actions (Round 41, shared framework): the pose of a
// character mover is derived HERE from its real rendered motion —
// run cycle from travelled distance, stretch while rising, squash
// while falling, stretch on dash-speed movement, facing from travel
// direction. Poses are classes on the mover (CSS transforms on the
// inner svg only — no animation property, so the perf strip and the
// weak profile are unaffected) and are written only when they change.
function poseTick(e) {
  var el = e.el;
  // Round 104: the family check scanned the className string three
  // times per mover per frame (11-20 ms/s at throttle x8). A mover's
  // family is fixed at birth — decide once, remember on the entry.
  var okP = e._poseOk;
  if (okP === undefined) {
    var cls = el.className || '';
    okP = e._poseOk = (cls.indexOf('ablob') >= 0 || cls.indexOf('afrog') >= 0 || cls.indexOf('achar') >= 0);
  }
  if (!okP) return;
  var dx = e.x - (e._lx != null ? e._lx : e.x), dy = e.y - (e._ly != null ? e._ly : e.y);
  e._lx = e.x; e._ly = e.y;
  var adx = Math.abs(dx), ady = Math.abs(dy);
  var spd = Math.sqrt(dx * dx + dy * dy);
  e._dist = (e._dist || 0) + spd;
  var pose = '';
  if (spd > 0.11) pose = 'dash';
  else if (ady > 0.05 && ady > adx * 1.3) pose = dy < 0 ? 'air' : 'fall';
  else if (spd > 0.02) pose = (Math.floor(e._dist / 0.55) % 2) ? 'r2' : 'r1';
  // Round 105: a canvas-painted mover's twin is invisible, so the
  // pose classes and the facing scale on it are pure style churn —
  // each run-cycle flip started a 160 ms CSS transition on the
  // twin's sprite and the style engine re-resolved the field
  // subtree for the whole transition (46-112 ms/s of style recalc
  // in the census, nearly every real-time game). The canvas reads
  // e._pose / e._face directly, so while canvas-ready only the
  // bookkeeping moves; the DOM writes resume on DOM fallback
  // (_poseDom tracks what the twin actually wears, and the
  // contains-check still repairs wholesale className rewrites).
  var cvOn = !!(e.cv && e._cvReady);
  if (pose !== e._pose) e._pose = pose;
  if (!cvOn && (e._poseDom !== pose || (pose && !el.classList.contains('pose-' + pose)))) {
    e._poseDom = pose;
    el.classList.remove('pose-r1', 'pose-r2', 'pose-air', 'pose-fall', 'pose-dash');
    if (pose) el.classList.add('pose-' + pose);
  }
  if (adx > 0.02 && adx >= ady) {
    var face = dx > 0 ? 1 : -1;
    if (face !== e._face) e._face = face;
  }
  if (!cvOn && e._face && e._faceDom !== e._face) {
    e._faceDom = e._face;
    var inner = el.querySelector('svg, img.mascotimg');
    if (inner) inner.style.scale = e._face + ' 1';
  }
}
// --- Round 88A: CANVAS MOVER LAYER + ADAPTIVE QUALITY GOVERNOR.
// Bloop Party's client (forensics §3.3) draws the whole arena on ONE
// canvas 2D and steps a measured quality governor down when draw
// time breaks budget. We adopt both, scoped to the character movers:
// every .ablob/.aplane/.achar/.afrog/#sharedblob is painted here
// from the SAME sprite assets (mascot/frog/tank/plane webp files and
// the stick/temple/shared-orb inline SVGs, rasterised once and
// cached), with the same name/hearts/damage tags the DOM version
// floats above the head. The DOM node remains as the mover's state
// twin — patchPositions, poseTick, class toggles and text updates
// keep working on it unchanged — but once its canvas descriptor is
// ready the node is visibility:hidden and writePos stops writing
// its transform: the per-frame cost of a mover becomes one
// drawImage instead of a style recalc + composite of a DOM subtree.
// Boards, HUD, panels, menus and every non-character mover (shells,
// balls, bombs, crates, slimes, stars, crown) stay DOM, untouched.
// If a 2d context cannot be created, cvOK() is false and nothing
// changes at all — the DOM path is the automatic fallback.
var CV = { ok: null, parents: [], svgCache: {}, scale: 1, win: [], refresh: 16.7, drawAvg: 0, frameNo: 0, descCache: {} };
function cvOK() {
  if (CV.ok !== null) return CV.ok;
  CV.ok = false;
  if (!RAF_OK) return CV.ok;
  try {
    var c = document.createElement('canvas');
    CV.ok = !!(c && c.getContext && c.getContext('2d'));
  } catch (err) { CV.ok = false; }
  return CV.ok;
}
function cvKindOf(node) {
  var id = node.id || '';
  if (id === 'sharedblob') return 'shared';
  if (id.indexOf('aplane-') === 0) return 'plane';
  if (id.indexOf('achar-') === 0) return 'char';
  if (id.indexOf('afrog-') === 0) return 'frog';
  if (id.indexOf('ablob-') === 0) return 'blob';
  // Round 106: the remaining per-frame DOM movers join the canvas
  // layer. The Round 105 census + Round 106 attribution probes
  // proved their per-frame inline-style writes were the residual
  // style/layout sink of thu-thanh (slimes+shells ~198 mutations/s),
  // xe-tank (shells 306/s), giu-vuong-mien (crown 45/s), da-bong
  // (ball 62/s), day-hop (crate 36/s) and chung-mot-than (balls
  // 131/s). Their DOM twins keep all state (classes, dataset,
  // children) exactly as before; only the paint moves.
  if (id === 'acrown') return 'crown';
  if (id === 'sball') return 'ball';
  if (id === 'acrate' || id === 'acrateT') return 'crate';
  if (id === 'cstar') return 'star';
  if (id.indexOf('shell-') === 0) return 'shell';
  if (id.indexOf('slime-') === 0) return 'slime';
  if (id.indexOf('nball-') === 0) return 'ball';
  if (id.indexOf('astar-') === 0) return 'star';
  if (id.indexOf('tgem-') === 0) return 'gem';
  if (id.indexOf('ffly-') === 0) return 'ffly';
  return null;
}
function cvSeatOf(id) { var m = /-([0-9]+)$/.exec(id || ''); return m ? +m[1] : 0; }
// Round 106: descriptor rekeys for the adopted prop kinds. The
// slime key is its type/size signature (its sprite file follows
// it); the fly/gem key is the state-class string with the canvas
// layer's own tokens (cvhide, pop) stripped, so the cvFlush watch
// fires on real state flips only, never on the layer's bookkeeping.
function slimeKeyOf(node) { var s = ' ' + (node.className || '') + ' '; var tm = / t-([a-z]+)/.exec(s); return (tm ? tm[1] : 'basic') + '|' + (s.indexOf(' big ') >= 0 ? 'big' : ''); }
function propKeyOf(node) { var c = ' ' + (node.className || '') + ' '; c = c.replace(' cvhide ', ' ').replace(' pop ', ' '); return c.replace(/^\s+|\s+$/g, ''); }
// Rasterise an inline SVG sprite once (at 3x its display size) and
// cache it by its markup — stick figures re-rasterise only when the
// pose markup actually changes (the cache key IS the markup).
function cvRaster(svgEl, w, h) { return cvRasterStr(svgEl.outerHTML, w, h); }
function cvRasterStr(key, w, h) {
  var c = CV.svgCache[key];
  if (c) return c;
  c = CV.svgCache[key] = { ready: false, cv: null };
  try {
    var str = key;
    if (str.indexOf('xmlns') < 0) str = str.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    var url = URL.createObjectURL(new Blob([str], { type: 'image/svg+xml;charset=utf-8' }));
    var im = new Image();
    im.onload = function () {
      var oc = document.createElement('canvas');
      oc.width = Math.max(1, Math.round(w * 3)); oc.height = Math.max(1, Math.round(h * 3));
      var ox = oc.getContext('2d');
      if (ox) { ox.drawImage(im, 0, 0, oc.width, oc.height); c.cv = oc; c.ready = true; }
      URL.revokeObjectURL(url);
    };
    im.onerror = function () { URL.revokeObjectURL(url); };
    im.src = url;
  } catch (err) { /* raster failed: the mover keeps its DOM paint */ }
  return c;
}
// Round 105: a stick-pose change used to re-run the FULL cvDescribe
// inside cvFlush — 3x getComputedStyle plus several
// getBoundingClientRect per fighter per pose change, i.e. forced
// synchronous layout in the frame loop (68.8 ms/s of the nguoi-que
// probe, single calls up to 294 ms: that game's judder). A pose swap
// needs none of it: typography and tag geometry carry over, the
// display size scales by the new pose's intrinsic SVG size (swing
// poses are intrinsically 198 wide vs 95 — the ratio is the same in
// every CSS context, and height never changes), and the raster
// cache is keyed by the markup itself. The previous raster stands
// in until the new one decodes, exactly as the full describe did.
function cvStickSwap(e) {
  var d = e.desc;
  if (!d || !d.figEl || !d.stickColor) { cvDescribe(e); return; }
  var key = d.figEl.dataset.pose || '';
  var parts = key.split('|');
  var str = stickSVG(d.stickColor, parts[0], +(parts[1] || 1));
  var mw = /width="([0-9.]+)"/.exec(str), mh = /height="([0-9.]+)"/.exec(str);
  var niw = mw ? parseFloat(mw[1]) : 0, nih = mh ? parseFloat(mh[1]) : 0;
  d.prevRaster = d.raster;
  if (niw && d.iw) {
    var rw = niw / d.iw, rh = (nih && d.ih) ? nih / d.ih : rw;
    d.w = d.w * rw; d.h = d.h * rh; d.boxW = d.w; d.boxH = d.h;
    d.iw = niw; if (nih) d.ih = nih;
  }
  d.raster = cvRasterStr(str, d.w, d.h);
  d.rekey = key;
  cvRefreshReady(e);
}
function cvTextStyle(elm) {
  // Snapshot the tag typography from the live node so the canvas
  // tags match the DOM ones in every context (host stage, pfield,
  // deskplay/onstage size variants are pure CSS — computed style
  // already reflects them).
  if (!elm) return null;
  var cs = window.getComputedStyle ? getComputedStyle(elm) : null;
  if (!cs) return null;
  var r = elm.getBoundingClientRect();
  return { font: cs.font, color: cs.color, bg: cs.backgroundColor, w: r.width, h: r.height, rad: parseFloat(cs.borderRadius) || 0, pl: parseFloat(cs.paddingLeft) || 0, pr: parseFloat(cs.paddingRight) || 0 };
}
function cvDescribe(e) {
  var node = e.el, kind = e.cvKind;
  var prevD = e.desc || null;
  // Round 100 (found by the UI-flow sweep): prevImg must only
  // carry a GOOD image forward. An errored image is "complete"
  // with naturalWidth 0, and drawImage on it throws
  // InvalidStateError — carrying one forward unconditionally
  // flooded 2,086 page errors into a single 45 s ech-op match
  // in the sandbox (art unreachable there; on a real connection
  // the same flood hits any user whose sprite file fails).
  var d = e.desc = { kind: kind, sub: 'plain', img: null, raster: null, w: 0, h: 0, boxW: 0, boxH: 0, ready: false, rekey: null, prevRaster: prevD ? prevD.raster : null, prevImg: (prevD && prevD.img && prevD.img.complete && prevD.img.naturalWidth > 0) ? prevD.img : null };
  var nameEl = node.querySelector('.aname');
  d.name = nameEl ? nameEl.textContent : '';
  d.nameSt = cvTextStyle(nameEl);
  var lvEl = node.querySelector('.alives');
  d.livesEl = lvEl || null;
  d.livesSt = cvTextStyle(lvEl);
  if (kind === 'blob') {
    var seat = cvSeatOf(node.id);
    d.dmgEl = el('dmg-' + seat); d.dmgSt = cvTextStyle(d.dmgEl);
    d.handEl = el('ahand-' + seat); d.handSt = cvTextStyle(d.handEl);
    var fig = null, orb = null, big = null, img = null;
    for (var i = 0; i < node.children.length; i++) {
      var ch = node.children[i];
      if (ch.id && ch.id.indexOf('fig-') === 0) fig = ch;
      else if ((' ' + ch.className + ' ').indexOf(' orbwrap ') >= 0) orb = ch;
      else if ((' ' + ch.className + ' ').indexOf(' bighead ') >= 0) big = ch;
      else if (ch.tagName === 'IMG') img = ch;
    }
    if (fig && fig.querySelector('svg')) {
      var fsvg = fig.querySelector('svg');
      var fr = fsvg.getBoundingClientRect();
      d.sub = 'stick'; d.figEl = fig; d.rekey = fig.dataset.pose || '';
      d.w = fr.width || 95; d.h = fr.height || 95; d.boxW = d.w; d.boxH = d.h;
      d.raster = cvRaster(fsvg, d.w, d.h);
      // Round 105: what a later pose swap needs to avoid re-measuring
      // anything — the pose's intrinsic SVG size (display size scales
      // by the intrinsic ratio) and the fighter's colour (the swap
      // regenerates the markup itself; the twin's svg stays stale).
      d.iw = parseFloat(fsvg.getAttribute('width')) || d.w;
      d.ih = parseFloat(fsvg.getAttribute('height')) || d.h;
      var plS = S.view ? playerOf(S.view, seat) : null;
      d.stickColor = plS ? plS.color : null;
    } else if (orb) {
      var timg = orb.querySelector('.tankimg');
      d.barrelEl = orb.querySelector('.tankrot') || orb.querySelector('.abarrel');
      if (timg) {
        d.sub = 'tank'; d.img = timg;
        var tr = timg.getBoundingClientRect();
        d.w = tr.width || 62; d.h = tr.height || 62; d.boxW = d.w; d.boxH = d.h;
      } else {
        d.sub = 'defend'; d.img = orb.querySelector('img');
        var dr = d.img ? d.img.getBoundingClientRect() : { width: 62, height: 62 };
        d.w = dr.width || 62; d.h = dr.height || 62; d.boxW = d.w; d.boxH = d.h;
      }
    } else if (big) {
      d.sub = 'soccer';
      d.img = big.querySelector('img');
      var body = big.querySelector('.bigheadbody');
      d.shirt = body ? (body.style.background || '') : '';
      var br = big.getBoundingClientRect();
      d.boxW = br.width || 46; d.boxH = br.height || 54;
      var hr = d.img ? d.img.getBoundingClientRect() : { width: 46, height: 46 };
      d.w = hr.width || 46; d.h = hr.height || 46;
    } else {
      d.img = img || node.querySelector('img');
      var pr = d.img ? d.img.getBoundingClientRect() : { width: 0, height: 0 };
      d.w = pr.width || 62; d.h = pr.height || 62; d.boxW = d.w; d.boxH = d.h;
    }
  } else if (kind === 'char' || kind === 'shared') {
    var svg = node.querySelector('svg');
    if (svg) {
      var sr = svg.getBoundingClientRect();
      d.w = sr.width || (kind === 'char' ? 95 : 66); d.h = sr.height || (kind === 'char' ? 104 : 66);
      d.boxW = d.w; d.boxH = d.h;
      d.raster = cvRaster(svg, d.w, d.h);
    }
  } else if (kind === 'frog') {
    var wrap = node.querySelector('.frogwrap');
    d.img = node.querySelector('.frogimg');
    var belly = node.querySelector('.frogbelly');
    d.belly = belly ? (belly.style.background || '') : '';
    d.rekey = node.dataset.st || '';
    var wr = wrap ? wrap.getBoundingClientRect() : (d.img ? d.img.getBoundingClientRect() : { width: 46, height: 46 });
    d.w = wr.width || 46; d.h = wr.height || 46; d.boxW = d.w; d.boxH = d.h;
  } else if (kind === 'plane') {
    var ic = node.querySelector('.aplaneIc');
    d.icEl = ic || null;
    d.img = ic ? ic.querySelector('img') : null;
    var ir = d.img ? d.img.getBoundingClientRect() : { width: 57, height: 57 };
    d.w = ir.width || 57; d.h = ir.height || 57;
    d.boostEl = node.querySelector('.aboost i');
  } else if (kind === 'crown') {
    // Round 106: the crown is a bare <img> in a plain div — the
    // descriptor is the image plus its rendered size (the mode
    // 'crown' -135% hover anchor is applied at draw time).
    d.img = node.querySelector('img');
    var cr = (d.img || node).getBoundingClientRect();
    d.w = cr.width || 60; d.h = cr.height || 60; d.boxW = d.w; d.boxH = d.h;
  } else if (kind === 'shell') {
    // Round 106: a shell is pure CSS art (a bordered circle) — the
    // descriptor is just its rendered size; the draw is procedural.
    var shr = node.getBoundingClientRect();
    d.w = shr.width || 17; d.h = shr.height || 17; d.boxW = d.w; d.boxH = d.h;
  } else if (kind === 'slime') {
    // Round 106: the slime body is a CSS background webp chosen by
    // its type classes (the same file map the stylesheet uses);
    // the two eye dots are <i> children whose geometry is captured
    // as fractions of the node box so every size context (host %,
    // pfield px) paints them where the DOM put them.
    var scls = ' ' + (node.className || '') + ' ';
    var tm = / t-([a-z]+)/.exec(scls);
    var styp = tm ? tm[1] : 'basic';
    var sfile = (scls.indexOf(' big ') >= 0 || styp === 'boss') ? 'boss' : (styp === 'med' ? 'basic' : styp);
    d.img = new Image();
    d.img.src = ART + 'slime-' + sfile + '.webp';
    var slr = node.getBoundingClientRect();
    d.w = slr.width || 60; d.h = slr.height || 60; d.boxW = d.w; d.boxH = d.h;
    var eyes = node.querySelectorAll('i');
    if (eyes.length >= 2 && slr.width) {
      var e1 = eyes[0].getBoundingClientRect(), e2 = eyes[1].getBoundingClientRect();
      d.eye = { x1: (e1.left - slr.left) / slr.width, x2: (e2.left - slr.left) / slr.width, y: (e1.top - slr.top) / slr.height, w: e1.width / slr.width, h: e1.height / slr.height };
    }
    d.rekey = slimeKeyOf(node);
  } else if (kind === 'ball') {
    var bimg = node.querySelector('img');
    var blr = node.getBoundingClientRect();
    d.w = blr.width || 34; d.h = blr.height || 34; d.boxW = d.w; d.boxH = d.h;
    if (bimg) { d.sub = 'sb'; d.img = bimg; } // soccer ball: glow disc + sprite
    else d.sub = 'nb'; // chung dodge ball: flat CSS circle, procedural
  } else if (kind === 'crate') {
    // Round 106: wood-gradient box + centred emoji. Geometry and
    // the emoji font size are captured; the 'stuck' recolour is a
    // class the draw reads live (no re-describe on the flip).
    var krr = node.getBoundingClientRect();
    d.w = krr.width || 46; d.h = krr.height || 46; d.boxW = d.w; d.boxH = d.h;
    var kcs = window.getComputedStyle ? getComputedStyle(node) : null;
    d.fs = kcs ? (parseFloat(kcs.fontSize) || 64) : 64;
  } else if (kind === 'star') {
    d.img = node.querySelector('img');
    var str2 = node.getBoundingClientRect();
    d.boxW = str2.width || 47; d.boxH = str2.height || 47; d.w = d.boxW; d.h = d.boxH;
    if (d.img) {
      d.sub = 'stimg';
      var sir = d.img.getBoundingClientRect();
      d.iw2 = sir.width || 42; d.ih2 = sir.height || 42;
    } else {
      d.sub = 'sttext';
      var scs = window.getComputedStyle ? getComputedStyle(node) : null;
      d.sfont = scs ? scs.font : '47px sans-serif';
      d.scolor = scs ? scs.color : '#FFE066';
    }
  } else if (kind === 'gem') {
    // Round 106: the gem's <i> fills the node with a coloured
    // backing + webp (contain). The element class picks the file.
    var gcls = ' ' + (node.className || '') + ' ';
    d.el2 = gcls.indexOf(' nuoc ') >= 0 ? 'nuoc' : 'lua';
    d.img = new Image();
    d.img.src = ART + 'sprite-gem-' + d.el2 + '.webp';
    var gmr = node.getBoundingClientRect();
    d.w = gmr.width || 22; d.h = gmr.height || 22; d.boxW = d.w; d.boxH = d.h;
    d.rekey = propKeyOf(node);
  } else if (kind === 'ffly') {
    // Round 106: the fly is a radial-gradient disc (gold variant
    // recolours it); size comes from the node, variant + taken
    // state are read live at draw time.
    var flr = node.getBoundingClientRect();
    d.w = flr.width || 27; d.h = flr.height || 27; d.boxW = d.w; d.boxH = d.h;
    d.rekey = propKeyOf(node);
  }
  cvRefreshReady(e);
  // Round 104: remember the measured descriptor per mover id.
  // A stage rebuild (phase change, goal celebration, round turn)
  // replaces every mover node, and the full describe above then
  // re-reads getComputedStyle + getBoundingClientRect ~4x per
  // mover on the fresh DOM — the layout-read storm inside the
  // soccer goal-transition spike. cvAttach reuses this snapshot
  // (styles + geometry + raster) and only rebinds element refs.
  try {
    // The geometry key is the VIEWPORT signature, not the field
    // rect: render() nulls S.fieldRect on every rebuild, which
    // would make the cache miss exactly where it matters (the
    // rebuild frames), while a real resize/orientation change —
    // the event that actually invalidates measured geometry —
    // always moves the viewport.
    var fwD = window.innerWidth + 'x' + window.innerHeight;
    CV.descCache[node.id] = { kind: kind, name: d.name, sub: d.sub, nameSt: d.nameSt, livesSt: d.livesSt, dmgSt: d.dmgSt, handSt: d.handSt, w: d.w, h: d.h, boxW: d.boxW, boxH: d.boxH, raster: d.raster, rekey: d.rekey, shirt: d.shirt, belly: d.belly, iw: d.iw, ih: d.ih, stickColor: d.stickColor, eye: d.eye, fs: d.fs, sfont: d.sfont, scolor: d.scolor, el2: d.el2, iw2: d.iw2, ih2: d.ih2, img: (d.img && d.img.complete && d.img.naturalWidth > 0) ? d.img : null, fw: fwD };
  } catch (err) {}
}
// Round 104: fast re-describe from the CV.descCache snapshot.
// Returns true when the snapshot applied (same mover id + kind,
// same player name, same field width within 2%, same stick pose).
// Only element references are rebound — querySelector/getElementById
// reads, never layout reads — and the raster/bitmap stand-ins keep
// the mover paintable while a fresh <img> decodes.
function cvDescribeCached(e, kind) {
  var node = e.el;
  var c = CV.descCache[node.id];
  if (!c || c.kind !== kind) return false;
  if (c.fw !== (window.innerWidth + 'x' + window.innerHeight)) return false;
  var nameEl = node.querySelector('.aname');
  var nm = nameEl ? nameEl.textContent : '';
  if (nm !== c.name) return false;
  var d = e.desc = { kind: kind, sub: c.sub, img: null, raster: c.raster, w: c.w, h: c.h, boxW: c.boxW, boxH: c.boxH, ready: false, rekey: c.rekey, prevRaster: c.raster, prevImg: c.img, name: nm, nameSt: c.nameSt, livesEl: node.querySelector('.alives'), livesSt: c.livesSt, dmgEl: null, dmgSt: c.dmgSt, handEl: null, handSt: c.handSt, figEl: null, barrelEl: null, icEl: null, boostEl: null, belly: c.belly, shirt: c.shirt, iw: c.iw, ih: c.ih, stickColor: c.stickColor, eye: c.eye, fs: c.fs, sfont: c.sfont, scolor: c.scolor, el2: c.el2, iw2: c.iw2, ih2: c.ih2 };
  if (kind === 'blob') {
    var seat = cvSeatOf(node.id);
    d.dmgEl = el('dmg-' + seat); d.handEl = el('ahand-' + seat);
    var fig = null, orb = null, big = null, img = null;
    for (var i = 0; i < node.children.length; i++) {
      var ch = node.children[i];
      if (ch.id && ch.id.indexOf('fig-') === 0) fig = ch;
      else if ((' ' + ch.className + ' ').indexOf(' orbwrap ') >= 0) orb = ch;
      else if ((' ' + ch.className + ' ').indexOf(' bighead ') >= 0) big = ch;
      else if (ch.tagName === 'IMG') img = ch;
    }
    // The sprite SUB-type is a property of the node's structure,
    // not of the mover id: the same seat id is a soccer big-head
    // in one match and a plain mascot in the next. Re-derive it
    // from the rebound node and refuse the cache on any mismatch
    // (geometry differs per sub-type too).
    var subNow = fig ? 'stick' : orb ? (orb.querySelector('.tankimg') ? 'tank' : 'defend') : big ? 'soccer' : 'plain';
    if (subNow !== c.sub) return false;
    if (fig) {
      // A changed stick pose means a different raster: fall back
      // to the full describe rather than painting a stale pose.
      if ((fig.dataset.pose || '') !== (c.rekey || '')) return false;
      // Same seat, new match, different fighter colour: the cached
      // raster wears the old colour — refuse it too.
      var plC = S.view ? playerOf(S.view, seat) : null;
      if (plC && c.stickColor && plC.color !== c.stickColor) return false;
      d.figEl = fig;
    } else if (orb) {
      var timg = orb.querySelector('.tankimg');
      d.barrelEl = orb.querySelector('.tankrot') || orb.querySelector('.abarrel');
      d.img = timg || orb.querySelector('img');
    } else if (big) {
      d.img = big.querySelector('img');
      var body = big.querySelector('.bigheadbody');
      d.shirt = body ? (body.style.background || '') : c.shirt;
    } else {
      d.img = img || node.querySelector('img');
    }
  } else if (kind === 'char' || kind === 'shared') {
    var svg = node.querySelector('svg');
    if (svg) { var rs = cvRaster(svg, d.w, d.h); if (rs) d.raster = rs; }
  } else if (kind === 'frog') {
    d.img = node.querySelector('.frogimg');
    var bellyEl = node.querySelector('.frogbelly');
    if (bellyEl) d.belly = bellyEl.style.background || '';
    d.rekey = node.dataset.st || '';
  } else if (kind === 'plane') {
    var ic = node.querySelector('.aplaneIc');
    d.icEl = ic || null;
    d.img = ic ? ic.querySelector('img') : null;
    d.boostEl = node.querySelector('.aboost i');
  } else if (kind === 'crown' || kind === 'star') {
    d.img = node.querySelector('img'); // Round 106 prop kinds
  } else if (kind === 'slime' || kind === 'gem') {
    // Round 106: image-backed props — the cached bitmap is the
    // detached Image the full describe created. Without it there
    // is nothing to paint: refuse the cache, full describe runs.
    if (!c.img) return false;
    d.img = c.img;
  } else if (kind === 'ball') {
    if (c.sub === 'sb') d.img = node.querySelector('img');
  }
  cvRefreshReady(e);
  return true;
}
function cvRefreshReady(e) {
  var d = e.desc; if (!d) return;
  // Ready when the current sprite can be painted, or a previous
  // sprite can stand in for it (pose/belly swaps never blink the
  // mover), or there is no sprite at all (its img self-removed on
  // error — the tags are the whole mover then).
  var ready;
  if (d.raster) ready = d.raster.ready || !!(d.prevRaster && d.prevRaster.ready);
  else if (d.img) ready = !!(d.img.complete && d.img.naturalWidth > 0) || !!d.prevImg;
  else ready = true;
  d.ready = ready;
  if (ready) {
    e._cvReady = true;
    // Round 103: re-assert cvhide EVERY pass, not only on the
    // not-ready -> ready transition. patchAttrs rewrites className
    // wholesale for state classes (crown 'holder', temple 'home',
    // frog state swaps), wiping cvhide — after which the DOM twin
    // stayed visible next to its canvas painting (double movers,
    // seen in r103 screenshots of giu-vuong-mien). This runs per
    // frame from cvDraw, so a wiped class is restored before the
    // next paint.
    if (e.el.classList && !e.el.classList.contains('cvhide')) e.el.classList.add('cvhide');
  }
}
function cvAttach(e) {
  var kind = cvKindOf(e.el);
  if (!kind || !cvOK()) { e.cv = false; return; }
  e.cv = true; e.cvKind = kind;
  // Round 106: z-order mirrors the DOM z-index of each prop class
  // (shells/ball/crown above the blobs, slimes/stars/dodge-balls
  // below, crate just under the blobs it can be pushed behind).
  var CVZ = { plane: 5, shell: 4, crown: 4, char: 3, frog: 3, blob: 2, shared: 2, gem: 2, ffly: 2, crate: 1.5, star: 1, slime: 1 };
  e.cvZ = kind === 'ball' ? (e.el.id === 'sball' ? 4 : 1) : (CVZ[kind] != null ? CVZ[kind] : 2);
  e.cvSeq = CV.seq = (CV.seq || 0) + 1;
  // Round 106: syncDyn-born props wear the CSS spawn-pop class;
  // once the twin hides, the canvas replays the pop from birth so
  // adopted props still pop in like the DOM ones did.
  if (e.el.classList && e.el.classList.contains('pop')) e._popAt = performance.now();
  try { if (!cvDescribeCached(e, kind)) cvDescribe(e); } catch (err) { e.cv = false; e.desc = null; }
}
function cvRR(ctx, x, y, w, h, r) {
  r = Math.min(r || 0, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function cvParseRot(elm) {
  if (!elm) return 0;
  var t = elm.style.transform || '';
  var i = t.indexOf('rotate(');
  if (i < 0) return 0;
  var v = parseFloat(t.slice(i + 7));
  return isFinite(v) ? v : 0;
}
// The pose classes' transform targets (page CSS, .ablob.pose-* /
// .achar.pose-*): the canvas lerps toward them with a ~70 ms time
// constant, standing in for the CSS transitions the DOM sprite had.
function cvPoseTarget(pose) {
  if (pose === 'r1') return { r: -7, sx: 1, sy: 1, ty: -2 };
  if (pose === 'r2') return { r: 7, sx: 1, sy: 1, ty: 1 };
  if (pose === 'air') return { r: 0, sx: 0.9, sy: 1.12, ty: 0 };
  if (pose === 'fall') return { r: 0, sx: 1.08, sy: 0.92, ty: 0 };
  if (pose === 'dash') return { r: 0, sx: 1.2, sy: 0.82, ty: 0 };
  return { r: 0, sx: 1, sy: 1, ty: 0 };
}
function cvApplyPose(ctx, e, dt, isAir, isOut) {
  // CSS composition on the sprite: the facing scale property
  // applies first, then the transform list — and the .air rule
  // (doubled-class specificity) beats .out, which beats .pose-*.
  if (e._face) ctx.scale(e._face, 1);
  if (isAir) { ctx.translate(0, -26); ctx.scale(1.1, 1.1); return; }
  if (isOut) { ctx.rotate(-0.2793); ctx.scale(0.45, 0.45); return; }
  var tg = cvPoseTarget(e._pose || '');
  var pv = e._pv || (e._pv = { r: 0, sx: 1, sy: 1, ty: 0 });
  var kk = 1 - Math.exp(-(dt || 16) / 70);
  pv.r += (tg.r - pv.r) * kk; pv.sx += (tg.sx - pv.sx) * kk; pv.sy += (tg.sy - pv.sy) * kk; pv.ty += (tg.ty - pv.ty) * kk;
  ctx.translate(0, pv.ty); ctx.rotate(pv.r * 0.0174533); ctx.scale(pv.sx, pv.sy);
}
// Round 104: measureText is the hottest single call in the paint
// path (profiled Phase A: cvTag was 5-12% of ALL main-thread time
// at throttle x8, and it scales with refresh rate — at 144 Hz the
// tag stack is re-measured 144x/s per mover). Text widths are a
// pure function of (font, text): cache them for the session.
var CV_TWC = {};
function cvTextW(ctx, font, text) {
  var k = font + '|' + text;
  var w = CV_TWC[k];
  if (w === undefined) { ctx.font = font; w = CV_TWC[k] = ctx.measureText(text).width; }
  return w;
}
function cvTag(ctx, cx, yEdge, text, st, topDown) {
  if (!text || !st) return;
  ctx.font = st.font;
  var tw = cvTextW(ctx, st.font, text);
  var w = Math.max(st.w || 0, tw + (st.pl || 0) + (st.pr || 0));
  var h = st.h || 20;
  var x = cx - w / 2, y = topDown ? yEdge : yEdge - h;
  if (st.bg && st.bg !== 'transparent' && st.bg !== 'rgba(0, 0, 0, 0)') {
    cvRR(ctx, x, y, w, h, Math.min(st.rad || 0, h / 2));
    ctx.fillStyle = st.bg; ctx.fill();
  }
  ctx.fillStyle = st.color;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, y + h / 2 + 1);
}
// Round 104: the whole tag stack of a mover (name / hearts /
// damage, or the plane's name-below) is PRE-RENDERED to an
// offscreen sprite, rebuilt only when one of its texts or styles
// changes (spawn, a heart lost, damage climbing). Per frame the
// stack then costs ONE drawImage instead of up to three
// measureText + rounded-rect + fillText sequences. Geometry is
// exactly the live layout: same edge offsets (name bottom at
// -32 above the sprite box for blobs, damage at -1, hearts at
// -16; temple/frog name at -1; plane name top at +27), rendered
// at 3x and drawn at CSS size so the pills stay crisp. Returns
// {cv, w, h, top} (top = stack top relative to the mover centre)
// or null when no style was captured (caller falls back to the
// live cvTag path, e.g. the very first frames before describe).
var CV_TAG_SS = 3, CV_TAG_CTX = null;
function cvTagSprite(e, d) {
  var name = d.name || '';
  var livesT = (d.kind === 'blob' && d.livesEl) ? (d.livesEl.textContent || '') : '';
  // Round 105: the stick fighter's damage % changes on nearly every
  // hit — baked into the sprite it rebuilt the whole 3x tag stack
  // per change (133 rebuilds / 27.6 ms/s in the nguoi-que probe).
  // For sub 'stick' the damage line stays OUT of the sprite and
  // cvDrawMover paints it live at the same slot instead.
  var dmgT = (d.kind === 'blob' && d.dmgEl && d.sub !== 'stick') ? (d.dmgEl.textContent || '') : '';
  var dmgC = (dmgT && d.dmgEl.style.color) ? d.dmgEl.style.color : '';
  if (!name && !livesT && !dmgT) { e._tagSpr = null; e._tagKey = '·'; return null; }
  var stN = d.nameSt, stL = d.livesSt, stD = d.dmgSt;
  if (!stN && !stL && !stD) return null;
  var sg = function (st) { return st ? (st.font + '§' + st.color + '§' + st.bg + '§' + st.w + '§' + st.h + '§' + st.rad + '§' + st.pl + '§' + st.pr) : ''; };
  var key = d.kind + '|' + name + '|' + livesT + '|' + dmgT + '|' + dmgC + '|' + d.boxH + '|' + sg(stN) + '|' + sg(stL) + '|' + sg(stD);
  if (e._tagSpr && e._tagKey === key) return e._tagSpr;
  e._tagKey = key;
  var hN = stN ? (stN.h || 20) : 20;
  var slots = []; // {text, st, edge (bottom-edge y rel. to stack top), topDown}
  var top, stackH;
  if (d.kind === 'plane') {
    top = 27; stackH = hN;
    slots.push({ text: name, st: stN, edge: 0, topDown: true });
  } else if (d.kind === 'char' || d.kind === 'frog') {
    top = -d.boxH / 2 - 1 - hN; stackH = hN + 1;
    slots.push({ text: name, st: stN, edge: hN, topDown: false });
  } else {
    top = -d.boxH / 2 - 32 - hN; stackH = hN + 33;
    slots.push({ text: name, st: stN, edge: hN, topDown: false });
    slots.push({ text: livesT, st: stL, edge: hN + 16, topDown: false });
    var dst = stD;
    if (dst && dmgC) dst = { font: dst.font, color: dmgC, bg: dst.bg, w: 0, h: dst.h, rad: dst.rad, pl: dst.pl, pr: dst.pr };
    slots.push({ text: dmgT, st: dst, edge: hN + 31, topDown: false });
  }
  if (!CV_TAG_CTX) { var tc = document.createElement('canvas'); CV_TAG_CTX = tc.getContext('2d'); }
  var stackW = 1;
  for (var i = 0; i < slots.length; i++) {
    var s2 = slots[i];
    if (s2.text && s2.st) { var w2 = Math.max(s2.st.w || 0, cvTextW(CV_TAG_CTX, s2.st.font, s2.text) + (s2.st.pl || 0) + (s2.st.pr || 0)); if (w2 > stackW) stackW = w2; }
  }
  stackW = Math.ceil(stackW); stackH = Math.ceil(stackH);
  var cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(stackW * CV_TAG_SS)); cv.height = Math.max(1, Math.round(stackH * CV_TAG_SS));
  var ox = cv.getContext('2d');
  if (!ox) { e._tagSpr = null; return null; }
  ox.scale(CV_TAG_SS, CV_TAG_SS);
  for (var j = 0; j < slots.length; j++) { var s3 = slots[j]; if (s3.text && s3.st) cvTag(ox, stackW / 2, s3.edge, s3.text, s3.st, s3.topDown); }
  e._tagSpr = { cv: cv, w: stackW, h: stackH, top: top };
  return e._tagSpr;
}
// Round 106: procedural paint for the adopted prop kinds. Every
// shape mirrors the twin's CSS art (same colours, same geometry
// ratios — the descriptor measured the twin's own boxes), so the
// canvas frame is the DOM frame with the DOM writes removed.
function cvDrawProp(ctx, e, d, cx, cy, alpha, popS) {
  var node = e.el;
  var w = d.boxW || d.w || 0, h = d.boxH || d.h || 0;
  if (!w || !h) return;
  var spr = (d.img && d.img.complete && d.img.naturalWidth > 0) ? d.img : d.prevImg;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (popS !== 1) { ctx.translate(cx, cy); ctx.scale(popS, popS); ctx.translate(-cx, -cy); }
  if (d.kind === 'crown') {
    if (spr) ctx.drawImage(spr, cx - w / 2, cy - 1.35 * h, w, h); // the -50%,-135% hover anchor
  } else if (d.kind === 'shell') {
    ctx.beginPath(); ctx.arc(cx, cy, w / 2 - 1, 0, 6.2832);
    ctx.fillStyle = '#FFC93D'; ctx.fill();
    ctx.lineWidth = Math.max(1, w * 2 / 17); ctx.strokeStyle = '#FF7A1A'; ctx.stroke();
  } else if (d.kind === 'slime') {
    if (node.classList.contains('ghide')) ctx.globalAlpha = alpha * 0.25;
    if (spr) ctx.drawImage(spr, cx - w / 2, cy - h / 2, w, h);
    if (d.eye) {
      ctx.fillStyle = '#10331C';
      var ew = d.eye.w * w, eh = d.eye.h * h, ey = cy - h / 2 + d.eye.y * h + eh / 2;
      ctx.beginPath(); ctx.ellipse(cx - w / 2 + d.eye.x1 * w + ew / 2, ey, ew / 2, eh / 2, 0, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx - w / 2 + d.eye.x2 * w + ew / 2, ey, ew / 2, eh / 2, 0, 0, 6.2832); ctx.fill();
    }
  } else if (d.kind === 'ball') {
    if (d.sub === 'sb') {
      var gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, w / 2);
      gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.52, 'rgba(255,255,255,.95)'); gr.addColorStop(0.7, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(cx, cy, w / 2, 0, 6.2832); ctx.fill();
      if (spr) ctx.drawImage(spr, cx - w / 2, cy - h / 2, w, h);
    } else {
      ctx.beginPath(); ctx.arc(cx, cy, w / 2 - 1, 0, 6.2832);
      ctx.fillStyle = '#FF8C42'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#D63C14'; ctx.stroke();
    }
  } else if (d.kind === 'crate') {
    var stuck = node.classList.contains('stuck');
    var x0 = cx - w / 2, y0 = cy - h / 2;
    cvRR(ctx, x0, y0, w, h, Math.min(10, h * 0.09));
    if (stuck) {
      ctx.fillStyle = '#7F1D1D'; ctx.fill();
      ctx.lineWidth = Math.max(1, w * 0.03); ctx.strokeStyle = '#EF4444'; ctx.stroke();
    } else {
      ctx.fillStyle = '#A9711F'; ctx.fill();
      ctx.save();
      cvRR(ctx, x0, y0, w, h, Math.min(10, h * 0.09)); ctx.clip();
      ctx.fillStyle = '#8A5518';
      for (var sy = y0 + 26; sy < y0 + h; sy += 30) ctx.fillRect(x0, sy, w, 4);
      ctx.restore();
      cvRR(ctx, x0, y0, w, h, Math.min(10, h * 0.09));
      ctx.lineWidth = Math.max(1, w * 0.045); ctx.strokeStyle = '#5F3D0E'; ctx.stroke();
    }
    ctx.font = (d.fs || 64) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('\uD83D\uDCE6', cx, cy + h * 0.04);
  } else if (d.kind === 'star') {
    if (spr) {
      ctx.beginPath(); ctx.arc(cx, cy, Math.max(w, h) / 2 - 1, 0, 6.2832);
      ctx.fillStyle = 'rgba(255,210,63,.30)'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.stroke();
      ctx.drawImage(spr, cx - (d.iw2 || 42) / 2, cy - (d.ih2 || 42) / 2, d.iw2 || 42, d.ih2 || 42);
    } else {
      ctx.font = d.sfont || '47px sans-serif'; ctx.fillStyle = d.scolor || '#FFE066';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('\u2605', cx, cy + h * 0.04);
    }
  } else if (d.kind === 'gem') {
    if (!node.classList.contains('taken')) {
      ctx.fillStyle = d.el2 === 'nuoc' ? '#3FA9F5' : '#FF5A3C';
      ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
      if (spr) ctx.drawImage(spr, cx - w / 2, cy - h / 2, w, h);
    }
  } else if (d.kind === 'ffly') {
    if (node.classList.contains('taken')) ctx.globalAlpha = 0;
    var gold = node.classList.contains('gold');
    var gr2 = ctx.createRadialGradient(cx, cy, 0, cx, cy, w / 2);
    if (gold) { gr2.addColorStop(0, '#8A5A00'); gr2.addColorStop(0.30, '#8A5A00'); gr2.addColorStop(0.38, '#FFD23E'); gr2.addColorStop(0.72, '#FFD23E'); gr2.addColorStop(1, '#FFF3BF'); }
    else { gr2.addColorStop(0, '#26232E'); gr2.addColorStop(0.32, '#26232E'); gr2.addColorStop(0.36, '#EDEDF2'); gr2.addColorStop(1, '#EDEDF2'); }
    ctx.fillStyle = gr2;
    ctx.beginPath(); ctx.arc(cx, cy, w / 2, 0, 6.2832); ctx.fill();
  }
  ctx.restore();
}
function cvDrawMover(ctx, e, rect, dt) {
  var d = e.desc; if (!d) return;
  var node = e.el;
  var p = famPct(e.fam, e.x, e.y);
  var cx = p[0] / 100 * rect.width, cy = p[1] / 100 * rect.height;
  var op = parseFloat(node.style.opacity); if (!(op >= 0)) op = 1;
  var popA = 1, popS = 1;
  if (e._popAt) {
    var pq = (performance.now() - e._popAt) / 300;
    if (pq >= 1) e._popAt = 0;
    else { popA = pq; if (d.kind === 'char' || d.kind === 'shared' || (d.kind === 'blob' && d.sub !== 'tank')) popS = 0.3 + 0.7 * pq; }
  }
  // Round 106: prop kinds paint procedurally — no pose, no tags.
  if (d.kind === 'shell' || d.kind === 'slime' || d.kind === 'crown' || d.kind === 'ball' || d.kind === 'crate' || d.kind === 'star' || d.kind === 'gem' || d.kind === 'ffly') { cvDrawProp(ctx, e, d, cx, cy, op * popA, popS === 1 && e._popAt ? 0.3 + 0.7 * popA : popS); return; }
  var isAir = node.classList.contains('air'), isOut = node.classList.contains('out');
  var spr = null;
  if (d.raster) spr = d.raster.ready ? d.raster.cv : (d.prevRaster ? d.prevRaster.cv : null);
  else if (d.img) spr = (d.img.complete && d.img.naturalWidth > 0) ? d.img : d.prevImg;
  ctx.save();
  ctx.globalAlpha = op * popA;
  // Airborne ground shadow (the .ablob.air ::after ellipse).
  if (isAir && d.kind === 'blob') {
    ctx.fillStyle = 'rgba(0,0,0,.48)';
    ctx.beginPath(); ctx.ellipse(cx, cy + d.boxH / 2 - 1, 24, 5, 0, 0, 6.2832); ctx.fill();
  }
  // ---- sprite ----
  ctx.save();
  if (isOut) ctx.globalAlpha = op * popA * 0.35;
  if (d.sub === 'tank') {
    // Wrapper rotate(facing) composed with the sprite's own CSS
    // rotate(90deg): one rotation of facing+90 around the centre.
    ctx.translate(cx, cy);
    ctx.rotate((cvParseRot(d.barrelEl) + 90) * 0.0174533);
    if (spr) ctx.drawImage(spr, -d.w / 2, -d.h / 2, d.w, d.h);
  } else if (d.kind === 'plane') {
    // .aplaneIc rotation (heading, kept on the twin as _hd) composed
    // with the sprite's CSS rotate(45deg).
    ctx.translate(cx, cy);
    ctx.rotate(((d.icEl && d.icEl._hd ? d.icEl._hd : 0) + 45) * 0.0174533);
    if (spr) ctx.drawImage(spr, -d.w / 2, -d.h / 2, d.w, d.h);
  } else if (d.sub === 'soccer') {
    // Shirt body first (never posed), then the head with the pose.
    ctx.translate(cx, cy);
    cvRR(ctx, -d.boxW / 2 + 9, d.boxH / 2 - 13, 28, 13, 5);
    ctx.fillStyle = d.shirt || '#3FA9F5'; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.save();
    ctx.translate(0, -d.boxH / 2 + d.h / 2); // the head's own centre
    cvApplyPose(ctx, e, dt, isAir, isOut);
    if (popS !== 1) ctx.scale(popS, popS);
    if (spr) ctx.drawImage(spr, -d.w / 2, -d.h / 2, d.w, d.h);
    ctx.restore();
  } else {
    ctx.translate(cx, cy);
    if (d.kind === 'blob' || d.kind === 'char' || d.kind === 'shared') cvApplyPose(ctx, e, dt, isAir, isOut);
    if (popS !== 1) ctx.scale(popS, popS);
    if (spr) ctx.drawImage(spr, -d.w / 2, -d.h / 2, d.w, d.h);
  }
  ctx.restore();
  // ---- sprite extras (unposed frame) ----
  if (d.sub === 'defend' && d.barrelEl) {
    ctx.save();
    ctx.globalAlpha = op * popA;
    ctx.translate(cx, cy);
    ctx.rotate(cvParseRot(d.barrelEl) * 0.0174533);
    cvRR(ctx, 0, -5.5, 42, 11, 4);
    ctx.fillStyle = '#FFC93D'; ctx.fill();
    ctx.restore();
  }
  if (d.kind === 'frog' && d.belly) {
    ctx.save();
    ctx.globalAlpha = op * popA;
    ctx.beginPath(); ctx.ellipse(cx, cy + d.h * 0.325, d.w * 0.18, d.h * 0.135, 0, 0, 6.2832);
    ctx.fillStyle = d.belly; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.stroke();
    ctx.restore();
  }
  if (d.kind === 'plane' && d.boostEl) {
    var bw = parseFloat(d.boostEl.style.width) || 0;
    ctx.save();
    ctx.globalAlpha = op * popA;
    cvRR(ctx, cx - 16, cy + 30, 32, 5, 2.5);
    ctx.fillStyle = 'rgba(11,14,26,.45)'; ctx.fill();
    if (bw > 0) { cvRR(ctx, cx - 16, cy + 30, 32 * Math.min(100, bw) / 100, 5, 2.5); ctx.fillStyle = '#FFC93D'; ctx.fill(); }
    ctx.restore();
  }
  // ---- tags above the head (Round 78 stack: damage closest to the
  // sprite, hearts above it, name on top; temple/frog names sit
  // directly on the sprite's top edge) ----
  // Round 104: the stack paints from its pre-rendered sprite
  // (cvTagSprite) — one drawImage per mover per frame. The live
  // cvTag sequence below remains as the fallback for movers whose
  // styles were never captured. The hand glyph stays live either
  // way: its opacity animates with ammo state.
  ctx.globalAlpha = op * popA;
  var tagSpr = cvTagSprite(e, d);
  if (tagSpr) {
    ctx.drawImage(tagSpr.cv, cx - tagSpr.w / 2, cy + tagSpr.top, tagSpr.w, tagSpr.h);
    if (d.sub === 'stick' && d.dmgEl && d.dmgEl.textContent) {
      var dst2 = d.dmgSt;
      if (dst2 && d.dmgEl.style.color) dst2 = { font: dst2.font, color: d.dmgEl.style.color, bg: dst2.bg, w: 0, h: dst2.h, rad: dst2.rad, pl: dst2.pl, pr: dst2.pr };
      cvTag(ctx, cx, cy - d.boxH / 2 - 1, d.dmgEl.textContent, dst2, false);
    }
  } else if (d.kind === 'plane') {
    cvTag(ctx, cx, cy + 27, d.name, d.nameSt, true);
  } else if (d.kind === 'char' || d.kind === 'frog') {
    cvTag(ctx, cx, cy - d.boxH / 2 - 1, d.name, d.nameSt, false);
  } else {
    cvTag(ctx, cx, cy - d.boxH / 2 - 32, d.name, d.nameSt, false);
    if (d.livesEl && d.livesEl.textContent) cvTag(ctx, cx, cy - d.boxH / 2 - 16, d.livesEl.textContent, d.livesSt, false);
    if (d.dmgEl && d.dmgEl.textContent) {
      var dst = d.dmgSt;
      if (dst && d.dmgEl.style.color) dst = { font: dst.font, color: d.dmgEl.style.color, bg: dst.bg, w: 0, h: dst.h, rad: dst.rad, pl: dst.pl, pr: dst.pr };
      cvTag(ctx, cx, cy - d.boxH / 2 - 1, d.dmgEl.textContent, dst, false);
    }
  }
  if (tagSpr || (d.kind !== 'plane' && d.kind !== 'char' && d.kind !== 'frog')) {
    if (d.handEl && d.handEl.textContent && d.handSt) {
      ctx.save();
      var hop = parseFloat(d.handEl.style.opacity); if (!(hop >= 0)) hop = 1;
      ctx.globalAlpha = op * popA * hop;
      ctx.translate(cx - d.boxW / 2 + d.boxW * 0.62, cy - d.boxH / 2 + d.boxH * 0.34);
      if ((d.handEl.style.transform || '').indexOf('-1') >= 0) ctx.scale(-1, 1);
      ctx.font = d.handSt.font; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(d.handEl.textContent, 0, 11);
      ctx.restore();
    }
  }
  ctx.restore();
}
// The canvas bleeds past the field edges so name pills of movers
// standing on the top/side rows paint over the stage border,
// exactly where the DOM tags floated (overflow visible). Ancestor
// clipping (the stage's rounded frame) bounds it the same way it
// bounded the DOM tags.
var CV_BLEED_X = 36, CV_BLEED_TOP = 76, CV_BLEED_BOT = 36;
function cvParentEntry(parent) {
  for (var i = 0; i < CV.parents.length; i++) if (CV.parents[i].parent === parent) return CV.parents[i];
  var cnv = document.createElement('canvas');
  cnv.className = 'cvlay';
  cnv.style.left = (-CV_BLEED_X) + 'px';
  cnv.style.top = (-CV_BLEED_TOP) + 'px';
  try { if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative'; } catch (err) {}
  parent.appendChild(cnv);
  var ent = { parent: parent, canvas: cnv, ctx: cnv.getContext('2d'), rect: parent.getBoundingClientRect(), sw: '', sh: '' };
  if (!ent.ctx) return null;
  CV.parents.push(ent);
  return ent;
}
function cvSizeCanvas(ent, rect) {
  CV.dpr = Math.min(window.devicePixelRatio || 1, 2); // Bloop module 570: DPR capped at 2
  var fullW = rect.width + CV_BLEED_X * 2, fullH = rect.height + CV_BLEED_TOP + CV_BLEED_BOT;
  var needW = Math.max(1, Math.round(fullW * CV.dpr * CV.scale));
  var needH = Math.max(1, Math.round(fullH * CV.dpr * CV.scale));
  if (ent.canvas.width !== needW || ent.canvas.height !== needH) { ent.canvas.width = needW; ent.canvas.height = needH; }
  var sw = fullW + 'px', sh = fullH + 'px';
  if (ent.sw !== sw) { ent.sw = sw; ent.canvas.style.width = sw; }
  if (ent.sh !== sh) { ent.sh = sh; ent.canvas.style.height = sh; }
}
// The quality governor — Bloop module 571's detector with their
// exact constants: a frame is SLOW when its gap exceeds 25 ms AND
// 1.6x the measured refresh interval; gaps >= 250 ms are ignored
// (tab switches are not a quality signal); over a 60-frame window,
// >= 45 slow frames AND an average canvas draw of >= 8 ms steps the
// render scale down by x0.75 (floor 0.5). One addition on top of
// Bloop (theirs only steps down within a session): a fully fast
// window (<= 6 slow, draw < 4 ms) steps the scale back up one notch,
// so a transient stall does not cost resolution for the whole match.
function cvGovern(gap, drawMs, active) {
  if (!active) return;
  if (gap >= 250) return;
  if (gap > 2 && gap < CV.refresh) CV.refresh = gap;
  CV.win.push({ s: (gap > 25 && gap > 1.6 * CV.refresh) ? 1 : 0, d: drawMs });
  if (CV.win.length < 60) return;
  var slowN = 0, sum = 0;
  for (var i = 0; i < 60; i++) { slowN += CV.win[i].s; sum += CV.win[i].d; }
  CV.drawAvg = sum / 60;
  CV.win.length = 0;
  CV.refresh = 16.7; // re-measure next window (the min above tightens it)
  if (slowN >= 45 && CV.drawAvg >= 8 && CV.scale > 0.5) CV.scale = Math.max(0.5, CV.scale * 0.75);
  else if (slowN <= 6 && CV.drawAvg < 4 && CV.scale < 1) CV.scale = Math.min(1, CV.scale / 0.75);
  S._cvScale = CV.scale;
}
function cvFlush(rawGap, dt) {
  if (!CV.ok) return;
  CV.frameNo++;
  // Prune canvases whose field was rebuilt away.
  for (var pi = CV.parents.length - 1; pi >= 0; pi--) {
    var entP = CV.parents[pi];
    if (entP.parent.isConnected) continue;
    // Round 104: a stage rebuild (phase change, soccer goal,
    // round turn) replaces #afield but the game goes on — adopt
    // the canvas into the new field instead of discarding it.
    // Recreating it cost a fresh backing-store allocation plus a
    // forced layout + first-paint inside the transition frame
    // (the bulk of the soccer goal-frame cvFlush spike); the
    // adopted canvas keeps its bitmap size and is re-measured
    // once via the null rect below.
    var npA = entP.parent.id === 'afield' ? document.getElementById('afield') : null;
    if (npA && npA !== entP.parent && npA.isConnected) { entP.parent = npA; npA.appendChild(entP.canvas); entP.rect = null; }
    else CV.parents.splice(pi, 1);
  }
  var plist = [];
  for (var id in S.raf) {
    var e = S.raf[id];
    if (!e.cv || !e.desc) continue;
    // Sprite-content changes are announced by the patch layer on
    // the twin (dataset.pose for the stick figure, dataset.st for
    // the frog): re-describe and the raster cache does the rest.
    try {
      if (e.desc.sub === 'stick' && e.desc.figEl && (e.desc.figEl.dataset.pose || '') !== e.desc.rekey) cvStickSwap(e);
      else if (e.desc.kind === 'frog' && (e.el.dataset.st || '') !== e.desc.rekey) cvDescribe(e);
      // Round 106: adopted props whose sprite depends on state
      // classes (slime type/size, fly gold size, gem element)
      // re-describe when the twin's class signature flips.
      else if (e.desc.kind === 'slime' && slimeKeyOf(e.el) !== e.desc.rekey) cvDescribe(e);
      else if ((e.desc.kind === 'ffly' || e.desc.kind === 'gem') && propKeyOf(e.el) !== e.desc.rekey) cvDescribe(e);
      // The name pill can be zero-width at first describe (its text
      // lands a render later): re-capture until it sticks, and follow
      // later name changes. Without this the pill silently never
      // appears for some movers (seen live on day-ra/dat-bom).
      // Round 104: this ran a querySelector per mover per FRAME —
      // names are fixed at spawn, so once a name has stuck the
      // re-check is staggered to one mover subset per 30 frames.
      var nmEl = (!e.desc.name || ((CV.frameNo + (e.cvSeq || 0)) % 30 === 0)) ? e.el.querySelector('.aname') : null;
      if (nmEl) {
        if (!e.desc.name && nmEl.textContent) { e.desc.name = nmEl.textContent; var ns1 = cvTextStyle(nmEl); if (ns1) e.desc.nameSt = ns1; }
        else if (e.desc.name && nmEl.textContent !== e.desc.name) { e.desc.name = nmEl.textContent; var nst2 = cvTextStyle(nmEl); if (nst2) e.desc.nameSt = nst2; }
      }
      cvRefreshReady(e);
    } catch (err) {}
    if (!e._cvReady) continue;
    var parent = e.el.parentElement; if (!parent) continue;
    var grp = null;
    for (var gi = 0; gi < plist.length; gi++) if (plist[gi].parent === parent) { grp = plist[gi]; break; }
    if (!grp) { grp = { parent: parent, list: [] }; plist.push(grp); }
    grp.list.push(e);
  }
  if (!plist.length) { cvGovern(rawGap, 0, false); return; }
  var t0 = performance.now();
  var drawn = 0;
  for (var g2 = 0; g2 < plist.length; g2++) {
    var ent = cvParentEntry(plist[g2].parent);
    if (!ent || !ent.ctx) continue;
    var rect = (ent.parent.id === 'afield' && S.fieldRect) ? S.fieldRect : ent.rect;
    if (!rect || !rect.width) { ent.rect = ent.parent.id === 'afield' ? fieldRectOf(ent.parent) : ent.parent.getBoundingClientRect(); rect = ent.rect; }
    if (!rect || !rect.width) continue;
    cvSizeCanvas(ent, rect);
    var ctx = ent.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ent.canvas.width, ent.canvas.height);
    var sc = CV.dpr * CV.scale;
    ctx.setTransform(sc, 0, 0, sc, sc * CV_BLEED_X, sc * CV_BLEED_TOP);
    var list = plist[g2].list;
    list.sort(function (a, b) { return (a.cvZ - b.cvZ) || (a.cvSeq - b.cvSeq); });
    for (var li = 0; li < list.length; li++) { cvDrawMover(ctx, list[li], rect, dt); drawn++; }
  }
  S._cvDrawn = drawn;
  S._cvScale = CV.scale;
  cvGovern(rawGap, performance.now() - t0, drawn > 0);
}
// --- SMOOTH4: client-side prediction for the viewer's OWN character.
// A local keypress used to show on screen only after a full round
// trip to the Durable Object and back (pad POST -> tick -> push ->
// render), even though the pad is already known HERE, instantly.
// For the seven positional pad games below, rafLoop now steers the
// viewer's own blob with a LIVE velocity rebuilt from the currently
// held pad (same sign convention as every server stepper:
// x = r - l, y = d - u) at the last speed the server reported for
// that axis, and leads the anchor by the elapsed time plus a fixed
// 2.5 ticks (the one-way trip), under the same 400 ms cap as the
// plain dead reckoning. Other players, bots, projectiles and props
// keep the server velocity untouched. When the pad is released the
// prediction velocity is 0 and the mover settles on the anchor
// exactly as before. Scope is deliberately narrow: positional
// movers only (no gravity games, no shared blob, no soccer).
var PRED_GAMES = { 'day-ra': 1, 'ne-dan': 1, 'cuop-sao': 1, 'giu-vuong-mien': 1, 'xe-tank': 1, 'thu-thanh': 1, 'dat-bom': 1 };
// Round 60: the player's OWN movers render almost live (12 ms
// delay) in every game that has no full prediction. In the 14
// non-predicted games the local player's own character used to ride
// the same 75 ms interpolation buffer as bots and remote players:
// every press answered ~75-140 ms late and every start, stop and
// turn was smeared across the buffer — the standing "keys feel
// insensitive, transmission feels broken" complaint, on both the
// keyboard and the phone, in all three press patterns, while every
// engine-side test passed. Own movers now sit at the newest anchor
// and extrapolate its true velocity (the views carry vx/vy), so a
// press moves the character within a tick; the arrival spring in
// moveEl (measured at this same delay, see rtN there) absorbs the
// corrections. Everyone else keeps the 75 ms buffer untouched.
var OWN_DELAY_MS = 12;
function ownMover(id) {
  if (id === 'sharedblob') return true;
  // Round 107: prefix parse instead of a regex exec — this runs per
  // mover per frame in rafLoop/moveEl (7.1k calls in a 12 s x10
  // attribution window) and the id shapes are fixed.
  var dash = id ? id.lastIndexOf('-') : -1;
  if (dash < 1) return false;
  var pre = id.slice(0, dash);
  if (pre !== 'ablob' && pre !== 'aplane' && pre !== 'achar' && pre !== 'afrog') return false;
  var seat = +id.slice(dash + 1);
  if (!(seat > 0)) return false;
  if (S.role === 'player') return seat === S.seat;
  if (S.hostPlayer && seat === S.hSeat) return true;
  var v = S.view;
  if (S.role === 'host' && v && v.locals) { for (var i = 0; i < v.locals.length; i++) if (v.locals[i].seat === seat) return true; }
  return false;
}
function predPadFor(id) {
  if (!id || id.indexOf('ablob-') !== 0) return null;
  var v = S.view;
  if (!v || !v.game || !PRED_GAMES[v.game.id]) return null;
  var seat = +id.slice(6);
  if (!seat) return null;
  // Round 49: a blob in the day-ra fall state (view flag o) is not
  // under its player's control — predicting it walked the render
  // away from the frozen body at walk speed for the whole fall.
  var vbO = v.game.blobs ? v.game.blobs[seat] : null;
  if (vbO && vbO.o) return null;
  // Round 50: a dead blob is not under its player's control either —
  // predicting it wandered the corpse away from its death spot while
  // the key stayed held.
  if (vbO && vbO.alive === false) return null;
  if (S.role === 'player') return seat === S.seat ? S.padState : null;
  if (S.hostPlayer && seat === S.hSeat) return S.padState;
  if (S.role === 'host' && v.locals) {
    for (var i = 0; i < v.locals.length; i++) {
      if (v.locals[i].seat === seat) { var st = LK[seat]; return st ? st.pad : null; }
    }
  }
  // Remote human (phone/APK player): the view carries their last
  // held pad as a bitmask — predict from it exactly like a local
  // seat. It is at most one push cadence old, and the anchor
  // reconcile keeps it honest. Bots carry no mask and stay on the
  // interpolation path.
  var vb = v.game.blobs ? v.game.blobs[seat] : null;
  if (vb && typeof vb.pm === 'number') {
    // Round 107: cache the decoded pad per seat — predPadFor runs per
    // mover per frame and the bitmask changes at push cadence, so the
    // old fresh object per call was pure GC churn. Callers only read.
    var pc = S._pmCache || (S._pmCache = {});
    var ent = pc[seat];
    if (!ent || ent.pm !== vb.pm) {
      ent = pc[seat] = { pm: vb.pm, pad: { u: !!(vb.pm & 1), d: !!(vb.pm & 2), l: !!(vb.pm & 4), r: !!(vb.pm & 8), a: !!(vb.pm & 16), b: !!(vb.pm & 32), x: !!(vb.pm & 64), y: !!(vb.pm & 128) } }; // Round 50: keys are u/d/l/r like every other pad — the old up/down/left/right names never matched the integrator, so remote humans silently got no pad prediction at all, only anchor-velocity following (a rubber-band on every turn)
    }
    return ent.pad;
  }
  return null;
}
// Round 37: is a big one-tick position jump a true teleport or
// just a hard shove? Measured on the engine: a shove victim moves
// 2.5-6.2u in ONE tick and lands STILL FLYING (|v| > 0.5/tick) —
// 67 of 99 big jumps in a Day Ra match and all 56 in a Cuop Sao
// match were hot shove landings, and the old flat thresholds
// (3u / 2.5u) snapped every one of them: the victim vanished at
// the push point and reappeared mid-flight with a jolt. A true
// teleport (ring-out respawn, kickoff reset) arrives STOPPED
// (|v| ~ 0), and anything past 8u is beyond any knockback.
function isTeleportJump(jump, vx, vy) {
  if (jump > 8) return true;
  return Math.hypot(vx || 0, vy || 0) <= 0.5;
}
function moveEl(node, x, y, fam, vx, vy) {
  if (!node) return;
  fam = fam || 'std';
  if (!RAF_OK || !node.id) {
    var p = famPct(fam, x, y);
    node.style.left = p[0] + '%'; node.style.top = p[1] + '%';
    return;
  }
  var e = S.raf[node.id];
  if (!e || e.el !== node) {
    // 'pct' movers (the rowing boat) are placed by style.left alone
    // (bottom-anchored by CSS): zeroing top would fight the bottom
    // anchor, so only the transform-driven families are zeroed.
    if (fam !== 'pct') { node.style.left = '0px'; node.style.top = '0px'; }
    var at0 = (S._anchorT || serverNow());
    var cls0 = ' ' + (node.className || '') + ' ';
    e = S.raf[node.id] = { el: node, fam: fam, mode: moverMode(node), bal: (cls0.indexOf(' ashell ') >= 0 || cls0.indexOf(' aball ') >= 0), x: x, y: y, px: x, py: y, atP: at0, px2: x, py2: y, atP2: at0, tx: x, ty: y, vx: vx || 0, vy: vy || 0, atS: at0, lastSpdX: vx ? Math.min(Math.abs(vx), 0.6) : null, lastSpdY: vy ? Math.min(Math.abs(vy), 0.6) : null };
    cvAttach(e); // Round 88A: decide canvas coverage once, at birth
    writePos(e);
    return;
  }
  var newAtS = (S._anchorT || serverNow());
  if (newAtS < e.atS) return; // stale / out-of-order view: anchors never run backward
  if (x === e.tx && y === e.ty) {
    e.vx = vx || 0; e.vy = vy || 0; e.fam = fam;
    // Round 78: a repeat arriving a full tick after the anchor with
    // the position unchanged confirms the blob has STOPPED (the sim
    // stepped and it did not move). Collapse the anchor segment to
    // flat so the predicted branch's blocked-axis clamp can engage:
    // without this the segment stays "moving" forever and a blob
    // holding into a wall renders at the full 0.6u lead inside it.
    // The flat segment becomes [old atS, this repeat's time]: at
    // least a tick wide, so it never collapses the local-play
    // interpolation window the way per-frame re-anchoring did.
    if (newAtS - e.atS >= TICK_MS_CLIENT * 0.9 && (e.tx !== e.px || e.ty !== e.py)) {
      e.px2 = e.px; e.py2 = e.py; e.atP2 = e.atP;
      e.px = e.tx; e.py = e.ty; e.atP = e.atS; e.atS = newAtS;
    }
    return;
  }
  // ^ The same target position is not a new anchor, EVEN when the
  // view carrying it is fresher. In local play the view is rebuilt
  // every animation frame (60 Hz) while the simulation steps at
  // 16 Hz, so 3 of 4 views repeat the position — re-anchoring on
  // each repeat collapsed the interpolation window to one frame
  // and the render moved in 16 ms bursts with 46 ms freezes
  // between them: motion judder at a steady 60 fps, worst on the
  // host's own big screen. Keeping the window makes it span the
  // real step interval again.
  // Round 102: same-state duplicate anchor. On host/local pages one
  // engine state reaches moveEl through TWO funnels in the same tick:
  // patchPositions (the view's 2dp-rounded position, stamped with the
  // view time) and liveFeed (the raw engine position, stamped ~0 ms
  // later). Shifting the window for the second funnel collapsed the
  // interpolation segment to ~0 ms wide: the render snapped to the
  // newest anchor on the apply frame, then re-walked the following
  // segment from its very start on the next frame — a snap+hold pair
  // at the 50 ms apply cadence, measured as 14–27% single-frame-frozen
  // bot movers on the fast profile (probe102-diag: frozen frames sit
  // exactly one frame after apply frames). A changed position landing
  // within 2 ms of the current head anchor is that duplicate (genuine
  // anchors are >= one substep apart): refresh the head in place and
  // keep the window intact.
  if (newAtS - e.atS <= 2) {
    if (x !== e.tx) e.lastMoveX = newAtS;
    if (y !== e.ty) e.lastMoveY = newAtS;
    e.tx = x; e.ty = y; e.vx = vx || 0; e.vy = vy || 0; e.fam = fam;
    return;
  }
  // Keep the previous anchor: non-predicted movers are rendered by
  // interpolating between the last two anchors on the server clock,
  // which is what makes their motion immune to delivery jitter.
  // Round 52: keep TWO anchors back (px2/atP2). With the 75 ms
  // render delay the render instant regularly falls BEFORE the
  // newest window's start (the window is only ~62 ms wide); with
  // just one anchor back, both the render and this offset
  // measurement clamped to the window start — a freeze of up to
  // ~12 ms per tick plus a fresh false offset of ~-v*60 ms
  // injected at every arrival (measured: corrX pinned at
  // -0.10..-0.15 on a bot flying in a perfectly straight line).
  if (x !== e.tx) e.lastMoveX = newAtS; // Round 78: per-axis last anchor movement (blocked-axis detection in rafLoop)
  if (y !== e.ty) e.lastMoveY = newAtS;
  e.px2 = e.px; e.py2 = e.py; e.atP2 = e.atP;
  e.px = e.tx; e.py = e.ty; e.atP = e.atS;
  e.tx = x; e.ty = y; e.vx = vx || 0; e.vy = vy || 0; e.atS = newAtS; e.fam = fam;
  if (predPadFor(node.id)) {
    // Remember the last nonzero per-axis speed the server reported
    // (magnitude only — the held pad supplies the sign) for the
    // local integration in rafLoop, then reconcile softly: project
    // the fresh anchor to "now" along its own velocity and pull the
    // render a third of the way toward it. Only a true teleport
    // (ring-out respawn) snaps outright — the old hard snap at 2.5u
    // fired on ordinary jitter corrections too and read as a jerk.
    if (e.vx) e.lastSpdX = Math.min(Math.abs(e.vx), 0.6);
    if (e.vy) e.lastSpdY = Math.min(Math.abs(e.vy), 0.6);
    var ageT = Math.min(Math.max((serverNow() - e.atS) / TICK_MS_CLIENT, 0), 400 / TICK_MS_CLIENT);
    var projX = e.tx + e.vx * ageT, projY = e.ty + e.vy * ageT;
    var ddx = projX - e.x, ddy = projY - e.y;
    // Do not drag the render toward the projection here: an
    // instant pull once per push is a 16 Hz step train on the
    // player's own character (reads as vibration). Store the
    // correction; rafLoop applies it as a smooth spring.
    if (Math.hypot(e.tx - e.px, e.ty - e.py) > 1.0 && isTeleportJump(Math.hypot(e.tx - e.px, e.ty - e.py), vx, vy)) { e.x = projX; e.y = projY; e.corrX = 0; e.corrY = 0; fxPop(node); } // Round 50: snap on the ANCHOR jump (>1.0u arriving stopped). The speed gate does the real discrimination: a shove victim's anchor velocity IS its displacement (hot), a respawn arrives at exactly 0 (trackEnd runs before the ring-out teleport). Distance alone cannot be the gate — respawns land anywhere from 1u to 9u from the fall spot, and the old 2.5/3.0 thresholds let the short ones glide across the arena at full size
    else { e.corrX = ddx; e.corrY = ddy; }
  } else if (Math.hypot(e.tx - e.px, e.ty - e.py) > 1.0 && isTeleportJump(Math.hypot(e.tx - e.px, e.ty - e.py), vx, vy)) { // Round 50: 1.0u + the speed gate (see the predicted branch) — contact separation tops out near 0.8u, so nothing legitimate moves a stopped blob further in one tick
    // Teleport (spawn / respawn): restart the interpolation history
    // here instead of gliding across the arena. A HOT landing (a
    // shove victim still flying) is not a teleport — it takes the
    // corr branch below and bends smoothly into the new segment.
    e.px = e.tx; e.py = e.ty; e.atP = e.atS; e.px2 = e.tx; e.py2 = e.ty; e.atP2 = e.atS; e.x = e.tx; e.y = e.ty; e.corrX = 0; e.corrY = 0;
    fxPop(node);
  } else {
    // Non-predicted mover (bots, other players): the new anchor's
    // projection almost never equals the position the render has
    // reached by extrapolating the PREVIOUS anchor — bot steering,
    // decaying knockback and wall bounces all bend the true path
    // between pushes. Snapping to the new projection at every push
    // is a ~15 Hz step train across the whole scene (the "frames
    // keep skipping" feel, worst in Day Ra where knockback velocity
    // decays every tick). Store the gap as an offset instead;
    // rafLoop adds it to the fresh projection and decays it over
    // ~85 ms, so the path bends smoothly into the new anchor.
    // Project on the RENDER clock (now minus the adaptive delay),
    // not wall-clock now: rafLoop draws at rt, so an offset measured
    // against "now" is wrong by vx * delay and the render jumps by
    // exactly that error whenever the delay is engaged.
    var rtN = serverNow() - (e.bal ? Math.min(S._rDelayCur || 0, 25) : (ownMover(node.id) ? OWN_DELAY_MS : (S._rDelayCur || 0))); // _rDelayCur is in ms, like serverNow() — dividing by 1000 made the render delay a no-op (Round 32 fix); Round 52: measure the gap on the same clock the render uses for this mover (ballistic cap included) or the offset is wrong by the delay difference; Round 60: own movers measure at their own near-zero delay for the same reason; Round 97: non-own movers in host-page modes measure at the one-tick delay rafLoop now renders them at (S._rDelayCur is snapped to it there)
    // Round 35: measure the gap against the new segment EVALUATED
    // at the render instant — interpolate inside the window,
    // extrapolate only past the newest anchor. The old formula
    // always used the extrapolated endpoint, so whenever the
    // render sat inside the window (any engaged delay), every
    // anchor arrival knocked the mover back by up to a full tick
    // of travel and the spring let it surge forward again: a
    // 16 Hz sawtooth with the mover's per-tick displacement as
    // its amplitude (Đẩy Ra bots: 11-15 direction reversals/s,
    // jerk RMS 8.5-11.5 px, vs a true-path floor of ~4-5 px).
    var nxN, nyN;
    if (rtN <= e.atP) {
      // Round 52: rt before the window start — evaluate the OLDER
      // segment instead of clamping to its end (see the px2 note).
      if (e.atP2 != null && e.atP > e.atP2 && rtN > e.atP2) { var fN2 = (rtN - e.atP2) / (e.atP - e.atP2); nxN = e.px2 + (e.px - e.px2) * fN2; nyN = e.py2 + (e.py - e.py2) * fN2; }
      else { nxN = e.px2 != null ? e.px2 : e.px; nyN = e.py2 != null ? e.py2 : e.py; }
    }
    else if (rtN >= e.atS) {
      var ageN = Math.min((rtN - e.atS) / TICK_MS_CLIENT, 400 / TICK_MS_CLIENT);
      nxN = e.tx + e.vx * ageN; nyN = e.ty + e.vy * ageN;
    } else {
      var fN = (rtN - e.atP) / (e.atS - e.atP);
      nxN = e.px + (e.tx - e.px) * fN; nyN = e.py + (e.ty - e.py) * fN;
    }
    // Round 52 (cont.): the gap must be measured from where the
    // render WILL BE at rtN on its current path — the OLD segment
    // evaluated at rtN plus the offset still riding on it — not
    // from e.x, which is last frame's write: that one frame of
    // staleness injected a fresh ~-0.07u offset at every arrival
    // even on a straight constant-speed run (measured after the
    // px2 fix: corrX pinned at -0.07, corrY at 0).
    var oxN, oyN;
    if (e.atP2 == null || rtN <= e.atP2) { oxN = e.px2 != null ? e.px2 : e.px; oyN = e.py2 != null ? e.py2 : e.py; }
    else if (rtN >= e.atP) {
      var ageO = Math.min((rtN - e.atP) / TICK_MS_CLIENT, 400 / TICK_MS_CLIENT);
      var ovx = (e.atP > e.atP2) ? (e.px - e.px2) / ((e.atP - e.atP2) / TICK_MS_CLIENT) : (e.vx || 0);
      var ovy = (e.atP > e.atP2) ? (e.py - e.py2) / ((e.atP - e.atP2) / TICK_MS_CLIENT) : (e.vy || 0);
      oxN = e.px + ovx * ageO; oyN = e.py + ovy * ageO;
    }
    else if (e.atP > e.atP2) { var fO = (rtN - e.atP2) / (e.atP - e.atP2); oxN = e.px2 + (e.px - e.px2) * fO; oyN = e.py2 + (e.py - e.py2) * fO; }
    else { oxN = e.px; oyN = e.py; }
    e.corrX = (oxN + (e.corrX || 0)) - nxN;
    e.corrY = (oyN + (e.corrY || 0)) - nyN;
  }
}
function rafLoop(ts) {
  requestAnimationFrame(rafLoop);
  var nowMs = typeof ts === 'number' ? ts : performance.now();
  // Round 88A — ONE pipeline, Bloop's phase order (forensics §3.1):
  // INPUT -> TICK -> DRAW -> OVERLAY, all inside this single rAF.
  // INPUT: keyboard/disc events write the LK/S.padState levels the
  // moment they land (event handlers, outside the frame); the local
  // mirror and the host-run relay drain them in localTick below.
  // TICK: localTick advances the in-page engine on this same clock.
  // DRAW: the mover evaluation loop further down, then cvFlush
  // paints the canvas mover layer. OVERLAY (meter, timer bars,
  // countdown) deliberately stays in the 150 ms tick() — it is
  // read-only UI text and has no business in the frame budget.
  var rawGap = S.rafLast ? nowMs - S.rafLast : 16; // uncapped: the quality governor reads the true gap
  var dt = S.rafLast ? Math.min(100, nowMs - S.rafLast) : 16;
  perfFrame(rawGap, !!S.rafLast); // Round 107 beacon: one ring-buffer store, no allocation (see PF)
  S.rafLast = nowMs;
  // Round 22 — single clock: drive the local engine here, on the frame
  // clock, instead of the old separate 31ms timer (see localStart).
  // localTick may stop the game (lobby/choosing/results-sync); the rest
  // of the frame then renders the resulting view as usual. If this tab
  // is hidden, rAF pauses and the game pauses with it — advance() is
  // time-based, so on return it catches up (max 8 ticks, then resync)
  // instead of corrupting state.
  if (L.active && L.room) localTick();
  // Round 22: the adaptive lite toggle is GONE. Round 21 FLAT removed
  // the heavy paint everywhere, so there is nothing left for lite mode
  // to shed — but toggling body.lite mid-game forced a full style
  // recalc on every switch, which itself caused a visible hitch. The
  // frame-time window now only feeds the fps average (meter) and the
  // hitch log (the meter's "khựng N" readout). body.lite CSS stays in
  // place, unused, so a future round can revive it deliberately.
  S._ftAcc = (S._ftAcc || 0) + dt; S._ftN = (S._ftN || 0) + 1;
  if (dt > 25) { S._hitch = S._hitch || []; S._hitch.push({ t: Date.now(), d: Math.round(dt) }); if (S._hitch.length > 60) S._hitch.shift(); }
  if (S._ftN >= 50) { S._fpsAvg = S._ftAcc / S._ftN; S._ftAcc = 0; S._ftN = 0; }
  var field = el('afield');
  if (field && !field.classList.contains('raf-on')) field.classList.add('raf-on');
  var slow = !!(field && field.classList.contains('slowmo'));
  var ks = 1 - Math.exp(-dt / (RAF_TAU * 6));
  var nowS = serverNow();
  var rectCache = [];
  // Round 107: the render-delay target is a property of the CHANNEL,
  // not of any mover — compute it ONCE per frame, here. It used to be
  // recomputed inside the mover loop: freshGaps + a slice/sort
  // percentile per mover per frame (allocation churn scaling with
  // mover count AND refresh rate), and worse, the <=2 ms/frame glide
  // mutated S._rDelayCur once PER MOVER, so with a dozen movers the
  // delay stepped ~24 ms per frame and movers later in the loop
  // rendered at a different delay than earlier ones in the same
  // frame. The sizing rules and their measured rationale stay with
  // the interpolation code below (Rounds 32/52/57/73/97); only the
  // computation moved. Local/host-page modes snap to one tick and
  // never read the network gap history (Round 57/97), as before.
  if (S.localActive) S._rDelayCur = TICK_MS_CLIENT;
  else {
    var gapHist = freshGaps((S._gapWs && S._gapWs.length >= 6) ? S._gapWs : S._gapH, (S._gapWs && S._gapWs.length >= 6) ? S._gapWsT : S._gapHT);
    var gapP90 = pctOf(gapHist, 0.9) || medOf(gapHist) || 63;
    var rDelayT = gapP90 <= 85 ? 0 : Math.min(160, Math.max(40, (gapP90 - 15) * 0.9));
    if (rDelayT < 75) rDelayT = 75;
    if (S._rDelayCur === undefined) S._rDelayCur = rDelayT;
    else if (S._rDelayCur < rDelayT) S._rDelayCur = Math.min(rDelayT, S._rDelayCur + 2);
    else if (S._rDelayCur > rDelayT) S._rDelayCur = Math.max(rDelayT, S._rDelayCur - 2);
  }
  for (var id in S.raf) {
    var e = S.raf[id];
    if (e.el.isConnected === false) { delete S.raf[id]; continue; }
    var parent = e.el.parentElement;
    if (!parent) continue;
    var rect = null;
    // The field rect comes from the cross-frame cache (S.fieldRect,
    // dropped on resize and on every stage rebuild in render()):
    // measuring it here forced a FULL PAGE REFLOW once per frame —
    // the single biggest JS cost of local play on weak machines
    // (profiled Round 26: ~15% of all main-thread time).
    if (parent.id === 'afield' && S.fieldRect) rect = S.fieldRect;
    if (!rect) {
      for (var ci = 0; ci < rectCache.length; ci++) if (rectCache[ci][0] === parent) { rect = rectCache[ci][1]; break; }
      if (!rect) { rect = parent.id === 'afield' ? fieldRectOf(parent) : parent.getBoundingClientRect(); rectCache.push([parent, rect]); if (parent.id === 'afield' && rect.width) S.fieldRect = rect; }
    }
    var pp = predPadFor(id);
    if (pp) {
      // Own character — client-side prediction by INTEGRATION: each
      // frame advances the render by the live pad at the last speed
      // the server reported, so input answers on the very next frame
      // and no network swing can move the goalposts (the old
      // anchor-age extrapolation teleported its goal back and forth
      // whenever delivery jittered — the measured jerk). A free axis
      // follows the anchor velocity with a freshness fade: a stale
      // velocity is probably over, which is what keeps a released
      // key or a finished shove from drifting on. moveEl reconciles
      // softly each time a fresh anchor lands.
      var dtT = dt / TICK_MS_CLIENT;
      var pdx = (pp.r ? 1 : 0) - (pp.l ? 1 : 0), pdy = (pp.d ? 1 : 0) - (pp.u ? 1 : 0);
      var ageTk = Math.min(Math.max((nowS - (e.atS || nowS)) / TICK_MS_CLIENT, 0), 6);
      var fresh = Math.max(0, 1 - ageTk / 2.5);
      // Speed seed: every predicted game's stepper moves its blobs
      // at the arena step (STEP_X 0.167 / STEP_Y 0.094 per tick), so
      // a press from standstill predicts at that speed until the
      // first anchor reports the true one. Without the seed the
      // first press of every stop-and-go waited a full round trip
      // for an observed speed (measured 170 ms on a zero-delay rig).
      var spdX = e.lastSpdX != null ? Math.min(e.lastSpdX, 0.6) : 0.167;
      var spdY = e.lastSpdY != null ? Math.min(e.lastSpdY, 0.6) : 0.094;
      // Round 49: an axis whose latest anchor velocity exceeds any
      // self-propelled speed (walk 0.167, dash ~0.5) is knockback —
      // the player is not driving that motion, so follow the anchor
      // velocity instead of integrating the held pad (a shove victim
      // used to render rocketing across the arena at shove speed).
      if (pdx !== 0 && Math.abs(e.vx || 0) <= 0.6) e.x += pdx * spdX * dtT; else e.x += (e.vx || 0) * fresh * dtT;
      if (pdy !== 0 && Math.abs(e.vy || 0) <= 0.6) e.y += pdy * spdY * dtT; else e.y += (e.vy || 0) * fresh * dtT;
      // Continuous reconcile spring: applies the stored correction
      // from the latest anchor gradually, every frame. Round 52:
      // tau 80 -> 150 ms — at 80 ms the spring repaid most of each
      // anchor's correction inside one tick, so the player's own
      // character pulsed (divergence sawtooth 0 -> 0.21u at 16 Hz,
      // speed wobble ~+/-15% on a steady run, measured in real
      // play). 150 ms spreads the same correction over ~2.5 ticks;
      // the Round 50 lead clamp still bounds the total error.
      if (e.corrX || e.corrY) {
        var cf3 = 1 - Math.exp(-dt / 150);
        var ax3 = (e.corrX || 0) * cf3, ay3 = (e.corrY || 0) * cf3;
        e.x += ax3; e.y += ay3; e.corrX -= ax3; e.corrY -= ay3;
      }
      // Round 50: bound the prediction lead. The integration above
      // has no memory of the anchor line, and moveEl only reconciles
      // when an anchor MOVES — a player holding a direction into a
      // wall, a block or another body froze their anchor while the
      // render integrated the pad without limit (measured on dat-bom:
      // the render sat 14.2u past a blob wedged on a block, still
      // walking). Project the anchor segment at now (extrapolation
      // past the newest anchor capped at 2 ticks: prediction may
      // lead the truth, never leave it) and clamp the lead per axis.
      var prX, prY;
      if (e.atS == null || e.atP == null || e.atS <= e.atP || nowS >= e.atS) {
        var exP = e.atS == null ? 0 : Math.min(Math.max(nowS - e.atS, 0), 2 * TICK_MS_CLIENT);
        var dP = exP / TICK_MS_CLIENT;
        prX = e.tx + (e.vx || 0) * dP; prY = e.ty + (e.vy || 0) * dP;
      } else if (nowS <= e.atP) { prX = e.px; prY = e.py; }
      else { var fP = (nowS - e.atP) / (e.atS - e.atP); prX = e.px + (e.tx - e.px) * fP; prY = e.py + (e.ty - e.py) * fP; }
      var CAP50 = 0.6;
      // Round 78: an axis the pad keeps pushing while the anchor
      // reports zero velocity on it — and the anchor's last movement
      // on that axis happened DURING this push (tracked in moveEl as
      // lastMoveX/Y) — is an axis the blob is pressed against
      // something on: a wall, a crate, another body. The integrator
      // would otherwise hold the render at the full 0.6u lead INSIDE
      // that wall for as long as the key is held (measured on
      // dat-bom: the sprite sat 0.70u past the true position,
      // standing "on" the crate). A blocked axis's cap reels in from
      // 0.6 to 0.08 over ~250 ms (no pop at contact). A press from
      // standstill is NOT blocked: its last anchor movement predates
      // the push, so the speed seed's first-press response is intact.
      if (pdx !== 0) { if (e._psX == null || e._psDx !== pdx) { e._psX = nowS; e._psDx = pdx; } } else { e._psX = null; e._psDx = 0; }
      if (pdy !== 0) { if (e._psY == null || e._psDy !== pdy) { e._psY = nowS; e._psDy = pdy; } } else { e._psY = null; e._psDy = 0; }
      var blkX = pdx !== 0 && Math.abs(e.vx || 0) < 0.01 && e._psX != null && (e.lastMoveX || 0) >= e._psX - 30 && (nowS - (e.lastMoveX || nowS)) >= TICK_MS_CLIENT;
      var blkY = pdy !== 0 && Math.abs(e.vy || 0) < 0.01 && e._psY != null && (e.lastMoveY || 0) >= e._psY - 30 && (nowS - (e.lastMoveY || nowS)) >= TICK_MS_CLIENT;
      var capX = blkX ? Math.max(0.08, 0.6 - (nowS - (e.lastMoveX || nowS)) / 500) : CAP50;
      var capY = blkY ? Math.max(0.08, 0.6 - (nowS - (e.lastMoveY || nowS)) / 500) : CAP50;
      if (e.x - prX > capX) { e.x = prX + capX; if (e.corrX > 0) e.corrX = 0; }
      else if (e.x - prX < -capX) { e.x = prX - capX; if (e.corrX < 0) e.corrX = 0; }
      if (e.y - prY > capY) { e.y = prY + capY; if (e.corrY > 0) e.corrY = 0; }
      else if (e.y - prY < -capY) { e.y = prY - capY; if (e.corrY < 0) e.corrY = 0; }
      writePos(e, rect);
      continue;
    }
    if (slow && field && field.contains(e.el)) {
      // The brief slow-mo celebration keeps its legacy glide.
      var leadS = Math.min(Math.max((nowS - (e.atS || nowS)) / TICK_MS_CLIENT, 0), 400 / TICK_MS_CLIENT);
      var sx = e.tx + e.vx * leadS - e.x, sy = e.ty + e.vy * leadS - e.y;
      e.x += sx * ks; e.y += sy * ks;
      writePos(e, rect);
      continue;
    }
    // Everyone else — snapshot interpolation on the server clock:
    // render the mover as it was INTERP_MS ago, between the last
    // two anchors. Delivery jitter changes WHEN anchors land, never
    // the rendered path. If render time runs past the newest anchor
    // (a push is late), extrapolate its velocity for at most 80 ms,
    // then hold until the next anchor arrives.
    // Ballistic movers (shells) get a much shorter delay — transit
    // plus a breath — because their extrapolation is exact: what
    // matters in a dodge game is that a shell is drawn where it IS,
    // not where it was a tenth of a second ago.
    // The render clock trails real time by a delay sized from the
    // MEASURED push cadence: while pushes arrive at tick rate
    // (~63 ms) the delay is zero and movers dead-reckon exactly as
    // before, but when the channel degrades (a measured median gap
    // of 118 ms on the user's own screen, with a fast 30 ms ping —
    // the alarm path, not the network) the delay grows to cover
    // the gap and the segment interpolation below takes over, so
    // the world glides across late pushes instead of snapping at
    // each one. The player's own blob is unaffected: it renders
    // from local prediction at ~now on a separate branch.
    // Size the render buffer from the gap DISTRIBUTION, not the
    // median: residential Wi-Fi delivers pushes in bunches (three
    // at once, then 250 ms of silence) while the median still reads
    // a healthy ~60 ms — a median-sized buffer is empty exactly
    // when the bunch gap hits, so the world extrapolated, decayed
    // and snapped all match long. The 90th-percentile gap is the
    // honest size of the hole the buffer must cover. On a truly
    // clean channel (p90 <= 85 ms) the delay stays zero.
    // (S._rDelayCur itself is computed once per frame above the
    // mover loop — Round 107 hoist; the notes below are its rules.)
    // Round 73: the delay cap drops 240 -> 160 ms. On a lumpy
    // channel (the remote-play complaint) a 240 ms buffer made
    // every other mover feel a quarter-second late all the time;
    // a 160 cap trades rare short extrapolation over a hole for
    // a world that answers noticeably sooner.
    // Round 52: a hard floor of 75 ms on the render delay for
    // non-ballistic movers, on EVERY channel. Measured cause (real
    // play, trajectory logs of all 15 mover games): at delay 0 the
    // render clock sits PAST the newest anchor, so movers are drawn
    // by extrapolation; each anchor arrival then re-bases them and
    // the rendered speed collapses for one frame and surges for
    // three — a 16 Hz stall-surge sawtooth (speed CV 0.40-0.56 at a
    // perfect 60 fps cadence, traced frame by frame: 0.6-1.9 u/s
    // for one frame, then 4.2-4.5 against a true 3.13). With the
    // floor, rt lands INSIDE the anchor window and movers follow
    // the true segment by interpolation; the cost is others moving
    // 75 ms late, the standard trade in every networked game. The
    // player's own blob is predicted separately and unaffected.
    // Ballistic movers keep a short delay (capped where rt is
    // computed): their extrapolation is exact, so they stay current.
    // Round 57: LOCAL play must never read the network gap history.
    // The mirror's snapshots arrive on the local tick (62.5 ms,
    // metronomic), but the history is written by the server room's
    // channel: slow lobby polls before the match, and — on the live
    // site — rare WS pushes of an idle server room during the match
    // (the WS handler recorded gaps even while ignoring the view).
    // A few multi-second "gaps" push the p90 target to the 240 ms
    // cap; with the render clock 240 ms behind, rt falls three
    // anchor windows into the past and every non-predicted mover
    // HOLDS for 3 of 4 frames then jumps a full tick — motion in
    // 16 Hz steps at a clean 60 fps (measured: xe-tank bot frozen
    // 175/240 frames, every move a full-tick step; day-ra in the
    // same session, history still short, rendered at delay 75 and
    // moved 239/240 frames). Local delay is the floor, snapped not
    // glided: the glide's 2 ms/frame would leave ~1.4 s of stepping
    // at every match start.
    // Round 97: in host-page modes (local play + host-run) the
    // delay is EXACTLY one physics tick (62.5 ms), superseding
    // the Round 52/57 75 ms floor for these modes. The mirror's
    // anchors are metronomic (one per tick, stamped by buildView
    // the moment the tick lands), so a one-tick delay puts the
    // render instant inside the newest anchor window essentially
    // every frame: every non-own mover is drawn by TRUE
    // INTERPOLATION between the last two physics states — never
    // by extrapolation past the newest state, which was the
    // stall-surge source at 75 ms (rt kept slipping past atS
    // whenever a tick's work bunched). The local seats' own
    // movers keep their near-zero extrapolated path — measured
    // better for a mover whose input is on this machine (see the
    // rt computation below). The authoritative sim stays at its
    // protected 16 Hz: a naive 60 Hz retime was measured to break
    // the discrimination battery (tank dx 8.02 vs 5.330 protected,
    // bomb fuse 800 ms vs 3000, stickman air 500 ms vs 2000 —
    // proof in ROUND97_NOTES), so the Bloop gap is closed on the
    // render side instead: Bloop draws a 60 Hz sim with ~0 delay;
    // we draw a 16 Hz sim exactly one tick behind truth, smoothly.
    // Round 35 note: local play keeps this same gap-driven delay
    // (its history is empty, so the delay is 0 and movers render at
    // the newest anchor). A fixed one-tick local delay was tried
    // and measured WORSE — the actual judder was the anchor-arrival
    // correction in moveEl measuring its gap against the wrong
    // point (see the Round 35 note there); with that fixed, bot
    // trajectories sit at the true-path floor with delay 0 too.
    // The delay itself must glide toward its target (<=2 ms per
    // frame): the rolling median steps as samples enter and leave,
    // and a stepping delay makes the render clock wobble, which is
    // visible as judder all by itself.
    // Round 97: the one-tick interpolation delay above applies
    // to every mover EXCEPT the local seats' own movers. Measured
    // reason (probe97, weak profile, dua-may-bay): routing the
    // own plane through the 62.5 ms interpolation made its sync
    // deviation WORSE (median 0.166 -> 0.374u, max 0.65 -> 1.67u)
    // while the bots improved (0.40-0.43 -> 0.30-0.38u median).
    // This engine's velocities are piecewise-constant between
    // ticks, so extrapolating the newest anchor at OWN_DELAY_MS
    // is exact between ticks for a mover whose input sits on
    // THIS machine — it is the local analogue of Bloop drawing
    // its in-process sim with no buffer at all. Everyone else
    // (bots, remote humans on this stage) takes the one-tick
    // true interpolation: no extrapolation past the newest state,
    // no stall-surge at velocity changes.
    var rt = nowS - (e.bal ? Math.min(S._rDelayCur, 25) : (ownMover(id) ? OWN_DELAY_MS : S._rDelayCur)); // ms clock minus ms delay (the old /1000 silently zeroed the jitter buffer — Round 32); Round 52: ballistic movers cap the delay at 25 ms (see the floor note above); Round 60: own movers render at OWN_DELAY_MS (see ownMover)
    var gx, gy;
    if (e.atS == null || e.atP == null || e.atS <= e.atP || rt >= e.atS) {
      // Past the newest anchor: extrapolate the velocity.
      var extra = e.atS == null ? 0 : Math.min(Math.max(rt - e.atS, 0), e.bal ? 700 : 500);
      // Ballistic movers fly straight at constant speed FOREVER:
      // decaying their extrapolation (the old shared rule) made
      // shells visibly slow down then lurch forward whenever
      // delivery bunched — in a dodge game that reads as pure lag.
      // Other movers keep a gentle decay that only starts at
      // 200 ms, so a late push resumes from a closer position and
      // the catch-up correction stays small.
      var decay = 1; // Round 32: no velocity decay on overrun — pad-driven movers keep their speed in the sim during a delivery hole, so decaying the extrapolation only manufactured a slow-down/surge cycle at every late push; the arrival spring absorbs the (smaller) resume error.
      var dist = (extra / TICK_MS_CLIENT) * decay;
      gx = e.tx + (e.vx || 0) * dist; gy = e.ty + (e.vy || 0) * dist;
    } else if (rt <= e.atP) {
      // Round 52: rt before the window start — walk the OLDER
      // segment (px2 -> px) instead of holding at px; holding was
      // a ~12 ms freeze inside every tick (see the px2 note in
      // moveEl).
      if (e.atP2 != null && e.atP > e.atP2 && rt > e.atP2) { var f2 = (rt - e.atP2) / (e.atP - e.atP2); gx = e.px2 + (e.px - e.px2) * f2; gy = e.py2 + (e.py - e.py2) * f2; }
      else { gx = e.px2 != null ? e.px2 : e.px; gy = e.py2 != null ? e.py2 : e.py; }
    }
    else { var f = (rt - e.atP) / (e.atS - e.atP); gx = e.px + (e.tx - e.px) * f; gy = e.py + (e.ty - e.py) * f; }
    // Apply the anchor-arrival offset (see moveEl): the rendered
    // path starts from where the eye actually was and the offset
    // decays exponentially, so velocity changes between pushes
    // bend the path instead of stepping it.
    if (e.corrX || e.corrY) {
      var cfN = Math.exp(-dt / 85);
      e.corrX = (e.corrX || 0) * cfN; e.corrY = (e.corrY || 0) * cfN;
      if (Math.abs(e.corrX) < 0.004) e.corrX = 0;
      if (Math.abs(e.corrY) < 0.004) e.corrY = 0;
      gx += e.corrX; gy += e.corrY;
    }
    e.x = gx; e.y = gy;
    writePos(e, rect);
  }
  // Round 88A — DRAW phase, second half: paint the canvas mover
  // layer from the positions the evaluation above just settled.
  cvFlush(rawGap, dt);
}
// Position + label sync for every arena-style game (blobs, cannonballs,
// barrels, shells, slimes, stars, crown, paint grid, shared blob, crate,
// boat). tick() runs this every 150ms; render() ALSO runs it once via
// afterRender, because a full re-render rebuilds the field DOM with
// elements at their CSS default (left/top 50%) — without an immediate
// patch they would flash at the arena centre until the next tick.
// Everything here is a pure function of the current view (idempotent),
// and arenaFX keeps its own delta snapshot, so an extra call after a
// render can only fire a pending effect once, never twice.
// DOM write guards: patchPositions runs on every push (and every
// local tick); rewriting identical text/transforms still dirties
// layout on weak GPUs, so each element remembers its last value.
function setT(elm, txt) { if (!elm) return; txt = '' + txt; if (elm._tx !== txt) { elm._tx = txt; elm.textContent = txt; } }
function setTf(elm, tf) { if (!elm) return; if (elm._tf !== tf) { elm._tf = tf; elm.style.transform = tf; } }
function setOp(elm, op) { if (!elm) return; if (elm._op !== op) { elm._op = op; elm.style.opacity = op; } }
function patchScoreboard(v) {
  if (!v || !v.standings || !v.players) return;
  var key = (v.game ? v.game.id : '') + '|' + v.standings.join(',') + '|' + v.standings.map(function (s) { var p = playerOf(v, s); return p ? p.liveScore : 0; }).join(',') + '|' + (v.gap ? v.gap.topSeat + ':' + v.gap.diff : '');
  if (S._sbKey === key) return;
  S._sbKey = key;
  var bars = document.querySelectorAll('.scorebar');
  if (!bars.length) return;
  var tmp = document.createElement('div');
  tmp.innerHTML = scoreStrip(v);
  var newBar = tmp.querySelector('.scorebar');
  var newGap = tmp.querySelector('.gapline');
  if (!newBar) return;
  for (var i = 0; i < bars.length; i++) {
    bars[i].innerHTML = newBar.innerHTML;
    var sib = bars[i].nextElementSibling;
    var liveGap = sib && sib.classList && sib.classList.contains('gapline') ? sib : null;
    if (newGap && liveGap) liveGap.textContent = newGap.textContent;
    else if (newGap && !liveGap) bars[i].insertAdjacentHTML('afterend', newGap.outerHTML);
    else if (!newGap && liveGap) liveGap.remove();
  }
}
function patchPositions(v) {
  patchScoreboard(v);
  if (S.role === 'host') renderMySeat();
  var g = v && v.game;
  if (!g) return;
  var t = serverNow();
  S._anchorT = (v && v.serverNow) || t; // anchors are stamped with the VIEW's server time, not the apply time
  if ((g.id === 'day-ra' || g.id === 'ne-dan') && g.blobs) {
    for (var bSeat in g.blobs) {
      var bb = g.blobs[bSeat];
      var bn = el('ablob-' + bSeat);
      if (bn) {
        moveEl(bn, bb.x, bb.y, 'std', bb.vx, bb.vy);
        setOp(bn, bb.alive ? '1' : '0.25');
        if (bn._air !== !!bb.air) { bn._air = !!bb.air; bn.classList.toggle('air', bn._air); }
        if (bn._out !== !!bb.o) { bn._out = !!bb.o; bn.classList.toggle('out', bn._out); }
      }
      var lv = el('alives-' + bSeat);
      setT(lv, '\u2764'.repeat(bb.lives));
    }
    var ring = el('aring');
    // Ring size rides a transform scale on the fixed full-field basis
    // (.aring.dynring is 100% x 100%): scale = (arenaR * 25/3)% / 100 —
    // the exact diameter the old width/height percentages produced,
    // without repainting the giant bordered circle on every patch.
    if (ring && g.arenaR) { ring.style.transform = 'translate(-50%, -50%) scale(' + (g.arenaR * 25 / 300) + ')'; }
    var ml = el('mylives');
    if (ml && g.blobs[S.seat]) setT(ml, '\u2764'.repeat(g.blobs[S.seat].lives));
  }
  if (g.id === 'ne-dan' && g.lasers) syncLasers(g.lasers);
  if (g.id === 'dua-may-bay' && g.planes) {
    for (var pSeat in g.planes) {
      var pb = g.planes[pSeat];
      var pn = el('aplane-' + pSeat) || el('ablob-' + pSeat);
      if (pn) {
        moveEl(pn, pb.x, pb.y, 'std', pb.vx, pb.vy);
        var ic = el('aplaneIc-' + pSeat);
        if (ic && (pb.vx || pb.vy)) {
          var hd = Math.round((Math.atan2(pb.vy, pb.vx) * 180 / Math.PI + 45) / 15) * 15;
          if (ic._hd !== hd) { ic._hd = hd; ic.style.transform = 'translate(-50%, -50%) rotate(' + hd + 'deg)'; }
        }
        if (pn._stun !== !!pb.stun) { pn._stun = !!pb.stun; pn.style.opacity = pb.stun ? '0.55' : '1'; }
      }
      var bst = el('aboost-' + pSeat);
      if (bst) { var bw = Math.round((pb.boost || 0) / 10) * 10; if (bst._bw !== bw) { bst._bw = bw; bst.style.width = bw + '%'; } }
      setT(el('flygates-' + pSeat), '' + (pb.gates || 0));
    }
    if (g.rings) for (var rgi2 = 0; rgi2 < g.rings.length; rgi2++) { var rn = el('aring-' + rgi2); if (rn) moveEl(rn, g.rings[rgi2].x, g.rings[rgi2].y, 'std'); }
    if (g.gatesMap) {
      var gItems = [];
      for (var gSeat in g.gatesMap) { var gm = g.gatesMap[gSeat]; var gp2 = playerOf(v, +gSeat); gItems.push({ id: gSeat, x: gm.x, y: gm.y, vx: 0, vy: 0, color: gp2 ? gp2.color : 0, n: g.gatesDone ? (g.gatesDone[gSeat] || 0) : 0 }); }
      syncDyn(gItems, 'agate-', 'agate', function (n, it) { n.style.borderColor = (it.n >= 7) ? '#FFD23E' : COLORS[it.color]; n.innerHTML = '<span id="agateN-' + it.id + '" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.6)"></span>'; });
      // Round 88B: the capture zone under each gate, sized exactly
      // FLY_GATE_R — what banks the gate is now what the player sees.
      syncDyn(gItems, 'agatezone-', 'agatezone', function (n, it) { var hx = COLORS[it.color] || '#FFFFFF'; var rr = parseInt(hx.slice(1, 3), 16), gg = parseInt(hx.slice(3, 5), 16), bq = parseInt(hx.slice(5, 7), 16); n.style.background = 'rgba(' + rr + ',' + gg + ',' + bq + ',0.10)'; n.style.borderColor = 'rgba(' + rr + ',' + gg + ',' + bq + ',0.55)'; });
      for (var gSeat2 in g.gatesMap) setT(el('agateN-' + gSeat2), '' + ((g.gatesDone ? (g.gatesDone[gSeat2] || 0) : 0) + 1));
    }
  }
  if ((g.id === 'day-ra' || g.id === 'ne-dan') && g.blobs) arenaFX(v, g);
  if ((g.id === 'xe-tank' || g.id === 'dat-bom' || g.id === 'thu-thanh') && g.blobs) {
    for (var wSeat in g.blobs) {
      var wb = g.blobs[wSeat];
      var wn = el('ablob-' + wSeat);
      if (wn) {
        moveEl(wn, wb.x, wb.y, 'std', wb.vx, wb.vy);
        setOp(wn, wb.alive ? '1' : '0.25');
      }
      var lv2 = el('alives-' + wSeat);
      setT(lv2, '\u2764'.repeat(Math.max(0, wb.lives)));
      var brl = el('barrel-' + wSeat);
      if (brl && g.facing && g.facing[wSeat]) setTf(brl, 'rotate(' + Math.round(Math.atan2(g.facing[wSeat].y, g.facing[wSeat].x) * 180 / Math.PI) + 'deg)');
    }
    var ml2 = el('mylives');
    if (g.blobs[S.seat]) setT(ml2, '\u2764'.repeat(Math.max(0, g.blobs[S.seat].lives)));
    if (g.shells) syncDyn(g.shells, 'shell-', 'ashell', null);
    if (g.id === 'xe-tank' || g.id === 'dat-bom') arenaFX(v, g);
  }
  if (g.id === 'dat-bom') {
    if (g.bombs) { syncDyn(g.bombs, 'abomb-', 'abomb', function (n, it) { n.innerHTML = '<img class="bombimg" alt="" src="' + ART + 'sprite-bomb.webp" onerror="this.remove()"><span class="bsec"></span>'; }); syncBombPvs(g); for (var bI9 = 0; bI9 < g.bombs.length; bI9++) { var bn9 = el('abomb-' + g.bombs[bI9].id); if (bn9) { var bs9 = bn9.querySelector('.bsec'); if (bs9) { var bt9 = String(Math.max(1, Math.ceil((g.bombs[bI9].left || 0) / 1000))); if (bs9.textContent !== bt9) bs9.textContent = bt9; } } } }
    if (g.doom) syncDyn(g.doom, 'bdoom-', 'bdoom', function (n, it) { n.textContent = '✖'; });
    if (g.items) syncDyn(g.items, 'aitem-', 'aitem', function (n, it) { n.textContent = it.kind === 'flame' ? '🔥' : (it.kind === 'bomb' ? '💣' : '👟'); });
    if (g.soft) {
      var softSet = {};
      for (var sfI = 0; sfI < g.soft.length; sfI++) softSet[g.soft[sfI][0] + ',' + g.soft[sfI][1]] = 1;
      var fldS = el('afield');
      var softEls = (fldS && fldS._softEls) || document.querySelectorAll('.bsoft');
      if (fldS && !fldS._softEls) fldS._softEls = softEls;
      for (var sfJ = 0; sfJ < softEls.length; sfJ++) {
        var sfKey = (softEls[sfJ].id || '').slice(6);
        var sfD = softSet[sfKey] ? '' : 'none';
        if (softEls[sfJ]._sd !== sfD) { softEls[sfJ]._sd = sfD; softEls[sfJ].style.display = sfD; }
      }
    }
    if (g.blasts) syncBlasts(g.blasts);
  }
  if (g.id === 'thu-thanh') {
    if (g.slimes) { syncDyn(g.slimes, 'slime-', 'aslime', function (n, it) { n.className = 'aslime' + (it.big ? ' big' : '') + ' t-' + (it.type || 'basic') + (it.type === 'ghost' && !it.vis ? ' ghide' : ''); n.innerHTML = '<i></i><i></i>'; }); syncDynCls(g.slimes, 'slime-', function (it) { return 'aslime' + (it.big ? ' big' : '') + ' t-' + (it.type || 'basic') + (it.type === 'ghost' && !it.vis ? ' ghide' : ''); }); }
    if (g.pads) g.pads.forEach(function (pd, pdi) { var pl = el('apadlv-' + pdi); if (pl) { var pt = pd.level === 0 ? (pd.cost + ' xu') : pd.level === 1 ? ('Lv1 · nâng ' + pd.cost) : 'Lv2 MAX'; if (pl._t !== pt) { pl._t = pt; pl.textContent = pt; } } var pn = el('apad-' + pdi); if (pn) { var pc = 'apad' + (pd.level ? ' built lv' + pd.level : ''); if (pn._c !== pc) { pn._c = pc; pn.className = pc; } } });
    var xn = el('xun'); if (xn) setT(xn, g.xu || 0);
    var wn = el('waven'); if (wn) setT(wn, g.wave || 1);
    var wnm = el('wavename'); if (wnm) setT(wnm, g.waveName || '');
    var ch2 = el('crystalhp'); if (ch2 && g.crystal) setT(ch2, g.crystal.hp);
    var chh = el('crystalhearts'); if (chh && g.crystal) setT(chh, '\u2764'.repeat(Math.max(0, g.crystal.hp)));
    var kn = el('killn'); if (kn) setT(kn, g.kills || 0);
    var chp2 = el('crystalhp2'); if (chp2 && g.crystal) setT(chp2, g.crystal.hp);
    var kn2 = el('killn2'); if (kn2) setT(kn2, g.kills || 0);
  }
  if (g.id === 'nguoi-que' && g.blobs) {
    for (var qSeat in g.blobs) {
      var qb2 = g.blobs[qSeat];
      var qn = el('ablob-' + qSeat);
      if (qn) {
        moveEl(qn, qb2.x, qb2.y, 'std', qb2.vx, qb2.vy);
        setOp(qn, qb2.alive ? (qb2.invuln ? '0.55' : '1') : '0.2');
      }
      var dm = el('dmg-' + qSeat);
      if (dm) { setT(dm, (qb2.dmg || 0) + '%'); var dcq = dmgColor(qb2.dmg || 0); if (dm._dc !== dcq) { dm._dc = dcq; dm.style.color = dcq; } }
      var lvq = el('alives-' + qSeat);
      setT(lvq, '\u2665'.repeat(Math.max(0, qb2.lives)));
      var hd = el('ahand-' + qSeat);
      if (hd) { setT(hd, qb2.wpn === 'sword' ? '\uD83D\uDDE1\uFE0F' : qb2.wpn === 'gun' ? '\uD83D\uDD2B' : qb2.wpn === 'shotgun' ? '\uD83D\uDCA5' : qb2.wpn === 'heavy' ? '\uD83D\uDE80' : qb2.wpn === 'grenade' ? '\uD83C\uDF4D' : ''); var hs = qb2.face < 0 ? 'scaleX(-1)' : ''; if (hd._hs !== hs) { hd._hs = hs; hd.style.transform = hs; } var hop = (qb2.ammo === 0) ? '0.45' : '1'; if (hd._op !== hop) { hd._op = hop; hd.style.opacity = hop; } }
      var fg = el('fig-' + qSeat);
      if (fg) {
        var poseKey = fightPose(qb2) + '|' + (qb2.face || 1);
        if (fg.dataset.pose !== poseKey) {
          fg.dataset.pose = poseKey;
          // Round 105: while the canvas paints this fighter the
          // twin's svg is invisible — regenerating it on every pose
          // change churned the DOM for nothing (and its markup was
          // what fed the old full re-describe in cvFlush). The
          // canvas swaps rasters from dataset.pose alone; the DOM
          // regeneration resumes the moment canvas paint drops.
          var rq = S.raf['ablob-' + qSeat];
          if (!(rq && rq.cv && rq._cvReady && rq.desc && rq.desc.sub === 'stick')) { var plq = playerOf(v, +qSeat); fg.innerHTML = stickSVG(plq ? plq.color : 'blue', fightPose(qb2), qb2.face); }
        }
      }
    }
    if (g.weapons) syncDyn(g.weapons, 'awpn-', 'awpnitem', function (n, it) { n.textContent = it.kind === 'sword' ? '\uD83D\uDDE1\uFE0F' : it.kind === 'gun' ? '\uD83D\uDD2B' : it.kind === 'shotgun' ? '\uD83D\uDCA5' : it.kind === 'heavy' ? '\uD83D\uDE80' : '\uD83C\uDF4D'; });
    if (g.booms) syncDyn(g.booms, 'aboom-', 'aboomfx', function (n, it) { n.textContent = '\uD83D\uDCA5'; });
    if (g.bullets) syncDyn(g.bullets, 'abullet-', 'abullet', null);
    var mlq = el('mylives'); if (mlq && g.blobs[S.seat]) setT(mlq, '\u2665'.repeat(Math.max(0, g.blobs[S.seat].lives)));
    var mdq = el('mydmg'); setT(mdq, (g.myDmg || 0) + '%');
    arenaFX(v, g);
  }
  if (g.id === 'den-lua-nuoc' && g.chars) {
    for (var cSeat in g.chars) {
      var cc2 = g.chars[cSeat];
      var cn = el('achar-' + cSeat);
      if (cn) {
        moveEl(cn, cc2.x, cc2.y, 'std', cc2.vx, cc2.vy);
        var clc = 'achar' + (cc2.home ? ' home' : '');
        if (cn._cl !== clc) { cn._cl = clc; cn.className = clc; }
      }
    }
    var ctN = el('acrateT'); if (ctN && g.crateT) moveEl(ctN, g.crateT.x, g.crateT.y, 'std');
    if (g.gems) { syncDyn(g.gems, 'tgem-', 'tgem', function (n, it) { n.className = 'tgem ' + it.el + (it.taken ? ' taken' : ''); if (!n.firstChild) n.innerHTML = '<i></i>'; }); syncDynCls(g.gems, 'tgem-', function (it) { return 'tgem ' + it.el + (it.taken ? ' taken' : ''); }); }
    (g.gates || []).forEach(function (gt2, gi2) { var gn = el('gate-' + gi2); if (gn) gn.className = 'tgate' + (g.gateOpen ? ' open' : ''); });
    var gl2 = el('gemlua'); if (gl2 && g.gemCount) setT(gl2, g.gemCount.lua);
    var gw2 = el('gemnuoc'); if (gw2 && g.gemCount) setT(gw2, g.gemCount.nuoc);
    var th2 = el('temphearts'); setT(th2, '\u2764'.repeat(Math.max(0, g.hearts || 0)));
    var glp = el('gemluap'); if (glp && g.gemCount) setT(glp, g.gemCount.lua);
    var gwp = el('gemnuocp'); if (gwp && g.gemCount) setT(gwp, g.gemCount.nuoc);
    var thp = el('tempheartsp'); setT(thp, '\u2764'.repeat(Math.max(0, g.hearts || 0)));
    arenaFX(v, g);
  }
  if (g.id === 'da-bong') {
    if (g.blobs) {
      for (var sSeat in g.blobs) {
        var sbb = g.blobs[sSeat];
        var snn = el('ablob-' + sSeat);
        if (snn) moveEl(snn, sbb.x, sbb.y, 'soc', sbb.vx, sbb.vy);
      }
    }
    var sbl = el('sball');
    if (sbl && g.ball) moveEl(sbl, g.ball.x, g.ball.y, 'soc', g.ball.vx, g.ball.vy);
    var sd9 = el('scoredo'); if (sd9 && g.scoreboard) setT(sd9, g.scoreboard.do);
    var sx9 = el('scorexanh'); if (sx9 && g.scoreboard) setT(sx9, g.scoreboard.xanh);
    var gch = el('goldenChip'); if (gch) { var gw = !!g.goldenGoal; if (gch._w !== gw) { gch._w = gw; gch.style.display = gw ? '' : 'none'; } }
    var dch = el('doubleChip'); if (dch) { var dw = !!g.doubleTime; if (dch._w !== dw) { dch._w = dw; dch.style.display = dw ? '' : 'none'; } }
    arenaFX(v, g);
  }
  if (g.id === 'ech-op') {
    if (g.frogs) {
      for (var fSeat in g.frogs) {
        var fb9 = g.frogs[fSeat];
        var fn9 = el('afrog-' + fSeat);
        if (!fn9) continue;
        if (fb9.state === 'in') { if (fn9._sd !== 'none') { fn9._sd = 'none'; fn9.style.display = 'none'; } continue; }
        if (fn9._sd !== '') { fn9._sd = ''; fn9.style.display = ''; }
        moveEl(fn9, fb9.x, fb9.y, 'std', fb9.vx, fb9.vy);
        var stKey = fb9.state + ':' + (fb9.bellySeat || '');
        if (fn9.dataset.st !== stKey) {
          fn9.dataset.st = stKey;
          fn9.className = 'afrog' + (fb9.state === 'carry' ? ' carry' : '');
          var bp9 = fb9.bellySeat ? playerOf(v, fb9.bellySeat) : null;
          var me9 = playerOf(v, +fSeat);
          fn9.innerHTML = frogSVG(me9 ? me9.color : 'green', bp9 ? bp9.color : null) + '<div class="aname">' + esc(me9 ? me9.name : '') + '</div>';
        }
      }
    }
    if (g.crates) syncDyn(g.crates, 'fcrate-', 'fcrate', null);
    if (g.flies) {
      syncDyn(g.flies, 'ffly-', 'ffly', null);
      for (var flI = 0; flI < g.flies.length; flI++) {
        var flN = el('ffly-' + g.flies[flI].id);
        // Round 106: was an unguarded wholesale rewrite on every
        // apply (~57 class mutations/s — the game's style sink);
        // the class only changes on taken/gold flips.
        if (flN) { var fc106 = 'ffly' + (g.flies[flI].taken ? ' taken' : '') + (g.flies[flI].gold ? ' gold' : ''); if (flN._fc !== fc106) { flN._fc = fc106; flN.className = fc106 + (flN.classList && flN.classList.contains('cvhide') ? ' cvhide' : ''); } }
      }
    }
    setT(el('froghearts'), '\u2764'.repeat(Math.max(0, g.hearts || 0))); // Round 106: setT guards — these five raw writes churned ~112 text nodes/s
    setT(el('frogflies'), g.fliesEaten || 0);
    setT(el('frogcham'), g.chamber || 1);
    setT(el('frogheartsp'), '\u2764'.repeat(Math.max(0, g.hearts || 0)));
    setT(el('frogfliesp'), g.fliesEaten || 0);
    arenaFX(v, g);
  }
  if (g.id === 'can-goc') {
    var shp = el('shellpt');
    if (shp && g.shell) moveEl(shp, g.shell.x, g.shell.y, 'std', g.shell.vx, g.shell.vy);
    var aa9 = el('aimangle'); if (aa9 && g.myCannon) aa9.textContent = g.myCannon.angle;
    var ap9 = el('aimpower'); if (ap9 && g.myCannon) ap9.textContent = g.myCannon.power;
    // Aim visuals patch in place (see the signature note): the
    // angle/power chip and every cannon's barrel follow the live
    // values without a stage rebuild.
    var ai9 = el('aiminfo');
    if (ai9 && g.cannons && g.turn && g.cannons[g.turn]) { var ait = 'Góc ' + g.cannons[g.turn].angle + '° · Lực ' + g.cannons[g.turn].power; if (ai9._t !== ait) { ai9._t = ait; ai9.textContent = ait; } }
    if (g.cannons) for (var cs2 in g.cannons) {
      var cn9 = g.cannons[cs2]; if (!cn9 || !cn9.alive) continue;
      var bl9 = el('barrel-' + cs2); if (!bl9) continue;
      var rd9 = cn9.angle * Math.PI / 180;
      var cx9b = Math.round((cn9.x + 16) * 10), pv9b = Math.round((cn9.y + 9) * 10) - 6;
      var bx9b = Math.round(cx9b + cn9.face * Math.cos(rd9) * 15);
      var by9b = Math.round(pv9b - Math.sin(rd9) * 15);
      if (bl9._bx !== bx9b || bl9._by !== by9b) {
        bl9._bx = bx9b; bl9._by = by9b; bl9.setAttribute('x2', bx9b); bl9.setAttribute('y2', by9b);
        var mz9 = el('muzzle-' + cs2); if (mz9) { mz9.setAttribute('cx', bx9b); mz9.setAttribute('cy', by9b); }
        var ad9 = el('aimdot-' + cs2);
        if (ad9) { ad9.setAttribute('cx', Math.round(cx9b + cn9.face * Math.cos(rd9) * 17)); ad9.setAttribute('cy', Math.round(pv9b - Math.sin(rd9) * 17)); }
      }
    }
    var adp = el('aimdots');
    if (adp) {
      var dpts = '';
      if (g.aimDots && g.aimDots.length > 1) for (var dI2 = 0; dI2 < g.aimDots.length; dI2++) dpts += Math.round((g.aimDots[dI2].x + 16) * 10) + ',' + Math.round((g.aimDots[dI2].y + 9) * 10) + ' ';
      if (adp._p !== dpts) { adp._p = dpts; adp.setAttribute('points', dpts); }
    }
    arenaFX(v, g);
  }
  if ((g.id === 'cuop-sao' || g.id === 'giu-vuong-mien') && g.blobs) {
    for (var nSeat in g.blobs) {
      var nb2 = g.blobs[nSeat];
      var nn = el('ablob-' + nSeat);
      if (nn) {
        moveEl(nn, nb2.x, nb2.y, 'std', nb2.vx, nb2.vy);
        // Round 106: this wholesale className rewrite ran on EVERY
        // apply for EVERY blob — it wiped cvhide + pose classes,
        // cvRefreshReady re-added cvhide, and the pair churned
        // ~182 class mutations/s (the game's proven style sink).
        // The holder flag flips rarely: write only on the flip,
        // keeping the twin's other tokens (the R105 repair checks
        // in poseTick/cvRefreshReady cover the flip frame itself).
        if (g.id === 'giu-vuong-mien') { var isH106 = !!(g.crown && g.crown.holder === +nSeat); if (nn._hld !== isH106) { nn._hld = isH106; nn.className = 'ablob' + (isH106 ? ' holder' : '') + (nn.classList && nn.classList.contains('cvhide') ? ' cvhide' : ''); } }
      }
    }
    if (g.id === 'cuop-sao') {
      setT(el('mybank'), g.mine || 0); // Round 106: setT guards — the raw textContent writes churned a text node per seat per apply (~182 child mutations/s in cuop-sao)
      if (g.banked) for (var bkSeat in g.banked) setT(el('bankn-' + bkSeat), g.banked[bkSeat]);
      if (g.stars) syncDyn(g.stars, 'astar-', 'astar', function (n, it) { n.className = 'astar' + (it.gold ? ' gold' : ''); if (it.gold) { if (!n.querySelector('img')) n.innerHTML = '<img class="starimg" alt="" src="' + ART + 'sprite-star.webp" onerror="this.remove()">'; } else n.textContent = '\u2605'; });
    }
    if (g.id === 'giu-vuong-mien') {
      var cr2 = el('acrown');
      if (cr2 && g.crown) {
        var cx2 = g.crown.x, cy2 = g.crown.y;
        var cvx = g.crown.vx || 0, cvy = g.crown.vy || 0;
        if (g.crown.holder && g.blobs[g.crown.holder]) { cx2 = g.blobs[g.crown.holder].x; cy2 = g.blobs[g.crown.holder].y; cvx = g.blobs[g.crown.holder].vx || 0; cvy = g.blobs[g.crown.holder].vy || 0; }
        moveEl(cr2, cx2, cy2, 'std', cvx, cvy);
      }
      for (var hSeat in g.hold || {}) setT(el('holdn-' + hSeat), g.hold[hSeat]); // Round 106: setT guards (see cuop-sao note)
      setT(el('myhold'), g.mine || 0);
    }
    arenaFX(v, g);
  }
  if (g.id === 'chung-mot-than' && g.shared) {
    var sb = el('sharedblob');
    if (sb) moveEl(sb, g.shared.x, g.shared.y, 'std', g.shared.vx, g.shared.vy);
    var cs = el('cstar');
    if (cs && g.star) moveEl(cs, g.star.x, g.star.y, 'std', 0, 0);
    if (g.balls) syncDynIdx(g.balls, 'nball-', 'aball');
    setT(el('checkn'), g.checks || 0); // Round 106: setT guard
    var swC = el('swapChip'); if (swC) { var swD = g.swapFlash ? '' : 'none'; if (swC._d !== swD) { swC._d = swD; swC.style.display = swD; } }
    var crC = el('crashChip');
    if (crC) {
      var crKey = g.crashSeats ? g.crashSeats.join(',') : '';
      if (crC._k !== crKey) {
        crC._k = crKey;
        if (crKey) {
          var names = g.crashSeats.map(function (s) { var pp = playerOf(v, s); return pp ? pp.name : ''; }).join(' + ');
          crC.textContent = '\uD83D\uDCA5 ' + names + ' \u0111\u00E2m r\u00E0o \u2014 r\u01A1i 1 sao!';
          crC.style.display = '';
        } else crC.style.display = 'none';
      }
    }
    setT(el('teamhearts'), '\u2764'.repeat(Math.max(0, g.hearts || 0))); // Round 106: setT guards
    setT(el('teamheartsp'), '\u2764'.repeat(Math.max(0, g.hearts || 0)));
    setT(el('checknp'), g.checks || 0);
  }
  if (g.id === 'day-hop' && g.blobs) {
    for (var xSeat in g.blobs) {
      var xb = g.blobs[xSeat];
      var xn = el('ablob-' + xSeat);
      if (xn) moveEl(xn, xb.x, xb.y, 'std', xb.vx, xb.vy);
    }
    var crt = el('acrate');
    if (crt && g.crate) { moveEl(crt, g.crate.x, g.crate.y, 'std', g.crate.vx, g.crate.vy); var stk = !!g.crateStuck; if (crt._stk !== stk) { crt._stk = stk; crt.classList.toggle('stuck', stk); } }
    var stc = el('stuckChip'); if (stc) { var ssv = g.crateStuck ? '' : 'none'; if (stc._sv !== ssv) { stc._sv = ssv; stc.style.display = ssv; } }
    var pch = el('parChip'); if (pch) { var psv = g.parFlash ? '' : 'none'; if (pch._sv !== psv) { pch._sv = psv; pch.style.display = psv; } }
    var rch = el('resetChip'); if (rch) { var rsv = g.resetFlash ? '' : 'none'; if (rch._sv !== rsv) { rch._sv = rsv; rch.style.display = rsv; } }
    setT(el('delivn'), g.deliveries || 0); // Round 106: setT guards
    setT(el('delivp'), g.deliveries || 0);
  }
  if (g.id === 'cheo-thuyen' && g.phase === 'row') {
    var pctR = Math.max(0, Math.min(100, (g.distance || 0) / (g.course || 400) * 100));
    // Every write below is value-guarded: this block runs on every
    // patch (30x/s locally), and unguarded style.left/width writes
    // force a layout pass each time — on software rendering that
    // alone capped this game near 30 fps (weak-profile sweep).
    var rp4 = el('rowprog'); if (rp4 && rp4._w !== pctR) { rp4._w = pctR; rp4.style.width = pctR + '%'; }
    var rd = el('rowdist'); var rdt = Math.round(g.distance || 0); if (rd && rd._t !== rdt) { rd._t = rdt; rd.textContent = rdt; }
    var bt = el('aboat'); if (bt) moveEl(bt, 4 + pctR * 0.9, 0, 'pct'); // Round 102: the boat rides the same anchor/interpolation machinery as every other mover (per-frame positions from state); the old direct style.left write sat under a .4s CSS ease and trailed the truth
    var rb2 = el('rowbeat'); var rbt = g.beat || 1; if (rb2 && rb2._t !== rbt) { rb2._t = rbt; rb2.textContent = rbt; }
    var syc = el('syncChip'); if (syc) { var syv = g.syncFlash ? '' : 'none'; if (syc._sv !== syv) { syc._sv = syv; syc.style.display = syv; } }
    var spc = el('sprintChip'); if (spc) { var spv = g.sprint ? '' : 'none'; if (spc._sv !== spv) { spc._sv = spv; spc.style.display = spv; } }
    for (var rhSeat in g.hits || {}) { var rh = el('rowhit-' + rhSeat); if (rh && rh._t !== g.hits[rhSeat]) { rh._t = g.hits[rhSeat]; rh.textContent = g.hits[rhSeat]; } }
    var ring2 = el('beating');
    if (ring2 && g.nextBeatAt) {
      var toBeat = g.nextBeatAt - t;
      var pr = Math.max(0, Math.min(1, 1 - toBeat / 1000));
      var prB = Math.round(pr * 20) / 20;
      if (ring2._p !== prB) {
        ring2._p = prB;
        ring2.style.opacity = (0.2 + 0.8 * prB).toFixed(2);
        ring2.style.transform = 'scale(' + (0.65 + 0.45 * prB).toFixed(2) + ')';
      }
    }
    var rbtn = el('rowbtn');
    if (rbtn && g.nextBeatAt && g.rowStart != null) {
      var inWin = (g.nextBeatAt - t >= 0 && g.nextBeatAt - t <= 260) || (t - (g.nextBeatAt - 1000) <= 260 && g.nextBeatAt - 1000 >= g.rowStart);
      if (inWin) rbtn.classList.add('now'); else rbtn.classList.remove('now');
    }
    var rhm = el('rowhits'); if (rhm) rhm.textContent = g.mine || 0;
    var rsm = el('rowsplash'); if (rsm) rsm.textContent = g.mySplash || 0;
    var rbm = el('rowbeatm'); if (rbm) rbm.textContent = g.beat || 1;
    var rdm = el('rowdistm'); if (rdm) rdm.textContent = Math.round(g.distance || 0);
    var rpm = el('rowprogm'); if (rpm) rpm.style.width = pctR + '%';
  }
}

function tick() {
  perfTick(); // Round 107 beacon segment lifecycle on this existing 150 ms timer
  paintQr();
  // Round 22: while a local game runs, the server-side machinery below
  // is dead weight — watchdog/wsWatchdog/engLoad/versionCheck and the
  // stall-rescue 'tick' all assume the server drives the game. The
  // local engine stamps S.lastOkAt itself every frame (see localTick),
  // so the watchdog stays quiet without any server contact. The meter,
  // countdown and timer bars further down KEEP running: they are local
  // UI and the user reads them during local play.
  if (!S.localActive) {
    watchdog();
    wsWatchdog();
    if (S.role === 'host' && S.code) engLoad();
    vchkN = (vchkN + 1) % 200; if (vchkN === 0) versionCheck();
  }
  var v = S.view;
  if (!v || !S.role) return;
  var t = serverNow();
  var g = v.game;
  // Stall rescue: during play the server pushes state ~16x/s over
  // this socket. If pushes have been silent for >250 ms the alarm
  // driving the loop has stalled at the platform level — drive the
  // loop from here instead: a 'tick' message makes the server
  // advance and broadcast inside its message handler, which has
  // never shown the alarm path's multi-second stalls. Costs nothing
  // while pushes are healthy (the branch simply never fires).
  if (g && v.phase === 'playing' && !S.localActive && S.lastStateAt && Date.now() - S.lastStateAt > 130 && wsOpen() && !wsStale()) {
    try { wsConn.send(JSON.stringify({ action: 'tick' })); } catch (e) {}
  }
  // On-screen meter while playing: real numbers from THIS device —
  // frame rate, socket round trip, push cadence — so a lag report
  // carries data instead of impressions. Click to hide.
  // Round 79: the liveness ping runs while playing even if the
  // meter is hidden — it is what keeps a quiet turn-based game's
  // socket provably alive (see wsStale).
  if (v.phase === 'playing' && (!S._pingAt || Date.now() - S._pingAt > 1000)) {
    S._pingAt = Date.now();
    teleTick(); // Round 93: assemble the ~5 s latency sample (a no-op unless this page is a remote player)
    if (!S.localActive && wsOpen()) {
      var pingMsg = { action: 'ping', t: Date.now() };
      if (telePend) { pingMsg.tele = telePend; telePend = null; }
      try { wsConn.send(JSON.stringify(pingMsg)); } catch (e) {}
    }
  }
  var nmEl = el('netmeter');
  if (v.phase === 'playing' && !S.meterOff) {
    if (!nmEl) {
      nmEl = document.createElement('div'); nmEl.id = 'netmeter'; nmEl.title = 'Số đo trên máy này — bấm để ẩn';
      nmEl.addEventListener('click', function () { S.meterOff = true; nmEl.style.display = 'none'; });
      document.body.appendChild(nmEl);
    }
    if (!S._nmAt || Date.now() - S._nmAt > 500) {
      S._nmAt = Date.now();
      var medM = function (a) { if (!a || !a.length) return null; var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.floor(b.length / 2)]; };
      var fpsM = S._fpsAvg ? Math.round(1000 / S._fpsAvg) : null;
      var gapHistM = freshGaps((S._gapWs && S._gapWs.length >= 6) ? S._gapWs : S._gapH, (S._gapWs && S._gapWs.length >= 6) ? S._gapWsT : S._gapHT);
      var rttM = medM(S._rttH), gapM = pctOf(gapHistM, 0.9) || medM(gapHistM);
      // Round 93 (Kahoot pattern): one plain-language quality word
      // next to the numbers, at stated thresholds — under 150 ms is
      // good, up to Kahoot's published 500 ms slow-connection line
      // is "hơi chậm", beyond it is "chậm". The gauge is this page's
      // own ping when it has one, else the push cadence.
      var lagM = rttM != null ? rttM : gapM;
      var labM = lagM == null ? '' : (lagM < 150 ? ' · mạng tốt' : (lagM <= 500 ? ' · mạng hơi chậm' : ' · mạng chậm'));
      var hN = 0, hW = 0;
      if (S._hitch) { var cutH = Date.now() - 10000; S._hitch = S._hitch.filter(function (h) { return h.t > cutH; }); hN = S._hitch.length; for (var hi = 0; hi < hN; hi++) if (S._hitch[hi].d > hW) hW = S._hitch[hi].d; }
      if (S.localActive) nmEl.textContent = '⚡ ' + (fpsM ? fpsM + ' fps' : '— fps') + (S.hostRun ? ' · VÁN CHẠY TRÊN MÁY NÀY — bạn bè nối qua mạng' + rtcTeleText() : ' · TẠI CHỖ — không qua mạng') + perfMeterText() + (hN ? ' · khựng ' + hN + ' (nặng nhất ' + hW + 'ms)' : '');
      else nmEl.textContent = '⚡ ' + (fpsM ? fpsM + ' fps' : '— fps') + ' · ping ' + (rttM != null ? rttM + 'ms' : '—') + ' · nhịp ' + (gapM != null ? gapM + 'ms' : '—') + (S._lastSrc ? ' · ' + S._lastSrc : '') + labM + perfMeterText() + (hN ? ' · khựng ' + hN + ' (nặng nhất ' + hW + 'ms)' : '');
      nmEl.style.display = '';
    }
  } else if (nmEl) nmEl.style.display = 'none';
  var cd = el('cdnum');
  if (g && g.phase === 'countdown' && cd) {
    var sec = Math.max(1, Math.ceil((g.endsAt - t) / 1000));
    if (String(sec) !== cd.textContent) {
      cd.textContent = sec;
      cd.classList.remove('punch'); void cd.offsetWidth; cd.classList.add('punch');
    }
    if (sec !== S.lastCd) { S.lastCd = sec; sfxCount(sec === 1); }
  } else S.lastCd = -1;
  var bars = document.querySelectorAll('.tbar i');
  for (var i = 0; i < bars.length; i++) {
    var start = +bars[i].getAttribute('data-start'); var end = +bars[i].getAttribute('data-end');
    var pct = Math.max(0, Math.min(100, (end - t) / (end - start) * 100));
    bars[i].style.width = pct + '%';
  }
  var afEl = document.getElementById('afield');
  if (afEl && afEl.parentElement && g) {
    var bnEl = afEl.parentElement.querySelector('.baloo');
    if (bnEl) {
      var banKey = g.id + '|' + g.phase + '|' + (g.round || 1) + '|' + (g.endsAt || 0);
      if (S._banKey !== banKey) { S._banKey = banKey; S._banAt = Date.now(); S._banDone = false; }
      if (!S._banDone && Date.now() - S._banAt > 8000) { S._banDone = true; bnEl.style.transition = 'opacity .8s'; bnEl.style.opacity = '0'; }
      else if (S._banDone && bnEl.style.opacity !== '0') bnEl.style.opacity = '0';
    }
  } else if (S._banKey) { S._banKey = null; S._banDone = false; }
  if (g && g.id === 'giu-vuong-mien' && g.crown) {
    var isRush = !!g.crown.rush;
    if (S._crownRush !== isRush) {
      S._crownRush = isRush;
      var stgC = document.querySelector('.stage.g-giu-vuong-mien');
      if (stgC) stgC.classList.toggle('rush', isRush);
      var rcC = document.getElementById('rushChip');
      if (rcC) rcC.style.display = isRush ? '' : 'none';
    }
  }
  if (g && g.id === 'cuop-sao') {
    var isStarStorm = !!g.starStorm;
    if (S._stealStorm !== isStarStorm) {
      S._stealStorm = isStarStorm;
      var ssC = document.getElementById('stealStormChip');
      if (ssC) ssC.style.display = isStarStorm ? '' : 'none';
    }
  }
  if (g && g.id === 'ne-dan') {
    var isStorm = !!g.storm;
    if (S._dodgeStorm !== isStorm) {
      S._dodgeStorm = isStorm;
      var stgD = document.querySelector('.stage.g-ne-dan');
      if (stgD) stgD.classList.toggle('storm', isStorm);
      var scD = document.getElementById('stormChip');
      if (scD) scD.style.display = isStorm ? '' : 'none';
    }
    var starEl = document.getElementById('adodgestar');
    if (starEl) {
      if (g.star) { starEl.style.display = ''; moveEl(starEl, g.star.x, g.star.y, 'std'); }
      else if (starEl.style.display !== 'none') starEl.style.display = 'none';
    }
  }
  if (g && g.id === 'do-vui' && g.phase === 'question') {
    var rem = g.endsAt - t;
    if (rem <= 3000 && rem > 0) { var s2 = Math.ceil(rem / 1000); if (s2 !== S.lastTickSec) { S.lastTickSec = s2; beep(1150, 0.045, 'square', 0.09); } }
    else if (rem > 3000) S.lastTickSec = -1;
  }
  // Round 97: in host-page modes localApply() already patches the
  // newest view on every tick (and on every pad, see sendLocalPad);
  // this 150 ms timer's patch re-ran the whole per-game sync
  // (syncDyn registry scans, laser/bomb sync, dozens of getElementById
  // lookups) against the SAME view — measured at ~30% of all
  // patchPositions calls in local play (293 calls in 13 s vs 207
  // applies) for zero new information. Server-run pages keep it:
  // their views also land here between pushes.
  if (!S.localActive) patchPositions(v);
  var rows = document.querySelectorAll('.rev');
  for (var ri = 0; ri < rows.length; ri++) {
    if (!rows[ri].classList.contains('shown') && t >= +rows[ri].getAttribute('data-reveal')) {
      rows[ri].classList.add('shown');
      beep(500 + ri * 110, 0.08, 'triangle', 0.11);
      countUp(rows[ri]);
    }
  }
}

function homeHTML() {
  var h = '<div class="lobbybanner" style="background-image:url(' + ART + 'lobby-bg.webp)"></div>';
  // Round 92: the resume offer — the init probe found this device's
  // saved seat still alive in its room. One tap takes it back
  // (and takes it OVER, if another tab still holds it).
  if (S.resumeOffer) {
    var ro2 = S.resumeOffer;
    h += '<div class="card center" style="margin-top:14px;border:3px solid #58C472;background:rgba(88,196,114,.10)"><div class="baloo" style="font-size:21px">🎟️ Phòng ' + esc(ro2.code) + ' đang chờ bạn</div>'
      + '<p style="margin:6px 0">' + (ro2.role === 'host' ? 'Màn hình lớn của phòng này vẫn đang chờ — quay lại điều khiển phòng ngay.' : (ro2.role === 'spectator' ? 'Bạn đang xem dở một ván ở phòng này — quay lại xem tiếp nhé.' : 'Ghế của ' + esc(ro2.name || 'bạn') + ' vẫn còn nguyên' + (ro2.score != null ? ' · đang có ' + fmt(ro2.score) + ' điểm' : '') + '.')) + '</p>'
      + '<p style="margin:0"><button class="btn green" data-cmd="resumeSeat" style="font-size:20px">Vào lại ghế của bạn ở phòng ' + esc(ro2.code) + '</button> <button class="btn ghost" data-cmd="resumeDrop">Bỏ qua</button></p></div>';
  }
  h += '<div class="card center" style="margin-top:14px">';
  h += '<img class="mascot" alt="" src="' + ART + 'mascot-nay-party.webp" onerror="this.remove()">';
  h += '<div class="logo"><span class="word">nảy</span>' + blobSVG('blue', 'reo', 60) + blobSVG('pink', 'cuoi', 60) + '<span class="party"><span style="background:#4FA8E8">P</span><span style="background:#F77FB0">A</span><span style="background:#FFB35C">R</span><span style="background:#58C472">T</span><span style="background:#A78BFA">Y</span></span></div>';
  h += '<p class="tagline">Tạo phòng mới — chạm vào 1 trong 5 cách chơi:</p>';
  h += '<div class="modegrid">';
  h += '<button class="modetile mt-tv" data-cmd="create"><span class="mt-ic">📺</span><span class="mt-t">Màn hình chung</span><span class="mt-d">Máy này làm sân chơi, điện thoại của mỗi người làm tay cầm</span></button>';
  if (!('ontouchstart' in window) || (window.matchMedia && matchMedia('(pointer:fine)').matches)) {
    h += '<button class="modetile mt-kb" data-cmd="createKb"><span class="mt-ic">⌨️</span><span class="mt-t">Chung một máy</span><span class="mt-d">Tất cả quanh máy này, mỗi người một bộ phím (tối đa 4)</span></button>';
  }
  h += '<button class="modetile mt-on" data-cmd="createPhone"><span class="mt-ic">🌐</span><span class="mt-t">Mỗi người một máy tính</span><span class="mt-d">Gửi link — bạn bè chơi ngay trên máy tính của họ</span></button>';
  h += '<button class="modetile mt-ph" data-cmd="createPhone"><span class="mt-ic">📱</span><span class="mt-t">Mỗi người một điện thoại</span><span class="mt-d">Không cần màn hình chung — ai cũng chơi trên điện thoại của mình</span></button>';
  h += '<button class="modetile wide mt-mx" data-cmd="createMix"><span class="mt-ic">🔀</span><span class="mt-t">Giao thoa</span><span class="mt-d">Trộn mọi cách ở trên — ai vào phòng cũng tự chọn cách của mình</span></button>';
  h += '</div>';
  h += '<p style="margin:12px 0 0"><span class="small muted">Tên của bạn (khi tạo phòng online):</span> <input type="text" id="pmName" maxlength="14" placeholder="Tên của bạn" style="text-align:center;width:min(300px,80%)"></p>';
  h += '</div>';
  var rec = npRecents();
  if (rec.length) {
    h += '<div class="card center" style="margin-top:16px"><h3 style="margin:0 0 8px">Phòng gần đây của máy này</h3><p style="margin:0">';
    for (var ri = 0; ri < rec.length; ri++) h += '<button class="chip cool recentchip" data-cmd="recent" data-i="' + ri + '">Vào lại phòng ' + esc(rec[ri].code) + (rec[ri].name ? ' · ' + esc(rec[ri].name) : '') + '</button> ';
    h += '</p></div>';
  }
  h += '<div class="card center" id="joinCard" style="margin-top:16px"><h2 style="margin:0 0 8px">🚪 Vào phòng có sẵn</h2>';
  h += '<p class="muted" style="margin:4px 0">Nhập mã 6 số của phòng:</p>';
  h += '<div class="digits">';
  for (var i = 0; i < 6; i++) h += '<input class="digit" id="d' + i + '" type="tel" maxlength="1" inputmode="numeric">';
  h += '</div>';
  h += '<p><input type="text" id="joinName" maxlength="14" placeholder="Tên của bạn" style="text-align:center"></p>';
  h += '<p id="idNote" class="small" style="display:none;margin:2px 0 0"></p>';
  h += '<p><button class="btn pink" data-cmd="joinOwn" style="font-size:22px">🖥️ Vào và chơi ngay trên máy này</button></p>';
  h += '<p style="margin-top:0"><button class="btn ghost" data-cmd="join" style="font-size:19px">🎮 Vào làm tay cầm — xem màn hình chung</button></p></div>';
  h += '<p class="center muted small" style="margin-top:14px">25 game — 19 đấu · 6 hợp tác · phòng tới 12 người</p>';
  return h;
}
// Round 92 — the spectator screen: the host's public stage (the
// view is the public projection, built server-side) under a plain
// banner, with NO controls of any kind — no pad, no buttons into
// the game, only the way out. When the match ends the page upgrades
// itself to a player (see specUpgrade), so the results branches
// below are just a one-frame fallback.
function specHTML(v) {
  var h = topbarHTML(v, false);
  h += '<div class="card center" style="border:3px solid #38C6D9;background:rgba(56,198,217,.10)"><div class="baloo" style="font-size:20px">👀 Đang xem — bạn sẽ vào chơi từ ván sau</div><p class="muted" style="margin:4px 0 0">Phòng đang giữa ván nên bạn xem trước nhé. Ván này kết thúc là bạn có ghế chơi ngay, không cần vào lại phòng.</p><p style="margin:8px 0 0"><button class="btn ghost" data-cmd="specLeave">Rời phòng</button></p></div>';
  if (v.phase === 'playing' && v.game) {
    h += scoreStrip(v);
    h += '<div class="stage g-' + v.game.id + (isActionGame(v.game.id) ? ' neon-stage' : '') + '">' + hostStage(v) + '</div>';
    return h;
  }
  if (v.phase === 'results') return h + resultsHTML(v, false);
  if (v.phase === 'podium') return h + podiumHTML(v, false);
  if (v.phase === 'final') return h + finalHTML(v, false);
  return h + '<div class="card center"><h2>Đang tải…</h2></div>';
}
function playerHTML(v) {
  var h = topbarHTML(v, false);
  var me = playerOf(v, S.seat);
  if ((v.phase === 'lobby' || v.phase === 'choosing') && v.guide) return h + guideHTML(v, false);
  if (v.phase === 'lobby' || v.phase === 'choosing') {
    h += '<div class="card center"><span class="blobbob">' + blobSVG(me ? me.color : 'blue', 'reo', 120) + '</span>';
    h += '<h2 style="margin:6px 0">' + esc(me ? me.name : '') + ' đã vào phòng!</h2>';
    h += '<p class="muted">' + (noTV(v) ? 'Đợi chủ phòng chọn game…' : 'Đợi màn hình lớn chọn game…') + ' Trong phòng đang có:</p><p>';
    for (var i = 0; i < v.players.length; i++) { var p = v.players[i]; h += '<span class="chip' + (p.type === 'bot' ? ' hot' : ' cool') + '">' + esc(p.name) + (p.type === 'bot' ? ' (Máy)' : '') + '</span>'; }
    if (v.spectators) for (var svi = 0; svi < v.spectators.length; svi++) h += '<span class="chip cool">👀 ' + esc(v.spectators[svi].name) + ' đang xem</span>';
    h += '</p>';
    // Round 70: in a shared-screen or hybrid room the player
    // chooses where their game shows — switchable right here.
    if (v.mode !== 'online') {
      h += '<p style="margin:10px 0 2px">Cách chơi của bạn:</p><p style="margin:0">'
        + '<button class="btn ' + (v.as === 'own' ? 'green' : 'ghost') + '" data-cmd="setPref" data-pref="own">🖥️ Hiện sân trên máy này</button> '
        + '<button class="btn ' + (v.as === 'own' ? 'ghost' : 'green') + '" data-cmd="setPref" data-pref="ctrl">🎮 Chỉ tay cầm — xem màn hình chung</button></p>';
    }
    h += '</div>';
    return h;
  }
  if (v.phase === 'playing' && v.game) return h + playerGame(v);
  if (v.phase === 'results') return h + resultsHTML(v, false);
  if (v.phase === 'podium') return h + podiumHTML(v, false);
  if (v.phase === 'final') return h + finalHTML(v, false);
  return h + '<div class="card center"><h2>Đang tải…</h2></div>';
}
// Mini live field for the phone player page (see the .pfield CSS
// note): the same static mover elements the host stage builds, so
// the shared patchPositions + rafLoop machinery animates them from
// the player's own view — including prediction of the player's own
// blob. Scenery that patchPositions only touches through guarded
// lookups is omitted; gameplay statics (ring, paint grid, crown,
// shared blob, crate + maze, soccer ball) are mirrored.
var PFIELD_PHASES = { 'day-ra': 'arena', 'ne-dan': 'dodge', 'cuop-sao': 'steal', 'giu-vuong-mien': 'crown', 'xe-tank': 'tank', 'dat-bom': 'bomber', 'thu-thanh': 'defend', 'chung-mot-than': 'shared', 'day-hop': 'box', 'nguoi-que': 'fight', 'den-lua-nuoc': 'temple', 'ech-op': 'frog', 'da-bong': 'soccer', 'can-goc': 'shell', 'dua-may-bay': 'fly' };
function pfieldHTML(v, g) {
  if (!g || PFIELD_PHASES[g.id] !== g.phase && !(g.id === 'da-bong' && g.phase === 'goal') && !(g.id === 'ech-op' && g.phase === 'frogClear') && !(g.id === 'can-goc' && g.phase === 'boom')) return '';
  var h = '<div class="afield pfield onstage' + (g.id === 'da-bong' ? ' wide' : '') + '" id="afield">';
  if (g.id === 'day-ra' || g.id === 'ne-dan') h += '<div class="aring dynring" id="aring" style="transform:translate(-50%,-50%) scale(' + ((g.arenaR || 12) * 25 / 300) + ')"></div>';
  if (g.id === 'day-ra' && g.pillar) h += '<div class="apillar" style="width:14.4%"></div>';
  else h += '<div class="aring" id="aring"></div>';
  if (g.id === 'giu-vuong-mien') h += '<div class="acrown" id="acrown" style="left:50%;top:50%"><img class="crownimg" alt="" width="60" height="60" src="' + ART + 'sprite-crown.webp" onerror="this.remove()"></div>';
  if (g.id === 'chung-mot-than' && g.star) h += '<div class="astar gold" id="cstar" style="left:' + PX(g.star.x) + '%;top:' + PY(g.star.y) + '%"><img class="starimg" alt="" src="' + ART + 'sprite-star.webp" onerror="this.remove()"></div>';
  if (g.id === 'day-hop') {
    if (g.goal) h += '<div class="agoal" style="' + rectStyle(g.goal) + '">ĐÍCH</div>';
    if (g.walls) for (var wi = 0; wi < g.walls.length; wi++) h += '<div class="awallseg" style="' + rectStyle(g.walls[wi]) + '"></div>';
    h += '<div class="acrate" id="acrate" style="left:50%;top:50%">📦</div>';
  }
  if (g.id === 'da-bong' && g.ball) h += '<div class="sball" id="sball" style="left:' + ((g.ball.x + 19) / 38 * 100) + '%;top:' + ((g.ball.y + 9.6) / 19.2 * 100) + '%"><img class="ballimg" alt="" src="' + ART + 'sprite-ball.webp" onerror="this.remove()"></div>';
  if (g.id === 'dua-may-bay') {
    (g.clouds || []).forEach(function (c) { h += '<div class="acloud" style="left:' + PX(c.x) + '%;top:' + PY(c.y) + '%">\u26C8\uFE0F</div>'; });
    if (g.myGate) { var mgc = playerOf(v, S.seat); h += '<div class="pgate" style="left:' + PX(g.myGate.x) + '%;top:' + PY(g.myGate.y) + '%;border-color:' + COLORS[mgc ? mgc.color : 0] + '"></div>'; }
  }
  // Round 44: the phone field now carries the SAME static furniture
  // as the big screen (it used to show bare players on an empty
  // field — tank cover, bomber cells, defend pads, fight platforms,
  // temple solids and frog chambers were all missing here).
  if (g.id === 'xe-tank' && g.blocks) for (var fk = 0; fk < g.blocks.length; fk++) { var fkb = g.blocks[fk]; h += '<div class="ablock' + (fkb.soft ? ' soft' : '') + '" style="' + rectStyle(fkb) + '"></div>'; }
  if (g.id === 'dat-bom') {
    if (g.hard) for (var fh = 0; fh < g.hard.length; fh++) h += '<div class="bhard" style="left:' + (g.hard[fh][0] * 6.25 + 3.125) + '%;top:' + (g.hard[fh][1] * 11.1111) + '%;width:6.25%;height:11.1111%"></div>';
    if (g.soft) for (var fs2 = 0; fs2 < g.soft.length; fs2++) h += '<div class="bsoft" id="bsoft-' + g.soft[fs2][0] + ',' + g.soft[fs2][1] + '" style="left:' + (g.soft[fs2][0] * 6.25 + 3.125) + '%;top:' + (g.soft[fs2][1] * 11.1111) + '%;width:6.25%;height:11.1111%"></div>';
  }
  if (g.id === 'thu-thanh') {
    (g.pads || []).forEach(function (pd, pdi) { var ic = pd.type === 'cannon' ? '💥' : pd.type === 'ice' ? '❄️' : '🔫'; h += '<div class="apad" id="apad-' + pdi + '" style="left:' + ((pd.x + 16) / 32 * 100) + '%;top:' + ((pd.y + 9.6) / 19.2 * 100) + '%">' + ic + '<span class="apadlv" id="apadlv-' + pdi + '"></span></div>'; });
    h += '<div class="acrystal"><img class="crysimg" alt="" style="height:64px;width:auto" src="' + ART + 'sprite-crystal.webp" onerror="this.remove()"><div class="chp" id="crystalhearts">' + (g.crystal ? '❤'.repeat(Math.max(0, g.crystal.hp)) : '') + '</div></div>';
  }
  if (g.id === 'nguoi-que' && g.platforms) (g.platforms || []).forEach(function (pf) { h += '<div class="fplat' + (pf.oneWay ? ' oneway' : '') + '" style="' + rectStyle(pf) + '"></div>'; });
  if (g.id === 'den-lua-nuoc') {
    (g.solids || []).forEach(function (sd) { h += '<div class="tbrick" style="' + rectStyle(sd) + '"></div>'; });
    (g.pools || []).forEach(function (pl2) { h += '<div class="tpool ' + pl2.kind + '" style="' + rectStyle(pl2) + '"></div>'; });
    (g.buttons || []).forEach(function (bt2) { h += '<div class="tbtn" style="' + rectStyle(bt2) + '"></div>'; });
    if (g.doors) { h += '<div class="tdoor lua" style="' + rectStyle(g.doors.lua) + '"></div>'; h += '<div class="tdoor nuoc" style="' + rectStyle(g.doors.nuoc) + '"></div>'; }
    (g.gates || []).forEach(function (gt, gi) { h += '<div class="tgate' + (g.gateOpen ? ' open' : '') + '" id="gate-' + gi + '" style="' + rectStyle(gt) + '"></div>'; });
    if (g.crateT) h += '<div class="acrate tcrate" id="acrateT" style="left:' + PX(g.crateT.x) + '%;top:' + PY(g.crateT.y) + '%">📦</div>';
  }
  if (g.id === 'ech-op') {
    (g.solids || []).forEach(function (sd2) { h += '<div class="tbrick" style="' + rectStyle(sd2) + '"></div>'; });
    (g.spikes || []).forEach(function (sp4) { h += '<div class="fspike" style="' + rectStyle(sp4) + '"></div>'; });
    if (g.door) h += '<div class="fdoor" style="' + rectStyle(g.door) + '"></div>';
    (g.crates || []).forEach(function (cr2) { h += '<div class="fcrate" id="fcrate-' + cr2.id + '" style="left:' + PX(cr2.x) + '%;top:' + PY(cr2.y) + '%"></div>'; });
  }
  if (g.id === 'chung-mot-than') {
    if (g.walls) for (var wI2 = 0; wI2 < g.walls.length; wI2++) h += '<div class="ablock hedge" style="' + rectStyle(g.walls[wI2]) + '"></div>';
    h += '<div class="ablob" id="sharedblob" style="left:50%;top:50%">' + sharedOrbSVG(v, 66) + '<div class="aname">CẢ ĐỘI</div></div>';
  } else if (g.id !== 'can-goc') {
    for (var i = 0; i < v.players.length; i++) {
      var p = v.players[i];
      if (g.id === 'den-lua-nuoc') { h += '<div class="achar" id="achar-' + p.seat + '" style="left:50%;top:50%">' + orbSVG(p.color, 52) + '<div class="aname">' + esc(p.name) + '</div></div>'; continue; }
      if (g.id === 'ech-op') { h += '<div class="afrog" id="afrog-' + p.seat + '" style="left:50%;top:50%">' + frogSVG(p.color, null) + '<div class="aname">' + esc(p.name) + '</div></div>'; continue; }
      if (g.id === 'nguoi-que') { h += '<div class="ablob" id="ablob-' + p.seat + '" style="left:50%;top:50%;color:' + COLORS[p.color] + '"><span id="fig-' + p.seat + '">' + orbSVG(p.color, 62) + '</span><span class="ahand" id="ahand-' + p.seat + '"></span><div class="aname">' + esc(p.name) + '</div><div class="alives" id="alives-' + p.seat + '"></div><div id="dmg-' + p.seat + '"></div></div>'; continue; }
      if (g.id === 'xe-tank') { h += '<div class="ablob" id="ablob-' + p.seat + '" style="left:50%;top:50%;color:' + COLORS[p.color] + '"><span class="orbwrap"><span class="tankrot" id="barrel-' + p.seat + '">' + tankSVG(p.color, 62) + '</span></span><div class="aname">' + esc(p.name) + '</div><div class="alives" id="alives-' + p.seat + '"></div></div>'; continue; }
      if (g.id === 'dat-bom') { h += '<div class="ablob" id="ablob-' + p.seat + '" style="left:50%;top:50%;color:' + COLORS[p.color] + '"><span class="orbwrap">' + blobArt(p.color, 62) + '<span class="abarrel" id="barrel-' + p.seat + '"></span></span><div class="aname">' + esc(p.name) + '</div><div class="alives" id="alives-' + p.seat + '"></div></div>'; continue; }
      // Round 104 (was R103 finding #1): fly had NO branch here and
      // fell through to the default orb-in-.ablob markup — the canvas
      // descriptor found no rasterisable sprite in it, called the
      // mover "tags only" and hid the twin, so the own screen showed
      // a floating name pill with no plane. Give the own field the
      // host stage's real .aplane markup (same ids patchPositions
      // already drives: aplane-/aplaneIc-/aboost-).
      if (g.id === 'dua-may-bay') { h += '<div class="aplane" id="aplane-' + p.seat + '" style="left:50%;top:50%"><span class="aplaneIc" id="aplaneIc-' + p.seat + '">' + planeArt(p.color, 57) + '</span><div class="aname">' + esc(p.name) + '</div><div class="aboost"><i id="aboost-' + p.seat + '" style="width:0%"></i></div></div>'; continue; }
      // Round 104: soccer had the same invisible-mover defect on
      // the own screen — the default branch gave it an inline-SVG
      // orb (no canvas-paintable sprite), so own-screen players
      // were floating name pills. Use the host stage's big-head
      // markup (mascot head + team shirt), which the descriptor
      // paints as sub 'soccer'.
      if (g.id === 'da-bong') { var sb104 = g.blobs ? g.blobs[p.seat] : null; h += '<div class="ablob" id="ablob-' + p.seat + '" style="left:50%;top:50%">' + bigHeadSVG(p.color, sb104 ? sb104.team : null) + '<div class="aname">' + esc(p.name) + '</div></div>'; continue; }
      h += '<div class="ablob" id="ablob-' + p.seat + '" style="left:50%;top:50%;color:' + COLORS[p.color] + '">' + ((g.id === 'day-ra' || g.id === 'ne-dan' || g.id === 'cuop-sao' || g.id === 'giu-vuong-mien' || g.id === 'day-hop' || g.id === 'dat-bom' || g.id === 'thu-thanh') ? blobArt(p.color, 62) : orbSVG(p.color, 62)) + '<div class="aname">' + esc(p.name) + '</div><div class="alives" id="alives-' + p.seat + '"></div></div>';
    }
  }
  h += '</div>';
  return h;
}
// Round 65: the online cannon player's own battlefield. In a
// no-TV room the player view used to show only buttons and told
// the player to read the terrain and wind "on the TV" — which
// does not exist there, so they aimed blind. This compact field
// (same geometry as the host stage: heights, cannon positions,
// aim dots, wind) is shown to no-TV players on their turn and
// while waiting.
function cgFieldHTML(v, g) {
  if (!g || !g.heights || !g.cannons) return '';
  var tops = '';
  for (var ci = 0; ci < g.heights.length; ci++) { var hy = Math.round(((g.heights[ci] + 9) * 10) * 10) / 10; tops += (ci * 2) + ',' + hy + ' '; }
  if (g.heights.length) tops += '320,' + Math.round(((g.heights[g.heights.length - 1] + 9) * 10) * 10) / 10 + ' ';
  var s = '<div style="border-radius:14px;overflow:hidden;border:3px solid #7A4A21;background:url(' + ART + 'bg-can-goc.webp) center/cover no-repeat;margin:8px auto;max-width:560px">';
  s += '<svg viewBox="0 0 320 180" preserveAspectRatio="none" style="display:block;width:100%">';
  s += '<polygon points="0,180 ' + tops + '320,180" fill="#B57A3E"/>';
  s += '<polyline points="' + tops + '" fill="none" stroke="#57A83B" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>';
  if (g.aimDots && g.aimDots.length > 1) {
    var dp = '';
    for (var di = 0; di < g.aimDots.length; di++) dp += Math.round((g.aimDots[di].x + 16) * 10) + ',' + Math.round((g.aimDots[di].y + 9) * 10) + ' ';
    s += '<polyline points="' + dp + '" fill="none" stroke="#FFF3A0" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0.1 5"/>';
  }
  for (var seat in g.cannons) {
    var c = g.cannons[seat]; if (!c || !c.alive) continue;
    var cp = playerOf(v, +seat);
    var col = COLORS[cp ? cp.color : 'blue'] || '#4FA8E8';
    var cx = (c.x + 16) * 10, cy = (c.y + 9) * 10;
    var rad = (c.angle || 45) * Math.PI / 180;
    var bx = cx + c.face * Math.cos(rad) * 11, by = (cy - 6) - Math.sin(rad) * 11;
    if (+seat === g.turn) s += '<circle cx="' + cx + '" cy="' + (cy - 3) + '" r="11" fill="none" stroke="#FFD93B" stroke-width="1.8" stroke-dasharray="3 2.4"/>';
    s += '<line x1="' + cx + '" y1="' + (cy - 6) + '" x2="' + bx + '" y2="' + by + '" stroke="#26314A" stroke-width="3" stroke-linecap="round"/>';
    s += '<circle cx="' + cx + '" cy="' + (cy - 3) + '" r="5.6" fill="' + col + '" stroke="#26314A" stroke-width="1.4"/>';
    s += '<rect x="' + (cx - 8) + '" y="' + (cy - 14) + '" width="16" height="2.8" fill="rgba(0,0,0,.45)"/><rect x="' + (cx - 8) + '" y="' + (cy - 14) + '" width="' + Math.max(0, Math.min(16, c.hp * 0.16)) + '" height="2.8" fill="#58C472"/>';
  }
  if (g.shell) s += '<circle cx="' + ((g.shell.x + 16) * 10) + '" cy="' + ((g.shell.y + 9) * 10) + '" r="2.2" fill="#26314A"/>';
  s += '<text x="314" y="13" text-anchor="end" font-size="10" font-weight="bold" fill="#123A5C">Gió: ' + (!g.wind ? '—' : (g.wind > 0 ? '→ ' + g.wind : '← ' + (-g.wind))) + '</text>';
  s += '</svg></div>';
  return s;
}
// Round 106: the player-surface soccer fragment, shared by the
// full playerGame render and the phase-aware partial render. The
// wrapper's id is what the partial render re-fills at goal
// transitions (score line + goal banner, or pads + timer bar).
function soccerFragHTML(v, g) {
  var h = '<div id="socfrag">';
  var sbp = g.scoreboard || { do: 0, xanh: 0 };
  h += '<div class="center baloo" style="font-size:21px">Bạn: ' + (g.myTeam === 'do' ? '🔴 ĐỘI ĐỎ' : '🔵 ĐỘI XANH') + ' · Đỏ ' + sbp.do + ' — ' + sbp.xanh + ' Xanh</div>';
  if (g.phase === 'goal') {
    h += '<div class="center baloo" style="font-size:30px">⚽ GÔÔÔL! ' + (g.goalInfo && g.goalInfo.team === 'do' ? '🔴' : '🔵') + '</div><p class="center">Đá lại từ giữa sân sau vài giây…</p>';
  } else if (g.phase === 'soccer') {
    h += '<div class="padwrap">' + moveHTML(g.id) + '<div class="acol">' + abtnsHTML(g.id, 'SÚT', 'LƯỚT') + '<div class="udrow"><button class="abtn sm" data-pad="u">▲<span>BỔNG</span></button><button class="abtn sm" data-pad="d">▼<span>SỆT</span></button></div></div></div>';
    h += '<p class="center small">Chạy theo bóng, đến gần thì A = SÚT về phía bạn đang quay mặt (giữ ▲ khi bấm A = sút bổng, ▼ = sút sệt) · ▲/Y = nhảy đánh đầu · B = lướt.</p>';
    h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 90000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
  }
  return h + '</div>';
}
function playerGame(v) {
  var g = v.game;
  var me = playerOf(v, S.seat);
  var h = '<div class="stage pstage g-' + g.id + (isActionGame(g.id) ? ' neon-stage' : '') + '">';
  if (g.phase === 'countdown') { h += '<div class="center baloo" style="font-size:26px">' + esc(g.name) + '</div>' + countdownHTML(g) + '</div>'; return h; }
  h += '<h2>' + esc(g.name) + (g.id === 'ma-soi' ? ' · Đêm ' + (g.night || g.round) : (g.id === 'ca-ngua' || g.id === 'tien-len') ? '' : ' · ' + roundLabel(g) + (g.finalRound && !noX2(g.id) ? ' · ×2' : '')) + '</h2>';
  // Round 66: the setups get different player screens, not one
  // shared page. TV room: the phone is a CONTROLLER — the game
  // lives on the TV, so no field is rendered here at all.
  // Online room: this device IS the screen, so the field
  // renders in full onstage form (see pfieldHTML).
  // Round 68: Đại Bác keeps its own field (cgFieldHTML) — the
  // generic pfield for it renders an empty sky box.
  if (noTV(v) && g.id !== 'can-goc') h += pfieldHTML(v, g);
  if (g.id === 'do-vui') {
    if (g.phase === 'question') {
      h += '<div class="baloo" style="font-size:22px">' + esc(g.question) + '</div>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - DUR['do-vui']) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
      var qc92 = pickedCount(g, v, 'answered', false);
      h += '<p class="center muted" style="margin:2px 0">✋ Đã trả lời: ' + qc92.n + '/' + qc92.tot + '</p>';
      if (g.mine == null) {
        h += '<div class="optgrid">';
        for (var a = 0; a < 4; a++) h += '<button class="opt qopt q' + a + '" data-cmd="answer" data-i="' + a + '"><span class="qsh">' + QSHAPES[a] + '</span>' + LETTERS[a] + '. ' + esc(g.options[a]) + '</button>';
        h += '</div>';
      } else {
        h += '<div class="center baloo" style="font-size:26px">Đã trả lời! Đợi mọi người…</div>';
        if (g.myStreak >= 1) h += '<p class="center"><span class="chip hot">Chuỗi đúng ×' + (g.myStreak + 1) + ' đang chờ — đúng tiếp là cộng điểm chuỗi!</span></p>';
      }
    } else if (g.phase === 'reveal' && g.reveal) {
      var okAns = g.mine != null && g.mine === g.reveal.correct;
      h += '<div class="center"><span class="blobbob">' + blobSVG(me.color, okAns ? 'reo' : 'buon', 100) + '</span>';
      h += '<div class="baloo" style="font-size:30px">' + (okAns ? 'ĐÚNG RỒI!' : 'Chưa đúng!') + '</div>';
      h += '<p>Đáp án đúng: <b>' + LETTERS[g.reveal.correct] + '. ' + esc(g.options[g.reveal.correct]) + '</b></p>';
      h += '<div class="baloo" style="font-size:24px">+' + fmt(g.reveal.points[S.seat] || 0) + ' điểm</div></div>';
    }
  } else if (g.id === 'dua-may-bay') {
    if (g.phase === 'fly') {
      var myPl = g.planes ? g.planes[S.seat] : null;
      var arrow = '➜';
      if (myPl && g.myGate) {
        var ang = Math.atan2(g.myGate.y - myPl.y, g.myGate.x - myPl.x) * 180 / Math.PI;
        var arrows = ['➜', '↘', '⬇', '↙', '⬅', '↖', '⬆', '↗'];
        arrow = arrows[Math.round(((ang + 360) % 360) / 45) % 8];
      }
      h += '<div class="center baloo" style="font-size:21px">⭕ Cổng của bạn: ' + (myPl ? myPl.gates : 0) + '/10 · cổng tiếp ở hướng ' + arrow + ' · 🚀 ' + (myPl ? myPl.boost : 0) + '%</div>';
      h += '<div class="padwrap">' + moveHTML(g.id) + abtnsHTML(g.id, 'TĂNG TỐC', 'PHANH') + '</div>';
      h += '<p class="center small">Giữ phím hướng để lái (máy bay có quán tính!) · A: tăng tốc · B: phanh cua · né mây giông ⛈️</p>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 90000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    }
  } else if (g.id === 'day-ra' || g.id === 'ne-dan') {
    var myB = g.blobs ? g.blobs[S.seat] : null;
    if (g.phase === 'arena' || g.phase === 'dodge') {
      if (myB && !myB.alive) {
        h += '<div class="center"><div class="ko-big">K.O.!</div>' + orbSVG(me.color, 110, true) + '<div class="baloo" style="font-size:27px">Bạn đã bị loại!</div><p>' + (noTV(v) ? 'Đợi kết quả ngay tại đây nhé…' : 'Xem TV đợi kết quả nhé…') + '</p></div>';
      } else {
        h += '<div class="center baloo" style="font-size:20px">Mạng của bạn: <span id="mylives" style="color:#FFD7DE">' + (myB ? '❤'.repeat(myB.lives) : '') + '</span></div>';
        h += '<div class="padwrap">' + moveHTML(g.id) + abtnsHTML(g.id, g.id === 'ne-dan' ? 'NHẢY' : 'ĐẨY', 'Lướt') + '</div>';
        h += '<p class="center small">' + (g.id === 'ne-dan' ? 'Giữ D-pad để né · A: NHẢY qua tia đỏ thấp · tia tím cao thì đứng yên · B: lướt nhanh' : 'Giữ D-pad để di chuyển · A: đẩy đối thủ · B: lướt nhanh') + '</p>';
      }
    }
  } else if (g.id === 'cuop-sao' || g.id === 'giu-vuong-mien') {
    if (g.phase === 'steal' || g.phase === 'crown' || g.phase === 'splat') {
      if (g.id === 'cuop-sao') {
        h += '<div class="center baloo" style="font-size:22px">Sao của bạn: ★ <span id="mybank">' + (g.mine || 0) + '</span></div>';
        h += '<div class="padwrap">' + moveHTML(g.id) + abtnsHTML(g.id, 'ĐẨY', 'Lướt') + '</div>';
        h += '<p class="center small">Bay qua sao là nhặt · A: xô mạnh, đối thủ rơi 1 sao · Sao lớn = 3 sao</p>';
      } else if (g.id === 'giu-vuong-mien') {
        var holderP = g.crown && g.crown.holder ? playerOf(v, g.crown.holder) : null;
        if (g.myCrown) h += '<div class="center baloo" style="font-size:23px;color:#FFC93D">👑 BẠN ĐANG GIỮ VƯƠNG MIỆN!</div>';
        else h += '<div class="center baloo" style="font-size:20px">' + (holderP ? 'Vương miện: ' + esc(holderP.name) + ' đang giữ' : 'Vương miện đang ở giữa sàn!') + '</div>';
        h += '<div class="center baloo" style="font-size:19px">Điểm giữ của bạn: <span id="myhold">' + (g.mine || 0) + '</span></div>';
        h += '<div class="padwrap">' + moveHTML(g.id) + abtnsHTML(g.id, 'ĐẨY', 'Lướt') + '</div>';
        h += '<p class="center small">Chạm vào vương miện là đội lên đầu · Giữ càng lâu càng nhiều điểm · A: xô người giữ cho rơi</p>';
      } else {
        h += '<div class="center baloo" style="font-size:22px">Ô của bạn: <span id="mycells">' + (g.mine || 0) + '</span>/180</div>';
        h += '<div class="padwrap">' + moveHTML(g.id) + abtnsHTML(g.id, 'SƠN', 'Lướt') + '</div>';
        h += '<p class="center small">Chạy qua ô nào sơn ô đó · A: sơn bùng 3×3 (hồi 2 giây) · B: lướt nhanh</p>';
      }
    }
  } else if (g.id === 'chung-mot-than') {
    if (g.phase === 'shared') {
      var arrowOf = { u: '▲', r: '▶', d: '▼', l: '◀' };
      h += '<div class="center baloo" style="font-size:21px">⭐ Đội: <span id="checknp">' + (g.checks || 0) + '</span> điểm · Tim: <span id="teamheartsp" style="color:#FFD7DE">' + '❤'.repeat(Math.max(0, g.hearts || 0)) + '</span></div>';
      h += '<div class="mydirs">Bạn giữ:';
      var md = g.myDirs || [];
      for (var dI4 = 0; dI4 < md.length; dI4++) h += '<span class="dirarrow">' + arrowOf[md[dI4]] + '</span>';
      h += '</div>';
      // Round 39: this game reads ONLY directions — it has no A/B
      // actions at all, yet the panel rendered A "Đẩy" and B "Lướt"
      // buttons that did nothing. Show the disc alone.
      h += '<div class="padwrap">' + moveHTML(g.id) + '</div>';
      h += '<p class="center small">Cả đội lái CHUNG một quả bóng — chỉ hướng của bạn mới chạy theo tay bạn. Phối hợp đưa bóng chạm sao ⭐, né đạn!</p>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - 60000) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    }
  } else if (g.id === 'day-hop') {
    if (g.phase === 'box') {
      h += '<div class="center baloo" style="font-size:22px">📦 Đội đã giao: <span id="delivp">' + (g.deliveries || 0) + '</span> hộp</div>';
      h += '<div class="padwrap">' + moveHTML(g.id) + abtnsHTML(g.id, 'ĐẨY MẠNH', 'Lướt') + '</div>';
      h += '<p class="center small">Cùng một đồng đội áp sát hộp và đẩy cùng một hướng — một người đẩy hộp không đi đâu cả! Giữ A để đẩy mạnh hơn. Thùng kẹt góc: CẢ ĐỘI giữ X để đặt lại (−10 giây).</p>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 75000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    }
  } else if (g.id === 'cheo-thuyen') {
    if (g.phase === 'row') {
      h += '<div class="center baloo" style="font-size:22px">Nhịp <span id="rowbeatm">' + (g.beat || 1) + '</span>/' + (g.beats || 45) + ' · Thuyền đã đi <span id="rowdistm">' + Math.round(g.distance || 0) + '</span>/' + (g.course || 400) + ' m</div>';
      h += '<div class="racebar"><i id="rowprogm" style="background:#38BDF8;width:0%"></i><b>Về đích 🏁</b></div>';
      h += '<button class="tapbtn rowbtn" id="rowbtn" data-cmd="tap">CHÈO!<br><span style="font-size:17px">Bấm khi nút cháy VÀNG = đúng nhịp</span></button>';
      h += '<div class="center baloo" style="font-size:20px">Bạn trúng nhịp: <span id="rowhits">' + (g.mine || 0) + '</span> · Trượt (tạt nước): <span id="rowsplash">' + (g.mySplash || 0) + '</span></div>';
      h += '<div class="tbar"><i data-start="' + g.rowStart + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    }
  } else if (g.id === 'xe-tank' || g.id === 'dat-bom' || g.id === 'thu-thanh') {
    var myB2 = g.blobs ? g.blobs[S.seat] : null;
    if (g.phase === 'tank' || g.phase === 'bomber' || g.phase === 'defend') {
      if (myB2 && !myB2.alive) {
        h += '<div class="center"><div class="ko-big">K.O.!</div>' + orbSVG(me.color, 110, true) + '<div class="baloo" style="font-size:27px">Bạn đã bị loại!</div><p>' + (noTV(v) ? 'Đợi kết quả ngay tại đây nhé…' : 'Xem TV đợi kết quả nhé…') + '</p></div>';
      } else {
        if (g.id === 'thu-thanh') h += '<div class="center baloo" style="font-size:20px">💎 Pha lê: <span id="crystalhp2">' + (g.crystal ? g.crystal.hp : 10) + '</span>/10 · Đã hạ: <span id="killn2">' + (g.kills || 0) + '</span> slime</div>';
        else h += '<div class="center baloo" style="font-size:20px">Mạng của bạn: <span id="mylives" style="color:#FFD7DE">' + (myB2 ? '❤'.repeat(myB2.lives) : '') + '</span></div>';
        h += '<div class="padwrap">' + moveHTML(g.id) + abtnsHTML(g.id, (g.id === 'dat-bom' ? 'ĐẶT BOM' : 'BẮN'), 'Lướt') + '</div>';
        h += '<p class="center small">' + (g.id === 'xe-tank' ? 'Nòng súng hướng theo hướng di chuyển cuối · A: bắn (hồi 1 giây) · Núp sau thùng chắn' : g.id === 'dat-bom' ? 'A: đặt bom (mỗi người 1 quả một lúc) · Bom nổ sau 2 giây theo hình chữ thập — đặt xong chạy ngay!' : 'Bắn slime trước khi chúng chạm vào pha lê · Nòng súng hướng theo hướng di chuyển cuối') + '</p>';
      }
    }
  } else if (g.id === 'nguoi-que') {
    var myF = g.blobs ? g.blobs[S.seat] : null;
    if (g.phase === 'fight') {
      if (myF && !myF.alive) {
        h += '<div class="center"><div class="ko-big">K.O.!</div>' + orbSVG(me.color, 110, true) + '<div class="baloo" style="font-size:27px">Bạn đã bị loại!</div><p>' + (noTV(v) ? 'Đợi kết quả ngay tại đây nhé…' : 'Xem TV đợi kết quả nhé…') + '</p></div>';
      } else {
        h += '<div class="center baloo" style="font-size:20px">Mạng: <span id="mylives" style="color:#FFD7DE">' + (myF ? '♥'.repeat(Math.max(0, myF.lives)) : '') + '</span> · Sát thương: <span id="mydmg">' + (g.myDmg || 0) + '%</span></div>';
        h += '<div class="center baloo" style="font-size:19px">Vũ khí: ' + (myF && myF.wpn === 'sword' ? '🗡️ GƯƠM — A chém xa & đau, X chém cực mạnh' : myF && myF.wpn === 'gun' ? '🔫 SÚNG LỤC — còn ' + (myF.ammo || 0) + ' viên · A bắn · X loạt 3 viên' : myF && myF.wpn === 'shotgun' ? '💥 SÚNG TÁN — còn ' + (myF.ammo || 0) + ' viên · A bắn 3 viên đạn chùm' : myF && myF.wpn === 'heavy' ? '🚀 ĐẠI BÁC — còn ' + (myF.ammo || 0) + ' viên · A bắn đạn cực mạnh, giật lùi' : myF && myF.wpn === 'grenade' ? '🍍 LỰU ĐẠN — còn ' + (myF.ammo || 0) + ' quả · A ném, nổ diện rộng (trúng cả mình!)' : '✋ Tay không — nhặt vũ khí rơi trên sàn!') + '</div>';
        h += '<div class="padwrap">' + moveHTML(g.id) + abtnsHTML(g.id, 'ĐÁNH', 'LƯỚT') + '</div>';
        h += '<p class="center small">▲ hoặc Y: nhảy (nhấn 2 lần = nhảy đôi) · A: đánh/bắn — đối thủ % càng cao càng văng xa · X: đòn mạnh (kiếm) / loạt đạn (súng) · Súng HẾT ĐẠN: A = đánh bằng báng súng, X = NÉM súng vào đối thủ · B: lướt.</p>';
        h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 90000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
      }
    }
  } else if (g.id === 'den-lua-nuoc') {
    var myC = g.chars ? g.chars[S.seat] : null;
    if (g.phase === 'temple') {
      h += '<div class="center baloo" style="font-size:21px">Bạn là: ' + (g.myEl === 'lua' ? '🔥 LỬA' : '💧 NƯỚC') + '</div>';
      h += '<div class="center baloo" style="font-size:19px">Tim đội: <span id="tempheartsp" style="color:#FFD7DE">' + '❤'.repeat(Math.max(0, g.hearts || 0)) + '</span> · 🔥 <span id="gemluap">' + (g.gemCount ? g.gemCount.lua : 0) + '</span>/5 · 💧 <span id="gemnuocp">' + (g.gemCount ? g.gemCount.nuoc : 0) + '</span>/5</div>';
      if (g.myHome) h += '<div class="center baloo" style="font-size:24px">🏠 Bạn đã về nhà! Đợi đồng đội…</div>';
      h += '<div class="padwrap">' + moveHTML(g.id) + abtnsHTML(g.id, 'NHẢY', '—') + '</div>';
      h += '<p class="center small">' + (g.myEl === 'lua' ? 'Bạn là LỬA: hồ đỏ an toàn, hồ xanh dương chết, hồ xanh lá chết! Chỉ bạn nhặt được ngọc đỏ.' : 'Bạn là NƯỚC: hồ xanh dương an toàn, hồ đỏ chết, hồ xanh lá chết! Chỉ bạn nhặt được ngọc xanh.') + ' Đứng lên nút vàng để mở cổng cho đồng đội. A: nhảy.</p>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 150000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    }
  } else if (g.id === 'ma-soi') {
    var roleName = WOLF_ROLE_NAMES[g.myRole] || '';
    h += '<div class="center"><span class="chip ' + (g.myRole === 'soi' ? 'hot' : 'cool') + '" style="font-size:17px">Vai của bạn: ' + roleName + '</span></div>';
    if (WOLF_ART[g.myRole]) h += '<img class="wolfportrait" alt="" src="' + ART + WOLF_ART[g.myRole] + '.webp" onerror="this.remove()">';
    if (g.phase === 'hunterShot') {
      if (g.hunterSeat === S.seat) {
        h += '<div class="baloo" style="font-size:22px">🏹 Bạn là THỢ SĂN! Trước khi ngã xuống, hãy bắn một người:</div><div class="optgrid">';
        for (var hv = 0; hv < v.players.length; hv++) { var hvp = v.players[hv]; if (hvp.seat === S.seat || (g.aliveMap && !g.aliveMap[hvp.seat])) continue; h += '<button class="opt" data-cmd="wolfPick" data-kind="wolfShoot" data-i="' + hvp.seat + '">' + esc(hvp.name) + '</button>'; }
        h += '</div>';
      } else { var hnp = g.hunterSeat ? playerOf(v, g.hunterSeat) : null; h += '<div class="center baloo" style="font-size:23px">🏹 ' + esc(hnp ? hnp.name : '') + ' là Thợ Săn — đang nhắm phát bắn cuối cùng…</div>'; }
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 20000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    } else if (!g.myAlive) {
      h += '<div class="center"><div class="ko-big">💀</div><div class="baloo" style="font-size:26px">Bạn đã chết — theo dõi tiếp nhé!</div><p>' + (noTV(v) ? 'Xem mọi người bàn luận và bỏ phiếu ngay tại đây.' : 'Xem mọi người bàn luận và bỏ phiếu trên TV.') + ' Vai của bạn sẽ được công bố khi game kết thúc.</p></div>';
    } else if (g.phase === 'night') {
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 45000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
      if (g.myRole === 'soi') {
        h += '<div class="center baloo" style="font-size:21px">🐺 Bầy sói: ' + (g.wolfTeam || []).map(function (s2) { var wp2 = playerOf(v, s2); return esc(wp2 ? wp2.name : ''); }).join(', ') + '</div>';
        if (g.myWolfVote == null) {
          h += '<div class="baloo" style="font-size:21px">Chọn con mồi đêm nay:</div><div class="optgrid">';
          for (var wv = 0; wv < v.players.length; wv++) { var wvp = v.players[wv]; if (wvp.seat === S.seat || (g.aliveMap && !g.aliveMap[wvp.seat])) continue; var isMate = (g.wolfTeam || []).indexOf(wvp.seat) >= 0; h += '<button class="opt" data-cmd="wolfPick" data-kind="wolfVote" data-i="' + wvp.seat + '">' + esc(wvp.name) + (isMate ? ' 🐺 (đồng đội)' : '') + '</button>'; }
          h += '</div>';
        } else {
          var vt = playerOf(v, g.myWolfVote);
          h += '<div class="center baloo" style="font-size:23px">Đã chọn con mồi: ' + esc(vt ? vt.name : '') + '<br><span style="font-size:18px">Phiếu sói đã vào: ' + (g.wolfVotesIn || 0) + '/' + (g.wolfTeam || []).length + '</span></div>';
        }
      } else if (g.myRole === 'bao-ve') {
        if (g.myGuardPick == null) {
          h += '<div class="baloo" style="font-size:21px">Đêm nay bạn bảo vệ ai? (được bảo vệ chính mình; không trùng người đêm qua)</div><div class="optgrid">';
          for (var gv = 0; gv < v.players.length; gv++) { var gvp = v.players[gv]; if (g.aliveMap && !g.aliveMap[gvp.seat]) continue; var wasLast = g.myGuardLast === gvp.seat; h += '<button class="opt" data-cmd="wolfPick" data-kind="wolfGuard" data-i="' + gvp.seat + '"' + (wasLast ? ' disabled style="opacity:.45"' : '') + '>' + esc(gvp.name) + (gvp.seat === S.seat ? ' (bạn)' : '') + (wasLast ? ' · đêm qua đã bảo vệ' : '') + '</button>'; }
          h += '</div>';
        } else { var gp6 = playerOf(v, g.myGuardPick); h += '<div class="center baloo" style="font-size:23px">🛡️ Đang bảo vệ: ' + esc(gp6 ? gp6.name : '') + '</div>'; }
      } else if (g.myRole === 'tien-tri') {
        if (g.mySeerPick == null) {
          h += '<div class="baloo" style="font-size:21px">Đêm nay bạn soi ai?</div><div class="optgrid">';
          for (var sv2 = 0; sv2 < v.players.length; sv2++) { var svp = v.players[sv2]; if (svp.seat === S.seat || (g.aliveMap && !g.aliveMap[svp.seat])) continue; h += '<button class="opt" data-cmd="wolfPick" data-kind="wolfSeer" data-i="' + svp.seat + '">' + esc(svp.name) + '</button>'; }
          h += '</div>';
        } else { var sp7 = playerOf(v, g.mySeerPick); var seenWolf = (g.mySeerNotes || []).some(function (n2) { return n2.seat === g.mySeerPick && n2.wolf; }); h += '<div class="center baloo" style="font-size:23px">🔮 ' + esc(sp7 ? sp7.name : '') + (seenWolf ? ' LÀ SÓI! 🐺' : ' là dân lành ✅') + '</div>'; }
        if (g.mySeerNotes && g.mySeerNotes.length) {
          h += '<div class="rows"><div class="baloo" style="font-size:19px">📖 Sổ tay tiên tri (chỉ mình bạn thấy):</div>';
          for (var sn = 0; sn < g.mySeerNotes.length; sn++) { var np4 = playerOf(v, g.mySeerNotes[sn].seat); h += '<div class="rrow">' + blobSVG(np4 ? np4.color : 'blue', 'cuoi', 28) + ' ' + esc(np4 ? np4.name : '') + '<span class="pts">' + (g.mySeerNotes[sn].wolf ? '🐺 SÓI' : '✅ dân') + '</span></div>'; }
          h += '</div>';
        }
      } else if (g.myRole === 'phu-thuy') {
        if (g.myWitchDone) {
          h += '<div class="center baloo" style="font-size:23px">🌙 Đã quyết định xong — đi ngủ thôi!</div>';
        } else if (!g.wolvesIn) {
          h += '<div class="center baloo" style="font-size:22px">🌙 Đợi bầy sói chọn xong con mồi…</div><p class="center">Thuốc của bạn: ⚗️ cứu ×' + (g.mySaveLeft || 0) + ' · ☠️ độc ×' + (g.myPoisonLeft || 0) + '</p>';
        } else {
          var vic = g.myVictim ? playerOf(v, g.myVictim) : null;
          h += '<div class="center baloo" style="font-size:22px">Con mồi của sói đêm nay: ' + (vic ? esc(vic.name) : '—') + (g.myVictim === S.seat ? ' (CHÍNH LÀ BẠN!)' : '') + '</div>';
          if (g.mySaveLeft > 0) h += '<p class="center"><button class="btn ' + (g.myWitchSave ? 'green' : 'ghost') + '" data-cmd="witchSave">' + (g.myWitchSave ? '⚗️ ĐÃ CHỌN CỨU — bấm để huỷ' : '⚗️ Dùng thuốc cứu người này') + '</button></p>';
          else h += '<p class="center muted">Thuốc cứu đã dùng hết.</p>';
          if (g.myPoisonLeft > 0) {
            h += '<div class="baloo" style="font-size:20px">☠️ Đầu độc ai? ' + (g.myWitchPoison ? '(đang chọn: ' + esc((playerOf(v, g.myWitchPoison) || {}).name || '') + ')' : '(chưa chọn)') + '</div><div class="optgrid">';
            for (var pv2 = 0; pv2 < v.players.length; pv2++) { var pvp = v.players[pv2]; if (pvp.seat === S.seat || (g.aliveMap && !g.aliveMap[pvp.seat])) continue; h += '<button class="opt" data-cmd="wolfPick" data-kind="wolfPoison" data-i="' + pvp.seat + '">' + esc(pvp.name) + '</button>'; }
            h += '</div>';
            if (g.myWitchPoison) h += '<p class="center"><button class="btn small ghost" data-cmd="witchPoisonClear">Bỏ chọn đầu độc</button></p>';
          } else h += '<p class="center muted">Thuốc độc đã dùng hết.</p>';
          h += '<p class="center"><button class="btn pink" data-cmd="witchDone" style="font-size:21px">Xác nhận — đi ngủ</button></p>';
        }
      } else {
        h += '<div class="center"><span class="blobbob">' + blobSVG(me.color, 'ngu', 100) + '</span><div class="baloo" style="font-size:24px">Bạn là dân làng — ngủ ngon nhé…</div><p>' + (noTV(v) ? 'Đợi trời sáng nhé.' : 'Đợi trời sáng trên TV.') + '</p></div>';
      }
    } else if (g.phase === 'dawn') {
      if (g.dawnDeaths && g.dawnDeaths.length) {
        h += '<div class="center baloo" style="font-size:24px">☀️ Đêm qua làng mất: ' + g.dawnDeaths.map(function (d3) { var dp6 = playerOf(v, d3.seat); return esc(dp6 ? dp6.name : ''); }).join(', ') + '</div>';
      } else h += '<div class="center baloo" style="font-size:24px">☀️ Đêm qua bình yên — không ai ra đi!</div>';
    } else if (g.phase === 'discuss') {
      h += '<div class="chatbox"><div class="baloo" style="font-size:21px">💬 Bàn luận: ai là sói?</div>';
      if (g.chatLog) for (var pI7 = Math.max(0, g.chatLog.length - 10); pI7 < g.chatLog.length; pI7++) { var pp7 = playerOf(v, g.chatLog[pI7].seat); h += '<div class="chatrow">' + blobSVG(pp7 ? pp7.color : 'blue', 'cuoi', 24) + ' <b>' + esc(pp7 ? pp7.name : '') + ':</b> ' + esc(g.chatLog[pI7].text) + '</div>'; }
      h += '<p class="center"><input type="text" id="chatText" maxlength="60" placeholder="Nói gì đó…" style="width:min(70vw,300px)"> <button class="btn small blue" data-cmd="chatSend">Gửi</button></p></div>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 60000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    } else if (g.phase === 'vote') {
      if (g.voted && g.voted[S.seat]) {
        h += '<div class="center baloo" style="font-size:25px">Đã bỏ phiếu! Đợi kết quả…</div>';
      } else {
        h += '<div class="baloo" style="font-size:22px">Treo cổ ai? Chọn một người bạn nghi là sói:</div><div class="optgrid">';
        for (var vv = 0; vv < v.players.length; vv++) { var vvp = v.players[vv]; if (vvp.seat === S.seat || (g.aliveMap && !g.aliveMap[vvp.seat])) continue; h += '<button class="opt" data-cmd="vote" data-i="' + vvp.seat + '">' + esc(vvp.name) + '</button>'; }
        h += '</div>';
      }
      var vc92 = pickedCount(g, v, 'voted', true);
      h += '<p class="center muted" style="margin:2px 0">⚖️ Đã bỏ phiếu: ' + vc92.n + '/' + vc92.tot + '</p>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 30000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    } else if (g.phase === 'execute') {
      if (g.exec && g.exec.seat) { var ep3 = playerOf(v, g.exec.seat); h += '<div class="center baloo" style="font-size:25px">⚖️ ' + esc(ep3 ? ep3.name : '') + ' bị treo cổ — là ' + (WOLF_ROLE_NAMES[g.exec.role] || '') + '</div>'; }
      else h += '<div class="center baloo" style="font-size:24px">⚖️ Hôm nay không ai bị treo cổ.</div>';
    } else if (g.phase === 'wolfEnd') {
      var iWon2 = (g.winner === 'soi') === (g.myRole === 'soi');
      h += '<div class="center"><span class="blobbob">' + blobSVG(me.color, iWon2 ? 'reo' : 'buon', 100) + '</span>';
      h += '<div class="baloo" style="font-size:27px">' + (g.winner === 'soi' ? '🐺 Bầy sói thắng!' : '🎉 Dân làng thắng!') + '</div>';
      h += '<p>Bạn là ' + roleName + ' · +' + fmt(g.points[S.seat] || 0) + ' điểm</p>';
      if (g.roles) { h += '<div class="rows">'; for (var wr2 = 0; wr2 < v.players.length; wr2++) { var wrp = v.players[wr2]; h += '<div class="rrow">' + blobSVG(wrp.color, wrp.mood, 30) + ' ' + esc(wrp.name) + '<span class="chip ' + (g.roles[wrp.seat] === 'soi' ? 'hot' : 'cool') + '">' + (WOLF_ROLE_NAMES[g.roles[wrp.seat]] || '') + '</span></div>'; } h += '</div>'; }
      h += '</div>';
    }
  } else if (g.id === 'ca-ngua') {
    var myHs = g.horses ? (g.horses[S.seat] || []) : [];
    var turnP2 = g.turn ? playerOf(v, g.turn) : null;
    if (g.phase === 'ngWin') {
      var winP2 = g.winner ? playerOf(v, g.winner) : null;
      h += '<div class="center"><div class="baloo" style="font-size:27px">🏆 ' + esc(winP2 ? winP2.name : '') + ' thắng!</div><p>Bạn về hạng theo tiến độ — ' + (noTV(v) ? 'xem bảng điểm ngay tại đây nhé.' : 'xem bảng điểm trên TV nhé.') + '</p></div>';
    } else if (g.myTurn && g.phase === 'roll') {
      h += '<div class="center baloo" style="font-size:25px">🎲 LƯỢT CỦA BẠN!</div>';
      h += '<p class="center"><button class="btn pink" data-cmd="roll" style="font-size:26px;padding:18px 34px">THẢY XÚC XẮC</button></p>';
      h += '<p class="center small">Thảy 6 để xuất chuồng và được thảy tiếp · Ba lần 6 liên tiếp là mất lượt!</p>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 30000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    } else if (g.myTurn && g.phase === 'pick') {
      h += '<div class="center baloo" style="font-size:24px">Bạn thảy được: <span class="diceface">' + DICE_FACES[g.dice] + '</span> ' + g.dice + ' chấm</div>';
      if (g.myLegal && g.myLegal.length) {
        h += '<div class="baloo" style="font-size:21px">Chọn ngựa để đi:</div><div class="optgrid">';
        for (var ml = 0; ml < g.myLegal.length; ml++) { var mle = g.myLegal[ml]; h += '<button class="opt" data-cmd="move" data-i="' + mle.horse + '">🐴 Ngựa ' + (mle.horse + 1) + '<br><span style="font-size:16px">' + esc(mle.hint) + '</span></button>'; }
        h += '</div>';
      } else {
        h += '<div class="center baloo" style="font-size:22px">Không có nước đi nào — đợi qua lượt…</div>';
      }
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 30000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    } else {
      h += '<div class="center baloo" style="font-size:22px">Lượt của ' + esc(turnP2 ? turnP2.name : '') + (g.dice ? ' · vừa thảy ' + DICE_FACES[g.dice] : '') + '</div>';
      h += '<div class="rows">';
      for (var mh = 0; mh < myHs.length; mh++) h += '<div class="rrow">🐴 Ngựa ' + (mh + 1) + '<span class="muted">' + (myHs[mh] === 0 ? 'đang trong chuồng' : myHs[mh] === 58 ? 'ĐÃ VỀ ĐÍCH 🏆' : myHs[mh] >= 52 ? 'đường về chuồng ' + (myHs[mh] - 51) + '/6' : 'ô ' + myHs[mh] + '/51') + '</span></div>';
      h += '</div>';
      h += '<p class="center">' + (noTV(v) ? 'Xem bàn cờ ngay tại đây nhé!' : 'Xem bàn cờ trên TV nhé!') + '</p>';
    }
  } else if (g.id === \'co-caro\') {
    if (g.phase === \'caroEnd\' && g.result) {
      h += \'<div class="center baloo" style="font-size:24px">\' + (g.result.winner ? (g.result.winner === S.seat ? \'🏆 BẠN THẮNG — \' : \'🏆 Đối thủ thắng — \') + esc(g.result.reason) + \'!\' : \'⚖️ HOÀ — \' + esc(g.result.reason)) + \'</div>\';
    } else if (g.phase === \'caro\') {
      var myMkP = g.marks ? g.marks[S.seat] : 0;
      h += \'<div class="center baloo" style="font-size:21px">\' + (g.turn === S.seat ? \'LƯỢT CỦA BẠN (\' + (myMkP === 1 ? \'X đỏ\' : \'O xanh\') + \')\' : \'Lượt của đối thủ — đợi họ đi…\') + \'</div>\';
      h += caroBoardHTML(g, S.seat, myMkP === 2, true);
      h += \'<p class="center small">Chạm ô trống để đặt quân. Nối đủ 5 quân thẳng hàng (ngang, dọc, chéo) là thắng.</p>\';
      h += \'<div class="tbar"><i data-start="\' + (g.endsAt - (g.phaseDur || 120000)) + \'" data-end="\' + g.endsAt + \'" style="width:100%"></i></div>\';
    }
  } else if (g.id === \'o-an-quan\') {
    h += \'<div class="oqcol">\';
    if (g.phase === \'oaqEnd\' && g.result) {
      h += \'<div class="center baloo" style="font-size:24px">\' + (g.result.winner ? (g.result.winner === S.seat ? \'🏆 BẠN THẮNG!\' : \'🏆 Đối thủ thắng!\') : \'⚖️ HOÀ!\') + \'</div>\';
      if (g.lastEvent) h += \'<p class="center">\' + esc(g.lastEvent) + \'</p>\';
    } else if (g.phase === \'oaq\') {
      h += \'<div class="center baloo" style="font-size:21px">\' + (g.turn === S.seat ? \'🗿 LƯỢT CỦA BẠN — chạm 1 ô dân của bạn rồi chọn hướng rải\' : \'Lượt của đối thủ — đợi họ rải…\') + \'</div>\';
      if (g.lastEvent) h += \'<p class="center small">\' + esc(g.lastEvent) + \'</p>\';
      h += \'<div class="oqwrap">\' + oaqBoardHTML(v, g, S.seat, g.mySide === 1, true) + \'</div>\';
      h += \'<div class="tbar"><i data-start="\' + (g.endsAt - (g.phaseDur || 120000)) + \'" data-end="\' + g.endsAt + \'" style="width:100%"></i></div>\';
    }
    h += \'</div>\';
  } else if (g.id === \'co-hum\') {
    if (g.phase === \'humEnd\' && g.result) {
      h += \'<div class="center baloo" style="font-size:24px">\' + (g.result.winner ? (g.result.winner === S.seat ? \'🏆 BẠN THẮNG — \' : \'🏆 Đối thủ thắng — \') + esc(g.result.reason) + \'!\' : \'⚖️ HOÀ — \' + esc(g.result.reason)) + \'</div>\';
    } else if (g.phase === \'hum\') {
      h += \'<div class="center baloo" style="font-size:21px">\' + (g.turn === S.seat ? \'LƯỢT CỦA BẠN (\' + (g.mySide === \'hum\' ? \'🐯 Hùm\' : \'🐷 Lính\') + \')\' : \'Lượt của đối thủ — đợi họ đi…\') + \' · Hùm đã ăn \' + (g.cap || 0) + \'/8 lính</div>\';
      h += humBoardHTML(v, g, S.seat, g.myLegal || [], false, true);
      h += \'<p class="center small">Chạm quân của bạn rồi chạm điểm đích. Hùm nhảy qua lính kề để ăn quân.</p>\';
      h += \'<div class="tbar"><i data-start="\' + (g.endsAt - (g.phaseDur || 120000)) + \'" data-end="\' + g.endsAt + \'" style="width:100%"></i></div>\';
    }
  } else if (g.id === \'chieu-tuong\') {
    if (g.phase === \'ctuEnd\' && g.result) {
      h += \'<div class="center baloo" style="font-size:24px">\' + (g.result.winner ? (g.result.winner === S.seat ? \'🏆 BẠN THẮNG — \' : \'🏆 Đối thủ thắng — \') + esc(g.result.reason) + \'!\' : \'⚖️ HOÀ — \' + esc(g.result.reason)) + \'</div>\';
    } else if (g.phase === \'ctu\') {
      h += \'<div class="center baloo" style="font-size:21px">\' + (g.turn === S.seat ? \'LƯỢT CỦA BẠN\' : \'Lượt của đối thủ — đợi họ đi…\') + (g.check && g.turn === S.seat ? \' · <span style="color:#FF8A8A">TƯỚNG CỦA BẠN ĐANG BỊ CHIẾU!</span>\' : \'\') + \'</div>\';
      h += ctuBoardHTML(v, g, S.seat, g.myLegal || [], g.mySide === 1, true);
      h += \'<p class="center small">Chạm quân của bạn rồi chạm điểm đích. Chỉ Tướng mới ăn quân, nhảy qua quân đệm của mình.</p>\';
      h += \'<div class="tbar"><i data-start="\' + (g.endsAt - (g.phaseDur || 120000)) + \'" data-end="\' + g.endsAt + \'" style="width:100%"></i></div>\';
    }
  } else if (g.id === 'co-vua') {
    if (g.phase === 'chessEnd' && g.result) {
      h += '<div class="center baloo" style="font-size:24px">' + (g.result.winner ? (g.result.winner === S.seat ? '🏆 BẠN THẮNG — ' : '🏆 Đối thủ thắng — ') + esc(g.result.reason) + '!' : '⚖️ HOÀ — ' + esc(g.result.reason)) + '</div>';
    } else if (g.phase === 'chess') {
      var myTurnC = g.turn === S.seat;
      h += '<div class="center baloo" style="font-size:21px">' + (myTurnC ? '♟️ LƯỢT CỦA BẠN (' + (g.myColor === 'w' ? '⚪ Trắng' : '⚫ Đen') + ')' : 'Lượt của đối thủ — đợi họ đi…') + (g.check ? ' · <span style="color:#FF8A8A">CHIẾU!</span>' : '') + '</div>';
      h += chessBoardHTML(g, S.seat, g.myLegal || [], g.myColor === 'b', true);
      h += '<p class="center small">Chạm quân của bạn (ô vàng) rồi chạm ô đích có chấm. Phong cấp mặc định thành Hậu.</p>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 120000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    }
  } else if (g.id === 'tien-len') {
    if (!S.tlSel) S.tlSel = [];
    var hand9 = g.myHand || [];
    var hsig = hand9.join(',');
    if (S.tlSig !== hsig) { S.tlSig = hsig; S.tlSel = []; }
    var turnP9 = g.turn ? playerOf(v, g.turn) : null;
    if (g.phase === 'tlWin') {
      var winP9 = g.winner ? playerOf(v, g.winner) : null;
      h += '<div class="center"><div class="baloo" style="font-size:27px">🏆 ' + esc(winP9 ? winP9.name : '') + ' thắng!</div>'
        + (g.instantWin ? '<p class="baloo" style="font-size:20px;color:#FFC93D">⚡ TỚI TRẮNG — ' + (TL_IW_NAMES[g.instantWin.kind] || '') + '!</p>' : '')
        + (g.myRank ? '<p>Bạn về hạng ' + g.myRank + ' · +' + fmt(g.points[S.seat] || 0) + ' điểm</p>' : '')
        + '<p>' + (noTV(v) ? 'Xem bảng điểm ngay tại đây nhé.' : 'Xem bảng điểm trên TV nhé.') + '</p></div>';
    } else if (g.phase === 'cards') {
      if (g.table) {
        var tabP9 = playerOf(v, g.table.seat);
        h += '<div class="center baloo" style="font-size:18px">Trên bàn — ' + esc(tabP9 ? tabP9.name : '') + ' · ' + (TL_KIND_NAMES[g.table.kind] || '') + '</div>';
        h += '<div class="tlchips">' + tlChipsHTML(g.table.cards, true) + '</div>';
      } else {
        h += '<div class="center baloo" style="font-size:18px">🃏 Bàn trống</div>';
      }
      if (g.myRank) {
        h += '<div class="center baloo" style="font-size:24px">🏆 Bạn đã hết bài — về hạng ' + g.myRank + '!</div><p class="center">' + (noTV(v) ? 'Xem mọi người đánh tiếp ngay tại đây nhé…' : 'Xem mọi người đánh tiếp trên TV nhé…') + '</p>';
      } else {
        if (g.myTurn) {
          h += '<div class="center baloo" style="font-size:22px">' + (g.table ? '⚔️ LƯỢT CỦA BẠN — chọn bài để CHẶN!' : '👑 LƯỢT CỦA BẠN — bạn cầm cái, chọn bài để đánh!') + '</div>';
          if (g.mustInclude3) h += '<p class="center"><span class="chip hot">Lượt đầu tiên của trận: bộ bạn đánh phải có lá 3♠!</span></p>';
        } else if (g.myPassed) {
          h += '<div class="center baloo" style="font-size:20px">✋ Bạn đã bỏ lượt vòng này — đợi vòng mới…</div>';
        } else {
          h += '<div class="center baloo" style="font-size:20px">Lượt của ' + esc(turnP9 ? turnP9.name : '') + ' — chuẩn bị bài của bạn…</div>';
        }
        h += tlHandHTML(hand9, S.tlSel, 'tl');
        h += tlBtnsHTML(g, S.tlSel, 'tl');
        h += '<p class="center small">Chạm vào lá bài để chọn / bỏ chọn — lá được chọn sẽ nhô lên. Bộ không hợp lệ sẽ bị báo lỗi và lựa chọn của bạn vẫn được giữ nguyên.</p>';
      }
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 30000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
      h += '<div class="scorebar">';
      for (var sI9 = 0; sI9 < v.players.length; sI9++) { var sp9 = v.players[sI9]; h += '<span class="scorechip">' + blobSVG(sp9.color, sp9.mood, 24) + ' ' + esc(sp9.name) + ' · 🂠 × ' + (g.counts ? (g.counts[sp9.seat] || 0) : 0) + ((g.finished || []).indexOf(sp9.seat) >= 0 ? ' 🏆' : '') + '</span>'; }
      h += '</div>';
    }
  } else if (g.id === 'da-bong') {
    h += soccerFragHTML(v, g);
  } else if (g.id === 'ech-op') {
    h += '<div class="center baloo" style="font-size:20px">Màn ' + (g.chamber || 1) + '/' + (g.chambersTotal || 3) + ' · Tim đội: <span id="frogheartsp" style="color:#FFD7DE">' + '❤'.repeat(Math.max(0, g.hearts || 0)) + '</span> · 🐝 <span id="frogfliesp">' + (g.fliesEaten || 0) + '</span>/' + (g.fliesTotal || 9) + '</div>';
    if (g.phase === 'frogClear') {
      h += '<div class="center baloo" style="font-size:27px">🎉 QUA MÀN! Chuẩn bị…</div>';
    } else if (g.myState === 'in') {
      var carrierP = g.myCarrierSeat ? playerOf(v, g.myCarrierSeat) : null;
      h += '<div class="center"><div class="baloo" style="font-size:25px">🐸 Bạn đang trong bụng ' + esc(carrierP ? carrierP.name : '') + '!</div><p>Đồng đội đang vác bạn qua đoạn khó — thả bạn ra ở bờ an toàn ngay thôi.</p></div>';
    } else {
      if (g.myState === 'carry') {
        var pasP = g.myPassengerSeat ? playerOf(v, g.myPassengerSeat) : null;
        h += '<div class="center baloo" style="font-size:22px">🐸 Đang vác ' + esc(pasP ? pasP.name : '') + ' trong bụng — bạn nhảy cao và xa hơn hẳn! Bấm B để nhả bạn ra.</div>';
      } else if (g.myDoor) {
        h += '<div class="center baloo" style="font-size:23px">🚪 Bạn đã vào cửa! Đợi cả đội…</div>';
      }
      h += '<div class="padwrap">' + moveHTML(g.id) + abtnsHTML(g.id, 'NHẢY', 'NUỐT / NHẢ') + '</div>';
      h += '<p class="center small">Đứng cạnh đồng đội rồi bấm B: NUỐT bạn vào bụng (nhả ra cũng B). Ếch đang vác bạn nhảy qua được hàng gai dài mà một mình nhảy không tới. A = nhảy.</p>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 120000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    }
  } else if (g.id === 'can-goc') {
    var mc = g.myCannon;
    if (!mc || !mc.alive) {
      h += '<div class="center"><div class="ko-big">💥</div><div class="baloo" style="font-size:26px">Pháo của bạn đã bị phá huỷ!</div><p>' + (noTV(v) ? 'Đợi kết quả ngay tại đây nhé…' : 'Xem mọi người căn góc trên TV, đợi kết quả nhé…') + '</p></div>';
    } else if (g.phase === 'aim' && g.myTurn) {
      h += '<div class="center baloo" style="font-size:24px">🎯 LƯỢT CỦA BẠN! 🌬️ Gió: ' + (!g.wind ? 'không gió' : (g.wind > 0 ? '→ ' + g.wind : '← ' + (-g.wind))) + '</div>';
      h += '<div class="center baloo" style="font-size:27px">Góc: <span id="aimangle">' + mc.angle + '</span>° · Lực: <span id="aimpower">' + mc.power + '</span> · Hướng: ' + (mc.face > 0 ? '▶' : '◀') + '</div>';
      if (noTV(v)) h += cgFieldHTML(v, g);
      h += '<div class="aimrow" style="justify-content:center"><span class="alab">Góc</span>'
        + '<button class="aimbtn onlight" data-cmd="aimStep" data-da="-5">−5</button><button class="aimbtn onlight" data-cmd="aimStep" data-da="-1">−1</button><button class="aimbtn onlight" data-cmd="aimStep" data-da="1">+1</button><button class="aimbtn onlight" data-cmd="aimStep" data-da="5">+5</button>'
        + '<span class="alab">Lực</span>'
        + '<button class="aimbtn onlight" data-cmd="aimStep" data-dp="-5">−5</button><button class="aimbtn onlight" data-cmd="aimStep" data-dp="-1">−1</button><button class="aimbtn onlight" data-cmd="aimStep" data-dp="1">+1</button><button class="aimbtn onlight" data-cmd="aimStep" data-dp="5">+5</button>'
        + '<button class="aimbtn onlight" data-cmd="aimFace">⇋ Hướng</button></div>';
      var WLAB = { std: '🔘 Thường ∞', cluster: '✳️ Chùm', dig: '⛏️ Đào', dirt: '⛰️ Đất', mega: '☄️ KHỦNG' };
      var wsel = g.myWeapon || 'std'; var wammo = g.myAmmo || {};
      h += '<div class="optgrid">';
      ['std', 'cluster', 'dig', 'dirt', 'mega'].forEach(function (wk) {
        var left = wk === 'std' ? '∞' : (wammo[wk] || 0);
        h += '<button class="opt' + (wsel === wk ? ' sel' : '') + '" data-cmd="weapon" data-w="' + wk + '"' + (left === 0 ? ' disabled style="opacity:.4"' : '') + '>' + WLAB[wk] + (wk === 'std' ? '' : ' ×' + left) + '</button>';
      });
      h += '</div>';
      h += '<div class="padwrap">' + moveHTML(g.id) + abtnsHTML(g.id, 'BẮN', '') + '</div>';
      h += '<p class="center small">Giữ ▲▼ để chỉnh GÓC · giữ ◀▶ để chỉnh LỰC · X = đổi hướng nòng · A = BẮN! Đạn bay theo vòng cung và bị gió đẩy — căn cho khéo.</p>';
      h += '<div class="tbar"><i data-start="' + (g.endsAt - (g.phaseDur || 30000)) + '" data-end="' + g.endsAt + '" style="width:100%"></i></div>';
    } else {
      var turnP4 = g.turn ? playerOf(v, g.turn) : null;
      h += '<div class="center baloo" style="font-size:23px">' + (g.phase === 'shell' || g.phase === 'boom' ? '💥 Đạn đang bay… / Vừa nổ!' : 'Lượt của ' + esc(turnP4 ? turnP4.name : '') + ' — đợi tới lượt bạn') + '</div>';
      if (noTV(v)) { h += '<p class="center">Pháo của bạn: ❤️ ' + mc.hp + '/100 · 🌬️ Gió: ' + (!g.wind ? 'không gió' : (g.wind > 0 ? '→ ' + g.wind : '← ' + (-g.wind))) + '</p>'; h += cgFieldHTML(v, g); }
      else h += '<p class="center">Pháo của bạn: ❤️ ' + mc.hp + '/100 · Xem địa hình và gió trên TV để tính trước phát bắn của mình.</p>';
    }
  }
  // Round 65: a player on a wide screen is on a computer, where
  // their real keyboard drives the pad (KB_MAP) — but every hint
  // speaks phone language ("nút A"), and their physical A key
  // moves LEFT. One mapping line, in their own keys, under the
  // pad of every pad game.
  if (h.indexOf('padwrap') >= 0 && typeof window !== 'undefined' && window.innerWidth >= 1100) h += '<p class="center small" style="margin-top:6px">⌨️ Bàn phím máy này cũng chơi được: WASD hoặc mũi tên: di chuyển · F = nút A · G = nút B · Q = nút X · E = nút Y</p>';
  if (h.indexOf('data-disc') >= 0) h += '<div class="center" style="margin-top:6px"><button class="btn small" data-cmd="tiltToggle">📐 Nghiêng máy: ' + (TILT.on ? 'Bật' : 'Tắt') + '</button></div>';
  return h + '</div>';
}
// ---------------------------------------------------------------------
// Device identity + recent rooms (phone mode convenience). The web
// remembers WHO this device is (np_identity: the name it last played
// under) so the join form is prefilled and friends recognize each
// other by name + seat colour with zero accounts; np_recent keeps up
// to 5 rooms this device created or joined (with the session token —
// this device's own credential, the same thing sessionStorage already
// holds) so rejoining is one tap.
// ---------------------------------------------------------------------
function npIdentity() {
  try { var o = JSON.parse(localStorage.getItem('np_identity') || 'null'); if (o && typeof o.name === 'string' && o.name) return o; } catch (e) {}
  return null;
}
function npSaveIdentity(name) {
  if (!name) return;
  try { localStorage.setItem('np_identity', JSON.stringify({ name: name })); } catch (e) {}
}
function npRecents() {
  try { var a = JSON.parse(localStorage.getItem('np_recent') || '[]'); if (Array.isArray(a)) return a.filter(function (r) { return r && r.code && r.token; }); } catch (e) {}
  return [];
}
function npSaveRecent(entry) {
  try {
    var a = npRecents().filter(function (r) { return !(r.code === entry.code && r.role === entry.role); });
    entry.at = Date.now();
    a.unshift(entry);
    localStorage.setItem('np_recent', JSON.stringify(a.slice(0, 5)));
  } catch (e) {}
}
function npDropRecent(code) {
  try { localStorage.setItem('np_recent', JSON.stringify(npRecents().filter(function (r) { return r.code !== code; }))); } catch (e) {}
}
// The host's own seat number in this view, or null. The hostSeat flag
// rides the players list (additive view field), so every client can
// find it; only the host page acts on it.
function mySeatOf(v) {
  if (!v || !v.players) return null;
  for (var i = 0; i < v.players.length; i++) if (v.players[i].hostSeat) return v.players[i].seat;
  return null;
}
// Home-screen defaults, applied right after homeHTML() paints: the
// remembered name fills both name inputs, a code= in the URL fills the
// join digits (friends tap the invite link and land one tap from the
// room — no auto-join without that tap), and the recognition note
// shows when this device is already known.
function fillHomeDefaults() {
  var idn = npIdentity();
  var jn = el('joinName'); if (jn && idn && !jn.value) jn.value = idn.name;
  var pm = el('pmName'); if (pm && idn && !pm.value) pm.value = idn.name;
  var note = el('idNote');
  if (note && idn) { note.textContent = 'Máy này đã nhớ bạn là ' + idn.name + ' 👋'; note.style.display = ''; }
  var qs = location.search || ''; var qi = qs.indexOf('code=');
  if (qi >= 0) {
    var cd = qs.slice(qi + 5, qi + 11); var cdOk = cd.length === 6;
    for (var ci = 0; ci < cd.length; ci++) if ('0123456789'.indexOf(cd.charAt(ci)) < 0) cdOk = false;
    if (cdOk) { for (var i = 0; i < 6; i++) { var d = el('d' + i); if (d) d.value = cd.charAt(i); } var jc = el('joinCard'); if (jc && jc.scrollIntoView) setTimeout(function () { jc.scrollIntoView({ block: 'center' }); }, 60); }
  }
}
function saveSession() {
  // Round 92: the session is written to BOTH stores — sessionStorage
  // for this tab's reloads (the long-standing path) and localStorage
  // so the seat survives the TAB (or the whole browser) dying: on
  // the next visit the saved seat is probed and offered back (see
  // the init probe). Every saveSession call is a session ADOPTION
  // (create, join, recent rejoin, resume), so it also claims the
  // seat for this instance — any older tab holding the same token
  // parks itself.
  var payload = JSON.stringify({ role: S.role, code: S.code, token: S.token, seat: S.seat, phoneMode: S.phoneMode ? true : undefined, kbRoom: S.kbRoom ? true : undefined, mixRoom: S.mixRoom ? true : undefined });
  try { sessionStorage.setItem('np_session', payload); } catch (e) {}
  try { localStorage.setItem('np_session', payload); } catch (e) {}
  npClaimPost();
}
function clearSession() {
  wsDrop();
  rtcPlayerClose(); // Round 88B: the direct peer belongs to the session that just ended
  try { sessionStorage.removeItem('np_session'); } catch (e) {}
  try { localStorage.removeItem('np_session'); } catch (e) {}
  S.role = null; S.code = null; S.token = null; S.seat = null; S.view = null; S.sig = ''; S.phoneMode = false; S.kbRoom = false; S.hostKb = false; S.mixRoom = false; S.parked = false; S.resumeOffer = null; render();
}
// A room created seconds ago may briefly be invisible to a phone whose
// request lands somewhere the fresh room has not reached yet, and the
// join then answers "room not found". Retry ONLY that error every 2s
// for ~20s before bothering the user; every other error (room playing,
// room full, name problems) surfaces immediately.
var JOIN_RETRY_MS = 2000, JOIN_RETRY_MAX = 10;
function tryJoin(code, name, attempt, pref) {
  api('/api/rooms/' + code + '/join', { name: name, pref: pref }, function (v) {
    // Round 92: a mid-match join lands as a SPECTATOR (the match
    // keeps its roster; this page watches the public stage and is
    // promoted automatically when the match ends).
    if (v && v.ok && v.spectator) { S.role = 'spectator'; S.code = code; S.token = v.specToken; S.seat = null; npSaveIdentity(name); npSaveRecent({ code: code, role: 'spectator', name: name, token: v.specToken, seat: null }); noteOk(); saveSession(); S.sig = ''; toast('Phòng đang giữa ván — bạn vào xem trước, ván sau sẽ được chơi nhé.'); poll(); return; }
    if (v && v.ok) { S.role = 'player'; S.code = code; S.token = v.playerToken; S.seat = v.seat; npSaveIdentity(name); npSaveRecent({ code: code, role: 'player', name: name, token: v.playerToken, seat: v.seat }); noteOk(); saveSession(); S.sig = ''; poll(); return; }
    var err = v && v.error ? v.error : '';
    // Round 92: the retry keys on the typed code (the prose match
    // stays as a fallback for older servers).
    if (((v && v.code === 'ROOM_NOT_FOUND') || err.indexOf('Không thấy phòng này') >= 0) && attempt < JOIN_RETRY_MAX) {
      toast('Đang tìm phòng…');
      setTimeout(function () { tryJoin(code, name, attempt + 1, pref); }, JOIN_RETRY_MS);
      return;
    }
    toast(err || 'Không vào được phòng.');
  });
}
// ---------------------------------------------------------------------
// Input dispatch. A mouse click is atomic, but a real finger press is
// not: 'click' only fires on release, and only if the touch did not
// drift, scroll, or straddle a re-render — rapid mashing on a phone
// lost presses exactly that way ("bấm phím không ăn"). Gameplay
// commands therefore fire on pointerdown (finger contact), with a
// per-signature guard that swallows the synthetic click trailing each
// press exactly once. Non-gameplay commands (lobby, settings,
// navigation) keep the plain click path, as do clicks with no press
// before them (keyboard / assistive tech).
// ---------------------------------------------------------------------
var GAME_CMDS = { tap: 1, answer: 1, choose: 1, vote: 1, symbol: 1, roll: 1, move: 1, wolfPick: 1, witchSave: 1, witchDone: 1, witchPoisonClear: 1, tlCard: 1, tlPlay: 1, tlPass: 1, tlClear: 1, myAnswer: 1, myVote: 1, myWolf: 1, myWitchSave: 1, myWitchDone: 1, myWitchClear: 1, myRoll: 1, myMove: 1, mySymbol: 1, myChoose: 1, myTlCard: 1, myTlPlay: 1, myTlPass: 1, myTlClear: 1, lkChatSend: 1, lkTlCard: 1, lkTlPlay: 1, lkTlPass: 1, lkTlClear: 1, lkAim: 1, lkFace: 1, lkWeapon: 1, lkFire: 1, aimStep: 1, aimFace: 1, myAimStep: 1, myAimFace: 1, myWeapon: 1, myFire: 1, crSq: 1, oaqSq: 1, oaqDir: 1, hmSq: 1, ctSq: 1 };
var cmdGuard = {};
function findCmdNode(node) {
  while (node && node !== document.body) { if (node.getAttribute && node.getAttribute('data-cmd')) return node; node = node.parentNode; }
  return null;
}
function findPadNode(node) {
  while (node && node !== document.body) { if (node.getAttribute && node.getAttribute('data-pad')) return node; node = node.parentNode; }
  return null;
}
function cmdSig(node, cmd) {
  return cmd + '|' + (node.getAttribute('data-i') || '') + '|' + (node.getAttribute('data-k') || '') + '|' + (node.getAttribute('data-c') || '');
}
function markCmdGuard(node, cmd) {
  var s = cmdSig(node, cmd); var r = cmdGuard[s]; var t = Date.now();
  if (!r || t - r.at > 700) cmdGuard[s] = { n: 1, at: t };
  else { r.n += 1; r.at = t; }
}
function pressFx(node) {
  if (!node || !node.classList) return;
  node.classList.add('pressed');
  setTimeout(function () { node.classList.remove('pressed'); }, 220);
}
function clearPadFx() {
  var pb = document.querySelectorAll('.dbtn.pressed, .abtn.pressed');
  for (var i = 0; i < pb.length; i++) pb[i].classList.remove('pressed');
}
function runCmd(node) {
  var cmd = node.getAttribute('data-cmd');
  if (cmd === 'create') {
    api('/api/rooms', { mode: 'tv' }, function (v) {
      if (v && v.ok) { S.role = 'host'; S.code = v.code; S.token = v.hostToken; S.seat = null; S.phoneMode = false; S.hostKb = false; S.kbRoom = false; S.mixRoom = false; npSaveRecent({ code: v.code, role: 'host', name: '', token: v.hostToken, seat: null }); noteOk(); saveSession(); S.sig = ''; poll(); }
      else toast(v && v.error ? v.error : 'Không tạo được phòng.');
    });
  } else if (cmd === 'createKb') {
    // Same big-screen create, plus the host sits down at a keyboard
    // seat the moment the lobby lands (hostKbAutoSeat, on poll).
    api('/api/rooms', { mode: 'kb' }, function (v) {
      if (v && v.ok) { S.role = 'host'; S.code = v.code; S.token = v.hostToken; S.seat = null; S.phoneMode = false; S.hostKb = true; S.kbRoom = true; S.mixRoom = false; npSaveRecent({ code: v.code, role: 'host', name: '', token: v.hostToken, seat: null }); noteOk(); saveSession(); S.sig = ''; poll(); }
      else toast(v && v.error ? v.error : 'Không tạo được phòng.');
    });
  } else if (cmd === 'createPhone') {
    // Phone mode: create the room AND sit the creator down in it —
    // one flow, landing in the lobby with the seat taken and the
    // invite link on screen. The name comes from the card's input
    // (prefilled from the remembered identity); the server defaults
    // it to 'Chủ phòng' when empty.
    var pmEl = el('pmName'); var pmName = pmEl ? pmEl.value.trim() : '';
    api('/api/rooms', { screen: 'none', mode: 'online' }, function (v) {
      if (!(v && v.ok)) { toast(v && v.error ? v.error : 'Không tạo được phòng.'); return; }
      S.role = 'host'; S.code = v.code; S.token = v.hostToken; S.seat = null; S.phoneMode = true; S.kbRoom = false; S.hostKb = false; S.mixRoom = false;
      api('/api/rooms/' + S.code + '/action', { role: 'host', token: S.token, action: 'hostJoin', name: pmName }, function (v2) {
        if (v2 && v2.ok) { S.view = v2; noteServerTime(v2.serverNow); }
        else if (v2 && v2.error) toast(v2.error);
        if (pmName) npSaveIdentity(pmName);
        npSaveRecent({ code: S.code, role: 'host', name: pmName, token: S.token, seat: null, phone: true });
        noteOk(); saveSession(); S.sig = ''; poll(); render();
      });
    });
  } else if (cmd === 'createMix') {
    // Round 70: the hybrid room — a common screen on this
    // machine, keyboard seats beside it, phone controllers,
    // and remote players on their own screens, all in one
    // room. Creation is the TV create; the mix flag only
    // changes how the lobby presents the room.
    api('/api/rooms', { mode: 'mix' }, function (v) {
      if (v && v.ok) { S.role = 'host'; S.code = v.code; S.token = v.hostToken; S.seat = null; S.phoneMode = false; S.hostKb = false; S.kbRoom = false; S.mixRoom = true; npSaveRecent({ code: v.code, role: 'host', name: '', token: v.hostToken, seat: null }); noteOk(); saveSession(); S.sig = ''; poll(); }
      else toast(v && v.error ? v.error : 'Không tạo được phòng.');
    });
  } else if (cmd === 'recent') {
    // One-tap rejoin from the home screen: probe the saved session —
    // adopt it when the room still exists, drop the chip when it is
    // gone (same not-found feedback the poll path uses).
    var rc = npRecents()[+node.getAttribute('data-i')];
    if (!rc) return;
    api('/api/rooms/' + rc.code + '/state?role=' + rc.role + '&token=' + encodeURIComponent(rc.token), null, function (v) {
      if (v && v.ok) {
        S.role = rc.role; S.code = rc.code; S.token = rc.token; S.seat = rc.seat || null; S.phoneMode = !!rc.phone;
        S.view = v; noteServerTime(v.serverNow); noteOk(); saveSession(); S.sig = ''; poll(); render();
      } else if (v && v.error && !v.net && v.error.indexOf('Không thấy phòng này') >= 0) {
        npDropRecent(rc.code);
        toast('Phòng đã đóng hoặc hết hạn, tạo phòng mới nhé.');
        S.sig = ''; render();
      } else toast(v && v.error ? v.error : 'Không vào lại được phòng.');
    });
  } else if (cmd === 'copyLink') {
    var liEl = el('shareLink');
    if (liEl) {
      var linkUrl = liEl.value;
      var copied = function () { toast('Đã sao chép link mời! Gửi cho bạn bè nhé.'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(linkUrl).then(copied, function () { liEl.focus(); liEl.select(); toast('Link đã được bôi đen — sao chép rồi gửi cho bạn bè nhé.'); });
      } else { liEl.focus(); liEl.select(); toast('Link đã được bôi đen — sao chép rồi gửi cho bạn bè nhé.'); }
    }
  } else if (cmd === 'hostJoinBtn') {
    var idn2 = npIdentity();
    act({ action: 'hostJoin', name: idn2 ? idn2.name : '' });
  } else if (cmd === 'hostLeave') {
    act({ action: 'hostLeave' });
  } else if (cmd === 'join' || cmd === 'joinOwn') {
    var code = '';
    for (var i = 0; i < 6; i++) { var d = el('d' + i); code += d ? d.value.trim() : ''; }
    var nameEl = el('joinName'); var name = nameEl ? nameEl.value.trim() : '';
    if (code.length !== 6) { toast('Nhập đủ mã phòng 6 số nhé.'); return; }
    if (!name) { toast('Nhập tên của bạn trước nhé.'); return; }
    // Round 70: HOW this player plays is their own choice —
    // 'own' puts the stage on this device, 'ctrl' makes this
    // device a controller for the room's common screen.
    tryJoin(code, name, 0, cmd === 'joinOwn' ? 'own' : 'ctrl');
  } else if (cmd === 'setPref') {
    sfxTap();
    act({ action: 'setPref', pref: node.getAttribute('data-pref') === 'own' ? 'own' : 'ctrl' });
  } else if (cmd === 'sound') {
    S.muted = !S.muted;
    try { localStorage.setItem('np_muted', S.muted ? '1' : '0'); } catch (e) {}
    S.sig = ''; render();
  } else if (cmd === 'fs') {
    if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
  } else if (cmd === 'reload') {
    clearSession();
    location.reload();
  } else if (cmd === 'parkHome') {
    // Round 92: leaving the park notice is a SOFT home — the
    // durable session belongs to the winning instance and is not
    // cleared here; this tab simply lets go of the room.
    S.parked = false; S.role = null; S.code = null; S.token = null; S.seat = null; S.view = null; S.sig = ''; render();
  } else if (cmd === 'specLeave') {
    api('/api/rooms/' + S.code + '/action', { role: 'spectator', token: S.token, action: 'specLeave', inst: NP_INST }, function () {});
    clearSession();
    location.reload();
  } else if (cmd === 'resumeSeat') {
    var ro = S.resumeOffer;
    if (ro) {
      S.resumeOffer = null;
      S.role = ro.role; S.code = ro.code; S.token = ro.token; S.seat = ro.seat || null;
      S.phoneMode = !!ro.phoneMode; S.kbRoom = !!ro.kbRoom; S.mixRoom = !!ro.mixRoom;
      noteOk(); saveSession(); S.sig = ''; wsEnsure(); poll(); render();
    }
  } else if (cmd === 'resumeDrop') {
    S.resumeOffer = null;
    try { localStorage.removeItem('np_session'); } catch (e) {}
    S.sig = ''; render();
  } else if (cmd === 'hostPlayKb') {
    sfxTap();
    act({ action: 'addLocal', seat: +node.getAttribute('data-seat') });
  } else if (cmd === 'hostPhone') {
    sfxTap();
    S.phoneHelp = true; S.sig = ''; render();
  } else if (cmd === 'addBot' || cmd === 'removeBot' || cmd === 'cycleBot' || cmd === 'addLocal' || cmd === 'cycleScheme') {
    act({ action: cmd, seat: +node.getAttribute('data-seat') });
  } else if (cmd === 'start' || cmd === 'quickStart') {
    // Picking a game opens its how-to screen first (Round 41); the
    // guide's own Start button does the actual startGame/quickStart.
    sfxTap();
    act({ action: 'pickGame', game: node.getAttribute('data-game') });
  } else if (cmd === 'guideStart') {
    sfxTap();
    var ggid = S.view && S.view.guide;
    if (ggid) {
      var ggm = gameMeta(S.view, ggid);
      if (ggm && S.view.players.length < ggm.min) act({ action: 'quickStart', game: ggid });
      else act({ action: 'startGame', game: ggid });
    }
  } else if (cmd === 'guideBack') {
    sfxTap();
    act({ action: 'unpick' });
  } else if (cmd === 'startLocked') {
    var lgm = gameMeta(S.view, node.getAttribute('data-game'));
    if (lgm && S.view) toast(lgm.name + ' chơi được với ' + lgm.min + '–' + lgm.max + ' người — phòng đang có ' + S.view.players.length + ' người. Thêm/xoá Máy hoặc rủ thêm bạn nhé.');
  } else if (cmd === 'quitGame') {
    sfxTap();
    act({ action: 'quitToChoosing' });
  } else if (cmd === 'plStop') {
    sfxTap();
    act({ action: 'playlistStop' });
  } else if (cmd === 'plMode') {
    S.plMode = !S.plMode;
    if (!S.plMode) S.plQueue = [];
    sfxTap(); S.sig = ''; render();
  } else if (cmd === 'plToggle') {
    var pgid = node.getAttribute('data-game');
    var pgm = gameMeta(S.view, pgid);
    var pqi = S.plQueue.indexOf(pgid);
    if (pqi >= 0) S.plQueue.splice(pqi, 1);
    else {
      if (pgm && S.view && seatLocked(pgm, S.view.players.length)) { toast(pgm.name + ' chơi được với ' + pgm.min + '–' + pgm.max + ' người — phòng đang có ' + S.view.players.length + ' người.'); return; }
      S.plQueue.push(pgid);
    }
    sfxTap(); S.sig = ''; render();
  } else if (cmd === 'plRandom') {
    var pool = [];
    for (var rpi = 0; rpi < S.view.games.length; rpi++) { var rgm = S.view.games[rpi]; if (!seatLocked(rgm, S.view.players.length)) pool.push(rgm.id); }
    var picked = [];
    while (picked.length < 5 && pool.length) { var rix = Math.floor(Math.random() * pool.length); picked.push(pool.splice(rix, 1)[0]); }
    S.plQueue = picked;
    sfxTap(); S.sig = ''; render();
  } else if (cmd === 'plPreset') {
    // Round 100: PARTY_SIZES [5, 8, 10] — same random fill as
    // plRandom, sized by the tapped preset.
    var pn = parseInt(node.getAttribute('data-n'), 10) || 5;
    var ppool = [];
    for (var ppi = 0; ppi < S.view.games.length; ppi++) { var pgm2 = S.view.games[ppi]; if (!seatLocked(pgm2, S.view.players.length)) ppool.push(pgm2.id); }
    var ppicked = [];
    while (ppicked.length < pn && ppool.length) { var pix = Math.floor(Math.random() * ppool.length); ppicked.push(ppool.splice(pix, 1)[0]); }
    S.plQueue = ppicked;
    sfxTap(); S.sig = ''; render();
  } else if (cmd === 'plAll') {
    S.plQueue = [];
    for (var api2 = 0; api2 < S.view.games.length; api2++) { var agm = S.view.games[api2]; if (!seatLocked(agm, S.view.players.length)) S.plQueue.push(agm.id); }
    sfxTap(); S.sig = ''; render();
  } else if (cmd === 'plStart') {
    if (S.plQueue.length < 2) { toast('Chọn ít nhất 2 game cho liên hoàn nhé.'); return; }
    var pq = S.plQueue.slice();
    S.plQueue = []; S.plMode = false;
    sfxTap();
    act({ action: 'playlistStart', games: pq });
  } else if (cmd === 'continue' || cmd === 'replay' || cmd === 'toChoosing' || cmd === 'finish' || cmd === 'playAgain') {
    sfxTap();
    act({ action: cmd });
  } else if (cmd === 'tap') {
    sfxTap();
    act({ action: 'tap' });
  } else if (cmd === 'answer') {
    sfxTap();
    act({ action: 'answer', choice: +node.getAttribute('data-i') });
  } else if (cmd === 'roll') {
    sfxTap();
    act({ action: 'roll' });
  } else if (cmd === 'move') {
    sfxTap();
    act({ action: 'move', horse: +node.getAttribute('data-i') });
  } else if (cmd === 'tlCard') {
    sfxTap();
    if (!S.tlSel) S.tlSel = [];
    var tcid = +node.getAttribute('data-i');
    var tix = S.tlSel.indexOf(tcid);
    if (tix >= 0) S.tlSel.splice(tix, 1); else S.tlSel.push(tcid);
    S.sig = ''; render();
  } else if (cmd === 'chSq') {
    var sqN = +node.getAttribute('data-sq'), forSeatC = +node.getAttribute('data-forseat');
    var LF = S.chLegalFor;
    if (!LF || LF.seat !== forSeatC) return;
    var movesC = LF.moves || [];
    var sentC = false;
    if (S.chSel != null && S.chSelFor === forSeatC) {
      for (var mi2 = 0; mi2 < movesC.length; mi2++) {
        if (movesC[mi2].from === S.chSel && movesC[mi2].to === sqN) {
          var bodyC = { action: 'chessMove', from: S.chSel, to: sqN, promo: 'Q' };
          S.chSel = null;
          sfxTap();
          if (S.role === 'player') act(bodyC); else localAct(forSeatC, bodyC);
          sentC = true;
          break;
        }
      }
    }
    if (!sentC) {
      var canC = false;
      for (var mj2 = 0; mj2 < movesC.length; mj2++) if (movesC[mj2].from === sqN) canC = true;
      if (S.chSel != null && S.chSelFor === forSeatC && !canC) {
        // Round 91C: a move was attempted (piece selected, tapped a
        // square that is neither a legal destination nor another own
        // piece) — dispatch it so the engine's verdict rides the
        // Round-91 ack back to a toast instead of a silent deselect.
        var badC = { action: 'chessMove', from: S.chSel, to: sqN, promo: 'Q' };
        S.chSel = null;
        sfxTap();
        if (S.role === 'player') act(badC); else localAct(forSeatC, badC);
      } else {
        S.chSel = canC ? sqN : null; S.chSelFor = forSeatC;
        sfxTap();
        S.sig = ''; render();
        S.mySeatSig = ''; if (typeof renderMySeat === 'function') renderMySeat();
      }
    }
  } else if (cmd === 'crSq') {
    var cellR = +node.getAttribute('data-cell'), forSeatR = +node.getAttribute('data-forseat');
    sfxTap();
    var bodyR = { action: 'caroMove', cell: cellR };
    if (S.role === 'player') act(bodyR); else localAct(forSeatR, bodyR);
  } else if (cmd === 'oaqSq') {
    var cellQ = +node.getAttribute('data-cell'), forSeatQ = +node.getAttribute('data-forseat');
    // Round 91C: an illegal pit (opponent's side, a quan cell, or an
    // empty own pit) dispatches oaqMove so the engine's reason
    // toasts via the Round-91 ack; a legal pit selects as before.
    var gQ = S.view && S.view.game;
    if (gQ && gQ.phase === 'oaq' && gQ.turn === forSeatQ) {
      var sideQ = (gQ.sides || {})[forSeatQ] || [];
      var danQ = (((gQ.cells || [])[cellQ] || {}).dan || 0);
      if (sideQ.indexOf(cellQ) < 0 || !(danQ > 0)) {
        var badQ = { action: 'oaqMove', cell: cellQ, dir: 1 };
        S.oaqSel = null;
        sfxTap();
        if (S.role === 'player') act(badQ); else localAct(forSeatQ, badQ);
        return;
      }
    }
    if (S.oaqSel === cellQ && S.oaqSelFor === forSeatQ) S.oaqSel = null;
    else { S.oaqSel = cellQ; S.oaqSelFor = forSeatQ; }
    sfxTap();
    S.sig = ''; render();
    S.mySeatSig = ''; if (typeof renderMySeat === 'function') renderMySeat();
  } else if (cmd === 'oaqDir') {
    var dirQ = +node.getAttribute('data-dir'), forSeatQ2 = +node.getAttribute('data-forseat');
    if (S.oaqSel == null || S.oaqSelFor !== forSeatQ2) return;
    var bodyQ = { action: 'oaqMove', cell: S.oaqSel, dir: dirQ };
    S.oaqSel = null;
    sfxTap();
    if (S.role === 'player') act(bodyQ); else localAct(forSeatQ2, bodyQ);
  } else if (cmd === 'tiltToggle') {
    if (TILT.on) { tiltStop(); sfxTap(); }
    else if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(function (st) {
        if (st === 'granted') tiltStart(false);
        else toast('Máy không cấp quyền cảm biến — dùng đĩa chạm');
      }).catch(function () { toast('Máy không cấp quyền cảm biến — dùng đĩa chạm'); });
    } else tiltStart(false);
  } else if (cmd === 'hmSq') {
    var ptH = +node.getAttribute('data-pt'), forSeatH = +node.getAttribute('data-forseat');
    var LFH = S.hmLegalFor;
    if (!LFH || LFH.seat !== forSeatH) return;
    var movesH = LFH.moves || [], sentH = false;
    if (S.hmSel != null && S.hmSelFor === forSeatH) {
      for (var ih = 0; ih < movesH.length; ih++) {
        if (movesH[ih].from === S.hmSel && movesH[ih].to === ptH) {
          var bodyH = { action: 'humMove', from: S.hmSel, to: ptH };
          S.hmSel = null; sfxTap();
          if (S.role === 'player') act(bodyH); else localAct(forSeatH, bodyH);
          sentH = true; break;
        }
      }
    }
    if (!sentH) {
      var canH = false;
      for (var jh = 0; jh < movesH.length; jh++) if (movesH[jh].from === ptH) canH = true;
      if (S.hmSel != null && S.hmSelFor === forSeatH && !canH) {
        // Round 91C: attempted move to a non-legal point — dispatch
        // for the engine verdict toast (see chSq).
        var badH = { action: 'humMove', from: S.hmSel, to: ptH };
        S.hmSel = null;
        sfxTap();
        if (S.role === 'player') act(badH); else localAct(forSeatH, badH);
      } else {
        S.hmSel = canH ? ptH : null; S.hmSelFor = forSeatH;
        sfxTap();
        S.sig = ''; render();
        S.mySeatSig = ''; if (typeof renderMySeat === 'function') renderMySeat();
      }
    }
  } else if (cmd === 'ctSq') {
    var ptT = +node.getAttribute('data-pt'), forSeatT = +node.getAttribute('data-forseat');
    var LFT = S.ctLegalFor;
    if (!LFT || LFT.seat !== forSeatT) return;
    var movesT = LFT.moves || [], sentT = false;
    if (S.ctSel != null && S.ctSelFor === forSeatT) {
      for (var it = 0; it < movesT.length; it++) {
        if (movesT[it].from === S.ctSel && movesT[it].to === ptT) {
          var bodyT = { action: 'ctMove', from: S.ctSel, to: ptT };
          S.ctSel = null; sfxTap();
          if (S.role === 'player') act(bodyT); else localAct(forSeatT, bodyT);
          sentT = true; break;
        }
      }
    }
    if (!sentT) {
      var canT = false;
      for (var jt = 0; jt < movesT.length; jt++) if (movesT[jt].from === ptT) canT = true;
      if (S.ctSel != null && S.ctSelFor === forSeatT && !canT) {
        // Round 91C: attempted move to a non-legal point — dispatch
        // for the engine verdict toast (see chSq).
        var badT = { action: 'ctMove', from: S.ctSel, to: ptT };
        S.ctSel = null;
        sfxTap();
        if (S.role === 'player') act(badT); else localAct(forSeatT, badT);
      } else {
        S.ctSel = canT ? ptT : null; S.ctSelFor = forSeatT;
        sfxTap();
        S.sig = ''; render();
        S.mySeatSig = ''; if (typeof renderMySeat === 'function') renderMySeat();
      }
    }
  } else if (cmd === 'tlPlay') {
    if (!S.tlSel || !S.tlSel.length) { toast('Chọn ít nhất một lá bài trước đã.'); return; }
    sfxTap();
    tlSend({ action: 'play', cards: S.tlSel.slice() });
  } else if (cmd === 'tlPass') {
    sfxTap();
    tlSend({ action: 'pass' });
  } else if (cmd === 'tlClear') {
    S.tlSel = [];
    sfxTap(); S.sig = ''; render();
  } else if (cmd === 'lkTlCard') {
    // Round 62: mouse/touch card pick in a local seat's panel — the
    // click toggles the same st.tlSel the keyboard cursor drives,
    // and moves the cursor onto the clicked card so both input
    // methods share one focus.
    var lts = +node.getAttribute('data-seat');
    var ltc = +node.getAttribute('data-i');
    var lst = lkState(lts);
    if (!lst.tlSel) lst.tlSel = [];
    var lix = lst.tlSel.indexOf(ltc);
    if (lix >= 0) lst.tlSel.splice(lix, 1); else lst.tlSel.push(ltc);
    var lvv = (S.view && S.view.localViews || {})[lts];
    var lhand = (lvv && lvv.myHand) || [];
    var lci = lhand.indexOf(ltc); if (lci >= 0) lst.tlCur = lci;
    sfxTap();
    renderLocalPanels();
  } else if (cmd === 'lkTlPlay') {
    var lps = +node.getAttribute('data-seat');
    var lpst = lkState(lps);
    if (!lpst.tlSel || !lpst.tlSel.length) { toast('Chọn ít nhất một lá bài trước đã.'); return; }
    sfxTap();
    localAct(lps, { action: 'play', cards: lpst.tlSel.slice() });
  } else if (cmd === 'lkTlPass') {
    sfxTap();
    localAct(+node.getAttribute('data-seat'), { action: 'pass' });
  } else if (cmd === 'lkTlClear') {
    lkState(+node.getAttribute('data-seat')).tlSel = [];
    sfxTap();
    renderLocalPanels();
  } else if (cmd === 'lkAim') {
    var las = +node.getAttribute('data-seat');
    var lav = (S.view && S.view.localViews || {})[las];
    var lmc = lav && lav.myCannon; if (!lmc) return;
    sfxTap();
    localAct(las, { action: 'setAim', angle: Math.max(5, Math.min(85, Math.round(lmc.angle) + (+node.getAttribute('data-da') || 0))), power: Math.max(0, Math.min(100, Math.round(lmc.power) + (+node.getAttribute('data-dp') || 0))), face: lmc.face });
  } else if (cmd === 'lkFace') {
    var lfs = +node.getAttribute('data-seat');
    var lfv = (S.view && S.view.localViews || {})[lfs];
    var lfc = lfv && lfv.myCannon; if (!lfc) return;
    sfxTap();
    localAct(lfs, { action: 'setAim', face: -lfc.face });
  } else if (cmd === 'lkWeapon') {
    sfxTap();
    localAct(+node.getAttribute('data-seat'), { action: 'setWeapon', weapon: node.getAttribute('data-w') });
  } else if (cmd === 'lkFire') {
    // Fire rides the pad channel as a short A pulse: the engine's
    // edge latch plus the cannon stepper's own prev-tracking turn
    // it into exactly one shot, on the mirror and the server alike.
    var lfr = +node.getAttribute('data-seat');
    var lst9 = lkState(lfr);
    sfxTap();
    lst9.pad.a = true; sendLocalPad(lfr);
    setTimeout(function () { lst9.pad.a = false; sendLocalPad(lfr); }, 110);
  } else if (cmd === 'aimStep') {
    // Round 68: the online creator's cannon lives in myView.
    var pg62 = S.view && (S.hostPlayer ? S.view.myView : S.view.game); var pmc = pg62 && pg62.myCannon; if (!pmc) return;
    sfxTap();
    act({ action: 'setAim', angle: Math.max(5, Math.min(85, Math.round(pmc.angle) + (+node.getAttribute('data-da') || 0))), power: Math.max(0, Math.min(100, Math.round(pmc.power) + (+node.getAttribute('data-dp') || 0))), face: pmc.face });
  } else if (cmd === 'aimFace') {
    var pg63 = S.view && (S.hostPlayer ? S.view.myView : S.view.game); var pmc3 = pg63 && pg63.myCannon; if (!pmc3) return;
    sfxTap();
    act({ action: 'setAim', face: -pmc3.face });
  } else if (cmd === 'lkChatSend') {
    var lcs = +node.getAttribute('data-seat');
    var linp = document.querySelector('.lkchat[data-seat="' + lcs + '"]');
    var ltxt = linp ? linp.value.trim() : '';
    if (!ltxt) { toast('Nhập lời nhắn trước đã.'); return; }
    if (linp) linp.value = '';
    sfxTap();
    localAct(lcs, { action: 'chat', text: ltxt });
  } else if (cmd === 'myAnswer' || cmd === 'myVote' || cmd === 'myWolf' || cmd === 'myWitchSave' || cmd === 'myWitchDone' || cmd === 'myWitchClear'
    || cmd === 'myRoll' || cmd === 'myMove' || cmd === 'mySymbol' || cmd === 'myChoose' || cmd === 'myChatSend'
    || cmd === 'myTlCard' || cmd === 'myTlPlay' || cmd === 'myTlPass' || cmd === 'myTlClear') {
    // My-seat commands (phone mode): all sends ride the forSeat relay
    // via localAct, which stamps host credentials + forSeat and never
    // clears the session on a rules error.
    var mySeat = mySeatOf(S.view);
    if (mySeat == null) return;
    sfxTap();
    if (cmd === 'myAnswer') localAct(mySeat, { action: 'answer', choice: +node.getAttribute('data-i') });
    else if (cmd === 'myVote') localAct(mySeat, { action: 'vote', seat: +node.getAttribute('data-i') });
    else if (cmd === 'myWolf') {
      var mk = node.getAttribute('data-kind');
      var mi = +node.getAttribute('data-i');
      if (mk === 'wolfPoison') localAct(mySeat, { action: 'wolfWitch', poison: mi });
      else localAct(mySeat, { action: mk, seat: mi });
    }
    else if (cmd === 'myWitchSave') {
      var msv = S.view && S.view.myView ? !!S.view.myView.myWitchSave : false;
      localAct(mySeat, { action: 'wolfWitch', save: !msv });
    }
    else if (cmd === 'myWitchClear') localAct(mySeat, { action: 'wolfWitch', poison: null });
    else if (cmd === 'myWitchDone') localAct(mySeat, { action: 'wolfWitch', done: true });
    else if (cmd === 'myRoll') localAct(mySeat, { action: 'roll' });
    else if (cmd === 'myMove') localAct(mySeat, { action: 'move', horse: +node.getAttribute('data-i') });
    else if (cmd === 'mySymbol') { var msy = +node.getAttribute('data-i'); beep(320 + msy * 130, 0.1, 'triangle', 0.14); localAct(mySeat, { action: 'symbol', sym: msy }); }
    else if (cmd === 'myChoose') localAct(mySeat, { action: 'choose', choice: node.getAttribute('data-c') });
    else if (cmd === 'myChatSend') {
      var mct = el('myChatText'); var mtxt = mct ? mct.value.trim() : '';
      if (!mtxt) { toast('Nhập lời nhắn trước đã.'); return; }
      if (mct) mct.value = '';
      localAct(mySeat, { action: 'chat', text: mtxt });
    }
    else if (cmd === 'myTlCard') {
      if (!S.myTlSel) S.myTlSel = [];
      var mtc = +node.getAttribute('data-i');
      var mtx = S.myTlSel.indexOf(mtc);
      if (mtx >= 0) S.myTlSel.splice(mtx, 1); else S.myTlSel.push(mtc);
      S.mySeatSig = ''; S.sig = ''; render();
    }
    else if (cmd === 'myTlPlay') {
      if (!S.myTlSel || !S.myTlSel.length) { toast('Chọn ít nhất một lá bài trước đã.'); return; }
      localAct(mySeat, { action: 'play', cards: S.myTlSel.slice() });
    }
    else if (cmd === 'myTlPass') localAct(mySeat, { action: 'pass' });
    else if (cmd === 'myTlClear') { S.myTlSel = []; S.mySeatSig = ''; S.sig = ''; render(); }
  } else if (cmd === 'weapon') {
    sfxTap();
    act({ action: 'setWeapon', weapon: node.getAttribute('data-w') });
  } else if (cmd === 'myAimStep' || cmd === 'myAimFace' || cmd === 'myWeapon' || cmd === 'myFire') {
    // Round 67: the host seat's own cannon controls (see the
    // can-goc branch of mySeatInner) — same actions a phone
    // player sends, relayed for this seat via localAct.
    var mcg = S.view && S.view.myView; var mmc2 = mcg && mcg.myCannon; var mseat67 = S.view ? mySeatOf(S.view) : null;
    if (mseat67 == null) return;
    sfxTap();
    if (cmd === 'myWeapon') localAct(mseat67, { action: 'setWeapon', weapon: node.getAttribute('data-w') });
    else if (cmd === 'myFire') {
      var padOff67 = { u: 0, d: 0, l: 0, r: 0, a: 0, b: 0, x: 0, y: 0 };
      var padOn67 = { u: 0, d: 0, l: 0, r: 0, a: 1, b: 0, x: 0, y: 0 };
      localAct(mseat67, { action: 'pad', pad: padOn67 });
      setTimeout(function () { localAct(mseat67, { action: 'pad', pad: padOff67 }); }, 140);
    } else if (mmc2) {
      if (cmd === 'myAimFace') localAct(mseat67, { action: 'setAim', face: -mmc2.face });
      else localAct(mseat67, { action: 'setAim', angle: Math.max(5, Math.min(85, Math.round(mmc2.angle) + (+node.getAttribute('data-da') || 0))), power: Math.max(0, Math.min(100, Math.round(mmc2.power) + (+node.getAttribute('data-dp') || 0))), face: mmc2.face });
    }
  } else if (cmd === 'wolfPick') {
    sfxTap();
    var wk = node.getAttribute('data-kind');
    var wi = +node.getAttribute('data-i');
    if (wk === 'wolfPoison') act({ action: 'wolfWitch', poison: wi });
    else act({ action: wk, seat: wi });
  } else if (cmd === 'witchSave') {
    sfxTap();
    var wsv = S.view && S.view.game ? !!S.view.game.myWitchSave : false;
    act({ action: 'wolfWitch', save: !wsv });
  } else if (cmd === 'witchPoisonClear') {
    sfxTap();
    act({ action: 'wolfWitch', poison: null });
  } else if (cmd === 'witchDone') {
    sfxTap();
    act({ action: 'wolfWitch', done: true });
  } else if (cmd === 'choose') {
    sfxTap();
    act({ action: 'choose', choice: node.getAttribute('data-c') });
  } else if (cmd === 'vote') {
    sfxTap();
    act({ action: 'vote', seat: +node.getAttribute('data-i') });
  } else if (cmd === 'symbol') {
    var sy = +node.getAttribute('data-i');
    beep(320 + sy * 130, 0.1, 'triangle', 0.14);
    act({ action: 'symbol', sym: sy });
  } else if (cmd === 'chatSend') {
    var ct = el('chatText'); var txt = ct ? ct.value.trim() : '';
    if (!txt) { toast('Nhập lời nhắn trước đã.'); return; }
    if (ct) ct.value = '';
    act({ action: 'chat', text: txt });
  }
}
document.addEventListener('click', function (ev) {
  var node = findCmdNode(ev.target);
  if (!node) return;
  var cmd = node.getAttribute('data-cmd');
  if (GAME_CMDS[cmd]) {
    // This click is the synthetic tail of a press that already fired on
    // pointerdown: swallow it once per recorded press.
    var s = cmdSig(node, cmd); var r = cmdGuard[s];
    if (r && r.n > 0 && Date.now() - r.at < 700) { r.n -= 1; return; }
  }
  runCmd(node);
});
document.addEventListener('input', function (ev) {
  var t = ev.target;
  if (t.classList && t.classList.contains('digit') && t.value.length >= 1) {
    var idx = +t.id.slice(1);
    var next = el('d' + (idx + 1));
    if (next) next.focus();
    else if (idx === 5) {
      // Last digit in and the name is already filled (it is
      // remembered between visits): join right away, no extra tap.
      var jn2 = el('joinName');
      // Round 70: the auto-join picks the play style that fits
      // this device — a wide screen plays on its own screen, a
      // phone becomes a controller (changeable in the lobby).
      if (jn2 && jn2.value.trim()) { var jb = document.querySelector(window.innerWidth >= 1100 ? '[data-cmd="joinOwn"]' : '[data-cmd="join"]'); if (jb) jb.click(); }
    }
  }
});
// Per-game action-button sets for the phone gamepad (mirrors the
// Android controller's table): games not listed here get exactly the
// classic A/B pair; listed games add X/Y (or swap B out) with their
// own labels. nguoi-que uses a diamond layout (Y top, X left, A
// right, B bottom, like a console pad); den-lua-nuoc a plain row.
var PAD_SPEC = {
  'nguoi-que': { layout: 'diamond', move: 'lr', btns: { a: 'ĐÁNH', b: 'LƯỚT', x: 'ĐÁNH MẠNH', y: 'NHẢY' } },
  'den-lua-nuoc': { layout: 'row', move: 'lr', order: ['a'], btns: { a: 'NHẢY' } },
  'da-bong': { layout: 'row', move: 'lr', order: ['y', 'b', 'a'], btns: { y: 'NHẢY', b: 'LƯỚT', a: 'SÚT' } },
  'ech-op': { layout: 'row', move: 'lr', order: ['a', 'b'], btns: { a: 'NHẢY', b: 'NUỐT / NHẢ' } },
  'can-goc': { layout: 'row', order: ['y', 'x', 'a'], btns: { y: 'ĐỔI ĐẠN', x: 'HƯỚNG', a: 'BẮN' } },
  'dat-bom': { layout: 'row', order: ['b', 'a'], btns: { a: 'ĐẶT BOM', b: 'LƯỚT' } },
  'xe-tank': { layout: 'row', order: ['b', 'a', 'y'], btns: { a: 'BẮN', b: 'LƯỚT', y: 'NGẮM' } },
  'day-hop': { layout: 'row', order: ['b', 'a', 'x'], btns: { a: 'ĐẨY MẠNH', b: 'LƯỚT', x: 'ĐẶT LẠI' } },
  'thu-thanh': { layout: 'row', order: ['b', 'a', 'x', 'y'], btns: { a: 'BẮN', b: 'LƯỚT', x: 'XÂY THÁP', y: 'NGẮM' } }
};
function abtnsHTML(gid, aLabel, bLabel) {
  var spec = PAD_SPEC[gid];
  if (!spec) return '<div class="abtns"><button class="abtn bbtn" data-pad="b">B<span>' + bLabel + '</span></button><button class="abtn abtnA" data-pad="a">A<span>' + aLabel + '</span></button></div>';
  if (spec.layout === 'diamond') {
    return '<div class="abtns dia">'
      + '<span></span><button class="abtn ybtn" data-pad="y">Y<span>' + spec.btns.y + '</span></button><span></span>'
      + '<button class="abtn xbtn" data-pad="x">X<span>' + spec.btns.x + '</span></button><span></span><button class="abtn abtnA" data-pad="a">A<span>' + spec.btns.a + '</span></button>'
      + '<span></span><button class="abtn bbtn" data-pad="b">B<span>' + spec.btns.b + '</span></button><span></span></div>';
  }
  var h = '<div class="abtns">';
  for (var i = 0; i < spec.order.length; i++) {
    var k = spec.order[i];
    h += '<button class="abtn ' + (k === 'a' ? 'abtnA' : k === 'x' ? 'xbtn' : k === 'y' ? 'ybtn' : 'bbtn') + '" data-pad="' + k + '">' + k.toUpperCase() + '<span>' + spec.btns[k] + '</span></button>';
  }
  return h + '</div>';
}
// Round 72 (user order): the phone direction control is a true
// 360-degree disc — the thumb's ANGLE around the centre picks one
// of 8 equal 45-degree sectors (diagonals are first-class
// directions, not a side effect of two axis thresholds), a knob
// follows the thumb inside the rim, and the pointed sector lights
// up through data-dir. Every movement game uses it now, including
// the side-view games that used to get two left/right buttons.
function discHTML() {
  return '<div class="disc" data-disc="1" data-dir=""><svg viewBox="0 0 100 100">'
    + '<path class="seg seg0" d="M50 50 L93.4 32 A47 47 0 0 1 93.4 68 Z"/>'
    + '<path class="seg seg1" d="M50 50 L93.4 68 A47 47 0 0 1 68 93.4 Z"/>'
    + '<path class="seg seg2" d="M50 50 L68 93.4 A47 47 0 0 1 32 93.4 Z"/>'
    + '<path class="seg seg3" d="M50 50 L32 93.4 A47 47 0 0 1 6.6 68 Z"/>'
    + '<path class="seg seg4" d="M50 50 L6.6 68 A47 47 0 0 1 6.6 32 Z"/>'
    + '<path class="seg seg5" d="M50 50 L6.6 32 A47 47 0 0 1 32 6.6 Z"/>'
    + '<path class="seg seg6" d="M50 50 L32 6.6 A47 47 0 0 1 68 6.6 Z"/>'
    + '<path class="seg seg7" d="M50 50 L68 6.6 A47 47 0 0 1 93.4 32 Z"/>'
    + '<polygon class="segarr" points="50,13 42.5,25 57.5,25"/>'
    + '<polygon class="segarr" points="87,50 75,42.5 75,57.5"/>'
    + '<polygon class="segarr" points="50,87 42.5,75 57.5,75"/>'
    + '<polygon class="segarr" points="13,50 25,42.5 25,57.5"/>'
    + '<circle class="segarr" cx="75.5" cy="75.5" r="2.4"/><circle class="segarr" cx="24.5" cy="75.5" r="2.4"/>'
    + '<circle class="segarr" cx="24.5" cy="24.5" r="2.4"/><circle class="segarr" cx="75.5" cy="24.5" r="2.4"/>'
    + '<circle class="hub" cx="50" cy="50" r="14"/>'
    + '</svg><div class="knob"></div></div>';
}
function moveHTML(gid) {
  return discHTML();
}
function findDiscNode(node) {
  while (node && node !== document.body) { if (node.getAttribute && node.getAttribute('data-disc')) return node; node = node.parentNode; }
  return null;
}
S.discPointers = {};
function discBits(node, cx, cy) {
  var r = node.getBoundingClientRect();
  var R = r.width / 2; if (!R) return '';
  var dx = cx - (r.left + R), dy = cy - (r.top + R);
  var dist = Math.sqrt(dx * dx + dy * dy);
  var ang = Math.atan2(dy, dx);
  // The knob rides the thumb, clamped inside the rim.
  var kb = node.querySelector('.knob');
  if (kb) {
    var k = Math.min(dist, R * 0.52);
    kb.style.transform = 'translate(-50%,-50%) translate(' + (Math.cos(ang) * k).toFixed(1) + 'px,' + (Math.sin(ang) * k).toFixed(1) + 'px)';
  }
  if (dist <= R * 0.18) return '';
  var deg = ang * 180 / Math.PI; if (deg < 0) deg += 360;
  var sec = Math.round(deg / 45) % 8;
  return ['r', 'rd', 'd', 'ld', 'l', 'lu', 'u', 'ru'][sec];
}
function discKnobReset(node) {
  var kb = node.querySelector('.knob');
  if (kb) kb.style.transform = 'translate(-50%,-50%)';
}
// A disc pointer drives up to two pad bits at once; each bit rides
// the ordinary padSet machinery under its own synthetic pointer id
// ("<pid>:<bit>"), so the multi-touch bookkeeping (padPointers holds
// exactly one bit per id) and the stuck-release recovery keep working
// unchanged, and other fingers on A/B/X/Y stay fully independent.
function discApply(pid, bits) {
  var rec = S.discPointers[pid]; if (!rec) return;
  if (rec.bits === bits) return;
  var old = rec.bits; rec.bits = bits;
  var dirs = ['u', 'd', 'l', 'r'];
  for (var i = 0; i < dirs.length; i++) {
    var b = dirs[i], was = old.indexOf(b) >= 0, is = bits.indexOf(b) >= 0;
    if (is && !was) padSet(b, true, pid + ':' + b);
    else if (was && !is) padSet(b, false, pid + ':' + b);
  }
}
function discDown(pid, node, cx, cy) {
  if (S.discPointers['tilt']) discApply('tilt', ''); // a real thumb overrides tilt until it lifts
  S.discPointers[pid] = { node: node, bits: '' };
  discApply(pid, discBits(node, cx, cy));
  paintDiscs();
}
function discUp(pid) {
  if (!S.discPointers[pid]) return;
  discKnobReset(S.discPointers[pid].node);
  discApply(pid, '');
  delete S.discPointers[pid];
  paintDiscs();
}
// Round 85 (user order): tilt-to-move, modelled on Bloop Party's
// motion controls. The phone is held sideways like a controller and
// tilting it steers through the EXACT same path as the disc: the
// tilt vector becomes a synthetic disc position fed through
// discBits/discApply under the reserved pointer id 'tilt', so every
// movement game works with zero engine changes and the knob follows
// the tilt. Calibration = the pose of the first sensor event after
// enabling; dead zone 7 degrees, full deflection at 24 degrees. A
// real thumb on the disc overrides tilt until it lifts (discDown
// zeroes the tilt bits, the handler stays quiet while any real disc
// pointer is down). The choice persists in localStorage (np_tilt);
// on iOS the permission is only ever requested from the toggle tap,
// so a restored preference there stays off until the next tap.
var TILT = { on: false, cal: null, got: false, timer: null, listening: false, silent: false };
function tiltWrap(d) { while (d > 180) d -= 360; while (d < -180) d += 360; return d; }
function tiltHandler(ev) {
  if (!TILT.on) return;
  TILT.got = true;
  if (ev.beta == null || ev.gamma == null) return;
  if (!TILT.cal) { TILT.cal = { beta: ev.beta, gamma: ev.gamma }; return; }
  for (var k in S.discPointers) if (k !== 'tilt') return; // thumb is driving
  var node = document.querySelector('.disc');
  if (!node) { if (S.discPointers['tilt']) discApply('tilt', ''); return; }
  if (!S.discPointers['tilt']) S.discPointers['tilt'] = { node: node, bits: '' };
  S.discPointers['tilt'].node = node;
  var db = tiltWrap(ev.beta - TILT.cal.beta), dg = tiltWrap(ev.gamma - TILT.cal.gamma);
  var a = ((window.screen && screen.orientation && screen.orientation.angle) || 0) * Math.PI / 180;
  var sx = dg * Math.cos(a) + db * Math.sin(a);
  var sy = db * Math.cos(a) - dg * Math.sin(a);
  var mag = Math.sqrt(sx * sx + sy * sy);
  var r = node.getBoundingClientRect();
  var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  if (mag < 0.001) { discApply('tilt', discBits(node, cx, cy)); return; }
  var frac = Math.min(1, Math.max(0, (mag - 7) / 17));
  discApply('tilt', discBits(node, cx + sx / mag * frac * (r.width / 2), cy + sy / mag * frac * (r.width / 2)));
  paintDiscs();
}
function tiltLabel() { S.sig = ''; render(); }
function tiltStart(silent) {
  TILT.on = true; TILT.cal = null; TILT.got = false; TILT.silent = !!silent;
  try { localStorage.setItem('np_tilt', '1'); } catch (e) {}
  if (!TILT.listening) { window.addEventListener('deviceorientation', tiltHandler); TILT.listening = true; }
  if (TILT.timer) clearTimeout(TILT.timer);
  TILT.timer = setTimeout(function () {
    if (TILT.on && !TILT.got) {
      tiltStop();
      if (!TILT.silent) toast('Máy không cấp quyền cảm biến — dùng đĩa chạm');
    }
  }, 2000);
  tiltLabel();
}
function tiltStop() {
  TILT.on = false; TILT.cal = null;
  try { localStorage.setItem('np_tilt', '0'); } catch (e) {}
  if (TILT.timer) { clearTimeout(TILT.timer); TILT.timer = null; }
  if (S.discPointers['tilt']) { discApply('tilt', ''); delete S.discPointers['tilt']; }
  var node = document.querySelector('.disc'); if (node) discKnobReset(node);
  tiltLabel();
}
function paintDiscs() {
  var ds = document.querySelectorAll('.disc');
  var hb = S.padState.r ? 'r' : (S.padState.l ? 'l' : '');
  var vb = S.padState.d ? 'd' : (S.padState.u ? 'u' : '');
  var key = hb + vb;
  var dirMap = { r: '0', rd: '1', d: '2', ld: '3', l: '4', lu: '5', u: '6', ru: '7' };
  for (var i = 0; i < ds.length; i++) {
    ds[i].setAttribute('data-dir', key ? dirMap[key] : '');
  }
}
S.padState = { u: false, d: false, l: false, r: false, a: false, b: false, x: false, y: false };
S.padPointers = {};
// Round 59: HTTP pad sends are serialized per sender with edge
// preservation. Firing one fetch per pad change lets slow-network
// posts land out of order (a release overtaking its press leaves a
// bit stuck on; a press overtaken by its release vanishes), and
// latest-wins coalescing eats rapid taps whole — the two failure
// shapes behind "rapid presses / holds / combos feel unsmooth" on
// the fallback path. The queue keeps one post in flight; snapshots
// that arrive meanwhile collapse into a pending slot that remembers
// every bit seen high, and the drain sends the merged press state
// first and the true final state right after it, so the server's
// edge latch always sees the press. The WS path is an ordered
// stream and needs none of this; when it carries a send, any
// pending HTTP state is dropped as stale.
var PADQ = {};
function padHttpSend(key, url, base, pad) {
  var q = PADQ[key];
  if (!q) q = PADQ[key] = { busy: false, latest: null, edge: null, url: url, base: base };
  q.url = url; q.base = base;
  if (q.busy) {
    q.latest = pad;
    if (!q.edge) q.edge = {};
    for (var k in pad) if (pad[k]) q.edge[k] = true;
    return;
  }
  padHttpDrain(key, pad, null);
}
function padHttpDrain(key, padToSend, finalAfter) {
  var q = PADQ[key]; if (!q) return;
  q.busy = true;
  var body = {}; for (var b in q.base) body[b] = q.base[b];
  body.pad = padToSend;
  api(q.url, body, function () {
    q.busy = false;
    if (q.latest) {
      var nxt = q.latest, ed = q.edge || {};
      q.latest = null; q.edge = null;
      var merged = {}; for (var m in nxt) merged[m] = nxt[m];
      var extra = false;
      for (var e2 in ed) if (ed[e2] && !merged[e2]) { merged[e2] = true; extra = true; }
      if (extra) padHttpDrain(key, merged, nxt);
      else padHttpDrain(key, nxt, null);
      return;
    }
    if (finalAfter) padHttpDrain(key, finalAfter, null);
  });
}
function padHttpDrop(key) {
  var q = PADQ[key]; if (!q) return;
  q.latest = null; q.edge = null;
}
function sendPad() {
  if (S.parked) return; // Round 92: a parked tab sends nothing, ever
  // Round 68: the online creator's pad relays for their own seat,
  // exactly like a local seat's pad (theirs is a host seat).
  if (S.hostPlayer && S.hSeat != null) {
    paintDiscs();
    var hseat = S.hSeat;
    if (S.localActive && L.room) {
      var EP = window.__NP_ENGINE;
      for (var hp = 0; hp < L.room.players.length; hp++) { var hpl = L.room.players[hp]; if (hpl.seat === hseat) { try { EP.playerAction(L.room, hpl, { action: 'pad', pad: S.padState }); } catch (e) {} break; } }
      if (L.room.phase === 'playing' && Date.now() - (L._applyAt || 0) >= 50) localApply(); // Round 97: publish the onset nudge now — Round 99: on the shared 50 ms apply clock, so held-key auto-repeat cannot out-publish the cap (the engine action above is already applied either way)
      return;
    }
    if (wsOpen() && !wsStale()) { try { wsConn.send(JSON.stringify({ action: 'pad', forSeat: hseat, pad: S.padState })); padHttpDrop('L' + hseat); return; } catch (e) {} }
    padHttpSend('L' + hseat, '/api/rooms/' + S.code + '/action', { role: 'host', token: S.token, action: 'pad', forSeat: hseat }, S.padState);
    return;
  }
  if (!S.code || S.role !== 'player') return;
  paintDiscs();
  // Round 88B: every pad send on EVERY lane stamps the same
  // per-player monotonic seq, and the direct WebRTC 'input'
  // channel is preferred while it is open (unreliable + unordered
  // by design — snapshots, not events; the host's seq guard drops
  // anything that is not newer than the last applied state, so
  // lanes can overlap without double-applying or rewinding). The
  // counter persists across reloads of this tab: a fresh counter
  // restarting at 1 would be judged stale by a host that already
  // applied seq 500 from before the reload.
  if (S.padSeq == null) { try { S.padSeq = +(sessionStorage.getItem('np_padseq') || 0) || 0; } catch (e) { S.padSeq = 0; } }
  S.padSeq += 1;
  try { sessionStorage.setItem('np_padseq', '' + S.padSeq); } catch (e) {}
  var pseq = S.padSeq;
  if (rtcMe && rtcMe.input && rtcMe.input.readyState === 'open') {
    try { rtcMe.input.send(JSON.stringify({ seq: pseq, pad: S.padState })); padHttpDrop('me'); return; } catch (e) {}
  }
  // The live channel carries pad snapshots with no HTTP round trip per
  // press; the HTTP send (tiny-ack path) remains the exact fallback
  // whenever the socket is down, stale (SMOOTH5), or a send throws.
  if (wsOpen() && !wsStale()) {
    try { wsConn.send(JSON.stringify({ action: 'pad', pad: S.padState, seq: pseq })); padHttpDrop('me'); return; } catch (e) {}
  }
  padHttpSend('me', '/api/rooms/' + S.code + '/action', { role: 'player', token: S.token, action: 'pad', seq: pseq }, S.padState);
}
function padBitHeld(bit) {
  for (var k in S.padPointers) if (S.padPointers[k] === bit) return true;
  return false;
}
function padSet(bit, val, pid) {
  if (val) {
    if (S.padPointers[pid] === bit) return;
    var wasHeld = !!S.padState[bit];
    S.padPointers[pid] = bit;
    if (wasHeld) {
      // The bit already reads as held, but not by THIS pointer: the
      // earlier holder's release never arrived (its button was rebuilt
      // mid-touch) or a second finger joined on the same button. Cycle
      // the bit so this press produces a fresh rising edge on the
      // server instead of being swallowed by the stuck state.
      S.padState[bit] = false; sendPad();
    }
    S.padState[bit] = true; sendPad();
  } else {
    delete S.padPointers[pid];
    if (S.padState[bit] && !padBitHeld(bit)) { S.padState[bit] = false; sendPad(); }
  }
}
function padPressFx(bit) {
  // Kéo Co no longer re-renders for my own press count (player
  // signature), so the on-screen counter is bumped locally on contact.
}
document.addEventListener('pointerdown', function (ev) {
  var discNode = findDiscNode(ev.target);
  if (discNode) {
    ev.preventDefault();
    discDown(ev.pointerId, discNode, ev.clientX, ev.clientY);
    return;
  }
  var padNode = findPadNode(ev.target);
  if (padNode) {
    ev.preventDefault();
    pressFx(padNode);
    padSet(padNode.getAttribute('data-pad'), true, ev.pointerId);
    padPressFx(padNode.getAttribute('data-pad'));
    return;
  }
  var node = findCmdNode(ev.target);
  if (node && GAME_CMDS[node.getAttribute('data-cmd')]) {
    ev.preventDefault();
    pressFx(node);
    vibrate(10);
    markCmdGuard(node, node.getAttribute('data-cmd'));
    runCmd(node);
  }
});
document.addEventListener('pointermove', function (ev) {
  var rec = S.discPointers[ev.pointerId];
  if (rec) discApply(ev.pointerId, discBits(rec.node, ev.clientX, ev.clientY));
});
function padRelease(ev) {
  discUp(ev.pointerId);
  var bit = S.padPointers[ev.pointerId];
  if (bit) padSet(bit, false, ev.pointerId);
  clearPadFx();
}
document.addEventListener('pointerup', padRelease);
document.addEventListener('pointercancel', padRelease);
window.addEventListener('blur', function () {
  S.padPointers = {};
  S.discPointers = {};
  var changed = false;
  for (var k in S.padState) if (S.padState[k]) { S.padState[k] = false; changed = true; }
  if (changed) sendPad();
  paintDiscs();
});
// Fallbacks for engines without Pointer Events (older browsers and
// in-app webviews such as Zalo/Facebook): without these, the gamepad
// would be completely dead there and gameplay buttons would fall back
// to fragile clicks. Registered ONLY when Pointer Events are missing,
// so the two input stacks can never double-fire; the cmdGuard above
// additionally swallows any emulated click that still gets through.
if (!window.PointerEvent) {
  document.addEventListener('touchstart', function (ev) {
    for (var i = 0; i < ev.changedTouches.length; i++) {
      var t = ev.changedTouches[i];
      var discNode = findDiscNode(t.target);
      if (discNode) {
        ev.preventDefault();
        discDown('t' + t.identifier, discNode, t.clientX, t.clientY);
        continue;
      }
      var padNode = findPadNode(t.target);
      if (padNode) {
        ev.preventDefault();
        pressFx(padNode);
        padSet(padNode.getAttribute('data-pad'), true, 't' + t.identifier);
        padPressFx(padNode.getAttribute('data-pad'));
        continue;
      }
      var node = findCmdNode(t.target);
      if (node && GAME_CMDS[node.getAttribute('data-cmd')]) {
        ev.preventDefault();
        pressFx(node);
        vibrate(10);
        markCmdGuard(node, node.getAttribute('data-cmd'));
        runCmd(node);
      }
    }
  }, { passive: false });
  document.addEventListener('touchmove', function (ev) {
    for (var i = 0; i < ev.changedTouches.length; i++) {
      var t = ev.changedTouches[i];
      var rec = S.discPointers['t' + t.identifier];
      if (rec) { ev.preventDefault(); discApply('t' + t.identifier, discBits(rec.node, t.clientX, t.clientY)); }
    }
  }, { passive: false });
  function touchEnd(ev) {
    for (var i = 0; i < ev.changedTouches.length; i++) {
      var pid = 't' + ev.changedTouches[i].identifier;
      discUp(pid);
      var bit = S.padPointers[pid];
      if (bit) padSet(bit, false, pid);
    }
    clearPadFx();
  }
  document.addEventListener('touchend', touchEnd);
  document.addEventListener('touchcancel', touchEnd);
  document.addEventListener('mousedown', function (ev) {
    var discNode = findDiscNode(ev.target);
    if (discNode) {
      ev.preventDefault();
      discDown('mouse', discNode, ev.clientX, ev.clientY);
      return;
    }
    var padNode = findPadNode(ev.target);
    if (padNode) {
      pressFx(padNode);
      padSet(padNode.getAttribute('data-pad'), true, 'mouse');
      padPressFx(padNode.getAttribute('data-pad'));
      return;
    }
    var node = findCmdNode(ev.target);
    if (node && GAME_CMDS[node.getAttribute('data-cmd')]) {
      pressFx(node);
      markCmdGuard(node, node.getAttribute('data-cmd'));
      runCmd(node);
    }
  });
  document.addEventListener('mousemove', function (ev) {
    var rec = S.discPointers.mouse;
    if (rec) discApply('mouse', discBits(rec.node, ev.clientX, ev.clientY));
  });
  document.addEventListener('mouseup', function () {
    discUp('mouse');
    if (S.padPointers.mouse) padSet(S.padPointers.mouse, false, 'mouse');
    clearPadFx();
  });
}
// ---------------------------------------------------------------------
// Player-page keyboard (role 'player', this device's own keyboard):
// a player alone on their own computer needs NO configuration — the
// WASD set and the arrow set are both live at once (schemes 0 and 1
// in LK_SCHEMES below share no key codes), and the merged result
// drives the player's own seat through the ordinary pad machinery.
// Merge design: the keyboard is one more input source riding padSet
// under the synthetic pointer id 'kb:<bit>', exactly like each disc
// direction does, so the sent pad state is the OR of the touch
// claims and the keyboard claims — releasing a key never clears a
// bit a finger still holds, and lifting a finger never clears a bit
// a key still holds. Two physical keys can map to one bit (KeyW and
// ArrowUp are both 'u'); KB_DOWN tracks keys, and a bit only counts
// as keyboard-held while at least one of its keys is down. The
// page's own blur handler (registered with the touch stack) already
// zeroes padState + padPointers; this engine additionally forgets
// which keys were down so a later keyup cannot resurrect a bit.
// Discrete presses reuse the exact payloads the on-screen buttons
// send through act() (see runCmd: answer / symbol / tap / roll),
// including their answer-once gating on the view's mine field.
// The host page is untouched — the multi-seat engine below owns it.
// ---------------------------------------------------------------------
var KB_MAP = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyF: 'a', Comma: 'a', KeyG: 'b', Period: 'b', KeyQ: 'x', KeyM: 'x', KeyE: 'y', Slash: 'y' };
var KB_BITS = ['u', 'd', 'l', 'r', 'a', 'b', 'x', 'y'];
var KB_DOWN = {};
function pkActive() {
  var v = S.view;
  return (S.role === 'player' || S.hostPlayer) && !!v && v.phase === 'playing' && !!v.game;
}
function kbBitHeld(bit) {
  for (var c in KB_DOWN) if (KB_DOWN[c] === bit) return true;
  return false;
}
function kbSync(bit) {
  var on = kbBitHeld(bit);
  var claimed = S.padPointers['kb:' + bit] === bit;
  if (on !== claimed) padSet(bit, on, 'kb:' + bit);
}
function pkTranslate(bit) {
  var v = S.view; var g = v && (S.hostPlayer ? v.myView : v.game); if (!g) return;
  var ci = bit === 'a' ? 0 : bit === 'b' ? 1 : bit === 'x' ? 2 : bit === 'y' ? 3 : -1;
  if (ci < 0) return;
  if (g.id === 'do-vui' && g.phase === 'question') { if (g.mine == null) { sfxTap(); act({ action: 'answer', choice: ci }); } }
  else if (g.id === 'cheo-thuyen' && g.phase === 'row') { if (bit === 'a') { sfxTap(); act({ action: 'tap' }); } }
  else if (g.id === 'ca-ngua' && g.phase === 'roll') { if (bit === 'a' && g.myTurn) { sfxTap(); act({ action: 'roll' }); } }
}
window.addEventListener('keydown', function (ev) {
  if (!pkActive()) return;
  var t = ev.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
  var bit = KB_MAP[ev.code]; if (!bit) return;
  ev.preventDefault();
  var was = kbBitHeld(bit);
  KB_DOWN[ev.code] = bit;
  if (!was) { kbSync(bit); if (!ev.repeat) pkTranslate(bit); }
});
window.addEventListener('keyup', function (ev) {
  var bit = KB_MAP[ev.code]; if (!bit) return;
  if (!KB_DOWN[ev.code]) return;
  delete KB_DOWN[ev.code];
  if (pkActive()) ev.preventDefault();
  if (!kbBitHeld(bit)) kbSync(bit);
});
window.addEventListener('blur', function () {
  if (!Object.keys(KB_DOWN).length) return;
  KB_DOWN = {};
  for (var ki = 0; ki < KB_BITS.length; ki++) kbSync(KB_BITS[ki]);
});
// ---------------------------------------------------------------------
// Local keyboard mode (host screen only): up to four players play on
// THIS screen, each with their own keyboard scheme — no phone needed.
// The server marks those seats local:true; the host view carries
// locals (seat -> scheme, every phase) and, during a game,
// localViews (each local seat's own player view — their secret
// question / wolf role / legal moves — because this screen IS that
// player's screen). Input relays back as host actions with forSeat.
// Panels are display-only overlays inside #localpanels, a fixed
// container appended to <body> (outside #app, whose innerHTML render()
// rebuilds): peek + cursor state lives in LK keyed by seat, never in
// the DOM, so repaints cannot lose it. Nothing here runs for the
// phone role. NOTE (brief conflict, resolved): in Kẻ Giả Mạo the Y key
// is both "hold to peek at your question" and "answer 4" — a quick TAP
// of Y answers 4, a HOLD (>= 300ms) only peeks, so the question can
// always be read before deciding.
// ---------------------------------------------------------------------
var LK_SCHEMES = [
  { name: 'WASD', u: 'KeyW', d: 'KeyS', l: 'KeyA', r: 'KeyD', a: 'KeyF', b: 'KeyG', x: 'KeyQ', y: 'KeyE' },
  { name: 'Mũi tên', u: 'ArrowUp', d: 'ArrowDown', l: 'ArrowLeft', r: 'ArrowRight', a: 'KeyX', b: 'KeyZ', x: 'KeyC', y: 'KeyV' },
  { name: 'Numpad', u: 'Numpad8', d: 'Numpad5', l: 'Numpad4', r: 'Numpad6', a: 'Numpad0', b: 'NumpadEnter', x: 'Numpad7', y: 'Numpad9' },
  { name: 'IJKL', u: 'KeyI', d: 'KeyK', l: 'KeyJ', r: 'KeyL', a: 'KeyO', b: 'KeyP', x: 'KeyU', y: 'Semicolon' }
];
var LK_SCHEME_SUMMARY = ['WASD: di chuyển · F G Q E: các nút hành động', 'Mũi tên: di chuyển · X Z C V: các nút hành động', 'Numpad 8/5/4/6: di chuyển · 0 Enter 7 9: các nút hành động', 'IJKL: di chuyển · O P U ;: các nút hành động'];
// Physical key labels per scheme, for speaking to a seat in its OWN
// keys. The GUIDE kb strings are written in pad language (D-Pad /
// A / B / X / Y / arrows); lkTranslateKb rewrites them for one seat's
// scheme in a SINGLE pass (Round 48 lesson: chained passes re-process
// their own output — for the WASD scheme the left key IS the letter A,
// so a replacement must never be re-scanned).
var LK_KEY_LABELS = [
  { move: 'WASD', u: 'W', d: 'S', l: 'A', r: 'D', a: 'F', b: 'G', x: 'Q', y: 'E' },
  { move: 'Mũi tên', u: '↑', d: '↓', l: '←', r: '→', a: 'X', b: 'Z', x: 'C', y: 'V' },
  { move: 'Numpad', u: '8', d: '5', l: '4', r: '6', a: '0', b: 'Enter', x: '7', y: '9' },
  { move: 'IJKL', u: 'I', d: 'K', l: 'J', r: 'L', a: 'O', b: 'P', x: 'U', y: ';' }
];
function lkTranslateKb(text, scheme) {
  var L = LK_KEY_LABELS[scheme || 0] || LK_KEY_LABELS[0];
  var map = { 'D-Pad': L.move, A: L.a, B: L.b, X: L.x, Y: L.y };
  map['↑'] = L.u; map['↓'] = L.d; map['←'] = L.l; map['→'] = L.r; map['◀'] = L.l; map['▶'] = L.r;
  map['↑↓'] = L.u + '/' + L.d; map['↓↑'] = L.u + '/' + L.d; map['←→'] = L.l + '/' + L.r; map['→←'] = L.l + '/' + L.r;
  return String(text || '').replace(/(D-Pad|↑↓|↓↑|←→|→←|↑|↓|←|→|◀|▶|[ABXY])(?![A-Za-z0-9À-ỹ])/g, function (m) { return map[m] || m; });
}
// The instruction line for ONE seat in ONE game, in that seat's own
// physical keys — used on the pre-game guide card and inside the
// seat's own panel during the match, so the line a player reads is
// the line their fingers can press.
function lkSeatKb(gid, seat, v, schemeOverride) {
  var gd = GUIDE[gid]; if (!gd || !gd.kb) return '';
  var scheme = schemeOverride != null ? schemeOverride : 0;
  if (schemeOverride == null) (v.locals || []).forEach(function (lc) { if (lc.seat === seat) scheme = lc.scheme || 0; });
  if (gid === 'chung-mot-than' && v.game && v.game.owners) {
    var L = LK_KEY_LABELS[scheme] || LK_KEY_LABELS[0];
    var names = { u: '▲ Lên', d: '▼ Xuống', l: '◀ Trái', r: '▶ Phải' };
    var mine = [];
    for (var d in v.game.owners) if (v.game.owners[d] === seat) mine.push(names[d] + ' = ' + L[d]);
    if (mine.length) return 'Chân của bạn: ' + mine.join(' · ');
  }
  return lkTranslateKb(gd.kb, scheme);
}
var LK_BITS = ['u', 'd', 'l', 'r', 'a', 'b', 'x', 'y'];
var LK_PAD_GAMES = { 'day-ra': 1, 'ne-dan': 1, 'cuop-sao': 1, 'giu-vuong-mien': 1, 'chung-mot-than': 1, 'day-hop': 1, 'xe-tank': 1, 'dat-bom': 1, 'thu-thanh': 1, 'nguoi-que': 1, 'den-lua-nuoc': 1, 'da-bong': 1, 'ech-op': 1, 'can-goc': 1 };
var LK = {};
function lkState(seat) {
  if (!LK[seat]) LK[seat] = { pad: { u: false, d: false, l: false, r: false, a: false, b: false, x: false, y: false }, peek: false, yAt: 0, cur: 0, sig: '' };
  return LK[seat];
}
function lkActive() {
  var v = S.view;
  return S.role === 'host' && !!v && v.phase === 'playing' && !!v.game && !!v.locals && v.locals.length > 0;
}
function lkFind(code) {
  var v = S.view; if (!v || !v.locals) return null;
  for (var i = 0; i < v.locals.length; i++) {
    var sc = LK_SCHEMES[v.locals[i].scheme || 0]; if (!sc) continue;
    for (var b = 0; b < LK_BITS.length; b++) if (sc[LK_BITS[b]] === code) return { seat: v.locals[i].seat, bit: LK_BITS[b] };
  }
  return null;
}
function lkPlayerName(v, seat) { var p = playerOf(v, seat); return p ? p.name : ''; }
// One-shot helper for the home screen's "play by keyboard" create:
// once the freshly created room's lobby view lands, sit the host
// down in the first free keyboard seat automatically.
function hostKbAutoSeat(v) {
  if (!S.hostKb || S.role !== 'host' || !v || v.phase !== 'lobby') return;
  S.hostKb = false;
  for (var hl = 0; hl < v.players.length; hl++) if (v.players[hl].local) return;
  for (var ks2 = 2; ks2 <= 12; ks2++) if (!playerOf(v, ks2)) { act({ action: 'addLocal', seat: ks2 }); return; }
}
function sendLocalPad(seat) {
  // Mirror of sendPad() for a local seat: WS bare object when the live
  // channel is open, else the HTTP tiny-ack path; replies are ignored.
  var st = LK[seat]; if (!st || !S.code) return;
  if (S.parked && !S.localActive) return; // Round 92: parked host tab — no relay leaves this page
  if (S.localActive && L.room) {
    var E = window.__NP_ENGINE;
    for (var pi = 0; pi < L.room.players.length; pi++) { var pl = L.room.players[pi]; if (pl.seat === seat) { try { E.playerAction(L.room, pl, { action: 'pad', pad: st.pad }); } catch (e) {} break; } }
    // Round 97: a pad landing mid-tick can move the sim NOW (the
    // engine's onset nudge applies a fraction of a step at once),
    // but until now nothing published that state until the next
    // tick's apply — the press answered up to a full tick late on
    // screen even though the engine had already moved. Publish
    // immediately: the fresh anchor lands in this frame's render,
    // and the interpolation window simply starts from it. Cost is
    // one buildView per key event (human rate, and key auto-repeat
    // is still two orders below the tick rate).
    // Round 99: the publish respects the shared 50 ms apply clock —
    // at the 60 Hz sim rate a held key's auto-repeat (~30/s) would
    // otherwise re-drive the full view pipeline between capped
    // applies; the playerAction above has already landed the nudge
    // in the mirror, and the next capped apply publishes it.
    if (L.room.phase === 'playing' && Date.now() - (L._applyAt || 0) >= 50) localApply();
    return;
  }
  if (wsOpen() && !wsStale()) { try { wsConn.send(JSON.stringify({ action: 'pad', forSeat: seat, pad: st.pad })); padHttpDrop('L' + seat); return; } catch (e) {} }
  padHttpSend('L' + seat, '/api/rooms/' + S.code + '/action', { role: 'host', token: S.token, action: 'pad', forSeat: seat }, st.pad);
}
function localAct(seat, body) {
  // act() for a local seat: stamps host credentials + forSeat and
  // applies the returned host view. Deliberately NOT act() itself:
  // act() clears the session when an error contains 'không hợp lệ',
  // and a mistimed local press (e.g. a symbol sent a frame after the
  // phase turned) must never kick the big screen out of its own room.
  if (S.localActive) {
    body.forSeat = seat;
    var lerr2 = null;
    try { lerr2 = localDispatch(body); } catch (e) { lerr2 = null; }
    if (lerr2) toast(lerr2);
    return;
  }
  body.role = 'host'; body.token = S.token; body.forSeat = seat;
  api('/api/rooms/' + S.code + '/action', body, function (v) {
    if (v && v.ok && !viewStale(v)) { S.view = v; noteServerTime(v.serverNow); S.sig = ''; noteOk(); render(); }
    else if (v && v.error) toast(v.error);
  });
}
function lkOptions(v, seat) {
  // The seat's current pick list, or null. Options carry ready-to-send
  // action bodies (localAct stamps forSeat). Building the list also
  // owns cursor housekeeping: a changed signature (game + phase +
  // option actions) resets the cursor to the first row.
  var g = v.game; if (!g || !v.localViews) return null;
  var lv = v.localViews[seat]; if (!lv) return null;
  var opts = null;
  function aliveOthers() {
    var out = [];
    for (var i = 0; i < v.players.length; i++) { var p = v.players[i]; if (p.seat !== seat && g.aliveMap && g.aliveMap[p.seat]) out.push(p); }
    return out;
  }
  if (g.id === 'ma-soi' && lv.myAlive) {
    if (g.phase === 'night') {
      if (lv.myRole === 'soi' && lv.myWolfVote == null) {
        opts = aliveOthers().map(function (p) { return { label: esc(p.name) + ((lv.wolfTeam || []).indexOf(p.seat) >= 0 ? ' 🐺 đồng đội' : ''), act: { action: 'wolfVote', seat: p.seat } }; });
      } else if (lv.myRole === 'bao-ve' && lv.myGuardPick == null) {
        opts = [];
        for (var gi = 0; gi < v.players.length; gi++) { var gp = v.players[gi]; if (!g.aliveMap || !g.aliveMap[gp.seat]) continue; if (gp.seat === lv.myGuardLast) continue; opts.push({ label: esc(gp.name) + (gp.seat === seat ? ' (bạn)' : ''), act: { action: 'wolfGuard', seat: gp.seat } }); }
      } else if (lv.myRole === 'tien-tri' && lv.mySeerPick == null) {
        opts = aliveOthers().map(function (p) { return { label: esc(p.name), act: { action: 'wolfSeer', seat: p.seat } }; });
      } else if (lv.myRole === 'phu-thuy' && !lv.myWitchDone && lv.wolvesIn) {
        opts = [];
        if (lv.myVictim && (lv.mySaveLeft || 0) > 0) opts.push({ label: '⚗️ Cứu ' + esc(lkPlayerName(v, lv.myVictim)) + (lv.myWitchSave ? ' ✓ đang chọn' : ''), act: { action: 'wolfWitch', save: true } });
        if ((lv.myPoisonLeft || 0) > 0) {
          var ao = aliveOthers();
          for (var pi = 0; pi < ao.length; pi++) opts.push({ label: '☠️ Độc: ' + esc(ao[pi].name) + (lv.myWitchPoison === ao[pi].seat ? ' ✓ đang chọn' : ''), act: { action: 'wolfWitch', poison: ao[pi].seat } });
        }
        opts.push({ label: '✔ Xong — đi ngủ', act: { action: 'wolfWitch', done: true } });
      }
    } else if (g.phase === 'vote' && !(g.voted && g.voted[seat])) {
      opts = aliveOthers().map(function (p) { return { label: esc(p.name), act: { action: 'vote', seat: p.seat } }; });
    }
  } else if (g.id === 'ca-ngua' && g.phase === 'pick' && lv.myTurn && lv.myLegal && lv.myLegal.length) {
    opts = lv.myLegal.map(function (e) { return { label: '🐴 Ngựa ' + (e.horse + 1) + ' · ' + esc(e.hint), act: { action: 'move', horse: e.horse } }; });
  }
  if (!opts || !opts.length) return null;
  var sig = g.id + '|' + g.phase + '|' + opts.map(function (o) { return JSON.stringify(o.act); }).join(',');
  var st = lkState(seat);
  if (st.sig !== sig) { st.sig = sig; st.cur = 0; }
  if (st.cur >= opts.length) st.cur = opts.length - 1;
  if (st.cur < 0) st.cur = 0;
  return { options: opts };
}
function lkPickHTML(v, seat) {
  var got = lkOptions(v, seat);
  if (!got) return '';
  var st = lkState(seat);
  var h = '<div class="lplist">';
  for (var i = 0; i < got.options.length; i++) h += '<div class="lprow' + (i === st.cur ? ' cur' : '') + '">' + got.options[i].label + '</div>';
  h += '</div><div class="lpfoot">Phím lên/xuống: chọn · phím A: xác nhận</div>';
  return h;
}
// Tiến Lên local panel state: the seat's card selection + cursor,
// kept in LK (outside the rendered HTML) and reset whenever the hand
// signature changes — the same discipline as the phone's S.tlSel.
function lkTlSync(seat, lv) {
  var st = lkState(seat);
  var hand = (lv && lv.myHand) || [];
  var sig = hand.join(',');
  if (st.tlSig !== sig) { st.tlSig = sig; st.tlSel = []; st.tlCur = 0; }
  if (!st.tlSel) st.tlSel = [];
  if (st.tlCur == null || st.tlCur < 0) st.tlCur = 0;
  if (st.tlCur >= hand.length) st.tlCur = Math.max(0, hand.length - 1);
  return hand;
}
function lkTienLenKey(seat, bit, fresh, repeat) {
  var v = S.view; var g = v && v.game;
  if (!g || g.id !== 'tien-len' || g.phase !== 'cards') return false;
  var lv = (v.localViews || {})[seat]; if (!lv) return false;
  var st = lkState(seat);
  var hand = lkTlSync(seat, lv);
  if (bit === 'l' || bit === 'r') {
    if (hand.length) {
      var nc = Math.max(0, Math.min(hand.length - 1, st.tlCur + (bit === 'l' ? -1 : 1)));
      if (nc !== st.tlCur) { st.tlCur = nc; renderLocalPanels(); }
    }
    return true;
  }
  if (!fresh || repeat) return true;
  if (bit === 'a') {
    if (hand.length) {
      var cid = hand[st.tlCur];
      var ix = st.tlSel.indexOf(cid);
      if (ix >= 0) st.tlSel.splice(ix, 1); else st.tlSel.push(cid);
      renderLocalPanels();
    }
    return true;
  }
  if (bit === 'b') {
    if (st.tlSel.length) localAct(seat, { action: 'play', cards: st.tlSel.slice() });
    return true;
  }
  if (bit === 'x') { localAct(seat, { action: 'pass' }); return true; }
  if (bit === 'u' || bit === 'd' || bit === 'y') return true;
  return false;
}
function lkPanelBody(v, seat) {
  var g = v.game; var lv = (v.localViews || {})[seat] || {}; var st = lkState(seat);
  if (g.phase === 'countdown') { var ckb = lkSeatKb(g.id, seat, v); return '<div class="lpline">⏳ Chuẩn bị…</div>' + (ckb ? '<div class="lpline">' + esc(ckb) + '</div>' : ''); }
  if (g.id === 'ma-soi') {
    if (lv.myAlive === false) return '<div class="lpline">💀 Bạn đã chết — theo dõi trên TV</div>';
    var mh = '';
    if (lv.myRole) {
      if (st.peek) {
        mh += '<div class="lpsecret">Vai của bạn: <b>' + (WOLF_ROLE_NAMES[lv.myRole] || '') + '</b>' + (WOLF_ART[lv.myRole] ? '<img class="wolfportrait sm" alt="" src="' + ART + WOLF_ART[lv.myRole] + '.webp" onerror="this.remove()">' : '');
        if (lv.myRole === 'soi' && lv.wolfTeam) mh += '<div>Bầy sói: ' + lv.wolfTeam.map(function (s2) { return esc(lkPlayerName(v, s2)); }).join(', ') + '</div>';
        if (lv.myRole === 'tien-tri' && lv.mySeerNotes && lv.mySeerNotes.length) mh += '<div>Sổ tay: ' + lv.mySeerNotes.map(function (n2) { return esc(lkPlayerName(v, n2.seat)) + (n2.wolf ? ' 🐺' : ' ✅'); }).join(' · ') + '</div>';
        mh += '</div>';
      } else mh += '<div class="lpline">🔒 Giữ phím Y để xem vai trò</div>';
    }
    if (g.phase === 'night' && lv.myAlive) {
      if (lv.myRole === 'soi') mh += (lv.myWolfVote != null) ? '<div class="lpline">✅ Đã chọn con mồi: ' + esc(lkPlayerName(v, lv.myWolfVote)) + '</div>' : '<div class="lpline">🐺 Chọn con mồi đêm nay:</div>' + lkPickHTML(v, seat);
      else if (lv.myRole === 'bao-ve') mh += (lv.myGuardPick != null) ? '<div class="lpline">🛡️ Đang bảo vệ: ' + esc(lkPlayerName(v, lv.myGuardPick)) + '</div>' : '<div class="lpline">🛡️ Đêm nay bạn bảo vệ ai?</div>' + lkPickHTML(v, seat);
      else if (lv.myRole === 'tien-tri') {
        if (lv.mySeerPick != null) { var seen1 = (lv.mySeerNotes || []).filter(function (n3) { return n3.seat === lv.mySeerPick; })[0]; mh += '<div class="lpline">🔮 ' + esc(lkPlayerName(v, lv.mySeerPick)) + (seen1 && seen1.wolf ? ' LÀ SÓI! 🐺' : ' là dân lành ✅') + '</div>'; }
        else mh += '<div class="lpline">🔮 Đêm nay bạn soi ai?</div>' + lkPickHTML(v, seat);
      } else if (lv.myRole === 'phu-thuy') {
        if (lv.myWitchDone) mh += '<div class="lpline">🌙 Đã quyết định xong — đi ngủ thôi!</div>';
        else if (!lv.wolvesIn) mh += '<div class="lpline">🌙 Đợi bầy sói chọn xong con mồi…</div>';
        else mh += '<div class="lpline">Con mồi của sói: ' + (lv.myVictim ? esc(lkPlayerName(v, lv.myVictim)) : '—') + ' · ⚗️ cứu ×' + (lv.mySaveLeft || 0) + ' · ☠️ độc ×' + (lv.myPoisonLeft || 0) + '</div>' + lkPickHTML(v, seat);
      } else if (lv.myRole === 'dan') mh += '<div class="lpline">😴 Bạn là dân làng — ngủ ngon, đợi trời sáng…</div>';
    } else if (g.phase === 'vote' && lv.myAlive) {
      if (g.voted && g.voted[seat]) mh += '<div class="lpline">✅ Đã bỏ phiếu! Đợi kết quả…</div>';
      else mh += '<div class="lpline">⚖️ Treo cổ ai? Chọn người bạn nghi là sói:</div>' + lkPickHTML(v, seat);
    } else if (g.phase === 'discuss') {
      mh += '<div class="lpline">🗣️ Bàn luận: ai là sói? Gõ ngay tại đây:</div><div class="lkchatrow"><input type="text" class="lkchat" data-seat="' + seat + '" maxlength="60" placeholder="Nói gì đó…"><button class="btn small blue" data-cmd="lkChatSend" data-seat="' + seat + '">Gửi</button></div>';
    }
    return mh;
  }
  if (g.id === 'ca-ngua') {
    if (g.phase === 'roll') return lv.myTurn ? '<div class="lpline">🎲 Lượt của bạn — nhấn phím A để thảy xúc xắc!</div>' : '';
    if (g.phase === 'pick') {
      if (!lv.myTurn) return '';
      return '<div class="lpline">🎲 Bạn thảy được ' + (g.dice || '') + ' chấm — chọn ngựa để đi:</div>' + lkPickHTML(v, seat);
    }
    return '';
  }
  if (g.id === 'tien-len') {
    if (g.phase === 'tlWin') {
      var winL = g.winner ? playerOf(v, g.winner) : null;
      return '<div class="lpline">🏆 ' + esc(winL ? winL.name : '') + ' thắng Tiến Lên!' + (lv.myRank ? ' Bạn về hạng ' + lv.myRank + '.' : '') + '</div>';
    }
    if (g.phase !== 'cards') return '';
    if (lv.myRank) return '<div class="lpline">🏆 Bạn đã hết bài — về hạng ' + lv.myRank + '! Xem TV đợi kết quả…</div>';
    var handL = lkTlSync(seat, lv);
    var stl = lkState(seat);
    var th = '';
    // Round 62 (user: "cho nút chuột bấm cho dễ"): the hand chips are
    // real buttons — a mouse click (or a tap, on a touch screen)
    // toggles the same st.tlSel the keyboard cursor drives, and the
    // action row below plays/passes with the mouse too. Keyboard
    // play (cursor + A/B/X) keeps working alongside.
    th += '<div class="tlhand">';
    for (var tci = 0; tci < handL.length; tci++) {
      var tcd = handL[tci];
      th += '<button class="tlp' + (tlCardRed(tcd) ? ' red' : '') + (stl.tlSel.indexOf(tcd) >= 0 ? ' sel' : '') + (tci === stl.tlCur ? ' cur' : '') + '" data-cmd="lkTlCard" data-seat="' + seat + '" data-i="' + tcd + '">' + tlCardLabel(tcd) + '</button>';
    }
    th += '</div>';
    if (lv.myTurn) {
      th += '<div class="lpline">' + (g.table ? '⚔️ Lượt của bạn — đã chọn ' + stl.tlSel.length + ' lá để chặn' : '👑 Bạn cầm cái — đã chọn ' + stl.tlSel.length + ' lá') + (lv.mustInclude3 ? ' · <b>phải có lá 3♠!</b>' : '') + '</div>';
      th += '<div class="tlbtns"><button class="btn small green" data-cmd="lkTlPlay" data-seat="' + seat + '"' + (stl.tlSel.length ? '' : ' disabled style="opacity:.45"') + '>Đánh (' + stl.tlSel.length + ')</button>'
        + (g.table && !lv.myPassed ? '<button class="btn small orange" data-cmd="lkTlPass" data-seat="' + seat + '">Bỏ lượt</button>' : '')
        + (stl.tlSel.length ? '<button class="btn small ghost" data-cmd="lkTlClear" data-seat="' + seat + '">Bỏ chọn</button>' : '')
        + '</div>';
    } else if (lv.myPassed) {
      th += '<div class="lpline">✋ Bạn đã bỏ lượt vòng này — đợi vòng mới…</div>';
    } else {
      var tnL = g.turn ? playerOf(v, g.turn) : null;
      th += '<div class="lpline">Đợi lượt… (đang là lượt của ' + esc(tnL ? tnL.name : '') + ')</div>';
    }
    th += '<div class="lpfoot">Chạm/click lá để chọn · hoặc ◀▶ + phím A · B đánh · X bỏ lượt</div>';
    return th;
  }
  if (g.id === 'can-goc') {
    var mc62 = lv.myCannon;
    if (!mc62 || !mc62.alive) return '<div class="lpline">💥 Pháo của bạn đã bị phá huỷ — xem TV đợi kết quả…</div>';
    if (g.phase === 'shell' || g.phase === 'boom') return '<div class="lpline">💥 Đạn đang bay…</div>';
    if (g.phase !== 'aim') return '';
    if (!lv.myTurn) {
      var tnC = g.turn ? playerOf(v, g.turn) : null;
      return '<div class="lpline">Đợi lượt… (đang là lượt của ' + esc(tnC ? tnC.name : '') + ')</div><div class="lpline">Pháo của bạn: ❤️ ' + mc62.hp + '/100 · Góc ' + mc62.angle + '° · Lực ' + mc62.power + '</div>';
    }
    // My turn (Round 62, Gunny-style direct controls): steppers for
    // angle and power (±1 and ±5), weapon chips, a flip button and
    // a big fire button — all clickable/tappable in the seat's own
    // panel. The keyboard sweep and mouse aim keep working.
    var W62 = { std: '🔘 Thường', cluster: '✳️ Chùm', dig: '⛏️ Đào', dirt: '⛰️ Đất', mega: '☄️ KHỦNG' };
    var wsel62 = lv.myWeapon || 'std'; var wammo62 = lv.myAmmo || {};
    var ch62 = '<div class="lpline">🎯 Lượt của bạn! 🌬️ Gió: ' + (!g.wind ? 'không gió' : (g.wind > 0 ? '→ ' + g.wind : '← ' + (-g.wind))) + '</div>';
    ch62 += '<div class="lpline" style="font-size:19px">Góc <b>' + mc62.angle + '°</b> · Lực <b>' + mc62.power + '</b> · Hướng ' + (mc62.face > 0 ? '▶' : '◀') + '</div>';
    ch62 += '<div class="aimrow"><span class="alab">Góc</span>'
      + '<button class="aimbtn" data-cmd="lkAim" data-seat="' + seat + '" data-da="-5">−5</button>'
      + '<button class="aimbtn" data-cmd="lkAim" data-seat="' + seat + '" data-da="-1">−1</button>'
      + '<button class="aimbtn" data-cmd="lkAim" data-seat="' + seat + '" data-da="1">+1</button>'
      + '<button class="aimbtn" data-cmd="lkAim" data-seat="' + seat + '" data-da="5">+5</button></div>';
    ch62 += '<div class="aimrow"><span class="alab">Lực</span>'
      + '<button class="aimbtn" data-cmd="lkAim" data-seat="' + seat + '" data-dp="-5">−5</button>'
      + '<button class="aimbtn" data-cmd="lkAim" data-seat="' + seat + '" data-dp="-1">−1</button>'
      + '<button class="aimbtn" data-cmd="lkAim" data-seat="' + seat + '" data-dp="1">+1</button>'
      + '<button class="aimbtn" data-cmd="lkAim" data-seat="' + seat + '" data-dp="5">+5</button></div>';
    ch62 += '<div class="aimrow">';
    ['std', 'cluster', 'dig', 'dirt', 'mega'].forEach(function (wk) {
      var left62 = wk === 'std' ? '∞' : (wammo62[wk] || 0);
      ch62 += '<button class="aimbtn' + (wsel62 === wk ? ' sel' : '') + '" data-cmd="lkWeapon" data-seat="' + seat + '" data-w="' + wk + '"' + (left62 === 0 ? ' disabled' : '') + '>' + W62[wk] + (wk === 'std' ? '' : ' ×' + left62) + '</button>';
    });
    ch62 += '</div>';
    ch62 += '<div class="aimrow"><button class="aimbtn" data-cmd="lkFace" data-seat="' + seat + '">⇋ Đổi hướng</button><button class="aimbtn fire" data-cmd="lkFire" data-seat="' + seat + '">🔥 BẮN</button></div>';
    ch62 += '<div class="lpfoot">Kéo chuột trên sân để ngắm · đường chấm vàng là đường đạn</div>';
    return ch62;
  }
  if (g.id === 'do-vui') {
    if (g.phase === 'question') return '<div class="lpline">' + (lv.mine != null ? '✅ Đã trả lời — đợi kết quả…' : '⌨️ A/B/X/Y = chọn đáp án 1–4') + '</div>';
    return '';
  }
  if (g.id === 'cheo-thuyen' && g.phase === 'row') return '<div class="lpline">🚣 Phím A = chèo theo nhịp!</div>';
  // Pad games: the panel carries the seat's own instruction line
  // for this game, in this seat's physical keys. An earlier declutter
  // removed it as clutter and left the panel a bare name chip — the
  // user then could not find any instruction for their seat during
  // play at all (screenshots, 2026-12-02). One short line, always in
  // the seat's own corner, in the seat's own keys.
  if (LK_PAD_GAMES[g.id]) { var pkb = lkSeatKb(g.id, seat, v); return pkb ? '<div class="lpline">' + esc(pkb) + '</div>' : ''; }
  return '';
}
function lkKeyName(code) {
  if (!code) return '';
  if (code === 'ArrowUp') return '↑';
  if (code === 'ArrowDown') return '↓';
  if (code === 'ArrowLeft') return '←';
  if (code === 'ArrowRight') return '→';
  if (code.indexOf('Key') === 0) return code.slice(3);
  if (code.indexOf('Numpad') === 0) return 'Num ' + code.slice(6);
  if (code === 'Semicolon') return ';';
  if (code === 'Slash') return '/';
  if (code === 'Comma') return ',';
  if (code === 'Period') return '.';
  return code;
}
// Panel hints are written in pad language ("nhấn phím A") but a
// keyboard seat's action keys are NOT the letter keys of the same
// name (Round 44b, user screenshot: a WASD seat was told to press
// "phím A" — which is its LEFT key; its action key is F). Translate
// every "phím <button>" in the body to the seat's real key.
function lkLocalizeKeys(html, scheme) {
  var sc = LK_SCHEMES[scheme || 0] || LK_SCHEMES[0];
  var map = { A: lkKeyName(sc.a), B: lkKeyName(sc.b), X: lkKeyName(sc.x), Y: lkKeyName(sc.y) };
  // Round 48: SINGLE-PASS replacement. The old chained .split().join()
  // passes re-processed their own output: for the arrows scheme A maps
  // to X, so 'Phím A' became 'Phím X' and the later X pass rewrote it
  // again to 'Phím C' — the panel named the seat's X key where its A
  // key was meant (rowing/dice hints were unpressable as written).
  return html.replace(/A[/]B[/]X[/]Y|(phím |Phím )([ABXY])(?![A-Za-z0-9])/g, function (m, pre, b) {
    if (!pre) return map.A + '/' + map.B + '/' + map.X + '/' + map.Y;
    return pre + map[b];
  });
}
function lkPanelHTML(v, loc, idx) {
  var p = playerOf(v, loc.seat);
  var sc = LK_SCHEMES[loc.scheme || 0] || LK_SCHEMES[0];
  var h = '<div class="lpanel lp' + idx + (lkOptions(v, loc.seat) ? ' needpick' : '') + (v.game && v.game.id === 'tien-len' ? ' tlwide' : '') + '">';
  h += '<div class="lphead"><span class="lpdot" style="background:' + (COLORS[p ? p.color : 'blue'] || '#888888') + '"></span><b>' + esc(p ? p.name : '') + '</b><span class="lpscheme">' + esc(sc.name) + '</span></div>';
  h += lkLocalizeKeys(lkPanelBody(v, loc.seat), loc.scheme);
  return h + '</div>';
}
function renderLocalPanels() {
  var box = el('localpanels');
  if (!box) { box = document.createElement('div'); box.id = 'localpanels'; document.body.appendChild(box); }
  var v = S.view;
  // Scheme watch: a seat whose layout was just rotated in the lobby
  // (Đổi bộ phím) must not keep pad bits pressed under the OLD mapping
  // — drop its snapshot and push the cleared state before anything
  // else reads it. Runs in every phase because the rotation itself
  // happens in the lobby.
  if (S.role === 'host' && v && v.locals) {
    for (var swi = 0; swi < v.locals.length; swi++) {
      var swl = v.locals[swi]; var sws = LK[swl.seat]; if (!sws) continue;
      var swScheme = swl.scheme || 0;
      if (sws.schemeSeen === undefined) { sws.schemeSeen = swScheme; continue; }
      if (sws.schemeSeen !== swScheme) {
        sws.schemeSeen = swScheme;
        var swDirty = false;
        for (var swb = 0; swb < LK_BITS.length; swb++) if (sws.pad[LK_BITS[swb]]) { sws.pad[LK_BITS[swb]] = false; swDirty = true; }
        sws.peek = false;
        if (swDirty) sendLocalPad(swl.seat);
      }
    }
  }
  if (S.role !== 'host' || !v || v.phase !== 'playing' || !v.game || !v.locals || !v.locals.length) { if (S._panelH) { S._panelH = ''; box.innerHTML = ''; } return; }
  var h = '';
  for (var i = 0; i < v.locals.length && i < 4; i++) h += lkPanelHTML(v, v.locals[i], i);
  // Compare against the stored string, not box.innerHTML: reading
  // innerHTML back serializes the subtree on every 150 ms tick.
  if (S._panelH !== h) {
    var savedChat = {};
    var oldChats = box.querySelectorAll('.lkchat');
    for (var oc = 0; oc < oldChats.length; oc++) savedChat[oldChats[oc].getAttribute('data-seat')] = { val: oldChats[oc].value, foc: document.activeElement === oldChats[oc] };
    S._panelH = h; box.innerHTML = h;
    var newChats = box.querySelectorAll('.lkchat');
    for (var nc = 0; nc < newChats.length; nc++) { var sv = savedChat[newChats[nc].getAttribute('data-seat')]; if (sv) { newChats[nc].value = sv.val; if (sv.foc) newChats[nc].focus(); } }
  }
}
function lkTranslate(seat, bit) {
  var v = S.view; var g = v.game; if (!g) return;
  var lv = (v.localViews || {})[seat] || {};
  var ci = bit === 'a' ? 0 : bit === 'b' ? 1 : bit === 'x' ? 2 : bit === 'y' ? 3 : -1;
  if (g.id === 'do-vui' && g.phase === 'question') { if (ci >= 0 && lv.mine == null) localAct(seat, { action: 'answer', choice: ci }); }
  else if (g.id === 'cheo-thuyen' && g.phase === 'row') { if (bit === 'a') localAct(seat, { action: 'tap' }); }
  else if (g.id === 'ca-ngua' && g.phase === 'roll') { if (bit === 'a' && lv.myTurn) localAct(seat, { action: 'roll' }); }
}
window.addEventListener('keydown', function (ev) {
  if (!lkActive()) return;
  var t = ev.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
  var hit = lkFind(ev.code); if (!hit) return;
  ev.preventDefault();
  var seat = hit.seat, bit = hit.bit, st = lkState(seat);
  var fresh = !st.pad[bit];
  if (bit === 'y' && fresh) { st.peek = true; st.yAt = Date.now(); renderLocalPanels(); }
  // A visible pick list claims up/down (cursor, repeats welcome) and A
  // (confirm, fresh presses only); every other fresh press falls to
  // the per-game discrete translations. Pad state below tracks ALL
  // mapped keys regardless — the server ignores pads in list games.
  // Tiến Lên claims its own keys first (card cursor + toggle + play +
  // pass live in lkTienLenKey); its pick list is a hand of cards, not
  // an lkOptions list.
  var tlHandled = lkTienLenKey(seat, bit, fresh, ev.repeat);
  var opts = tlHandled ? null : lkOptions(S.view, seat);
  if (opts && (bit === 'u' || bit === 'd')) {
    if (fresh || ev.repeat) { st.cur = (st.cur + (bit === 'u' ? opts.options.length - 1 : 1)) % opts.options.length; renderLocalPanels(); }
  } else if (opts && bit === 'a') {
    if (fresh && !ev.repeat) { var o = opts.options[st.cur]; if (o) localAct(seat, o.act); }
  } else if (!tlHandled && fresh && !ev.repeat) {
    lkTranslate(seat, bit);
  }
  if (!st.pad[bit]) { st.pad[bit] = true; sendLocalPad(seat); }
});
window.addEventListener('keyup', function (ev) {
  if (S.role !== 'host') return;
  var hit = lkFind(ev.code); if (!hit) return;
  var seat = hit.seat, bit = hit.bit, st = lkState(seat);
  if (st.pad[bit]) { st.pad[bit] = false; sendLocalPad(seat); }
  if (bit === 'y' && st.peek) {
    st.peek = false;
    var v = S.view;
    renderLocalPanels();
  }
});
window.addEventListener('blur', function () {
  // Never leave a local pad bit stuck on the server when the TV window
  // loses focus mid-hold: clear every seat's snapshot and push it.
  for (var seat in LK) {
    var st = LK[seat]; var dirty = false;
    for (var b = 0; b < LK_BITS.length; b++) if (st.pad[LK_BITS[b]]) { st.pad[LK_BITS[b]] = false; dirty = true; }
    st.peek = false;
    if (dirty && S.role === 'host' && S.view && S.view.locals) sendLocalPad(+seat);
  }
  renderLocalPanels();
});
(function init() {
  var restored = false;
  try {
    var raw = sessionStorage.getItem('np_session');
    if (raw) { var s = JSON.parse(raw); if (s && s.code && s.token) { S.role = s.role; S.code = s.code; S.token = s.token; S.seat = s.seat; S.phoneMode = !!s.phoneMode; S.kbRoom = !!s.kbRoom; S.mixRoom = !!s.mixRoom; S.lastOkAt = Date.now(); restored = true; } }
  } catch (e) {}
  if (restored) {
    // Same-tab continuation: mirror the session into the durable
    // store (older builds only ever wrote sessionStorage) and
    // claim the seat for this instance — a duplicated tab that
    // restores later takes over cleanly instead of fighting.
    saveSession();
  } else {
    // Round 92 — THE PROBE (Kahoot's liveness layer): a durable
    // session exists but no live tab holds it (the tab died, the
    // browser restarted, the phone purged it). Ask the server
    // whether the seat is still ours BEFORE offering it back:
    // seat alive -> the home screen offers "Vào lại ghế của bạn ở
    // phòng XXXXXX"; room gone or seat gone -> the saved copy is
    // cleared quietly; a network failure keeps it for next time.
    try {
      var rawL = localStorage.getItem('np_session');
      if (rawL) {
        var sl = JSON.parse(rawL);
        if (sl && sl.code && sl.token && sl.role) {
          api('/api/rooms/' + sl.code + '/state?role=' + sl.role + '&token=' + encodeURIComponent(sl.token), null, function (v) {
            if (v && v.ok) {
              var nm = null, sc = null;
              if (sl.role === 'player' && sl.seat) { var pl = playerOf(v, sl.seat); if (pl) { nm = pl.name; sc = pl.liveScore; } }
              if (sl.role === 'spectator') { var idn = npIdentity(); nm = idn ? idn.name : null; }
              S.resumeOffer = { role: sl.role, code: sl.code, token: sl.token, seat: sl.seat || null, name: nm, score: sc, phoneMode: !!sl.phoneMode, kbRoom: !!sl.kbRoom, mixRoom: !!sl.mixRoom };
              if (!S.role) { S.sig = ''; render(); }
            } else if (v && !v.net) {
              try { localStorage.removeItem('np_session'); } catch (e) {}
            }
          });
        }
      }
    } catch (e) {}
  }
  wsEnsure();
  render();
  if (RAF_OK) requestAnimationFrame(rafLoop);
  window.addEventListener('resize', function () { S.fieldRect = null; });
  setInterval(poll, 800);
  setInterval(tick, 150);
  // Tick pump: while a game is playing, the host page drives the
  // server loop over the WebSocket every ~50 ms. The platform alarm
  // that normally drives the loop measured ~118 ms per cycle on the
  // user's own room (their ping is only 30 ms — the message path is
  // fast, the alarm path is not), so state arrived in ~118 ms lumps
  // and the world juddered at that rhythm in every game. Driving
  // the loop from inside the message handler restores a ~60 ms
  // cadence. The alarm stays armed as a backstop; advance() is
  // time-based, so pump + alarm together can never double-step
  // the simulation.
  try {
    if (localStorage.getItem('np_tilt') === '1' && !(typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function')) tiltStart(true);
  } catch (e) {}
  setInterval(function () {
    // Round 22: the pump drives the SERVER loop — in local mode the
    // server is not driving anything (S.view is the local view, but it
    // still reports phase 'playing'), so pumping here only spams the
    // socket mid local game. Gated off while local; resumes on its own
    // when the next server-path game starts.
    if (S.localActive) return;
    if (S.role !== 'host' || !S.view || S.view.phase !== 'playing' || !S.view.game) return;
    if (!wsOpen() || wsStale()) return;
    var nowP = Date.now();
    if (S._pumpAt && nowP - S._pumpAt < 30) return;
    if (S.lastStateAt && nowP - S.lastStateAt < 25) return;
    S._pumpAt = nowP;
    try { wsConn.send(JSON.stringify({ action: 'tick' })); } catch (e) {}
  }, 30);
  setInterval(function () {
    var v = S.view;
    if (v && v.game && ((v.phase === 'playing' && !wsAlive()) || (v.game.id === 'day-ra' && v.game.phase === 'arena') || (v.game.id === 'ne-dan' && v.game.phase === 'dodge') || (v.game.id === 'cuop-sao' && v.game.phase === 'steal') || (v.game.id === 'giu-vuong-mien' && v.game.phase === 'crown') || (v.game.id === 'chung-mot-than' && v.game.phase === 'shared') || (v.game.id === 'day-hop' && v.game.phase === 'box') || (v.game.id === 'cheo-thuyen' && v.game.phase === 'row') || (v.game.id === 'xe-tank' && v.game.phase === 'tank') || (v.game.id === 'dat-bom' && v.game.phase === 'bomber') || (v.game.id === 'thu-thanh' && v.game.phase === 'defend') || (v.game.id === 'nguoi-que' && v.game.phase === 'fight') || (v.game.id === 'den-lua-nuoc' && v.game.phase === 'temple') || (v.game.id === 'da-bong' && (v.game.phase === 'soccer' || v.game.phase === 'goal')) || (v.game.id === 'ech-op' && (v.game.phase === 'frog' || v.game.phase === 'frogClear')) || (v.game.id === 'can-goc' && (v.game.phase === 'shell' || v.game.phase === 'boom')))) { if (!wsOpen() || wsStale()) poll(); }
  }, 120);
})();
</script>
</body>
</html>`;

