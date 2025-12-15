import { cn } from '@/lib/utils';

interface SpotifyLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const SpotifyLogo = ({ className, size = 'md', showText = true }: SpotifyLogoProps) => {
  const sizes = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-16 w-16',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className={cn('relative', sizes[size])}>
        {/* Spotify-style circle with sound waves */}
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <circle cx="50" cy="50" r="48" fill="url(#spotifyGradient)" />
          {/* Sound wave curves */}
          <path
            d="M25 65 Q50 55 75 65"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M30 50 Q50 42 70 50"
            stroke="white"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M35 36 Q50 30 65 36"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <defs>
            <linearGradient id="spotifyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1DB954" />
              <stop offset="100%" stopColor="#1ed760" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      {showText && (
        <span className={cn('font-bold text-white', textSizes[size])}>
          Spotify Clone
        </span>
      )}
    </div>
  );
};
