import React, { useEffect, useState } from 'react';
import { Star, MoreHorizontal, SkipBack, Play, SkipForward } from 'lucide-react';

interface UnicornBackgroundProps {
  onStarClick?: () => void;
  onMoreClick?: () => void;
  onPlayClick?: () => void;
  onPrevClick?: () => void;
  onNextClick?: () => void;
}

// Helper Component for the Flash Effect
const FlashButton = ({ 
    onClick, 
    children, 
    className = "",
    ariaLabel
  }: { 
    onClick?: () => void, 
    children?: React.ReactNode, 
    className?: string,
    ariaLabel?: string
  }) => {
    const [active, setActive] = useState(false);
  
    const handleClick = () => {
      if (onClick) onClick();
      
      // Reset logic to allow re-triggering if clicked fast
      setActive(false);
      setTimeout(() => setActive(true), 0);
      
      // Fade out timer (200ms hold then fade)
      setTimeout(() => setActive(false), 200); 
    };
  
    return (
      <button
        onClick={handleClick}
        aria-label={ariaLabel}
        className={`
          relative flex items-center justify-center rounded-full text-[#1A1A1A]
          active:scale-95
          ${className}
          ${active 
            ? 'transition-none bg-[#1A1A1A]/10 backdrop-blur-md' // Instant On
            : 'transition-all duration-700 ease-out bg-transparent' // Slow fade Off
          }
        `}
      >
        {children}
      </button>
    );
  };

const UnicornBackground: React.FC<UnicornBackgroundProps> = ({ 
  onStarClick, 
  onMoreClick,
  onPlayClick,
  onPrevClick,
  onNextClick 
}) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const winHeight = window.innerHeight;
      const progress = Math.min(scrollY / (winHeight * 1.5), 1);
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const playerOpacity = Math.max(0, 1 - scrollProgress * 3.5);
  const textureOpacity = Math.max(0, 1 - scrollProgress * 1.2);

  return (
    <div className="fixed inset-0 z-0 w-full h-full bg-[#F2EFE7] overflow-hidden pointer-events-none">
      
      {/* Texture Layer */}
      <div 
        className="absolute inset-0 pointer-events-none mix-blend-multiply"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.6' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.5'/%3E%3C/svg%3E")`,
          backgroundSize: '120px 120px',
          filter: 'contrast(140%) brightness(100%)',
          maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 100%)',
          opacity: textureOpacity * 0.4
        }}
      />

      {/* Apple Music Style Player UI */}
      <div 
        className={`absolute bottom-0 w-full px-6 pb-12 pt-12 md:pb-16 bg-gradient-to-t from-[#F2EFE7] via-[#F2EFE7]/80 to-transparent transition-opacity duration-300 ${playerOpacity <= 0.05 ? 'pointer-events-none' : 'pointer-events-auto'}`}
        style={{ opacity: playerOpacity }}
      >
        <div className="max-w-xl mx-auto w-full flex flex-col gap-6 md:gap-8">
            
            <div className="flex items-end justify-between px-1">
                <div className="flex flex-col gap-1">
                    <span className="text-xl font-bold text-[#1A1A1A] tracking-tight">VOL. 2</span>
                    <span className="text-[#1A1A1A]/80 text-lg font-medium min-h-[28px] transition-all">
                      赤玉春
                    </span>
                </div>
                
                <div className="flex items-center gap-4 mb-1">
                   <FlashButton onClick={onStarClick} className="w-10 h-10" ariaLabel="Star">
                      <Star className="w-5 h-5 fill-current" />
                   </FlashButton>
                   
                   <FlashButton onClick={onMoreClick} className="w-10 h-10" ariaLabel="More">
                      <MoreHorizontal className="w-5 h-5" />
                   </FlashButton>
                </div>
            </div>

            <div className="w-full flex flex-col gap-3">
                <div className="w-full h-1.5 bg-[#1A1A1A]/10 rounded-full relative cursor-pointer group">
                    <div className="absolute left-0 top-0 bottom-0 w-[35%] bg-[#1A1A1A] rounded-full group-hover:bg-[#C85E53] transition-colors"></div>
                </div>
                
                <div className="flex items-center justify-between text-[11px] md:text-xs font-medium text-[#1A1A1A]/50 font-mono px-0.5">
                    <span>0:56</span>
                    <span>-2:29</span>
                </div>
            </div>

            <div className="flex items-center justify-center gap-8 md:gap-12">
                {/* Skip Back (Members) */}
                <FlashButton className="p-3" ariaLabel="Previous" onClick={onPrevClick}>
                    <SkipBack className="w-10 h-10 md:w-12 md:h-12 fill-current" />
                </FlashButton>
                
                {/* Play Button (Reservation) */}
                <FlashButton className="p-4" ariaLabel="Play" onClick={onPlayClick}>
                     <Play className="w-16 h-16 md:w-20 md:h-20 fill-current translate-x-1" />
                </FlashButton>

                {/* Skip Forward (Playlist) */}
                <FlashButton className="p-3" ariaLabel="Next" onClick={onNextClick}>
                    <SkipForward className="w-10 h-10 md:w-12 md:h-12 fill-current" />
                </FlashButton>
            </div>
        </div>
      </div>

      <div 
        className="absolute inset-0 bg-white transition-opacity duration-100 ease-linear pointer-events-none"
        style={{
          opacity: Math.max(0, -0.1 + (scrollProgress * 1.1))
        }}
      />
    </div>
  );
};

export default UnicornBackground;