// DERBY DAY main loop: completeness depth feel look structure — big readable PRESS CROSS HEADER OFFSIDE READ IT pills, cross-to-header duel, broadcast framing, deterministic screenshot scenes.
// Key declarations: seededRng, setupShotScene, drawDuelAura, drawBigPill, stepGame, drawGame, boot.
"use strict";
var DD = window.DD || (window.DD = {});

function seededRng(seed) {
  var s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeState() {
  return {
    rng: seededRng(20261207),
    time: 0, clock: 0, duration: 180,
    sol: [], nor: [], ball: null, controlled: null,
    score: { SOL: 0, NOR: 0 }, stats: newStats(),
    phase: "play", goalBanner: 0, goalT: 0, goalSide: "SOL",
    saveFlash: 0, foulFlash: 0, charge: 0, shot: null,
    penalties: null, winner: null, penFinal: false, passTarget: null,
    shotCam: null, attackTarget: null
  };
}

var state = makeState();
var shotMode = null;

function stepGame(dt) {
  state.time += dt;
  updateConfetti(dt);
  if (state.phase === "fulltime") return;
  if (state.phase === "penalties") {
    updateMatch(state, dt);
    return;
  }
  var input = readKeys();
  applyPlayerControl(state, input, dt);
  updateAI(state, dt);
  updateBallFlight(state, dt);
  updateMatch(state, dt);
  clearPressed();
}

function drawGame(ctx) {
  drawStands(ctx, state.time);
  ctx.save();
  ctx.beginPath();
  ctx.rect(78, 78, 1124, 564);
  ctx.clip();
  broadcastCameraFollowBall(state, 0.016);
  applyCamera(ctx);
  drawPitch(ctx);
  if (shotMode === "cover") drawDuelAura(ctx);
  if (shotMode === "attack") drawAttackGuide(ctx);
  var foreTeam = state.phase === "fulltime" ? (state.winner === "SOL" ? state.sol : state.nor) : null;
  var all = state.sol.concat(state.nor);
  all.sort(function (a, b) { return a.y - b.y; });
  for (var i = 0; i < all.length; i++) {
    if (foreTeam && foreTeam.indexOf(all[i]) >= 3) continue;
    drawPlayer(ctx, all[i], all[i] === state.controlled);
  }
  drawKeeperReach(ctx, keeperOf(state, "SOL"));
  drawKeeperReach(ctx, keeperOf(state, "NOR"));
  if (shotMode === "goal") drawKeeperReadChip(ctx);
  drawPressingChips(ctx);
  drawBall(ctx, state.ball);
  drawChargeBar(ctx, state);
  ctx.restore();
  drawConfetti(ctx);
  drawCelebrationForeground(ctx, state);
  drawScoreboardClock(ctx, state);
  drawFlashNotes(ctx, state);
  drawGoalBanner(ctx, state);
  drawPenaltiesHud(ctx, state);
  drawFullTime(ctx, state);
  if (shotMode === "attack") drawControlsHint(ctx);
}

function drawDuelAura(ctx) {
  var hero = state.sol[5];
  var presser = state.nor[4];
  if (!hero || !presser) return;
  ctx.fillStyle = "rgba(255,210,63,0.16)";
  ctx.beginPath();
  ctx.arc(hero.x, hero.y, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(245,164,0,0.30)";
  for (var i = 0; i < 8; i++) {
    var a = (i / 8) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(hero.x + Math.cos(a) * 52, hero.y + Math.sin(a) * 52);
    ctx.lineTo(hero.x + Math.cos(a + 0.16) * 150, hero.y + Math.sin(a + 0.16) * 150);
    ctx.lineTo(hero.x + Math.cos(a - 0.16) * 150, hero.y + Math.sin(a - 0.16) * 150);
    ctx.closePath();
    ctx.fill();
  }
  var bands = ["rgba(123,241,168,0.55)", "rgba(55,208,196,0.55)", "rgba(15,150,160,0.55)"];
  for (var b = 0; b < 3; b++) {
    ctx.strokeStyle = bands[b];
    ctx.lineWidth = 11 - b * 2;
    ctx.beginPath();
    ctx.arc(presser.x, presser.y, 78 + b * 20, -0.6, 2.2);
    ctx.stroke();
  }
  if (state.ball) {
    var ang = Math.atan2(state.ball.y - presser.y, state.ball.x - presser.x);
    var ex = presser.x + Math.cos(ang) * 70, ey = presser.y + Math.sin(ang) * 70;
    ctx.strokeStyle = "#e33f4e";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(presser.x + Math.cos(ang) * 34, presser.y + Math.sin(ang) * 34);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = "#e33f4e";
    ctx.beginPath();
    ctx.moveTo(ex + Math.cos(ang) * 18, ey + Math.sin(ang) * 18);
    ctx.lineTo(ex + Math.cos(ang + 2.6) * 15, ey + Math.sin(ang + 2.6) * 15);
    ctx.lineTo(ex + Math.cos(ang - 2.6) * 15, ey + Math.sin(ang - 2.6) * 15);
    ctx.closePath();
    ctx.fill();
  }
}

function drawBigPill(ctx, cx, cy, w, h, bg, text, fontPx) {
  ctx.fillStyle = bg;
  ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
  ctx.strokeStyle = "rgba(18,58,94,0.85)";
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - w / 2 + 4, cy - h / 2 + 4, w - 8, h - 8);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "rgba(18,58,94,0.9)";
  ctx.lineWidth = 5;
  ctx.font = "bold " + fontPx + "px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeText(text, cx, cy + 1);
  ctx.fillText(text, cx, cy + 1);
}

function drawKeeperReadChip(ctx) {
  var k = keeperOf(state, "NOR");
  var cx = k.x - 120, cy = (k.diveTargetY || k.y) + 30;
  drawBigPill(ctx, cx, cy, 170, 44, "#8b3dff", "READ IT!", 30);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(cx + 85, cy - 10);
  ctx.lineTo(cx + 112, cy);
  ctx.lineTo(cx + 85, cy + 10);
  ctx.closePath();
  ctx.fill();
}

function drawPressingChips(ctx) {
  var all = state.sol.concat(state.nor);
  for (var i = 0; i < all.length; i++) {
    var p = all[i];
    if (!p.pressing || p.noPressPill) continue;
    var cs = Math.min(1.6, p.drawMul || 1);
    var cw = 130 * cs, chh = 44 * cs;
    var cTop = p.y - 62 * cs - 18 - chh;
    drawBigPill(ctx, p.x, cTop + chh / 2, cw, chh, "#ff5a6a", "PRESS", Math.round(30 * cs));
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(p.x - 10, cTop + chh);
    ctx.lineTo(p.x + 10, cTop + chh);
    ctx.lineTo(p.x, cTop + chh + 12);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCelebrationForeground(ctx, state) {
  if (state.phase !== "fulltime") return;
  var team = state.winner === "SOL" ? state.sol : state.nor;
  var spots = [[150, 592], [1130, 592], [150, 462], [1130, 462]];
  for (var i = 0; i < 4; i++) {
    var p = team[3 + i];
    var sx = p.x, sy = p.y, sm = p.drawMul;
    p.x = spots[i][0]; p.y = spots[i][1]; p.drawMul = 1.5; p.celebrate = 3;
    drawPlayer(ctx, p, false);
    p.x = sx; p.y = sy; p.drawMul = sm;
  }
}

function drawAttackGuide(ctx) {
  if (!state.attackTarget || !state.ball) return;
  ctx.fillStyle = "rgba(255,255,235,0.28)";
  ctx.fillRect(DD.PITCH.x, DD.PITCH.y, DD.PITCH.w, DD.PITCH.h);
  drawOffsideLineOnly(ctx);
  var from = state.throughFrom || state.ball;
  var tx = state.attackTarget.x, ty = state.attackTarget.y;
  ctx.strokeStyle = "rgba(255,230,0,0.92)";
  ctx.lineWidth = 7;
  ctx.setLineDash([16, 10]);
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  var ang = Math.atan2(ty - from.y, tx - from.x);
  ctx.fillStyle = "#ffe600";
  ctx.beginPath();
  ctx.moveTo(tx + Math.cos(ang) * 18, ty + Math.sin(ang) * 18);
  ctx.lineTo(tx + Math.cos(ang + 2.6) * 24, ty + Math.sin(ang + 2.6) * 24);
  ctx.lineTo(tx + Math.cos(ang - 2.6) * 24, ty + Math.sin(ang - 2.6) * 24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#ffe600";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(tx, ty + 16, 32, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(tx, ty + 16, 22, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#ffe600";
  ctx.lineWidth = 7;
  for (var c = 0; c < 3; c++) {
    var t = 0.52 + c * 0.13;
    var cx = from.x + (tx - from.x) * t, cyy = from.y + (ty - from.y) * t;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(ang - 0.7) * 14, cyy - Math.sin(ang - 0.7) * 14);
    ctx.lineTo(cx + Math.cos(ang) * 10, cyy + Math.sin(ang) * 10);
    ctx.lineTo(cx - Math.cos(ang + 0.7) * 14, cyy - Math.sin(ang + 0.7) * 14);
    ctx.stroke();
  }
  drawCrossLane(ctx);
  drawOffsidePill(ctx);
  drawPressArrows(ctx);
}

function drawCrossLane(ctx) {
  if (!state.crossTarget || !state.ball) return;
  var winger = state.crossFrom || state.ball;
  var tx = state.crossTarget.x, ty = state.crossTarget.y - 62;
  var mx = (winger.x + tx) / 2, my = Math.min(winger.y, ty) - 26;
  ctx.fillStyle = "rgba(255,210,63,0.24)";
  for (var r = 0; r < 6; r++) {
    var ra = (r / 6) * Math.PI * 2 + 0.35;
    ctx.beginPath();
    ctx.moveTo(tx + Math.cos(ra) * 58, state.crossTarget.y - 14 + Math.sin(ra) * 42);
    ctx.lineTo(tx + Math.cos(ra + 0.15) * 185, state.crossTarget.y - 14 + Math.sin(ra + 0.15) * 132);
    ctx.lineTo(tx + Math.cos(ra - 0.15) * 185, state.crossTarget.y - 14 + Math.sin(ra - 0.15) * 132);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "rgba(255,240,180,0.26)";
  ctx.beginPath();
  ctx.ellipse(tx, state.crossTarget.y - 14, 168, 118, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,250,220,0.22)";
  ctx.beginPath();
  ctx.ellipse(tx, state.crossTarget.y - 14, 112, 78, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(55,208,196,0.95)";
  ctx.lineWidth = 11;
  ctx.setLineDash([18, 10]);
  ctx.beginPath();
  ctx.moveTo(winger.x, winger.y - 6);
  ctx.quadraticCurveTo(mx, my, tx, ty);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(255,255,255,0.98)";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(winger.x, winger.y - 6);
  ctx.quadraticCurveTo(mx, my, tx, ty);
  ctx.stroke();
  for (var g = 1; g <= 3; g++) {
    var t = 0.30 + g * 0.17;
    var gx = (1 - t) * (1 - t) * winger.x + 2 * (1 - t) * t * mx + t * t * tx;
    var gy = (1 - t) * (1 - t) * (winger.y - 6) + 2 * (1 - t) * t * my + t * t * ty;
    ctx.fillStyle = "rgba(255,255,255,0.90)";
    ctx.beginPath();
    ctx.arc(gx, gy, 13 - g, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  ctx.strokeStyle = "#ffd23f";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(state.crossTarget.x, state.crossTarget.y + 16, 52, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(state.crossTarget.x, state.crossTarget.y + 16, 36, 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(state.crossTarget.x - 40, state.crossTarget.y - 104);
  ctx.lineTo(state.crossTarget.x, state.crossTarget.y - 130);
  ctx.lineTo(state.crossTarget.x + 40, state.crossTarget.y - 104);
  ctx.stroke();
  drawBigPill(ctx, 552, 288, 128, 44, "#2cc9d8", "CROSS", 28);
  drawBigPill(ctx, 905, 218, 140, 48, "#f5a400", "HEADER!", 29);
}

function drawOffsideLineOnly(ctx) {
  if (!state.offsideX) return;
  var x = state.offsideX;
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.lineWidth = 7;
  ctx.setLineDash([20, 11]);
  ctx.beginPath();
  ctx.moveTo(x, DD.PITCH.y + 8);
  ctx.lineTo(x, DD.PITCH.y + DD.PITCH.h - 8);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(255,230,0,0.92)";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(x + 6, DD.PITCH.y + 8);
  ctx.lineTo(x + 6, DD.PITCH.y + DD.PITCH.h - 8);
  ctx.stroke();
}

function drawOffsidePill(ctx) {
  if (!state.offsideX) return;
  drawBigPill(ctx, 898, 395, 150, 46, "#3f97e8", "OFFSIDE", 28);
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath();
  ctx.moveTo(840, 364);
  ctx.lineTo(858, 372);
  ctx.lineTo(840, 380);
  ctx.closePath();
  ctx.fill();
}

function drawPressArrows(ctx) {
  var all = state.sol.concat(state.nor);
  for (var i = 0; i < all.length; i++) {
    var p = all[i];
    if (!p.pressing || !state.ball) continue;
    var ang = Math.atan2(state.ball.y - p.y, state.ball.x - p.x);
    var ex = p.x + Math.cos(ang) * 52, ey = p.y + Math.sin(ang) * 52;
    ctx.strokeStyle = "#e33f4e";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(p.x + Math.cos(ang) * 26, p.y + Math.sin(ang) * 26);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = "#e33f4e";
    ctx.beginPath();
    ctx.moveTo(ex + Math.cos(ang) * 14, ey + Math.sin(ang) * 14);
    ctx.lineTo(ex + Math.cos(ang + 2.6) * 13, ey + Math.sin(ang + 2.6) * 13);
    ctx.lineTo(ex + Math.cos(ang - 2.6) * 13, ey + Math.sin(ang - 2.6) * 13);
    ctx.closePath();
    ctx.fill();
  }
}

function placePlayer(p, fx, fy) {
  var pt = pitchPoint(fx, fy);
  p.x = pt.x; p.y = pt.y;
}

function setupShotScene(name) {
  state.rng = seededRng(20261207);
  seedCrowd(state.rng);
  confetti.length = 0;
  crowdExcitement = 0;
  startMatch(state, 180);
  state.time = 12.4;
  DD.netRipple = 0;
  setShotCamera(state, name);
  if (name === "cover") setupCoverScene();
  else if (name === "attack") setupAttackScene();
  else if (name === "goal") setupGoalScene();
  else if (name === "fulltime") setupFullTimeScene();
  state.phase = name === "fulltime" ? "fulltime" : (name === "goal" ? "goal" : "play");
}

function setupCoverScene() {
  state.score = { SOL: 1, NOR: 1 };
  state.clock = 127;
  state.stats.shots = { SOL: 6, NOR: 5 };
  state.stats.passes = { SOL: 41, NOR: 38 };
  state.stats.possession = { SOL: 66, NOR: 60 };
  placePlayer(state.sol[0], 0.04, 0.50);
  placePlayer(state.sol[1], 0.20, 0.28);
  placePlayer(state.sol[2], 0.22, 0.72);
  placePlayer(state.sol[3], 0.40, 0.40);
  placePlayer(state.sol[4], 0.34, 0.58);
  placePlayer(state.sol[5], 0.45, 0.80);
  placePlayer(state.sol[6], 0.62, 0.30);
  placePlayer(state.nor[0], 0.96, 0.50);
  placePlayer(state.nor[1], 0.80, 0.30);
  placePlayer(state.nor[2], 0.78, 0.70);
  placePlayer(state.nor[3], 0.72, 0.44);
  placePlayer(state.nor[4], 0.585, 0.795);
  placePlayer(state.nor[5], 0.36, 0.62);
  placePlayer(state.nor[6], 0.40, 0.22);
  state.sol[5].drawMul = 2.3;
  state.nor[4].drawMul = 2.05;
  state.nor[4].pressing = true;
  state.nor[4].showStamina = true;
  state.nor[4].stamina = 0.30;
  state.controlled = state.sol[5];
  state.sol[5].stamina = 0.72;
  state.ball.owner = state.sol[5];
  state.ball.x = state.sol[5].x + 48;
  state.ball.y = state.sol[5].y + 16;
  state.ball.z = 0;
}

function setupAttackScene() {
  setupCoverScene();
  state.sol[5].drawMul = 1;
  state.nor[4].drawMul = 1;
  state.score = { SOL: 1, NOR: 1 };
  state.clock = 131;
  placePlayer(state.sol[5], 0.45, 0.55);
  placePlayer(state.sol[6], 0.615, 0.44);
  placePlayer(state.sol[4], 0.74, 0.43);
  placePlayer(state.sol[3], 0.40, 0.68);
  placePlayer(state.nor[3], 0.54, 0.55);
  placePlayer(state.nor[1], 0.80, 0.66);
  placePlayer(state.nor[4], 0.435, 0.285);
  placePlayer(state.nor[5], 0.32, 0.62);
  placePlayer(state.nor[6], 0.33, 0.16);
  state.sol[5].drawMul = 1.25;
  state.sol[6].drawMul = 1.4;
  state.nor[3].drawMul = 1.2;
  state.nor[1].drawMul = 1.05;
  state.nor[4].drawMul = 1.0;
  state.nor[3].pressing = true;
  state.nor[4].pressing = false;
  state.nor[4].noPressPill = true;
  state.nor[4].showStamina = true;
  state.nor[4].stamina = 0.3;
  state.controlled = state.sol[5];
  state.sol[5].stamina = 0.52;
  state.sol[6].stamina = 0.8;
  state.sol[6].showStamina = false;
  state.nor[3].stamina = 0.3;
  state.nor[3].showStamina = true;
  state.sol[4].headerT = 0.45;
  state.sol[4].drawMul = 1.5;
  state.crossTarget = pitchPoint(0.74, 0.43);
  state.crossFrom = state.sol[6];
  state.throughFrom = state.sol[5];
  state.offsideX = pitchPoint(0.735, 0.5).x;
  var from = pitchPoint(0.6975, 0.3864);
  state.ball.owner = null;
  state.ball.x = from.x; state.ball.y = from.y;
  state.ball.vx = 210; state.ball.vy = 130; state.ball.z = 58;
  state.ball.spin = 0.7;
  state.ball.trail = [];
  for (var i = 0; i < 10; i++) {
    var tt = i / 10;
    state.ball.trail.push({ x: from.x - i * 5.5, y: from.y - i * 1.2 - Math.sin(tt * Math.PI) * 5, z: Math.max(0, 58 - i * 4.2) });
  }
  state.attackTarget = pitchPoint(0.51, 0.40);
  crowdExcitement = 1.2;
}

function setupGoalScene() {
  setupCoverScene();
  state.sol[5].drawMul = 1;
  state.nor[4].drawMul = 1;
  state.nor[4].pressing = false;
  state.nor[4].showStamina = false;
  state.score = { SOL: 2, NOR: 1 };
  state.clock = 149;
  state.goalSide = "SOL";
  state.goalBanner = 2.2;
  state.goalT = 2.2;
  placePlayer(state.sol[5], 0.72, 0.60);
  placePlayer(state.sol[6], 0.86, 0.41);
  placePlayer(state.nor[0], 0.96, 0.52);
  state.nor[0].dive = 1.0;
  state.nor[0].diveDir = 1;
  var gkPt = pitchPoint(0.975, 0.60);
  state.nor[0].diveTargetY = gkPt.y;
  placePlayer(state.nor[1], 0.87, 0.36);
  state.controlled = state.sol[5];
  for (var i = 0; i < state.sol.length; i++) state.sol[i].celebrate = 2.6;
  DD.netRipple = 1;
  var bp = pitchPoint(1.005, 0.56);
  state.ball.owner = null;
  state.ball.x = bp.x; state.ball.y = bp.y;
  state.ball.z = 58; state.ball.vx = 120; state.ball.vy = 10;
  state.ball.trail = [];
  for (var j = 0; j < 18; j++) {
    state.ball.trail.push({ x: bp.x - j * 15, y: bp.y - j * 2.4, z: Math.max(0, 58 - j * 3.0) });
  }
  crowdReactsToGoal(seededRng(77));
  crowdExcitement = 3.4;
}

function setupFullTimeScene() {
  setupCoverScene();
  state.sol[5].drawMul = 1;
  state.nor[4].drawMul = 1;
  state.nor[4].pressing = false;
  state.nor[4].showStamina = false;
  state.score = { SOL: 1, NOR: 1 };
  state.clock = 180;
  state.winner = "SOL";
  state.penFinal = true;
  state.penalties = { round: 6, sol: 3, nor: 2, turn: "NOR", t: 0, result: "SCORED" };
  state.stats.shots = { SOL: 11, NOR: 8 };
  state.stats.passes = { SOL: 84, NOR: 71 };
  state.stats.possession = { SOL: 98, NOR: 82 };
  state.stats.saves = { SOL: 3, NOR: 4 };
  placePlayer(state.sol[3], 0.40, 0.32);
  placePlayer(state.sol[4], 0.16, 0.55);
  placePlayer(state.sol[5], 0.50, 0.34);
  placePlayer(state.sol[6], 0.66, 0.34);
  placePlayer(state.nor[1], 0.84, 0.24);
  placePlayer(state.nor[3], 0.88, 0.62);
  placePlayer(state.nor[4], 0.74, 0.22);
  placePlayer(state.nor[5], 0.12, 0.68);
  for (var i = 0; i < state.sol.length; i++) state.sol[i].celebrate = 3;
  state.controlled = state.sol[5];
  state.ball.owner = null;
  var c = pitchPoint(0.5, 0.5);
  state.ball.x = c.x; state.ball.y = c.y;
  state.ball.z = 0; state.ball.trail = [];
  crowdReactsToGoal(seededRng(99));
  crowdExcitement = 3.2;
}

function boot() {
  var canvas = document.getElementById("cv");
  var ctx = canvas.getContext("2d");
  var params = new URLSearchParams(window.location.search);
  shotMode = params.get("shot");
  bindInput();
  bindPointer(state, canvas);
  var btn = document.getElementById("rematch");
  if (btn) btn.addEventListener("click", function () { initAudio(); rematch(state); });
  if (shotMode) {
    setupShotScene(shotMode);
    var drawShot = function () { drawGame(ctx); };
    drawShot();
    window.setInterval(drawShot, 120);
    window.__shotReady = true;
    return;
  }
  state.rng = seededRng((Date.now() % 100000) + 7);
  seedCrowd(state.rng);
  var sel = document.getElementById("dur");
  startMatch(state, sel ? parseInt(sel.value, 10) : 180);
  var last = performance.now();
  var frame = function (now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stepGame(dt);
    drawGame(ctx);
    window.requestAnimationFrame(frame);
  };
  window.requestAnimationFrame(frame);
  window.__state = state;
  window.__step = stepGame;
}

boot();
