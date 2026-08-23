let lastTime = 0;
let isPlaying = false;
let map = null;

const track_1 = 'KeyD';
const track_2 = 'KeyF';
const track_3 = 'KeyJ';
const track_4 = 'KeyK';

const track_1_cricle = document.getElementById('track1-note-circle')
let track_1_circleData = {
  x: 100,      // center on track
  y: 0,        // start pos on top
  speed: 250
};

const startButton = document.getElementById('start-btn');
startButton.addEventListener('click', startGame)

const stopButton = document.getElementById('stop-btn');
stopButton.addEventListener('click', deathOrPause)

//logic
function update(deltaTime) {
  if (isPlaying == false) {
    return;
  }

  //input map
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

  //circle move logic
  track_1_circleData.y += track_1_circleData.speed * deltaTime;
}

//visual
function render() {
  if (isPlaying == false) {
    return;
  }

  track_1_cricle.setAttribute('cy', track_1_circleData.y);
}

function startGame() {
    isPlaying = true;
    lastTime = 0;
    requestAnimationFrame(gameLoop)
}

function deathOrPause() {
    isPlaying = false;
}

function gameLoop(currentTime) {
  if (isPlaying == false) {
    return;
  }
  if (!lastTime) {
    lastTime = currentTime;
  }
  const deltaTime = (currentTime - lastTime) / 1000;
  lastTime = currentTime;

  update(deltaTime);

  render();

  requestAnimationFrame(gameLoop);
}