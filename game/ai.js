// DERBY DAY team AI: completeness depth feel look structure — pressing, attacking runs, wide crosses to headers, defensive shape.
// Key declarations: pressBallCarrier, shapeAttackRun, holdShape, updateAI.
"use strict";
var DD = window.DD || (window.DD = {});

function pressBallCarrier(state, team, dt) {
  var carrier = state.ball.owner;
  if (!carrier) return;
  var outfield = team.filter(function (p) { return p.role !== "GK"; });
  outfield.sort(function (a, b) {
    return Math.hypot(a.x - carrier.x, a.y - carrier.y) - Math.hypot(b.x - carrier.x, b.y - carrier.y);
  });
  for (var i = 0; i < outfield.length; i++) outfield[i].pressing = false;
  for (var i = 0; i < Math.min(2, outfield.length); i++) {
    var p = outfield[i];
    if (p === state.controlled) continue;
    p.pressing = true;
    movePlayerToward(p, carrier.x, carrier.y, playerSpeed(p, true) * 0.94, dt);
    updateStamina(p, true, dt);
  }
}

function shapeAttackRun(state, player, dt) {
  var dir = player.side === "SOL" ? 1 : -1;
  if (state.cross && state.cross.side === player.side && player.role === "FWD") {
    movePlayerToward(player, state.cross.landX + dir * 24, state.cross.landY, playerSpeed(player, true), dt);
    updateStamina(player, true, dt);
    return;
  }
  var tx = player.homeX + dir * 190;
  var ty = player.homeY + Math.sin(state.time * 0.7 + player.phase) * 70;
  movePlayerToward(player, tx, ty, playerSpeed(player, false) * 0.92, dt);
}

function holdShape(state, team, dt) {
  var ball = state.ball;
  var shiftX = (ball.x - 640) * 0.16;
  var shiftY = (ball.y - 360) * 0.10;
  for (var i = 0; i < team.length; i++) {
    var p = team[i];
    if (p.role === "GK" || p === state.controlled || p === ball.owner) continue;
    movePlayerToward(p, p.homeX + shiftX, p.homeY + shiftY, playerSpeed(p, false) * 0.8, dt);
  }
}

function aiCarrierDecision(state, carrier, dt) {
  carrier.decideT = (carrier.decideT || 0) - dt;
  var dir = carrier.side === "SOL" ? 1 : -1;
  var goalX = dir > 0 ? DD.PITCH.x + DD.PITCH.w : DD.PITCH.x;
  var distGoal = Math.abs(goalX - carrier.x);
  movePlayerToward(carrier, carrier.x + dir * 120, carrier.y + Math.sin(state.time * 1.3 + carrier.phase) * 40, playerSpeed(carrier, true) * 0.9, dt);
  updateStamina(carrier, true, dt);
  if (carrier.decideT > 0) return;
  carrier.decideT = 0.8 + state.rng() * 0.9;
  var wideFrac = Math.abs((carrier.y - DD.PITCH.y) / DD.PITCH.h - 0.5);
  if (wideFrac > 0.26 && distGoal < 540 && state.rng() < 0.55) {
    crossBall(state, carrier);
    return;
  }
  if (distGoal < 390 && state.rng() < 0.85) {
    chargedShotRising(state, carrier, 0.45 + state.rng() * 0.4);
    return;
  }
  var mates = (carrier.side === "SOL" ? state.sol : state.nor).filter(function (p) { return p !== carrier && p.role !== "GK"; });
  var open = mates[Math.floor(state.rng() * mates.length)];
  if (open && state.rng() < 0.8) {
    if (state.rng() < 0.3) throughBall(state, carrier);
    else passWithLead(state, carrier, open);
  }
}

function chaseLooseBall(state, team, dt) {
  var best = null, bestD = 1e9;
  for (var i = 0; i < team.length; i++) {
    var p = team[i];
    if (p.role === "GK" || p === state.controlled) continue;
    var d = Math.hypot(p.x - state.ball.x, p.y - state.ball.y);
    if (d < bestD) { bestD = d; best = p; }
  }
  if (best) movePlayerToward(best, state.ball.x + state.ball.vx * 0.25, state.ball.y + state.ball.vy * 0.25, playerSpeed(best, true), dt);
}

function updateAI(state, dt) {
  var carrier = state.ball.owner;
  var defending = carrier ? (carrier.side === "SOL" ? state.nor : state.sol) : null;
  var attacking = carrier ? (carrier.side === "SOL" ? state.sol : state.nor) : null;
  if (carrier && carrier !== state.controlled) aiCarrierDecision(state, carrier, dt);
  if (defending) pressBallCarrier(state, defending, dt);
  if (attacking) {
    for (var i = 0; i < attacking.length; i++) {
      var p = attacking[i];
      if (p.role !== "GK" && p !== carrier && p !== state.controlled && (p.role === "FWD" || p.role === "MID")) shapeAttackRun(state, p, dt);
    }
  }
  if (!carrier) { chaseLooseBall(state, state.sol, dt); chaseLooseBall(state, state.nor, dt); }
  holdShape(state, state.sol, dt);
  holdShape(state, state.nor, dt);
  updateKeeper(state, keeperOf(state, "SOL"), dt);
  updateKeeper(state, keeperOf(state, "NOR"), dt);
  tryTackles(state, dt);
}

function tryTackles(state, dt) {
  var carrier = state.ball.owner;
  if (!carrier) return;
  var opponents = carrier.side === "SOL" ? state.nor : state.sol;
  for (var i = 0; i < opponents.length; i++) {
    var p = opponents[i];
    if (p.role === "GK") continue;
    var d = Math.hypot(p.x - carrier.x, p.y - carrier.y);
    if (d < 20 && state.rng() < dt * 1.4) {
      state.ball.owner = p;
      state.ball.x = p.x; state.ball.y = p.y;
      return;
    }
  }
}
