<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Buggy JS Chess</title>
  <style>
    body { font-family: system-ui; display: grid; place-items: center; }
    #board { display: grid; grid-template-columns: repeat(8, 64px); }
    .sq {
      width: 64px; height: 64px; display: grid; place-items: center;
      font-size: 42px; cursor: pointer; user-select: none;
    }
    .light { background: #f0d9b5; }
    .dark { background: #b58863; }
    .selected { outline: 4px solid gold; outline-offset: -4px; }
    #status { margin: 16px; font-size: 20px; }
  </style>
</head>
<body>
  <h1>Buggy Chess</h1>
  <div id="status"></div>
  <div id="board"></div>

<script>
const pieces = {
  r:"♜", n:"♞", b:"♝", q:"♛", k:"♚", p:"♟",
  R:"♖", N:"♘", B:"♗", Q:"♕", K:"♔", P:"♙"
};

let board = [
  ["r","n","b","q","k","b","n","r"],
  ["p","p","p","p","p","p","p","p"],
  ["","","","","","","",""],
  ["","","","","","","",""],
  ["","","","","","","",""],
  ["","","","","","","",""],
  ["P","P","P","P","P","P","P","P"],
  ["R","N","B","Q","K","B","N","R"]
];

let turn = "white";
let selected = null;

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");

function colorOf(piece) {
  if (!piece) return null;
  return piece === piece.toUpperCase() ? "white" : "black";
}

function render() {
  boardEl.innerHTML = "";
  statusEl.textContent = `${turn}'s turn`;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = document.createElement("div");
      sq.className = `sq ${(r + c) % 2 ? "dark" : "light"}`;

      if (selected && selected.r === r && selected.c === c) {
        sq.classList.add("selected");
      }

      sq.textContent = pieces[board[r][c]] || "";
      sq.onclick = () => clickSquare(r, c);
      boardEl.appendChild(sq);
    }
  }
}

function clickSquare(r, c) {
  const piece = board[r][c];

  if (!selected) {
    if (piece && colorOf(piece) === turn) {
      selected = { r, c };
    }
    render();
    return;
  }

  const from = selected;
  const moving = board[from.r][from.c];

  if (isValidMove(from.r, from.c, r, c)) {
    board[r][c] = moving;
    board[from.r][from.c] = "";

    turn = turn === "white" ? "black" : "white";
  }

  selected = null;
  render();
}

function isValidMove(fr, fc, tr, tc) {
  const piece = board[fr][fc];
  const target = board[tr][tc];

  if (!piece) return false;
  if (colorOf(piece) !== turn) return false;
  if (target && colorOf(target) === turn) return false;

  const dr = tr - fr;
  const dc = tc - fc;
  const absR = Math.abs(dr);
  const absC = Math.abs(dc);

  switch (piece.toLowerCase()) {
    case "p": return validPawn(piece, fr, fc, tr, tc);
    case "r": return validRook(fr, fc, tr, tc);
    case "n": return absR * absC === 2;
    case "b": return absR === absC && pathClear(fr, fc, tr, tc);
    case "q":
      return (
        // BUG #1: queen can move like a knight too
        absR * absC === 2 ||
        validRook(fr, fc, tr, tc) ||
        (absR === absC && pathClear(fr, fc, tr, tc))
      );
    case "k":
      // BUG #2: king can move two squares in any direction, not just castling
      return absR <= 2 && absC <= 2;
  }

  return false;
}

function validPawn(piece, fr, fc, tr, tc) {
  const dir = colorOf(piece) === "white" ? -1 : 1;
  const startRow = colorOf(piece) === "white" ? 6 : 1;
  const target = board[tr][tc];

  if (tc === fc && !target) {
    if (tr - fr === dir) return true;

    // BUG #3: pawn can jump two squares even if blocked halfway
    if (fr === startRow && tr - fr === 2 * dir) return true;
  }

  // BUG #4: pawn can capture diagonally even if target square is empty
  if (Math.abs(tc - fc) === 1 && tr - fr === dir) return true;

  return false;
}

function validRook(fr, fc, tr, tc) {
  if (fr !== tr && fc !== tc) return false;

  // BUG #5: rook only checks path on vertical moves, not horizontal
  if (fc === tc) return pathClear(fr, fc, tr, tc);

  return true;
}

function pathClear(fr, fc, tr, tc) {
  const stepR = Math.sign(tr - fr);
  const stepC = Math.sign(tc - fc);

  let r = fr + stepR;
  let c = fc + stepC;

  while (r !== tr || c !== tc) {
    if (board[r][c]) return false;
    r += stepR;
    c += stepC;
  }

  return true;
}

render();
</script>
</body>
</html>
