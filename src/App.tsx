import "./App.css";
import { MetronomeEngine } from "./audio/metronomeEngine";
import useMetronome from "./hooks/useMetronome";

// Strictly defining props types for components
type SliderProps = {
  tempo: number;
  onTempoChange: (bpm: number) => void;
};

type TempoDisplayProps = {
  tempo: number;
};

type StartButtonProps = {
  on: boolean;
  onToggle: () => void;
};

// Component to display current tempo
function TempoDisplay({ tempo }: TempoDisplayProps) {
  return (
    <div>
      <h2 className="hero-label">{tempo}</h2>
    </div>
  );
}

// Component to modify current tempo
function Slider({ tempo, onTempoChange }: SliderProps) {
  return (
    <div className="slider-container">
      <input
        type="range"
        min={MetronomeEngine.MIN_TEMPO}
        max={MetronomeEngine.MAX_TEMPO}
        value={tempo}
        className="slider"
        id="metSlider"
        onChange={(e) => onTempoChange(Number(e.target.value))}
      />
      <div className="slider-label-container">
        <p className="slider-label">{MetronomeEngine.MIN_TEMPO}</p>
        <p className="slider-label">{MetronomeEngine.MAX_TEMPO}</p>
      </div>
    </div>
  );
}

function StartButton({ on, onToggle }: StartButtonProps) {
  return (
    <button className="start-button" type="button" onClick={onToggle}>
      {on ? "Stop" : "Start"}
    </button>
  );
}

export default function App() {
  // importing metronome hook and engine
  const { tempo, isPlaying, handleTempoChange, handleStartToggle } =
    useMetronome();

  // Rendering complete app
  return (
    <div className="app-container">
      <header className="header-container">
        <h3 className="header">Click</h3>
      </header>
      <div className="main-container">
        <h2 className="small-label">Tempo</h2>
        <TempoDisplay tempo={tempo} />
        <h2 className="small-label">BPM</h2>
        <Slider tempo={tempo} onTempoChange={handleTempoChange} />
        <StartButton on={isPlaying} onToggle={handleStartToggle} />
      </div>
    </div>
  );
}
