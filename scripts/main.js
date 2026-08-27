import { Note } from './classes/Note.js'
import { Pool } from './classes/pool.js'

let lastTime = 0;
let isPlaying = false;
let isInted = false;
let currentMap = null;
let currentBPM = 0;
let songTime = 0.0;
let nextNoteIndex = 0;

//paths for default maps

const cyberiaLyr3PATH = './assets/maps/CyberiaLyr3.json'

let notePool
let slidePool

const trackPositions = {
  'KeyD': 100,
  'KeyF': 200,
  'KeyJ': 300,
  'KeyK': 400
};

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
    console.log('fisrt track')
  }
})
window.addEventListener('keydown', (event) => {
  if (event.code === track_2) {
    console.log('second track')
  }
})
window.addEventListener('keydown', (event) => {
  if (event.code === track_3) {
    console.log('third track')
  }
})
window.addEventListener('keydown', (event) => {
  if (event.code === track_4) {
    console.log('four track')
  }
})

//

function debug() {
  console.log(notePool)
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
  currentMap = await loadMap(cyberiaLyr3PATH);
  notePool = new Pool(50, Note)
  currentBPM = currentMap.bpm
  songTime = 0.0;
  nextNoteIndex = 0;
  //slidePool = intObjectPool(30, SlideNote)
}

//logic
function update(deltaTime) {
  if (isPlaying == false) {
    return;
  }

}

//visual
function render() {
  if (isPlaying == false) {
    return;
  }
  
}

function startGame() {
    isPlaying = true;
    lastTime = 0;
    initialization()
    requestAnimationFrame(gameLoop)
}

function pause() {
    isPlaying = false;
}

function death() {
    isPlaying = false;
}

function resume() {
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

  songTime += deltaTime

  update(deltaTime);

  render();

  requestAnimationFrame(gameLoop);
  }