export class Pool {
    constructor(count, ItemClass) {
        this.pool = [];

        for (let i = 0; i < count; i++) {
            this.pool.push(new ItemClass());
        }
    }

    get() {
        const item = this.pool.find(item => !item.isActive);

        if (item) {
            item.isActive = true;
            return item;
        }

        console.log('Pool is full!')
        return null;
    }

    reset() {
        this.pool.forEach(obj => {
            this.release(obj)
        });
    }

    release(obj) {
        obj.isActive = false;
        obj.svgElement.setAttribute('cy', '-1000');
        obj.svgElement.setAttribute('y', '-1000');
        obj.svgElement.setAttribute('x', '-1000');
        obj.svgElement.setAttribute('x1', '-1000');
        obj.svgElement.setAttribute('x2', '-1000');
        obj.svgElement.setAttribute('y1', '-1000');
        obj.svgElement.setAttribute('y2', '-1000');
    }

    debug() {
        for (let i = 0; i < this.pool.length; i++) {
            console.log(this.pool[i], i)    
        }
    }
}



