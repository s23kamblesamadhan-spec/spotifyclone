import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  Search,
  Heart,
  Crown,
  HelpCircle,
  Download,
  Smartphone,
  LogOut,
  Users,
  Clock,
  ListMusic,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Player } from './Player';
import { Button } from './ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { SpotifyLogo } from './SpotifyLogo';
import { ThemeToggle } from './ThemeToggle';
import { OfflineIndicator, OfflineBanner } from './OfflineIndicator';

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const navItems = [
    { icon: Home, label: 'Home', path: '/app' },
    { icon: Search, label: 'Search', path: '/search' },
    { icon: Heart, label: 'Favorites', path: '/favorites' },
    { icon: ListMusic, label: 'Playlists', path: '/playlists' },
    { icon: Clock, label: 'Recently Played', path: '/recently-played' },
    { icon: Users, label: 'Community', path: '/community' },
    { icon: Download, label: 'Downloads', path: '/downloads' },
  ];

  return (
    <div className="flex h-screen flex-col bg-background transition-colors duration-300">
      {/* Offline Banner */}
      <OfflineBanner />
      
      {/* Top Bar */}
      <header className="flex items-center justify-between bg-card/80 backdrop-blur-md px-6 py-3 sticky top-0 z-50 border-b border-border transition-colors duration-300">
        <Link to="/app" className="flex items-center gap-2">
          <SpotifyLogo size="sm" />
        </Link>

        {/* Right Section - Nav Links + User */}
        <div className="flex items-center gap-6">
          {/* Offline Indicator */}
          <OfflineIndicator />
          
          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-5">
            <Link
              to="/premium"
              className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition text-sm font-medium"
            >
              <Crown className="h-4 w-4 text-yellow-500" />
              Premium
            </Link>
            <Link
              to="/support"
              className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition text-sm font-medium"
            >
              <HelpCircle className="h-4 w-4" />
              Support
            </Link>
            <Link
              to="/download"
              className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition text-sm font-medium"
            >
              <Download className="h-4 w-4" />
              Download
            </Link>
            <Link
              to="/download"
              className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition text-sm font-medium"
            >
              <Smartphone className="h-4 w-4" />
              Install App
            </Link>
          </div>

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* User Section */}
          {user && (
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-9 h-9 bg-[#1DB954] hover:bg-[#1ed760] rounded-full flex items-center justify-center transition text-black font-bold text-sm uppercase"
              >
                {user.email?.charAt(0) || 'U'}
              </button>

              {/* Dropdown Menu */}
              {showUserMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                  <div className="absolute right-0 top-full mt-2 w-48 bg-popover rounded-lg shadow-xl border border-border py-1 z-50 transition-colors duration-300">
                    <Link
                      to="/profile"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted w-full transition-colors"
                    >
                      <Users className="h-4 w-4" />
                      Profile
                    </Link>
                    <Link
                      to="/playlists"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted w-full transition-colors"
                    >
                      <Heart className="h-4 w-4" />
                      Your Playlists
                    </Link>
                    <div className="border-t border-border my-1" />
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        handleLogout();
                      }}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-muted w-full transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Log out
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 p-2 flex flex-col gap-2">
          {/* Main Navigation Card */}
          <div className="bg-card rounded-lg p-4 shadow-sm transition-colors duration-300">
            <nav className="space-y-1">
              {navItems.map(({ icon: Icon, label, path }) => (
                <Link key={path} to={path}>
                  <div
                    className={`flex items-center gap-4 px-3 py-3 rounded-md transition-colors duration-200 ${
                      location.pathname === path
                        ? 'bg-secondary text-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                    <span className="font-semibold">{label}</span>
                  </div>
                </Link>
              ))}
            </nav>
          </div>

          {/* Premium Banner */}
          <div className="bg-card rounded-lg p-4 flex-1 shadow-sm transition-colors duration-300">
            <div className="bg-gradient-to-br from-[#1DB954] via-emerald-600 to-teal-700 rounded-lg p-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
              <div className="relative">
                <Crown className="h-6 w-6 text-yellow-300 mb-2" />
                <p className="text-sm font-bold text-white mb-1">Go Premium</p>
                <p className="text-xs text-white/80 mb-3">Unlimited skips & downloads</p>
                <Link to="/premium">
                  <Button
                    size="sm"
                    className="w-full bg-white text-black hover:bg-zinc-100 rounded-full text-xs font-bold"
                  >
                    Explore Plans
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto bg-card rounded-lg m-2 ml-0 transition-colors duration-300">{children}</main>
      </div>

      {/* Player */}
      <Player />
    </div>
  );
};
