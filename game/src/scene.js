// The Alchemist's Last Brew — Pip, a nervous apprentice, must finish his
// master's Starlight Draught before dawn. Grimoire -> Brass Key -> Iron
// Cabinet -> Starlight Vial -> Bubbling Cauldron.
import {
  room, floorboards, vignette, glow, motes, shelf, table,
  archedWindow, drawFigure, drawKey, drawVial, mulberry32,
} from './paint.js';

const HOT = {
  grimoire: { id: 'grimoire', label: 'The Ancient Grimoire', x: 296, y: 322, w: 180, h: 110 },
  cabinet: { id: 'cabinet', label: 'The Locked Iron Cabinet', x: 1008, y: 108, w: 176, h: 240 },
  cauldron: { id: 'cauldron', label: 'The Bubbling Cauldron', x: 700, y: 330, w: 210, h: 170 },
};

export const SCENE = {
  id: 'alchemist',
  title: "The Alchemist's Last Brew",
  subtitle: 'A point-and-click tale of one last potion',
  objective0: 'Brew the Starlight Draught before dawn.',
  endingLine: 'Pip brewed the Starlight Draught before dawn.',
  character: { name: 'Pip' },

  items: {
    key: { name: 'Brass Key', draw: drawKey },
    vial: { name: 'Starlight Vial', draw: drawVial },
  },

  hotspots(S) {
    return [HOT.grimoire, HOT.cabinet, HOT.cauldron];
  },

  characterRect(S) {
    return { x: 540, y: 330, w: 150, h: 180 };
  },

  opening(G) {
    G.say('Pip', 'If I blow up the lab again, Master will turn me into a toad. The Starlight Draught needs one last thing — and dawn is coming.');
  },

  paint(ctx, S, t) {
    room(ctx, '#33203a', '#1c1226', '#241a2e', '#120c18');
    floorboards(ctx, 400, 560, '#2e2118', 'rgba(0,0,0,0.35)');
    // Storm window, far left, with lightning that flickers every few seconds.
    archedWindow(ctx, 60, 60, 190, 260, t, (c, x, y, w, h) => {
      const flash = (t % 7) < 0.25 ? 0.85 : 0.25;
      c.fillStyle = `rgb(${30 + flash * 90}, ${34 + flash * 80}, ${70 + flash * 90})`;
      c.fillRect(x, y, w, h);
      c.fillStyle = 'rgba(220, 225, 255, 0.9)';
      c.beginPath(); c.arc(x + w * 0.72, y + 52, 17, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(200, 210, 255, 0.55)';
      c.lineWidth = 2;
      const rnd = mulberry32(11);
      for (let i = 0; i < 26; i++) {
        const rx = x + rnd() * w;
        const ry = y + rnd() * h;
        c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 5, ry + 16); c.stroke();
      }
      if (flash > 0.5) {
        c.strokeStyle = '#fff8c8'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x + 60, y + 10); c.lineTo(x + 46, y + 80); c.lineTo(x + 62, y + 80); c.lineTo(x + 40, y + 160); c.stroke();
      }
    });
    // Shelves of strange specimens, right wall.
    shelf(ctx, 980, 96, 240, ['#7ac74f', '#e86a6a', '#6ab8e8', '#c98af0']);
    shelf(ctx, 980, 190, 240, ['#e8c25a', '#4fe0c8', '#e86a9a']);
    // Candle glow over the workbench.
    glow(ctx, 386, 330, 150, 'rgba(255, 190, 90, A)', 0.30);
    // The lectern and the grimoire.
    ctx.fillStyle = '#4a2f1c';
    ctx.beginPath(); ctx.moveTo(330, 430); ctx.lineTo(446, 430); ctx.lineTo(430, 470); ctx.lineTo(346, 470); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(322, 424, 132, 10);
    const open = S.flags.readBook;
    ctx.save();
    ctx.translate(388, 372);
    ctx.rotate(open ? 0 : -0.02);
    ctx.fillStyle = '#6a1a2a';
    ctx.fillRect(-72, -34, 72, 68);
    ctx.fillRect(0, -34, 72, 68);
    ctx.fillStyle = '#f3e3c2';
    ctx.fillRect(-66, -28, 66, 56);
    ctx.fillRect(0, -28, 66, 56);
    ctx.strokeStyle = '#5a3a8a';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-58, -18 + i * 11); ctx.lineTo(-8, -18 + i * 11); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -18 + i * 11); ctx.lineTo(58, -18 + i * 11); ctx.stroke();
    }
    ctx.fillStyle = '#c98af0';
    ctx.beginPath(); ctx.arc(32, 6, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd678';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', 32, 10);
    ctx.restore();
    if (open && !S.inv.includes('key')) {
      drawKey(ctx, 388, 340, 1.1);
    }
    // The iron cabinet, right wall; open, it spills golden light.
    ctx.save();
    ctx.fillStyle = '#2c2c34';
    ctx.fillRect(1008, 108, 176, 240);
    ctx.fillStyle = '#3a3a44';
    ctx.fillRect(1016, 116, 160, 224);
    ctx.strokeStyle = '#191920';
    ctx.lineWidth = 4;
    ctx.strokeRect(1008, 108, 176, 240);
    ctx.beginPath(); ctx.moveTo(1096, 116); ctx.lineTo(1096, 340); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1016, 228); ctx.lineTo(1176, 228); ctx.stroke();
    if (S.flags.cabinetOpen) {
      // Open doors swung wide; a dark interior lit gold, the vial inside.
      glow(ctx, 1096, 240, 130, 'rgba(255, 214, 120, A)', 0.5);
      ctx.fillStyle = '#1a1408';
      ctx.fillRect(1024, 124, 144, 216);
      ctx.fillStyle = '#ffd678';
      ctx.fillRect(1024, 124, 144, 8);
      ctx.fillStyle = '#ffd678';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('STARLIGHT', 1096, 152);
      if (!S.flags.tookVial) drawVial(ctx, 1096, 250, 1.5);
      // The swung-open doors.
      ctx.fillStyle = '#3a3a44';
      ctx.beginPath(); ctx.moveTo(1024, 124); ctx.lineTo(986, 150); ctx.lineTo(986, 316); ctx.lineTo(1024, 340); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(1168, 124); ctx.lineTo(1206, 150); ctx.lineTo(1206, 316); ctx.lineTo(1168, 340); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#191920';
      ctx.lineWidth = 3;
      ctx.strokeRect(1024, 124, 144, 216);
    } else {
      ctx.fillStyle = '#e8c25a';
      ctx.beginPath(); ctx.arc(1096, 232, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2c2c34';
      ctx.beginPath(); ctx.arc(1096, 232, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9b98a';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOCKED', 1096, 130);
    }
    ctx.restore();
    // The bubbling cauldron, centre right.
    const brew = S.flags.brewed ? '#c98af0' : '#7ac74f';
    glow(ctx, 805, 400, 140, S.flags.brewed ? 'rgba(201, 138, 240, A)' : 'rgba(122, 199, 79, A)', 0.35);
    ctx.fillStyle = '#1a1a20';
    ctx.beginPath(); ctx.moveTo(712, 400); ctx.lineTo(898, 400);
    ctx.quadraticCurveTo(884, 492, 805, 496);
    ctx.quadraticCurveTo(726, 492, 712, 400);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = brew;
    ctx.beginPath(); ctx.ellipse(805, 400, 92, 16, 0, 0, Math.PI * 2); ctx.fill();
    const rnd = mulberry32(23);
    for (let i = 0; i < 9; i++) {
      const bx = 730 + rnd() * 150;
      const br = 3 + rnd() * 6;
      const by = 396 - Math.abs(Math.sin(t * 1.6 + i * 1.3)) * 14;
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#3a3a44';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(726, 430); ctx.lineTo(700, 470); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(884, 430); ctx.lineTo(910, 470); ctx.stroke();
    // Firewood glow under the pot.
    glow(ctx, 805, 500, 70, 'rgba(255, 140, 60, A)', 0.35);
    // Pip, the apprentice, centre stage.
    const arm = S.flags.brewed ? 'raise' : 'point';
    drawFigure(ctx, 615, 505, 1.05, { robe: '#5a4a8a', trim: '#ffd678', hat: 'pointed', hair: '#2a1a10', arm });
    // Workbench odds and ends.
    table(ctx, 60, 470, 220, 90, '#4a2f1c', '#3a2417');
    ctx.fillStyle = '#c98af0';
    ctx.beginPath(); ctx.ellipse(120, 462, 12, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7ac74f';
    ctx.beginPath(); ctx.ellipse(200, 464, 10, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath(); ctx.arc(160, 458, 5, 0, Math.PI * 2); ctx.fill();
    motes(ctx, t, 5, 22, 'rgba(255, 214, 120, A)');
    vignette(ctx);
  },

  interact(id, G) {
    const S = G.state;
    if (id === 'grimoire') {
      if (!G.isFlag('readBook')) {
        G.flag('readBook');
        G.addItem('key');
        G.say('Pip', 'The grimoire falls open: “Starlight sleeps in iron, iron opens to brass.” And look — a brass key, tucked between the pages!');
        G.setObjective('Unlock the iron cabinet with the brass key.');
      } else if (!G.hasItem('key') && !G.isFlag('cabinetOpen')) {
        G.say('Pip', 'The riddle again: starlight sleeps in iron, iron opens to brass. I have the key — the cabinet is next.');
      } else {
        G.say('Pip', 'The grimoire only ever says one thing: starlight sleeps in iron. The rest is up to me.');
      }
      return;
    }
    if (id === 'cabinet') {
      if (G.isFlag('cabinetOpen')) {
        G.say('Pip', 'The cabinet stands open, empty now. Its starlight is already in my pocket.');
        return;
      }
      if (G.hasItem('key') && G.state.selected === 'key') {
        G.flag('cabinetOpen');
        G.flag('tookKey');
        G.addItem('vial');
        G.say('Pip', 'The key turns — CLICK! Inside, glowing like a bottled dawn: the Starlight Vial. This is it. This is the catalyst!');
        G.setObjective('Pour the Starlight Vial into the cauldron.');
      } else if (G.hasItem('key')) {
        G.say('Pip', 'Locked tight. The keyhole glints at me — I should select the brass key first, then try the cabinet.');
      } else {
        G.say('Pip', 'Locked tight, and the iron is cold. The grimoire must know where the key is hiding.');
      }
      return;
    }
    if (id === 'cauldron') {
      if (G.isFlag('brewed')) {
        G.say('Pip', 'Purple fire, gold sparks, and it smells of rain after lightning. Master is going to be so proud. Or so furious. Either way — done!');
        return;
      }
      if (G.hasItem('vial') && G.state.selected === 'vial') {
        G.flag('brewed');
        G.flag('tookVial');
        G.useItem('vial');
        G.setObjective('The Starlight Draught is done!');
        G.win('The vial’s light spills into the brew — purple fire, gold sparks, and the whole lab smells of rain after lightning. I did it!');
      } else if (G.hasItem('vial')) {
        G.say('Pip', 'The brew bubbles green and impatient. It wants the starlight — I should select the vial first.');
      } else {
        G.say('Pip', 'The brew bubbles green and impatient. It needs the starlight catalyst — something the grimoire and the cabinet are hiding from me.');
      }
    }
  },

  onCharacter(G) {
    if (G.isFlag('brewed')) {
      G.say('Pip', 'I did it. Me. Pip. The apprentice who once turned the cat blue. Tonight, I brewed starlight.');
    } else if (G.isFlag('cabinetOpen')) {
      G.say('Pip', 'The vial is glowing in my hand. One pour into the cauldron and the draught is done — if I don’t drop it.');
    } else if (G.hasItem('key')) {
      G.say('Pip', 'Key in hand, cabinet on the wall. Brass opens iron — that’s what the riddle said, anyway.');
    } else if (G.isFlag('readBook')) {
      G.say('Pip', 'The book gave me a key, but where did I put it? Oh. Right. It’s in my inventory. Focus, Pip.');
    } else {
      G.say('Pip', 'Master’s grimoire knows everything. If I were a stuck apprentice, I’d start by reading the big glowing book.');
    }
  },

  onBackground(G, p) {
    G.say('Pip', 'Just the lab. Jars, candles, and one very nervous apprentice. The puzzle is in the book, the cabinet, and the cauldron.');
  },

  shots: {
    // Cover: both items in hand, vial just found, cauldron highlighted.
    '1'(G) {
      G.clickHotspot('grimoire');
      G.state.selected = 'key';
      G.clickHotspot('cabinet');
      G.state.hover = 'cauldron';
      G.state.hoverLabel = 'The Bubbling Cauldron';
    },
    // Mid-play: the riddle read, key in hand.
    '2'(G) {
      G.clickHotspot('grimoire');
      G.state.selected = 'key';
    },
    // Puzzle: cabinet open, vial in hand.
    '3'(G) {
      G.clickHotspot('grimoire');
      G.state.selected = 'key';
      G.clickHotspot('cabinet');
      G.state.selected = 'vial';
      G.state.hover = 'cauldron';
      G.state.hoverLabel = 'The Bubbling Cauldron';
    },
    // Ending: the draught brewed.
    '4'(G) {
      G.clickHotspot('grimoire');
      G.state.selected = 'key';
      G.clickHotspot('cabinet');
      G.state.selected = 'vial';
      G.clickHotspot('cauldron');
    },
  },
};
