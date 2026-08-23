class mapRecorder{}
let songFile = null;
let isKeyHeld = false;
const recordedNotes = [];
let isRecording = false;
let holdTimer = null;

function startRecord() {
    if (isRecording == false) return;
    
    const laneMap = { 'KeyD': 0, 'KeyF': 1, 'KeyJ': 2, 'KeyK': 3 };
    if (laneMap[e.code] !== undefined) {
        recordedNotes.push({
        time: parseFloat(audioCtx.currentTime.toFixed(3)),
        lane: laneMap[e.code]
        });
    }
}

window.addEventListener('keydown', (e) => {
    if (isRecording == true) return;
    
    if (event.repeat || isKeyHeld || isRecording) return;

    isKeyHeld = true;

    holdTimer = setTimeout(() => {
        startRecording();
    }, 1000);
});

window.addEventListener('keyup', (event) => {
  if (event.code !== 'KeyE') return;

  isKeyHeld = false;

  if (holdTimer !== null) {
    clearTimeout(holdTimer);
    holdTimer = null;
    console.log("Record canceled");
  }
});

function startRecording() {
  holdTimer = null;
  isRecording = true;
  console.log("🔴 recording!");
}