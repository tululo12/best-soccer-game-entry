// DERBY DAY broadcast camera: follows the ball, zooms into the attacking third and goal mouth.
// Key declarations: broadcastCameraFollowBall, applyCamera, setShotCamera.
"use strict";
var DD = window.DD || (window.DD = {});
DD.camera = { x: 640, y: 360, zoom: 1 };
DD.broadcastOff = false;

function broadcastCameraFollowBall(state, dt) {
  var cam = DD.camera;
  if (state.shotCam) {
    cam.x = state.shotCam.x;
    cam.y = state.shotCam.y;
    cam.zoom = state.shotCam.zoom;
    clampCamera(cam);
    return cam;
  }
  var tx = 640, ty = 360, tz = 1;
  if (!DD.broadcastOff && state.ball && state.phase !== "fulltime") {
    var fx = (state.ball.x - DD.PITCH.x) / DD.PITCH.w;
    var edge = Math.abs(fx - 0.5) * 2;
    tz = 1.18 + edge * 0.92;
    tx = state.ball.x + state.ball.vx * 0.12;
    ty = state.ball.y + state.ball.vy * 0.12;
    var blend = Math.min(1, tz - 0.55);
    tx = 640 + (tx - 640) * blend;
    ty = 360 + (ty - 360) * blend;
  }
  var k = Math.min(1, (dt || 0.016) * 3.4);
  cam.x += (tx - cam.x) * k;
  cam.y += (ty - cam.y) * k;
  cam.zoom += (tz - cam.zoom) * k;
  clampCamera(cam);
  return cam;
}

function clampCamera(cam) {
  var vw = 1124 / cam.zoom;
  var vh = 564 / cam.zoom;
  if (vw >= 1200) cam.x = 640;
  else cam.x = Math.max(40 + vw / 2, Math.min(1240 - vw / 2, cam.x));
  if (vh >= 640) cam.y = 360;
  else cam.y = Math.max(40 + vh / 2, Math.min(680 - vh / 2, cam.y));
  return cam;
}

function applyCamera(ctx) {
  var cam = DD.camera;
  ctx.translate(640, 360);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
}

function setShotCamera(state, name) {
  if (name === "attack") state.shotCam = { x: 735, y: 300, zoom: 2.35 };
  else if (name === "goal") state.shotCam = { x: 972, y: 345, zoom: 2.15 };
  else state.shotCam = { x: 640, y: 360, zoom: 1 };
  return state.shotCam;
}

function toggleBroadcastCamera() {
  DD.broadcastOff = !DD.broadcastOff;
  return DD.broadcastOff;
}
