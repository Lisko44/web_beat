export class Editor {
    constructor(audioElement) {
        this.audio = audioElement
        this.isActive = false;
        this.notes = [];

        this.onKeyDown = this.handleKeyDown.bind(this);
        this.onWheel = this.handleWheel.bind(this);
    }

    enter() {
        this.isActive = true;
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('wheel', this.onWheel);
        console.log("editor is active");
    }
        
    update(deltaTime) {
        if (!this.isActive) return;
    }

    render() {
        if (!this.isActive) return;
    }

    exit() {
        this.isActive = false;
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('wheel', this.onWheel);
        console.log("editor is unactive");
    }

    handleKeyDown(e) {
    
    }

    handleWheel(e) {
    
    }
}