import { useEffect, useRef, useState } from 'react';
import Scene from './components/Scene.jsx';
import { initialState, runInstruction } from './robot.js';

export default function App() {
  // history[i] is the scene after log[i - 1]; history[0] is the start.
  const [history, setHistory] = useState(() => [initialState()]);
  const [log, setLog] = useState([]);
  const [text, setText] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const inputRef = useRef(null);
  const logEndRef = useRef(null);
  const state = history[history.length - 1];
  const last = log[log.length - 1];

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ block: 'end' });
  }, [log.length]);

  function submit(e) {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    const r = runInstruction(state, t);
    setHistory((h) => [...h, r.state]);
    setLog((l) => [...l, { text: t, ok: r.ok, message: r.message }]);
    if (!r.ok) setShakeKey((k) => k + 1);
    setText('');
  }

  function reset() {
    setHistory([initialState()]);
    setLog([]);
    setText('');
    inputRef.current?.focus();
  }

  function undo() {
    if (!log.length) return;
    setHistory((h) => h.slice(0, -1));
    setLog((l) => l.slice(0, -1));
    inputRef.current?.focus();
  }

  return (
    <div className="app">
      <header className="top">
        <h1>PB&amp;J Robot</h1>
        <div className="buttons">
          <button type="button" onClick={undo} disabled={!log.length}>Undo last step</button>
          <button type="button" onClick={reset}>Reset</button>
        </div>
      </header>

      <main className="stage">
        <Scene state={state} shakeKey={shakeKey} />
        <div className={`status ${last ? (last.ok ? 'ok' : 'err') : ''}`} aria-live="polite">
          {last ? last.message : 'Type one instruction and press Enter.'}
        </div>
        <form onSubmit={submit} className="command">
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type one instruction…"
            autoFocus
            autoComplete="off"
            spellCheck={false}
            aria-label="Instruction"
          />
        </form>
      </main>

      <aside className="log">
        <h2>Instructions</h2>
        <ol>
          {log.map((entry, i) => (
            <li key={i} className={entry.ok ? 'ok' : 'err'}>
              <span className="said">{entry.text}</span>
              <span className="result">{entry.message}</span>
            </li>
          ))}
        </ol>
        <div ref={logEndRef} />
      </aside>
    </div>
  );
}
