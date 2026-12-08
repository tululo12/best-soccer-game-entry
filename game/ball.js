// DERBY DAY ball physics: led passes, through-balls, rising charged shots.
// Key declarations: passWithLead, throughBall, chargedShotRising, updateBallFlight, drawBall.
"use strict";
var DD = window.DD || (window.DD = {});

function passWithLead(state, from, to) {
  var leadX = to.x + to.vx * 0.55, leadY = to.y + to.vy * 0.55;
  var d = Math.hypot(leadX - state.ball.x, leadY - state.ball.y);
  kickBallTo(state.ball, leadX, leadY, 300 + d * 0.9, 0);
  state.ball.lastTouch = from.side;
  state.stats.passes[from.side]++;
  state.passTarget = to;
}

function throughBall(state, from) {
  var dir = from.side === "SOL" ? 1 : -1;
  var tx = state.ball.x + dir * 240;
  var ty = state.ball.y + (from.vy > 0 ? 60 : -60);
  kickBallTo(state.ball, tx, ty, 430, 0);
  state.ball.lastTouch = from.side;
  state.stats.passes[from.side]++;
  state.passTarget = null;
}

function chargedShotRising(state, from, charge) {
  var dir = from.side === "SOL" ? 1 : -1;
  var goalX = dir > 0 ? DD.PITCH.x + DD.PITCH.w : DD.PITCH.x;
  var cy = DD.PITCH.y + DD.PITCH.h / 2;
  var aimY = cy + (from.y < cy ? -60 : 60) + (charge > 0.85 ? (from.y < cy ? -40 : 40) : 0);
  var speed = 420 + charge * 430;
  kickBallTo(state.ball, goalX, aimY, speed, 40 + charge * 190);
  state.ball.lastTouch = from.side;
  state.stats.shots[from.side]++;
  state.shot = { side: from.side, charge: charge };
}

function makeBall() {
  var c = pitchPoint(0.5, 0.5);
  return { x: c.x, y: c.y, vx: 0, vy: 0, z: 0, vz: 0, owner: null, trail: [], spin: 0, lastTouch: null };
}

function kickBallTo(ball, tx, ty, speed, lift) {
  var dx = tx - ball.x, dy = ty - ball.y;
  var d = Math.hypot(dx, dy) || 1;
  ball.vx = (dx / d) * speed;
  ball.vy = (dy / d) * speed;
  ball.vz = lift || 0;
  ball.owner = null;
  kickSound();
}

function crossBall(state, from) {
  var dir = from.side === "SOL" ? 1 : -1;
  var goalX = dir > 0 ? DD.PITCH.x + DD.PITCH.w : DD.PITCH.x;
  kickBallTo(state.ball, goalX - dir * 120, DD.PITCH.y + DD.PITCH.h / 2, 460, 150);
  state.ball.lastTouch = from.side;
  state.stats.passes[from.side]++;
}

function updateBallFlight(state, dt) {
  var ball = state.ball;
  if (ball.owner) {
    var dir = ball.owner.side === "SOL" ? 1 : -1;
    ball.x = ball.owner.x + dir * 36;
    ball.y = ball.owner.y + 14;
    ball.z = 0;
    ball.trail.length = 0;
    return;
  }
  ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 20) ball.trail.shift();
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  ball.vz -= 520 * dt;
  if (ball.z < 0) { ball.z = 0; ball.vz = Math.abs(ball.vz) > 60 ? -ball.vz * 0.35 : 0; }
  var drag = ball.z > 2 ? 0.25 : 0.9;
  ball.vx -= ball.vx * drag * dt;
  ball.vy -= ball.vy * drag * dt;
  ball.spin += dt * 9;
  checkBallEvents(state);
}

function checkBallEvents(state) {
  var P = DD.PITCH, ball = state.ball;
  var cy = P.y + P.h / 2;
  if (ball.x >= P.x + P.w && Math.abs(ball.y - cy) < DD.GOAL_H / 2) { scoreGoal(state, "SOL"); return; }
  if (ball.x <= P.x && Math.abs(ball.y - cy) < DD.GOAL_H / 2) { scoreGoal(state, "NOR"); return; }
  if (ball.x < P.x - 30 || ball.x > P.x + P.w + 30 || ball.y < P.y - 24 || ball.y > P.y + P.h + 24) {
    resetForThrowIn(state);
    return;
  }
  tryPickup(state);
}

function tryPickup(state) {
  var ball = state.ball;
  if (ball.z > 26) return;
  var all = state.sol.concat(state.nor);
  for (var i = 0; i < all.length; i++) {
    var p = all[i];
    if (p.role === "GK") continue;
    var d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < 24 && Math.hypot(ball.vx, ball.vy) < 380) {
      ball.owner = p;
      ball.vx = 0; ball.vy = 0;
      state.passTarget = null;
      return;
    }
  }
}

function drawBall(ctx, ball) {
  var speed = Math.hypot(ball.vx, ball.vy);
  if (!ball.owner && speed > 260) {
    var ux = ball.vx / speed, uy = ball.vy / speed;
    var len = Math.min(110, speed * 0.22);
    var bx0 = ball.x, by0 = ball.y - ball.z * 0.55;
    ctx.fillStyle = "rgba(255,255,255,0.50)";
    ctx.beginPath();
    ctx.moveTo(bx0 - ux * len, by0 - uy * len);
    ctx.lineTo(bx0 - uy * 13, by0 + ux * 13);
    ctx.lineTo(bx0 + uy * 13, by0 - ux * 13);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,210,63,0.65)";
    ctx.beginPath();
    ctx.moveTo(bx0 - ux * len * 0.62, by0 - uy * len * 0.62);
    ctx.lineTo(bx0 - uy * 7, by0 + ux * 7);
    ctx.lineTo(bx0 + uy * 7, by0 - ux * 7);
    ctx.closePath();
    ctx.fill();
  }
  for (var i = 0; i < ball.trail.length; i++) {
    var tr = ball.trail[i];
    ctx.fillStyle = "rgba(255,255,255," + Math.min(0.82, 0.26 + i * 0.04) + ")";
    ctx.beginPath();
    ctx.arc(tr.x, tr.y - tr.z * 0.55, 11 + tr.z * 0.10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(0,0,0,0.26)";
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 11 + ball.z * 0.24, 19 + ball.z * 0.18, 7 + ball.z * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  var r = 22 + ball.z * 0.12;
  var by = ball.y - ball.z * 0.55;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(ball.x, by, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1a1a1a";
  ctx.lineWidth = 4.2;
  ctx.stroke();
  ctx.fillStyle = "#1a1a1a";
  ctx.beginPath();
  ctx.arc(ball.x + Math.cos(ball.spin) * r * 0.4, by + Math.sin(ball.spin) * r * 0.4, r * 0.36, 0, Math.PI * 2);
  ctx.fill();
}
