// PB&J Robot: instruction parser + state machine.
// Pure functions only. Same instruction + same state => same result, always.

export const NAMES = {
  bread1: 'bread 1',
  bread2: 'bread 2',
  pb: 'peanut butter',
  jelly: 'jelly',
  knife: 'knife',
  plate: 'plate',
  table: 'table',
};

const JARS = ['pb', 'jelly'];
const BREADS = ['bread1', 'bread2'];

export function initialState() {
  return {
    held: null,
    objects: {
      bread1: { loc: { type: 'table' }, top: [], bottom: [] },
      bread2: { loc: { type: 'table' }, top: [], bottom: [] },
      pb: { loc: { type: 'table' }, open: false },
      jelly: { loc: { type: 'table' }, open: false },
      knife: { loc: { type: 'table' }, coat: null },
      plate: { loc: { type: 'table' } },
    },
  };
}

// ---------- parsing ----------

const FILLER = new Set(['the', 'a', 'an', 'that', 'this', 'my', 'your']);

const ALIASES = {
  knife: 'knife',
  'butter knife': 'knife',
  plate: 'plate',
  table: 'table',
  'peanut butter': 'pb',
  peanutbutter: 'pb',
  pb: 'pb',
  jelly: 'jelly',
  bread: 'bread1',
  'bread 1': 'bread1',
  'bread one': 'bread1',
  'first bread': 'bread1',
  '1st bread': 'bread1',
  'bread 2': 'bread2',
  'bread two': 'bread2',
  'second bread': 'bread2',
  '2nd bread': 'bread2',
  'other bread': 'bread2',
};

function clean(s) {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

// Turns a typed instruction into { verb, obj, prep, target } (raw phrases) or { error }.
export function parse(input) {
  const t = clean(input);
  if (!t) return { error: 'no words' };
  if (t === 'pick up' || t === 'put down' || t === 'turn over' || t === 'flip over') return { error: 'no object given' };
  let m;
  if ((m = t.match(/^pick up (.+)$/)) || (m = t.match(/^pick (.+) up$/))) {
    return { verb: 'pickup', obj: m[1] };
  }
  if ((m = t.match(/^put down (.+)$/)) || (m = t.match(/^put (.+) down$/))) {
    return { verb: 'putdown', obj: m[1] };
  }
  if ((m = t.match(/^(open|close) (.+)$/))) {
    return { verb: m[1], obj: m[2] };
  }
  if (
    (m = t.match(/^turn over (.+)$/)) ||
    (m = t.match(/^turn (.+) over$/)) ||
    (m = t.match(/^flip over (.+)$/)) ||
    (m = t.match(/^flip (.+) over$/)) ||
    (m = t.match(/^flip (.+)$/))
  ) {
    return { verb: 'flip', obj: m[1] };
  }
  if ((m = t.match(/^(put|stack|spread) (.+)$/))) {
    const sp = m[2].match(/^(.+?) (on top of|onto|on|into|in) (.+)$/);
    if (!sp) return { error: 'no place given' };
    const prep = sp[2] === 'in' || sp[2] === 'into' ? 'in' : 'on';
    return { verb: m[1], obj: sp[1], prep, target: sp[3] };
  }
  const first = t.split(' ')[0];
  if (['pick', 'put', 'open', 'close', 'stack', 'spread', 'flip', 'turn'].includes(first)) {
    return { error: t === first ? 'no object given' : "I don't understand" };
  }
  return { error: `I don't know the word "${first}"` };
}

// Turns a noun phrase into an object id, or { error }.
export function resolve(phrase) {
  const shown = phrase.split(' ').filter((w) => !FILLER.has(w)).join(' ');
  if (!shown) return { error: 'no object given' };
  const p = shown
    .replace(/\bjar of (peanut butter|jelly)\b/g, '$1')
    .replace(/\b(peanut butter|jelly) jar\b/g, '$1')
    .replace(/\bslice of bread\b/g, 'bread')
    .replace(/\bbread slice\b/g, 'bread')
    .replace(/\bslice\b/g, 'bread');
  if (p === 'jar' || p === 'jars') return { error: 'there are two jars' };
  const id = ALIASES[p];
  if (!id) return { error: `I don't know what "${shown}" is` };
  return { id };
}

// ---------- helpers ----------

function copy(state) {
  return JSON.parse(JSON.stringify(state));
}

// The object sitting directly on top of `id`, or null.
export function whatIsOn(state, id) {
  for (const [k, o] of Object.entries(state.objects)) {
    if (o.loc.type === 'on' && o.loc.id === id) return k;
  }
  return null;
}

function topOfPile(state, id) {
  let cur = id;
  let next;
  while ((next = whatIsOn(state, cur))) cur = next;
  return cur;
}

const fail = (state, message) => ({ state, ok: false, message: `Error: ${message}` });
const done = (state) => ({ state, ok: true, message: 'Done' });

// ---------- actions ----------

function pickUp(state, objPhrase) {
  const r = resolve(objPhrase);
  if (r.error) return fail(state, r.error);
  const id = r.id;
  const n = NAMES[id];
  if (state.held === id) return fail(state, `I am already holding the ${n}`);
  if (state.held) return fail(state, 'my hand is full');
  if (id === 'table') return fail(state, "I can't pick up the table");
  if (whatIsOn(state, id)) return fail(state, `something is on top of the ${n}`);
  const loc = state.objects[id].loc;
  if (loc.type === 'in' && !state.objects[loc.id].open) {
    return fail(state, `the ${n} is inside a closed jar`);
  }
  const s = copy(state);
  s.objects[id].loc = { type: 'hand' };
  s.held = id;
  return done(s);
}

function putDown(state, objPhrase) {
  const r = resolve(objPhrase);
  if (r.error) return fail(state, r.error);
  if (state.held !== r.id) return fail(state, `I am not holding the ${NAMES[r.id]}`);
  const s = copy(state);
  s.objects[r.id].loc = { type: 'table' };
  s.held = null;
  return done(s);
}

function putOn(state, objPhrase, targetPhrase) {
  const r1 = resolve(objPhrase);
  if (r1.error) return fail(state, r1.error);
  const r2 = resolve(targetPhrase);
  if (r2.error) return fail(state, r2.error);
  const x = r1.id;
  const y = r2.id;
  if (state.held !== x) return fail(state, `I am not holding the ${NAMES[x]}`);
  if (y === 'table') return putDown(state, objPhrase);
  if (x === y) return fail(state, `I can't put the ${NAMES[x]} on itself`);
  if (state.objects[y].loc.type === 'in') return fail(state, `the ${NAMES[y]} is inside a jar`);
  const s = copy(state);
  s.objects[x].loc = { type: 'on', id: topOfPile(state, y) };
  s.held = null;
  return done(s);
}

function putIn(state, objPhrase, targetPhrase) {
  const r1 = resolve(objPhrase);
  if (r1.error) return fail(state, r1.error);
  const r2 = resolve(targetPhrase);
  if (r2.error) return fail(state, r2.error);
  const x = r1.id;
  const y = r2.id;
  if (state.held !== x) return fail(state, `I am not holding the ${NAMES[x]}`);
  if (!JARS.includes(y)) return fail(state, `I can't put things in the ${NAMES[y]}`);
  if (x === y) return fail(state, `I can't put the ${NAMES[x]} in itself`);
  if (!state.objects[y].open) return fail(state, `the ${NAMES[y]} is closed`);
  if (whatIsOn(state, y)) return fail(state, `something is on top of the ${NAMES[y]}`);
  const s = copy(state);
  if (x === 'knife') {
    // The knife dips in and comes back out, still in the hand.
    s.objects.knife.coat = y;
    return done(s);
  }
  if (x === 'plate' || JARS.includes(x)) {
    return fail(state, `the ${NAMES[x]} does not fit in the ${NAMES[y]}`);
  }
  s.objects[x].loc = { type: 'in', id: y };
  s.held = null;
  return done(s);
}

function openClose(state, verb, objPhrase) {
  // Opening or closing a jar takes the hand, so a full hand fails first.
  if (state.held) return fail(state, 'my hand is full');
  const r = resolve(objPhrase);
  if (r.error) return fail(state, r.error);
  const id = r.id;
  const n = NAMES[id];
  if (!JARS.includes(id)) return fail(state, `I can't ${verb} the ${n}`);
  const wantOpen = verb === 'open';
  if (state.objects[id].open === wantOpen) {
    return fail(state, `the ${n} is already ${wantOpen ? 'open' : 'closed'}`);
  }
  if (whatIsOn(state, id)) return fail(state, `something is on top of the ${n}`);
  const s = copy(state);
  s.objects[id].open = wantOpen;
  return done(s);
}

// Turns a held slice of bread upside down: its top side becomes its bottom side.
function flip(state, objPhrase) {
  const r = resolve(objPhrase);
  if (r.error) return fail(state, r.error);
  const id = r.id;
  if (state.held !== id) return fail(state, `I am not holding the ${NAMES[id]}`);
  if (!BREADS.includes(id)) return fail(state, `I can't flip the ${NAMES[id]}`);
  const s = copy(state);
  const b = s.objects[id];
  [b.top, b.bottom] = [b.bottom, b.top];
  return done(s);
}

function spread(state, prep, objPhrase, targetPhrase) {
  if (prep !== 'on') return fail(state, "I don't understand");
  const r1 = resolve(objPhrase);
  if (r1.error) return fail(state, r1.error);
  const r2 = resolve(targetPhrase);
  if (r2.error) return fail(state, r2.error);
  const x = r1.id;
  const y = r2.id;
  if (state.held !== 'knife') return fail(state, 'I am not holding the knife');
  if (!JARS.includes(x)) return fail(state, `I can't spread the ${NAMES[x]}`);
  const coat = state.objects.knife.coat;
  if (!coat) return fail(state, 'the knife has nothing on it');
  if (coat !== x) return fail(state, `the knife has no ${NAMES[x]} on it`);
  if (!BREADS.includes(y)) return fail(state, `I can't spread on the ${NAMES[y]}`);
  if (state.objects[y].loc.type === 'in') return fail(state, `the ${NAMES[y]} is inside a jar`);
  if (whatIsOn(state, y)) return fail(state, `something is on top of the ${NAMES[y]}`);
  const s = copy(state);
  if (!s.objects[y].top.includes(x)) s.objects[y].top.push(x);
  s.objects.knife.coat = null;
  return done(s);
}

// Main entry: returns { state, ok, message }. Never mutates the input state.
export function runInstruction(state, input) {
  const c = parse(input);
  if (c.error) return fail(state, c.error);
  switch (c.verb) {
    case 'pickup':
      return pickUp(state, c.obj);
    case 'putdown':
      return putDown(state, c.obj);
    case 'open':
    case 'close':
      return openClose(state, c.verb, c.obj);
    case 'put':
      return c.prep === 'in' ? putIn(state, c.obj, c.target) : putOn(state, c.obj, c.target);
    case 'stack':
      if (c.prep !== 'on') return fail(state, "I don't understand");
      return putOn(state, c.obj, c.target);
    case 'flip':
      return flip(state, c.obj);
    case 'spread':
      return spread(state, c.prep, c.obj, c.target);
    default:
      return fail(state, "I don't understand");
  }
}
