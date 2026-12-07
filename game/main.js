// DERBY DAY main loop and deterministic screenshot scenes (?shot=cover|attack|goal|fulltime).
// Key declarations: seededRng, setupShotScene, stepGame, drawGame, boot.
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
    penalties: null, winner: null, penFinal: false, passTarget: null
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
  drawPitch(ctx);
  drawStands(ctx, state.time);
  if (shotMode === "attack") drawAttackGuide(ctx);
  var all = state.sol.concat(state.nor);
  all.sort(function (a, b) { return a.y - b.y; });
  for (var i = 0; i < all.length; i++) drawPlayer(ctx, all[i], all[i] === state.controlled);
  drawKeeperReach(ctx, keeperOf(state, "SOL"));
  drawKeeperReach(ctx, keeperOf(state, "NOR"));
  drawBall(ctx, state.ball);
  drawScoreboard(ctx, state);
  drawChargeBar(ctx, state);
  drawFlashNotes(ctx, state);
  drawGoalBanner(ctx, state);
  drawPenaltiesHud(ctx, state);
  drawFullTime(ctx, state);
  if (shotMode === "attack") drawControlsHint(ctx);
}

function drawAttackGuide(ctx) {
  if (!state.attackTarget || !state.ball) return;
  var tx = state.attackTarget.x, ty = state.attackTarget.y;
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.moveTo(state.ball.x, state.ball.y);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "#ffe600";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(tx, ty + 12, 22, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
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
  placePlayer(state.sol[4], 0.44, 0.64);
  placePlayer(state.sol[5], 0.52, 0.48);
  placePlayer(state.sol[6], 0.62, 0.30);
  placePlayer(state.nor[0], 0.96, 0.50);
  placePlayer(state.nor[1], 0.80, 0.30);
  placePlayer(state.nor[2], 0.78, 0.70);
  placePlayer(state.nor[3], 0.63, 0.58);
  placePlayer(state.nor[4], 0.60, 0.36);
  placePlayer(state.nor[5], 0.48, 0.66);
  placePlayer(state.nor[6], 0.42, 0.24);
  state.controlled = state.sol[5];
  state.sol[5].stamina = 0.72;
  state.ball.owner = state.sol[5];
  state.ball.x = state.sol[5].x + 16;
  state.ball.y = state.sol[5].y + 8;
  state.ball.z = 0;
}

function setupAttackScene() {
  setupCoverScene();
  state.score = { SOL: 1, NOR: 1 };
  state.clock = 131;
  placePlayer(state.sol[5], 0.44, 0.46);
  placePlayer(state.sol[6], 0.70, 0.28);
  placePlayer(state.sol[4], 0.40, 0.66);
  placePlayer(state.nor[3], 0.56, 0.41);
  placePlayer(state.nor[1], 0.76, 0.36);
  placePlayer(state.nor[4], 0.62, 0.60);
  state.controlled = state.sol[5];
  state.sol[5].stamina = 0.52;
  state.sol[6].stamina = 0.8;
  var from = pitchPoint(0.59, 0.37);
  state.ball.owner = null;
  state.ball.x = from.x; state.ball.y = from.y;
  state.ball.vx = 410; state.ball.vy = -76; state.ball.z = 0;
  state.ball.trail = [];
  for (var i = 0; i < 18; i++) {
    state.ball.trail.push({ x: from.x - i * 13, y: from.y + i * 2.8, z: 0 });
  }
  state.attackTarget = pitchPoint(0.705, 0.275);
  crowdExcitement = 1.2;
}

function setupGoalScene() {
  setupCoverScene();
  state.score = { SOL: 2, NOR: 1 };
  state.clock = 149;
  state.goalSide = "SOL";
  state.goalBanner = 2.2;
  state.goalT = 2.2;
  placePlayer(state.sol[5], 0.72, 0.72);
  placePlayer(state.sol[6], 0.84, 0.62);
  placePlayer(state.nor[0], 0.96, 0.52);
  state.nor[0].dive = 0.85;
  state.nor[0].diveDir = -1;
  var gkPt = pitchPoint(0.975, 0.40);
  state.nor[0].diveTargetY = gkPt.y;
  placePlayer(state.nor[1], 0.86, 0.30);
  state.controlled = state.sol[5];
  for (var i = 0; i < state.sol.length; i++) state.sol[i].celebrate = 2.6;
  var bp = pitchPoint(0.99, 0.44);
  state.ball.owner = null;
  state.ball.x = bp.x; state.ball.y = bp.y;
  state.ball.z = 52; state.ball.vx = 120; state.ball.vy = -10;
  state.ball.trail = [];
  for (var j = 0; j < 18; j++) {
    state.ball.trail.push({ x: bp.x - j * 14, y: bp.y + j * 2.2, z: Math.max(0, 52 - j * 2.6) });
  }
  eruptOnGoal(seededRng(77));
  crowdExcitement = 3.4;
}

function setupFullTimeScene() {
  setupCoverScene();
  state.score = { SOL: 2, NOR: 1 };
  state.clock = 180;
  state.winner = "SOL";
  state.penFinal = false;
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
  eruptOnGoal(seededRng(99));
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
