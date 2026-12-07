// Paint kit: every brush the scenes share — gradients, rooms, windows,
// light, dust, and one readable little person drawn from a palette.
// All art is procedural canvas drawing; there are no image files.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function vgrad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [pos, color] of stops) g.addColorStop(pos, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

export function vignette(ctx, w = 1280, h = 560) {
  const g = ctx.createRadialGradient(640, h * 0.45, h * 0.35, 640, h * 0.5, h * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function glow(ctx, x, y, r, color, alpha = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace('A', String(alpha)));
  g.addColorStop(1, color.replace('A', '0'));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// A room: wall above the horizon, floor below it, with a soft light pool.
export function room(ctx, wallTop, wallBottom, floorTop, floorBottom, horizonY = 400) {
  vgrad(ctx, 0, 0, 1280, horizonY, [[0, wallTop], [1, wallBottom]]);
  vgrad(ctx, 0, horizonY, 1280, 560 - horizonY, [[0, floorTop], [1, floorBottom]]);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, horizonY - 2, 1280, 3);
}

// Floorboards: horizontal planks with a little grain.
export function floorboards(ctx, y0, y1, base, seam) {
  ctx.fillStyle = base;
  ctx.fillRect(0, y0, 1280, y1 - y0);
  ctx.strokeStyle = seam;
  ctx.lineWidth = 2;
  for (let y = y0 + 26; y < y1; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 1;
  const rnd = mulberry32(7);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 1280; const y = y0 + rnd() * (y1 - y0);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60 + rnd() * 90, y); ctx.stroke();
  }
}

// An arched window; skyFn(ctx, x, y, w, h, t) paints what is outside.
export function archedWindow(ctx, x, y, w, h, t, skyFn) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  skyFn(ctx, x, y, w, h, t);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + h * 0.55); ctx.lineTo(x + w, y + h * 0.55); ctx.stroke();
  ctx.restore();
}

// Floating motes: deterministic positions, drifting with time.
export function motes(ctx, t, seed, count, color, y0 = 60, y1 = 520) {
  const rnd = mulberry32(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const bx = rnd() * 1280;
    const by = y0 + rnd() * (y1 - y0);
    const sp = 6 + rnd() * 14;
    const x = bx + Math.sin(t * 0.4 + i * 1.7) * 9;
    const y = by - ((t * sp + i * 37) % (y1 - y0));
    const a = 0.25 + 0.35 * Math.abs(Math.sin(t + i));
    ctx.fillStyle = color.replace('A', String(a.toFixed(2)));
    ctx.beginPath();
    ctx.arc(x, y < y0 ? y + (y1 - y0) : y, 1.5 + rnd() * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// A shelf with jars and books along one wall.
export function shelf(ctx, x, y, w, jarColors) {
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(x, y, w, 12);
  ctx.fillStyle = '#54341f';
  ctx.fillRect(x, y, w, 4);
  const n = jarColors.length;
  const step = w / (n + 1);
  for (let i = 0; i < n; i++) {
    const jx = x + step * (i + 1);
    ctx.fillStyle = jarColors[i];
    ctx.beginPath();
    ctx.ellipse(jx, y - 16, 11, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(jx - 8, y - 28, 4, 14);
    ctx.fillStyle = '#c8a86a';
    ctx.fillRect(jx - 7, y - 36, 14, 7);
  }
}

// A wooden table seen from the front.
export function table(ctx, x, y, w, h, top, leg) {
  ctx.fillStyle = top;
  ctx.fillRect(x, y, w, 14);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(x, y, w, 4);
  ctx.fillStyle = leg;
  ctx.fillRect(x + 10, y + 14, 14, h - 14);
  ctx.fillRect(x + w - 24, y + 14, 14, h - 14);
}

// One readable little person, feet at (x, y), height ~190*s.
// opts: skin, robe, trim, hat ('pointed'|'fedora'|'goggles'|'helmet'|'cap'|null),
// hair, suit (draws legs instead of a robe), arm ('down'|'point'|'raise').
export function drawFigure(ctx, x, y, s, opts) {
  const o = { skin: '#e8b98a', robe: '#5a4a8a', trim: '#ffd678', hat: null, hair: '#3a2a1a', suit: false, arm: 'down', ...opts };
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath(); ctx.ellipse(0, 2, 46, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Body.
  if (o.suit) {
    ctx.fillStyle = o.robe;
    ctx.beginPath(); ctx.moveTo(-26, -96); ctx.lineTo(26, -96); ctx.lineTo(22, -18); ctx.lineTo(-22, -18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a2118';
    ctx.fillRect(-20, -18, 15, 20); ctx.fillRect(5, -18, 15, 20);
    ctx.fillStyle = o.trim; ctx.fillRect(-26, -96, 52, 5);
  } else {
    ctx.fillStyle = o.robe;
    ctx.beginPath();
    ctx.moveTo(-24, -100);
    ctx.quadraticCurveTo(-34, -40, -40, 0);
    ctx.lineTo(40, 0);
    ctx.quadraticCurveTo(34, -40, 24, -100);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.trim;
    ctx.fillRect(-40, -4, 80, 6);
    ctx.beginPath(); ctx.moveTo(-24, -100); ctx.lineTo(24, -100); ctx.lineTo(20, -88); ctx.lineTo(-20, -88); ctx.closePath(); ctx.fill();
  }
  // Arms.
  ctx.strokeStyle = o.robe;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-20, -88); ctx.lineTo(-34, -52); ctx.stroke();
  if (o.arm === 'point') {
    ctx.beginPath(); ctx.moveTo(20, -88); ctx.lineTo(52, -78); ctx.stroke();
  } else if (o.arm === 'raise') {
    ctx.beginPath(); ctx.moveTo(20, -88); ctx.lineTo(44, -118); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(20, -88); ctx.lineTo(34, -52); ctx.stroke();
  }
  ctx.fillStyle = o.skin;
  ctx.beginPath(); ctx.arc(-34, -50, 7, 0, Math.PI * 2); ctx.fill();
  const hx = o.arm === 'point' ? 54 : o.arm === 'raise' ? 46 : 34;
  const hy = o.arm === 'point' ? -78 : o.arm === 'raise' ? -120 : -50;
  ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill();
  // Head.
  if (o.robot) {
    ctx.fillStyle = o.robotTint ?? '#b8bcc4';
    ctx.beginPath(); ctx.arc(0, -122, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a909c';
    ctx.fillRect(-24, -132, 48, 8);
    // Glowing slit eyes and a grille mouth.
    ctx.fillStyle = '#7ad0ff';
    ctx.fillRect(-13, -126, 10, 4);
    ctx.fillRect(3, -126, 10, 4);
    ctx.strokeStyle = '#3a4048';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, -110); ctx.lineTo(10, -110); ctx.stroke();
  } else {
    ctx.fillStyle = o.skin;
    ctx.beginPath(); ctx.arc(0, -122, 24, 0, Math.PI * 2); ctx.fill();
    // Hair behind the face: a cap over the top of the head only, never the eyes.
    ctx.fillStyle = o.hair;
    ctx.beginPath(); ctx.arc(0, -124, 23, Math.PI * 1.08, Math.PI * 1.92); ctx.fill();
    // Face.
    ctx.fillStyle = '#241a12';
    ctx.beginPath(); ctx.arc(-8, -122, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -122, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -114, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  // Hat.
  if (o.hat === 'pointed') {
    ctx.fillStyle = o.robe;
    ctx.beginPath(); ctx.moveTo(-26, -138); ctx.quadraticCurveTo(0, -196, 30, -142); ctx.quadraticCurveTo(0, -128, -26, -138); ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.trim; ctx.fillRect(-26, -142, 54, 6);
    ctx.fillStyle = '#ffd678'; ctx.beginPath(); ctx.arc(28, -146, 4, 0, Math.PI * 2); ctx.fill();
  } else if (o.hat === 'fedora') {
    ctx.fillStyle = '#4a3220';
    ctx.beginPath(); ctx.ellipse(0, -140, 34, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-18, -164, 36, 26);
    ctx.beginPath(); ctx.ellipse(0, -164, 18, 6, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = o.trim; ctx.fillRect(-18, -146, 36, 5);
  } else if (o.hat === 'goggles') {
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-9, -138, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(9, -138, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-18, -138); ctx.lineTo(-24, -136); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, -138); ctx.lineTo(24, -136); ctx.stroke();
    ctx.fillStyle = 'rgba(140, 220, 255, 0.5)';
    ctx.beginPath(); ctx.arc(-9, -138, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -138, 6, 0, Math.PI * 2); ctx.fill();
  } else if (o.hat === 'helmet') {
    ctx.fillStyle = '#b08a3e';
    ctx.beginPath(); ctx.arc(0, -122, 29, Math.PI, 0); ctx.fill();
    ctx.fillRect(-29, -124, 58, 8);
    ctx.fillStyle = 'rgba(180, 230, 255, 0.55)';
    ctx.beginPath(); ctx.arc(0, -120, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = o.skin;
    ctx.beginPath(); ctx.arc(0, -120, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath(); ctx.arc(-6, -121, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -121, 2.2, 0, Math.PI * 2); ctx.fill();
  } else if (o.hat === 'cap') {
    ctx.fillStyle = o.robe;
    ctx.beginPath(); ctx.arc(0, -132, 23, Math.PI, 0); ctx.fill();
    ctx.fillRect(-23, -134, 46, 6);
    ctx.beginPath(); ctx.ellipse(0, -130, 30, 6, 0, 0, Math.PI); ctx.fill();
  }
  ctx.restore();
}

// ---- Item painters: each draws centred at (x, y), size ~ s. ----
export function drawKey(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#e8c25a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-8, 0, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1, 0); ctx.lineTo(22, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(22, 8); ctx.stroke();
  ctx.restore();
}

export function drawVial(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#c98af0';
  ctx.beginPath(); ctx.moveTo(-7, -14); ctx.lineTo(7, -14); ctx.lineTo(10, 12); ctx.quadraticCurveTo(0, 20, -10, 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(-6, -10, 3, 18);
  ctx.fillStyle = '#8a5a2a'; ctx.fillRect(-8, -20, 16, 7);
  ctx.restore();
}

export function drawWrench(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.6);
  ctx.strokeStyle = '#b8bcc4'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 16); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -16, 8, 0.6, Math.PI * 1.7); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 18, 7, Math.PI * 0.4, Math.PI * 1.9); ctx.stroke();
  ctx.restore();
}

export function drawFuse(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#e8e4d8'; ctx.fillRect(-12, -8, 24, 16);
  ctx.fillStyle = '#c8a03a'; ctx.fillRect(-16, -8, 5, 16); ctx.fillRect(11, -8, 5, 16);
  ctx.fillStyle = '#7ad0ff'; ctx.fillRect(-6, -4, 12, 8);
  ctx.restore();
}

export function drawLedger(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#5a2a20'; ctx.fillRect(-13, -16, 26, 32);
  ctx.fillStyle = '#f3e9d2'; ctx.fillRect(-10, -13, 20, 26);
  ctx.strokeStyle = '#3a4a6a'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-7, -8 + i * 6); ctx.lineTo(7, -8 + i * 6); ctx.stroke(); }
  ctx.fillStyle = '#c0392b'; ctx.fillRect(4, -13, 6, 6);
  ctx.restore();
}

export function drawLever(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, -12); ctx.stroke();
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(0, -15, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a4a72'; ctx.fillRect(-9, 12, 18, 6);
  ctx.restore();
}

export function drawCylinder(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#c8a03a';
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-16, -12, 32, 12);
  ctx.fillStyle = '#8a6a2a';
  for (let i = -2; i <= 2; i++) { ctx.fillRect(i * 6 - 1, -12, 2, 12); }
  ctx.restore();
}

export function drawShard(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#4fe0c8';
  ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(10, 0); ctx.lineTo(4, 16); ctx.lineTo(-8, 10); ctx.lineTo(-10, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(5, -2); ctx.lineTo(-2, -4); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawNectar(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath(); ctx.moveTo(-6, -16); ctx.quadraticCurveTo(-12, 2, -8, 12); ctx.quadraticCurveTo(0, 18, 8, 12); ctx.quadraticCurveTo(12, 2, 6, -16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath(); ctx.arc(-3, -6, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawGear(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#b08a3e';
  for (let i = 0; i < 8; i++) {
    ctx.save(); ctx.rotate((i * Math.PI) / 4); ctx.fillRect(-3, -20, 6, 8); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6a4a1a'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawDecrypter(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#2a2f3a';
  ctx.fillRect(-12, -17, 24, 34);
  ctx.fillStyle = '#7ad0ff';
  ctx.fillRect(-9, -13, 18, 18);
  ctx.fillStyle = '#0a2030';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('0x9F', 0, 1);
  ctx.fillStyle = '#c8a03a';
  ctx.fillRect(-4, 5, 8, 10);
  ctx.restore();
}