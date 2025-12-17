import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  WorkoutPhase, 
  Settings, 
  CardioOption, 
  Exercise, 
  WorkoutSection, 
  ExerciseType 
} from './types';
import { 
  WARMUP_SECTION, 
  MAIN_SUPERSET_SECTION, 
  ACCESSORY_SUPERSET_SECTION, 
  CARDIO_BAG_EXERCISE, 
  CARDIO_STEADY_EXERCISE 
} from './constants';
import Timer from './components/Timer';
import AiCoachModal from './components/AiCoachModal';

// --- UTILS ---
const speak = (text: string) => {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.1;
    window.speechSynthesis.speak(utterance);
  }
};

export default function App() {
  // --- STATE ---
  const [phase, setPhase] = useState<WorkoutPhase>(WorkoutPhase.IDLE);
  const [settings, setSettings] = useState<Settings>({ mode: 'home' });
  
  // Section / Block Timer (e.g., counting down from 12:00)
  const [blockTimeLeft, setBlockTimeLeft] = useState(0);
  // Active Exercise/Interval Timer
  const [activeTimeLeft, setActiveTimeLeft] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  // Navigation State
  const [currentRound, setCurrentRound] = useState(1);
  const [exerciseIndex, setExerciseIndex] = useState(0);
  
  // Cardio Specific
  const [cardioChoice, setCardioChoice] = useState<CardioOption>(null);
  const [cardioIntervalState, setCardioIntervalState] = useState<'work' | 'rest'>('work'); // for bag

  // AI Coach
  const [isAiOpen, setIsAiOpen] = useState(false);

  // Refs for intervals
  const blockTimerRef = useRef<number | null>(null);
  const activeTimerRef = useRef<number | null>(null);

  // --- HELPERS ---

  const getCurrentSection = (): WorkoutSection | null => {
    switch (phase) {
      case WorkoutPhase.WARMUP: return WARMUP_SECTION;
      case WorkoutPhase.MAIN_SUPERSET: return MAIN_SUPERSET_SECTION;
      case WorkoutPhase.ACCESSORY_SUPERSET: return ACCESSORY_SUPERSET_SECTION;
      default: return null;
    }
  };

  const getCurrentExercise = (): Exercise | null => {
    const section = getCurrentSection();
    if (phase === WorkoutPhase.CARDIO) {
      return cardioChoice === 'bag' ? CARDIO_BAG_EXERCISE : CARDIO_STEADY_EXERCISE;
    }
    if (!section) return null;
    return section.exercises[exerciseIndex];
  };

  const getExerciseName = (ex: Exercise) => settings.mode === 'gym' ? ex.gymVariant : ex.homeVariant;

  // --- TIMER LOGIC ---

  const startBlock = (duration: number) => {
    setBlockTimeLeft(duration);
  };

  const startExerciseTimer = (duration: number) => {
    setActiveTimeLeft(duration);
  };

  // Main tick loop
  useEffect(() => {
    if (phase === WorkoutPhase.IDLE || phase === WorkoutPhase.FINISHED || phase === WorkoutPhase.CARDIO_SELECTION || isPaused) return;

    const interval = window.setInterval(() => {
      // Decrement Block Timer (Global section timer)
      setBlockTimeLeft((prev) => {
        if (prev <= 1 && phase !== WorkoutPhase.CARDIO) {
            // Section time over logic could trigger warnings, but we let users finish sets.
            // For this specific workout, strict adherence to block time is key.
            return 0;
        }
        return prev > 0 ? prev - 1 : 0;
      });

      // Decrement Active Timer (Specific exercise or rest or interval)
      setActiveTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimerZero();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [phase, isPaused, cardioIntervalState]);

  // Handle what happens when the active timer hits zero
  const handleTimerZero = useCallback(() => {
    // Warmup auto-advance
    if (phase === WorkoutPhase.WARMUP) {
      const section = WARMUP_SECTION;
      if (exerciseIndex < section.exercises.length - 1) {
        setExerciseIndex(prev => prev + 1);
        startExerciseTimer(section.exercises[exerciseIndex + 1].durationSeconds || 30);
        speak(`Next: ${getExerciseName(section.exercises[exerciseIndex + 1])}`);
      } else {
        // Warmup Done -> Go to Main
        transitionToMain();
      }
    }
    // Cardio Intervals (Heavy Bag)
    else if (phase === WorkoutPhase.CARDIO && cardioChoice === 'bag') {
      if (cardioIntervalState === 'work') {
        setCardioIntervalState('rest');
        setActiveTimeLeft(30);
        speak("Rest. Bounce and breathe.");
      } else {
        // Check rounds? 10 rounds of 1 min total = 10 mins.
        // Block timer handles total duration termination.
        setCardioIntervalState('work');
        setActiveTimeLeft(30);
        speak("Go hard. 30 seconds.");
      }
    }
    // Cardio Steady
    else if (phase === WorkoutPhase.CARDIO && cardioChoice === 'machine') {
       // Done
       finishWorkout();
    }
  }, [phase, exerciseIndex, cardioChoice, cardioIntervalState, settings.mode]);


  // --- TRANSITIONS ---

  const startWorkout = () => {
    setPhase(WorkoutPhase.WARMUP);
    startBlock(WARMUP_SECTION.totalDurationSeconds);
    startExerciseTimer(WARMUP_SECTION.exercises[0].durationSeconds || 30);
    speak("Starting Warmup. Shoulder blade circles.");
  };

  const transitionToMain = () => {
    setPhase(WorkoutPhase.MAIN_SUPERSET);
    setExerciseIndex(0);
    setCurrentRound(1);
    startBlock(MAIN_SUPERSET_SECTION.totalDurationSeconds);
    setActiveTimeLeft(0); // No active timer for Rep-based lifting, user manages pace
    speak("Main Superset started. You have 12 minutes.");
  };

  const transitionToAccessory = () => {
    setPhase(WorkoutPhase.ACCESSORY_SUPERSET);
    setExerciseIndex(0);
    setCurrentRound(1);
    startBlock(ACCESSORY_SUPERSET_SECTION.totalDurationSeconds);
    setActiveTimeLeft(0);
    speak("Accessory Superset. 6 minutes. Focus on posture.");
  };

  const transitionToCardioSelection = () => {
    setPhase(WorkoutPhase.CARDIO_SELECTION);
    speak("Time for Cardio. Pick your poison.");
  };

  const startCardio = (choice: CardioOption) => {
    setCardioChoice(choice);
    setPhase(WorkoutPhase.CARDIO);
    startBlock(600); // 10 mins fixed

    if (choice === 'bag') {
      setCardioIntervalState('work');
      setActiveTimeLeft(30);
      speak("Heavy bag intervals. 30 seconds hard work starting now.");
    } else {
      setActiveTimeLeft(600);
      speak("Steady state. Keep a conversational pace.");
    }
  };

  const finishWorkout = () => {
    setPhase(WorkoutPhase.FINISHED);
    speak("Workout complete. Great job staying disciplined.");
  };

  // --- MANUAL NAVIGATION (For Rep-based sets) ---

  const nextSlide = () => {
    const section = getCurrentSection();
    if (!section) return;

    // Logic for lifting phases
    if (phase === WorkoutPhase.MAIN_SUPERSET || phase === WorkoutPhase.ACCESSORY_SUPERSET) {
      const isLastExercise = exerciseIndex === section.exercises.length - 1;
      
      if (isLastExercise) {
        // End of round
        if (currentRound < (section.rounds || 3)) {
          setCurrentRound(prev => prev + 1);
          setExerciseIndex(0);
          speak(`Round ${currentRound + 1} start.`);
        } else {
          // Section Complete
          if (phase === WorkoutPhase.MAIN_SUPERSET) transitionToAccessory();
          else transitionToCardioSelection();
        }
      } else {
        // Next exercise in superset
        setExerciseIndex(prev => prev + 1);
      }
    }
  };

  // --- RENDER HELPERS ---

  const renderProgressBar = () => {
    // Total workout is roughly 30 mins (1800s)
    // We can approximate progress based on phases
    const totalDuration = 1800;
    let elapsed = 0;
    if (phase === WorkoutPhase.MAIN_SUPERSET) elapsed = 120 + (720 - blockTimeLeft);
    if (phase === WorkoutPhase.ACCESSORY_SUPERSET) elapsed = 120 + 720 + (360 - blockTimeLeft);
    if (phase === WorkoutPhase.CARDIO) elapsed = 120 + 720 + 360 + (600 - blockTimeLeft);
    
    const pct = Math.min((elapsed / totalDuration) * 100, 100);

    return (
      <div className="w-full h-1 bg-slate-800 fixed top-0 left-0 z-50">
        <div 
          className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-1000" 
          style={{ width: `${pct}%` }}
        />
      </div>
    );
  };

  // --- VIEWS ---

  if (phase === WorkoutPhase.IDLE) {
    return (
      <div className="min-h-screen bg-background text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-background to-background z-0"></div>
        <div className="z-10 text-center space-y-8 max-w-sm w-full">
          <div className="space-y-2">
            <h1 className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">DAY D: LIFTING</h1>
            <p className="text-slate-400">20 min Lift + 10 min Cardio</p>
          </div>
          
          <div className="bg-surface p-4 rounded-xl border border-slate-700 space-y-4">
            <p className="text-sm text-slate-300 font-medium">Where are you training?</p>
            <div className="flex bg-black/50 p-1 rounded-lg">
              <button 
                onClick={() => setSettings({ mode: 'home' })}
                className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${settings.mode === 'home' ? 'bg-slate-700 text-white shadow-md' : 'text-slate-500'}`}
              >
                HOME
              </button>
              <button 
                onClick={() => setSettings({ mode: 'gym' })}
                className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${settings.mode === 'gym' ? 'bg-slate-700 text-white shadow-md' : 'text-slate-500'}`}
              >
                GYM
              </button>
            </div>
          </div>

          <button 
            onClick={startWorkout}
            className="w-full py-4 bg-primary text-black font-black text-xl rounded-xl shadow-[0_0_20px_rgba(250,204,21,0.3)] hover:scale-[1.02] active:scale-95 transition-all"
          >
            START WORKOUT
          </button>
          
          <div className="text-xs text-slate-500 max-w-xs mx-auto">
            "Stop at 30:00 even if you feel unstoppable."
          </div>
        </div>
      </div>
    );
  }

  if (phase === WorkoutPhase.FINISHED) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-5xl font-black text-primary mb-6">DONE.</h1>
        <p className="text-slate-300 text-lg mb-8 max-w-xs">
          You kept it sustainable. Your tendons thank you. See you next session.
        </p>
        <button 
          onClick={() => setPhase(WorkoutPhase.IDLE)}
          className="px-8 py-3 bg-surface border border-slate-700 rounded-full text-white font-bold"
        >
          Close
        </button>
      </div>
    );
  }

  if (phase === WorkoutPhase.CARDIO_SELECTION) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 space-y-6">
        <h2 className="text-2xl font-bold text-white uppercase tracking-widest">Cardio Choice</h2>
        <div className="grid gap-4 w-full max-w-sm">
          <button 
            onClick={() => startCardio('bag')}
            className="p-6 bg-surface border border-slate-700 hover:border-primary rounded-xl text-left transition-all group"
          >
            <div className="text-primary font-bold text-lg mb-1 group-hover:translate-x-1 transition-transform">Option 1: Heavy Bag</div>
            <div className="text-slate-400 text-sm">30s Hard / 30s Easy intervals. The inertia breaker.</div>
          </button>
          
          <button 
            onClick={() => startCardio('machine')}
            className="p-6 bg-surface border border-slate-700 hover:border-secondary rounded-xl text-left transition-all group"
          >
            <div className="text-secondary font-bold text-lg mb-1 group-hover:translate-x-1 transition-transform">Option 2: Steady State</div>
            <div className="text-slate-400 text-sm">Incline walk or bike. "Can speak in short sentences."</div>
          </button>
        </div>
      </div>
    );
  }

  const currentExercise = getCurrentExercise();
  const section = getCurrentSection();
  const isTimedExercise = currentExercise?.type === ExerciseType.TIMED;

  return (
    <div className="min-h-screen bg-background text-slate-50 flex flex-col overflow-hidden">
      {renderProgressBar()}

      {/* HEADER Info */}
      <header className="px-6 pt-6 pb-2 flex justify-between items-end border-b border-slate-800/50">
        <div>
          <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
            {section?.title}
          </div>
          <div className="text-sm font-medium text-slate-300">
            {phase === WorkoutPhase.WARMUP ? 'Warm-up' : 
             phase === WorkoutPhase.CARDIO ? 'Cardio' : 
             `Round ${currentRound}/${section?.rounds}`}
          </div>
        </div>
        <div className="text-right">
             {/* Global Block Timer */}
             <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Block Time</div>
             <div className={`font-mono font-bold text-lg ${blockTimeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-slate-300'}`}>
                {Math.floor(blockTimeLeft / 60)}:{(blockTimeLeft % 60).toString().padStart(2, '0')}
             </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 relative">
        
        {/* Exercise Card */}
        <div className="w-full max-w-md relative z-10">
          <div className="mb-8 text-center">
            <h2 className="text-2xl md:text-3xl font-black text-white leading-tight mb-2 min-h-[4rem] flex items-center justify-center">
              {currentExercise ? getExerciseName(currentExercise) : 'Loading...'}
            </h2>
            <p className="text-slate-400 text-sm md:text-base px-4">
              {currentExercise?.description}
            </p>
             {currentExercise?.notes && (
                <div className="mt-4 p-2 bg-yellow-900/20 border border-yellow-700/30 rounded text-yellow-500 text-xs font-medium inline-block">
                  ⚠️ {currentExercise.notes}
                </div>
             )}
          </div>

          {/* Large Timer or Rep Target */}
          <div className="flex justify-center mb-10">
            {isTimedExercise || phase === WorkoutPhase.CARDIO ? (
              <Timer 
                seconds={activeTimeLeft} 
                totalSeconds={currentExercise?.durationSeconds || 30}
                label={phase === WorkoutPhase.CARDIO && cardioChoice === 'bag' ? (cardioIntervalState === 'work' ? 'HARD' : 'EASY') : 'SECONDS'}
                isRest={phase === WorkoutPhase.CARDIO && cardioIntervalState === 'rest'}
              />
            ) : (
              <div className="text-center py-8">
                <div className="text-6xl font-black text-white mb-2">{currentExercise?.targetReps?.split(' ')[0]}</div>
                <div className="text-sm uppercase tracking-widest text-slate-500 font-bold">REPS TARGET</div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* FOOTER CONTROLS */}
      <footer className="bg-surface/50 backdrop-blur-md border-t border-slate-800 p-6 pb-8">
        <div className="max-w-md mx-auto flex items-center gap-4">
            
          {/* Pause Toggle */}
          <button 
            onClick={() => setIsPaused(!isPaused)}
            className="h-14 w-14 flex items-center justify-center rounded-full bg-slate-800 text-white hover:bg-slate-700 transition-colors"
          >
            {isPaused ? (
               <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            ) : (
               <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
            )}
          </button>

          {/* Main Action Button */}
          {(!isTimedExercise) ? (
            <button 
              onClick={nextSlide}
              className="flex-1 h-14 bg-primary text-black font-black uppercase tracking-wide rounded-full shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
            >
              Next Set <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
          ) : (
             /* Placeholder for timed exercises - active timer usually handles auto-advance, but allow skip */
             <button 
              onClick={() => setActiveTimeLeft(0)} // Force skip
              className="flex-1 h-14 bg-slate-700 text-slate-300 font-bold uppercase tracking-wide rounded-full active:scale-95 transition-transform"
             >
               Skip Timer
             </button>
          )}
          
          {/* AI Coach Button */}
          <button 
            onClick={() => setIsAiOpen(true)}
            className="h-14 w-14 flex items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg active:scale-95"
            aria-label="Ask AI Coach"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
          </button>

        </div>
      </footer>

      {/* AI Modal */}
      <AiCoachModal 
        isOpen={isAiOpen} 
        onClose={() => setIsAiOpen(false)} 
        context={`Phase: ${phase}, Exercise: ${currentExercise ? getExerciseName(currentExercise) : 'None'}, Mode: ${settings.mode}`}
      />
    </div>
  );
}
