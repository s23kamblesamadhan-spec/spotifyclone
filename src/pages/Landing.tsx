import { Link } from 'react-router-dom';
import { SpotifyLogo } from '@/components/SpotifyLogo';
import { Button } from '@/components/ui/button';
import { Crown, Download, Headphones, Smartphone, Monitor, Music, Zap, Shield, Globe } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-sm border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <SpotifyLogo size="sm" />
          <div className="hidden md:flex items-center gap-8">
            <Link to="/premium" className="text-zinc-300 hover:text-white transition">Premium</Link>
            <Link to="/support" className="text-zinc-300 hover:text-white transition">Support</Link>
            <Link to="/download" className="text-zinc-300 hover:text-white transition">Download</Link>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/auth?mode=signup">
              <Button variant="ghost" className="text-zinc-300 hover:text-white">
                Sign up
              </Button>
            </Link>
            <Link to="/auth?mode=login">
              <Button className="bg-white text-black hover:bg-zinc-200 rounded-full px-8">
                Log in
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 bg-gradient-to-b from-[#1DB954] to-black">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            Listening is everything
          </h1>
          <p className="text-xl md:text-2xl text-zinc-200 mb-8">
            Millions of songs and podcasts. No credit card needed.
          </p>
          <Link to="/auth?mode=signup">
            <Button className="bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold text-lg px-12 py-6 rounded-full">
              Get Spotify Clone Free
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-6 bg-zinc-900">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Why Spotify Clone?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Music className="h-8 w-8" />}
              title="Millions of tracks"
              description="Listen to your favorite songs, discover new music, and build your perfect playlist."
            />
            <FeatureCard 
              icon={<Zap className="h-8 w-8" />}
              title="High quality audio"
              description="Experience music the way artists intended with high-fidelity sound quality."
            />
            <FeatureCard 
              icon={<Shield className="h-8 w-8" />}
              title="Ad-free music"
              description="Enjoy uninterrupted listening with Premium. No ads, ever."
            />
          </div>
        </div>
      </section>

      {/* Premium Preview */}
      <section className="py-20 px-6 bg-gradient-to-r from-purple-900 to-pink-900">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-4">
              <Crown className="h-6 w-6 text-yellow-400" />
              <span className="text-yellow-400 font-semibold">PREMIUM</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Get Premium free for 1 month
            </h2>
            <p className="text-xl text-zinc-300 mb-8">
              Just $9.99/month after. Cancel anytime.
            </p>
            <div className="flex gap-4">
              <Link to="/premium">
                <Button className="bg-white text-black hover:bg-zinc-200 rounded-full px-8 py-6 font-bold">
                  Get Premium
                </Button>
              </Link>
              <Link to="/premium">
                <Button variant="outline" className="border-white text-white hover:bg-white/10 rounded-full px-8 py-6">
                  See all plans
                </Button>
              </Link>
            </div>
          </div>
          <div className="flex-1 flex justify-center">
            <div className="w-64 h-64 bg-gradient-to-br from-[#1DB954] to-emerald-700 rounded-full flex items-center justify-center">
              <Headphones className="h-32 w-32 text-white" />
            </div>
          </div>
        </div>
      </section>

      {/* Download Section */}
      <section className="py-20 px-6 bg-zinc-900">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Download the app</h2>
          <p className="text-xl text-zinc-400 mb-12">Available on all your devices</p>
          <div className="grid md:grid-cols-3 gap-8">
            <DownloadCard 
              icon={<Smartphone className="h-12 w-12" />}
              platform="Mobile"
              description="iOS and Android"
            />
            <DownloadCard 
              icon={<Monitor className="h-12 w-12" />}
              platform="Desktop"
              description="Windows and Mac"
            />
            <DownloadCard 
              icon={<Globe className="h-12 w-12" />}
              platform="Web Player"
              description="Play in your browser"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-b from-zinc-900 to-black">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to start listening?</h2>
          <p className="text-xl text-zinc-400 mb-8">Sign up free and start streaming today.</p>
          <Link to="/auth?mode=signup">
            <Button className="bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold text-lg px-12 py-6 rounded-full">
              Sign up free
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-black border-t border-zinc-800">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <SpotifyLogo size="sm" />
            </div>
            <FooterColumn 
              title="Company"
              links={['About', 'Jobs', 'For the Record']}
            />
            <FooterColumn 
              title="Communities"
              links={['For Artists', 'Developers', 'Advertising']}
            />
            <FooterColumn 
              title="Useful links"
              links={['Support', 'Web Player', 'Mobile App']}
            />
          </div>
          <div className="border-t border-zinc-800 pt-8 text-center text-zinc-500 text-sm">
            © 2024 Spotify Clone. This is a demo project.
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-zinc-800 rounded-xl p-8 text-center hover:bg-zinc-700 transition">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-[#1DB954] rounded-full mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-zinc-400">{description}</p>
    </div>
  );
}

function DownloadCard({ icon, platform, description }: { icon: React.ReactNode; platform: string; description: string }) {
  return (
    <Link to="/download">
      <div className="bg-zinc-800 rounded-xl p-8 text-center hover:bg-zinc-700 transition cursor-pointer">
        <div className="text-[#1DB954] mb-4 flex justify-center">{icon}</div>
        <h3 className="text-xl font-bold mb-2">{platform}</h3>
        <p className="text-zinc-400">{description}</p>
      </div>
    </Link>
  );
}

function FooterColumn({ title, links }: { title: string; links: string[] }) {
  return (
    <div>
      <h4 className="font-bold mb-4 text-zinc-400">{title}</h4>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={link}>
            <a href="#" className="text-zinc-500 hover:text-white transition">{link}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
