// DERBY DAY players: completeness depth feel look structure — squads, stamina, leaping headers, control switching, big readable kits.
// Key declarations: createTeam, updateStamina, switchPlayer, drawPlayer.
"use strict";
var DD = window.DD || (window.DD = {});
DD.PLAYER_SCALE = 1.85;

var SOL_FORMATION = [
  { role: "GK", fx: 0.035, fy: 0.50, num: 1 },
  { role: "DEF", fx: 0.16, fy: 0.30, num: 4 },
  { role: "DEF", fx: 0.16, fy: 0.70, num: 5 },
  { role: "MID", fx: 0.34, fy: 0.42, num: 8 },
  { role: "MID", fx: 0.34, fy: 0.62, num: 10 },
  { role: "FWD", fx: 0.47, fy: 0.38, num: 9 },
  { role: "FWD", fx: 0.47, fy: 0.64, num: 11 }
];

function createTeam(side) {
  var team = [];
  for (var i = 0; i < SOL_FORMATION.length; i++) {
    var f = SOL_FORMATION[i];
    var fx = side === "SOL" ? f.fx : 1 - f.fx;
    var fy = side === "SOL" ? f.fy : 1 - f.fy;
    var pt = pitchPoint(fx, fy);
    team.push({
      side: side, role: f.role, num: f.num,
      x: pt.x, y: pt.y, homeX: pt.x, homeY: pt.y,
      vx: 0, vy: 0, stamina: 1, phase: i * 1.7,
      dive: 0, diveDir: 0, slide: 0, celebrate: 0
    });
  }
  return team;
}

function updateStamina(player, sprinting, dt) {
  if (sprinting) player.stamina = Math.max(0.12, player.stamina - dt * 0.16);
  else player.stamina = Math.min(1, player.stamina + dt * 0.045);
  return player.stamina;
}

function playerSpeed(player, sprinting) {
  var base = player.role === "FWD" ? 196 : player.role === "MID" ? 186 : 176;
  var tired = 0.62 + 0.38 * player.stamina;
  return base * tired * (sprinting && player.stamina > 0.2 ? 1.45 : 1);
}

function switchPlayer(state) {
  var mates = state.sol.filter(function (p) { return p.role !== "GK"; });
  var best = null, bestD = 1e9;
  for (var i = 0; i < mates.length; i++) {
    var d = Math.hypot(mates[i].x - state.ball.x, mates[i].y - state.ball.y);
    if (mates[i] !== state.controlled && d < bestD) { bestD = d; best = mates[i]; }
  }
  if (best) state.controlled = best;
  return state.controlled;
}

function movePlayerToward(player, tx, ty, speed, dt) {
  var dx = tx - player.x, dy = ty - player.y;
  var d = Math.hypot(dx, dy);
  if (d < 3) { player.vx = 0; player.vy = 0; return; }
  var step = Math.min(d, speed * dt);
  player.vx = (dx / d) * speed;
  player.vy = (dy / d) * speed;
  player.x += (dx / d) * step;
  player.y += (dy / d) * step;
  player.phase += dt * 11;
}

function drawPlayer(ctx, p, controlled) {
  var S = DD.PLAYER_SCALE * (p.drawMul || 1);
  var bob = Math.sin(p.phase) * 1.6 * S;
  var diveY = p.dive > 0 ? p.diveDir * 20 * S : 0;
  var leap = p.headerT > 0 ? Math.sin(Math.min(1, p.headerT / 0.7) * Math.PI) * 15 * S : 0;
  var py = p.y + diveY - leap;
  var slideY = p.slide > 0 ? 7 * S : 0;
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + diveY + 15 * S, 16 * S, 5.5 * S, 0, 0, Math.PI * 2);
  ctx.fill();
  // Leap reads from the raised body over its separated ground shadow.
  if (controlled) {
    ctx.fillStyle = "rgba(255,230,0,0.20)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 13 * S, 23 * S, 9.5 * S, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffe600";
    ctx.lineWidth = 3 * S;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 13 * S, 23 * S, 9.5 * S, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  var legSwing = Math.sin(p.phase) * 5 * S;
  ctx.fillStyle = "#1a1a1a";
  ctx.beginPath();
  ctx.arc(p.x - 6.5 * S, py + 13 * S + legSwing * 0.4, 3.6 * S, 0, Math.PI * 2);
  ctx.arc(p.x + 6.5 * S, py + 13 * S - legSwing * 0.4, 3.6 * S, 0, Math.PI * 2);
  ctx.fill();
  var shirt = p.side === "SOL" ? "#f5a400" : "#0e7c86";
  var trim = p.side === "SOL" ? "#1a1a1a" : "#ffffff";
  if (p.role === "GK") { shirt = p.side === "SOL" ? "#e33f4e" : "#7b2ff7"; trim = "#ffffff"; }
  ctx.fillStyle = shirt;
  ctx.beginPath();
  if (p.dive > 0) ctx.ellipse(p.x, py + bob + slideY, 26 * S, 12 * S, p.diveDir * 0.5, 0, Math.PI * 2);
  else ctx.arc(p.x, py + bob + slideY, 14.5 * S, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = trim;
  ctx.lineWidth = 1.8 * S;
  ctx.stroke();
  if (p.dive > 0) {
    ctx.strokeStyle = "#f2c79b";
    ctx.lineWidth = 2.4 * S;
    ctx.beginPath();
    ctx.moveTo(p.x, py + bob);
    ctx.lineTo(p.x, (p.diveTargetY || py) + 4);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(p.x, (p.diveTargetY || py) + 4, 7.4 * S, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = 1.8 * S;
    ctx.stroke();
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath();
    ctx.arc(p.x, (p.diveTargetY || py) + 4, 3.2 * S, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#f2c79b";
  ctx.beginPath();
  ctx.arc(p.x, py - 10 * S + bob + slideY, (p.headerT > 0 ? 8.6 : 6.6) * S, 0, Math.PI * 2);
  ctx.fill();
  if (p.headerT > 0) {
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.2 * S;
    ctx.beginPath();
    ctx.arc(p.x, py - 10 * S + bob + slideY, 9.6 * S, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.strokeStyle = "#f2c79b";
    ctx.lineWidth = 2.8 * S;
    ctx.beginPath();
    ctx.moveTo(p.x - 12 * S, py - 2 * S);
    ctx.lineTo(p.x - 22 * S, py - 18 * S);
    ctx.moveTo(p.x + 12 * S, py - 2 * S);
    ctx.lineTo(p.x + 22 * S, py - 18 * S);
    ctx.stroke();
  }
  ctx.fillStyle = trim;
  ctx.font = "bold " + Math.round(13.5 * S) + "px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(p.num), p.x, py + 3 * S + bob + slideY);
  if (p.celebrate > 0) {
    ctx.strokeStyle = "#f2c79b";
    ctx.lineWidth = 2.2 * S;
    ctx.beginPath();
    ctx.moveTo(p.x - 13 * S, py - 4 * S);
    ctx.lineTo(p.x - 21 * S, py - 22 * S);
    ctx.moveTo(p.x + 13 * S, py - 4 * S);
    ctx.lineTo(p.x + 21 * S, py - 22 * S);
    ctx.stroke();
  }
  if (controlled || p.showStamina) drawStaminaBar(ctx, p);
}

function drawStaminaBar(ctx, p) {
  var bs = Math.min(1.6, p.drawMul || 1);
  var bw = 88 * bs, bh = 22 * bs;
  var bx = p.x - bw / 2, by = p.y - 62 * bs;
  ctx.fillStyle = "#1a1a1a";
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(bx + 3 * bs, by + 3 * bs, bw - 6 * bs, bh - 6 * bs);
  ctx.fillStyle = p.stamina > 0.35 ? "#2ecc40" : "#e33f4e";
  ctx.fillRect(bx + 4 * bs, by + 4 * bs, (bw - 8 * bs) * p.stamina, bh - 8 * bs);
  ctx.strokeStyle = "#1a1a1a";
  ctx.lineWidth = 3;
  ctx.strokeRect(bx, by, bw, bh);
}
