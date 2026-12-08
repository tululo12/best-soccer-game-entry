// DERBY DAY heads-up display: scoreboard, match clock, goal and full-time screens.
// Key declarations: drawScoreboardClock, drawFullTime, drawGoalBanner, drawControlsHint.
"use strict";
var DD = window.DD || (window.DD = {});

function drawScoreboardClock(ctx, state) {
  ctx.fillStyle = "#256fae";
  ctx.fillRect(392, 78, 496, 84);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.strokeRect(392, 78, 496, 84);
  ctx.fillStyle = "#f5a400";
  ctx.fillRect(392, 78, 140, 84);
  ctx.fillStyle = "#0f96a0";
  ctx.fillRect(748, 78, 140, 84);
  ctx.fillStyle = "#1a1a1a";
  ctx.font = "bold 44px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("SOL", 462, 122);
  ctx.fillStyle = "#ffffff";
  ctx.fillText("NOR", 818, 122);
  var scoreText = state.score.SOL + " - " + state.score.NOR;
  var scorePx = 80;
  ctx.font = "bold " + scorePx + "px Verdana, sans-serif";
  while (ctx.measureText(scoreText).width > 200 && scorePx > 48) {
    scorePx -= 6;
    ctx.font = "bold " + scorePx + "px Verdana, sans-serif";
  }
  ctx.fillText(scoreText, 640, 124);
  ctx.font = "bold 84px Verdana, sans-serif";
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#123a5e";
  ctx.strokeText(matchMinute(state) + "'", 640, 206);
  ctx.fillStyle = "#ffd23f";
  ctx.fillText(matchMinute(state) + "'", 640, 206);
}

function matchMinute(state) {
  return Math.min(90, Math.floor((state.clock / state.duration) * 90));
}

function drawGoalBanner(ctx, state) {
  if (state.goalBanner <= 0) return;
  ctx.fillStyle = state.goalSide === "SOL" ? "#f5a400" : "#0e7c86";
  ctx.fillRect(310, 306, 660, 116);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 5;
  ctx.strokeRect(310, 306, 660, 116);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 94px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GOAL!", 640, 366);
}

function drawChargeBar(ctx, state) {
  if (state.charge <= 0) return;
  var p = state.controlled;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(p.x - 26, p.y - 48, 52, 9);
  ctx.fillStyle = state.charge > 0.85 ? "#e33f4e" : "#ffd23f";
  ctx.fillRect(p.x - 25, p.y - 47, 50 * state.charge, 7);
}

function drawFlashNotes(ctx, state) {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (state.saveFlash > 0) {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 40px Verdana, sans-serif";
    ctx.fillText("SAVED!", 640, 210);
  }
  if (state.foulFlash > 0) {
    ctx.fillStyle = "#ffd23f";
    ctx.font = "bold 36px Verdana, sans-serif";
    ctx.fillText("FOUL — FREE KICK", 640, 210);
  }
}

function drawControlsHint(ctx) {
  ctx.fillStyle = "rgba(255,255,255,0.90)";
  ctx.fillRect(330, 604, 620, 26);
  ctx.strokeStyle = "#123a5e";
  ctx.lineWidth = 2;
  ctx.strokeRect(330, 604, 620, 26);
  ctx.fillStyle = "#123a5e";
  ctx.font = "bold 17px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("WASD Move · Shift Sprint · X Pass · C Through · Z Cross · Space Shoot · Q Switch · B Cam", 640, 618);
}

function possessionShare(state) {
  var total = state.stats.possession.SOL + state.stats.possession.NOR;
  if (total <= 0) return 50;
  return Math.round((state.stats.possession.SOL / total) * 100);
}

function drawFullTime(ctx, state) {
  if (state.phase !== "fulltime") return;
  ctx.fillStyle = "#1d639e";
  ctx.fillRect(360, 392, 560, 240);
  ctx.strokeStyle = "#ffd23f";
  ctx.lineWidth = 5;
  ctx.strokeRect(360, 392, 560, 240);
  ctx.fillStyle = "#ffd23f";
  ctx.fillRect(360, 392, 560, 10);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 80px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("FULL TIME", 640, 434);
  ctx.font = "bold 64px Verdana, sans-serif";
  if (state.penFinal && state.penalties) {
    ctx.fillText(state.score.SOL + "-" + state.score.NOR + " · PENS " + state.penalties.sol + "-" + state.penalties.nor, 640, 486);
  } else {
    ctx.fillText("SOL " + state.score.SOL + " - " + state.score.NOR + " NOR", 640, 486);
  }
  ctx.fillStyle = "#ffd23f";
  ctx.font = "bold 56px Verdana, sans-serif";
  var winText = state.winner === "SOL" ? "SOLSTICE WIN" : "NORTHLIGHT WIN";
  ctx.fillText(winText, 640, 530);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px Verdana, sans-serif";
  var poss = possessionShare(state);
  ctx.fillText("Shots " + state.stats.shots.SOL + "-" + state.stats.shots.NOR + " · Saves " + state.stats.saves.SOL + "-" + state.stats.saves.NOR + " · Poss " + poss + "%", 640, 562);
  ctx.fillStyle = "#2ecc40";
  ctx.fillRect(530, 584, 220, 38);
  ctx.fillStyle = "#123a5e";
  ctx.font = "bold 28px Verdana, sans-serif";
  ctx.fillText("REMATCH", 640, 604);
}

function drawPenaltiesHud(ctx, state) {
  if (state.phase !== "penalties") return;
  ctx.fillStyle = "#123a5e";
  ctx.fillRect(390, 196, 500, 74);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.strokeRect(390, 196, 500, 74);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("PENALTIES  SOL " + state.penalties.sol + " - " + state.penalties.nor + " NOR", 640, 233);
}
