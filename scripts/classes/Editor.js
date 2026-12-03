import { Note } from './Note.js';
import { Pool } from './pool.js';
import { BeatLine } from './BeatLine.js';
import { SlideNote } from './slide_note.js';
import { uiManager } from './uiManager.js';

export class Editor {
    constructor(audioElement) {
        this.audio = audioElement
        this.isActive = false;  
        this.user_acceleration = 1;
        this.notes = [];
        this.bpm = 0;
        this.currentMap = null;
        this.currentTime = 0;

        this.selectedNotes = new Set();
        this.clipboard = [];
        this.isSelecting = false;

        this.activeHold = null;
        this.noteRadius = 24;

        this.snapping = true;
        this.timingGrid = [];
        this.beatDivisors = [1, 2, 4, 8];
        this.currentDivIndex = 0;
        this.beatDiv = this.beatDivisors[this.currentDivIndex]

        this.target_Y = 500;
        this.scrollSpeed = 300;

        this.notePool = new Pool(50, Note) 
        this.slidePool = new Pool(50, SlideNote) 
        this.beatLinePool = new Pool(80, BeatLine)
        
        this.trackPositions = {
        'KeyD': 100,
        'KeyF': 200,
        'KeyJ': 300,
        'KeyK': 400
        };

        this.onKeyDown = this.handleKeyDown.bind(this);
        this.onWheel = this.handleWheel.bind(this);
        this.onMouseDown = this.handleMouseDown.bind(this);
        this.onMouseUp = this.handleMouseUp.bind(this);
        this.onContextMenu = (e) => e.preventDefault();
    }

    downloadJSON() {
        this.currentMap.notes = this.notes 

        const jsonString = JSON.stringify(this.currentMap, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;

        const fileName = this.currentMap?.title ? `${this.currentMap.title}.json` : 'beatmap.json';
        link.download = fileName;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    }

    enter() {
        this.isActive = true;

        this.genBeatGrid();

        uiManager.sliderOffsetText.textContent = 'Audio offset (Unavailable during gameplay)'
        uiManager.sliderOffset.disabled = true;

        uiManager.openModal(uiManager.noticeEditorScreen);

        uiManager.showElement(uiManager.btnTips);

        uiManager.noticeEditorScreen.addEventListener('click', () => {
          uiManager.closeModal(uiManager.noticeEditorScreen)
        }, { once: true });

        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('wheel', this.onWheel);
        window.addEventListener('mousedown', this.onMouseDown);
        window.addEventListener('mouseup', this.onMouseUp);
        window.addEventListener('contextmenu', this.onContextMenu);
        console.log("editor is active");
    }
        
    update(deltaTime) {
        if (!this.isActive) return;
        const currentSongTime = this.currentTime;

        if (!this.audio.paused) {
            this.currentTime += deltaTime;

            const audioTime = this.audio.currentTime;
            
            const timeDiff = audioTime - this.currentTime;

            if (Math.abs(timeDiff) > 0.1) {
                this.currentTime = audioTime;
            } else {
                this.currentTime += timeDiff * 0.1;
            }
        }

        this.notePool.pool.forEach(note => {
            note.isActive = false
        });
        this.slidePool.pool.forEach(slide => {
            slide.isActive = false
        });
        this.beatLinePool.pool.forEach(beat => {
            beat.isActive = false
        });

        this.notes.forEach(note => {
            const noteTimeDiff = note.time - currentSongTime;
            const noteTimeDiffSlide = (note.time + note.duration) - currentSongTime;

            if (noteTimeDiff < 4.0 && noteTimeDiff > -0.5 && note.duration == 0.0) {
                const noteY = this.target_Y - (noteTimeDiff * this.scrollSpeed);
                const noteX = this.trackPositions[note.track];

                const newNote = this.notePool.get()
                if (newNote) {
                    newNote.x = noteX;
                    newNote.y = noteY;
                    newNote.noteData = note;
                    newNote.isActive = true;
                }
            }
            if (noteTimeDiff < 4.0 && noteTimeDiffSlide > -0.5 && note.duration != 0.0) {
                const noteY = this.target_Y - (noteTimeDiffSlide * this.scrollSpeed);
                const noteX = this.trackPositions[note.track];
                const headY = this.target_Y - (noteTimeDiff * this.scrollSpeed);
                const tailY = this.target_Y - (noteTimeDiffSlide * this.scrollSpeed);

                const newNote = this.slidePool.get()
                if (newNote) {
                    newNote.x = noteX;
                    newNote.y = noteY;
                    newNote.headY = headY;
                    newNote.tailY = tailY;
                    newNote.noteData = note;
                    newNote.isActive = true;
                }
            }
        });  
        
        this.timingGrid.forEach(beat => {
            const beatTimeDiff = beat.time - currentSongTime;

            if (beatTimeDiff < 4.0 && beatTimeDiff > -0.5) {
                const line = this.beatLinePool.get();

                if (line) {
                    const y = this.target_Y - (beatTimeDiff * this.scrollSpeed);
                    
                    line.y1 = y;
                    line.y2 = y;
                    line.x1 = 50;  
                    line.x2 = 450; 
                    line.isActive = true;

                    if (beat.type === 'Bar') {
                        line.svgElement.setAttribute('stroke', '#d8d8d8');
                    } else {
                        line.svgElement.setAttribute('stroke', '#686868');
                    }
                }
            }
        });
    }

    render() {
        if (!this.isActive) return;

        this.notePool.pool.forEach(note => {
            if (note.isActive === true) {
                note.svgElement.setAttribute('cx', note.x);
                note.svgElement.setAttribute('cy', note.y);

            if (note.noteData && this.selectedNotes.has(note.noteData)) {
                    note.svgElement.setAttribute('stroke', '#ffd700');
                    note.svgElement.setAttribute('stroke-width', '4');
                } else {
                    note.svgElement.setAttribute('stroke', '#ffffff');
                    note.svgElement.setAttribute('stroke-width', '2');
                }

            } else {
            note.svgElement.setAttribute('cx', '-1000');
            note.svgElement.setAttribute('cy', '-1000');
            }
        });

        this.slidePool.pool.forEach(note => {
            if (note.isActive === true) {
                    const rawHeight = Math.max(0, note.headY - note.tailY);

                    note.svgElement.setAttribute('x', note.x - this.noteRadius);
                    note.svgElement.setAttribute('y', note.tailY - this.noteRadius);
                    note.svgElement.setAttribute('height', rawHeight + (this.noteRadius * 2));

                    if (note.noteData && this.selectedNotes.has(note.noteData)) {
                        note.svgElement.setAttribute('stroke', '#ffd700');
                        note.svgElement.setAttribute('stroke-width', '4');
                    } else {
                        note.svgElement.setAttribute('stroke', '#ffffff');
                        note.svgElement.setAttribute('stroke-width', '2');
                    }

                } else {
                    note.svgElement.setAttribute('x', '-1000');
                    note.svgElement.setAttribute('y', '-1000');
                }
        });

        this.beatLinePool.pool.forEach(beat => {
            if (beat.isActive === true) {
                beat.svgElement.setAttribute('y1', beat.y1);
                beat.svgElement.setAttribute('y2', beat.y2); 
                beat.svgElement.setAttribute('x1', beat.x1);
                beat.svgElement.setAttribute('x2', beat.x2); 
            } else {
            beat.svgElement.setAttribute('y1', '-1000');
            beat.svgElement.setAttribute('y2', '-1000');
            beat.svgElement.setAttribute('x1', '-1000');
            beat.svgElement.setAttribute('x2', '-1000');
            }
        });
    }

    getUserCoords(e) {
            const svg = document.getElementById('game-field');

            const point = svg.createSVGPoint();
            point.x = e.clientX;
            point.y = e.clientY;
            const svgCoords = point.matrixTransform(svg.getScreenCTM().inverse());

            return {
                clickX : svgCoords.x,
                clickY : svgCoords.y
            }
    }

    genBeatGrid() {
        this.timingGrid = [];

        if (!this.bpm || this.bpm <= 0) {
            console.log('failed to generate timing grid')
            return;            
        }

        const beatInterval = 60 / (this.bpm * this.beatDiv);

        const totalLength = this.audio?.duration || this.currentMap?.length || 0;

        let timer = this.songOffset || 0;
        let beatCounter = 0;

        console.log('Audio duration:', this.audio?.duration, 'Map length:', this.currentMap?.length);
        while (timer <= totalLength) {
            const isBar = beatCounter % (4 * this.beatDiv) === 0;

            this.timingGrid.push({
                time: timer,
                type: isBar ? 'Bar' : 'Beat'
            });

            beatCounter++;
            timer += beatInterval;
        }

        console.log('generated timing grid, total lines:', this.timingGrid.length);
    }

    exit() {
        this.isActive = false;

        uiManager.sliderOffsetText.textContent = 'Audio offset'
        uiManager.sliderOffset.disabled = false;

        uiManager.hideElement(uiManager.btnTips);

        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('wheel', this.onWheel);
        window.removeEventListener('mousedown', this.onMouseDown);
        window.removeEventListener('contextmenu', this.onContextMenu);
        window.removeEventListener('mouseup', this.onMouseUp);

        this.notePool.pool.forEach(note => {
            note.isActive = false
            note.svgElement.setAttribute('cx', '-1000');
            note.svgElement.setAttribute('cy', '-1000');
        });
        this.slidePool.pool.forEach(slide => {
            slide.isActive = false
            slide.svgElement.setAttribute('x', '-1000');
            slide.svgElement.setAttribute('y', '-1000');
        });
        this.beatLinePool.pool.forEach(beat => {
            beat.isActive = false
            beat.svgElement.setAttribute('y1', '-1000');
            beat.svgElement.setAttribute('y2', '-1000');
            beat.svgElement.setAttribute('x1', '-1000');
            beat.svgElement.setAttribute('x2', '-1000');
        });

        if (typeof this.onExit === 'function') {
            this.onExit();
        }

        console.log("editor is inactive");
    }

    handleKeyDown(e) {
        if (e.code === 'Space') {
            if (this.audio.paused) {
                this.audio.seek(this.currentTime);
                this.audio.play();
            } else {
                this.audio.pause();
                this.currentTime = this.audio.currentTime;
            }
        }

        if (e.code === 'KeyQ') {
            this.downloadJSON();
        }

        if (e.code === 'KeyS') {
            if (this.snapping === true) {
                this.snapping = false
            } else {
                this.snapping = true
            }
            console.log('snapping: ',this.snapping)
        }

        if (e.code === 'KeyE') {
            console.log(this.currentTime)
        }

        if (e.code === 'Escape') {
            this.exit()
        }

        if (e.code === 'ArrowLeft') {
            e.preventDefault();
            if (e.repeat) return;

            if (this.currentDivIndex === 0) {
                return;
            } else {
                this.currentDivIndex -= 1
                this.beatDiv = this.beatDivisors[this.currentDivIndex]
                this.genBeatGrid();
            }
        }


        if (e.code === 'ArrowRight') {
            e.preventDefault();
            if (e.repeat) return;

            if (this.currentDivIndex === 3) {
                return;
            } else {
                this.currentDivIndex += 1
                this.beatDiv = this.beatDivisors[this.currentDivIndex];
                this.genBeatGrid();
            }
        }

        if ((e.ctrlKey || e.metaKey) && e.code === 'KeyC') {
            if (this.selectedNotes.size === 0) return;

            const selectedArray = Array.from(this.selectedNotes);
            const minTime = Math.min(...selectedArray.map(n => n.time));

            this.clipboard = selectedArray.map(n => ({
                track: n.track,
                duration: n.duration,
                offset: n.time - minTime
            }));

            console.log(`Copy: ${this.clipboard.length}`);
        }

        if ((e.ctrlKey || e.metaKey) && e.code === 'KeyV') {
            if (this.clipboard.length === 0) return;

            const pasteBaseTime = this.currentTime;
            const newlyPasted = [];

            this.clipboard.forEach(item => {
                const newNote = {
                    track: item.track,
                    duration: item.duration,
                    time: pasteBaseTime + item.offset
                };
                this.notes.push(newNote);
                newlyPasted.push(newNote);
            });

            this.notes.sort((a, b) => a.time - b.time);

            this.selectedNotes.clear();
            newlyPasted.forEach(n => this.selectedNotes.add(n));

            console.log(`Pasted: ${newlyPasted.length}`);
        }

        if (e.code === 'Delete') {
            if (this.selectedNotes.size === 0) return;

            this.notes = this.notes.filter(n => !this.selectedNotes.has(n));
            this.selectedNotes.clear();
        }

        if (e.altKey) {
            this.selectedNotes.clear();
            console.log('selection cleared')
        }
    }

    handleWheel(e) {
        if (!this.audio.paused) {
            this.audio.pause();
        }

        const direction = Math.sign(e.deltaY);
        const current = this.currentTime;
        const epsilon = 0.005;

        if (this.snapping && this.timingGrid.length > 0) {
            let targetBeat = null;

            if (direction > 0) {
                targetBeat = this.timingGrid.find(beat => beat.time > current + epsilon);
            } else {
                for (let i = this.timingGrid.length - 1; i >= 0; i--) {
                    if (this.timingGrid[i].time < current - epsilon) {
                        targetBeat = this.timingGrid[i];
                        break;
                    }
                }
            }

            if (targetBeat) {
                this.currentTime = targetBeat.time;
                this.audio.currentTime = targetBeat.time;
                return;
            }
        }

        const fallbackStep = 0.05 * this.user_acceleration;
        const newTime = Math.max(0, Math.min(current + (direction * fallbackStep), this.audio.duration || Infinity));
        this.currentTime = newTime;
        this.audio.currentTime = newTime;
    }

    handleMouseUp(e) {
        if (uiManager.isModalOpen()) return;
        if (e.button === 0) {
            if (e.button === 0 && this.activeHold) {

                const coords = this.getUserCoords(e);
                const diff = (this.target_Y - coords.clickY) / this.scrollSpeed;
                const rawEndTime = diff + this.currentTime;

                let endTime = rawEndTime;
                if (this.snapping) {
                    let closestBeat = null;
                    let minDiff = Infinity;
                    for (const beat of this.timingGrid) {
                        const timeDiff = Math.abs(beat.time - rawEndTime);
                        if (timeDiff < minDiff) {
                            minDiff = timeDiff;
                            closestBeat = beat.time;
                        } else if (timeDiff > minDiff) {
                            break;
                        }
                    }
                    if (closestBeat !== null && minDiff <= 0.12) {
                        endTime = closestBeat;
                    }
                }

                let rawDuration = endTime - this.activeHold.startTime;
                let duration = Math.max(0, rawDuration);

                if (duration < 0.05) {
                    duration = 0.0;
                }

                const isDuplicate = this.notes.some(note => {
                    const isSameTrack = note.track === this.activeHold.track;
                    const isSameTime = Math.abs(note.time - this.activeHold.startTime) < 0.01;

                    return isSameTrack && isSameTime;
                });

                if (isDuplicate) {
                    return;
                }

                this.notes.push({
                    time: this.activeHold.startTime,
                    track: this.activeHold.track,
                    duration: duration
                });

                this.notes.sort((a, b) => a.time - b.time);

                this.activeHold = null;
            }
        }
    }

    handleMouseDown(e) {
        if (uiManager.isModalOpen()) return;
        if (e.button === 0) {
            // лкм
            if (e.repeat) {
                return;
            }

            const coords = this.getUserCoords(e);

            const lanes = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
            const laneIndex = Math.floor((coords.clickX - 50) / 100);
            const track = lanes[laneIndex];
            
            if (!track) return;

            const diff = (this.target_Y - coords.clickY) / this.scrollSpeed;
            const rawNoteTime = diff + this.currentTime;

            if (e.shiftKey) {
                const clickedNote = this.notes.find(note => 
                    note.track === track && Math.abs(note.time - rawNoteTime) <= 0.15
                );

                if (clickedNote) {
                    if (this.selectedNotes.has(clickedNote)) {
                        this.selectedNotes.delete(clickedNote);
                    } else {
                        this.selectedNotes.add(clickedNote);
                    }
                    console.log(`Selected notes: ${this.selectedNotes.size}`);
                }
                return;
            }

            let trueNoteTime = rawNoteTime;
            let closestBeat = null;
            let minDiff = Infinity;

            if (this.snapping === true) {
                for (const beat of this.timingGrid) {
                    const timeDiff = Math.abs(beat.time - rawNoteTime);

                    if (timeDiff < minDiff) {
                        minDiff = timeDiff;
                        closestBeat = beat.time;
                    } else if (timeDiff > minDiff) {
                        break; 
                    }
                }

                const snapThreshold = 0.12;

                if (closestBeat !== null && minDiff <= snapThreshold) {
                    trueNoteTime = closestBeat;
                }                
            }

            this.activeHold = {
                track: track,
                startTime: trueNoteTime
            };

            this.notes.sort((a, b) => a.time - b.time);

        } else if (e.button === 2) {
            // пкм
            if (e.repeat) return;

            const coords = this.getUserCoords(e);
            
            const lanes = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
            const laneIndex = Math.floor((coords.clickX - 50) / 100);
            const track = lanes[laneIndex];

            if (!track) return;

            const diff = (this.target_Y - coords.clickY) / this.scrollSpeed;
            const rawNoteTime = diff + this.currentTime;

            const deleteThreshold = 0.12;

            const deleteIndex = this.notes.findIndex(note => 
                note.track === track && Math.abs(note.time - rawNoteTime) <= deleteThreshold
            );
            if (deleteIndex !== -1) {
                this.notes.splice(deleteIndex, 1);
            }
        }
    }
}