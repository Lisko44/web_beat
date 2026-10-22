export class Note {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.lane = 0;
        this.isActive = false;
        this.targetTime = 0.0;

        this.svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        this.svgElement.setAttribute('r', '24');
        this.svgElement.setAttribute('fill', '#00ffcc');
        this.svgElement.setAttribute('cy', '-1000');
        this.svgElement.setAttribute('cx', '-1000');    
        this.svgElement.setAttribute('stroke', '#f7f7f7');   
        this.svgElement.setAttribute('stroke-width', '2'); 

        const gridLayer = document.getElementById('grid-layer');
        const notesLayer = document.getElementById('notes-layer');  

        notesLayer.appendChild(this.svgElement);
    }
}