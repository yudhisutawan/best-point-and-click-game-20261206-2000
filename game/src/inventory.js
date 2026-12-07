// Inventory: the strip at the bottom of the screen. Empty slots are drawn
// as dashed outlines so the strip reads as an inventory even before the
// player finds anything; found items are drawn by the scene's item painters.
export const STRIP_Y = 650;
export const STRIP_H = 70;
export const SLOT_SIZE = 52;

export function drawInventoryStrip(ctx, state, items) {
  ctx.save();
  ctx.fillStyle = '#17101f';
  ctx.fillRect(0, STRIP_Y, 1280, STRIP_H);
  ctx.fillStyle = '#2a1f3d';
  ctx.fillRect(0, STRIP_Y, 1280, 2);
  ctx.fillStyle = '#c9b98a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 28, STRIP_Y + STRIP_H / 2);
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = '#8d7fa8';
  const held = state.inv.map((id) => items[id].name).join('  ·  ');
  ctx.fillText(state.selected ? `Holding: ${items[state.selected].name} — click a hotspot to use it` : (held ? `${held} — click an item to hold it, then click a hotspot` : 'Click an item to hold it, then click a hotspot'), 150, STRIP_Y + STRIP_H / 2);
  // Two slots, centred.
  for (let i = 0; i < 2; i++) {
    const x = 640 - SLOT_SIZE - 8 + i * (SLOT_SIZE + 16);
    const y = STRIP_Y + (STRIP_H - SLOT_SIZE) / 2;
    const id = state.inv[i];
    ctx.fillStyle = '#241a33';
    ctx.fillRect(x, y, SLOT_SIZE, SLOT_SIZE);
    ctx.strokeStyle = state.selected === id && id ? '#ffd678' : '#5a4a72';
    ctx.lineWidth = state.selected === id && id ? 3 : 1.5;
    if (!id) ctx.setLineDash([5, 4]);
    ctx.strokeRect(x + 0.5, y + 0.5, SLOT_SIZE - 1, SLOT_SIZE - 1);
    ctx.setLineDash([]);
    if (id && items[id]) {
      items[id].draw(ctx, x + SLOT_SIZE / 2, y + SLOT_SIZE / 2, 0.8);
    }
  }
  ctx.restore();
}

// Returns the item id under point p, or null.
export function inventoryHit(p, inv, items) {
  for (let i = 0; i < 2; i++) {
    const x = 640 - SLOT_SIZE - 8 + i * (SLOT_SIZE + 16);
    const y = STRIP_Y + (STRIP_H - SLOT_SIZE) / 2;
    if (p.x >= x && p.x <= x + SLOT_SIZE && p.y >= y && p.y <= y + SLOT_SIZE) {
      return inv[i] ?? null;
    }
  }
  return null;
}
