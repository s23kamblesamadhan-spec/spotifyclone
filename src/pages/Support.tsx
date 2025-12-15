import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SpotifyLogo } from '@/components/SpotifyLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Search,
  CreditCard,
  User,
  Smartphone,
  Music,
  Settings,
  HelpCircle,
  ChevronRight,
  MessageCircle,
  Mail,
  Send,
  CheckCircle,
  ArrowLeft,
  X,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const categories = [
  {
    icon: <User className="h-6 w-6" />,
    title: 'Account',
    description: 'Password, email, profile',
    articles: [
      'How to reset your password',
      'Change your email address',
      'Update your profile picture',
      'Delete your account',
    ],
  },
  {
    icon: <CreditCard className="h-6 w-6" />,
    title: 'Payment',
    description: 'Plans, billing, refunds',
    articles: [
      'Change your payment method',
      'Request a refund',
      'View billing history',
      'Update billing address',
    ],
  },
  {
    icon: <Smartphone className="h-6 w-6" />,
    title: 'Apps',
    description: 'Download, install, update',
    articles: [
      'Download the app',
      'Update to latest version',
      'App not working',
      'Clear app cache',
    ],
  },
  {
    icon: <Music className="h-6 w-6" />,
    title: 'Listen',
    description: 'Playlists, playback, lyrics',
    articles: [
      'Create a playlist',
      'Fix playback issues',
      'View song lyrics',
      'Download for offline',
    ],
  },
  {
    icon: <Settings className="h-6 w-6" />,
    title: 'Settings',
    description: 'Privacy, notifications',
    articles: [
      'Manage privacy settings',
      'Turn off notifications',
      'Change audio quality',
      'Manage data usage',
    ],
  },
  {
    icon: <HelpCircle className="h-6 w-6" />,
    title: 'Using Spotify',
    description: 'Getting started guides',
    articles: [
      'Getting started guide',
      'Discover new music',
      'Share with friends',
      'Connect to devices',
    ],
  },
];

interface ContactForm {
  name: string;
  email: string;
  subject: string;
  category: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export default function Support() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<(typeof categories)[0] | null>(null);
  const [showContactForm, setShowContactForm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [contactForm, setContactForm] = useState<ContactForm>({
    name: '',
    email: '',
    subject: '',
    category: 'General',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const allArticles = categories.flatMap((cat) => cat.articles.map((a) => ({ title: a, category: cat.title })));

  const filteredArticles = searchQuery
    ? allArticles.filter(
        (article) =>
          article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          article.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!contactForm.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (contactForm.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!contactForm.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(contactForm.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!contactForm.subject.trim()) {
      newErrors.subject = 'Subject is required';
    } else if (contactForm.subject.trim().length < 5) {
      newErrors.subject = 'Subject must be at least 5 characters';
    }

    if (!contactForm.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (contactForm.message.trim().length < 20) {
      newErrors.message = 'Message must be at least 20 characters';
    } else if (contactForm.message.trim().length > 1000) {
      newErrors.message = 'Message must be less than 1000 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setSubmitting(false);
    setShowSuccess(true);

    // Generate ticket number
    const ticketNumber = 'SPT-' + Math.random().toString(36).substring(2, 8).toUpperCase();

    toast({
      title: 'Support ticket created!',
      description: `Ticket #${ticketNumber} - We'll respond within 24 hours.`,
    });
  };

  const handleStartChat = () => {
    toast({
      title: 'Live Chat',
      description: 'Connecting you to a support agent... (Demo)',
    });
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-[#1DB954] rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-black" />
          </div>
          <h1 className="text-3xl font-bold mb-4">Message Sent!</h1>
          <p className="text-zinc-400 mb-6">
            Thank you for contacting us. We've received your message and will respond to{' '}
            <span className="text-white">{contactForm.email}</span> within 24 hours.
          </p>
          <div className="space-y-3">
            <Button
              onClick={() => {
                setShowSuccess(false);
                setShowContactForm(false);
                setContactForm({ name: '', email: '', subject: '', category: 'General', message: '' });
              }}
              className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold rounded-full"
            >
              Back to Support
            </Button>
            <Link to="/app">
              <Button variant="outline" className="w-full border-zinc-700 text-white hover:bg-zinc-800 rounded-full">
                Go to App
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (showContactForm) {
    return (
      <div className="min-h-screen bg-black text-white">
        <nav className="bg-black border-b border-zinc-800 px-6 py-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <button
              onClick={() => setShowContactForm(false)}
              className="flex items-center gap-2 text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="h-5 w-5" />
              Back
            </button>
            <SpotifyLogo size="sm" showText={false} />
            <button onClick={() => setShowContactForm(false)} className="text-zinc-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
        </nav>

        <div className="max-w-2xl mx-auto px-6 py-12">
          <h1 className="text-3xl font-bold mb-2">Contact Support</h1>
          <p className="text-zinc-400 mb-8">Fill out the form below and we'll get back to you within 24 hours.</p>

          <form onSubmit={handleSubmitContact} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label className="text-white">Your Name *</Label>
                <Input
                  placeholder="John Doe"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className={`bg-zinc-800 border-zinc-700 text-white ${errors.name ? 'border-red-500' : ''}`}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <Label className="text-white">Email Address *</Label>
                <Input
                  type="email"
                  placeholder="john@example.com"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className={`bg-zinc-800 border-zinc-700 text-white ${errors.email ? 'border-red-500' : ''}`}
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>
            </div>

            <div>
              <Label className="text-white">Category</Label>
              <select
                value={contactForm.category}
                onChange={(e) => setContactForm({ ...contactForm, category: e.target.value })}
                className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-md px-3 py-2"
              >
                <option value="General">General Inquiry</option>
                <option value="Account">Account Issues</option>
                <option value="Payment">Payment & Billing</option>
                <option value="Technical">Technical Support</option>
                <option value="Feedback">Feedback & Suggestions</option>
              </select>
            </div>

            <div>
              <Label className="text-white">Subject *</Label>
              <Input
                placeholder="Brief description of your issue"
                value={contactForm.subject}
                onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                className={`bg-zinc-800 border-zinc-700 text-white ${errors.subject ? 'border-red-500' : ''}`}
              />
              {errors.subject && <p className="text-red-500 text-xs mt-1">{errors.subject}</p>}
            </div>

            <div>
              <Label className="text-white">Message *</Label>
              <Textarea
                placeholder="Please describe your issue in detail..."
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                rows={6}
                className={`bg-zinc-800 border-zinc-700 text-white resize-none ${errors.message ? 'border-red-500' : ''}`}
              />
              <div className="flex justify-between mt-1">
                {errors.message && <p className="text-red-500 text-xs">{errors.message}</p>}
                <p className="text-zinc-500 text-xs ml-auto">{contactForm.message.length}/1000</p>
              </div>
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold py-6 rounded-full"
            >
              {submitting ? (
                'Sending...'
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Send Message
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  if (selectedCategory) {
    return (
      <div className="min-h-screen bg-black text-white">
        <nav className="bg-black border-b border-zinc-800 px-6 py-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <button
              onClick={() => setSelectedCategory(null)}
              className="flex items-center gap-2 text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="h-5 w-5" />
              Back
            </button>
            <SpotifyLogo size="sm" showText={false} />
            <div className="w-16" />
          </div>
        </nav>

        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center text-[#1DB954]">
              {selectedCategory.icon}
            </div>
            <div>
              <h1 className="text-3xl font-bold">{selectedCategory.title}</h1>
              <p className="text-zinc-400">{selectedCategory.description}</p>
            </div>
          </div>

          <div className="space-y-3">
            {selectedCategory.articles.map((article, index) => (
              <button
                key={index}
                className="w-full bg-zinc-900 hover:bg-zinc-800 rounded-lg p-4 text-left flex items-center justify-between transition"
                onClick={() =>
                  toast({
                    title: article,
                    description: 'This article would open in a real app.',
                  })
                }
              >
                <span>{article}</span>
                <ChevronRight className="h-5 w-5 text-zinc-500" />
              </button>
            ))}
          </div>

          <div className="mt-12 p-6 bg-zinc-900 rounded-xl text-center">
            <p className="text-zinc-400 mb-4">Didn't find what you're looking for?</p>
            <Button
              onClick={() => setShowContactForm(true)}
              className="bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold rounded-full"
            >
              Contact Support
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-sm border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/">
            <SpotifyLogo size="sm" />
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link to="/premium" className="text-zinc-300 hover:text-white transition">
              Premium
            </Link>
            <Link to="/support" className="text-white font-semibold">
              Support
            </Link>
            <Link to="/download" className="text-zinc-300 hover:text-white transition">
              Download
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/auth?mode=signup">
              <Button variant="ghost" className="text-zinc-300 hover:text-white">
                Sign up
              </Button>
            </Link>
            <Link to="/auth?mode=login">
              <Button className="bg-white text-black hover:bg-zinc-200 rounded-full px-8">Log in</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero with Search */}
      <section className="pt-32 pb-16 px-6 bg-gradient-to-b from-[#1DB954] to-black">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">How can we help you?</h1>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400" />
            <Input
              type="text"
              placeholder="Search for help..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
              className="w-full pl-12 pr-4 py-6 text-lg bg-white text-black rounded-full border-0 focus:ring-2 focus:ring-[#1DB954]"
            />
            {searchFocused && searchQuery && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 rounded-xl shadow-xl border border-zinc-800 overflow-hidden max-h-80 overflow-y-auto">
                {filteredArticles.length > 0 ? (
                  filteredArticles.map((article, index) => (
                    <button
                      key={index}
                      className="w-full px-4 py-3 text-left hover:bg-zinc-800 flex items-center justify-between"
                      onClick={() =>
                        toast({
                          title: article.title,
                          description: `Category: ${article.category}`,
                        })
                      }
                    >
                      <div>
                        <span className="block">{article.title}</span>
                        <span className="text-xs text-zinc-500">{article.category}</span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-zinc-500" />
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-3 text-zinc-500">No results found</div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold mb-8">Browse by category</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category, index) => (
              <Card
                key={index}
                className="bg-zinc-900 border-zinc-800 hover:bg-zinc-800 transition cursor-pointer"
                onClick={() => setSelectedCategory(category)}
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 bg-zinc-800 rounded-full flex items-center justify-center text-[#1DB954]">
                    {category.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{category.title}</h3>
                    <p className="text-sm text-zinc-400">{category.description}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-zinc-500 ml-auto" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Options */}
      <section className="py-16 px-6 bg-zinc-900">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold mb-4 text-center">Still need help?</h2>
          <p className="text-zinc-400 text-center mb-8">Get in touch and we'll help you out</p>
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <Card className="bg-zinc-800 border-zinc-700 text-center">
              <CardHeader>
                <div className="w-16 h-16 bg-[#1DB954] rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="h-8 w-8 text-black" />
                </div>
                <CardTitle className="text-white">Live Chat</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-zinc-400 mb-4">Chat with our support team in real-time</p>
                <Button onClick={handleStartChat} className="bg-white text-black hover:bg-zinc-200 rounded-full">
                  Start Chat
                </Button>
              </CardContent>
            </Card>
            <Card className="bg-zinc-800 border-zinc-700 text-center">
              <CardHeader>
                <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Mail className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-white">Email Support</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-zinc-400 mb-4">Send us a message and we'll respond within 24h</p>
                <Button
                  onClick={() => setShowContactForm(true)}
                  variant="outline"
                  className="border-zinc-600 text-white hover:bg-zinc-700 rounded-full"
                >
                  Contact Us
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 bg-black border-t border-zinc-800">
        <div className="max-w-6xl mx-auto text-center text-zinc-500 text-sm">
          © 2024 Spotify Clone. This is a demo project.
        </div>
      </footer>
    </div>
  );
}
