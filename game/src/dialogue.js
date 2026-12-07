// Dialogue: the speech panel under the scene, with a typewriter reveal
// and a speaker name. Clicking the panel shows the whole line at once.
export const PANEL_Y = 566;
export const PANEL_H = 78;

export function sayLine(state, speaker, text) {
  state.dialogue = { speaker, text, shownAt: state.t, full: false };
}

export function drawDialoguePanel(ctx, state, t, frozen) {
  const d = state.dialogue;
  ctx.save();
  ctx.fillStyle = 'rgba(16, 11, 24, 0.92)';
  ctx.fillRect(0, PANEL_Y, 1280, PANEL_H);
  ctx.fillStyle = '#2a1f3d';
  ctx.fillRect(0, PANEL_Y, 1280, 2);
  // Speaker tag.
  ctx.fillStyle = '#ffd678';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const name = d.speaker ? d.speaker + ':' : '';
  ctx.fillText(name, 28, PANEL_Y + 26);
  // The line, revealed letter by letter unless frozen or clicked through.
  const full = d.text || '';
  let shown = full;
  if (!frozen && !d.full) {
    const elapsed = t - (d.shownAt ?? t);
    const n = Math.floor(elapsed * 34);
    shown = full.slice(0, Math.min(n, full.length));
    if (n >= full.length) d.full = true;
  }
  ctx.fillStyle = '#f3e9d2';
  ctx.font = 'italic 20px Georgia, serif';
  wrapText(ctx, shown, 28, PANEL_Y + 52, 1224, 24);
  // Continue hint while a line is still typing.
  if (shown.length < full.length) {
    ctx.fillStyle = '#c9b98a';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to skip ▸', 1252, PANEL_Y + 24);
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}
