// room.js — draws the whole vault room in one canvas frame: bookshelf,
// painting, long-case clock, moonlit window, desk with keypad, safe with
// dial, rug, and the three-lock door. Pure drawing; input lives elsewhere.

import { BOOK_COLORS, BOOK_ROWS, HOTSPOTS, LOCKS, PALETTE as P, ROOM_H, ROOM_W } from './config.js';

// Deterministic pseudo-random so the room looks identical every frame.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function label(ctx, text, x, y, size = 15, color = P.brassBright, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `700 ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function shadowEllipse(ctx, x, y, rx, ry) {
  ctx.save();
  ctx.fillStyle = P.shadow;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------- walls

function drawWalls(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, 516);
  grad.addColorStop(0, P.wallTop);
  grad.addColorStop(1, P.wallBottom);
  rect(ctx, 0, 0, ROOM_W, 516, grad);

  // Wallpaper stripes and a faint damask dot grid.
  for (let x = 0; x < ROOM_W; x += 64) {
    rect(ctx, x, 0, 30, 430, 'rgba(255,255,255,0.028)');
  }
  ctx.fillStyle = 'rgba(236,210,138,0.07)';
  for (let y = 36; y < 420; y += 56) {
    for (let x = 32; x < ROOM_W; x += 64) {
      ctx.beginPath();
      ctx.arc(x + ((y / 56) % 2) * 32, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Crown moulding and wainscot panelling.
  rect(ctx, 0, 0, ROOM_W, 14, P.woodDark);
  rect(ctx, 0, 14, ROOM_W, 4, P.brassDark);
  rect(ctx, 0, 428, ROOM_W, 88, P.wainscot);
  rect(ctx, 0, 428, ROOM_W, 6, P.woodLight);
  for (let x = 24; x < ROOM_W - 90; x += 128) {
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, 446, 104, 54);
    ctx.strokeStyle = 'rgba(255,220,160,0.10)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 5, 451, 94, 44);
  }
  rect(ctx, 0, 508, ROOM_W, 8, P.woodDark);
}

function drawFloor(ctx) {
  const grad = ctx.createLinearGradient(0, 516, 0, ROOM_H);
  grad.addColorStop(0, P.floorA);
  grad.addColorStop(1, '#2b1d10');
  rect(ctx, 0, 516, ROOM_W, ROOM_H - 516, grad);
  // Planks converging toward a vanishing point behind the rug.
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let i = -8; i <= 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 72, 516);
    ctx.lineTo(640 + i * 150, ROOM_H);
    ctx.stroke();
  }
  for (const y of [540, 572, 612]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(ROOM_W, y);
    ctx.stroke();
  }
  // Warm pool of lamplight and a cool shaft from the window.
  const lamp = ctx.createRadialGradient(716, 560, 10, 716, 560, 330);
  lamp.addColorStop(0, 'rgba(255,190,90,0.20)');
  lamp.addColorStop(1, 'rgba(255,190,90,0)');
  rect(ctx, 360, 470, 760, 178, lamp);
  ctx.fillStyle = 'rgba(150,180,230,0.07)';
  ctx.beginPath();
  ctx.moveTo(690, 278);
  ctx.lineTo(796, 278);
  ctx.lineTo(880, 560);
  ctx.lineTo(700, 560);
  ctx.closePath();
  ctx.fill();
}

// ---------------------------------------------------------------- furniture

function drawBookshelf(ctx) {
  const { x, y, w, h } = HOTSPOTS[0];
  shadowEllipse(ctx, x + w / 2, y + h + 12, w / 2 + 14, 14);
  rect(ctx, x - 6, y - 12, w + 12, 16, P.woodDark); // cornice
  rect(ctx, x, y, w, h, P.woodDark);
  rect(ctx, x + 8, y + 8, w - 16, h - 16, '#241708');
  const rand = seeded(472);
  const shelfH = (h - 40) / 3;
  BOOK_ROWS.forEach((row, r) => {
    const top = y + 16 + r * shelfH;
    const base = top + shelfH - 14;
    let bx = x + 16;
    const slot = (w - 32) / row.length;
    row.forEach((color) => {
      const bw = slot - 3;
      const bh = shelfH - 34 - rand() * 16;
      rect(ctx, bx, base - bh, bw, bh, BOOK_COLORS[color]);
      rect(ctx, bx, base - bh, bw, 5, 'rgba(255,255,255,0.16)');
      rect(ctx, bx + 2, base - bh + 12, bw - 4, 3, 'rgba(236,210,138,0.55)');
      rect(ctx, bx + 2, base - 14, bw - 4, 3, 'rgba(236,210,138,0.4)');
      bx += slot;
    });
    rect(ctx, x + 8, base, w - 16, 9, P.wood);
    rect(ctx, x + 8, base, w - 16, 2, P.woodLight);
  });
  // A small brass plaque: the shelf is meant to be read.
  rect(ctx, x + w / 2 - 52, y + h - 24, 104, 18, P.brassDark);
  label(ctx, 'LIBRARY', x + w / 2, y + h - 14, 12, '#1d1508');
}

function drawPainting(ctx) {
  const { x, y, w, h } = HOTSPOTS[1];
  shadowEllipse(ctx, x + w / 2, y + h + 22, w / 2, 8);
  rect(ctx, x - 8, y - 8, w + 16, h + 16, P.brassDark);
  rect(ctx, x - 3, y - 3, w + 6, h + 6, '#5c4718');
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#3c2c3a');
  grad.addColorStop(1, '#191019');
  rect(ctx, x, y, w, h, grad);
  // The clockmaker: silhouette, white beard, a great clock behind him.
  ctx.fillStyle = 'rgba(236,210,138,0.20)';
  ctx.beginPath();
  ctx.arc(x + w - 44, y + 46, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,12,8,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w - 44, y + 46);
  ctx.lineTo(x + w - 44, y + 26);
  ctx.moveTo(x + w - 44, y + 46);
  ctx.lineTo(x + w - 58, y + 56);
  ctx.stroke();
  // Coat and shoulders, then a pale face framed by white hair and beard.
  ctx.fillStyle = '#17120f';
  ctx.beginPath();
  ctx.ellipse(x + 76, y + h + 8, 64, 60, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7e7462';
  ctx.beginPath(); // grey hair mass behind the face
  ctx.ellipse(x + 76, y + 72, 29, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b48c';
  ctx.beginPath(); // face
  ctx.ellipse(x + 76, y + 64, 20, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b7ab94';
  ctx.beginPath(); // beard tapering to a point over the coat
  ctx.moveTo(x + 56, y + 76);
  ctx.quadraticCurveTo(x + 58, y + 116, x + 76, y + 134);
  ctx.quadraticCurveTo(x + 94, y + 116, x + 96, y + 76);
  ctx.quadraticCurveTo(x + 76, y + 92, x + 56, y + 76);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,100,70,0.55)';
  ctx.lineWidth = 1.6;
  for (const dx of [-9, 0, 9]) {
    ctx.beginPath();
    ctx.moveTo(x + 76 + dx, y + 92);
    ctx.quadraticCurveTo(x + 76 + dx * 0.6, y + 114, x + 76, y + 130);
    ctx.stroke();
  }
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(x + 68, y + 62, 2.7, 0, Math.PI * 2);
  ctx.arc(x + 84, y + 62, 2.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a98f68'; // spectacles: he was a clockmaker, after all
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x + 68, y + 62, 7.5, 0, Math.PI * 2);
  ctx.arc(x + 84, y + 62, 7.5, 0, Math.PI * 2);
  ctx.moveTo(x + 75.5, y + 62);
  ctx.lineTo(x + 76.5, y + 62);
  ctx.stroke();
  ctx.fillStyle = P.brass; // coat buttons catching the light
  for (const by of [142, 156]) {
    ctx.beginPath();
    ctx.arc(x + 52, y + by, 3, 0, Math.PI * 2);
    ctx.arc(x + 100, y + by, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // The plaque: the clue in plain sight.
  rect(ctx, x + w / 2 - 66, y + h + 14, 132, 26, P.brass);
  rect(ctx, x + w / 2 - 66, y + h + 14, 132, 3, P.brassBright);
  label(ctx, 'HE LEFT AT 7:25', x + w / 2, y + h + 28, 16, '#241a08');
}

function drawClock(ctx, state, tMs) {
  const { x, y, w, h } = HOTSPOTS[2];
  shadowEllipse(ctx, x + w / 2, y + h + 12, w / 2 + 16, 13);
  // Case with an arched hood.
  ctx.fillStyle = P.woodDark;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 52);
  ctx.quadraticCurveTo(x + w / 2, y - 26, x + w, y + 52);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  rect(ctx, x - 6, y + h - 16, w + 12, 16, P.wood);
  // Face.
  const cx = x + w / 2;
  const cy = y + 84;
  ctx.fillStyle = P.paper;
  ctx.beginPath();
  ctx.arc(cx, cy, 47, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 5;
  ctx.stroke();
  const numerals = ['XII', 'III', 'VI', 'IX'];
  numerals.forEach((n, i) => {
    const a = (i * Math.PI) / 2 - Math.PI / 2;
    label(ctx, n, cx + Math.cos(a) * 34, cy + Math.sin(a) * 34, 13, P.ink);
  });
  for (let i = 0; i < 12; i += 1) {
    const a = (i * Math.PI) / 6;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40);
    ctx.lineTo(cx + Math.cos(a) * 45, cy + Math.sin(a) * 45);
    ctx.stroke();
  }
  const hourAngle = ((state.clock.hour % 12) + state.clock.minute / 60) * (Math.PI / 6) - Math.PI / 2;
  const minAngle = (state.clock.minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#1c1410';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * 24, cy + Math.sin(hourAngle) * 24);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minAngle) * 36, cy + Math.sin(minAngle) * 36);
  ctx.stroke();
  ctx.fillStyle = P.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  // Glass trunk: pendulum (swings once set) and two weights.
  rect(ctx, x + 16, y + 148, w - 32, 238, 'rgba(10,14,12,0.85)');
  ctx.strokeStyle = P.woodLight;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 16, y + 148, w - 32, 238);
  const swing = state.flags.clockSet ? Math.sin(tMs / 620) * 0.32 : 0.1;
  const px = cx + Math.sin(swing) * 150;
  const py = y + 168 + Math.cos(swing) * 150;
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, y + 168);
  ctx.lineTo(px, py);
  ctx.stroke();
  const bob = ctx.createRadialGradient(px - 6, py - 6, 2, px, py, 22);
  bob.addColorStop(0, P.brassBright);
  bob.addColorStop(1, P.brassDark);
  ctx.fillStyle = bob;
  ctx.beginPath();
  ctx.arc(px, py, 21, 0, Math.PI * 2);
  ctx.fill();
  for (const wx of [x + 30, x + w - 30]) {
    ctx.strokeStyle = 'rgba(201,162,75,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx, y + 160);
    ctx.lineTo(wx, y + 268);
    ctx.stroke();
    rect(ctx, wx - 7, y + 268, 14, 44, P.brassDark);
  }
  // Base compartment: dark until the right time opens it.
  rect(ctx, x + 14, y + h - 58, w - 28, 40, state.flags.clockSet ? '#120d08' : P.wood);
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 14, y + h - 58, w - 28, 40);
  if (state.flags.clockSet) label(ctx, 'OPEN', cx, y + h - 38, 13, P.brassBright);
}

function drawWindow(ctx) {
  const { x, y, w, h } = HOTSPOTS[3];
  rect(ctx, x - 8, y - 8, w + 16, h + 16, P.woodDark);
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#101c33');
  sky.addColorStop(1, '#24365c');
  rect(ctx, x, y, w, h, sky);
  const rand = seeded(1893);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 42; i += 1) {
    ctx.fillRect(x + rand() * w, y + rand() * h * 0.8, 2, 2);
  }
  // Moon with a halo, rooftops below.
  const halo = ctx.createRadialGradient(x + w - 42, y + 48, 4, x + w - 42, y + 48, 58);
  halo.addColorStop(0, 'rgba(220,232,255,0.75)');
  halo.addColorStop(1, 'rgba(220,232,255,0)');
  rect(ctx, x, y, w, h, halo);
  ctx.fillStyle = '#e9eef7';
  ctx.beginPath();
  ctx.arc(x + w - 42, y + 48, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(160,175,200,0.5)';
  ctx.beginPath();
  ctx.arc(x + w - 50, y + 42, 5, 0, Math.PI * 2);
  ctx.arc(x + w - 34, y + 56, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0b1220';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h - 34);
  ctx.lineTo(x + 38, y + h - 58);
  ctx.lineTo(x + 74, y + h - 34);
  ctx.lineTo(x + 108, y + h - 52);
  ctx.lineTo(x + w, y + h - 30);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  // Mullions and wine-red curtains.
  rect(ctx, x + w / 2 - 3, y, 6, h, P.woodDark);
  rect(ctx, x, y + h / 2 - 3, w, 6, P.woodDark);
  for (const side of [0, 1]) {
    const cx0 = side === 0 ? x - 4 : x + w - 26;
    ctx.fillStyle = P.wine;
    ctx.beginPath();
    ctx.moveTo(cx0, y - 6);
    ctx.lineTo(cx0 + 30, y - 6);
    ctx.quadraticCurveTo(cx0 + 12, y + h * 0.55, cx0 + 24, y + h + 4);
    ctx.lineTo(cx0, y + h + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(cx0 + (side === 0 ? 18 : 4), y, 5, h);
  }
  rect(ctx, x - 14, y - 16, w + 28, 8, P.brassDark);
}

function drawDesk(ctx, state, tMs) {
  const { x, y, w, h } = HOTSPOTS[4];
  shadowEllipse(ctx, x + w / 2, y + h + 12, w / 2 + 18, 13);
  // Lamp glow first, so it washes the desk and wall.
  const flicker = 0.92 + Math.sin(tMs / 340) * 0.05 + Math.sin(tMs / 97) * 0.03;
  const glow = ctx.createRadialGradient(x + 52, y - 34, 6, x + 52, y - 34, 240 * flicker);
  glow.addColorStop(0, P.lampGlow);
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  rect(ctx, x - 200, y - 280, 520, 470, glow);
  // Body, top, legs.
  rect(ctx, x, y + 18, w, h - 44, P.wood);
  rect(ctx, x - 10, y, w + 20, 20, P.woodLight);
  rect(ctx, x - 10, y, w + 20, 4, '#96703f');
  rect(ctx, x + 8, y + h - 28, 16, 28, P.woodDark);
  rect(ctx, x + w - 24, y + h - 28, 16, 28, P.woodDark);
  // Papers and an inkwell on top.
  ctx.save();
  ctx.translate(x + 128, y - 4);
  ctx.rotate(-0.06);
  rect(ctx, -42, -8, 84, 12, P.paper);
  ctx.fillStyle = 'rgba(43,33,24,0.65)';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(-34, -5 + i * 4, 62 - i * 12, 2);
  ctx.restore();
  rect(ctx, x + 196, y - 16, 18, 16, '#1c2733');
  // Lamp: stem, green shade, warm bulb.
  rect(ctx, x + 34, y - 6, 38, 7, P.brassDark);
  rect(ctx, x + 50, y - 58, 6, 54, P.brass);
  ctx.fillStyle = '#1f4d38';
  ctx.beginPath();
  ctx.moveTo(x + 22, y - 56);
  ctx.lineTo(x + 84, y - 56);
  ctx.lineTo(x + 70, y - 88);
  ctx.lineTo(x + 36, y - 88);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath();
  ctx.ellipse(x + 53, y - 54, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Drawer front with the keypad: display, 3x4 keys, status light.
  const dx = x + 66;
  const dy = y + 38;
  rect(ctx, dx, dy, 150, 92, P.woodDark);
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(dx, dy, 150, 92);
  label(ctx, 'DESK DRAWER', dx + 75, dy + 14, 13, P.brassBright);
  rect(ctx, dx + 16, dy + 26, 74, 22, '#0d1512');
  const shown = state.flags.drawerOpen ? 'OPEN' : state.keypadEntry.padEnd(4, '·');
  label(ctx, shown, dx + 53, dy + 38, 17, state.flags.drawerOpen ? '#7fe0a8' : '#ffd98c');
  ctx.fillStyle = state.flags.drawerOpen ? '#3ddc84' : '#e0483e';
  ctx.beginPath();
  ctx.arc(dx + 108, dy + 37, 7, 0, Math.PI * 2);
  ctx.fill();
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      rect(ctx, dx + 18 + c * 30, dy + 56 + r * 12, 24, 9, '#2c2119');
      rect(ctx, dx + 18 + c * 30, dy + 56 + r * 12, 24, 2, 'rgba(236,210,138,0.35)');
    }
  }
  // A plain side drawer for balance.
  rect(ctx, x + 14, y + 38, 40, 92, P.woodDark);
  ctx.strokeRect(x + 14, y + 38, 40, 92);
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(x + 34, y + 84, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawSafe(ctx, state) {
  const { x, y, w, h } = HOTSPOTS[5];
  shadowEllipse(ctx, x + w / 2, y + h + 12, w / 2 + 14, 12);
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#3d434b');
  body.addColorStop(1, '#22262c');
  rect(ctx, x, y, w, h, body);
  ctx.strokeStyle = '#11141a';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  rect(ctx, x + 10, y + 10, w - 20, h - 20, state.flags.safeOpen ? '#0c0e11' : '#2c3138');
  ctx.strokeStyle = 'rgba(236,210,138,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
  // Rivets.
  ctx.fillStyle = P.silver;
  for (const [rx, ry] of [[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16]]) {
    ctx.beginPath();
    ctx.arc(x + rx, y + ry, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.flags.safeOpen) {
    label(ctx, 'EMPTY', x + w / 2, y + h / 2, 16, 'rgba(199,204,212,0.6)');
  } else {
    // Dial wheel with tick marks and a pointer.
    const cx = x + w / 2;
    const cy = y + 58;
    ctx.fillStyle = '#171b20';
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 4;
    ctx.stroke();
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      label(ctx, String(i), cx + Math.cos(a) * 25, cy + Math.sin(a) * 25, 11, P.brassBright);
    }
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 44);
    ctx.lineTo(cx + 6, cy - 44);
    ctx.lineTo(cx, cy - 34);
    ctx.closePath();
    ctx.fill();
    // Handle bar.
    rect(ctx, cx - 30, y + h - 38, 60, 9, P.silver);
    rect(ctx, cx - 4, y + h - 44, 8, 20, P.iron);
  }
  // Brass maker's plate riveted across the bottom edge, year in plain sight.
  rect(ctx, x + w / 2 - 58, y + h - 13, 116, 24, P.brassDark);
  rect(ctx, x + w / 2 - 58, y + h - 13, 116, 3, P.brassBright);
  label(ctx, 'SAFE · EST. 1893', x + w / 2, y + h, 14, '#1d1508');
}

function drawRug(ctx, state) {
  const { x, y, w, h } = HOTSPOTS[6];
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 36, y);
  ctx.lineTo(x + w - 36, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.clip();
  rect(ctx, x, y, w, h, '#5d2231');
  rect(ctx, x + 18, y + 10, w - 36, h - 20, '#6e2434');
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 34, y + 18, w - 68, h - 36);
  ctx.strokeStyle = 'rgba(236,210,138,0.5)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 48, y + 26, w - 96, h - 52);
  // Diamond medallion.
  ctx.strokeStyle = 'rgba(236,210,138,0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 22);
  ctx.lineTo(x + w / 2 + 92, y + h / 2);
  ctx.lineTo(x + w / 2, y + h - 22);
  ctx.lineTo(x + w / 2 - 92, y + h / 2);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
  if (!state.flags.noteFound) {
    // One corner lifts, and a folded note peeks out: the plain-sight clue.
    ctx.fillStyle = P.paper;
    ctx.save();
    ctx.translate(x + w - 74, y + h - 26);
    ctx.rotate(-0.18);
    rect(ctx, -26, -12, 52, 24, P.paper);
    ctx.fillStyle = 'rgba(43,33,24,0.7)';
    ctx.fillRect(-18, -5, 36, 2.5);
    ctx.fillRect(-18, 2, 26, 2.5);
    ctx.restore();
    ctx.fillStyle = '#7c2a3d';
    ctx.beginPath();
    ctx.moveTo(x + w - 118, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w - 44, y + h - 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawLock(ctx, cx, cy, lock, open) {
  // Shackle, body, keyhole, numeral plate.
  ctx.strokeStyle = open ? '#8b929c' : P.silver;
  ctx.lineWidth = 7;
  ctx.beginPath();
  if (open) ctx.arc(cx + 12, cy - 16, 15, Math.PI * 0.9, Math.PI * 2.05);
  else ctx.arc(cx, cy - 14, 15, Math.PI, Math.PI * 2);
  ctx.stroke();
  const grad = ctx.createLinearGradient(cx - 24, cy, cx + 24, cy + 40);
  if (lock.id === 'brass') {
    grad.addColorStop(0, '#d9b45e');
    grad.addColorStop(1, '#8a6d2c');
  } else if (lock.id === 'gear') {
    grad.addColorStop(0, '#d5dae1');
    grad.addColorStop(1, '#7d848f');
  } else {
    grad.addColorStop(0, '#565d66');
    grad.addColorStop(1, '#2e3238');
  }
  ctx.fillStyle = grad;
  roundRect(ctx, cx - 25, cy - 14, 50, 46, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (lock.id === 'gear') {
    // Teeth around the gear lock's rim.
    ctx.fillStyle = '#aab1bb';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * 17, cy + 9 + Math.sin(a) * 17);
      ctx.rotate(a);
      ctx.fillRect(-3, -3, 7, 6);
      ctx.restore();
    }
  }
  ctx.fillStyle = '#14100c';
  ctx.beginPath();
  ctx.arc(cx, cy + 6, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 3, cy + 8, 6, 12);
  rect(ctx, cx - 17, cy + 36, 34, 17, open ? '#2f5d43' : '#1d1508');
  label(ctx, open ? 'OPEN' : lock.numeral, cx, cy + 45, open ? 11 : 14, open ? '#b8f0cd' : P.brassBright);
}

function drawDoor(ctx, state) {
  const { x, y, w, h } = HOTSPOTS[7];
  shadowEllipse(ctx, x + w / 2, y + h + 12, w / 2 + 16, 13);
  rect(ctx, x - 12, y - 14, w + 24, h + 14, P.woodDark);
  rect(ctx, x - 12, y - 14, w + 24, 6, P.brassDark);
  const escaped = state.phase === 'escaped';
  if (escaped) {
    // Open doorway: morning light spilling in.
    const light = ctx.createLinearGradient(x, y, x + w, y + h);
    light.addColorStop(0, '#ffe9b0');
    light.addColorStop(1, '#c98f3d');
    rect(ctx, x, y, w, h, light);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.moveTo(x + 20, y + h);
    ctx.lineTo(x + w - 10, y + 60);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    label(ctx, 'OUT', x + w / 2, y + 70, 30, '#5c3d10');
  } else {
    // Heavy planked door with iron bands.
    for (let i = 0; i < 4; i += 1) {
      rect(ctx, x + i * (w / 4), y, w / 4 - 2, h, i % 2 ? '#4a3018' : '#54381d');
    }
    for (const by of [y + 40, y + h / 2 - 8, y + h - 56]) {
      rect(ctx, x, by, w, 16, P.ironDark);
      ctx.fillStyle = P.silver;
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.arc(x + 16 + i * ((w - 32) / 4), by + 8, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    label(ctx, 'VAULT DOOR', x + w / 2, y + 24, 17, P.brassBright);
    const lockYs = [y + 128, y + 238, y + 348];
    LOCKS.forEach((lock, i) => {
      drawLock(ctx, x + w / 2, lockYs[i], lock, state.locksOpen[lock.id]);
      label(ctx, lock.name.toUpperCase(), x + w / 2, lockYs[i] + 66, 12, 'rgba(236,210,138,0.85)');
    });
  }
}

// ------------------------------------------------------------------- frame

export function drawRoom(ctx, state, hoverId, tMs) {
  ctx.clearRect(0, 0, ROOM_W, ROOM_H);
  drawWalls(ctx);
  drawFloor(ctx);
  drawWindow(ctx);
  drawPainting(ctx);
  drawBookshelf(ctx);
  drawClock(ctx, state, tMs);
  drawDesk(ctx, state, tMs);
  drawSafe(ctx, state);
  drawRug(ctx, state);
  drawDoor(ctx, state);

  // Dust motes drifting in the lamplight.
  const rand = seeded(725);
  ctx.fillStyle = 'rgba(255,226,170,0.35)';
  for (let i = 0; i < 26; i += 1) {
    const dx = 560 + rand() * 480;
    const dy = 120 + rand() * 380 + Math.sin(tMs / 1600 + i) * 6;
    ctx.beginPath();
    ctx.arc(dx, dy, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hover highlight with a name tag, so every click target answers at once.
  const spot = HOTSPOTS.find((s) => s.id === hoverId);
  if (spot && state.phase === 'playing') {
    ctx.save();
    ctx.strokeStyle = P.brassBright;
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(236,210,138,0.8)';
    ctx.shadowBlur = 14;
    roundRect(ctx, spot.x - 5, spot.y - 5, spot.w + 10, spot.h + 10, 10);
    ctx.stroke();
    ctx.restore();
    const tagW = Math.max(120, spot.label.length * 9.5 + 24);
    const tagX = Math.min(Math.max(spot.x + spot.w / 2 - tagW / 2, 6), ROOM_W - tagW - 6);
    const tagY = Math.max(8, spot.y - 42);
    ctx.fillStyle = 'rgba(16,12,8,0.92)';
    roundRect(ctx, tagX, tagY, tagW, 30, 8);
    ctx.fill();
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    label(ctx, spot.label, tagX + tagW / 2, tagY + 16, 16, P.brassBright);
  }

  // Vignette: the corners of the room fall away into unease.
  const vig = ctx.createRadialGradient(
    ROOM_W / 2, ROOM_H / 2, ROOM_H * 0.42,
    ROOM_W / 2, ROOM_H / 2, ROOM_W * 0.72,
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  rect(ctx, 0, 0, ROOM_W, ROOM_H, vig);
}
