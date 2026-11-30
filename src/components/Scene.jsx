import { useLayoutEffect, useRef } from 'react';
import { Bread, Jar, Lid, Knife, Plate, RobotHand } from './Shapes.jsx';

// Where each object sits when it is on the table (x), and the table line (y).
const HOME_X = { bread1: 100, bread2: 240, pb: 390, jelly: 570, knife: 760, plate: 960 };
const TABLE_Y = 470;
const HAND = { x: 550, y: 175 };
// Open lids rest at the front of the table, in front of their jar's home.
const LID_SPOT = { pb: { x: 390, y: 585 }, jelly: { x: 570, y: 585 } };
const isJar = (id) => id === 'pb' || id === 'jelly';

// How tall the drawing is (used to hang held objects under the hand).
function drawnHeight(id, o) {
  if (isJar(id)) return o.open ? 112 : 126;
  return { bread1: 48, bread2: 48, plate: 26, knife: 20 }[id];
}
// How far up the next object sits when stacked on this one.
function stackHeight(id, o) {
  if (isJar(id)) return o.open ? 112 : 126;
  return { bread1: 26, bread2: 26, plate: 12, knife: 12 }[id];
}

function layout(state) {
  const memo = {};
  const pos = (id) => {
    if (memo[id]) return memo[id];
    const o = state.objects[id];
    const l = o.loc;
    let p;
    if (l.type === 'table') p = { x: HOME_X[id], y: TABLE_Y, s: 1, z: 0 };
    else if (l.type === 'hand') p = { x: HAND.x, y: HAND.y + drawnHeight(id, o) - 12, s: 1, z: 1000 };
    else {
      const b = pos(l.id);
      if (l.type === 'on') p = { x: b.x, y: b.y - stackHeight(l.id, state.objects[l.id]) * b.s, s: b.s, z: b.z + 1 };
      else p = { x: b.x, y: b.y - 22 * b.s, s: b.s * 0.55, z: b.z + 1 }; // inside a jar
    }
    memo[id] = p;
    return p;
  };

  const items = [];
  for (const id of Object.keys(state.objects)) {
    items.push({ key: id, id, ...pos(id) });
    if (isJar(id)) {
      const o = state.objects[id];
      const jp = pos(id);
      const lp = o.open ? { ...LID_SPOT[id], s: 1, z: 0.5 } : { x: jp.x, y: jp.y - 108 * jp.s, s: jp.s, z: jp.z + 0.5 };
      items.push({ key: `${id}-lid`, lidOf: id, ...lp });
    }
  }
  items.sort((a, b) => a.z - b.z);
  return items;
}

function drawItem(item, state) {
  if (item.lidOf) return <Lid kind={item.lidOf} />;
  const o = state.objects[item.id];
  switch (item.id) {
    case 'bread1':
      return <Bread label="1" top={o.top} bottom={o.bottom} />;
    case 'bread2':
      return <Bread label="2" top={o.top} bottom={o.bottom} />;
    case 'pb':
    case 'jelly':
      return <Jar kind={item.id} open={o.open} />;
    case 'knife':
      return <Knife coat={o.coat} />;
    case 'plate':
      return <Plate />;
    default:
      return null;
  }
}

const toTransform = (it) => `translate(${it.x}px, ${it.y}px) scale(${it.s})`;

export default function Scene({ state, shakeKey }) {
  const items = layout(state);
  const nodes = useRef({});
  const prev = useRef({});

  // Animate every object from its old spot to its new spot (under 1 second).
  useLayoutEffect(() => {
    for (const it of items) {
      const el = nodes.current[it.key];
      const now = toTransform(it);
      const before = prev.current[it.key];
      if (el && before && before !== now && el.animate) {
        el.animate([{ transform: before }, { transform: now }], { duration: 600, easing: 'ease-in-out' });
      }
      prev.current[it.key] = now;
    }
  });

  return (
    <svg className="scene" viewBox="0 0 1100 620" role="img" aria-label="Kitchen table with bread, jars, knife, plate and a robot hand">
      <defs>
        <linearGradient id="glass" x1="0" x2="1">
          <stop offset="0" stopColor="#eaf6fa" />
          <stop offset="1" stopColor="#bcd9e3" />
        </linearGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f6f8" />
          <stop offset="1" stopColor="#a5afb8" />
        </linearGradient>
        <linearGradient id="metal" x1="0" x2="1">
          <stop offset="0" stopColor="#8796a3" />
          <stop offset="0.5" stopColor="#d3dbe2" />
          <stop offset="1" stopColor="#7a8895" />
        </linearGradient>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b97a45" />
          <stop offset="1" stopColor="#8a5428" />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={1100} height={400} fill="#fdf3dc" />
      <rect x={0} y={380} width={1100} height={20} fill="#e8d9b8" />
      <rect x={0} y={400} width={1100} height={220} fill="url(#wood)" />
      <rect x={0} y={400} width={1100} height={6} fill="#cf9461" />

      {items.map((it) => (
        <g
          key={it.key}
          ref={(el) => (nodes.current[it.key] = el)}
          style={{ transform: toTransform(it) }}
        >
          {drawItem(it, state)}
        </g>
      ))}

      <g style={{ transform: `translate(${HAND.x}px, ${HAND.y}px)` }}>
        <g key={shakeKey} className={shakeKey ? 'shake' : ''}>
          <RobotHand holding={!!state.held} />
        </g>
      </g>
    </svg>
  );
}
