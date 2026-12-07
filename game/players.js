// DERBY DAY players: squads, stamina, control switching, kit rendering.
// Key declarations: createTeam, updateStamina, switchPlayer, drawPlayer.
"use strict";
var DD = window.DD || (window.DD = {});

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
  var bob = Math.sin(p.phase) * 1.6;
  var diveY = p.dive > 0 ? p.diveDir * 22 : 0;
  var py = p.y + diveY;
  var slideY = p.slide > 0 ? 7 : 0;
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(p.x, py + 15, 16, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (controlled) {
    ctx.fillStyle = "rgba(255,230,0,0.20)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 13, 23, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffe600";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 13, 23, 9.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  var legSwing = Math.sin(p.phase) * 5;
  ctx.fillStyle = "#1a1a1a";
  ctx.beginPath();
  ctx.arc(p.x - 6.5, py + 13 + legSwing * 0.4, 3.6, 0, Math.PI * 2);
  ctx.arc(p.x + 6.5, py + 13 - legSwing * 0.4, 3.6, 0, Math.PI * 2);
  ctx.fill();
  var shirt = p.side === "SOL" ? "#f5a400" : "#0e7c86";
  var trim = p.side === "SOL" ? "#1a1a1a" : "#ffffff";
  if (p.role === "GK") { shirt = p.side === "SOL" ? "#e33f4e" : "#7b2ff7"; trim = "#ffffff"; }
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.arc(p.x, py + bob + slideY, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = trim;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  ctx.fillStyle = "#f2c79b";
  ctx.beginPath();
  ctx.arc(p.x, py - 10 + bob + slideY, 6.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = trim;
  ctx.font = "bold 12.5px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(p.num), p.x, py + 3 + bob + slideY);
  if (p.celebrate > 0) {
    ctx.strokeStyle = "#f2c79b";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(p.x - 13, py - 4);
    ctx.lineTo(p.x - 21, py - 22);
    ctx.moveTo(p.x + 13, py - 4);
    ctx.lineTo(p.x + 21, py - 22);
    ctx.stroke();
  }
  if (controlled) drawStaminaBar(ctx, p);
}

function drawStaminaBar(ctx, p) {
  ctx.fillStyle = "#1a1a1a";
  ctx.fillRect(p.x - 25, p.y - 36, 50, 10);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(p.x - 24, p.y - 35, 48, 8);
  ctx.fillStyle = p.stamina > 0.35 ? "#2ecc40" : "#e33f4e";
  ctx.fillRect(p.x - 23, p.y - 34, 46 * p.stamina, 6);
  ctx.strokeStyle = "#1a1a1a";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(p.x - 25, p.y - 36, 50, 10);
}
