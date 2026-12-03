export class MetronomeEngine {
    // Tuning values for lookahead scheduler
    private readonly lookaheadSeconds = 0.1
    private readonly schedulerIntervalMs = 25
    // Tuning values for click
    private readonly clickLengthSeconds = 0.05
    private readonly clickFrequencyHz = 1000

    // audioCtxt is either an AudioContext or a null, but it starts as null
    private audioCtxt: AudioContext | null = null
    
    private playing = false
    private tempo: number
    
    // Audio clock time in seconds when next click should sound
    private nextNoteTime = 0
    // ID returned by set timeout, needed to stop timer
    private timerId: number | null = null

    constructor(initialTempo = 80) {
        this.tempo = initialTempo
    }

    // If the class's audio context is null, create it, then return stored audio context
    private getContext(): AudioContext {
        if (this.audioCtxt === null) {
            this.audioCtxt = new AudioContext()
        }
        return this.audioCtxt
    }

    public start(){
        // Retrieving stored audio context
        const ctx = this.getContext()

        // Creating all necessary audio nodes
        ctx.resume()
        const click = new OscillatorNode(ctx);
        const gainNode = new GainNode(ctx);
        const dest = ctx.destination

        // Wiring nodes as such, click -> gainNode -> dest
        click.connect(gainNode);
        gainNode.connect(dest);

        // Playing one, one second long click
        const currentTime = ctx.currentTime
        click.start(currentTime)
        click.stop(currentTime + 1)
    }

    public stop(){

    }

    private scheduler(){
        
    }

}