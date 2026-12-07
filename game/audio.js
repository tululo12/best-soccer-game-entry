// DERBY DAY synthesized audio: referee whistle, kicks, crowd roar. No audio files.
// Key declarations: whistle, crowdCheer, kickSound, initAudio.
"use strict";
var DD = window.DD || (window.DD = {});

var audioCtx = null;

function initAudio() {
  if (audioCtx) return;
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  } catch (err) { audioCtx = null; }
}

function tone(freq, dur, type, gainVal, when) {
  if (!audioCtx) return;
  var t0 = audioCtx.currentTime + (when || 0);
  var osc = audioCtx.createOscillator();
  var gain = audioCtx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(gainVal || 0.12, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function whistle(times) {
  if (!audioCtx) return;
  for (var i = 0; i < (times || 1); i++) {
    tone(2200, 0.16, "square", 0.05, i * 0.22);
    tone(2350, 0.16, "square", 0.04, i * 0.22 + 0.03);
  }
}

function kickSound() {
  if (!audioCtx) return;
  tone(150, 0.09, "sine", 0.16, 0);
  tone(90, 0.12, "triangle", 0.10, 0.01);
}

function crowdCheer() {
  if (!audioCtx) return;
  var dur = 1.6;
  var buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * dur, audioCtx.sampleRate);
  var data = buffer.getChannelData(0);
  for (var i = 0; i < data.length; i++) {
    var env = Math.sin((i / data.length) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * 0.22 * env;
  }
  var src = audioCtx.createBufferSource();
  src.buffer = buffer;
  var filter = audioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 900;
  src.connect(filter);
  filter.connect(audioCtx.destination);
  src.start();
  tone(523, 0.3, "triangle", 0.06, 0.05);
  tone(659, 0.3, "triangle", 0.06, 0.18);
  tone(784, 0.45, "triangle", 0.07, 0.32);
}

function postClang() {
  if (!audioCtx) return;
  tone(1180, 0.25, "triangle", 0.08, 0);
  tone(1760, 0.18, "sine", 0.05, 0.02);
}
