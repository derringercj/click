import { MetronomeEngine } from '../audio/metronomeEngine'
import { useEffect, useRef, useState } from 'react'

export default function useMetronome(initialTempo = MetronomeEngine.DEFAULT_TEMPO) {
    const [tempo, setTempo] = useState(initialTempo)
    const [isPlaying, setIsPlaying] = useState(false)
    const engineRef = useRef<MetronomeEngine | null>(null)

    useEffect(() => {
      return () => {
          engineRef.current?.dispose();
      };
    }, []);

    function getEngine(): MetronomeEngine {
        // If the ref has not been populated with an engine, create it, then return it
        if(engineRef.current === null){
            engineRef.current = new MetronomeEngine(tempo);
        }
        return engineRef.current;
  }

    function handleStartToggle(){
        // Retrieve engine, then stop or start based on its status, then update status
      const met = getEngine();
      if (met.isPlaying){
        met.stop();
      }
      else{
        met.start();
      }
      setIsPlaying(met.isPlaying);
    }

    function handleTempoChange(newBpm: number){
      // Update react state with newBPM
      setTempo(newBpm);
    
      // Update engine state with newBPM
      const met = getEngine();
      met.setTempo(newBpm);
    }

    // Return state and handlers
    return {
        tempo, 
        isPlaying, 
        handleTempoChange, 
        handleStartToggle
    }
}