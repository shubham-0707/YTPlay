'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHandler, normalize, defaults } = require('../src/shortcuts');
function fixture() {
  const events = [], timers = new Set();
  const handler = createHandler(n=>events.push(['seek',n]), n=>events.push(['track',n]),
    fn=>(timers.add(fn),fn), fn=>timers.delete(fn));
  return { ...handler, events, timers, flush(){for(const fn of timers) fn();timers.clear();} };
}
test('precision mode applies every tap immediately and never changes tracks',()=>{
  const f=fixture(); f.configure({seekSeconds:5,doubleTapTracks:false});
  for(const d of [1,1,1,-1,-1]) f.press(d);
  assert.deepEqual(f.events,[5,5,5,-5,-5].map(n=>['seek',n]));assert.equal(f.timers.size,0);
});
test('default single tap seeks ten seconds; double taps change tracks in either direction',()=>{
  const f=fixture(); f.press(1); f.flush();
  for(const d of [1,-1]) {f.press(d);f.press(d);} f.flush();
  assert.deepEqual(f.events,[['seek',10],['track',1],['track',-1]]);
});
test('changing preferences cancels pending gestures; distance is independent of double tap',()=>{
  const f=fixture(); f.press(1); f.configure({seekSeconds:5}); f.flush(); f.press(-1); f.flush();
  assert.deepEqual(f.events,[['seek',-5]]); assert.deepEqual(normalize({seekSeconds:-1,doubleTapTracks:'no'}),defaults);
});
