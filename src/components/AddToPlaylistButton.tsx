/**
 * AddToPlaylistButton Component
 * 
 * A reusable button component that opens the Add to Playlist modal.
 * Can be used in:
 * - Search results
 * - Song cards
 * - Player controls
 * - Any song list
 * 
 * Features:
 * - Multiple size variants
 * - Icon-only or with text
 * - Tooltip support
 * - Accessible
 */

import { useState } from 'react';
import { ListPlus } from 'lucide-react';
import { Button } from './ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';
import { AddToPlaylistModal } from './AddToPlaylistModal';
import { Song } from '@/lib/youtube';

interface AddToPlaylistButtonProps {
  song: Song;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'icon' | 'text' | 'full';
  className?: string;
  showTooltip?: boolean;
}

export const AddToPlaylistButton = ({
  song,
  size = 'md',
  variant = 'icon',
  className = '',
  showTooltip = true,
}: AddToPlaylistButtonProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Size configurations
  const sizeConfig = {
    sm: {
      button: 'h-7 w-7',
      icon: 'h-3.5 w-3.5',
      text: 'text-xs',
    },
    md: {
      button: 'h-8 w-8',
      icon: 'h-4 w-4',
      text: 'text-sm',
    },
    lg: {
      button: 'h-10 w-10',
      icon: 'h-5 w-5',
      text: 'text-base',
    },
  };

  const config = sizeConfig[size];

  // Handle button click - prevent event propagation
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering parent click handlers (like playing the song)
    setIsModalOpen(true);
  };

  // Render icon-only button
  if (variant === 'icon') {
    const button = (
      <Button
        variant="ghost"
        size="icon"
        onClick={handleClick}
        className={`${config.button} text-muted-foreground hover:text-foreground hover:bg-secondary/80 ${className}`}
        aria-label="Add to playlist"
      >
        <ListPlus className={config.icon} />
      </Button>
    );

    if (showTooltip) {
      return (
        <>
          <Tooltip>
            <TooltipTrigger asChild>{button}</TooltipTrigger>
            <TooltipContent>
              <p>Add to playlist</p>
            </TooltipContent>
          </Tooltip>
          <AddToPlaylistModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            song={song}
          />
        </>
      );
    }

    return (
      <>
        {button}
        <AddToPlaylistModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          song={song}
        />
      </>
    );
  }

  // Render text button
  if (variant === 'text') {
    return (
      <>
        <Button
          variant="ghost"
          onClick={handleClick}
          className={`${config.text} text-muted-foreground hover:text-foreground ${className}`}
        >
          <ListPlus className={`${config.icon} mr-1`} />
          Add to Playlist
        </Button>
        <AddToPlaylistModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          song={song}
        />
      </>
    );
  }

  // Render full button (with background)
  return (
    <>
      <Button
        onClick={handleClick}
        className={`bg-secondary hover:bg-secondary/80 text-foreground ${config.text} ${className}`}
      >
        <ListPlus className={`${config.icon} mr-2`} />
        Add to Playlist
      </Button>
      <AddToPlaylistModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        song={song}
      />
    </>
  );
};

export default AddToPlaylistButton;
