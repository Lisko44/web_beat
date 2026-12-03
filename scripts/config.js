export const SONGS = {
  cyberialyr3: {
    title: 'CyberiaLyr3',
    artist: 'Sewerslvt',
    mapPath: '../assets/maps/CyberiaLyr3.json',
    audioPath: '../assets/music/Sewerslvt-CyberiaLyr3.mp3'
  },
  particlesArt: {
    title: 'Particles Art',
    artist: 'Virtual Self',
    mapPath: '../assets/maps/ParticlesArt.json',
    audioPath: '../assets/music/VirtualSelf-ParticlesArt.wav'
  },
  editorMap: {
    title: 'Editor Map',
    artist: 'Editor',
    mapPath: '../assets/maps/editorMap.json',
    audioPath: '../assets/music/Sewerslvt-CyberiaLyr3.mp3'
  }
};

export let DEFAULTS = {
  HIT_WINDOWS : [
  { name: 'Perfect', threshold: 15, score: 300 },
  { name: 'Great',   threshold: 35, score: 100 },
  { name: 'Good',    threshold: 60, score: 50  },
  { name: 'Bad',     threshold: 80, score: 20  }
  ],

  tickInterval : 0.1,
  slideReward : 10,
  slideMissThreshold : 0.25,
};

export let DEFAULTS_SETTINGS = {
  musicVolume : 80,
  hitSoundVolume : 25,
  globalOffset : 0,
  scrollSpeed: 400
}