export class BeatLine {
    constructor() {
        this.x1 = 0;
        this.x2 = 0;
        this.y1 = 0;
        this.y2 = 0;
        this.isActive = false;

        this.svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        this.svgElement.setAttribute('stroke', '#9e9e9e');
        this.svgElement.setAttribute('x1', '-1000');
        this.svgElement.setAttribute('x2', '-1000');      
        this.svgElement.setAttribute('y1', '-1000');
        this.svgElement.setAttribute('y2', '-1000'); 

        const gridLayer = document.getElementById('grid-layer');
        const notesLayer = document.getElementById('notes-layer');  

        // <line x1="50" x2="450" y1="120" y2="120" stroke="white"></line>

        gridLayer.appendChild(this.svgElement);
    }
}