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

        this.btnSettings = document.getElementById('settings-btn');
        this.btnTips = document.getElementById('tips-editor-btn');
    }

    hideElement(element) {
        element.classList.add('hidden');
    }

    snowElement(element) {
        element.classList.remove('hidden');
    }

    updateCardResult({
        perfect = 0,
        great = 0,
        good = 0,
        bad = 0,
        miss = 0, 
        score = 0, 
        maxCombo = 0, 
        accPercent = 0, 
        grade = '-'
    } = {}) {
        if (this.perfectResult) this.perfectResult.textContent = `Perfect: ${perfect}`;
        if (this.greatResult)   this.greatResult.textContent = `Great: ${great}`;
        if (this.goodResult)    this.goodResult.textContent = `Good: ${good}`;
        if (this.badResult)     this.badResult.textContent = `Bad: ${bad}`;
        if (this.missResult)    this.missResult.textContent = `Miss: ${miss}`;            

        if (this.scoreResult)   this.scoreResult.textContent = `Score: ${score}`;
        if (this.comboResult)   this.comboResult.textContent = `Max combo: ${maxCombo}`;
        if (this.percentResult) this.percentResult.textContent = `Accuracy: ${accPercent}` + '%';            

        if (this.gradeResult)   this.gradeResult.textContent = grade;
    }
}

export const uiManager = new UiManager();