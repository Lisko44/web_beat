export class SlideNote {
    constructor() {
        this.x = 0;
        this.headY = 0;
        this.tailY = 0;
        this.lane = 0;
        this.isActive = false;
        this.state = 'WAIT'
        this.duration = 0.0;
        this.targetTime = 0.0;
        this.nextTickTime = 0.0;

        this.svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        this.svgElement.setAttribute('fill', '#00ffcc');
        this.svgElement.setAttribute('y', '-1000');
        this.svgElement.setAttribute('x', '-1000');
        this.svgElement.setAttribute('width', '48');
        this.svgElement.setAttribute('height', '100');
        this.svgElement.setAttribute('rx', '24');
        this.svgElement.setAttribute('ry', '24');
        this.svgElement.setAttribute('stroke', '#f7f7f7');   
        this.svgElement.setAttribute('stroke-width', '2'); 

        const gridLayer = document.getElementById('grid-layer');
        const notesLayer = document.getElementById('notes-layer');  

        notesLayer.appendChild(this.svgElement);
    }
}