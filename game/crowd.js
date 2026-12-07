// DERBY DAY crowd: Mexican wave, flags, goal eruption with confetti.
// Key declarations: crowdWave, eruptOnGoal, drawCrowd, updateConfetti.
"use strict";
var DD = window.DD || (window.DD = {});

var CROWD_COLORS = ["#f5a400", "#0e7c86", "#e33f4e", "#ffffff", "#ffd23f", "#3f7fbf", "#f2c79b", "#7b2ff7"];
var crowdFans = [];
var confetti = [];
var crowdExcitement = 0;

function seedCrowd(rng) {
  crowdFans = [];
  for (var i = 0; i < 520; i++) {
    var zone = i % 4;
    var x, y;
    if (zone === 0) { x = 20 + rng() * 1240; y = 14 + rng() * 52; }
    else if (zone === 1) { x = 20 + rng() * 1240; y = 656 + rng() * 52; }
    else if (zone === 2) { x = 10 + rng() * 54; y = 90 + rng() * 540; }
    else { x = 1216 + rng() * 54; y = 90 + rng() * 540; }
    crowdFans.push({ x: x, y: y, c: CROWD_COLORS[Math.floor(rng() * CROWD_COLORS.length)], ph: rng() * 6.28 });
  }
}

function crowdWave(t, x) {
  return Math.max(0, Math.sin(x * 0.012 - t * 3.2)) * 7;
}

function eruptOnGoal(rng) {
  crowdExcitement = 3.4;
  for (var i = 0; i < 190; i++) {
    confetti.push({
      x: 80 + rng() * 1120, y: 50 + rng() * 160,
      vx: (rng() - 0.5) * 90, vy: 70 + rng() * 160,
      c: CROWD_COLORS[Math.floor(rng() * CROWD_COLORS.length)],
      rot: rng() * 6.28, life: 3.0 + rng() * 1.8
    });
  }
}

function updateConfetti(dt) {
  crowdExcitement = Math.max(0, crowdExcitement - dt);
  for (var i = confetti.length - 1; i >= 0; i--) {
    var c = confetti[i];
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.rot += dt * 5;
    c.life -= dt;
    if (c.life <= 0 || c.y > 720) confetti.splice(i, 1);
  }
}

function drawCrowd(ctx, t) {
  for (var i = 0; i < crowdFans.length; i++) {
    var f = crowdFans[i];
    var lift = crowdWave(t, f.x) + (crowdExcitement > 0 ? Math.abs(Math.sin(t * 9 + f.ph)) * 11 : Math.sin(t * 2 + f.ph) * 1.2);
    ctx.fillStyle = f.c;
    ctx.beginPath();
    ctx.arc(f.x, f.y - lift, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f2c79b";
    ctx.beginPath();
    ctx.arc(f.x, f.y - lift - 5, 2.6, 0, Math.PI * 2);
    ctx.fill();
    if (crowdExcitement > 0) {
      ctx.strokeStyle = f.c;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(f.x - 4, f.y - lift - 2);
      ctx.lineTo(f.x - 8, f.y - lift - 11);
      ctx.moveTo(f.x + 4, f.y - lift - 2);
      ctx.lineTo(f.x + 8, f.y - lift - 11);
      ctx.stroke();
    }
  }
  drawFlags(ctx, t);
  drawConfetti(ctx);
}

function drawFlags(ctx, t) {
  var spots = [[180, 46], [1080, 46], [240, 682], [1020, 682], [40, 180], [1240, 540]];
  for (var i = 0; i < spots.length; i++) {
    var x = spots[i][0], y = spots[i][1];
    var wave = Math.sin(t * 4 + i * 1.3) * 4;
    ctx.fillStyle = "#5a4632";
    ctx.fillRect(x, y - 22, 3, 26);
    ctx.fillStyle = i % 2 === 0 ? "#f5a400" : "#0e7c86";
    ctx.beginPath();
    ctx.moveTo(x + 3, y - 22);
    ctx.lineTo(x + 26, y - 17 + wave);
    ctx.lineTo(x + 3, y - 10);
    ctx.fill();
  }
}

function drawConfetti(ctx) {
  for (var i = 0; i < confetti.length; i++) {
    var c = confetti[i];
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.c;
    ctx.fillRect(-5, -2.5, 10, 5);
    ctx.restore();
  }
}
