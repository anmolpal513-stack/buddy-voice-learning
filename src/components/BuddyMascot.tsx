import { useState } from 'react';
import { BUDDY_ASSETS } from '../config/buddyAssets';
import type { BuddyExpression } from '../types/app';

interface BuddyMascotProps {
  expression: BuddyExpression;
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
  isSpeaking?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-24 h-24',
  md: 'w-36 h-36 sm:w-44 sm:h-44',
  lg: 'w-44 h-44 sm:w-52 sm:h-52',
};

const BACKDROP_TINTS: Record<BuddyExpression, string> = {
  welcome: 'bg-gradient-to-b from-[#FAF5E8] to-[#F3ECDC]',
  listening: 'bg-gradient-to-b from-[#E8F6FE] to-[#D8EFFD]',
  thinking: 'bg-gradient-to-b from-[#F1EBFE] to-[#E6DDFD]',
  celebrating: 'bg-gradient-to-b from-[#FEF6D8] to-[#FDEBB2]',
};

export function BuddyMascot({
  expression,
  size = 'lg',
  animate = true,
  isSpeaking = false,
  className = '',
}: BuddyMascotProps) {
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const asset = BUDDY_ASSETS[expression];
  const imageFailed = Boolean(failedSrcs[asset.src]);

  return (
    <div
      data-testid="buddy-mascot"
      data-expression={expression}
      className={`relative inline-flex items-center justify-center rounded-full ${BACKDROP_TINTS[expression]} ${SIZE_CLASSES[size]} shadow-[0_12px_28px_rgba(36,30,56,0.08)] transition-colors duration-200 select-none ${className}`}
    >
      {isSpeaking && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 rounded-full border-2 border-[#6E4CF2]/35 transition-opacity duration-200"
        />
      )}

      <div className="relative w-full h-full rounded-full overflow-hidden flex items-center justify-center p-2">
        <div
          className={`relative flex items-center justify-center w-full h-full ${
            animate ? 'animate-buddy-gentle' : ''
          }`}
        >
          {imageFailed ? (
            <span
              role="img"
              aria-label={asset.alt}
              className="text-6xl sm:text-7xl leading-none"
            >
              {asset.fallbackEmoji}
            </span>
          ) : (
            <img
              key={asset.src}
              src={asset.src}
              alt={asset.alt}
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedSrcs((prev) => ({ ...prev, [asset.src]: true }))
              }
              className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(36,30,56,0.12)]"
            />
          )}
        </div>
      </div>
    </div>
  );
}
