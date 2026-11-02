class UiManager {
    constructor() {
        this.perfectResult = document.querySelector('.perfect-result');
        this.greatResult = document.querySelector('.great-result');
        this.goodResult = document.querySelector('.good-result');
        this.badResult = document.querySelector('.bad-result');
        this.missResult = document.querySelector('.miss-result');

        this.scoreResult = document.querySelector('.score-result');
        this.comboResult = document.querySelector('.combo-result');
        this.percentResult = document.querySelector('.percent-result');

        this.gradeResult = document.querySelector('.grade-badge');
    }

    updateCardResult({perfect, great, good, bad, miss, score, maxCombo, accPercent, grade}) {
        if (perfect != undefined) {
            this.perfectResult.textContent = `Perfect: ${perfect}`;
            this.greatResult.textContent = `Great: ${great}`;
            this.goodResult.textContent = `Good: ${good}`;
            this.badResult.textContent = `Bad: ${bad}`;
            this.missResult.textContent = `Miss: ${miss}`;            
        }

        if (score != undefined) {
            this.scoreResult.textContent = `Score: ${score}`;
            this.comboResult.textContent = `Max combo: ${maxCombo}`;
            this.percentResult.textContent = `Accuracy: ${accPercent}` + '%';            
        }

        if (grade != undefined) {
            this.gradeResult.textContent = grade;            
        }

    }
}

export const uiManager = new UiManager();