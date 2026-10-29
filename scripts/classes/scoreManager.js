import { DEFAULTS } from '../config.js';

export class ScoreManager {
    constructor(currentMap) {
        this.map = null;
        this.perfectScore = 0;
        this.perfectCombo = 0;
        this.currentScore = 0;
        this.currentCombo = 0;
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
        this.currentCombo = combo

        console.log('score ' + this.currentScore, 'combo ' + this.currentCombo)
    }

    get grade() {
        if (this.currentScore >= this.perfectScore) return 'SSS';
        if (this.currentScore >= this.perfectScore * 0.95) return 'SS';
        if (this.currentScore >= this.perfectScore * 0.90) return 'S';
        if (this.currentScore >= this.perfectScore * 0.80) return 'A';
        if (this.currentScore >= this.perfectScore * 0.70) return 'B';
        if (this.currentScore >= this.perfectScore * 0.60) return 'C';
        if (this.currentScore >= this.perfectScore * 0.50) return 'D';

        return 'F';
    }
}