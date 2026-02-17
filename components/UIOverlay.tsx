import React from 'react';
import { HealingContent } from '../types';
import { Sparkles, X } from 'lucide-react';

interface UIOverlayProps {
  isStarted: boolean;
  onStart: () => void;
  isLoading: boolean;
  healingContent: HealingContent | null;
  onCloseContent: () => void;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ 
  isStarted, 
  onStart, 
  isLoading, 
  healingContent,
  onCloseContent
}) => {
  if (!isStarted) {
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-indigo-50 to-pink-50">
        <div className="text-center p-8 bg-white/60 backdrop-blur-lg rounded-3xl shadow-xl max-w-md mx-4 border border-white">
          <h1 className="text-5xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500 font-korean">
            Zen-Pop
          </h1>
          <p className="text-gray-600 mb-8 font-lg">
            A digital spa for your mind.<br/>
            Pop bubbles with your finger to relax.
          </p>
          <div className="mb-6 space-y-2 text-sm text-gray-500">
             <p>✨ Enables Camera for Hand Tracking</p>
             <p>🔊 Enables Audio for ASMR</p>
          </div>
          <button 
            onClick={onStart}
            disabled={isLoading}
            className="group relative px-8 py-4 bg-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 opacity-0 group-hover:opacity-10 transition-opacity" />
            <span className="text-xl font-bold text-gray-800">
              {isLoading ? "Loading Vision Engine..." : "Enter Zen Mode"}
            </span>
          </button>
        </div>
      </div>
    );
  }

  // Healing Card (Gemini Result)
  if (healingContent) {
    return (
      <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/10 backdrop-blur-[2px] transition-all duration-500">
        <div className="relative bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-2xl max-w-sm mx-4 border border-white/60 animate-in fade-in zoom-in duration-300">
          <button 
            onClick={onCloseContent}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100/50 transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
          
          <div className="flex justify-center mb-6">
            <div className="p-3 bg-gradient-to-br from-amber-100 to-yellow-50 rounded-full shadow-inner">
               <Sparkles className="w-8 h-8 text-amber-500" />
            </div>
          </div>

          <div className="text-center space-y-4">
            <div>
              <h2 className="text-4xl font-bold text-gray-800 font-korean mb-1">
                {healingContent.koreanWord}
              </h2>
              <p className="text-sm text-gray-500 font-medium tracking-wide uppercase">
                {healingContent.pronunciation}
              </p>
            </div>
            
            <div className="h-px w-16 bg-gray-300 mx-auto" />
            
            <p className="text-xl font-semibold text-purple-600">
              {healingContent.englishMeaning}
            </p>
            
            <p className="text-gray-600 italic leading-relaxed pt-2 font-korean">
              "{healingContent.healingQuote}"
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default UIOverlay;
