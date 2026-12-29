var canvas = document.getElementById('sky');
var ctx = canvas.getContext('2d');
var slider = document.getElementById('light');
var angleLabel = document.getElementById('angleLabel');
var hint = document.getElementById('hint');
var W = canvas.width, H = canvas.height;
var cx = W / 2, cy = H / 2, R = 240;
var DEG = Math.PI / 180;
var dragging = false;
canvas.style.touchAction = 'none';

var maria = [
  [-0.2, -0.25, 0.22], [0.15, -0.3, 0.18], [-0.05, 0.05, 0.16],
  [0.25, 0.15, 0.12], [-0.3, 0.2, 0.14], [0.05, 0.3, 0.1], [0.32, -0.02, 0.07]
];

var highlands = [
  [0.35, -0.1, 0.1], [-0.38, -0.02, 0.08], [0.0, -0.55, 0.09],
  [-0.1, 0.45, 0.07], [0.45, 0.3, 0.06]
];

var stars = [];
for (var i = 0; i < 140; i++) {
  stars.push({ x: (i * 7919) % W, y: (i * 104729) % H, s: 0.5 + ((i * 31) % 10) / 10, p: i * 0.37 });
}

var dirNames = ['the right', 'the lower right', 'below', 'the lower left', 'the left', 'the upper left', 'above', 'the upper right'];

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

function drawMoon(angleDeg) {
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

  ctx.restore();

  ctx.strokeStyle = 'rgba(220,230,255,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffd966';
  ctx.beginPath();
  ctx.arc(cx + lx * (R + 30), cy + ly * (R + 30), 7, 0, Math.PI * 2);
  ctx.fill();
}

function updateHint(angleDeg) {
  var idx = Math.round(((angleDeg % 360) + 360) % 360 / 45) % 8;
  if (hint) {
    hint.textContent = 'Light comes from ' + dirNames[idx] + '. Sweep it slowly and watch the maria for a face.';
  }
}

function setAngle(deg) {
  var d = ((deg % 360) + 360) % 360;
  slider.value = Math.round(d);
  angleLabel.textContent = slider.value;
  updateHint(parseFloat(slider.value));
}

function pointerAngle(e) {
  var r = canvas.getBoundingClientRect();
  var px = (e.clientX - r.left) * (W / r.width) - cx;
  var py = (e.clientY - r.top) * (H / r.height) - cy;
  return Math.atan2(py, px) / DEG;
}

canvas.addEventListener('pointerdown', function (e) {
  dragging = true;
  setAngle(pointerAngle(e));
  e.preventDefault();
});
window.addEventListener('pointermove', function (e) {
  if (dragging) setAngle(pointerAngle(e));
});
window.addEventListener('pointerup', function () { dragging = false; });
window.addEventListener('pointercancel', function () { dragging = false; });

slider.addEventListener('input', function () {
  angleLabel.textContent = slider.value;
  updateHint(parseFloat(slider.value) || 0);
});

function frame(t) {
  var angle = parseFloat(slider.value) || 0;
  drawSky(t);
  drawMoon(angle);
  requestAnimationFrame(frame);
}

if (canvas && ctx && slider) {
  angleLabel.textContent = slider.value;
  updateHint(parseFloat(slider.value) || 0);
  requestAnimationFrame(frame);
}
