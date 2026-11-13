export const SONGS = {
  cyberialyr3: {
    title: 'CyberiaLyr3',
    artist: 'Sewerslvt',
    mapPath: '../assets/maps/CyberiaLyr3.json',
    audioPath: '../assets/music/Sewerslvt-CyberiaLyr3.mp3'
  },
  voodooPeopleRemix: {
    title: 'Voodoo people (remix Pendulum)',
    artist: 'The prodigy',
    mapPath: '../assets/maps/VoodooPeopleRemix.json',
    audioPath: '../assets/music/TheProdigy_VoodooPeople(PendulumRemix2005).wav'
  }
};

export let DEFAULTS = {
  scrollSpeed: 400,
  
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
  musicVolume : 90,
  hitSoundVolume : 80,
  globalOffset : 0
}