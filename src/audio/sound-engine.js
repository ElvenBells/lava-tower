const TOWER_MUSIC = {
  ash: 'ash.mp3',
  ice: 'ice.mp3',
  void: 'void.mp3'
};
const AUDIO_ASSETS = new URL('assets/', document.currentScript.src);
const MUSIC_LEVEL = 0.60;
const SFX_LEVEL = 0.60; // Общий уровень ударов, подсказок и звуков среды.
const MUSIC_FADE_SECONDS = 1.25;

class TowerMusic {
  #tracks = new Map();
  #active = null;
  #frame = 0;
  #muted = false;
  #volume;

  constructor(percent) {
    this.setVolume(percent);
  }

  select(id) {
    let track = this.#tracks.get(id);
    if (!track) {
      const audio = new Audio(new URL(TOWER_MUSIC[id], AUDIO_ASSETS).href);
      audio.loop = true;
      audio.volume = 0;
      audio.muted = this.#muted;
      track = { audio, level: 0 };
      this.#tracks.set(id, track);
      audio.addEventListener('playing', () => {
        if (track === this.#active) this.#startFade();
      });
    }
    cancelAnimationFrame(this.#frame);
    this.#active = track;
    if (!track.audio.paused && track.audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
      this.#startFade();
    }
    this.resume();
  }

  resume() {
    const audio = this.#active?.audio;
    if (audio?.paused) audio.play().catch((error) => {
      if (error.name !== 'AbortError' && error.name !== 'NotAllowedError') {
        console.warn('Не удалось запустить музыку башни:', error);
      }
    });
  }

  setMuted(muted) {
    this.#muted = muted;
    for (const { audio } of this.#tracks.values()) audio.muted = muted;
  }

  setVolume(percent) {
    this.#volume = MUSIC_LEVEL * percent / 100;
    for (const { audio, level } of this.#tracks.values()) audio.volume = level * this.#volume;
  }

  #startFade() {
    cancelAnimationFrame(this.#frame);
    const incoming = this.#active;
    const levels = Array.from(this.#tracks.values(), (track) => [track, track.level ** 2]);
    let start;
    const tick = (now) => {
      // Не гасим прежнюю тему, пока браузер буферизует новую.
      if (incoming.audio.seeking || incoming.audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) return;
      // Мощности дорожек складываются: при переходе не проваливается громкость.
      start ??= now;
      const progress = Math.min(1, (now - start) / (MUSIC_FADE_SECONDS * 1000));
      for (const [track, initial] of levels) {
        const target = track === incoming ? 1 : 0;
        track.level = Math.sqrt(initial * (1 - progress) + target * progress);
        track.audio.volume = track.level * this.#volume;
        if (progress === 1 && !target && !track.audio.paused) {
          track.audio.pause();
          track.audio.currentTime = 0;
        }
      }
      if (progress < 1) this.#frame = requestAnimationFrame(tick);
    };
    this.#frame = requestAnimationFrame(tick);
  }
}

class SoundEngine {
  #music;
  #context;
  #master;
  #effectsVolume;
  #sprite;
  #hazardGain;
  #hazard;
  #started = false;
  #towerId = 'ash';
  #distance = 1;
  #storm = 0;
  #muted = false;
  #activeEffects = 0;
  #lastEffectTime = Object.create(null);

  constructor({ music, effects }) {
    this.#music = new TowerMusic(music);
    this.setEffectsVolume(effects);
    // Capture: кнопка запуска может тут же выбрать другую башню и сыграть эффект.
    window.addEventListener('click', (event) => {
      if (!event.isTrusted) return;
      if (!this.#started) {
        this.#started = true;
        this.#music.select(this.#towerId);
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) this.#buildGraph(new AudioContextClass());
      } else {
        this.#music.resume();
      }
      if (this.#context?.state === 'suspended') {
        this.#context.resume().catch((error) => console.warn('Не удалось включить эффекты:', error));
      }
    }, { capture: true, passive: true });
  }

  setTowerAmbience(towerId) {
    if (!Object.hasOwn(TOWER_MUSIC, towerId) || towerId === this.#towerId) return;
    this.#towerId = towerId;
    if (this.#started) this.#music.select(towerId);
    if (this.#sprite) this.#switchHazard();
  }

  /** Нормированная дистанция: 0 — у поверхности, 1 — далеко. */
  updateLavaProximity(distance) {
    const next = Math.round(Math.max(0, Math.min(1, distance)) * 64) / 64;
    if (next === this.#distance) return;
    this.#distance = next;
    this.#updateHazard();
  }

  updateStormIntensity(intensity) {
    const next = Math.round(Math.max(0, Math.min(1, intensity)) * 32) / 32;
    if (next === this.#storm) return;
    this.#storm = next;
    this.#updateHazard();
  }

  setMuted(muted) {
    this.#muted = muted;
    this.#music.setMuted(muted);
    this.#applyEffectsVolume();
  }

  setMusicVolume(percent) {
    this.#music.setVolume(percent);
  }

  setEffectsVolume(percent) {
    this.#effectsVolume = SFX_LEVEL * percent / 100;
    this.#applyEffectsVolume();
  }

  #applyEffectsVolume() {
    if (this.#context) {
      this.#master.gain.setTargetAtTime(this.#muted ? 0 : this.#effectsVolume, this.#context.currentTime, 0.035);
    }
  }

  playAttackSwing() { this.playPreset('swing'); }
  playHitEnemy(isHeavy = false) { this.playPreset(isHeavy ? 'heavyHit' : 'hit'); }
  playRuneCast() { this.playPreset('rune'); }
  playLavaBurst() { this.playPreset('lavaBurst'); }

  playPreset(name) {
    if (!this.#sprite || this.#muted || this.#activeEffects >= 14 || !Object.hasOwn(SFX_CUES, name)) return;
    const [offset, duration, level, interval, spread] = SFX_CUES[name];
    const now = this.#context.currentTime;
    if (now - (this.#lastEffectTime[name] ?? -Infinity) < interval) return;
    this.#lastEffectTime[name] = now;
    this.#activeEffects++;

    const source = this.#source();
    source.playbackRate.value = 1 + (Math.random() * 2 - 1) * spread;
    const gain = this.#context.createGain();
    gain.gain.value = level;
    source.connect(gain).connect(this.#master);
    source.onended = () => {
      gain.disconnect();
      this.#activeEffects--;
    };
    source.start(now, offset, duration);
  }

  #source() {
    const source = this.#context.createBufferSource();
    source.buffer = this.#sprite;
    return source;
  }

  #buildGraph(context) {
    this.#context = context;
    this.#master = context.createGain();
    this.#master.gain.value = this.#muted ? 0 : this.#effectsVolume;
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -13;
    limiter.ratio.value = 10;
    this.#master.connect(limiter).connect(context.destination);
    this.#hazardGain = context.createGain();
    this.#hazardGain.gain.value = 0;
    this.#hazardGain.connect(this.#master);

    // Inline-спрайт декодируется и при file://; музыка отдельно стримится с диска.
    const bytes = Uint8Array.from(atob(SFX_SPRITE), (character) => character.charCodeAt(0));
    context.decodeAudioData(bytes.buffer).then((buffer) => {
      this.#sprite = buffer;
      this.#switchHazard();
    }).catch((error) => console.warn('Не удалось загрузить звуковые эффекты:', error));
  }

  #switchHazard() {
    const now = this.#context.currentTime;
    if (this.#hazard) {
      const { source, gain } = this.#hazard;
      gain.gain.setTargetAtTime(0, now, 0.12);
      source.stop(now + 0.7);
    }
    const [offset, duration] = SFX_CUES[this.#towerId];
    const source = this.#source();
    const gain = this.#context.createGain();
    gain.gain.value = 0;
    source.loop = true;
    source.loopStart = offset;
    source.loopEnd = offset + duration;
    source.connect(gain).connect(this.#hazardGain);
    source.onended = () => gain.disconnect();
    source.start(now, offset);
    gain.gain.setTargetAtTime(1, now, 0.12);
    this.#hazard = { source, gain };
    this.#updateHazard();
  }

  #updateHazard() {
    if (!this.#hazardGain) return;
    const pressure = (1 - this.#distance) ** 2;
    this.#hazardGain.gain.setTargetAtTime(0.035 + 0.46 * pressure + 0.27 * this.#storm, this.#context.currentTime, 0.18);
  }
}

const savedAudioVolumes = storage.get('lt_audio_volumes');
const restoreAudioVolume = (value) => Number.isInteger(value) ? clampNum(value, 0, 100) : 100;
const gameAudioVolumes = {
  music: restoreAudioVolume(savedAudioVolumes?.music),
  effects: restoreAudioVolume(savedAudioVolumes?.effects)
};
let isAudioMuted = false;
const soundEngine = new SoundEngine(gameAudioVolumes);

function setGameAudioVolume(channel, percent) {
  gameAudioVolumes[channel] = percent;
  if (channel === 'music') soundEngine.setMusicVolume(percent);
  else soundEngine.setEffectsVolume(percent);
}

function saveGameAudioVolumes() {
  storage.set('lt_audio_volumes', gameAudioVolumes);
}

function toggleGameAudioMute() {
  isAudioMuted = !isAudioMuted;
  soundEngine.setMuted(isAudioMuted);
  const btn = document.getElementById('audioToggleBtn');
  if (btn) {
    btn.textContent = isAudioMuted ? '🔇 Звук: Выкл' : '🔊 Звук: Вкл';
    btn.classList.toggle('muted', isAudioMuted);
  }
  return !isAudioMuted;
}

function playSound(soundName) {
  soundEngine.playPreset(soundName);
}

window.toggleGameAudioMute = toggleGameAudioMute;
