export class MetronomeEngine {
    // Tuning values for lookahead scheduler
    private readonly lookaheadSeconds = 0.1
    private readonly schedulerIntervalMs = 25
    // Tuning values for click
    private readonly clickLengthSeconds = 0.05
    private readonly clickFrequencyHz = 1000
    private readonly clickPeakGain = 1
    private readonly silentGain = 0.001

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

        // "Wake up" suspended audio context before attempting to make noise
        ctx.resume()
        this.playClick(ctx, ctx.currentTime)
    }

    private playClick(ctx: AudioContext, time: number): void {
        // Creating audio nodes 
        const click = new OscillatorNode(ctx, { frequency: this.clickFrequencyHz })
        const gainNode = new GainNode(ctx)

        // Wiring nodes as such, click -> gainNode -> dest
        click.connect(gainNode)
        gainNode.connect(ctx.destination)

        // Configuring gain node to start at full volume then exponentially decay
        // to avoid audio "pop"
        gainNode.gain.setValueAtTime(this.clickPeakGain, time)
        gainNode.gain.exponentialRampToValueAtTime(this.silentGain, time + this.clickLengthSeconds)

        // Starting then stopping the click for "clickLengthSeconds"
        click.start(time)
        click.stop(time + this.clickLengthSeconds)
    }

    public stop(){

    }

    private scheduler(){
        
    }

}