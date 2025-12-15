import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import {
  Music,
  Users,
  ArrowLeft,
  X,
  Check,
  Loader2,
  Image,
  Lock,
  Globe,
  ChevronRight,
  UserPlus,
  Mail,
  Copy,
  Share2,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type CreateType = 'playlist' | 'collaborative' | 'blend' | null;
type Step = 'select' | 'details' | 'invite' | 'success';

interface PlaylistForm {
  name: string;
  description: string;
  isPublic: boolean;
  coverImage: string | null;
}

interface InviteFriend {
  email: string;
  name: string;
  status: 'pending' | 'sent' | 'accepted';
}

interface FormErrors {
  name?: string;
  description?: string;
  email?: string;
  friends?: string;
}

export default function Create() {
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [createType, setCreateType] = useState<CreateType>(null);
  const [step, setStep] = useState<Step>('select');
  const [loading, setLoading] = useState(false);
  const [playlistForm, setPlaylistForm] = useState<PlaylistForm>({
    name: '',
    description: '',
    isPublic: true,
    coverImage: null,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitedFriends, setInvitedFriends] = useState<InviteFriend[]>([]);
  const [createdPlaylist, setCreatedPlaylist] = useState<{ id: string; name: string; inviteLink: string } | null>(null);

  const createOptions = [
    {
      type: 'playlist' as CreateType,
      icon: Music,
      title: 'Playlist',
      description: 'Create a playlist with songs or episodes',
    },
    {
      type: 'collaborative' as CreateType,
      icon: Users,
      title: 'Collaborative playlist',
      description: 'Create a playlist together with friends',
    },
    {
      type: 'blend' as CreateType,
      icon: ({ className }: { className?: string }) => (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <circle cx="9" cy="12" r="6" fillOpacity="0.6" />
          <circle cx="15" cy="12" r="6" fillOpacity="0.6" />
        </svg>
      ),
      title: 'Blend',
      description: "Combine your friends' tastes into a playlist",
    },
  ];

  const validatePlaylistForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!playlistForm.name.trim()) {
      newErrors.name = 'Playlist name is required';
    } else if (playlistForm.name.length < 1) {
      newErrors.name = 'Name must be at least 1 character';
    } else if (playlistForm.name.length > 100) {
      newErrors.name = 'Name must be less than 100 characters';
    }

    if (playlistForm.description.length > 300) {
      newErrors.description = 'Description must be less than 300 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSelectType = (type: CreateType) => {
    setCreateType(type);
    setStep('details');
  };

  const handleAddFriend = () => {
    if (!inviteEmail.trim()) {
      setErrors({ ...errors, email: 'Email is required' });
      return;
    }

    if (!validateEmail(inviteEmail)) {
      setErrors({ ...errors, email: 'Please enter a valid email' });
      return;
    }

    if (invitedFriends.some(f => f.email === inviteEmail)) {
      setErrors({ ...errors, email: 'This email is already added' });
      return;
    }

    if (invitedFriends.length >= 10) {
      setErrors({ ...errors, email: 'Maximum 10 friends allowed' });
      return;
    }

    setInvitedFriends([
      ...invitedFriends,
      {
        email: inviteEmail,
        name: inviteEmail.split('@')[0],
        status: 'pending',
      },
    ]);
    setInviteEmail('');
    setErrors({ ...errors, email: undefined });
  };

  const handleRemoveFriend = (email: string) => {
    setInvitedFriends(invitedFriends.filter(f => f.email !== email));
  };

  const handleCreatePlaylist = async () => {
    if (!validatePlaylistForm()) return;

    setLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    const playlistId = Math.random().toString(36).substring(2, 10);
    
    setCreatedPlaylist({
      id: playlistId,
      name: playlistForm.name,
      inviteLink: `https://spotify-clone.app/playlist/${playlistId}/invite`,
    });

    if (createType === 'collaborative' || createType === 'blend') {
      setStep('invite');
    } else {
      setStep('success');
      toast({
        title: 'Playlist created! 🎉',
        description: `"${playlistForm.name}" is ready. Start adding songs!`,
      });
    }

    setLoading(false);
  };

  const handleSendInvites = async () => {
    if (createType !== 'playlist' && invitedFriends.length === 0) {
      setErrors({ friends: 'Invite at least one friend' });
      return;
    }

    setLoading(true);

    // Simulate sending invites
    await new Promise(resolve => setTimeout(resolve, 1500));

    setInvitedFriends(invitedFriends.map(f => ({ ...f, status: 'sent' })));
    setStep('success');
    
    toast({
      title: createType === 'blend' ? 'Blend created! 🎵' : 'Invites sent! 📧',
      description: `${invitedFriends.length} friend(s) have been invited.`,
    });

    setLoading(false);
  };

  const handleCopyLink = () => {
    if (createdPlaylist) {
      navigator.clipboard.writeText(createdPlaylist.inviteLink);
      toast({ title: 'Link copied!' });
    }
  };

  const handleGoToPlaylist = () => {
    navigate('/favorites'); // Navigate to a playlist page in real app
  };

  const resetForm = () => {
    setCreateType(null);
    setStep('select');
    setPlaylistForm({ name: '', description: '', isPublic: true, coverImage: null });
    setInvitedFriends([]);
    setInviteEmail('');
    setErrors({});
    setCreatedPlaylist(null);
  };

  // Selection Screen
  if (step === 'select') {
    return (
      <Layout>
        <div className="max-w-xl mx-auto p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Create</h1>
            <p className="text-zinc-400">What do you want to create?</p>
          </div>

          <div className="space-y-3">
            {createOptions.map(option => (
              <button
                key={option.type}
                onClick={() => handleSelectType(option.type)}
                className="w-full bg-zinc-900 hover:bg-zinc-800 rounded-xl p-4 flex items-center gap-4 transition group"
              >
                <div className="w-14 h-14 bg-zinc-800 group-hover:bg-zinc-700 rounded-full flex items-center justify-center">
                  <option.icon className="h-7 w-7 text-zinc-300" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="font-semibold text-white text-lg">{option.title}</h3>
                  <p className="text-zinc-400 text-sm">{option.description}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-zinc-500 group-hover:text-white transition" />
              </button>
            ))}
          </div>

          <div className="mt-8 p-4 bg-zinc-900 rounded-xl">
            <p className="text-zinc-400 text-sm text-center">
              Want playlists made for you?{' '}
              <button className="text-[#1DB954] hover:underline">
                Get personalized mixes
              </button>
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  // Details Screen
  if (step === 'details') {
    return (
      <Layout>
        <div className="max-w-xl mx-auto p-6">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <button
              onClick={() => setStep('select')}
              className="w-10 h-10 bg-zinc-800 hover:bg-zinc-700 rounded-full flex items-center justify-center transition"
            >
              <ArrowLeft className="h-5 w-5 text-white" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white">
                {createType === 'playlist' && 'Create playlist'}
                {createType === 'collaborative' && 'Create collaborative playlist'}
                {createType === 'blend' && 'Create Blend'}
              </h1>
              <p className="text-zinc-400 text-sm">
                {createType === 'blend' 
                  ? 'A playlist that updates daily based on everyone\'s taste'
                  : 'Give your playlist a name'}
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="space-y-6">
            {/* Cover Image */}
            <div className="flex justify-center">
              <button className="w-40 h-40 bg-zinc-800 hover:bg-zinc-700 rounded-lg flex flex-col items-center justify-center gap-2 transition group">
                {playlistForm.coverImage ? (
                  <img src={playlistForm.coverImage} alt="Cover" className="w-full h-full object-cover rounded-lg" />
                ) : (
                  <>
                    <Image className="h-10 w-10 text-zinc-500 group-hover:text-zinc-400" />
                    <span className="text-zinc-500 text-sm group-hover:text-zinc-400">Add cover</span>
                  </>
                )}
              </button>
            </div>

            {/* Name */}
            <div>
              <Label className="text-white font-semibold">Name *</Label>
              <Input
                placeholder={createType === 'blend' ? 'My Blend' : 'My Playlist'}
                value={playlistForm.name}
                onChange={e => {
                  setPlaylistForm({ ...playlistForm, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: undefined });
                }}
                className={`mt-2 bg-zinc-800 border-zinc-700 text-white text-lg py-6 ${errors.name ? 'border-red-500' : ''}`}
                maxLength={100}
              />
              <div className="flex justify-between mt-1">
                {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
                <p className="text-zinc-500 text-xs ml-auto">{playlistForm.name.length}/100</p>
              </div>
            </div>

            {/* Description */}
            {createType !== 'blend' && (
              <div>
                <Label className="text-white font-semibold">Description (optional)</Label>
                <Textarea
                  placeholder="Add an optional description"
                  value={playlistForm.description}
                  onChange={e => {
                    setPlaylistForm({ ...playlistForm, description: e.target.value });
                    if (errors.description) setErrors({ ...errors, description: undefined });
                  }}
                  className={`mt-2 bg-zinc-800 border-zinc-700 text-white resize-none ${errors.description ? 'border-red-500' : ''}`}
                  rows={3}
                  maxLength={300}
                />
                <div className="flex justify-between mt-1">
                  {errors.description && <p className="text-red-500 text-xs">{errors.description}</p>}
                  <p className="text-zinc-500 text-xs ml-auto">{playlistForm.description.length}/300</p>
                </div>
              </div>
            )}

            {/* Privacy Toggle */}
            {createType === 'playlist' && (
              <div className="flex items-center justify-between p-4 bg-zinc-800 rounded-lg">
                <div className="flex items-center gap-3">
                  {playlistForm.isPublic ? (
                    <Globe className="h-5 w-5 text-zinc-400" />
                  ) : (
                    <Lock className="h-5 w-5 text-zinc-400" />
                  )}
                  <div>
                    <p className="text-white font-medium">
                      {playlistForm.isPublic ? 'Public' : 'Private'}
                    </p>
                    <p className="text-zinc-400 text-sm">
                      {playlistForm.isPublic 
                        ? 'Anyone can find and listen' 
                        : 'Only you can see this playlist'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setPlaylistForm({ ...playlistForm, isPublic: !playlistForm.isPublic })}
                  className={`w-12 h-7 rounded-full transition ${
                    playlistForm.isPublic ? 'bg-[#1DB954]' : 'bg-zinc-600'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    playlistForm.isPublic ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            )}

            {/* Create Button */}
            <Button
              onClick={handleCreatePlaylist}
              disabled={loading || !playlistForm.name.trim()}
              className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold py-6 rounded-full text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                createType === 'playlist' ? 'Create' : 'Next'
              )}
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  // Invite Screen (for Collaborative & Blend)
  if (step === 'invite') {
    return (
      <Layout>
        <div className="max-w-xl mx-auto p-6">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <button
              onClick={() => setStep('details')}
              className="w-10 h-10 bg-zinc-800 hover:bg-zinc-700 rounded-full flex items-center justify-center transition"
            >
              <ArrowLeft className="h-5 w-5 text-white" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white">Invite friends</h1>
              <p className="text-zinc-400 text-sm">
                {createType === 'blend' 
                  ? 'Add friends to create your Blend'
                  : 'Invite friends to collaborate'}
              </p>
            </div>
          </div>

          {/* Invite Form */}
          <div className="space-y-6">
            {/* Email Input */}
            <div>
              <Label className="text-white font-semibold">Invite by email</Label>
              <div className="flex gap-2 mt-2">
                <div className="flex-1 relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
                  <Input
                    type="email"
                    placeholder="friend@email.com"
                    value={inviteEmail}
                    onChange={e => {
                      setInviteEmail(e.target.value);
                      if (errors.email) setErrors({ ...errors, email: undefined });
                    }}
                    onKeyDown={e => e.key === 'Enter' && handleAddFriend()}
                    className={`pl-10 bg-zinc-800 border-zinc-700 text-white ${errors.email ? 'border-red-500' : ''}`}
                  />
                </div>
                <Button
                  onClick={handleAddFriend}
                  className="bg-zinc-700 hover:bg-zinc-600 text-white"
                >
                  <UserPlus className="h-5 w-5" />
                </Button>
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Invited Friends List */}
            {invitedFriends.length > 0 && (
              <div>
                <Label className="text-white font-semibold mb-3 block">
                  Invited ({invitedFriends.length}/10)
                </Label>
                <div className="space-y-2">
                  {invitedFriends.map(friend => (
                    <div
                      key={friend.email}
                      className="flex items-center justify-between p-3 bg-zinc-800 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#1DB954] rounded-full flex items-center justify-center text-black font-bold">
                          {friend.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-white font-medium">{friend.name}</p>
                          <p className="text-zinc-400 text-sm">{friend.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {friend.status === 'sent' && (
                          <span className="text-[#1DB954] text-sm flex items-center gap-1">
                            <Check className="h-4 w-4" /> Sent
                          </span>
                        )}
                        <button
                          onClick={() => handleRemoveFriend(friend.email)}
                          className="text-zinc-500 hover:text-red-500 transition"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {errors.friends && (
              <p className="text-red-500 text-sm text-center">{errors.friends}</p>
            )}

            {/* Share Link */}
            {createdPlaylist && (
              <div className="p-4 bg-zinc-800 rounded-lg">
                <p className="text-zinc-400 text-sm mb-2">Or share invite link</p>
                <div className="flex gap-2">
                  <Input
                    value={createdPlaylist.inviteLink}
                    readOnly
                    className="bg-zinc-700 border-zinc-600 text-zinc-300 text-sm"
                  />
                  <Button onClick={handleCopyLink} className="bg-zinc-700 hover:bg-zinc-600">
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Send Invites Button */}
            <Button
              onClick={handleSendInvites}
              disabled={loading || invitedFriends.length === 0}
              className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold py-6 rounded-full text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Sending invites...
                </>
              ) : (
                <>
                  <Share2 className="h-5 w-5 mr-2" />
                  Send invites ({invitedFriends.length})
                </>
              )}
            </Button>

            {/* Skip Option */}
            {createType === 'collaborative' && (
              <button
                onClick={() => {
                  setStep('success');
                  toast({
                    title: 'Playlist created! 🎉',
                    description: 'You can invite friends later.',
                  });
                }}
                className="w-full text-zinc-400 hover:text-white text-sm transition"
              >
                Skip for now
              </button>
            )}
          </div>
        </div>
      </Layout>
    );
  }

  // Success Screen
  if (step === 'success') {
    return (
      <Layout>
        <div className="max-w-xl mx-auto p-6 text-center">
          <div className="py-12">
            {/* Success Icon */}
            <div className="w-24 h-24 bg-[#1DB954] rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="h-12 w-12 text-black" />
            </div>

            <h1 className="text-3xl font-bold text-white mb-2">
              {createType === 'blend' ? 'Blend created!' : 'Playlist created!'}
            </h1>
            <p className="text-zinc-400 mb-8">
              {createType === 'blend' 
                ? 'Your Blend will update daily as everyone listens'
                : `"${createdPlaylist?.name}" is ready to go`}
            </p>

            {/* Playlist Preview Card */}
            <Card className="bg-zinc-900 border-zinc-800 mb-8 max-w-xs mx-auto">
              <CardContent className="p-4">
                <div className="w-full aspect-square bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500 rounded-lg mb-4 flex items-center justify-center">
                  {createType === 'blend' ? (
                    <Users className="h-16 w-16 text-white" />
                  ) : (
                    <Music className="h-16 w-16 text-white" />
                  )}
                </div>
                <h3 className="font-bold text-white">{createdPlaylist?.name || playlistForm.name}</h3>
                <p className="text-zinc-400 text-sm">
                  {createType === 'blend' 
                    ? `${invitedFriends.length + 1} listeners`
                    : '0 songs'}
                </p>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                onClick={handleGoToPlaylist}
                className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold py-6 rounded-full"
              >
                {createType === 'blend' ? 'View Blend' : 'Add songs'}
              </Button>
              <Button
                onClick={resetForm}
                variant="ghost"
                className="w-full text-zinc-400 hover:text-white"
              >
                Create another
              </Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return null;
}
