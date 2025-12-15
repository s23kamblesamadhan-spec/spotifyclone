import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [isAnimating, setIsAnimating] = useState(false);

  const handleToggle = () => {
    setIsAnimating(true);
    toggleTheme();
    
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    toast({
      title: newTheme === 'dark' ? '🌙 Dark mode enabled' : '☀️ Light mode enabled',
      description: newTheme === 'dark' 
        ? 'Easier on the eyes at night' 
        : 'Bright and clear for daytime',
    });

    setTimeout(() => setIsAnimating(false), 300);
  };

  return (
    <button
      onClick={handleToggle}
      className={`
        relative w-9 h-9 rounded-full flex items-center justify-center 
        bg-secondary hover:bg-secondary/80
        transition-all duration-300 overflow-hidden
        ${isAnimating ? 'scale-110' : 'scale-100'}
      `}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      <div className={`absolute transition-all duration-300 ${
        theme === 'dark' 
          ? 'opacity-100 rotate-0 scale-100' 
          : 'opacity-0 rotate-90 scale-50'
      }`}>
        <Sun className="h-4 w-4 text-yellow-400" />
      </div>
      <div className={`absolute transition-all duration-300 ${
        theme === 'light' 
          ? 'opacity-100 rotate-0 scale-100' 
          : 'opacity-0 -rotate-90 scale-50'
      }`}>
        <Moon className="h-4 w-4 text-blue-400" />
      </div>
    </button>
  );
};
