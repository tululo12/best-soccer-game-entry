// DERBY DAY input: keyboard movement, aimed passing, charged shooting, broadcast toggle.
// Key declarations: readKeys, aimPass, applyPlayerControl.
"use strict";
var DD = window.DD || (window.DD = {});

var keysDown = {};
var keysPressed = {};

function bindInput() {
  window.addEventListener("keydown", function (e) {
    var k = e.key.toLowerCase();
    if (!keysDown[k]) keysPressed[k] = true;
    keysDown[k] = true;
    if (k === "enter" && typeof state !== "undefined" && state.phase === "fulltime") rematch(state);
    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].indexOf(k) >= 0) e.preventDefault();
  });
  window.addEventListener("keyup", function (e) { keysDown[e.key.toLowerCase()] = false; });
}

function readKeys() {
  var x = 0, y = 0;
  if (keysDown["a"] || keysDown["arrowleft"]) x -= 1;
  if (keysDown["d"] || keysDown["arrowright"]) x += 1;
  if (keysDown["w"] || keysDown["arrowup"]) y -= 1;
  if (keysDown["s"] || keysDown["arrowdown"]) y += 1;
  var len = Math.hypot(x, y) || 1;
  return {
    x: x / len, y: y / len,
    sprint: !!(keysDown["shift"]),
    shootHeld: !!(keysDown[" "]),
    pass: !!keysPressed["x"],
    through: !!keysPressed["c"],
    cross: !!keysPressed["z"],
    switchP: !!keysPressed["q"],
    tackle: !!keysPressed["v"],
    camToggle: !!keysPressed["b"]
  };
}

function clearPressed() { keysPressed = {}; }

function aimPass(state, from, input) {
  var mates = state.sol.filter(function (p) { return p !== from && p.role !== "GK"; });
  var best = null, bestScore = -1e9;
  for (var i = 0; i < mates.length; i++) {
    var p = mates[i];
    var dx = p.x - from.x, dy = p.y - from.y;
    var d = Math.hypot(dx, dy) || 1;
    var dot = (dx / d) * input.x + (dy / d) * input.y;
    var score = dot * 2 - d / 900;
    if (input.x === 0 && input.y === 0) score = -d / 900 + (p.role === "FWD" ? 0.4 : 0);
    if (score > bestScore) { bestScore = score; best = p; }
  }
  return best;
}

function applyPlayerControl(state, input, dt) {
  var p = state.controlled;
  if (!p || state.phase !== "play") return;
  if (input.camToggle) toggleBroadcastCamera();
  if (input.switchP) switchPlayer(state);
  p = state.controlled;
  var moving = input.x !== 0 || input.y !== 0;
  if (moving) {
    var speed = playerSpeed(p, input.sprint);
    p.x += input.x * speed * dt;
    p.y += input.y * speed * dt;
    p.vx = input.x * speed;
    p.vy = input.y * speed;
    p.phase += dt * (input.sprint ? 15 : 10);
    p.x = Math.max(DD.PITCH.x + 8, Math.min(DD.PITCH.x + DD.PITCH.w - 8, p.x));
    p.y = Math.max(DD.PITCH.y + 8, Math.min(DD.PITCH.y + DD.PITCH.h - 8, p.y));
  } else { p.vx = 0; p.vy = 0; }
  updateStamina(p, input.sprint && moving, dt);
  var hasBall = state.ball.owner === p;
  if (hasBall && input.pass) { var t = aimPass(state, p, input); if (t) passWithLead(state, p, t); }
  if (hasBall && input.through) throughBall(state, p);
  if (hasBall && input.cross) crossBall(state, p);
  if (hasBall && input.shootHeld) state.charge = Math.min(1, state.charge + dt * 1.1);
  if (hasBall && !input.shootHeld && state.charge > 0.08) {
    chargedShotRising(state, p, state.charge);
    state.charge = 0;
  }
  if (!input.shootHeld) state.charge = 0;
  if (input.tackle) slideTackle(state, p);
}

function bindPointer(state, canvas) {
  canvas.addEventListener("pointerdown", function (e) {
    initAudio();
    if (state.phase === "fulltime") {
      var r = canvas.getBoundingClientRect();
      var x = (e.clientX - r.left) * (1280 / r.width);
      var y = (e.clientY - r.top) * (720 / r.height);
      var btn = { x: 530, y: 588, w: 220, h: 38 };
      if (x > btn.x && x < btn.x + btn.w && y > btn.y && y < btn.y + btn.h) rematch(state);
    }
  });
  window.addEventListener("keydown", function () { initAudio(); }, { once: true });
}

function rematch(state) {
  var sel = document.getElementById("dur");
  var dur = sel ? parseInt(sel.value, 10) : 180;
  startMatch(state, dur);
}
