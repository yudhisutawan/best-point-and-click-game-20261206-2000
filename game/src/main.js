// Boot: wires the scene definition into the engine, applies the ?shot=
// fast-forward used for screenshots, and exposes the state for playtests.
import { Game } from './engine.js';
import { SCENE } from './scene.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const frozen = shot !== null;

const game = new Game(document.getElementById('game'), SCENE, { frozen });
game.start();

// A screenshot state is reached by playing the real puzzle, never by
// hacking state: the same clicks a player would make, in the same order.
if (shot && SCENE.shots && SCENE.shots[shot]) {
  SCENE.shots[shot](game);
  game.render(2.0);
}

window.__gameState = () => game.snapshot();
