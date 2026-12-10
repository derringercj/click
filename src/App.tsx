import { useEffect, useRef, useState } from 'react' 
import './App.css'
import { MetronomeEngine } from './audio/metronomeEngine'

// Strictly defining props types for components
type SliderProps = {
  tempo : number;
  onTempoChange: (bpm : number) => void;
}

type TempoDisplayProps = {
  tempo : number;
}

type StartButtonProps = {
  on : boolean;
  onToggle: () => void;
}

// Component to display current tempo
function TempoDisplay({tempo} : TempoDisplayProps) {
  return(
    <div>
      <h2 className="hero-label">{tempo}</h2>
    </div>
  )
}

// Component to modify current tempo
function Slider({ tempo, onTempoChange } : SliderProps) {
  return(
    <div className="slider-container">
      <input type="range" min={MetronomeEngine.MIN_TEMPO} max={MetronomeEngine.MAX_TEMPO} 
      value={tempo} className="slider" id="metSlider" 
      onChange={(e) => onTempoChange(Number(e.target.value))}/>
      <div className="slider-label-container">
        <p className="slider-label">{MetronomeEngine.MIN_TEMPO}</p>
        <p className="slider-label">{MetronomeEngine.MAX_TEMPO}</p>
      </div>
    </div>
  )
}

function StartButton({ on, onToggle } : StartButtonProps) {
  return(
    <button className="start-button" type="button" onClick={onToggle}>
      {on ? "Stop" : "Start"}
    </button>
  )
}

export default function App() {
  // Defining state variable tempo and function to update it settempo (default value 80)
  const [tempo, setTempo] = useState(MetronomeEngine.DEFAULT_TEMPO);
  const [status, setStatus] = useState(false);
  
  // Defining ref for metronome engine. Altering ref doesn't cause re-render, which is why we use
  // a ref and not a state
  const engineRef = useRef<MetronomeEngine | null>(null);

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
    setStatus(met.isPlaying);
  }

  function handleTempoChange(newBpm: number){
    // Update react state with newBPM
    setTempo(newBpm);
    
    // Update engine state with newBPM
    const met = getEngine();
    met.setTempo(newBpm);
  }
  
  // Rendering complete app
  return (
    <div>
      <header className="header-container">
        <h3 className="header">Click</h3>
      </header>
      <div className="main-container">
        <h2 className="small-label">Tempo</h2>
        <TempoDisplay tempo={tempo}/>
        <h2 className="small-label">BPM</h2>
        <Slider tempo={tempo} onTempoChange={handleTempoChange}/>
        <StartButton on={status} onToggle={handleStartToggle}/>
      </div>
    </div>
  )
}

