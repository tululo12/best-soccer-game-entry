// DERBY DAY pitch rendering: completeness depth feel look structure — sunlit grass, full markings, rippling nets, living stands, team crests.
// Key declarations: drawPitch, drawMarkings, drawStands, drawGoals, drawShield.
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
    ctx.fillStyle = i % 2 === 0 ? "#7ed668" : "#6ecc59";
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
  ctx.strokeStyle = "rgba(255,210,63,0.85)";
  ctx.lineWidth = 5;
  for (var s = 0; s < 8; s++) {
    var sa = (s / 8) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(P.x + P.w / 2 + Math.cos(sa) * 14, P.y + P.h / 2 + Math.sin(sa) * 14);
    ctx.lineTo(P.x + P.w / 2 + Math.cos(sa) * 24, P.y + P.h / 2 + Math.sin(sa) * 24);
    ctx.stroke();
  }
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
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
  var bulge = DD.netRipple > 0 && dir > 0 ? 32 : 0;
  ctx.fillStyle = "rgba(255,255,255,0.42)";
  ctx.fillRect(dir > 0 ? gx : gx - 22, cy - gh / 2, 22 + bulge, gh);
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 2;
  for (var i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(dir > 0 ? gx : gx - 22, cy - gh / 2 + (gh / 4) * i);
    ctx.lineTo(dir > 0 ? gx + 22 + bulge : gx, cy - gh / 2 + (gh / 4) * i);
    ctx.stroke();
  }
  for (var j = 0; j <= 3; j++) {
    ctx.beginPath();
    ctx.moveTo(dir > 0 ? gx + j * 8 : gx - j * 8, cy - gh / 2);
    ctx.lineTo(dir > 0 ? gx + j * 8 + bulge * (j / 3) : gx - j * 8, cy + gh / 2);
    ctx.stroke();
  }
  if (bulge > 0) {
    ctx.strokeStyle = "rgba(255,255,255,0.98)";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.ellipse(gx + 22 + bulge, cy - 24, 16, 38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(gx + 18 + bulge, cy - 24, 26, 52, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,210,63,0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(gx + 14 + bulge, cy - 24, 36, 64, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 6;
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
  drawSunTifo(ctx, 39, 352);
  drawAuroraTifo(ctx, 1241, 352);
  drawBanner(ctx, 270, 6, "SOLSTICE", "#f5a400", "#1a1a1a");
  drawBanner(ctx, 690, 6, "NORTHLIGHT", "#0e7c86", "#ffffff");
  drawShield(ctx, 232, 8, "#f5a400", "#1a1a1a");
  drawShield(ctx, 1012, 8, "#0e7c86", "#ffffff");
  drawBanner(ctx, 480, 672, "DERBY DAY", "#ffd23f", "#123a5e");
}

function drawSunTifo(ctx, cx, cy) {
  ctx.strokeStyle = "#f5a400";
  ctx.lineWidth = 8;
  for (var i = 0; i < 8; i++) {
    var a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 27, cy + Math.sin(a) * 27);
    ctx.lineTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44);
    ctx.stroke();
  }
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath();
  ctx.arc(cx, cy, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f5a400";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#f5a400";
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fill();
}

function drawAuroraTifo(ctx, cx, cy) {
  var bands = ["#7bf1a8", "#37d0c4", "#0e7c86"];
  for (var b = 0; b < 3; b++) {
    ctx.strokeStyle = bands[b];
    ctx.lineWidth = 11 - b * 2;
    ctx.beginPath();
    for (var y = -52; y <= 52; y += 6) {
      var x = cx - 12 + b * 12 + Math.sin((y + 52) / 104 * Math.PI * 2) * 9;
      if (y === -52) ctx.moveTo(x, cy + y);
      else ctx.lineTo(x, cy + y);
    }
    ctx.stroke();
  }
}

function drawBanner(ctx, x, y, text, bg, fg) {
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, 320, 42);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, y, 320, 42);
  ctx.fillStyle = fg;
  ctx.font = "bold 30px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + 160, y + 22);
}

function drawShield(ctx, x, y, main, stripe) {
  ctx.fillStyle = main;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 34, y);
  ctx.lineTo(x + 34, y + 24);
  ctx.lineTo(x + 17, y + 40);
  ctx.lineTo(x, y + 24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = stripe;
  ctx.fillRect(x + 13, y + 3, 8, 26);
}
