import { DEFAULTS } from '../config.js';
import { uiManager } from './uiManager.js';

export class ScoreManager {
    constructor(currentMap) {
        this.map = null;
        this.perfectScore = 0;
        this.perfectCombo = 0;
        this.currentScore = 0;
        this.maxCombo = 0;
        this.pressedNotes = null;

        this.perfectHit = 0;
        this.greatHit = 0;
        this.goodHit = 0;
        this.badHit = 0;
        this.missHit = 0;
    }

    calculateScore(currentMap) {
        this.map = currentMap;
        this.perfectScore = 0;
        this.perfectCombo = 0;

        currentMap.notes.forEach(note => {
            if (note.duration !== 0) {
                const rawDuration = note.duration
                const cleanDuration = Math.round(rawDuration * 100) / 100;
                const scoreForSlide = Math.floor(cleanDuration / DEFAULTS.tickInterval)

                this.perfectScore += scoreForSlide * DEFAULTS.slideReward
            }
        });

        this.perfectScore += this.map.notes.length * DEFAULTS.HIT_WINDOWS[0].score;
        this.perfectCombo = this.map.notes.length

        console.log('perfect score ' + this.perfectScore, 'perfect combo ' + this.perfectCombo)
    }

    updateUserScore(score, combo) {
        this.currentScore = score
        this.maxCombo = combo

        console.log('score ' + this.currentScore, 'combo ' + this.maxCombo)
    }

    findJugments() {
        this.perfectHit = 0;
        this.greatHit = 0;
        this.goodHit = 0;
        this.badHit = 0;
        this.missHit = 0;

        this.pressedNotes.forEach(note => {           
            if (note === 'Perfect') this.perfectHit += 1;
            if (note === 'Great') this.greatHit += 1;
            if (note === 'Good') this.goodHit += 1;
            if (note === 'Bad') this.badHit += 1;
            if (note === 'Miss') this.missHit += 1;
        });
    }

    get accuracy() {
        const totalNotes = this.pressedNotes.length;
        
        if (totalNotes === 0) return 0.0;

        const earnedWeight = (this.perfectHit * 1.0) + 
                            (this.greatHit * 0.75) + 
                            (this.goodHit * 0.5) +
                            (this.badHit * 0.25);

        const maxWeight = totalNotes * 1.0;
        
        return Math.round((earnedWeight / maxWeight) * 100);
    }

    get grade() {
        if (this.currentScore >= this.perfectScore) return 'SSS';
        if (this.currentScore >= this.perfectScore * 0.90) return 'SS';
        if (this.currentScore >= this.perfectScore * 0.80) return 'S';
        if (this.currentScore >= this.perfectScore * 0.60) return 'A';
        if (this.currentScore >= this.perfectScore * 0.50) return 'B';
        if (this.currentScore >= this.perfectScore * 0.40) return 'C';
        if (this.currentScore >= this.perfectScore * 0.30) return 'D';

        return 'F';
    }
}