class UiManager {
    constructor() {
        this.activeModal = null;

        this.perfectResult = document.querySelector('.perfect-result');
        this.greatResult = document.querySelector('.great-result');
        this.goodResult = document.querySelector('.good-result');
        this.badResult = document.querySelector('.bad-result');
        this.missResult = document.querySelector('.miss-result');

        this.scoreResult = document.querySelector('.score-result');
        this.comboResult = document.querySelector('.combo-result');
        this.percentResult = document.querySelector('.percent-result');

        this.gradeResult = document.querySelector('.grade-badge');

        //buttons
        this.btnSettings = document.getElementById('settings-btn');
        this.btnTips = document.getElementById('tips-editor-btn');

        //screens
        this.settingsScreen = document.getElementById('setting-screen');
        this.tipsScreen = document.getElementById('tips-screen');
        this.pauseScreen = document.getElementById('pause-screen');
        this.noticeEditorScreen = document.getElementById('notice-editor-screen');

        //other
        this.staticHud = document.getElementById('hud-static');
        this.flashElement = document.getElementById('flash-overlay');

        //sliders
        this.sliderOffset = document.getElementById('offset-range');
        this.sliderOffsetText = document.getElementById('slider-offset-text');
    }

    flashBG(intensity = 0.25, duration = 120) {
        this.flashElement.animate(
            [
            { opacity: intensity },
            { opacity: 0 }
            ],
            {
            duration: duration,
            easing: 'ease-out',
            fill: 'forwards'
            }
        );
    }

    bindSlider({ sliderId, valueId, initialValue, onInput, format = (v) => v }) {
        const slider = document.getElementById(sliderId);
        const display = document.getElementById(valueId);
        if (!slider || !display) return;
 
        if (initialValue !== undefined) {
            slider.value = initialValue;
        }

        const render = () => {
        const min = Number(slider.min) || 0;
        const max = Number(slider.max) || 100;
        const val = Number(slider.value);

        const progress = ((val - min) / (max - min)) * 100;
        slider.style.setProperty('--progress', `${progress}%`);

        display.textContent = format(val);
        };

        slider.addEventListener('input', () => {
        render();
        if (typeof onInput === 'function') {
            onInput(Number(slider.value));
        }
        });

        render();
    }

    hideElement(element) {
        element.classList.add('hidden');
        element.classList.remove('active');
    }

    showElement(element) {
        element.classList.add('active');
        element.classList.remove('hidden');
    }

    makeElementActive(element) {
        element.classList.remove('inactive-pointers')
    }

    makeElementInactive(element) {
        element.classList.add('inactive-pointers')
    }

    openModal(element) {
        this.activeModal = element;
        this.showElement(element);
        console.log('modal opened: ' + element.id)
    }

    closeModal() {
        this.hideElement(this.activeModal);
        console.log('modal closed: ' + this.activeModal.id)
        this.activeModal = null;
    }

    isModalOpen() {
        return this.activeModal !== null;
    }

    hideAllExclude(excludeId) {
        const screens = document.querySelectorAll('.screen');

        screens.forEach(screen => {
            if (screen.id === excludeId) {
                this.showElement(screen);
            } else {
                this.hideElement(screen);
            }
        });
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