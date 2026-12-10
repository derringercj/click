export class MetronomeEngine {
    // Tuning values for lookahead scheduler
    private readonly lookaheadSeconds = 0.1;
    private readonly schedulerIntervalMs = 25;
    // Tuning values for click
    private readonly clickLengthSeconds = 0.05;
    private readonly clickFrequencyHz = 1000;
    private readonly clickPeakGain = 1;
    private readonly silentGain = 0.001;

    // Config values for metronome
    public static readonly MIN_TEMPO = 40;
    public static readonly MAX_TEMPO = 240;
    public static readonly DEFAULT_TEMPO = 100;

    // audioCtxt is either an AudioContext or a null, but it starts as null
    private audioCtxt: AudioContext | null = null;
    
    private playing = false;
    private tempo = MetronomeEngine.DEFAULT_TEMPO;
    
    // Audio clock time in seconds when next click should sound
    private nextNoteTime = 0;
    // ID returned by set timeout, needed to stop timer
    private timerId: number | null = null;

    constructor(initialTempo = MetronomeEngine.DEFAULT_TEMPO) {
        this.setTempo(initialTempo);
    }

    private getContext(): AudioContext {
        if (this.audioCtxt === null) {
            this.audioCtxt = new AudioContext();
        }
        return this.audioCtxt;
    }

    // Start the metronome
    public start(): void{
        // If the metronome is already running, return early
        if(this.playing){
            return;
        }
        
        // Retrieving stored audio context
        const ctx = this.getContext();
        // "Wake up" suspended audio context before attempting to make noise
        ctx.resume();

        // Update met state, then call scheduler to begin playing clicks
        this.playing = true;
        this.nextNoteTime = ctx.currentTime;
        this.scheduler(ctx);
    }

    // Create the nodes necessary to play a click, then play it
    private playClick(ctx: AudioContext, time: number): void {
        // Creating audio nodes 
        const click = new OscillatorNode(ctx, { frequency: this.clickFrequencyHz });
        const gainNode = new GainNode(ctx);

        // Wiring nodes as such, click -> gainNode -> dest
        click.connect(gainNode);
        gainNode.connect(ctx.destination);

        // Configuring gain node to start at full volume then exponentially decay
        // to avoid audio "pop"
        gainNode.gain.setValueAtTime(this.clickPeakGain, time);
        gainNode.gain.exponentialRampToValueAtTime(this.silentGain, time + this.clickLengthSeconds);

        // Starting then stopping the click for "clickLengthSeconds"
        click.start(time);
        click.stop(time + this.clickLengthSeconds);
    }

    // Stop the metronome
    public stop(): void{
        // If the metronome is not playing already, do nothing
        if(!this.playing){
            return;
        }

        // Update metronome state to reflect stopping
        this.playing = false;
        
        // Clearing timer set for metronome to regularly call scheduler
        // First narrowing type to number before calling clearTimeout
        if(this.timerId !== null){
            clearTimeout(this.timerId);
        }
        this.timerId = null;
    }

    // Lookahead scheduler to schedule upcoming clicks for the metronome to play
    private scheduler(ctx: AudioContext): void {
        // How far ahead we look to schedule clicks
        const scheduleUntil = ctx.currentTime + this.lookaheadSeconds;

        // Is the next click due before end of window?
        while (this.nextNoteTime < scheduleUntil) {
            // Schedule click and advance next expected click time
            this.playClick(ctx, this.nextNoteTime);
            this.nextNoteTime += 60 / this.tempo;
        }

        // Set timer to run scheduler again in "schedulerIntervalMs" milliseconds
        this.timerId = setTimeout(() => this.scheduler(ctx), this.schedulerIntervalMs);
    }

    public setTempo(bpm: number): void {
        // Clamping passed in bpm to ensure it is between the met's min and max possible tempos
        const safeBpm = Math.max(
            Math.min(bpm, MetronomeEngine.MAX_TEMPO),
            MetronomeEngine.MIN_TEMPO
        );
        this.tempo = safeBpm;
    }

    public get isPlaying(): boolean {
        return this.playing;
    }

    // Performing cleanup upon shutting down the engine
    public dispose(): void {
        // Stopping the click
        this.stop();
        
        // Releasing the audio context resources and resetting it to null
        if(this.audioCtxt !== null){
            this.audioCtxt.close();
        }
        this.audioCtxt = null;
    }

}