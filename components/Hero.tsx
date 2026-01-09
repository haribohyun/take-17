import React from 'react';
import { MapPin, DollarSign, Music, List } from 'lucide-react';

interface HeroProps {
  dateText?: string;
  messageText?: string;
}

const Hero: React.FC<HeroProps> = ({ dateText = "2026 . 02 . 14 . sat", messageText = "" }) => {

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="relative flex flex-col justify-center items-center w-full min-h-screen py-10 px-6 text-center pointer-events-none overflow-hidden">
      
      {/* 
        Center Group: Main Content
        Pushed up slightly to make room for the large player at the bottom 
      */}
      <div className="flex flex-col items-center gap-6 z-20 transform -translate-y-24 md:-translate-y-20 pointer-events-auto">
        
        {/* Top Tagline */}
        <h2 className="text-[10px] md:text-xs font-medium tracking-[0.3em] uppercase text-[#1A1A1A]/80 leading-relaxed animate-fade-in-down">
          come back 2026
        </h2>

        {/* Center Title - Thinner weight (font-medium instead of font-bold) and reduced sizes */}
        <h1 className="zh-serif text-5xl md:text-7xl lg:text-8xl tracking-tighter select-none text-[#C85E53] drop-shadow-sm font-medium">
          赤玉春
        </h1>

        {/* Date & Easter Egg Message Area */}
        <div className="relative flex flex-col items-center">
            {/* Static Date Text */}
            <p className="text-[10px] md:text-xs font-medium tracking-[0.3em] uppercase text-center text-[#1A1A1A]/80 transition-all duration-300">
            {dateText}
            </p>
            
            {/* Dynamic Easter Egg Message */}
            <p className="absolute top-full mt-4 text-[10px] md:text-xs font-medium tracking-widest text-[#C85E53] whitespace-nowrap animate-pulse drop-shadow-sm">
                {messageText}
            </p>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="absolute bottom-[360px] md:bottom-[380px] w-full hidden md:flex justify-center z-10 pointer-events-auto">
        <div className="flex flex-row items-center justify-center gap-20 w-full max-w-none mx-auto">
          
          <button 
            onClick={() => scrollToSection('location-card')}
            className="group flex items-center gap-3 bg-transparent p-1 focus:outline-none justify-center text-[#1A1A1A]/60 hover:text-[#1A1A1A] transition-colors"
          >
            <MapPin className="w-4 h-4 transition-all duration-300 ease-out group-hover:-translate-y-0.5 group-hover:text-[#C85E53]" strokeWidth={1.5} />
            <div className="relative">
              <span className="text-xs font-medium tracking-[0.2em] uppercase transition-colors group-hover:text-[#C85E53]">
                Location
              </span>
              <span className="absolute -bottom-1 left-0 w-0 h-[0.5px] bg-[#C85E53] transition-all duration-300 ease-out group-hover:w-full"></span>
            </div>
          </button>

          <button 
            onClick={() => scrollToSection('reserve-card')}
            className="group flex items-center gap-3 bg-transparent p-1 focus:outline-none justify-center text-[#1A1A1A]/60 hover:text-[#1A1A1A] transition-colors"
          >
            <DollarSign className="w-4 h-4 transition-all duration-300 ease-out group-hover:-translate-y-0.5 group-hover:text-[#C85E53]" strokeWidth={1.5} />
            <div className="relative">
              <span className="text-xs font-medium tracking-[0.2em] uppercase transition-colors group-hover:text-[#C85E53]">
                Reserve
              </span>
              <span className="absolute -bottom-1 left-0 w-0 h-[0.5px] bg-[#C85E53] transition-all duration-300 ease-out group-hover:w-full"></span>
            </div>
          </button>

          <button 
            onClick={() => scrollToSection('members-card')}
            className="group flex items-center gap-3 bg-transparent p-1 focus:outline-none justify-center text-[#1A1A1A]/60 hover:text-[#1A1A1A] transition-colors"
          >
            <Music className="w-4 h-4 transition-all duration-300 ease-out group-hover:-translate-y-0.5 group-hover:text-[#C85E53]" strokeWidth={1.5} />
            <div className="relative">
              <span className="text-xs font-medium tracking-[0.2em] uppercase transition-colors group-hover:text-[#C85E53]">
                Member
              </span>
              <span className="absolute -bottom-1 left-0 w-0 h-[0.5px] bg-[#C85E53] transition-all duration-300 ease-out group-hover:w-full"></span>
            </div>
          </button>

          <button 
            onClick={() => scrollToSection('playlist-card')}
            className="group flex items-center gap-3 bg-transparent p-1 focus:outline-none justify-center text-[#1A1A1A]/60 hover:text-[#1A1A1A] transition-colors"
          >
            <List className="w-4 h-4 transition-all duration-300 ease-out group-hover:-translate-y-0.5 group-hover:text-[#C85E53]" strokeWidth={1.5} />
            <div className="relative">
              <span className="text-xs font-medium tracking-[0.2em] uppercase transition-colors group-hover:text-[#C85E53]">
                List
              </span>
              <span className="absolute -bottom-1 left-0 w-0 h-[0.5px] bg-[#C85E53] transition-all duration-300 ease-out group-hover:w-full"></span>
            </div>
          </button>

        </div>
      </div>
    </div>
  );
};

export default Hero;