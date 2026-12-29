import React, { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { ArrowDownUp, Check, CircleHelp, Flag, RotateCcw, Sparkles } from 'lucide-react';

const FILES = 'abcdefgh';
const GLYPHS = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
};
const NAMES = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
const CAPTURE_ORDER = ['q', 'r', 'b', 'n', 'p'];
const squareAt = (row, col) => `${FILES[col]}${8 - row}`;

function PlayerCard({ color, active, checked, captured, canResign, onResign }) {
  const white = color === 'w';
  return (
    <div className={`player-card ${active ? 'active' : ''} ${checked ? 'checked' : ''}`}>
      <div className={`player-avatar ${white ? 'avatar-white' : 'avatar-black'}`} aria-hidden="true">{white ? '♘' : '♞'}</div>
      <div className="player-details">
        <div className="player-name-row">
          <strong>{white ? 'White' : 'Black'}</strong>
          {active && <span className="to-move"><i /> To move</span>}
          {checked && <span className="check-label">Check</span>}
        </div>
        <small>Local player</small>
      </div>
      <div className="captured-pieces" aria-label={`${white ? 'White' : 'Black'} captured pieces`}>
        {captured.map((piece, i) => <span key={`${piece}-${i}`} title={`${NAMES[piece]} captured`} className={`captured-piece captured-${color}`}>{GLYPHS[white ? 'b' : 'w'][piece]}</span>)}
      </div>
      {active && canResign && onResign && <button className="icon-button" onClick={onResign} title="Resign game" aria-label="Resign game"><Flag size={16} /></button>}
    </div>
  );
}

export default function App() {
  const [moves, setMoves] = useState([]);
  const [selected, setSelected] = useState(null);
  const [lastMove, setLastMove] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const [resigned, setResigned] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const game = useMemo(() => {
    const current = new Chess();
    moves.forEach((san) => current.move(san));
    return current;
  }, [moves]);
  const history = game.history({ verbose: true });
  const turn = game.turn();
  const finished = game.isGameOver() || Boolean(resigned);
  const inCheck = game.isCheck();
  const checkedKing = inCheck
    ? game.board().flatMap((rank, row) => rank.map((p, col) => p?.type === 'k' && p.color === turn ? squareAt(row, col) : null)).find(Boolean)
    : null;
  const legalTargets = new Set(selected ? game.moves({ square: selected, verbose: true }).map((move) => move.to) : []);
  const board = game.board();
  const rows = flipped ? [...board].reverse() : board;

  const endMessage = resigned
    ? `${resigned === 'w' ? 'White' : 'Black'} resigned. ${resigned === 'w' ? 'Black' : 'White'} wins.`
    : game.isCheckmate()
      ? `Checkmate. ${turn === 'w' ? 'Black' : 'White'} wins.`
      : game.isStalemate()
        ? 'Draw by stalemate.'
        : game.isThreefoldRepetition()
          ? 'Draw by threefold repetition.'
          : game.isInsufficientMaterial()
            ? 'Draw by insufficient material.'
            : game.isDraw()
              ? 'Draw by the fifty-move rule.'
              : null;
  const status = endMessage || (inCheck
    ? `${turn === 'w' ? 'White' : 'Black'} is in check.`
    : history.length ? `${turn === 'w' ? 'White' : 'Black'} to move. Take your time.` : 'A good game starts with a single move.');
  const movePairs = [];
  for (let i = 0; i < history.length; i += 2) movePairs.push({ number: i / 2 + 1, white: history[i], black: history[i + 1] });

  function capturedBy(color) {
    return history.filter((m) => m.color === color && m.captured).map((m) => m.captured)
      .sort((a, b) => CAPTURE_ORDER.indexOf(a) - CAPTURE_ORDER.indexOf(b));
  }
  function resetGame() {
    setMoves([]);
    setSelected(null);
    setLastMove(null);
    setResigned(null);
    setConfirmReset(false);
  }
  function movePiece(from, to) {
    const next = new Chess();
    moves.forEach((san) => next.move(san));
    try {
      const move = next.move({ from, to, promotion: 'q' });
      setMoves((current) => [...current, move.san]);
      setLastMove([move.from, move.to]);
      setSelected(null);
      setConfirmReset(false);
      return true;
    } catch {
      return false;
    }
  }
  function selectSquare(square, piece) {
    if (finished) return;
    if (selected && movePiece(selected, square)) return;
    setSelected(piece?.color === turn ? square : null);
  }
  function undoMove() {
    if (!history.length || resigned) return;
    const previous = history.at(-2);
    setMoves((current) => current.slice(0, -1));
    setLastMove(previous ? [previous.from, previous.to] : null);
    setSelected(null);
  }
  function resign() {
    if (!finished && history.length > 0) setResigned(turn);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Stillpoint Chess home">
          <span className="brand-mark">S<span>.</span></span><span className="brand-name">stillpoint<span>chess</span></span>
        </a>
        <div className="topbar-right"><span className="online-status"><i /> Two-player mode</span><button className="profile-button" aria-label="Player profile">Y</button></div>
      </header>

      <main className="page-content" id="home">
        <section className="intro-row">
          <div><div className="eyebrow"><Sparkles size={13} /> YOUR LITTLE CHESS CLUB</div><h1>A quieter kind<br className="mobile-break" /> of <em>competition.</em></h1><p className="intro-copy">Clear your mind. Make your move.</p></div>
          <div className="variant-card"><span className="variant-icon">♞</span><span><small>PLAYING</small><strong>Classic chess</strong></span></div>
        </section>

        <section className="game-layout" aria-label="Chess game">
          <div className="board-column">
            <PlayerCard color="b" active={turn === 'b' && !finished} checked={inCheck && turn === 'b'} captured={capturedBy('b')} canResign={history.length > 0 && !finished} onResign={resign} />
            <div className="board-frame"><div className="chessboard" role="grid" aria-label="Chess board">
              {rows.map((rank, displayRow) => {
                const boardRow = flipped ? 7 - displayRow : displayRow;
                const visibleRank = flipped ? displayRow + 1 : 8 - displayRow;
                const visibleRankSquares = flipped ? [...rank].reverse() : rank;
                return visibleRankSquares.map((piece, displayCol) => {
                  const boardCol = flipped ? 7 - displayCol : displayCol;
                  const square = squareAt(boardRow, boardCol);
                  const light = (boardRow + boardCol) % 2 === 0;
                  const legal = legalTargets.has(square);
                  const isSelected = selected === square;
                  const isLastMove = lastMove?.includes(square);
                  const isCheckSquare = checkedKing === square;
                  const canSelect = piece?.color === turn && !finished;
                  return (
                    <button key={square} className={`square ${light ? 'square-light' : 'square-dark'} ${isSelected ? 'square-selected' : ''} ${isLastMove ? 'square-last-move' : ''} ${isCheckSquare ? 'square-in-check' : ''}`}
                      role="gridcell" aria-label={`${square}${piece ? `, ${piece.color === 'w' ? 'white' : 'black'} ${NAMES[piece.type]}` : ''}${legal ? ', legal move' : ''}`}
                      aria-selected={isSelected} onClick={() => selectSquare(square, piece)}>
                      {displayCol === 0 && <span className={`coordinate coordinate-rank ${light ? 'coordinate-on-light' : ''}`}>{visibleRank}</span>}
                      {displayRow === 7 && <span className={`coordinate coordinate-file ${light ? 'coordinate-on-light' : ''}`}>{FILES[boardCol]}</span>}
                      {piece && <span className={`piece piece-${piece.color} ${canSelect ? 'piece-selectable' : ''}`} aria-hidden="true">{GLYPHS[piece.color][piece.type]}</span>}
                      {legal && <span className={`move-marker ${piece ? 'move-marker-capture' : ''}`} aria-hidden="true" />}
                    </button>
                  );
                });
              })}
            </div></div>
            <PlayerCard color="w" active={turn === 'w' && !finished} checked={inCheck && turn === 'w'} captured={capturedBy('w')} canResign={history.length > 0 && !finished} onResign={resign} />
          </div>

          <aside className="game-panel">
            <div className="panel-heading"><div><span className="panel-kicker">THE GAME</span><h2>At the board</h2></div><span className={`game-state ${finished ? 'game-state-ended' : inCheck ? 'game-state-check' : ''}`}><i />{finished ? 'Finished' : inCheck ? 'In check' : 'In progress'}</span></div>
            <div className="turn-summary"><div className={`turn-piece turn-piece-${turn}`}>{GLYPHS[turn].k}</div><div><span className="turn-label">{finished ? 'GAME RESULT' : 'UP NEXT'}</span><strong>{finished ? (resigned || game.isCheckmate() ? 'Game over' : 'A draw') : `${turn === 'w' ? 'White' : 'Black'} to move`}</strong></div>{inCheck && !finished && <span className="check-pulse" />}</div>
            <p className={`game-message ${finished ? 'game-message-ended' : ''}`}>{status}</p>
            <div className="history-heading"><h3>Move history</h3><span>{history.length} {history.length === 1 ? 'move' : 'moves'}</span></div>
            <div className="move-list" aria-label="Move history">
              {movePairs.length === 0 ? <div className="empty-history"><span className="empty-history-icon">♟</span><span>Your first move is waiting.</span></div> : <div className="move-table">
                {movePairs.map((pair, index) => <div className={`move-row ${index === movePairs.length - 1 ? 'move-row-current' : ''}`} key={pair.number}>
                  <span className="move-number">{String(pair.number).padStart(2, '0')}</span><span>{pair.white.san}</span><span>{pair.black?.san ?? <span className="move-pending">···</span>}</span>{index === movePairs.length - 1 && <Check size={14} className="move-check" />}
                </div>)}
              </div>}
            </div>
            <div className="panel-footer">
              <button className="control-button" onClick={undoMove} disabled={!history.length || Boolean(resigned)}><RotateCcw size={15} /> Undo</button>
              <button className="control-button" onClick={() => setFlipped((value) => !value)}><ArrowDownUp size={15} /> Flip board</button>
              <span className="help-button" title="Legal moves are highlighted. Promotions become queens." aria-label="Chess help"><CircleHelp size={16} /></span>
            </div>
            <div className="reset-row">{confirmReset
              ? <div className="reset-confirm"><span>Start a new game?</span><button onClick={resetGame}>Yes, reset</button><button onClick={() => setConfirmReset(false)}>Keep playing</button></div>
              : <button className="new-game-button" onClick={() => history.length || resigned ? setConfirmReset(true) : resetGame()}><span>+</span> New game</button>}
            </div>
          </aside>
        </section>
        <footer className="page-footer"><span>Made for the love of the game.</span><span className="footer-separator">✳</span><span>Take your time. The board will wait.</span></footer>
      </main>
    </div>
  );
}
