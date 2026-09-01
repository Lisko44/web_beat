import { Note } from './classes/Note.js'
import { Pool } from './classes/pool.js'
import { BeatLine } from './classes/BeatLine.js'

let lastTime = 0;
let isPlaying = false;
let isInted = false;
let currentMap = null;
let currentBPM = 0;
let songTime = 0.0;
let currentNoteIndex = 0;
let scrollSpeed = 300;

let beatInterval = 0;
let barInterval = 0;
let timingGrid = [];
let songOffset = 0;
let currentBeatIndex = 0;

let hp = 0;
let score = 0;

//paths for default maps

const cyberiaLyr3PATH = './assets/maps/CyberiaLyr3.json'

let notePool
let slidePool
let beatLinePool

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

//UI
const startButton = document.getElementById('start-btn');
startButton.addEventListener('click', startGame)

const stopButton = document.getElementById('stop-btn');
stopButton.addEventListener('click', pause)

const resumeButton = document.getElementById('resume-btn');
resumeButton.addEventListener('click', resume)

const testButton = document.getElementById('test-btn');
testButton.addEventListener('click', debug)

function slidePress(track) {

}

function notePress(track) {
    const note = notePool.pool.find(note => note.isActive && note.x === track);

    if (!note) {
      return;
    }

    const diff = note.y - target_Y;
    const distance = Math.abs(diff);
    const judgment = HIT_WINDOWS.find(window => distance <= window.threshold);

    if (judgment) {
      console.log(`Попадание: ${judgment.name}, Очки: +${judgment.score}`);
      score += judgment.score;
      hp += currentMap.restore
      notePool.release(note);
    } else {
      console.log('Мимо');
      hp -= currentMap.damage
      notePool.release(note);
    }
  }

//key listeners
window.addEventListener('keydown', (event) => {
  if (event.code === track_1) {
    if (event.repeat) {
      return;
    }
    notePress(trackPositions.KeyD)
  }
});

window.addEventListener('keydown', (event) => {
  if (event.code === track_2) {
    if (event.repeat) {
      return;
    }
    notePress(trackPositions.KeyF)
  }
});

window.addEventListener('keydown', (event) => {
  if (event.code === track_3) {
    if (event.repeat) {
      return;
    }
    notePress(trackPositions.KeyJ)
  }
})

window.addEventListener('keydown', (event) => {
  if (event.code === track_4) {
    if (event.repeat) {
      return;
    }
    notePress(trackPositions.KeyK)
  }
})

//

function debug() {
  //notePool.debug()
  //console.log(timingGrid)
  beatLinePool.debug()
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
  beatLinePool = new Pool(20, BeatLine)
  
  currentBPM = currentMap.bpm
  songTime = 0.0;
  currentNoteIndex = 0;
  
  beatInterval = 60000 / currentBPM

  let timer = songOffset
  let beatCounter = 0
  let beatType
  while (timer <= currentMap.length * 1000) {
    if (beatCounter % 4 === 0) {
      beatType = 'Bar'
      timingGrid.push({time: timer, type: beatType})
      beatCounter++
    } else {
      beatType = 'Beat'
      timingGrid.push({time: timer, type: beatType})
      beatCounter++
    }
    timer += beatInterval
  }
}

function update(deltaTime) {
  if (!isPlaying || !currentMap) {
    return;
  }

  if (hp <= 0) {
    death()
  }

  songTime += deltaTime

  //time signature move
  while (
    currentBeatIndex < timingGrid.length &&
    songTime >= (timingGrid[currentBeatIndex].time - beatInterval)
  ) {
    const beatData = timingGrid[currentBeatIndex]
    const beat = beatLinePool.get()
    if (beat) {
      beat.time = beatData.time;
      beat.x1 = 50
      beat.x2 = 450
      beat.y1 = 0
      beat.y2 = 0

      if (beatData.type === 'Bar') {
            beat.svgElement.setAttribute('stroke', '#dfdfdf');
          } else {
            beat.svgElement.setAttribute('stroke', '#a0a0a0');
          }
    }
    currentBeatIndex++
  }

  //time signature despawn
  beatLinePool.pool.forEach(beat => {
    if (beat.isActive) {

      beat.y1 += scrollSpeed * deltaTime;
      beat.y2 = beat.y1;

      if (beat.y1 > 650) {
        beatLinePool.release(beat);
      }
    }
  });

  //note spawn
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

  //note move and despawn
  notePool.pool.forEach(note => {
    if (note.isActive === true) {
      note.y += scrollSpeed * deltaTime;
    }
    if (note.y > 650) {
      hp -= currentMap.damage 
      note.y = -1000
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

  beatLinePool.pool.forEach(beat => {
    if (beat.isActive) {
      beat.svgElement.setAttribute('x1', beat.x1);
      beat.svgElement.setAttribute('x2', beat.x2);
      beat.svgElement.setAttribute('y1', beat.y1);
      beat.svgElement.setAttribute('y2', beat.y2);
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