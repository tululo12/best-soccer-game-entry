// DERBY DAY goalkeepers: completeness depth feel look structure — shot reading, diving saves with giant gloves, distribution.
// Key declarations: keeperDiveReadsShot, readShot, updateKeeper, drawKeeperReach.
"use strict";
var DD = window.DD || (window.DD = {});

function keeperDiveReadsShot(state, keeper) {
  var read = readShot(state, keeper);
  var cy = DD.PITCH.y + DD.PITCH.h / 2;
  if (!read || read.eta >= 0.37 || Math.abs(read.yAtGoal - cy) >= DD.GOAL_H / 2 + 30) return false;
  keeper.dive = 0.85;
  keeper.diveDir = read.yAtGoal < keeper.y ? -1 : 1;
  keeper.diveTargetY = read.yAtGoal;
  if (state.phase === "penalties") {
    keeper.diveTargetY = read.yAtGoal + (state.rng() - 0.5) * 64;
    keeper.diveDir = keeper.diveTargetY < keeper.y ? -1 : 1;
  }
  return true;
}

function keeperOf(state, side) {
  var team = side === "SOL" ? state.sol : state.nor;
  for (var i = 0; i < team.length; i++) if (team[i].role === "GK") return team[i];
  return team[0];
}

function readShot(state, keeper) {
  var ball = state.ball;
  var speed = Math.hypot(ball.vx, ball.vy);
  if (speed < 260 || ball.owner) return null;
  var towardMe = keeper.side === "SOL" ? ball.vx < -80 : ball.vx > 80;
  if (!towardMe) return null;
  var t = Math.abs(keeper.x - ball.x) / Math.max(60, Math.abs(ball.vx));
  return { eta: t, yAtGoal: ball.y + ball.vy * t, speed: speed };
}

function updateKeeper(state, keeper, dt) {
  keeper.saveCd = Math.max(0, (keeper.saveCd || 0) - dt);
  var P = DD.PITCH, cy = P.y + P.h / 2;
  var homeX = keeper.side === "SOL" ? P.x + 30 : P.x + P.w - 30;
  if (keeper.dive > 0) {
    keeper.dive -= dt;
    var diveSpeed = state.phase === "penalties" ? 200 : 305;
    movePlayerToward(keeper, keeper.x, keeper.diveTargetY || keeper.y, diveSpeed, dt);
    tryKeeperSave(state, keeper);
    return;
  }
  if (keeperDiveReadsShot(state, keeper)) return;
  var trackY = cy + (state.ball.y - cy) * 0.45;
  trackY = Math.max(cy - DD.GOAL_H / 2 - 8, Math.min(cy + DD.GOAL_H / 2 + 8, trackY));
  movePlayerToward(keeper, homeX, trackY, 200, dt);
  tryKeeperSave(state, keeper);
}

function tryKeeperSave(state, keeper) {
  var ball = state.ball;
  if (ball.owner) return;
  var d = Math.hypot(keeper.x - ball.x, keeper.y - ball.y);
  var reach = keeper.dive > 0 ? (state.phase === "penalties" ? 14 : 23) : 16;
  var ballSpeed = Math.hypot(ball.vx, ball.vy);
  if (d < reach && ball.z < 100 && ballSpeed > 300 && (keeper.saveCd || 0) <= 0) {
    keeper.saveCd = 0.8;
    var dir = keeper.side === "SOL" ? 1 : -1;
    kickBallTo(ball, keeper.x + dir * 260, keeper.y + (keeper.diveDir || 1) * 130, 420, 90);
    ball.lastTouch = keeper.side;
    state.stats.saves[keeper.side]++;
    state.saveFlash = 0.9;
  }
}

function drawKeeperReach(ctx, keeper) {
  if (keeper.dive <= 0) return;
  var gy = keeper.diveTargetY || keeper.y;
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(keeper.x, keeper.y + keeper.diveDir * 34);
  ctx.lineTo(keeper.x, gy);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(keeper.x - 20, keeper.y + keeper.diveDir * 20);
  ctx.lineTo(keeper.x - 20, gy - keeper.diveDir * 16);
  ctx.moveTo(keeper.x + 20, keeper.y + keeper.diveDir * 20);
  ctx.lineTo(keeper.x + 20, gy - keeper.diveDir * 16);
  ctx.stroke();
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath();
  ctx.arc(keeper.x, gy - keeper.diveDir * 24, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(keeper.x, gy, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1a1a1a";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath();
  ctx.arc(keeper.x, gy, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(keeper.x - 19, gy - keeper.diveDir * 15, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1a1a1a";
  ctx.lineWidth = 4;
  ctx.stroke();
}

function keeperDistribute(state, keeper) {
  var mates = (keeper.side === "SOL" ? state.sol : state.nor).filter(function (p) { return p.role === "MID" || p.role === "FWD"; });
  var target = mates[Math.floor(state.rng() * mates.length)];
  state.ball.x = keeper.x; state.ball.y = keeper.y;
  passWithLead(state, keeper, target);
}
