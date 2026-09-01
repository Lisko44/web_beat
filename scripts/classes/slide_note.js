export class SlideNote {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.lane = 0;
        this.isActive = false;
        this.slideLength = 0;

        this.svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        this.svgElement.setAttribute('fill', '#00ffcc');
        this.svgElement.setAttribute('y', '-1000');
        this.svgElement.setAttribute('x', '-1000');
        this.svgElement.setAttribute('width', '48');
        this.svgElement.setAttribute('height', '100');
        this.svgElement.setAttribute('rx', '100');
        this.svgElement.setAttribute('ry', '24');

        const gameField = document.getElementById('game-field');   

        gameField.appendChild(this.svgElement);
    }
}