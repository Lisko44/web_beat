export class Pool {
    constructor(count, ItemClass) {
        this.pool = [];

        for (let i = 0; i < count; i++) {
            this.pool.push(new ItemClass());
        }
    }

    get() {
        this.pool.find(item => !item.isActive);

        if (note) {
            note.isActive = true;
            return note;
        }

        console.log('Pool is full!')
        return null;
    }

    release(obj) {
        obj.isActive = false;
    }
}



