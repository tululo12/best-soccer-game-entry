// DERBY DAY pitch rendering: sunlit grass, full markings, living stands.
// Key declarations: drawPitch, drawMarkings, drawStands, drawGoals.
"use strict";
var DD = window.DD || (window.DD = {});
DD.PITCH = { x: 96, y: 96, w: 1088, h: 528 };
DD.GOAL_H = 132;

function pitchPoint(fx, fy) {
  return { x: DD.PITCH.x + fx * DD.PITCH.w, y: DD.PITCH.y + fy * DD.PITCH.h };
}

function drawPitch(ctx) {
  var P = DD.PITCH;
  ctx.fillStyle = "#8fd0ee";
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = "#3f8f2e";
  ctx.fillRect(P.x - 26, P.y - 26, P.w + 52, P.h + 52);
  var stripes = 14;
  for (var i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#5cb84a" : "#4fa83e";
    ctx.fillRect(P.x + (P.w / stripes) * i, P.y, P.w / stripes + 1, P.h);
  }
  drawMarkings(ctx);
  drawGoals(ctx);
}

function drawMarkings(ctx) {
  var P = DD.PITCH;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.strokeRect(P.x, P.y, P.w, P.h);
  ctx.beginPath();
  ctx.moveTo(P.x + P.w / 2, P.y);
  ctx.lineTo(P.x + P.w / 2, P.y + P.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(P.x + P.w / 2, P.y + P.h / 2, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(P.x + P.w / 2, P.y + P.h / 2, 5, 0, Math.PI * 2);
  ctx.fill();
  drawBox(ctx, P.x, 1);
  drawBox(ctx, P.x + P.w, -1);
  drawCornerArcs(ctx);
}

function drawBox(ctx, goalX, dir) {
  var P = DD.PITCH, cy = P.y + P.h / 2;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.strokeRect(dir > 0 ? goalX : goalX - 150, cy - 150, 150, 300);
  ctx.strokeRect(dir > 0 ? goalX : goalX - 58, cy - 74, 58, 148);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(goalX + dir * 104, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(goalX + dir * 104, cy, 62, dir > 0 ? -0.93 : Math.PI - 0.93, dir > 0 ? 0.93 : Math.PI + 0.93);
  ctx.stroke();
}

function drawCornerArcs(ctx) {
  var P = DD.PITCH;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  var corners = [
    [P.x, P.y, 0], [P.x + P.w, P.y, Math.PI / 2],
    [P.x + P.w, P.y + P.h, Math.PI], [P.x, P.y + P.h, -Math.PI / 2]
  ];
  for (var i = 0; i < corners.length; i++) {
    ctx.beginPath();
    ctx.arc(corners[i][0], corners[i][1], 18, corners[i][2], corners[i][2] + Math.PI / 2);
    ctx.stroke();
    ctx.fillStyle = "#ffd23f";
    ctx.fillRect(corners[i][0] - 2, corners[i][1] - 16, 4, 16);
    ctx.fillStyle = "#e33f4e";
    ctx.beginPath();
    ctx.moveTo(corners[i][0] + 2, corners[i][1] - 16);
    ctx.lineTo(corners[i][0] + 14, corners[i][1] - 11);
    ctx.lineTo(corners[i][0] + 2, corners[i][1] - 6);
    ctx.fill();
  }
}

function drawGoals(ctx) {
  var P = DD.PITCH, cy = P.y + P.h / 2, gh = DD.GOAL_H;
  drawGoalAt(ctx, P.x, cy, gh, -1);
  drawGoalAt(ctx, P.x + P.w, cy, gh, 1);
}

function drawGoalAt(ctx, gx, cy, gh, dir) {
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(dir > 0 ? gx : gx - 22, cy - gh / 2, 22, gh);
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 1;
  for (var i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(dir > 0 ? gx : gx - 22, cy - gh / 2 + (gh / 4) * i);
    ctx.lineTo(dir > 0 ? gx + 22 : gx, cy - gh / 2 + (gh / 4) * i);
    ctx.stroke();
  }
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 5;
  ctx.strokeRect(dir > 0 ? gx : gx - 22, cy - gh / 2, 22, gh);
}

function drawStands(ctx, t) {
  ctx.fillStyle = "#f4e9d4";
  ctx.fillRect(0, 0, 1280, 78);
  ctx.fillRect(0, 642, 1280, 78);
  ctx.fillRect(0, 0, 78, 720);
  ctx.fillRect(1202, 0, 78, 720);
  ctx.fillStyle = "#123a5e";
  ctx.fillRect(0, 74, 1280, 5);
  ctx.fillRect(0, 641, 1280, 5);
  drawCrowd(ctx, t);
  drawBanner(ctx, 330, 8, "SOLSTICE", "#f5a400", "#1a1a1a");
  drawBanner(ctx, 700, 8, "NORTHLIGHT", "#0e7c86", "#ffffff");
  drawBanner(ctx, 500, 676, "DERBY DAY", "#123a5e", "#ffd23f");
}

function drawBanner(ctx, x, y, text, bg, fg) {
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, 250, 34);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, 250, 34);
  ctx.fillStyle = fg;
  ctx.font = "bold 24px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + 125, y + 18);
}
