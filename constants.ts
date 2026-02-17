export const BUBBLE_RADIUS_BASE = 40;
export const BUBBLE_SPACING = 10;
export const POP_ANIMATION_DURATION = 15; // frames
export const GROW_ANIMATION_SPEED = 0.05;
export const GOLDEN_BUBBLE_CHANCE = 0.03; // Reduced to 3% to make popups feel more special and less intrusive
export const REGEN_DELAY_MS = 2000;

export const THEMES = {
  MORNING: {
    bgStart: '#eff6ff', // blue-50
    bgEnd: '#fdf2f8',   // pink-50
    bubbleBaseHue: 200,
  },
  EVENING: {
    bgStart: '#c7d2fe', // indigo-200
    bgEnd: '#ddd6fe',   // violet-200
    bubbleBaseHue: 260,
  }
};
