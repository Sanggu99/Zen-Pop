import React, { useState, useCallback } from 'react';
import GameCanvas from './components/GameCanvas';
import WebcamInput from './components/WebcamInput';
import UIOverlay from './components/UIOverlay';
import { HandLandmark, HealingContent } from './types';
import { audioService } from './services/audioService';
import { fetchHealingContent } from './services/geminiService';
import { Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [isStarted, setIsStarted] = useState(false);
  const [handLandmarks, setHandLandmarks] = useState<HandLandmark[] | null>(null);
  const [healingContent, setHealingContent] = useState<HealingContent | null>(null);

  const handleStart = () => {
    audioService.init();
    setIsStarted(true);
  };

  const handleHandMove = useCallback((landmarks: HandLandmark[] | null) => {
    setHandLandmarks(landmarks);
  }, []);

  const handleGoldenPop = async () => {
    // Determine time of day for mood
    const hour = new Date().getHours();
    const mood = hour < 12 ? 'refreshing morning' : hour < 18 ? 'energetic afternoon' : 'calm evening';
    
    // Fetch content from Gemini
    const content = await fetchHealingContent(mood);
    if (content) {
      setHealingContent(content);
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <WebcamInput 
        onHandMove={handleHandMove} 
        isStarted={isStarted} 
      />
      
      <GameCanvas 
        handLandmarks={handLandmarks} 
        onGoldenPop={handleGoldenPop}
        isStarted={isStarted}
      />
      
      <UIOverlay 
        isStarted={isStarted} 
        onStart={handleStart} 
        isLoading={false} // Loading handled internally by Webcam logic mostly
        healingContent={healingContent}
        onCloseContent={() => setHealingContent(null)}
      />

      {/* Footer Branding */}
      <div className="absolute bottom-4 right-4 z-30 opacity-50 pointer-events-none">
        <div className="flex items-center gap-2 text-gray-500 text-xs">
          <Sparkles className="w-3 h-3" />
          <span>Powered by Gemini & MediaPipe</span>
        </div>
      </div>
    </div>
  );
};

export default App;
