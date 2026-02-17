export enum BubbleState {
  IDLE,
  POPPING,
  GROWING,
  POPPED
}

export enum BubbleType {
  NORMAL,
  GOLDEN
}

export interface Bubble {
  id: string;
  x: number;
  y: number;
  radius: number;
  targetRadius: number;
  state: BubbleState;
  type: BubbleType;
  hue: number;
  scale: number;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export interface HealingContent {
  koreanWord: string;
  pronunciation: string;
  englishMeaning: string;
  healingQuote: string;
}

export interface HandLandmark {
  x: number;
  y: number;
  z?: number;
}
