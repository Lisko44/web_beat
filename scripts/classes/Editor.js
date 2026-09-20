export class Editor {
    constructor(audioElement) {
        this.audio = audioElement
        this.isActive = false;  
        this.user_acceleration = 1;
        this.notes = [];

        this.onKeyDown = this.handleKeyDown.bind(this);
        this.onWheel = this.handleWheel.bind(this);
        this.onMouseDown = this.handleMouseDown.bind(this);
        this.onContextMenu = (e) => e.preventDefault();
    }

    enter() {
        this.isActive = true;
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('wheel', this.onWheel);
        window.addEventListener('mousedown', this.onMouseDown);
        window.addEventListener('contextmenu', this.onContextMenu);
        console.log("editor is active");
    }
        
    update(deltaTime) {
        if (!this.isActive) return;
        console.log('editor!')
    }

    render() {
        if (!this.isActive) return;
    }

    exit() {
        this.isActive = false;
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('wheel', this.onWheel);
        window.removeEventListener('mousedown', this.onMouseDown);
        window.removeEventListener('contextmenu', this.onContextMenu);
        console.log("editor is inactive");
    }

    handleKeyDown(e) {
    if (e.code === 'Space') {
        if (this.audio.paused) {
        this.audio.play();
        } else {
        this.audio.pause();
        }
    }

    if (e.code === 'ArrowUp') {
        e.preventDefault();
        if (e.repeat) return;
        
        this.user_acceleration = Number((this.user_acceleration + 0.1).toFixed(1));
        console.log("speed:", this.user_acceleration);
    }

    if (e.code === 'ArrowDown') {
        e.preventDefault();
        if (e.repeat) return;

        const nextSpeed = Number((this.user_acceleration - 0.1).toFixed(1));
        this.user_acceleration = Math.max(0.1, nextSpeed);
        console.log("speed:", this.user_acceleration);
        }
    }

    handleWheel(e) {
        const direction = Math.sign(e.deltaY) * this.user_acceleration;
        this.audio.currentTime += direction * 0.1;
    }

    handleMouseDown(e) {
        if (e.button === 0) {
            // лкм
            console.log("note in cord", e.clientX, e.clientY);
        } else if (e.button === 2) {
            // пкм
            console.log("delete note");
        }
    }
}