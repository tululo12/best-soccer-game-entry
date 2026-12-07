// DERBY DAY match flow: kickoff, goals, full time, penalty shootout.
// Key declarations: startMatch, scoreGoal, endMatch, startPenalties, updateMatch.
"use strict";
var DD = window.DD || (window.DD = {});

function newStats() {
  return {
    shots: { SOL: 0, NOR: 0 }, passes: { SOL: 0, NOR: 0 },
    saves: { SOL: 0, NOR: 0 }, possession: { SOL: 0, NOR: 0 }, fouls: { SOL: 0, NOR: 0 }
  };
}

function startMatch(state, durationSec) {
  state.sol = createTeam("SOL");
  state.nor = createTeam("NOR");
  state.ball = makeBall();
  state.score = { SOL: 0, NOR: 0 };
  state.stats = newStats();
  state.duration = durationSec || 180;
  state.clock = 0;
  state.phase = "play";
  state.goalBanner = 0;
  state.saveFlash = 0;
  state.foulFlash = 0;
  state.charge = 0;
  state.shot = null;
  state.penalties = null;
  state.winner = null;
  state.penFinal = false;
  state.penScored = false;
  state.controlled = state.sol[5];
  kickoff(state, "SOL");
  whistle(1);
}

function kickoff(state, side) {
  var all = state.sol.concat(state.nor);
  for (var i = 0; i < all.length; i++) {
    all[i].x = all[i].homeX;
    all[i].y = all[i].homeY;
    all[i].vx = 0; all[i].vy = 0;
    all[i].dive = 0; all[i].slide = 0; all[i].celebrate = 0;
  }
  var c = pitchPoint(0.5, 0.5);
  state.ball.x = c.x; state.ball.y = c.y;
  state.ball.vx = 0; state.ball.vy = 0; state.ball.z = 0; state.ball.vz = 0;
  state.ball.trail.length = 0;
  var team = side === "SOL" ? state.sol : state.nor;
  state.ball.owner = team[5];
  state.ball.owner.x = c.x - (side === "SOL" ? 14 : -14);
  state.ball.owner.y = c.y;
  state.controlled = state.sol[5];
}

function scoreGoal(state, side) {
  if (state.phase === "goal" || state.phase === "fulltime") return;
  if (state.phase !== "penalties") state.score[side]++;
  state.goalBanner = 2.6;
  state.goalSide = side;
  if (state.phase === "penalties") state.penScored = true;
  else state.phase = "goal";
  state.goalT = 2.6;
  DD.netRipple = 1;
  crowdReactsToGoal(state.rng);
  crowdCheer();
  whistle(1);
  var team = side === "SOL" ? state.sol : state.nor;
  for (var i = 0; i < team.length; i++) team[i].celebrate = 2.4;
}

function resetForThrowIn(state) {
  var side = state.ball.lastTouch === "SOL" ? "NOR" : "SOL";
  var team = side === "SOL" ? state.sol : state.nor;
  var taker = team[3];
  state.ball.x = Math.max(DD.PITCH.x + 14, Math.min(DD.PITCH.x + DD.PITCH.w - 14, state.ball.x));
  state.ball.y = Math.max(DD.PITCH.y + 12, Math.min(DD.PITCH.y + DD.PITCH.h - 12, state.ball.y));
  state.ball.vx = 0; state.ball.vy = 0; state.ball.z = 0; state.ball.vz = 0;
  state.ball.owner = taker;
  taker.x = state.ball.x; taker.y = state.ball.y;
}

function updateMatch(state, dt) {
  if (state.phase === "play") {
    state.clock += dt;
    if (state.ball.owner) state.stats.possession[state.ball.owner.side] += dt;
    if (state.clock >= state.duration) endMatch(state);
  } else if (state.phase === "goal") {
    state.goalT -= dt;
    state.goalBanner = Math.max(0, state.goalT);
    if (state.goalT <= 0) {
      if (state.clock >= state.duration) endMatch(state);
      else { state.phase = "play"; kickoff(state, state.goalSide === "SOL" ? "NOR" : "SOL"); }
    }
  } else if (state.phase === "penalties") {
    updatePenalties(state, dt);
  }
  state.saveFlash = Math.max(0, state.saveFlash - dt);
  state.foulFlash = Math.max(0, state.foulFlash - dt);
  DD.netRipple = Math.max(0, (DD.netRipple || 0) - dt * 0.5);
  var all = state.sol.concat(state.nor);
  for (var i = 0; i < all.length; i++) {
    all[i].celebrate = Math.max(0, all[i].celebrate - dt);
    all[i].slide = Math.max(0, all[i].slide - dt);
  }
}

function slideTackle(state, p) {
  p.slide = 0.5;
  var carrier = state.ball.owner;
  if (!carrier || carrier.side === p.side) return;
  var d = Math.hypot(p.x - carrier.x, p.y - carrier.y);
  if (d < 30) {
    if (state.rng() < 0.45) {
      state.stats.fouls[p.side]++;
      state.foulFlash = 1.4;
      whistle(1);
      resetForThrowIn(state);
      state.ball.owner = carrier;
    } else {
      state.ball.owner = p;
      state.ball.x = p.x; state.ball.y = p.y;
    }
  }
}

function endMatch(state) {
  whistle(3);
  if (state.score.SOL === state.score.NOR) {
    startPenalties(state);
    return;
  }
  state.phase = "fulltime";
  state.winner = state.score.SOL > state.score.NOR ? "SOL" : "NOR";
  var winTeam = state.winner === "SOL" ? state.sol : state.nor;
  for (var i = 0; i < winTeam.length; i++) winTeam[i].celebrate = 3;
  crowdReactsToGoal(state.rng);
}

function startPenalties(state) {
  state.phase = "penalties";
  state.penalties = { round: 0, sol: 0, nor: 0, turn: "SOL", t: 0, result: "" };
  setupPenaltyKick(state);
}

function setupPenaltyKick(state) {
  var pen = state.penalties;
  var attackingRight = pen.turn === "SOL";
  var spot = pitchPoint(attackingRight ? 0.905 : 0.095, 0.5);
  state.ball.x = spot.x; state.ball.y = spot.y;
  state.ball.vx = 0; state.ball.vy = 0; state.ball.z = 0; state.ball.vz = 0;
  state.ball.owner = null;
  var kicker = (attackingRight ? state.sol : state.nor)[5];
  kicker.x = spot.x - (attackingRight ? 26 : -26);
  kicker.y = spot.y;
  state.penKicker = kicker;
  var penKeeper = keeperOf(state, attackingRight ? "NOR" : "SOL");
  penKeeper.x = attackingRight ? DD.PITCH.x + DD.PITCH.w - 30 : DD.PITCH.x + 30;
  penKeeper.y = DD.PITCH.y + DD.PITCH.h / 2;
  penKeeper.dive = 0;
  penKeeper.saveCd = 0;
  pen.t = 0;
  pen.kicked = false;
}

function updatePenalties(state, dt) {
  var pen = state.penalties;
  pen.t += dt;
  updateBallFlight(state, dt);
  updateKeeper(state, keeperOf(state, "SOL"), dt);
  updateKeeper(state, keeperOf(state, "NOR"), dt);
  if (!pen.kicked && pen.t > 0.7) {
    pen.kicked = true;
    var aimHigh = state.rng() < 0.5;
    var place = 34 + state.rng() * 28;
    var penGoalX = pen.turn === "SOL" ? DD.PITCH.x + DD.PITCH.w : DD.PITCH.x;
    var penAimY = DD.PITCH.y + DD.PITCH.h / 2 + (aimHigh ? -place : place);
    state.penKicker.y += aimHigh ? -18 : 18;
    kickBallTo(state.ball, penGoalX, penAimY, 700 + state.rng() * 120, 120 + state.rng() * 80);
    state.ball.lastTouch = pen.turn;
    state.shot = { side: pen.turn, charge: 0.7 };
  }
  if (pen.kicked && pen.t > 2.4) {
    var scored = !!state.penScored;
    state.penScored = false;
    state.goalBanner = 0;
    pen.result = scored ? "SCORED" : "SAVED / MISSED";
    if (scored) { if (pen.turn === "SOL") pen.sol++; else pen.nor++; }
    pen.round++;
    if (pen.round >= 6 && pen.sol !== pen.nor) {
      state.phase = "fulltime";
      state.winner = pen.sol > pen.nor ? "SOL" : "NOR";
      state.penFinal = true;
      var penWin = state.winner === "SOL" ? state.sol : state.nor;
      for (var w = 0; w < penWin.length; w++) penWin[w].celebrate = 3;
      crowdReactsToGoal(state.rng);
      whistle(3);
      return;
    }
    if (pen.round >= 10) {
      state.phase = "fulltime";
      state.winner = pen.sol >= pen.nor ? "SOL" : "NOR";
      state.penFinal = true;
      var lateWin = state.winner === "SOL" ? state.sol : state.nor;
      for (var q = 0; q < lateWin.length; q++) lateWin[q].celebrate = 3;
      crowdReactsToGoal(state.rng);
      whistle(3);
      return;
    }
    pen.turn = pen.turn === "SOL" ? "NOR" : "SOL";
    setupPenaltyKick(state);
  }
}
