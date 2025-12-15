import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import {
  Plus,
  Music,
  Image,
  Video,
  Mic,
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  X,
  Check,
  Loader2,
  Play,
  Users,
  Globe,
  Lock,
  ChevronDown,
  Sparkles,
  TrendingUp,
  Clock,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  type: 'playlist' | 'song' | 'thought' | 'poll';
  content: string;
  media?: string;
  playlist?: { name: string; songCount: number; coverUrl: string };
  poll?: { question: string; options: { text: string; votes: number }[]; totalVotes: number };
  likes: number;
  comments: number;
  shares: number;
  liked: boolean;
  createdAt: Date;
  visibility: 'public' | 'followers' | 'private';
}

interface CreateForm {
  type: 'playlist' | 'song' | 'thought' | 'poll';
  content: string;
  playlistName: string;
  playlistDescription: string;
  visibility: 'public' | 'followers' | 'private';
  pollQuestion: string;
  pollOptions: string[];
}

interface FormErrors {
  content?: string;
  playlistName?: string;
  pollQuestion?: string;
  pollOptions?: string;
}

const samplePosts: Post[] = [
  {
    id: '1',
    userId: 'user1',
    userName: 'Music Lover',
    userAvatar: 'M',
    type: 'playlist',
    content: 'Just created my ultimate workout playlist! 💪🔥 Perfect for those intense gym sessions.',
    playlist: { name: 'Beast Mode Workout', songCount: 45, coverUrl: '' },
    likes: 234,
    comments: 18,
    shares: 12,
    liked: false,
    createdAt: new Date(Date.now() - 3600000),
    visibility: 'public',
  },
  {
    id: '2',
    userId: 'user2',
    userName: 'Indie Explorer',
    userAvatar: 'I',
    type: 'thought',
    content: "What's everyone listening to this weekend? I've been obsessed with indie folk lately. Drop your recommendations below! 🎵",
    likes: 89,
    comments: 45,
    shares: 5,
    liked: true,
    createdAt: new Date(Date.now() - 7200000),
    visibility: 'public',
  },
  {
    id: '3',
    userId: 'user3',
    userName: 'DJ Beats',
    userAvatar: 'D',
    type: 'poll',
    content: 'Settle this debate once and for all:',
    poll: {
      question: 'Best music decade?',
      options: [
        { text: '80s - Synth & New Wave', votes: 156 },
        { text: '90s - Grunge & Hip-Hop', votes: 203 },
        { text: '2000s - Pop & R&B', votes: 178 },
        { text: '2010s - EDM & Streaming Era', votes: 145 },
      ],
      totalVotes: 682,
    },
    likes: 156,
    comments: 89,
    shares: 23,
    liked: false,
    createdAt: new Date(Date.now() - 14400000),
    visibility: 'public',
  },
  {
    id: '4',
    userId: 'user4',
    userName: 'Chill Vibes',
    userAvatar: 'C',
    type: 'song',
    content: 'This song has been on repeat all day. The production is insane! 🎧',
    media: 'Blinding Lights - The Weeknd',
    likes: 312,
    comments: 27,
    shares: 45,
    liked: false,
    createdAt: new Date(Date.now() - 28800000),
    visibility: 'public',
  },
];

export default function Community() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [posts, setPosts] = useState<Post[]>(samplePosts);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'forYou' | 'trending' | 'following'>('forYou');
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState<CreateForm>({
    type: 'thought',
    content: '',
    playlistName: '',
    playlistDescription: '',
    visibility: 'public',
    pollQuestion: '',
    pollOptions: ['', ''],
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [votedPolls, setVotedPolls] = useState<Record<string, number>>({});

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (createForm.type === 'thought' || createForm.type === 'song') {
      if (!createForm.content.trim()) {
        newErrors.content = 'Please write something to share';
      } else if (createForm.content.length < 5) {
        newErrors.content = 'Content must be at least 5 characters';
      } else if (createForm.content.length > 500) {
        newErrors.content = 'Content must be less than 500 characters';
      }
    }

    if (createForm.type === 'playlist') {
      if (!createForm.playlistName.trim()) {
        newErrors.playlistName = 'Playlist name is required';
      } else if (createForm.playlistName.length < 3) {
        newErrors.playlistName = 'Playlist name must be at least 3 characters';
      } else if (createForm.playlistName.length > 50) {
        newErrors.playlistName = 'Playlist name must be less than 50 characters';
      }
      if (!createForm.content.trim()) {
        newErrors.content = 'Please add a description for your playlist';
      }
    }

    if (createForm.type === 'poll') {
      if (!createForm.pollQuestion.trim()) {
        newErrors.pollQuestion = 'Poll question is required';
      } else if (createForm.pollQuestion.length < 10) {
        newErrors.pollQuestion = 'Question must be at least 10 characters';
      }
      
      const validOptions = createForm.pollOptions.filter(opt => opt.trim().length > 0);
      if (validOptions.length < 2) {
        newErrors.pollOptions = 'At least 2 options are required';
      } else if (validOptions.some(opt => opt.length > 50)) {
        newErrors.pollOptions = 'Each option must be less than 50 characters';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;

    setCreating(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    const newPost: Post = {
      id: Date.now().toString(),
      userId: user?.id || 'current',
      userName: user?.email?.split('@')[0] || 'You',
      userAvatar: user?.email?.charAt(0).toUpperCase() || 'U',
      type: createForm.type,
      content: createForm.content,
      likes: 0,
      comments: 0,
      shares: 0,
      liked: false,
      createdAt: new Date(),
      visibility: createForm.visibility,
    };

    if (createForm.type === 'playlist') {
      newPost.playlist = {
        name: createForm.playlistName,
        songCount: 0,
        coverUrl: '',
      };
    }

    if (createForm.type === 'poll') {
      newPost.poll = {
        question: createForm.pollQuestion,
        options: createForm.pollOptions
          .filter(opt => opt.trim())
          .map(opt => ({ text: opt, votes: 0 })),
        totalVotes: 0,
      };
    }

    setPosts([newPost, ...posts]);
    setCreating(false);
    setShowCreateModal(false);
    setCreateForm({
      type: 'thought',
      content: '',
      playlistName: '',
      playlistDescription: '',
      visibility: 'public',
      pollQuestion: '',
      pollOptions: ['', ''],
    });

    toast({
      title: 'Posted! 🎉',
      description: 'Your post is now live in the community.',
    });
  };

  const handleLike = (postId: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          liked: !post.liked,
          likes: post.liked ? post.likes - 1 : post.likes + 1,
        };
      }
      return post;
    }));
  };

  const handleVote = (postId: string, optionIndex: number) => {
    if (votedPolls[postId] !== undefined) return;

    setVotedPolls({ ...votedPolls, [postId]: optionIndex });
    setPosts(posts.map(post => {
      if (post.id === postId && post.poll) {
        const newOptions = post.poll.options.map((opt, idx) => ({
          ...opt,
          votes: idx === optionIndex ? opt.votes + 1 : opt.votes,
        }));
        return {
          ...post,
          poll: {
            ...post.poll,
            options: newOptions,
            totalVotes: post.poll.totalVotes + 1,
          },
        };
      }
      return post;
    }));

    toast({ title: 'Vote recorded!' });
  };

  const formatTime = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const addPollOption = () => {
    if (createForm.pollOptions.length < 4) {
      setCreateForm({
        ...createForm,
        pollOptions: [...createForm.pollOptions, ''],
      });
    }
  };

  const removePollOption = (index: number) => {
    if (createForm.pollOptions.length > 2) {
      setCreateForm({
        ...createForm,
        pollOptions: createForm.pollOptions.filter((_, i) => i !== index),
      });
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Community</h1>
            <p className="text-zinc-400">Connect with music lovers worldwide</p>
          </div>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold rounded-full"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-zinc-800 pb-4">
          {[
            { id: 'forYou', label: 'For You', icon: Sparkles },
            { id: 'trending', label: 'Trending', icon: TrendingUp },
            { id: 'following', label: 'Following', icon: Users },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition ${
                activeTab === tab.id
                  ? 'bg-white text-black font-semibold'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Posts Feed */}
        <div className="space-y-4">
          {posts.map(post => (
            <Card key={post.id} className="bg-zinc-900 border-zinc-800">
              <CardContent className="p-4">
                {/* Post Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#1DB954] rounded-full flex items-center justify-center text-black font-bold">
                      {post.userAvatar}
                    </div>
                    <div>
                      <p className="font-semibold text-white">{post.userName}</p>
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <Clock className="h-3 w-3" />
                        {formatTime(post.createdAt)}
                        <span>•</span>
                        {post.visibility === 'public' ? (
                          <Globe className="h-3 w-3" />
                        ) : (
                          <Lock className="h-3 w-3" />
                        )}
                      </div>
                    </div>
                  </div>
                  <button className="text-zinc-500 hover:text-white">
                    <MoreHorizontal className="h-5 w-5" />
                  </button>
                </div>

                {/* Post Content */}
                <p className="text-white mb-3">{post.content}</p>

                {/* Playlist Card */}
                {post.type === 'playlist' && post.playlist && (
                  <div className="bg-zinc-800 rounded-lg p-4 mb-3 flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                      <Music className="h-8 w-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-white">{post.playlist.name}</p>
                      <p className="text-sm text-zinc-400">{post.playlist.songCount} songs</p>
                    </div>
                    <Button size="sm" className="bg-[#1DB954] hover:bg-[#1ed760] text-black rounded-full">
                      <Play className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                {/* Song Share */}
                {post.type === 'song' && post.media && (
                  <div className="bg-zinc-800 rounded-lg p-3 mb-3 flex items-center gap-3">
                    <div className="w-12 h-12 bg-zinc-700 rounded flex items-center justify-center">
                      <Music className="h-6 w-6 text-[#1DB954]" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-white text-sm">{post.media}</p>
                    </div>
                    <Button size="sm" variant="ghost" className="text-[#1DB954]">
                      <Play className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                {/* Poll */}
                {post.type === 'poll' && post.poll && (
                  <div className="space-y-2 mb-3">
                    <p className="font-semibold text-white">{post.poll.question}</p>
                    {post.poll.options.map((option, idx) => {
                      const percentage = post.poll!.totalVotes > 0
                        ? Math.round((option.votes / post.poll!.totalVotes) * 100)
                        : 0;
                      const hasVoted = votedPolls[post.id] !== undefined;
                      const isSelected = votedPolls[post.id] === idx;

                      return (
                        <button
                          key={idx}
                          onClick={() => handleVote(post.id, idx)}
                          disabled={hasVoted}
                          className={`w-full p-3 rounded-lg text-left relative overflow-hidden transition ${
                            hasVoted
                              ? 'bg-zinc-800'
                              : 'bg-zinc-800 hover:bg-zinc-700'
                          }`}
                        >
                          {hasVoted && (
                            <div
                              className="absolute inset-y-0 left-0 bg-[#1DB954]/20"
                              style={{ width: `${percentage}%` }}
                            />
                          )}
                          <div className="relative flex items-center justify-between">
                            <span className={`${isSelected ? 'text-[#1DB954] font-semibold' : 'text-white'}`}>
                              {option.text}
                            </span>
                            {hasVoted && (
                              <span className="text-zinc-400 text-sm">{percentage}%</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                    <p className="text-xs text-zinc-500">{post.poll.totalVotes} votes</p>
                  </div>
                )}

                {/* Post Actions */}
                <div className="flex items-center gap-6 pt-3 border-t border-zinc-800">
                  <button
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center gap-2 transition ${
                      post.liked ? 'text-[#1DB954]' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Heart className={`h-5 w-5 ${post.liked ? 'fill-current' : ''}`} />
                    <span className="text-sm">{post.likes}</span>
                  </button>
                  <button className="flex items-center gap-2 text-zinc-400 hover:text-white transition">
                    <MessageCircle className="h-5 w-5" />
                    <span className="text-sm">{post.comments}</span>
                  </button>
                  <button className="flex items-center gap-2 text-zinc-400 hover:text-white transition">
                    <Share2 className="h-5 w-5" />
                    <span className="text-sm">{post.shares}</span>
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-zinc-800">
              <h2 className="text-xl font-bold text-white">Create Post</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-4 space-y-4">
              {/* Post Type Selection */}
              <div>
                <Label className="text-white mb-2 block">What do you want to share?</Label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { type: 'thought', icon: MessageCircle, label: 'Thought' },
                    { type: 'playlist', icon: Music, label: 'Playlist' },
                    { type: 'song', icon: Play, label: 'Song' },
                    { type: 'poll', icon: ChevronDown, label: 'Poll' },
                  ].map(item => (
                    <button
                      key={item.type}
                      onClick={() => setCreateForm({ ...createForm, type: item.type as any })}
                      className={`p-3 rounded-lg flex flex-col items-center gap-1 transition ${
                        createForm.type === item.type
                          ? 'bg-[#1DB954] text-black'
                          : 'bg-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <item.icon className="h-5 w-5" />
                      <span className="text-xs">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Visibility */}
              <div>
                <Label className="text-white mb-2 block">Who can see this?</Label>
                <div className="flex gap-2">
                  {[
                    { value: 'public', icon: Globe, label: 'Everyone' },
                    { value: 'followers', icon: Users, label: 'Followers' },
                    { value: 'private', icon: Lock, label: 'Only me' },
                  ].map(item => (
                    <button
                      key={item.value}
                      onClick={() => setCreateForm({ ...createForm, visibility: item.value as any })}
                      className={`flex-1 p-2 rounded-lg flex items-center justify-center gap-2 transition ${
                        createForm.visibility === item.value
                          ? 'bg-zinc-700 text-white'
                          : 'bg-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <item.icon className="h-4 w-4" />
                      <span className="text-sm">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Playlist Name (if playlist type) */}
              {createForm.type === 'playlist' && (
                <div>
                  <Label className="text-white">Playlist Name *</Label>
                  <Input
                    placeholder="My Awesome Playlist"
                    value={createForm.playlistName}
                    onChange={e => setCreateForm({ ...createForm, playlistName: e.target.value })}
                    className={`bg-zinc-800 border-zinc-700 text-white ${errors.playlistName ? 'border-red-500' : ''}`}
                  />
                  {errors.playlistName && (
                    <p className="text-red-500 text-xs mt-1">{errors.playlistName}</p>
                  )}
                </div>
              )}

              {/* Poll Question (if poll type) */}
              {createForm.type === 'poll' && (
                <>
                  <div>
                    <Label className="text-white">Poll Question *</Label>
                    <Input
                      placeholder="What's your favorite...?"
                      value={createForm.pollQuestion}
                      onChange={e => setCreateForm({ ...createForm, pollQuestion: e.target.value })}
                      className={`bg-zinc-800 border-zinc-700 text-white ${errors.pollQuestion ? 'border-red-500' : ''}`}
                    />
                    {errors.pollQuestion && (
                      <p className="text-red-500 text-xs mt-1">{errors.pollQuestion}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-white">Options *</Label>
                    <div className="space-y-2">
                      {createForm.pollOptions.map((option, idx) => (
                        <div key={idx} className="flex gap-2">
                          <Input
                            placeholder={`Option ${idx + 1}`}
                            value={option}
                            onChange={e => {
                              const newOptions = [...createForm.pollOptions];
                              newOptions[idx] = e.target.value;
                              setCreateForm({ ...createForm, pollOptions: newOptions });
                            }}
                            className="bg-zinc-800 border-zinc-700 text-white"
                          />
                          {createForm.pollOptions.length > 2 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removePollOption(idx)}
                              className="text-zinc-400 hover:text-red-500"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    {errors.pollOptions && (
                      <p className="text-red-500 text-xs mt-1">{errors.pollOptions}</p>
                    )}
                    {createForm.pollOptions.length < 4 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={addPollOption}
                        className="mt-2 text-[#1DB954]"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Option
                      </Button>
                    )}
                  </div>
                </>
              )}

              {/* Content */}
              <div>
                <Label className="text-white">
                  {createForm.type === 'playlist' ? 'Description' : 
                   createForm.type === 'poll' ? 'Additional context (optional)' : 
                   "What's on your mind?"} *
                </Label>
                <Textarea
                  placeholder={
                    createForm.type === 'playlist'
                      ? 'Tell people about this playlist...'
                      : createForm.type === 'song'
                      ? 'Share your thoughts about this song...'
                      : createForm.type === 'poll'
                      ? 'Add some context to your poll...'
                      : 'Share your music thoughts...'
                  }
                  value={createForm.content}
                  onChange={e => setCreateForm({ ...createForm, content: e.target.value })}
                  rows={4}
                  className={`bg-zinc-800 border-zinc-700 text-white resize-none ${errors.content ? 'border-red-500' : ''}`}
                />
                <div className="flex justify-between mt-1">
                  {errors.content && <p className="text-red-500 text-xs">{errors.content}</p>}
                  <p className={`text-xs ml-auto ${createForm.content.length > 500 ? 'text-red-500' : 'text-zinc-500'}`}>
                    {createForm.content.length}/500
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-zinc-800 flex justify-end gap-3">
              <Button
                variant="ghost"
                onClick={() => setShowCreateModal(false)}
                className="text-zinc-400"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreate}
                disabled={creating}
                className="bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold rounded-full px-6"
              >
                {creating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Posting...
                  </>
                ) : (
                  'Post'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
