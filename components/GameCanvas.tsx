import React, { useRef, useEffect, useState } from 'react';
import { 
  Bubble, 
  BubbleState, 
  BubbleType, 
  HandLandmark, 
  Particle 
} from '../types';
import { 
  BUBBLE_RADIUS_BASE, 
  BUBBLE_SPACING, 
  GOLDEN_BUBBLE_CHANCE, 
  REGEN_DELAY_MS,
  THEMES
} from '../constants';
import { audioService } from '../services/audioService';

interface GameCanvasProps {
  handLandmarks: HandLandmark[] | null;
  onGoldenPop: () => void;
  isStarted: boolean;
}

// MediaPipe Hand Connections (Pairs of indices)
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [5, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [9, 13], [13, 14], [14, 15], [15, 16],// Ring
  [13, 17], [17, 18], [18, 19], [19, 20],// Pinky
  [0, 17]                               // Palm base
];

const PINCH_THRESHOLD_PX = 60; // Pixels distance to trigger pinch

const GameCanvas: React.FC<GameCanvasProps> = ({ handLandmarks, onGoldenPop, isStarted }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bubblesRef = useRef<Bubble[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const requestRef = useRef<number | null>(null);
  const [score, setScore] = useState(0);
  const frameCountRef = useRef(0);

  // Calculate Level based on Score (Every 50 pops is a level)
  const level = Math.floor(score / 50) + 1;

  // Initialize Grid
  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    
    // Resize handling
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initBubbles(canvas.width, canvas.height);
    };
    
    window.addEventListener('resize', resize);
    resize(); // Initial init

    return () => window.removeEventListener('resize', resize);
  }, []);

  const initBubbles = (width: number, height: number) => {
    const newBubbles: Bubble[] = [];
    const hexRadius = BUBBLE_RADIUS_BASE + BUBBLE_SPACING;
    const hexHeight = Math.sqrt(3) * hexRadius;
    const cols = Math.ceil(width / (hexRadius * 3)) + 1;
    const rows = Math.ceil(height / (hexHeight / 2)) + 1;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const xOffset = (r % 2) * (hexRadius * 1.5);
        const x = c * (hexRadius * 3) + xOffset - hexRadius;
        const y = r * (hexHeight / 2) - hexHeight;

        const isGolden = Math.random() < GOLDEN_BUBBLE_CHANCE;
        
        newBubbles.push({
          id: `${r}-${c}`,
          x,
          y,
          radius: 0, // Start small for grow animation
          targetRadius: BUBBLE_RADIUS_BASE,
          state: BubbleState.GROWING,
          type: isGolden ? BubbleType.GOLDEN : BubbleType.NORMAL,
          hue: isGolden ? 45 : (THEMES.MORNING.bubbleBaseHue + Math.random() * 40 - 20),
          scale: 0
        });
      }
    }
    bubblesRef.current = newBubbles;
  };

  const spawnParticles = (x: number, y: number, color: string) => {
    for (let i = 0; i < 8; i++) {
      particlesRef.current.push({
        id: Math.random().toString(),
        x,
        y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1.0,
        color
      });
    }
  };

  const regenerateBubble = (id: string) => {
    setTimeout(() => {
      const bubble = bubblesRef.current.find(b => b.id === id);
      if (bubble) {
        bubble.state = BubbleState.GROWING;
        bubble.scale = 0;
        // Re-roll type
        const isGolden = Math.random() < GOLDEN_BUBBLE_CHANCE;
        bubble.type = isGolden ? BubbleType.GOLDEN : BubbleType.NORMAL;
        bubble.hue = isGolden ? 45 : (THEMES.MORNING.bubbleBaseHue + Math.random() * 40 - 20);
      }
    }, REGEN_DELAY_MS);
  };

  // Main Game Loop
  const update = () => {
    frameCountRef.current++;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let interactionX = -1000;
    let interactionY = -1000;
    let isPinching = false;

    // --- Draw Hand Skeleton & Pinch Logic ---
    if (handLandmarks) {
      // 1. Draw Connections (Lines)
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(100, 200, 255, 0.8)'; // Cyan-ish
      ctx.beginPath();
      for (const [start, end] of HAND_CONNECTIONS) {
        const p1 = handLandmarks[start];
        const p2 = handLandmarks[end];
        ctx.moveTo(p1.x * canvas.width, p1.y * canvas.height);
        ctx.lineTo(p2.x * canvas.width, p2.y * canvas.height);
      }
      ctx.stroke();

      // 2. Draw Landmarks (Dots)
      for (const lm of handLandmarks) {
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(lm.x * canvas.width, lm.y * canvas.height, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Pinch Logic (Thumb Tip #4 to Index Tip #8)
      const thumb = handLandmarks[4];
      const index = handLandmarks[8];
      
      const thumbX = thumb.x * canvas.width;
      const thumbY = thumb.y * canvas.height;
      const indexX = index.x * canvas.width;
      const indexY = index.y * canvas.height;

      const dist = Math.sqrt(Math.pow(thumbX - indexX, 2) + Math.pow(thumbY - indexY, 2));
      
      interactionX = (thumbX + indexX) / 2;
      interactionY = (thumbY + indexY) / 2;

      isPinching = dist < PINCH_THRESHOLD_PX;

      // Draw Pinch Cursor
      ctx.beginPath();
      ctx.arc(interactionX, interactionY, isPinching ? 15 : 25, 0, Math.PI * 2);
      ctx.strokeStyle = isPinching ? 'rgba(255, 50, 50, 0.8)' : 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = isPinching ? 4 : 2;
      ctx.stroke();
      if (isPinching) {
        ctx.fillStyle = 'rgba(255, 50, 50, 0.3)';
        ctx.fill();
      }
    }

    // --- Update & Draw Bubbles ---
    bubblesRef.current.forEach(bubble => {
      if (bubble.state === BubbleState.POPPED) return;

      // Interaction Logic: Trigger only if pinching AND overlapping
      if (bubble.state === BubbleState.IDLE && isPinching) {
        const dx = interactionX - bubble.x;
        const dy = interactionY - bubble.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < bubble.radius) {
          // POP!
          bubble.state = BubbleState.POPPING;
          
          // Audio
          if (bubble.type === BubbleType.GOLDEN) {
            audioService.playGoldenChime();
            onGoldenPop();
          } else {
            // Random pitch modulation for variety
            audioService.playPop(0.9 + Math.random() * 0.2);
          }

          // Visuals
          const color = `hsl(${bubble.hue}, 80%, 70%)`;
          spawnParticles(bubble.x, bubble.y, color);
          setScore(s => s + 1);

          // Logic to remove/regen
          bubble.state = BubbleState.POPPED;
          regenerateBubble(bubble.id);
        }
      }

      // Animation Logic
      if (bubble.state === BubbleState.GROWING) {
        bubble.scale += (1 - bubble.scale) * 0.1;
        if (bubble.scale > 0.99) {
          bubble.scale = 1;
          bubble.state = BubbleState.IDLE;
        }
      }

      // Render Bubble
      bubble.radius = bubble.targetRadius * bubble.scale;
      
      ctx.beginPath();
      ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
      
      // Gradient Fill
      const gradient = ctx.createRadialGradient(
        bubble.x - bubble.radius * 0.3, 
        bubble.y - bubble.radius * 0.3, 
        bubble.radius * 0.1, 
        bubble.x, 
        bubble.y, 
        bubble.radius
      );
      
      if (bubble.type === BubbleType.GOLDEN) {
        // Golden Pulse Animation
        const pulse = Math.sin(frameCountRef.current * 0.1) * 0.2 + 1; // 0.8 to 1.2
        
        gradient.addColorStop(0, 'rgba(255, 255, 200, 0.9)');
        gradient.addColorStop(0.5, 'rgba(255, 215, 0, 0.6)');
        gradient.addColorStop(1, 'rgba(218, 165, 32, 0.3)');
        ctx.strokeStyle = `rgba(255, 215, 0, ${pulse * 0.8})`;
        ctx.shadowColor = 'rgba(255, 215, 0, 0.5)';
        ctx.shadowBlur = 10 * pulse;
      } else {
        gradient.addColorStop(0, `hsla(${bubble.hue}, 90%, 95%, 0.8)`);
        gradient.addColorStop(0.6, `hsla(${bubble.hue}, 70%, 70%, 0.4)`);
        gradient.addColorStop(1, `hsla(${bubble.hue}, 70%, 60%, 0.1)`);
        ctx.strokeStyle = `hsla(${bubble.hue}, 70%, 80%, 0.5)`;
        ctx.shadowBlur = 0;
      }

      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.stroke();

      // Shine reflection
      ctx.shadowBlur = 0; // Reset shadow for shine
      ctx.beginPath();
      ctx.arc(bubble.x - bubble.radius * 0.4, bubble.y - bubble.radius * 0.4, bubble.radius * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.fill();
    });

    // --- Update & Draw Particles ---
    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
      const p = particlesRef.current[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.05;

      if (p.life <= 0) {
        particlesRef.current.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5 * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    if (isStarted) {
      requestRef.current = requestAnimationFrame(update);
    }
  };

  useEffect(() => {
    if (isStarted) {
      requestRef.current = requestAnimationFrame(update);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isStarted, handLandmarks]);

  return (
    <>
      <canvas 
        ref={canvasRef} 
        className="absolute top-0 left-0 w-full h-full cursor-none z-10"
      />
      <div className="absolute top-4 left-4 z-20 pointer-events-none">
        <div className="flex flex-col items-start gap-1">
          <div className="text-sm font-bold text-gray-500 font-korean bg-white/40 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm">
            Zen Level {level}
          </div>
          <div className="text-2xl font-bold text-gray-700 font-korean bg-white/40 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm">
            Pop Score: {score}
          </div>
        </div>
      </div>
    </>
  );
};

export default GameCanvas;
