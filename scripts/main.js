import { Note } from './classes/Note.js'
import { Pool } from './classes/pool.js'

let lastTime = 0;
let isPlaying = false;
let isInted = false;
let currentMap = null;
let currentBPM = 0;
let songTime = 0.0;
let currentNoteIndex = 0;
let scrollSpeed = 300;

let hp = 0;
let score = 0;

//paths for default maps

const cyberiaLyr3PATH = './assets/maps/CyberiaLyr3.json'

let notePool
let slidePool

const HIT_WINDOWS = [
  { name: 'Perfect', threshold: 15, score: 300 },
  { name: 'Great',   threshold: 35, score: 100 },
  { name: 'Good',    threshold: 60, score: 50  },
  { name: 'Bad',     threshold: 80, score: 20  }
];

const trackPositions = {
  'KeyD': 100,
  'KeyF': 200,
  'KeyJ': 300,
  'KeyK': 400
};

const target_Y = 500;

const track_1 = 'KeyD';
const track_2 = 'KeyF';
const track_3 = 'KeyJ';
const track_4 = 'KeyK';

// const track_1_cricle = document.getElementById('track1-note-circle')
// let track_1_circleData = {
//   x: 100,      // center on track
//   y: 0,        // start pos on top
//   speed: 250
// };


//UI
const startButton = document.getElementById('start-btn');
startButton.addEventListener('click', startGame)

const stopButton = document.getElementById('stop-btn');
stopButton.addEventListener('click', pause)

const resumeButton = document.getElementById('resume-btn');
resumeButton.addEventListener('click', resume)

const testButton = document.getElementById('test-btn');
testButton.addEventListener('click', debug)

//key listeners
window.addEventListener('keydown', (event) => {
  if (event.code === track_1) {
    if (event.repeat) {
      return;
    }

    const note = notePool.pool.find(note => note.isActive && note.x === trackPositions.KeyD);

    if (!note) {
      return;
    }

    const diff = note.y - target_Y;
    const distance = Math.abs(diff);
    const judgment = HIT_WINDOWS.find(window => distance <= window.threshold);

    if (judgment) {
      console.log(`Попадание: ${judgment.name}, Очки: +${judgment.score}`);
      score += judgment.score;
      notePool.release(note);
    } else {
      console.log('Слишком далеко / Мимо');
      notePool.release(note);
    }
  }
});

window.addEventListener('keydown', (event) => {
  if (event.code === track_2) {
    if (event.repeat) {
      return;
    }

    const note = notePool.pool.find(note => note.isActive && note.x === trackPositions.KeyF);

    if (!note) {
      return;
    }

    const diff = note.y - target_Y;
    const distance = Math.abs(diff);
    const judgment = HIT_WINDOWS.find(window => distance <= window.threshold);

    if (judgment) {
      console.log(`Попадание: ${judgment.name}, Очки: +${judgment.score}`);
      score += judgment.score;
      notePool.release(note);
    } else {
      console.log('Слишком далеко / Мимо');
      notePool.release(note);
    }
  }
});

window.addEventListener('keydown', (event) => {
  if (event.code === track_3) {
    if (event.repeat) {
      return;
    }

    const note = notePool.pool.find(note => note.isActive && note.x === trackPositions.KeyJ);

    if (!note) {
      return;
    }

    const diff = note.y - target_Y;
    const distance = Math.abs(diff);
    const judgment = HIT_WINDOWS.find(window => distance <= window.threshold);

    if (judgment) {
      console.log(`Попадание: ${judgment.name}, Очки: +${judgment.score}`);
      score += judgment.score;
      notePool.release(note);
    } else {
      console.log('Слишком далеко / Мимо');
      notePool.release(note);
    }
  }
})

window.addEventListener('keydown', (event) => {
  if (event.code === track_4) {
    if (event.repeat) {
      return;
    }

    const note = notePool.pool.find(note => note.isActive && note.x === trackPositions.KeyK);

    if (!note) {
      return;
    }

    const diff = note.y - target_Y;
    const distance = Math.abs(diff);
    const judgment = HIT_WINDOWS.find(window => distance <= window.threshold);

    if (judgment) {
      console.log(`Попадание: ${judgment.name}, Очки: +${judgment.score}`);
      score += judgment.score;
      notePool.release(note);
    } else {
      console.log('Слишком далеко / Мимо');
      notePool.release(note);
    }
  }
})

//

function debug() {
  notePool.debug()
}

async function loadMap(path) {
  try {
    const response = await fetch(path);

    const mapData = await response.json();

    console.log('map loaded');
    return mapData; 
  } catch {
    console.log('error during map load');
  }
}

async function initialization() {
  hp = 100;
  currentMap = await loadMap(cyberiaLyr3PATH);
  notePool = new Pool(50, Note)
  currentBPM = currentMap.bpm
  songTime = 0.0;
  currentNoteIndex = 0;
  //slidePool = intObjectPool(30, SlideNote)
}

//logic
function update(deltaTime) {
  if (!isPlaying || !currentMap) {
    return;
  }
  songTime += deltaTime

  // console.log('Текущее время:', songTime, 'Время следующей ноты:', currentMap.notes[currentNoteIndex]?.time);

  while (
    currentNoteIndex < currentMap.notes.length &&
    songTime >= currentMap.notes[currentNoteIndex].time
  ) {

    if (songTime >= currentMap.length) {
      return;
    }

    const noteData = currentMap.notes[currentNoteIndex];
    const note = notePool.get();

    if (note) {
    note.x = trackPositions[noteData.track];
    note.y = 0;
    }
    currentNoteIndex++
  }

  notePool.pool.forEach(note => {
    if (note.isActive === true) {
      note.y += scrollSpeed * deltaTime;
 
    }
    if (note.y > 650) {
        notePool.release(note);       
    }
  });
}

//visual
function render() {
  if (isPlaying == false) {
    return;
  }

  notePool.pool.forEach(note => {
    if (note.isActive === true) {
      note.svgElement.setAttribute('cx', note.x);
      note.svgElement.setAttribute('cy', note.y); 
    }
  });
}

async function startGame() {
    isPlaying = true;
    lastTime = 0;
    await initialization()
    requestAnimationFrame(gameLoop)
}

function pause() {
  console.log('pause')
    isPlaying = false;
}

function death() {
    console.log('death')
    isPlaying = false;
}

function resume() {
    console.log('resume')
    isPlaying = true;
    requestAnimationFrame(gameLoop)
    lastTime = 0
}

function gameLoop(currentTime) {
  if (isPlaying == false) {
    return;
  }
  if (!lastTime) {
    lastTime = currentTime;
  }

  let deltaTime = (currentTime - lastTime) / 1000;
  if (deltaTime > 0.1) {
    deltaTime = 0;
  }
  lastTime = currentTime;

  update(deltaTime);

  render();

  requestAnimationFrame(gameLoop);
  }