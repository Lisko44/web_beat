import { Note } from './classes/note.js';
import { Pool } from './classes/pool.js';
import { BeatLine } from './classes/beatLine.js';
import { SlideNote } from './classes/slide_note.js';
import { Editor } from './classes/editor.js';
import { SONGS } from './config.js';
import { DEFAULTS } from './config.js';
import { AudioManager } from './classes/audioManager.js';
import { ScoreManager } from './classes/scoreManager.js';
import { uiManager } from './classes/uiManager.js';
import { settings } from './classes/settingsManager.js';

/* 

for refactoring

1. add carousel controller as a dedicated class and move all carousel logic from main to that class
2. UI things like theme update, hp bar update and etc. should be moved from main to uiManager
3. add dedicated class for input and move input to that class from main (that may include editor input)

*/

let lastTime = 0;
let isPlaying = false;
let currentMap = null;
let currentBPM = 0;
let songTime = 0.0;
let currentNoteIndex = 0;
let scrollSpeed = settings.get('scrollSpeed');
let isEditing = false;
let grade = null;

let isFinished = false;

let cheat = false;

let pressedNotes = [];

let selectedTrack = null;
let songConfig = null;

let beatInterval = 0;
let barInterval = 0;
let timingGrid = [];
let songOffset = 0;
let currentBeatIndex = 0;

const maxHp = 100;
let hp = 0;
let score = 0;
let combo = 0;
let lastCombo = 0;

let themeColor1
let themeColor2
let themeHover
let themePlaceholder

let notePool
let slidePool
let beatLinePool

const cyberiaLyr3PATH = './assets/maps/CyberiaLyr3.json'

//cards
const cyberiaCard = document.getElementById('cyberia-card');
const voodooRemixCard = document.getElementById('voodoo-remix-card');
const EditorCard = document.getElementById('editor-card');

const audioManager = new AudioManager();
const scoreManager = new ScoreManager();

const audioElement = document.getElementById('game-audio') || new Audio();

const scoreElement = document.getElementById('score');
const comboElement = document.getElementById('combo');

const gridLayer = document.getElementById('grid-layer');
const notesLayer = document.getElementById('notes-layer');
const scoreLayer = document.getElementById('score-layer');
const hintsGroup = document.getElementById('key-hints')

const carousel = document.getElementById('carousel');
const cards = document.querySelectorAll('.polaroid-card');
const prevBtn = document.getElementById('previous-song-btn');
const nextBtn = document.getElementById('next-song-btn');

let currentCardIndex = 0;
let cardWidth = 420;
let cardGap = 100;

const gameField = document.getElementById('game-field');

const editor = new Editor(audioManager);

editor.onExit = () => {
    isEditing = false;
    enableGameplayListeners()
    hintsGroup.classList.remove('hidden');

    setGameState(GameState.SONG_SELECT);

    console.log('isEditing:', isEditing)
};

const GameState = {
  MENU: 'MENU',
  SONG_SELECT: 'SONG_SELECT',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  RESULTS: 'RESULTS',
  TITLE: 'TITLE',
  DEATH: 'DEATH',
  SETTINGS: 'SETTINGS',
  TIPS: 'TIPS'
};

let currentGameState = GameState.TITLE

const HIT_WINDOWS = [
  { name: 'Perfect', threshold: 15, score: 300 },
  { name: 'Great',   threshold: 35, score: 100 },
  { name: 'Good',    threshold: 60, score: 50  },
  { name: 'Bad',     threshold: 80, score: 20  }
];

const targetElements = {
  'KeyD': document.getElementById('track-1-circle'),
  'KeyF': document.getElementById('track-2-circle'),
  'KeyJ': document.getElementById('track-3-circle'),
  'KeyK': document.getElementById('track-4-circle'),
};

const trackPositions = {
  'KeyD': 100,
  'KeyF': 200,
  'KeyJ': 300,
  'KeyK': 400
};

const target_Y = 525;

const track_1 = 'KeyD';
const track_2 = 'KeyF';
const track_3 = 'KeyJ';
const track_4 = 'KeyK';

const GAMEPLAY_KEYS = {
  [track_1]: trackPositions.KeyD,
  [track_2]: trackPositions.KeyF,
  [track_3]: trackPositions.KeyJ,
  [track_4]: trackPositions.KeyK
};

await Promise.all([
  audioManager.loadSFX('lvl_change_backward', './assets/sounds/lvl_change_backward.wav'),
  audioManager.loadSFX('lvl_change_forward', './assets/sounds/lvl_change_forward.wav'),
  audioManager.loadSFX('start_lvl', './assets/sounds/start_lvl.wav'),
  audioManager.loadSFX('end_lvl', './assets/sounds/end_lvl.wav'),
  audioManager.loadSFX('title_screen', './assets/sounds/title_screen.wav'),
  audioManager.loadSFX('hit_sound', './assets/sounds/hit_sound.wav')
]);

updateCarousel()

uiManager.hideElement(uiManager.btnSettings)
uiManager.hideElement(uiManager.btnTips)

requestAnimationFrame(gameLoop)

window.addEventListener('contextmenu', (event) => {
  event.preventDefault();
});

//UI
if (cyberiaCard) {
  cyberiaCard.addEventListener('click', () => {
    if (currentGameState !== GameState.SONG_SELECT) return;
    if (!cyberiaCard.classList.contains('active')) return;

    selectedTrack = cyberiaCard.dataset.track;
    songConfig = SONGS[selectedTrack]
    console.log(`Starting track: ${selectedTrack}`);

    setGameState(GameState.PLAYING);

    startGame(songConfig);
  });
}

if (voodooRemixCard) {
  voodooRemixCard.addEventListener('click', () => {
    if (currentGameState !== GameState.SONG_SELECT) return;
    if (!voodooRemixCard.classList.contains('active')) return;

    selectedTrack = voodooRemixCard.dataset.track;
    songConfig = SONGS[selectedTrack]
    console.log(`Starting track: ${selectedTrack}`);

    setGameState(GameState.PLAYING);

    startGame(songConfig);
  });
}

if (EditorCard) {
  EditorCard.addEventListener('click', () => {
    if (!EditorCard.classList.contains('active')) return;
    setGameState(GameState.PLAYING);
    startEditorMode();
  });
}

const retryBtnDeath = document.querySelector('.death-retry-btn');
const exitBtnDeath = document.querySelector('.death-exit-btn');

const retryBtnResult = document.querySelector('.btn-retry-result');
const exitBtnResult = document.querySelector('.btn-exit-result');

const continueBtnPause = document.querySelector('.btn-continue');
const restartBtnPause = document.querySelector('.btn-restart');
const exitBtnPause = document.querySelector('.btn-exit');

const settingsBtn = document.getElementById('settings-btn');
const tipsBtn = document.getElementById('tips-editor-btn');

uiManager.bindSlider({
  sliderId: 'hit-sound-volume-range',
  valueId: 'hit-sound-volume',
  initialValue: settings.get('hitSoundVolume'),
  onInput: (val) => settings.set('hitSoundVolume', val)
});

uiManager.bindSlider({
  sliderId: 'music-volume-range',
  valueId: 'music-volume',
  initialValue: settings.get('musicVolume'),
  onInput: (val) => {
    settings.set('musicVolume', val);
    audioManager.changeVolume(val)
  }
});

uiManager.bindSlider({
  sliderId: 'offset-range',
  valueId: 'offset-value',
  initialValue: settings.get('globalOffset'),
  format: (val) => `${val > 0 ? '+' : ''}${val} ms`,
  onInput: (val) => {
    settings.set('globalOffset', val);
  }
});

tipsBtn.addEventListener('click', () => {
  if (!isEditing) return;
  if (uiManager.isModalOpen()) {
    uiManager.closeModal();
    return;
  }

  uiManager.openModal(uiManager.tipsScreen);
});

settingsBtn.addEventListener('click', () => {
  //quick fix for lead time pause
  if (songTime < 0) return;
  if (uiManager.isModalOpen()) {
    uiManager.closeModal();
    return;
  }

  if (currentGameState === GameState.PLAYING && !isEditing) {
    pause();
  }

  uiManager.openModal(uiManager.settingsScreen);
});

continueBtnPause.addEventListener('click', () => {
  setGameState(GameState.PLAYING);
  audioManager.play();
});
restartBtnPause.addEventListener('click', () => {
  startGame(songConfig);
});
exitBtnPause.addEventListener('click', () => {
  setGameState(GameState.SONG_SELECT);
  audioManager._stopSource()
  isPlaying = false;
});

retryBtnDeath.addEventListener('click', () => {
  startGame(songConfig);
});
exitBtnDeath.addEventListener('click', () => {
  setGameState(GameState.SONG_SELECT);
});

exitBtnResult.addEventListener('click', () => {
  setGameState(GameState.SONG_SELECT);
});
retryBtnResult.addEventListener('click', () => {
  startGame(songConfig);
});

const titleScreen = document.getElementById('title-screen');
const hudOverlay = document.querySelector('.hud-overlay');

const hpFill = document.getElementById('hp-fill');
const hpTrack = document.querySelector('.hp-bar-track');
const scoreVisual = document.getElementById('score');
const comboVisual = document.getElementById('combo');
const pauseScreen = document.getElementById('pause-screen');
const deathScreen = document.getElementById('death-screen');
const resultScreen = document.getElementById('results-screen');

const scrollSpeedElement = document.getElementById('scroll-speed');
scrollSpeedElement.classList.add('hidden');

setGameState(GameState.TITLE);

function updateHpBar() {
  const percent = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  hpFill.style.width = `${percent}%`;
}

function updateScrollSpeed() {
  scrollSpeedElement.classList.remove('hidden');
  scrollSpeedElement.textContent = scrollSpeed;

  setTimeout(() => {
    scrollSpeedElement.classList.add('fade-out');
  }, 300);
}

function setThemeColor() {
  hpFill.style.background = themeColor1;
  hpTrack.style.setProperty('--card-minor-font', themeColor2);
  scoreVisual.style.color = themeColor1;
  comboVisual.style.color = themeColor1;

  pauseScreen.style.setProperty('--theme-pause', themeColor1);
  pauseScreen.style.setProperty('--theme-pause-dark', themeColor2);
  pauseScreen.style.setProperty('--theme-pause-hover', themeHover);

  deathScreen.style.setProperty('--theme-pause', themeColor1);
  deathScreen.style.setProperty('--theme-pause-dark', themeColor2);
  deathScreen.style.setProperty('--theme-pause-hover', themeHover);

  resultScreen.style.setProperty('--card-bg', themeColor1);
  resultScreen.style.setProperty('--card-placeholder', themePlaceholder);
  resultScreen.style.setProperty('--card-minor-font', themeColor2);
  resultScreen.style.setProperty('--theme-pause', themeColor1);
  resultScreen.style.setProperty('--theme-pause-dark', themeColor2);
  resultScreen.style.setProperty('--theme-pause-hover', themeHover);
}

function updateScoreAndCombo() {
  scoreElement.textContent = score;
  comboElement.textContent = 'x' + combo;
}

//note handle

function slideRelease(track) {
    const slide = slidePool.pool.find(slide => slide.isActive && slide.x === track && slide.state === 'HOLD')

    if (!slide) {
      return;
    }

    const diff = slide.tailY - target_Y;
    const distance = Math.abs(diff);
    const judgment = HIT_WINDOWS.find(window => distance <= window.threshold);

    if (slide.state === 'HOLD' && judgment) {
      score += judgment.score

      pressedNotes.push(judgment.name);

      hp += currentMap.restore

      updateScoreAndCombo()
      updateHpBar()

      slide.state = 'COMPLETED'
    } else {
      pressedNotes.push('Miss');

      hp -= currentMap.damage

      if (lastCombo <= combo) lastCombo = combo;
      combo = 0

      updateScoreAndCombo()
      updateHpBar()

      slide.state = 'MISS'
      slidePool.release(slide);
    }
}

function slidePress(track) {
    const activeSlides = slidePool.pool.filter(
      slide => slide.isActive && slide.x === track && slide.state === 'WAIT'
    );

    if (activeSlides.length === 0) {
      return;
    }

    activeSlides.sort((a, b) => b.headY - a.headY);
    const slide = activeSlides[0];

    if (slide.headY < 300) {
      return;
    }

    const diff = slide.headY - target_Y;
    const distance = Math.abs(diff);
    const judgment = HIT_WINDOWS.find(window => distance <= window.threshold);

    slide.nextTickTime = songTime + DEFAULTS.tickInterval;

    if (judgment) {
      slide.state = 'HOLD';
      score += judgment.score;
    }
}

function notePress(track) {
    const activeNotes = notePool.pool.filter(note => note.isActive && note.x === track);

    if (activeNotes.length === 0) {
      return;
    }

    activeNotes.sort((a, b) => b.y - a.y);
    const note = activeNotes[0];

    if (note.y < 350) {
      return;
    }

    const diff = note.y - target_Y;
    const distance = Math.abs(diff);
    const judgment = HIT_WINDOWS.find(window => distance <= window.threshold);

    if (judgment) {
      score += judgment.score;

      pressedNotes.push(judgment.name);

      hp += currentMap.restore;

      combo += 1
      if (combo > lastCombo) lastCombo = combo;

      updateScoreAndCombo()
      updateHpBar()

      notePool.release(note);
    } else {
      hp -= currentMap.damage;
      pressedNotes.push('Miss');

      combo = 0

      updateScoreAndCombo()
      updateHpBar()

      notePool.release(note);
    }
}

//buttons

nextBtn.addEventListener('click', () => {
  if (currentCardIndex < cards.length - 1) {
    currentCardIndex++;
    updateCarousel();

    audioManager.playSFX('lvl_change_forward', 0.5)
  }
});

cards.forEach((card, index) => {
  card.addEventListener('click', () => {
    if (card.classList.contains('active')) return;

    currentCardIndex = index;
    updateCarousel();

    audioManager.playSFX('lvl_change_forward', 0.5)
  });
});

prevBtn.addEventListener('click', () => {
  if (currentCardIndex > 0) {
    currentCardIndex--;
    updateCarousel();

    audioManager.playSFX('lvl_change_backward', 0.5)
  }
});

//visual

function keyFlash(track) {
  const target = targetElements[track];
  if (target) {
    target.classList.add('pressed');
  }
}

function keyFlashOut(track) {
  const target = targetElements[track];
  if (target) {
    target.classList.remove('pressed');
  }
}

//key listeners

window.addEventListener('keydown', (event) => {
  if (isEditing) return;
  if (event.code === 'ArrowUp') {
    if (event.repeat) {
      return;
    }
    if (settings.get('scrollSpeed') >= 1200) return;

    settings.set('scrollSpeed', settings.get('scrollSpeed') + 100)
    scrollSpeed = settings.get('scrollSpeed')

    scrollSpeedElement.classList.remove('fade-out');

    updateScrollSpeed()
  }

  if (event.code === 'ArrowDown') {
    if (event.repeat) {
      return;
    }
    if (settings.get('scrollSpeed') <= 100) return;

    settings.set('scrollSpeed', settings.get('scrollSpeed') - 100)
    scrollSpeed = settings.get('scrollSpeed')
    
    scrollSpeedElement.classList.remove('fade-out');

    updateScrollSpeed()
  }

  if (event.code === 'Escape') {
    if (isEditing) return;
    if (songTime < 0) return;

    if (currentGameState === GameState.PLAYING) {
      setGameState(GameState.PAUSED);
      uiManager.showElement(uiManager.pauseScreen)
      audioManager.pause();
    } else if (currentGameState === GameState.PAUSED) {
      setGameState(GameState.PLAYING);
      audioManager.play();
    }
  }
});

/////////////////////

titleScreen.addEventListener('click', () => {
  if (currentGameState !== GameState.TITLE) return;

  const titleContent = titleScreen.querySelector('.title-content');

  if (titleContent) {
    titleContent.classList.add('fade-out-zoom');
    titleScreen.classList.add('flash');

    audioManager.playSFX('title_screen', 0.7)
  }

  setTimeout(() => {
    setGameState(GameState.SONG_SELECT);
    uiManager.showElement(uiManager.btnSettings);
  }, 450);
}, { once: true });

/////////////////////

function handleGameplayKeyDown(event) {
  if (event.repeat) return;

  const trackPos = GAMEPLAY_KEYS[event.code];
  if (trackPos !== undefined) {
    notePress(trackPos);
    slidePress(trackPos);
    keyFlash(event.code);
    audioManager.playSFX('hit_sound', settings.get('hitSoundVolume') / 100);
  }
}

/////////////////////

function handleGameplayKeyUp(event) {
  if (event.repeat) return;

  const trackPos = GAMEPLAY_KEYS[event.code];
  if (trackPos !== undefined) {
    slideRelease(trackPos);
    keyFlashOut(event.code);
  }
}

/////////////////////

function enableGameplayListeners() {
  window.addEventListener('keydown', handleGameplayKeyDown);
  window.addEventListener('keyup', handleGameplayKeyUp);
}

function disableGameplayListeners() {
  window.removeEventListener('keydown', handleGameplayKeyDown);
  window.removeEventListener('keyup', handleGameplayKeyUp);
}

function debug() {
  //notePool.debug()
  //console.log(timingGrid)
  beatLinePool.debug()
}

async function loadMap(path) {
  try {
    const response = await fetch(path);

    const mapData = await response.json();

    mapData.path = path;

    await audioManager.load(mapData.audioPath);
    audioManager.currentTime = 0;

    console.log('map loaded');
    return mapData; 
  } catch {
    console.log('error during map load');
  }
}

function genBeatGrid() {
  timingGrid = [];
  currentBeatIndex = 0;

  beatInterval = 60 / currentBPM;

  const totalLength = currentMap.length || audioElement.duration || 0;

  let timer = songOffset;
  let beatCounter = 0;

  while (timer <= totalLength) {
    const beatType = (beatCounter % 4 === 0) ? 'Bar' : 'Beat';
    timingGrid.push({ time: timer, type: beatType });
    beatCounter++;
    timer += beatInterval;
  }
}

async function initialization(sConfig) {
  enableGameplayListeners()
  hp = 100;  
  score = 0;
  combo = 0;
  isFinished = false;
  console.log(sConfig)

  if (!notePool) {
  notePool = new Pool(50, Note);
  beatLinePool = new Pool(20, BeatLine);
  slidePool = new Pool(30, SlideNote);
  } else {
    notePool.reset(); 
    beatLinePool.reset();
    slidePool.reset();
  }

  updateHpBar();
  updateScoreAndCombo();

  currentMap = await loadMap(sConfig.mapPath);

  themeColor1 = currentMap.themeColor1;
  themeColor2 = currentMap.themeColor2;
  themePlaceholder = currentMap.themePlaceholder;
  themeHover = currentMap.themeHover;

  setThemeColor()

  currentBPM = currentMap.bpm;
  songTime = 0.0;
  currentNoteIndex = 0;

  genBeatGrid();

  scoreManager.calculateScore(currentMap);
}

function hideAllExclude(excludeId) {
  const screens = document.querySelectorAll('.screen');

  screens.forEach(screen => {
    if (screen.id === excludeId) {
      screen.classList.add('active');
      screen.classList.remove('hidden');
    } else {
      screen.classList.remove('active');
      screen.classList.add('hidden');
    }
  });
}

function updateCarousel() {
  const shift = currentCardIndex * (cardWidth + cardGap);
  carousel.style.transform = `translateX(-${shift}px)`;

  cards.forEach((card, index) => {
    card.classList.toggle('active', index === currentCardIndex);
  });
}

// (for refactoring) all manipulation with DOM should be realized with uiManager
function setGameState(newState) {
  currentGameState = newState;

  switch (currentGameState) {
    case GameState.SONG_SELECT:
      gameField.style.display = 'none';
      hudOverlay.classList.add('hidden');
      hideAllExclude('song-select-screen');
      break;

    case GameState.PLAYING:
      gameField.style.display = 'block';

      hudOverlay.classList.remove('hidden');
      gameField.classList.remove('is-paused');
      hudOverlay.classList.remove('is-paused');

      hideAllExclude(null);
      break;

    case GameState.PAUSED:
      gameField.classList.add('is-paused');
      hudOverlay.classList.add('is-paused');
      uiManager.staticHud.classList.add('is-paused');
      uiManager.showElement(uiManager.pauseScreen);
      break;

    case GameState.RESULTS:
      gameField.style.display = 'none';
      hudOverlay.classList.add('hidden');
      hideAllExclude('results-screen');
      break;

    case GameState.TITLE:
      gameField.style.display = 'none';
      hudOverlay.classList.add('hidden');
      hideAllExclude('title-screen');
      break;

    case GameState.DEATH:
      gameField.classList.add('is-paused');
      hudOverlay.classList.add('is-paused');
      hideAllExclude('death-screen')
      break;
  }
}

function update(deltaTime) {
  switch (currentGameState) {
    case GameState.MENU :
      hideAllExclude('song-select-screen');
      break;
    case GameState.SONG_SELECT :
      document.getElementById('song-select-screen').classList.add('active');
      //that feels ugly
      uiManager.sliderOffsetText.textContent = 'Audio offset'
      uiManager.sliderOffset.disabled = false;
      break;      
    case GameState.PLAYING :
      hideAllExclude(null);
      //that too
      uiManager.sliderOffsetText.textContent = 'Audio offset (Unavailable during gameplay)'
      uiManager.sliderOffset.disabled = true;
      break;
    }

  if (!isPlaying || !currentMap) {
    return;
  }

  if (hp <= 0) {
    death()
  }

  if (hp > 100) {
    hp = 100
  }

  if (songTime >= currentMap.length && !isFinished) {
    isFinished = true;
    audioManager.playSFX('end_lvl', 0.5)
    uiManager.flashBG(0.25, 2000);
    setTimeout(() => {
      result();
    }, 450);
  }

  const safeDelta = Math.min(deltaTime, 0.1);

  // that a crime, but it works for now
  const offsetSec = (settings.get('globalOffset') || 0) / 1000;

  if (songTime <= offsetSec) {
    songTime += safeDelta;

    if (songTime >= offsetSec && !audioManager.isPlaying && isPlaying) {
      audioManager.play();
    }
  } else if (audioManager.isPlaying) {
    songTime += safeDelta;

    const audioTime = audioManager.currentTime + offsetSec;
    const timeDiff = audioTime - songTime;

    if (Math.abs(timeDiff) > 0.2) {
      songTime = audioTime;
    } else {
      songTime += timeDiff * 0.03;
    }
  }

  //time signature spawn
  const leadTime = target_Y / scrollSpeed;

  while (
    currentBeatIndex < timingGrid.length &&
    songTime >= (timingGrid[currentBeatIndex].time - leadTime)
  ) {
    const beatData = timingGrid[currentBeatIndex];
    const beat = beatLinePool.get();
    if (beat) {
      beat.time = beatData.time;
      beat.x1 = 50;
      beat.x2 = 450;
      beat.y1 = target_Y - ((beat.time - songTime) * scrollSpeed);
      beat.y2 = beat.y1;

      if (beatData.type === 'Bar') {
        beat.svgElement.setAttribute('stroke', '#dfdfdf');
      } else {
        beat.svgElement.setAttribute('stroke', '#a0a0a0');
      }
    }
    currentBeatIndex++;
  }

  //time signature move
  beatLinePool.pool.forEach(beat => {
    if (beat.isActive) {

      beat.y1 = target_Y - ((beat.time - songTime) * scrollSpeed);
      beat.y2 = beat.y1;

      if (beat.y1 > 650) {
        beatLinePool.release(beat);
      }
    }
  });

  //notes spawn
  const spawnLeadTime = (target_Y / scrollSpeed);

  while (
    currentNoteIndex < currentMap.notes.length &&
    songTime >= currentMap.notes[currentNoteIndex].time - spawnLeadTime
  ) {
    if (songTime >= currentMap.length) return;

    const noteData = currentMap.notes[currentNoteIndex];

    if (noteData.duration && noteData.duration > 0) {
      const slide = slidePool.get();
      if (slide) {
        const slideLength = noteData.duration * scrollSpeed;
        slide.x = trackPositions[noteData.track];

        slide.targetTime = noteData.time;
        slide.duration = noteData.duration;

        slide.headY = target_Y - ((noteData.time - songTime) * scrollSpeed);
        slide.tailY = slide.headY - slideLength;
        slide.state = 'WAIT';
        slide.isActive = true;
      }
    }
    
    else {
      const note = notePool.get();
      if (note) {
        note.x = trackPositions[noteData.track];

        note.targetTime = noteData.time;

        note.y = target_Y - ((noteData.time - songTime) * scrollSpeed);
        note.isActive = true;
      }
    }

    currentNoteIndex++;
  }
  
  //slide move
  slidePool.pool.forEach(slide => {
    if (!slide.isActive) return;
    switch(slide.state) {
      case 'WAIT':
        slide.headY = target_Y - ((slide.targetTime - songTime) * scrollSpeed);
        slide.tailY = slide.headY - (slide.duration * scrollSpeed);

        if (slide.headY > target_Y + HIT_WINDOWS[HIT_WINDOWS.length - 1].threshold) {
          slide.state = 'MISS';
        }
        break;
      
      case 'HOLD' :
        let slide_target_Y = slide.headY
        slide.headY = slide_target_Y;

        const endTime = slide.targetTime + slide.duration;
        slide.tailY = target_Y - ((endTime - songTime) * scrollSpeed);
        
        if (songTime >= slide.nextTickTime) {
          score += DEFAULTS.slideReward;
          slide.nextTickTime += DEFAULTS.tickInterval;

          updateScoreAndCombo()
          updateHpBar()
        }

        if (songTime > endTime + DEFAULTS.slideMissThreshold) {
          slide.state = 'MISS';
        }
        break;

      case 'MISS' :
        hp -= currentMap.damage

        if (lastCombo <= combo) lastCombo = combo;
        combo = 0;

        pressedNotes.push('Miss');
        
        console.log('Мимо');
        slidePool.release(slide);

        slide.headY = -1000
        slide.tailY = -1000

        updateScoreAndCombo()
        updateHpBar()

        break;

      case 'COMPLETED' :
        combo += 1;
        if (combo > lastCombo) lastCombo = combo;
        
        hp += currentMap.restore
        slidePool.release(slide);

        slide.headY = -1000
        slide.tailY = -1000

        updateScoreAndCombo()
        updateHpBar()

        break;
    }    
  });

  //note move and despawn
  notePool.pool.forEach(note => {
    if (note.isActive === true) {
      note.y = target_Y - ((note.targetTime - songTime) * scrollSpeed);
    }
    if (note.y > 600) {
      hp -= currentMap.damage 

      if (lastCombo <= combo) lastCombo = combo;
      combo = 0;

      pressedNotes.push('Miss')

      note.y = -1000

      updateScoreAndCombo()
      updateHpBar()
      
      notePool.release(note);      
    }
  });

  if (cheat === true) {
    notePool.pool.forEach(note => {
      if (note.y >= target_Y && note.isActive === true) {
        let noteTrack
        if (note.x === 100) noteTrack = trackPositions.KeyD
        if (note.x === 200) noteTrack = trackPositions.KeyF
        if (note.x === 300) noteTrack = trackPositions.KeyJ
        if (note.x === 400) noteTrack = trackPositions.KeyK
        notePress(noteTrack)
      }
    });
    slidePool.pool.forEach(slide => {
      if (slide.headY >= target_Y && slide.isActive === true) {
        let slideTrack
        if (slide.x === 100) slideTrack = trackPositions.KeyD
        if (slide.x === 200) slideTrack = trackPositions.KeyF
        if (slide.x === 300) slideTrack = trackPositions.KeyJ
        if (slide.x === 400) slideTrack = trackPositions.KeyK
        slidePress(slideTrack)
        if (slide.state === 'HOLD' && slide.tailY >= target_Y) {
          slideRelease(slideTrack);
        }
      }
    });
  }
}

//visual
function render() {
  if (isPlaying == false) {
    return;
  }

  notePool.pool.forEach(note => {
    if (note.isActive === true) {
      note.svgElement.setAttribute('fill', themeColor1)

      note.svgElement.setAttribute('cx', note.x);
      note.svgElement.setAttribute('cy', note.y); 
    }
  });

  beatLinePool.pool.forEach(beat => {
    if (beat.isActive) {
      beat.svgElement.setAttribute('x1', beat.x1);
      beat.svgElement.setAttribute('x2', beat.x2);
      beat.svgElement.setAttribute('y1', beat.y1);
      beat.svgElement.setAttribute('y2', beat.y2);
    }
  });

  slidePool.pool.forEach(slide => {
    if (slide.isActive) {
      slide.svgElement.setAttribute('fill', themeColor1)

      slide.svgElement.setAttribute('x', slide.x - 24)
      slide.svgElement.setAttribute('y', slide.tailY - 24)
      slide.svgElement.setAttribute('height', Math.max(0, slide.headY - slide.tailY) + 48);
    }
  });
}

async function startGame(songConfig) {
    const sConfig = songConfig
    isPlaying = true;
    lastTime = 0;

    audioManager.playSFX('start_lvl' , 0.3)

    await initialization(sConfig)
    
    hintsGroup.classList.remove('fade-out');

    const leadTime = target_Y / scrollSpeed;

    setGameState(GameState.PLAYING)

    songTime = -leadTime;

    requestAnimationFrame(gameLoop);

    setTimeout(() => {
    hintsGroup.classList.add('fade-out');
    }, 3000);
}

async function startEditorMode() {
  try {
      disableGameplayListeners()
      const response = await fetch('./assets/maps/editorMap.json');
      const mapData = await response.json();

      if (slidePool) {
        slidePool.reset();
        notePool.reset();
        beatLinePool.reset();        
      }
      
      audioManager._stopSource()

      await audioManager.load(mapData.audioPath);
      audioManager.currentTime = 0;

      editor.notes = mapData.notes;
      editor.bpm = mapData.bpm;
      editor.currentMap = mapData

      hudOverlay.classList.add('hidden');
      hintsGroup.classList.add('hidden');

      editor.enter();
      isEditing = true;
      
      lastTime = 0;
      requestAnimationFrame(gameLoop);
    } catch (e) {
      console.error("Error", e);
    }
}

function result() {
  setGameState(GameState.RESULTS)

  scoreManager.updateUserScore(score, lastCombo)
  scoreManager.pressedNotes = pressedNotes
  scoreManager.findJugments()

  uiManager.updateCardResult({
    perfect: scoreManager.perfectHit,
    great: scoreManager.greatHit,
    good: scoreManager.goodHit,
    bad: scoreManager.badHit,
    miss: scoreManager.missHit,
    score: score,
    maxCombo: lastCombo,
    accPercent: scoreManager.accuracy,
    grade: scoreManager.grade
  })

  grade = scoreManager.grade
  console.log('grade is ' + grade)

  audioManager._stopSource(1.4)
  disableGameplayListeners()
  isPlaying = false;
}

function pause() {
  setGameState(GameState.PAUSED);
  audioManager.pause();
  console.log('paused!')
}

function death() {
    console.log('death')
    setGameState(GameState.DEATH)
    audioManager.vinylStop()
    disableGameplayListeners()
    isPlaying = false;
}

function resume() {
    console.log('resume')
    isPlaying = true;
    requestAnimationFrame(gameLoop)
    lastTime = 0
}

function gameLoop(currentTime) {
  if (!lastTime) {
    lastTime = currentTime;
  }

  let deltaTime = (currentTime - lastTime) / 1000;
  if (deltaTime > 0.1) {
    deltaTime = 0;
  }
  lastTime = currentTime;

  if (isEditing) {
    editor.update(deltaTime);
    editor.render();
    requestAnimationFrame(gameLoop);
    return;
  }

  if (!isPlaying) {
    return;
  }

  update(deltaTime);
  render();

  requestAnimationFrame(gameLoop);
}