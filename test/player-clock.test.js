'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const script = fs.readFileSync(require.resolve('../src/player-identity.js'), 'utf8');
function fixture() {
  const listeners = {}, calls = [];
  const player = {
    classList: { contains: () => false }, getPlayerState: () => 1,
    getVideoData: () => ({video_id: 'bbbbbbbbbbb'}), getCurrentTime: () => 2,
    getDuration: () => 180, seekTo: time => calls.push(time),
  };
  class Media {
    readyState = 4;
    currentTime = 258;
    closest() { return player; }
    setAttribute(_, value) { this.response = JSON.parse(value); }
  }
  const target = new Media();
  vm.runInNewContext(script, {HTMLMediaElement: Media, document: {addEventListener: (name, fn) => { listeners[name] = fn; }}});
  return { target, player, calls, read: () => listeners['ytplay:read-clock']({ target }),
    seek: (time, id='bbbbbbbbbbb') => listeners['ytplay:seek-line']({target, detail: JSON.stringify({time,id})}) };
}
test('reading the new track uses song time, never seeks, and ignores the trailing media clock', () => {
  const f = fixture(); f.read();
  assert.deepEqual(f.target.response, {id:'bbbbbbbbbbb',time:2,duration:180});
  assert.deepEqual(f.calls, []); assert.equal(f.target.currentTime, 258);
});
test('rejects invalid lyric seeks rather than sending them to the last frame', () => {
  const f = fixture();
  for (const t of [-1, null, 180, 258]) f.seek(t);
  f.seek(30, 'aaaaaaaaaaa');
  assert.deepEqual(f.calls, []);
  f.seek(30); assert.deepEqual(f.calls, [30]);
  f.target.seeking = true; f.seek(60); assert.deepEqual(f.calls, [30]);
});
