export class AudioManager {
  constructor() {
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.buffer = null;
    this.source = null;
    this.startTime = 0;
    this.pauseOffset = 0;
    this.isPlaying = false;
  }

  async load(url) {
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    this.buffer = await this.ctx.decodeAudioData(arrayBuffer);
    this.pauseOffset = 0;
    this.isPlaying = false;
  }

  get duration() {
    return this.buffer ? this.buffer.duration : 0;
  }

  get paused() {
    return !this.isPlaying;
  }

  get currentTime() {
    if (this.isPlaying) {
      return this.ctx.currentTime - this.startTime;
    }
    return this.pauseOffset;
  }

  set currentTime(time) {
    this.seek(time);
  }

  seek(time) {
    const clampedTime = Math.max(0, Math.min(time, this.duration));
    const wasPlaying = this.isPlaying;

    if (this.isPlaying) {
      this._stopSource();
    }

    this.pauseOffset = clampedTime;

    if (wasPlaying) {
      this.play();
    }
  }

  play() {
    if (this.isPlaying || !this.buffer) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.source = this.ctx.createBufferSource();
    this.source.buffer = this.buffer;
    this.source.connect(this.ctx.destination);

    this.startTime = this.ctx.currentTime - this.pauseOffset;
    this.source.start(0, this.pauseOffset);
    this.isPlaying = true;
  }

  pause() {
    if (!this.isPlaying) return;

    this.pauseOffset = this.ctx.currentTime - this.startTime;
    this._stopSource();
    this.isPlaying = false;
  }

  _stopSource() {
    if (this.source) {
      try {
        this.source.stop();
      } catch (e) {
      }
      this.source.disconnect();
      this.source = null;
    }
  }
}