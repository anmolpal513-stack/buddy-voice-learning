import type { BuddyExpression } from '../types/app';

export interface BuddyExpressionAsset {
  expression: BuddyExpression;
  label: string;
  alt: string;
  src: string;
  fallbackEmoji: string;
}

/**
 * Uploaded Buddy red panda expression assets.
 * Swapped cleanly by state: welcome, listening, thinking, celebrating.
 */
export const BUDDY_ASSETS: Record<BuddyExpression, BuddyExpressionAsset> = {
  welcome: {
    expression: 'welcome',
    label: 'Welcome',
    alt: 'Buddy the friendly red panda waving hello in a soft violet scarf',
    src: '/assets/buddy/buddy-welcome.png',
    fallbackEmoji: '🦊',
  },
  listening: {
    expression: 'listening',
    label: 'Listening',
    alt: 'Buddy the red panda holding a paw up attentively while listening',
    src: '/assets/buddy/buddy-listening.png',
    fallbackEmoji: '🎧',
  },
  thinking: {
    expression: 'thinking',
    label: 'Thinking',
    alt: 'Buddy the red panda resting a paw on his chin while thinking',
    src: '/assets/buddy/buddy-thinking.png',
    fallbackEmoji: '🤔',
  },
  celebrating: {
    expression: 'celebrating',
    label: 'Celebrating',
    alt: 'Buddy the red panda jumping joyfully with a bright golden star',
    src: '/assets/buddy/buddy-celebrating.png',
    fallbackEmoji: '🌟',
  },
};

export const BUDDY_EXPRESSION_ORDER: BuddyExpression[] = [
  'welcome',
  'listening',
  'thinking',
  'celebrating',
];
