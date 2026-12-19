// 俄罗斯方块纯引擎：七种方块、旋转、碰撞、消行、计分、等级、落底、游戏结束与重置。
const fs = require('fs');
const vm = require('vm');

const code = fs.readFileSync('www/tetris.bundle.js', 'utf8');
const sandbox = { console };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(code, sandbox);
const Tetris = sandbox.Tetris;

const results = [];
function check(name, cond) {
  results.push((cond ? '✅' : '❌') + ' ' + name);
  if (!cond) process.exitCode = 1;
}

check('引擎已加载', !!Tetris && !!Tetris.Game);
check('棋盘为 10×20', Tetris.COLS === 10 && Tetris.ROWS === 20);
check('定义七种标准方块', Tetris.TYPES.length === 7 &&
  ['I','O','T','S','Z','J','L'].every(type => !!Tetris.SHAPES[type]));
check('七种方块都有颜色', Tetris.TYPES.every(type => /^#[0-9a-f]{6}$/i.test(Tetris.COLORS[type])));
check('七袋随机一轮包含全部七种且不重复', (() => {
  const game = new Tetris.Game({ rng:() => 0.42 });
  const bag = [];
  for(let i=0; i<7; i++) bag.push(game.drawType());
  return new Set(bag).size === 7;
})());
check('nextType 预告与下一次实际生成一致（连续 50 次）', (() => {
  const game = new Tetris.Game({ rng:() => 0.37 });
  game.start();
  for(let i=0; i<50; i++){
    const expected = game.nextType;
    game.board = Tetris.createEmptyBoard();
    const spawned = game.spawnPiece();
    if(!spawned || !game.current || game.current.type !== expected) return false;
  }
  return true;
})());
check('旋转矩阵保持方块格子数', (() => {
  const before = Tetris.SHAPES.T.flat().filter(Boolean).length;
  const after = Tetris.rotateMatrix(Tetris.SHAPES.T, 1).flat().filter(Boolean).length;
  return before === after && before === 4;
})());
check('O 方块旋转后形状不变', JSON.stringify(Tetris.rotateMatrix(Tetris.SHAPES.O, 1)) ===
  JSON.stringify(Tetris.SHAPES.O));
check('碰撞检测识别左右边界', Tetris.collides(Tetris.createEmptyBoard(), Tetris.SHAPES.O, -1, 0) &&
  Tetris.collides(Tetris.createEmptyBoard(), Tetris.SHAPES.O, Tetris.COLS - 1, 0));
check('碰撞检测识别底部与已有方块', (() => {
  const board = Tetris.createEmptyBoard();
  board[19][4] = 'T';
  return Tetris.collides(board, [[1]], 4, 19) && Tetris.collides(Tetris.createEmptyBoard(), [[1]], 4, 20);
})());
check('满行消除返回正确行数', (() => {
  const board = Tetris.createEmptyBoard();
  board[19] = Array(Tetris.COLS).fill('I');
  const result = Tetris.clearLines(board);
  return result.lines === 1 && result.board.length === 20 && result.board[19].every(cell => !cell);
})());
check('四行消除计分按等级放大', Tetris.scoreForLines(4, 1) === 800 && Tetris.scoreForLines(4, 2) === 1600);
check('单行 / 双行 / 三行计分正确', Tetris.scoreForLines(1, 1) === 100 &&
  Tetris.scoreForLines(2, 1) === 300 && Tetris.scoreForLines(3, 1) === 500);

const game = new Tetris.Game({ rng:() => 0.2 });
game.start();
check('开始游戏后有当前方块与下一个方块', !!game.current && !!game.nextType && game.started && !game.gameOver);
const startY = game.current.y;
game.tick(game.dropInterval);
check('tick 按等级间隔下移一格', game.current && game.current.y > startY);
check('左右移动生效', game.move(-1) && game.move(1));
check('旋转生效且不丢失方块', game.rotate(1) && !!game.current);
const scoreBeforeDrop = game.score;
const dropped = game.hardDrop();
check('硬降直接落底并计分', dropped > 0 && game.score > scoreBeforeDrop);
check('落底后方块写入棋盘', game.board.some(row => row.some(cell => !!cell)));
check('等级越高下落间隔越短', (() => {
  const g = new Tetris.Game({ rng:() => 0.3 });
  g.level = 1; const slow = g.dropInterval;
  g.level = 5; const fast = g.dropInterval;
  g.level = 99; const floor = g.dropInterval;
  return slow > fast && fast > 0 && floor === 100;
})());
check('软降在可下移时得 1 分', (() => {
  const g = new Tetris.Game({ rng:() => 0.7 });
  g.start();
  const before = g.score;
  const moved = g.softDrop();
  return moved && g.score === before + 1;
})());
check('棋盘堆满后生成新方块判定游戏结束', (() => {
  const g = new Tetris.Game({ rng:() => 0.4 });
  g.start();
  g.board = Array.from({ length:Tetris.ROWS }, () => Array(Tetris.COLS).fill('T'));
  g.spawnPiece();
  return g.gameOver === true && g.started === false;
})());
check('重新开始会清空分数、等级、消行与棋盘', (() => {
  const g = new Tetris.Game({ rng:() => 0.8 });
  g.start();
  g.score = 500;
  g.lines = 12;
  g.level = 3;
  g.hardDrop();
  g.reset();
  return g.score === 0 && g.lines === 0 && g.level === 1 &&
    g.board.every(row => row.every(cell => !cell));
})());

console.log('\n===== 俄罗斯方块引擎测试结果 =====');
results.forEach(result => console.log(result));
console.log('===== 结束 =====');
process.exit(process.exitCode || 0);
