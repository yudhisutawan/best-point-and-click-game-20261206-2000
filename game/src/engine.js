// Engine: the frame loop, mouse input, hover and click routing, and the
// drawing order (scene, objective bar, dialogue, inventory, ending).
// A scene supplies: paint(ctx, S, t), hotspots(S), items, characterRect(S),
// interact(id, S), onCharacter(S), opening(S), title and subtitle.
import { drawDialoguePanel, sayLine } from './dialogue.js';
import { drawInventoryStrip, inventoryHit } from './inventory.js';
import { blip } from './audio.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SCENE_H = 560;

export class Game {
  constructor(canvas, scene, opts = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scene = scene;
    this.frozen = !!opts.frozen;
    this.state = {
      flags: {},
      inv: [],
      selected: null,
      dialogue: { speaker: '', text: '' },
      objective: scene.objective0,
      won: false,
      moves: 0,
      hover: null,
      hoverLabel: '',
      t: 0,
    };
    this._bindInput();
  }

  start() {
    this.scene.opening(this);
    this._last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - this._last) / 1000);
      this._last = now;
      if (!this.frozen) this.state.t += dt;
      this.render(this.state.t);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  render(t) {
    const { ctx } = this;
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    this.scene.paint(ctx, this.state, t);
    this._drawHotspotGlow(t);
    this._drawObjectiveBar();
    drawDialoguePanel(ctx, this.state, t, this.frozen);
    drawInventoryStrip(ctx, this.state, this.scene.items);
    if (this.state.won) this._drawEnding(t);
    if (this.state.hoverLabel) this._drawHoverLabel();
  }

  // ---- public API the scenes and the ?shot= fast-forward use ----
  say(speaker, text) { sayLine(this.state, speaker, text); }
  hasItem(id) { return this.state.inv.includes(id); }
  addItem(id) {
    if (!this.hasItem(id)) this.state.inv.push(id);
    blip('pickup');
  }
  useItem(id) {
    this.state.inv = this.state.inv.filter((i) => i !== id);
    this.state.selected = null;
  }
  flag(name, value = true) { this.state.flags[name] = value; }
  isFlag(name) { return !!this.state.flags[name]; }
  setObjective(text) { this.state.objective = text; }
  win(text) {
    this.state.won = true;
    if (text) this.say(this.scene.character.name, text);
    blip('win');
  }
  clickHotspot(id) { this.state.moves++; this._activateHotspot(id); }

  snapshot() {
    const s = this.state;
    return {
      won: s.won, moves: s.moves, inv: [...s.inv], selected: s.selected,
      flags: { ...s.flags }, objective: s.objective,
      dialogue: { ...s.dialogue },
    };
  }

  // ---- input ----
  _bindInput() {
    const toGame = (e) => {
      const r = this.canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (VIEW_W / r.width),
        y: (e.clientY - r.top) * (VIEW_H / r.height),
      };
    };
    this.canvas.addEventListener('mousemove', (e) => {
      const p = toGame(e);
      this._updateHover(p);
    });
    this.canvas.addEventListener('click', (e) => {
      const p = toGame(e);
      this._click(p);
    });
  }

  _updateHover(p) {
    const s = this.state;
    s.hover = null;
    s.hoverLabel = '';
    if (p.y >= 650) return; // inventory strip: handled by its own hover
    const hot = this._hotspotAt(p);
    if (hot) {
      s.hover = hot.id;
      s.hoverLabel = hot.label;
      this.canvas.style.cursor = 'pointer';
      return;
    }
    const cr = this.scene.characterRect(this.state);
    if (cr && p.x >= cr.x && p.x <= cr.x + cr.w && p.y >= cr.y && p.y <= cr.y + cr.h) {
      s.hover = 'character';
      s.hoverLabel = `Talk to ${this.scene.character.name}`;
      this.canvas.style.cursor = 'pointer';
      return;
    }
    this.canvas.style.cursor = 'default';
  }

  _hotspotAt(p) {
    const list = this.scene.hotspots(this.state);
    for (let i = list.length - 1; i >= 0; i--) {
      const h = list[i];
      if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) return h;
    }
    return null;
  }

  _click(p) {
    const s = this.state;
    if (s.won) { location.reload(); return; }
    s.moves++;
    // Inventory strip: select / deselect an item.
    if (p.y >= 650) {
      const hit = inventoryHit(p, s.inv, this.scene.items);
      if (hit) {
        s.selected = s.selected === hit ? null : hit;
        blip('click');
      }
      return;
    }
    // Clicking the dialogue panel finishes the typewriter line.
    if (p.y >= 566) { this.state.dialogueShown = true; return; }
    const hot = this._hotspotAt(p);
    if (hot) { this._activateHotspot(hot.id); return; }
    const cr = this.scene.characterRect(this.state);
    if (cr && p.x >= cr.x && p.x <= cr.x + cr.w && p.y >= cr.y && p.y <= cr.y + cr.h) {
      blip('click');
      this.scene.onCharacter(this);
      return;
    }
    blip('click');
    this.scene.onBackground(this, p);
  }

  _activateHotspot(id) {
    blip('click');
    this.scene.interact(id, this);
  }

  // ---- overlays ----
  _drawHotspotGlow(t) {
    const { ctx } = this;
    const pulse = 0.35 + 0.2 * Math.sin(t * 2.4);
    for (const h of this.scene.hotspots(this.state)) {
      const cx = h.x + h.w / 2;
      const cy = h.y + h.h / 2;
      const r = Math.max(h.w, h.h) * 0.62 + 6 * Math.sin(t * 2.4 + h.x);
      // Keep the ring below the objective bar at the top of the screen.
      const ry = Math.min(r * 0.72, Math.max(24, cy - 52));
      ctx.save();
      ctx.strokeStyle = this.state.hover === h.id
        ? 'rgba(255, 214, 120, 0.95)'
        : `rgba(255, 214, 120, ${pulse})`;
      ctx.lineWidth = this.state.hover === h.id ? 3 : 2;
      ctx.setLineDash([10, 7]);
      ctx.lineDashOffset = -t * 14;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // A small hand marker above the hotspot so it reads as usable at a glance.
      ctx.save();
      ctx.fillStyle = 'rgba(20, 12, 6, 0.72)';
      ctx.beginPath();
      ctx.arc(cx, h.y - 12, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd678';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦', cx, h.y - 11);
      ctx.restore();
    }
  }

  _drawObjectiveBar() {
    const { ctx } = this;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 8, 18, 0.62)';
    ctx.fillRect(14, 10, 560, 34);
    ctx.strokeStyle = 'rgba(255, 214, 120, 0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(14.5, 10.5, 560, 34);
    ctx.fillStyle = '#ffd678';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('◆  ' + this.scene.title.toUpperCase(), 26, 27);
    ctx.fillStyle = '#f3e9d2';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(this.state.objective, 590, 27);
    ctx.restore();
  }

  _drawHoverLabel() {
    const { ctx } = this;
    const label = this.state.hoverLabel;
    ctx.save();
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(label).width + 22;
    ctx.fillStyle = 'rgba(20, 12, 6, 0.85)';
    ctx.fillRect(640 - w / 2, 522, w, 26);
    ctx.strokeStyle = 'rgba(255, 214, 120, 0.8)';
    ctx.strokeRect(640 - w / 2 + 0.5, 522.5, w, 26);
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 640, 536);
    ctx.restore();
  }

  _drawEnding(t) {
    const { ctx } = this;
    const glow = 0.25 + 0.1 * Math.sin(t * 1.8);
    ctx.save();
    ctx.fillStyle = `rgba(255, 214, 120, ${glow})`;
    ctx.fillRect(0, 0, VIEW_W, SCENE_H);
    ctx.fillStyle = 'rgba(12, 8, 20, 0.78)';
    ctx.fillRect(340, 150, 600, 190);
    ctx.strokeStyle = '#ffd678';
    ctx.lineWidth = 2;
    ctx.strokeRect(341, 151, 598, 188);
    ctx.fillStyle = '#ffd678';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦  THE END  ✦', 640, 215);
    ctx.fillStyle = '#f3e9d2';
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText(this.scene.endingLine, 640, 258);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#c9b98a';
    ctx.fillText(`Solved in ${this.state.moves} clicks — click anywhere to play again`, 640, 300);
    ctx.restore();
  }
}
