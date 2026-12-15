const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

function createEngine() {
  const math = Object.create(Math);
  const context = { Math: math, console: { info() {}, warn() {}, error() {} } };
  context.window = context;
  vm.createContext(context);
  for (const file of ["state.js", "coins.js", "gameplay.js", "rules.js", "core.js"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "../backend", file), "utf8"), context, { filename: file });
  }
  return { core: context.AstaChammaCore, state: context.AstaChammaState, math };
}

function setRoll(math, values) {
  let index = 0;
  math.random = () => values[index++ % values.length];
}

function prepareFinalPiece(state) {
  const red = state.getGameState().players.red;
  red.captures = 1;
  red.pieces.forEach((piece, index) => {
    piece.status = 1;
    piece.position = index === 2 ? 24 : 25;
  });
  state.syncCorePieces("red");
}

test("entry and movement finish the turn and clear selection", () => {
  const { core, math } = createEngine();
  core.startGame(2);
  setRoll(math, [0.2, 0.2, 0.2, 0.2, 0.8]);
  core.rollGavva();
  core.selectRoll(0);
  assert.equal(core.initialEntry(["red-1"], 0).turnEnded, true);
  assert.equal(core.getState().currentPlayer, "blue");
  assert.equal(core.getState().hasRolled, false);
  core.endTurn();
  core.rollGavva();
  core.selectRoll(0);
  core.selectPiece("red-1");
  assert.equal(core.getState().selectedPieceId, "red-1");
  assert.equal(core.movePiece("red-1", 0).destination, 5);
  assert.equal(core.getState().currentPlayer, "blue");
  assert.equal(core.getState().selectedPieceId, null);
});

test("a win cannot be cancelled by the roll options handler", () => {
  const { core, state, math } = createEngine();
  core.startGame(2);
  prepareFinalPiece(state);
  setRoll(math, [0.2, 0.8, 0.8, 0.8, 0.8]);
  core.rollGavva();
  core.selectRoll(0);
  const move = core.movePiece("red-3", 0);
  assert.equal(move.gameOver, true);
  assert.equal(core.getState().players.red.corePieces, 4);
  assert.equal(core.cancelTurn("late cancellation").success, false);
  assert.equal(core.getState().gameOver, true);
  assert.equal(core.getState().players.red.corePieces, 4);
});

test("cancelling a turn restores placements in a three player game", () => {
  const { core, state, math } = createEngine();
  core.startGame(3);
  prepareFinalPiece(state);
  setRoll(math, [0.2, 0.8, 0.8, 0.8, 0.8]);
  core.rollGavva();
  core.selectRoll(0);
  core.movePiece("red-3", 0);
  assert.equal(core.getPlacementOrder()[0], "red");
  core.cancelTurn("no assignment");
  assert.equal(core.getPlacementOrder().length, 0);
  assert.equal(core.getState().players.red.corePieces, 3);
});

test("restores the observed endgame at the start of Blue's turn", () => {
  const { core } = createEngine();
  core.startGame(2);
  const position = {
    version: 1,
    currentPlayer: "blue",
    players: [
      { color: "red", captures: 0, positions: [16, 15, 14, 13] },
      { color: "blue", captures: 1, positions: [25, 25, 25, 18] }
    ]
  };
  assert.equal(core.restorePosition(position).success, true);
  assert.equal(core.getState().currentPlayer, "blue");
  assert.equal(core.getState().players.blue.corePieces, 3);
  assert.equal(core.getTurnState().phase, "ROLL");
  assert.equal(JSON.stringify(core.exportPosition()), JSON.stringify(position));
  assert.equal(core.restorePosition({ ...position, currentPlayer: "green" }).success, false);
});
