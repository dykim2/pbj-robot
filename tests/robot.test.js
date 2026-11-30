// Run with: npm test
import assert from 'node:assert/strict';
import { initialState, runInstruction } from '../src/robot.js';

function run(steps) {
  let state = initialState();
  const results = [];
  for (const [text, expected] of steps) {
    const r = runInstruction(state, text);
    results.push(r);
    console.log(`${r.ok ? 'ok ' : 'ERR'}  ${text.padEnd(46)} -> ${r.message}`);
    assert.equal(r.message, expected, `"${text}"`);
    state = r.state;
  }
  return state;
}

console.log('--- Example flow ---');
let s = run([
  ['pick up the knife', 'Done'],
  ['open the peanut butter', 'Error: my hand is full'],
  ['put down the knife', 'Done'],
  ['open the peanut butter', 'Done'],
  ['pick up the knife', 'Done'],
  ['put the knife in the peanut butter', 'Done'],
  ['spread the peanut butter on the bread', 'Done'],
]);
assert.deepEqual(s.objects.bread1.top, ['pb']);
assert.equal(s.objects.knife.coat, null);
assert.equal(s.held, 'knife');

console.log('--- Literal / silly outcomes ---');
s = run([
  ['spread the peanut butter on the bread', 'Error: I am not holding the knife'],
  ['pick up the peanut butter', 'Done'],
  ['put the peanut butter on the bread', 'Done'],
  ['open the jar', 'Error: there are two jars'],
  ['pick up the knife', 'Done'],
  ['spread the jelly on the bread', 'Error: the knife has nothing on it'],
  ['put the knife in the jelly', 'Error: the jelly is closed'],
  ['put the knife on the plate', 'Done'],
  ['pick up bread 2', 'Done'],
  ['put the other bread on the plate', 'Done'],
  ['pick up the bread', 'Error: something is on top of the bread 1'],
  ['make a sandwich', 'Error: I don\'t know the word "make"'],
  ['please pick up the knife', 'Error: I don\'t know the word "please"'],
  ['grab the knife', 'Error: I don\'t know the word "grab"'],
  ['pick up the spoon', 'Error: I don\'t know what "spoon" is'],
  ['open the jelly', 'Done'],
  ['open the jelly', 'Error: the jelly is already open'],
  ['pick up the other bread', 'Done'],
  ['put the other bread in the jelly', 'Done'],
  ['close the jelly', 'Done'],
  ['pick up bread 2', 'Error: the bread 2 is inside a closed jar'],
]);
assert.deepEqual(s.objects.bread2.loc, { type: 'in', id: 'jelly' });
assert.deepEqual(s.objects.pb.loc, { type: 'on', id: 'bread1' });

console.log('--- Open the jar while holding the knife ---');
run([
  ['pick up the knife', 'Done'],
  ['open the jar', 'Error: my hand is full'],
]);

console.log('--- Full sandwich with flip ---');
s = run([
  ['flip the bread', 'Error: I am not holding the bread 1'],
  ['open the peanut butter', 'Done'],
  ['open the jelly', 'Done'],
  ['pick up the knife', 'Done'],
  ['flip the knife', "Error: I can't flip the knife"],
  ['put the knife in the peanut butter', 'Done'],
  ['spread the peanut butter on the bread', 'Done'],
  ['put the knife in the jelly', 'Done'],
  ['spread the jelly on the other bread', 'Done'],
  ['put down the knife', 'Done'],
  ['pick up the other bread', 'Done'],
  ['flip the other bread', 'Done'],
  ['put the other bread on the bread', 'Done'],
]);
assert.deepEqual(s.objects.bread1.top, ['pb']);
assert.deepEqual(s.objects.bread2.bottom, ['jelly']);
assert.deepEqual(s.objects.bread2.top, []);
assert.deepEqual(s.objects.bread2.loc, { type: 'on', id: 'bread1' });

console.log('--- Flip word forms ---');
for (const t of ['turn over bread 2', 'turn bread 2 over', 'flip bread 2 over', 'flip over bread 2']) {
  let st = runInstruction(initialState(), 'pick up bread 2').state;
  assert.equal(runInstruction(st, t).message, 'Done', t);
}

console.log('--- Determinism ---');
const a = runInstruction(initialState(), 'put the knife in the jelly');
const b = runInstruction(initialState(), 'put the knife in the jelly');
assert.deepEqual(a, b);

console.log('\nAll tests passed.');
