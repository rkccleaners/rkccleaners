import test from 'node:test';
import assert from 'node:assert/strict';
import { startServiceVideoLoop } from '../../src/service-video-loop.js';

class Video {
  constructor() {
    this.classes = new Set();
    this.classList = {
      add: (value) => this.classes.add(value),
      remove: (value) => this.classes.delete(value),
    };
    this.callbacks = new Map();
    this.duration = 10;
    this.playbackRate = 0.95;
    this.readyState = 4;
    this.currentTime = 0;
    this.nextFrame = 0;
  }
  cloneNode() {
    return new Video();
  }
  removeAttribute() {}
  setAttribute() {}
  after(video) {
    this.buffer = video;
  }
  load() {}
  play() {
    this.paused = false;
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
  remove() {
    this.removed = true;
  }
  requestVideoFrameCallback(callback) {
    this.callbacks.set(++this.nextFrame, callback);
    return this.nextFrame;
  }
  cancelVideoFrameCallback(frame) {
    this.callbacks.delete(frame);
  }
  render(mediaTime) {
    const callbacks = [...this.callbacks.values()];
    this.callbacks.clear();
    callbacks.forEach((callback) => callback(0, { mediaTime }));
  }
}

test('service loops switch only after the preloaded beginning renders, and repeat from zero', async () => {
  const video = new Video();
  const stop = startServiceVideoLoop(video);
  const buffer = video.buffer;
  video.render(9.95);
  await Promise.resolve();
  assert.equal(buffer.classes.has('is-loop-standby'), true);
  buffer.render(0);
  assert.equal(buffer.classes.has('is-loop-standby'), false);
  assert.equal(video.paused, true);
  assert.equal(video.currentTime, 0);
  buffer.render(9.95);
  await Promise.resolve();
  video.render(0);
  assert.equal(video.classes.has('is-loop-standby'), false);
  assert.equal(buffer.currentTime, 0);
  stop();
  assert.equal(buffer.removed, true);
  assert.equal(video.callbacks.size, 0);
});

test('leaving a panel cancels a pending loop handoff', async () => {
  const video = new Video();
  const stop = startServiceVideoLoop(video);
  video.render(9.95);
  stop();
  await Promise.resolve();
  assert.equal(video.buffer.callbacks.size, 0);
  assert.equal(video.buffer.paused, true);
  assert.equal(video.classes.has('is-loop-standby'), false);
});
