import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SpotifyLogo } from '@/components/SpotifyLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Smartphone,
  Monitor,
  Tablet,
  Tv,
  Watch,
  Car,
  Chrome,
  Download as DownloadIcon,
  Check,
  Apple,
  CheckCircle,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DownloadOption {
  name: string;
  icon: React.ReactNode;
  version: string;
  size: string;
  requirements: string;
}

const desktopDownloads: DownloadOption[] = [
  {
    name: 'Windows',
    icon: <Monitor className="h-8 w-8" />,
    version: '1.2.25.1011',
    size: '120 MB',
    requirements: 'Windows 10 or later',
  },
  {
    name: 'Mac (Intel)',
    icon: <Apple className="h-8 w-8" />,
    version: '1.2.25.1011',
    size: '145 MB',
    requirements: 'macOS 10.13 or later',
  },
  {
    name: 'Mac (Apple Silicon)',
    icon: <Apple className="h-8 w-8" />,
    version: '1.2.25.1011',
    size: '140 MB',
    requirements: 'macOS 11.0 or later',
  },
  {
    name: 'Linux (Debian)',
    icon: <Monitor className="h-8 w-8" />,
    version: '1.2.25.1011',
    size: '110 MB',
    requirements: 'Ubuntu 18.04 or later',
  },
];

const mobileDownloads = [
  {
    name: 'iOS',
    icon: <Apple className="h-8 w-8" />,
    store: 'App Store',
    rating: '4.8',
    reviews: '12M+',
    link: 'https://apps.apple.com',
  },
  {
    name: 'Android',
    icon: <Smartphone className="h-8 w-8" />,
    store: 'Google Play',
    rating: '4.5',
    reviews: '50M+',
    link: 'https://play.google.com',
  },
];

const otherDevices = [
  { icon: <Tablet className="h-8 w-8" />, name: 'Tablet', description: 'iPad & Android tablets' },
  { icon: <Tv className="h-8 w-8" />, name: 'Smart TV', description: 'Samsung, LG, Sony & more' },
  { icon: <Watch className="h-8 w-8" />, name: 'Smartwatch', description: 'Apple Watch & Wear OS' },
  { icon: <Car className="h-8 w-8" />, name: 'Car', description: 'CarPlay & Android Auto' },
];

const features = [
  'Ad-free music listening',
  'Download to listen offline',
  'Play songs in any order',
  'High audio quality',
  'Listen with friends in real time',
];

export default function Download() {
  const { toast } = useToast();
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloaded, setDownloaded] = useState<string[]>([]);

  const handleDesktopDownload = async (option: DownloadOption) => {
    setDownloading(option.name);

    // Simulate download
    await new Promise((resolve) => setTimeout(resolve, 2000));

    setDownloading(null);
    setDownloaded([...downloaded, option.name]);

    toast({
      title: 'Download Started!',
      description: `Spotify Clone for ${option.name} (${option.size}) is downloading...`,
    });

    // Simulate file download
    setTimeout(() => {
      toast({
        title: 'Download Complete!',
        description: `Spotify Clone for ${option.name} has been downloaded. Check your downloads folder.`,
      });
    }, 3000);
  };

  const handleMobileDownload = (platform: string, link: string) => {
    toast({
      title: `Opening ${platform}`,
      description: 'Redirecting to the app store...',
    });

    // In a real app, this would open the actual store link
    setTimeout(() => {
      window.open(link, '_blank');
    }, 500);
  };

  const handleWebPlayer = () => {
    toast({
      title: 'Web Player',
      description: 'Opening Spotify Clone Web Player...',
    });
  };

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
            <Link to="/support" className="text-zinc-300 hover:text-white transition">
              Support
            </Link>
            <Link to="/download" className="text-white font-semibold">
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

      {/* Hero */}
      <section className="pt-32 pb-16 px-6 bg-gradient-to-b from-blue-900 to-black">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-[#1DB954] rounded-full mb-6">
            <DownloadIcon className="h-10 w-10 text-black" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6">Download Spotify Clone</h1>
          <p className="text-xl text-zinc-300 mb-8">
            Listen to music and podcasts on any device, anywhere you go.
          </p>
        </div>
      </section>

      {/* Desktop Downloads */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold mb-2">Desktop</h2>
          <p className="text-zinc-400 mb-8">Download for your computer</p>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {desktopDownloads.map((option) => (
              <Card key={option.name} className="bg-zinc-900 border-zinc-800">
                <CardContent className="p-6">
                  <div className="text-[#1DB954] mb-4">{option.icon}</div>
                  <h3 className="font-bold text-white mb-1">{option.name}</h3>
                  <p className="text-xs text-zinc-500 mb-4">{option.requirements}</p>

                  <div className="text-xs text-zinc-400 mb-4 space-y-1">
                    <p>Version: {option.version}</p>
                    <p>Size: {option.size}</p>
                  </div>

                  <Button
                    onClick={() => handleDesktopDownload(option)}
                    disabled={downloading === option.name}
                    className={`w-full rounded-full font-semibold ${
                      downloaded.includes(option.name)
                        ? 'bg-zinc-700 text-white'
                        : 'bg-[#1DB954] hover:bg-[#1ed760] text-black'
                    }`}
                  >
                    {downloading === option.name ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Downloading...
                      </>
                    ) : downloaded.includes(option.name) ? (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Downloaded
                      </>
                    ) : (
                      <>
                        <DownloadIcon className="h-4 w-4 mr-2" />
                        Download
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Mobile Downloads */}
      <section className="py-16 px-6 bg-zinc-900">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold mb-2">Mobile</h2>
          <p className="text-zinc-400 mb-8">Take your music everywhere</p>

          <div className="grid md:grid-cols-2 gap-6 max-w-2xl">
            {mobileDownloads.map((option) => (
              <Card key={option.name} className="bg-zinc-800 border-zinc-700">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="text-[#1DB954]">{option.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-bold text-white">{option.name}</h3>
                      <p className="text-sm text-zinc-400">{option.store}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-yellow-500">★</span>
                        <span className="text-sm">{option.rating}</span>
                        <span className="text-zinc-500 text-sm">({option.reviews} reviews)</span>
                      </div>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleMobileDownload(option.store, option.link)}
                    className="w-full mt-4 bg-white text-black hover:bg-zinc-200 rounded-full font-semibold"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Get on {option.store}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Web Player */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <Card className="bg-gradient-to-r from-zinc-800 to-zinc-900 border-zinc-700">
            <CardContent className="p-8 flex flex-col md:flex-row items-center gap-8">
              <div className="text-[#1DB954]">
                <Chrome className="h-16 w-16" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h3 className="text-2xl font-bold mb-2">Web Player</h3>
                <p className="text-zinc-400 mb-4">
                  No download needed. Listen directly in your browser with full functionality.
                </p>
                <ul className="flex flex-wrap gap-4 justify-center md:justify-start text-sm text-zinc-400">
                  <li className="flex items-center gap-1">
                    <Check className="h-4 w-4 text-[#1DB954]" /> Chrome
                  </li>
                  <li className="flex items-center gap-1">
                    <Check className="h-4 w-4 text-[#1DB954]" /> Firefox
                  </li>
                  <li className="flex items-center gap-1">
                    <Check className="h-4 w-4 text-[#1DB954]" /> Safari
                  </li>
                  <li className="flex items-center gap-1">
                    <Check className="h-4 w-4 text-[#1DB954]" /> Edge
                  </li>
                </ul>
              </div>
              <Link to="/app">
                <Button
                  onClick={handleWebPlayer}
                  className="bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold px-8 py-6 rounded-full"
                >
                  Open Web Player
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Other Devices */}
      <section className="py-16 px-6 bg-zinc-900">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold mb-2 text-center">Also available on</h2>
          <p className="text-zinc-400 text-center mb-8">Listen on all your devices</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {otherDevices.map((device, index) => (
              <button
                key={index}
                onClick={() =>
                  toast({
                    title: device.name,
                    description: `${device.description} - Coming soon!`,
                  })
                }
                className="bg-zinc-800 rounded-xl p-6 text-center hover:bg-zinc-700 transition"
              >
                <div className="text-[#1DB954] mb-3 flex justify-center">{device.icon}</div>
                <span className="font-medium block">{device.name}</span>
                <span className="text-xs text-zinc-500">{device.description}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Premium Features */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gradient-to-r from-purple-900 to-pink-900 rounded-2xl p-8 md:p-12">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1">
                <h2 className="text-3xl font-bold mb-4">Get more with Premium</h2>
                <p className="text-zinc-300 mb-6">Upgrade to Premium for the best listening experience.</p>
                <ul className="space-y-3 mb-8">
                  {features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <Check className="h-5 w-5 text-[#1DB954]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link to="/premium">
                  <Button className="bg-white text-black hover:bg-zinc-200 rounded-full px-8 py-6 font-bold">
                    Get Premium
                  </Button>
                </Link>
              </div>
              <div className="flex-1 flex justify-center">
                <div className="relative">
                  <div className="w-48 h-96 bg-zinc-800 rounded-3xl border-4 border-zinc-700 overflow-hidden">
                    <div className="h-full bg-gradient-to-b from-[#1DB954] to-zinc-900 flex items-center justify-center">
                      <SpotifyLogo size="md" showText={false} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* System Requirements */}
      <section className="py-16 px-6 bg-zinc-900">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-8 text-center">System requirements</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-zinc-800 rounded-xl p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Monitor className="h-5 w-5 text-[#1DB954]" />
                Desktop
              </h3>
              <ul className="space-y-2 text-zinc-400 text-sm">
                <li>• Windows 10 or later (64-bit)</li>
                <li>• macOS 10.13 or later</li>
                <li>• 1GB RAM minimum (2GB recommended)</li>
                <li>• 200MB free disk space</li>
                <li>• Internet connection for streaming</li>
              </ul>
            </div>
            <div className="bg-zinc-800 rounded-xl p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-[#1DB954]" />
                Mobile
              </h3>
              <ul className="space-y-2 text-zinc-400 text-sm">
                <li>• iOS 14 or later</li>
                <li>• Android 5.0 (Lollipop) or later</li>
                <li>• 100MB free storage</li>
                <li>• Internet connection for streaming</li>
                <li>• Additional storage for offline downloads</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to start listening?</h2>
          <p className="text-zinc-400 mb-8">Sign up free and download the app today.</p>
          <Link to="/auth?mode=signup">
            <Button className="bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold text-lg px-12 py-6 rounded-full">
              Sign up free
            </Button>
          </Link>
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
