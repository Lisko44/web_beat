import { settings } from '../classes/settingsManager.js';

export class AudioManager {
  constructor() {
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.buffer = null;
    this.source = null;
    this.startTime = 0;
    this.pauseOffset = 0;
    this.isPlaying = false;

    this.trackGain = this.ctx.createGain();
    this.trackGain.connect(this.ctx.destination);

    this.sfxBuffers = new Map();
  }

  async load(url) {
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    this.buffer = await this.ctx.decodeAudioData(arrayBuffer);
    this.pauseOffset = 0;
    this.isPlaying = false;
  }

  async loadSFX(name, url) {
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.ctx.decodeAudioData(arrayBuffer);
      this.sfxBuffers.set(name, audioBuffer);      
    } catch(e) {
      console.error('error loading sfx:', e);
    }
  }
  
  async loadFromFile(file) {
    if (this.isPlaying) {
      this._stopSource();
    }
    
    const arrayBuffer = await file.arrayBuffer();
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

  playSFX(name, volume) {
    const buffer = this.sfxBuffers.get(name);

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const gainNode = this.ctx.createGain();
    gainNode.gain.value = volume;

    source.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    source.start(0);
  }

  vinylStop(duration = 3.0) {
    if (!this.isPlaying || !this.source) return;

    const now = this.ctx.currentTime;
    const currentRate = this.source.playbackRate.value;

    this.source.playbackRate.cancelScheduledValues(now);
    this.source.playbackRate.setValueAtTime(currentRate, now);
    this.source.playbackRate.exponentialRampToValueAtTime(0.001, now + duration);

    this.trackGain.gain.cancelScheduledValues(now);
    this.trackGain.gain.setValueAtTime(1, now);
    this.trackGain.gain.setValueAtTime(1, now + duration - 0.05);
    this.trackGain.gain.linearRampToValueAtTime(0, now + duration);

    this.source.stop(now + duration);

    const stoppingSource = this.source;
    this.isPlaying = false;

    setTimeout(() => {
      if (this.source === stoppingSource) {
        this.source = null;
      }
      try {
        stoppingSource.disconnect();
      } catch (e) {}
    }, duration * 1000 + 50);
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

  changeVolume(volume) {
    const now = this.ctx.currentTime;
    this.trackGain.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, settings.get('musicVolume') / 100)), now);
  }

  play(fadeDuration = 0.02) {
    if (this.isPlaying || !this.buffer) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.source = this.ctx.createBufferSource();
    this.source.buffer = this.buffer;

    const now = this.ctx.currentTime;
    this.trackGain.gain.cancelScheduledValues(now);
    this.trackGain.gain.setValueAtTime(0, now);

    this.trackGain.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, settings.get('musicVolume') / 100)), now + fadeDuration);

    this.source.connect(this.trackGain);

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

  _stopSource(fadeDuration = 0.02) {
    if (!this.source) return;

    const stoppingSource = this.source;
    this.source = null;

    const now = this.ctx.currentTime;

    this.trackGain.gain.cancelScheduledValues(now);
    this.trackGain.gain.setValueAtTime(this.trackGain.gain.value, now);
    this.trackGain.gain.linearRampToValueAtTime(0, now + fadeDuration);

      try {
      stoppingSource.stop(now + fadeDuration);
    } catch (e) {}

    setTimeout(() => {
      try {
        stoppingSource.disconnect();
      } catch (e) {}
    }, fadeDuration * 1000 + 50);
  }
}