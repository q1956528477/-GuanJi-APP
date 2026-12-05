// 俄罗斯方块纯逻辑引擎：不依赖 DOM，供页面渲染与 jsdom/Node 测试共用。
export const COLS = 10;
export const ROWS = 20;
export const TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
export const COLORS = {
  I: '#2ec4c7',
  O: '#f2c94c',
  T: '#9b7bf2',
  S: '#57b95f',
  Z: '#ff7b72',
  J: '#5b7bd5',
  L: '#f2a93b'
};
export const SHAPES = {
  I: [
    [0,0,0,0],
    [1,1,1,1],
    [0,0,0,0],
    [0,0,0,0]
  ],
  O: [
    [1,1],
    [1,1]
  ],
  T: [
    [0,1,0],
    [1,1,1],
    [0,0,0]
  ],
  S: [
    [0,1,1],
    [1,1,0],
    [0,0,0]
  ],
  Z: [
    [1,1,0],
    [0,1,1],
    [0,0,0]
  ],
  J: [
    [1,0,0],
    [1,1,1],
    [0,0,0]
  ],
  L: [
    [0,0,1],
    [1,1,1],
    [0,0,0]
  ]
};

export function createEmptyBoard(rows = ROWS, cols = COLS) {
  return Array.from({ length: rows }, () => Array(cols).fill(null));
}

export function cloneMatrix(matrix) {
  return matrix.map(row => row.slice());
}

export function rotateMatrix(matrix, direction = 1) {
  const n = matrix.length;
  return matrix.map((row, y) => row.map((_, x) => (
    direction > 0 ? matrix[n - 1 - x][y] : matrix[x][n - 1 - y]
  )));
}

export function collides(board, matrix, x, y) {
  for(let row = 0; row < matrix.length; row++){
    for(let col = 0; col < matrix[row].length; col++){
      if(!matrix[row][col]) continue;
      const boardY = y + row;
      const boardX = x + col;
      if(boardX < 0 || boardX >= COLS || boardY >= ROWS) return true;
      if(boardY >= 0 && board[boardY][boardX]) return true;
    }
  }
  return false;
}

export function mergePiece(board, matrix, x, y, type) {
  matrix.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      if(!cell) return;
      const boardY = y + rowIndex;
      const boardX = x + colIndex;
      if(boardY >= 0 && boardY < ROWS && boardX >= 0 && boardX < COLS){
        board[boardY][boardX] = type;
      }
    });
  });
}

export function clearLines(board) {
  const remaining = board.filter(row => row.some(cell => !cell));
  const lines = board.length - remaining.length;
  while(remaining.length < board.length){
    remaining.unshift(Array(board[0].length).fill(null));
  }
  return { board:remaining, lines };
}

export function scoreForLines(lines, level) {
  const base = [0, 100, 300, 500, 800];
  return (base[lines] || 0) * level;
}

export class Game {
  constructor(options = {}) {
    this.rng = typeof options.rng === 'function' ? options.rng : Math.random;
    this.reset();
  }

  reset() {
    this.board = createEmptyBoard();
    this.bag = [];
    this.current = null;
    this.nextType = this.drawType();
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.gameOver = false;
    this.started = false;
    this.paused = false;
    this.dropTimer = 0;
    this.spawnPiece();
    return this;
  }

  start() {
    this.reset();
    this.started = true;
    this.gameOver = false;
    return this;
  }

  drawType() {
    if(!this.bag.length){
      this.bag = TYPES.slice();
      for(let i = this.bag.length - 1; i > 0; i--){
        const j = Math.floor(this.rng() * (i + 1));
        const tmp = this.bag[i];
        this.bag[i] = this.bag[j];
        this.bag[j] = tmp;
      }
    }
    return this.bag.pop();
  }

  spawnPiece() {
    const type = this.nextType || this.drawType();
    const matrix = cloneMatrix(SHAPES[type]);
    const x = Math.floor((COLS - matrix[0].length) / 2);
    const y = 0;
    this.nextType = this.drawType();
    if(collides(this.board, matrix, x, y)){
      this.current = null;
      this.gameOver = true;
      this.started = false;
      return false;
    }
    this.current = { type, matrix, x, y };
    return true;
  }

  get dropInterval() {
    return Math.max(100, 800 - (this.level - 1) * 70);
  }

  canMove(dx, dy) {
    return !!this.current && !collides(
      this.board, this.current.matrix, this.current.x + dx, this.current.y + dy
    );
  }

  move(dx) {
    if(!this.started || this.gameOver || !this.current) return false;
    if(!this.canMove(dx, 0)) return false;
    this.current.x += dx;
    return true;
  }

  rotate(direction = 1) {
    if(!this.started || this.gameOver || !this.current) return false;
    const rotated = rotateMatrix(this.current.matrix, direction);
    const kicks = [0, -1, 1, -2, 2];
    for(const dx of kicks){
      if(!collides(this.board, rotated, this.current.x + dx, this.current.y)){
        this.current.matrix = rotated;
        this.current.x += dx;
        return true;
      }
    }
    for(const dx of [0, -1, 1]){
      if(!collides(this.board, rotated, this.current.x + dx, this.current.y - 1)){
        this.current.matrix = rotated;
        this.current.x += dx;
        this.current.y -= 1;
        return true;
      }
    }
    return false;
  }

  stepDown() {
    if(!this.started || this.gameOver || !this.current) return false;
    if(this.canMove(0, 1)){
      this.current.y += 1;
      return true;
    }
    this.lockPiece();
    return false;
  }

  softDrop() {
    if(!this.started || this.gameOver || !this.current) return false;
    if(this.canMove(0, 1)){
      this.current.y += 1;
      this.score += 1;
      return true;
    }
    this.lockPiece();
    return false;
  }

  hardDrop() {
    if(!this.started || this.gameOver || !this.current) return 0;
    let distance = 0;
    while(this.canMove(0, 1)){
      this.current.y += 1;
      distance += 1;
    }
    this.score += distance * 2;
    this.lockPiece();
    return distance;
  }

  lockPiece() {
    if(!this.current) return false;
    const piece = this.current;
    mergePiece(this.board, piece.matrix, piece.x, piece.y, piece.type);
    this.current = null;
    const cleared = clearLines(this.board);
    this.board = cleared.board;
    if(cleared.lines){
      this.score += scoreForLines(cleared.lines, this.level);
      this.lines += cleared.lines;
      this.level = Math.floor(this.lines / 10) + 1;
    }
    this.dropTimer = 0;
    this.spawnPiece();
    return true;
  }

  tick(deltaMs) {
    if(!this.started || this.gameOver || this.paused || !this.current){
      return { gameOver:this.gameOver };
    }
    this.dropTimer += Math.max(0, Math.min(Number(deltaMs) || 0, 1000));
    let guard = 0;
    while(this.dropTimer >= this.dropInterval && this.started && !this.gameOver && guard < 20){
      this.dropTimer -= this.dropInterval;
      this.stepDown();
      guard += 1;
    }
    return { gameOver:this.gameOver };
  }

  getGhostY() {
    if(!this.current) return 0;
    let y = this.current.y;
    while(!collides(this.board, this.current.matrix, this.current.x, y + 1)){
      y += 1;
    }
    return y;
  }
}
