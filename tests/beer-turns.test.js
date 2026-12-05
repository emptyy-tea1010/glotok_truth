/* Run with: node tests/beer-turns.test.js */
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const root = path.resolve(__dirname, '..');
const context = { console, Math, JSON, Array, Object, String, Number, Boolean };
context.window = context;
vm.createContext(context);
['core/data.js', 'core/model.js', 'core/index.js'].forEach(file => {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
});
let saved = null;
const storage = {
  load: () => saved,
  save: value => { saved = JSON.parse(JSON.stringify(value)); },
  clear: () => { saved = null; }
};
const game = context.GameCore.createGame({ storage, rng: () => 0 });
const correctIndex = context.GameData.GUESTS[0].rounds[0].correct;
game.actions.onSelectOption(correctIndex);
game.actions.onReveal();
let state = game.getState();
if (state.guestBeer !== 1 || state.barBeer !== 0) {
  throw new Error('Correct answer must increment only guestBeer.');
}
const wrongIndex = correctIndex === 0 ? 1 : 0;
game.actions.onSelectOption(wrongIndex);
game.actions.onReveal();
state = game.getState();
if (state.guestBeer !== 1 || state.barBeer !== 1) {
  throw new Error('Wrong answer must increment only barBeer.');
}
const renderer = fs.readFileSync(path.join(root, 'presentation/renderer.js'), 'utf8');
if (!/var total = Math\.max\(1, vm\.barTotal \|\| 1\);\s*var filled = Math\.max\(0, Math\.min\(total, vm\.barFilled \|\| 0\)\);/.test(renderer)) {
  throw new Error('On-screen player mug must be driven by barBeer only.');
}
const css = fs.readFileSync(path.join(root, 'presentation/styles.css'), 'utf8');
if (!/\.beer-indicator\s*\{[^}]*width:\s*260px;[^}]*height:\s*325px;/s.test(css)) {
  throw new Error('Desktop mug size was not increased.');
}
console.log('PASS: correct answer drinks guest only; wrong answer drinks player only; player mug enlarged.');
