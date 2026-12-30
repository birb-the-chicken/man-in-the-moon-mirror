var canvas = document.getElementById('sky');
var ctx = canvas.getContext('2d');
var slider = document.getElementById('light');
var angleLabel = document.getElementById('angleLabel');
var hint = document.getElementById('hint');
var counter = document.getElementById('counter');
var lis = document.querySelectorAll('#foundList li');
var W = canvas.width, H = canvas.height;
var cx = W / 2, cy = H / 2, R = 240;
var DEG = Math.PI / 180;
var dragging = false;
var hintLock = -1;
var flashT = -10000;
var flashFig = -1;
var foundCount = 0;
canvas.style.touchAction = 'none';

var maria = [
  [-0.2, -0.25, 0.22], [0.15, -0.3, 0.18], [-0.05, 0.05, 0.16],
  [0.25, 0.15, 0.12], [-0.3, 0.2, 0.14], [0.05, 0.3, 0.1], [0.32, -0.02, 0.07]
];

var highlands = [
  [0.35, -0.1, 0.1], [-0.38, -0.02, 0.08], [0.0, -0.55, 0.09],
  [-0.1, 0.45, 0.07], [0.45, 0.3, 0.06]
];

var figures = [
  { name: 'Haida boy', angle: 60, story: 'Haida tell of a boy who complained about gathering sticks, and the Moon is where he ended up.' },
  { name: 'Germanic stick thief', angle: 200, story: 'Old German tales put a man caught gathering sticks on the Sabbath up in the Moon.' },
  { name: 'Rabbit pounding rice', angle: 320, story: 'In East Asian folklore a rabbit pounds rice or medicine with a mortar on the Moon.' }
];
var figPos = [[-0.15, -0.1], [0.2, 0.18], [-0.12, 0.28]];
var found = [false, false, false];

var stars = [];
for (var i = 0; i < 140; i++) {
  stars.push({ x: (i * 7919) % W, y: (i * 104729) % H, s: 0.5 + ((i * 31) % 10) / 10, p: i * 0.37 });
}

var dirNames = ['the right', 'the lower right', 'below', 'the lower left', 'the left', 'the upper left', 'above', 'the upper right'];

function angDiff(a, b) {
  var d = Math.abs((((a - b) % 360) + 360) % 360);
  return d > 180 ? 360 - d : d;
}

function drawSky(t) {
  ctx.fillStyle = '#070b1f';
  ctx.fillRect(0, 0, W, H);
  for (var i = 0; i < stars.length; i++) {
    var s = stars[i];
    var alpha = 0.5 + 0.5 * Math.sin(t * 0.002 + s.p);
    ctx.fillStyle = 'rgba(255,255,240,' + (alpha * 0.8).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFigure(i, alpha) {
  if (alpha <= 0.01) return;
  var x = cx + figPos[i][0] * R, y = cy + figPos[i][1] * R, s = R * 0.15;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#2e2a2a';
  ctx.strokeStyle = '#2e2a2a';
  ctx.shadowColor = 'rgba(255,236,170,0.55)';
  ctx.shadowBlur = 6;
  ctx.lineWidth = s * 0.3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (i === 0) {
    ctx.arc(x, y - s * 0.7, s * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.3); ctx.lineTo(x, y + s * 0.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.7, y + s * 0.2); ctx.lineTo(x + s * 0.7, y - s * 0.1); ctx.stroke();
  } else if (i === 1) {
    ctx.arc(x, y - s * 0.7, s * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.3); ctx.lineTo(x, y + s * 0.9); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - s * 0.8, y - s * 0.2); ctx.lineTo(x + s * 0.8, y - s * 0.7);
    ctx.moveTo(x - s * 0.6, y + s * 0.2); ctx.lineTo(x + s * 0.7, y - s * 0.3);
    ctx.stroke();
  } else {
    ctx.ellipse(x, y + s * 0.3, s * 0.6, s * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + s * 0.35, y - s * 0.3, s * 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + s * 0.2, y - s * 0.9, s * 0.12, s * 0.5, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + s * 0.5, y - s * 0.9, s * 0.12, s * 0.5, -0.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawMoon(angleDeg, now) {
  var a = angleDeg * DEG;
  var lx = Math.cos(a), ly = Math.sin(a);

  var halo = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.35);
  halo.addColorStop(0, 'rgba(200,215,255,0.25)');
  halo.addColorStop(1, 'rgba(200,215,255,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = '#d9d6cc';
  ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);

  ctx.fillStyle = 'rgba(255,255,250,0.6)';
  for (var h = 0; h < highlands.length; h++) {
    ctx.beginPath();
    ctx.arc(cx + highlands[h][0] * R, cy + highlands[h][1] * R, highlands[h][2] * R, 0, Math.PI * 2);
    ctx.fill();
  }

  for (var m = 0; m < maria.length; m++) {
    var mx = cx + maria[m][0] * R, my = cy + maria[m][1] * R, mr = maria[m][2] * R;
    var mg = ctx.createRadialGradient(mx, my, mr * 0.2, mx, my, mr);
    mg.addColorStop(0, 'rgba(58,56,60,0.9)');
    mg.addColorStop(1, 'rgba(58,56,60,0.0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  var g = ctx.createLinearGradient(cx + lx * R, cy + ly * R, cx - lx * R, cy - ly * R);
  g.addColorStop(0, 'rgba(10,14,35,0)');
  g.addColorStop(0.5, 'rgba(10,14,35,0.35)');
  g.addColorStop(1, 'rgba(10,14,35,0.92)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);

  for (var q = 0; q < figures.length; q++) {
    var dq = angDiff(angleDeg, figures[q].angle);
    var fal = found[q] ? 0.85 : Math.max(0, 1 - dq / 20) * 0.9;
    drawFigure(q, fal);
  }

  ctx.restore();

  ctx.strokeStyle = 'rgba(220,230,255,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();

  var best = -1, bestD = 999;
  for (var f = 0; f < figures.length; f++) {
    if (!found[f]) {
      var d = angDiff(angleDeg, figures[f].angle);
      if (d < bestD) { bestD = d; best = f; }
    }
  }
  if (best >= 0 && bestD < 30) {
    var fa = figures[best].angle * DEG;
    ctx.strokeStyle = 'rgba(255,230,160,' + ((1 - bestD / 30) * 0.6).toFixed(3) + ')';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.04, fa - 0.25, fa + 0.25);
    ctx.stroke();
  }

  var k = (now - flashT) / 900;
  if (k >= 0 && k < 1) {
    ctx.strokeStyle = 'rgba(255,230,160,' + (1 - k).toFixed(3) + ')';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, R * (1 + k * 0.35), 0, Math.PI * 2);
    ctx.stroke();
    if (flashFig >= 0) {
      var fx = cx + figPos[flashFig][0] * R, fy = cy + figPos[flashFig][1] * R;
      ctx.strokeStyle = 'rgba(255,240,190,' + (1 - k).toFixed(3) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(fx, fy, R * (0.08 + k * 0.3), 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.fillStyle = '#ffd966';
  ctx.beginPath();
  ctx.arc(cx + lx * (R + 30), cy + ly * (R + 30), 7, 0, Math.PI * 2);
  ctx.fill();
}

function updateHint(angleDeg) {
  if (hintLock >= 0) {
    if (angDiff(angleDeg, figures[hintLock].angle) <= 25) return;
    hintLock = -1;
  }
  var idx = Math.round(((angleDeg % 360) + 360) % 360 / 45) % 8;
  var best = -1, bestD = 999;
  for (var f = 0; f < figures.length; f++) {
    if (!found[f]) {
      var d = angDiff(angleDeg, figures[f].angle);
      if (d < bestD) { bestD = d; best = f; }
    }
  }
  var msg = 'Light comes from ' + dirNames[idx] + '. Sweep it slowly and watch the maria for a face.';
  if (best >= 0 && bestD <= 10) msg = 'Hold it right there! A figure is coming through the maria.';
  else if (best >= 0 && bestD <= 20) msg = 'Warmer... something is surfacing near ' + dirNames[idx] + '.';
  else if (best >= 0 && bestD <= 30) msg = 'A faint shape flickers in the light. Keep sweeping.';
  if (hint) hint.textContent = msg;
}

function checkFigures(deg) {
  for (var i = 0; i < figures.length; i++) {
    if (!found[i] && angDiff(deg, figures[i].angle) <= 10) {
      found[i] = true;
      foundCount++;
      hintLock = i;
      flashFig = i;
      flashT = performance.now();
      if (lis[i]) {
        lis[i].textContent = figures[i].name + ' (found)';
        lis[i].style.color = '#ffe9a8';
      }
      if (counter) counter.textContent = foundCount + ' / 3';
      if (hint) {
        hint.textContent = foundCount === 3
          ? 'All three found! Sweep the light again to see them all at once. Last one: ' + figures[i].story
          : 'Found the ' + figures[i].name + '. ' + figures[i].story;
      }
    }
  }
}

function setAngle(deg) {
  var d = ((deg % 360) + 360) % 360;
  slider.value = Math.round(d);
  var v = parseFloat(slider.value) || 0;
  angleLabel.textContent = slider.value;
  updateHint(v);
  checkFigures(v);
}

function angleFromEvent(e) {
  var r = canvas.getBoundingClientRect();
  var px = (e.clientX - r.left) * (W / r.width) - cx;
  var py = (e.clientY - r.top) * (H / r.height) - cy;
  if (Math.hypot(px, py) < R * 0.15) return null;
  return Math.atan2(py, px) / DEG;
}

canvas.addEventListener('pointerdown', function (e) {
  e.preventDefault();
  var a = angleFromEvent(e);
  if (a === null) return;
  dragging = true;
  setAngle(a);
});
window.addEventListener('pointermove', function (e) {
  if (!dragging) return;
  var a = angleFromEvent(e);
  if (a !== null) setAngle(a);
});
window.addEventListener('pointerup', function () { dragging = false; });
window.addEventListener('pointercancel', function () { dragging = false; });

window.addEventListener('keydown', function (e) {
  if (e.target === slider) return;
  var cur = parseFloat(slider.value) || 0;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setAngle(cur - 2); }
  else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setAngle(cur + 2); }
});

slider.addEventListener('input', function () {
  var v = parseFloat(slider.value) || 0;
  angleLabel.textContent = slider.value;
  updateHint(v);
  checkFigures(v);
});

function frame(t) {
  var angle = parseFloat(slider.value) || 0;
  drawSky(t);
  drawMoon(angle, performance.now());
  requestAnimationFrame(frame);
}

if (canvas && ctx && slider) {
  var v0 = parseFloat(slider.value) || 0;
  angleLabel.textContent = slider.value;
  updateHint(v0);
  checkFigures(v0);
  requestAnimationFrame(frame);
}
