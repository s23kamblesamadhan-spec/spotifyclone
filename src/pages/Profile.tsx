import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
  User,
  Mail,
  Calendar,
  Music,
  Heart,
  Clock,
  Edit2,
  Save,
  X,
  Camera,
  Crown,
  Settings,
  LogOut,
} from 'lucide-react';

interface UserStats {
  favoritesCount: number;
  recentlyPlayedCount: number;
  playlistsCount: number;
}

interface ProfileData {
  displayName: string;
  avatarUrl: string;
}

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState<UserStats>({
    favoritesCount: 0,
    recentlyPlayedCount: 0,
    playlistsCount: 0,
  });
  const [profile, setProfile] = useState<ProfileData>({
    displayName: '',
    avatarUrl: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ displayName: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      loadProfile();
      loadStats();
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('profiles')
        .select('display_name, avatar_url')
        .eq('id', user.id)
        .single();

      if (data) {
        setProfile({
          displayName: data.display_name || user.email?.split('@')[0] || 'User',
          avatarUrl: data.avatar_url || '',
        });
        setEditForm({ displayName: data.display_name || '' });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    if (!user) return;

    try {
      // Get favorites count
      const { count: favCount } = await supabase
        .from('favorites')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      // Get recently played count (unique songs)
      const { data: recentData } = await supabase
        .from('recently_played')
        .select('video_id')
        .eq('user_id', user.id);
      
      const uniqueRecent = new Set(recentData?.map(r => r.video_id) || []);

      // Get playlists count
      const { count: playlistCount } = await supabase
        .from('playlists')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      setStats({
        favoritesCount: favCount || 0,
        recentlyPlayedCount: uniqueRecent.size,
        playlistsCount: playlistCount || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    if (!editForm.displayName.trim()) {
      toast({
        title: 'Error',
        description: 'Display name cannot be empty',
        variant: 'destructive',
      });
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ display_name: editForm.displayName.trim() })
        .eq('id', user.id);

      if (error) throw error;

      setProfile(prev => ({ ...prev, displayName: editForm.displayName.trim() }));
      setIsEditing(false);
      toast({ title: 'Profile updated!' });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (!user) return null;

  return (
    <Layout>
      <div className="p-6 max-w-4xl mx-auto">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-center md:items-end gap-6 mb-8 pb-8 border-b border-border">
          {/* Avatar */}
          <div className="relative group">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 flex items-center justify-center text-white text-4xl md:text-5xl font-bold shadow-2xl">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                getInitials(profile.displayName)
              )}
            </div>
            <button className="absolute bottom-0 right-0 w-10 h-10 bg-card border border-border rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>

          {/* Profile Info */}
          <div className="flex-1 text-center md:text-left">
            <p className="text-sm text-muted-foreground mb-1">Profile</p>
            
            {isEditing ? (
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <Input
                  value={editForm.displayName}
                  onChange={(e) => setEditForm({ displayName: e.target.value })}
                  className="max-w-xs bg-secondary border-border"
                  placeholder="Display name"
                  autoFocus
                />
                <Button
                  size="icon"
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="bg-[#1DB954] hover:bg-[#1ed760] text-black"
                >
                  <Save className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => {
                    setIsEditing(false);
                    setEditForm({ displayName: profile.displayName });
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <h1 className="text-4xl md:text-5xl font-bold text-foreground">
                  {profile.displayName}
                </h1>
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-2 text-muted-foreground hover:text-foreground transition"
                >
                  <Edit2 className="h-5 w-5" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-4 mt-3 justify-center md:justify-start text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Mail className="h-4 w-4" />
                {user.email}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Joined {formatDate(user.created_at || new Date().toISOString())}
              </span>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card className="bg-card border-border">
            <CardContent className="p-6 text-center">
              <Heart className="h-8 w-8 text-[#1DB954] mx-auto mb-2" />
              <p className="text-3xl font-bold text-foreground">{stats.favoritesCount}</p>
              <p className="text-sm text-muted-foreground">Liked Songs</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-6 text-center">
              <Clock className="h-8 w-8 text-purple-500 mx-auto mb-2" />
              <p className="text-3xl font-bold text-foreground">{stats.recentlyPlayedCount}</p>
              <p className="text-sm text-muted-foreground">Songs Played</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-6 text-center">
              <Music className="h-8 w-8 text-blue-500 mx-auto mb-2" />
              <p className="text-3xl font-bold text-foreground">{stats.playlistsCount}</p>
              <p className="text-sm text-muted-foreground">Playlists</p>
            </CardContent>
          </Card>
        </div>

        {/* Account Section */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-foreground">Account</h2>
          
          <Card className="bg-card border-border">
            <CardContent className="p-0">
              {/* Premium Status */}
              <div className="flex items-center justify-between p-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                    <Crown className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Free Plan</p>
                    <p className="text-sm text-muted-foreground">Upgrade for ad-free music</p>
                  </div>
                </div>
                <Button className="bg-[#1DB954] hover:bg-[#1ed760] text-black rounded-full">
                  Upgrade
                </Button>
              </div>

              {/* Settings */}
              <button className="flex items-center justify-between w-full p-4 border-b border-border hover:bg-secondary/50 transition">
                <div className="flex items-center gap-3">
                  <Settings className="h-5 w-5 text-muted-foreground" />
                  <span className="text-foreground">Settings</span>
                </div>
                <span className="text-muted-foreground">→</span>
              </button>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="flex items-center justify-between w-full p-4 hover:bg-secondary/50 transition text-red-400"
              >
                <div className="flex items-center gap-3">
                  <LogOut className="h-5 w-5" />
                  <span>Log out</span>
                </div>
              </button>
            </CardContent>
          </Card>
        </div>

        {/* App Info */}
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>Spotify Clone v1.0</p>
          <p className="mt-1">Made with ❤️ for demo purposes</p>
        </div>
      </div>
    </Layout>
  );
}
