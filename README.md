# 🎵 Spotify Clone

A full-featured Spotify Clone web application built with React, TypeScript, and Supabase.

![Spotify Clone](https://img.shields.io/badge/Spotify-Clone-1DB954?style=for-the-badge&logo=spotify&logoColor=white)

## ✨ Features

### 🎧 Music Player
- Play songs from YouTube
- Play/Pause, Next, Previous controls
- Shuffle and Repeat modes
- Volume control with mute option
- Progress bar with seek functionality
- Queue management

### 📱 Fullscreen Player
- Beautiful fullscreen "Now Playing" view
- Slides up from bottom like Spotify
- Large album artwork
- Lyrics section (API-dependent)
- All playback controls

### 📋 Playlists
- Create custom playlists
- Add songs to playlists with validation
- Duplicate song prevention
- Playlist name validation (min 3 chars, unique names)
- Edit and delete playlists

### ❤️ Favorites
- Like/unlike songs
- View all favorite songs

### 🔍 Search
- Search for songs
- Real-time results
- Play directly from search

### 👤 Authentication
- User registration with email validation
- Login with password
- Forgot password functionality
- Password reset via email

### 🎨 UI/UX
- Dark theme (Spotify-style)
- Responsive design
- Smooth animations
- Toast notifications

## 🛠️ Tech Stack

- **Frontend:** React 18, TypeScript
- **Styling:** Tailwind CSS, shadcn/ui
- **State Management:** React Context
- **Backend:** Supabase (Auth, Database)
- **Build Tool:** Vite
- **Icons:** Lucide React

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/spotify-clone.git
   cd spotify-clone
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_YOUTUBE_API_KEY=your_youtube_api_key (optional)
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   Navigate to `http://localhost:8080`

## 🗄️ Database Schema

### Tables

**playlists**
- id (uuid)
- user_id (uuid)
- name (text)
- description (text)
- thumbnail_url (text)
- created_at (timestamp)
- updated_at (timestamp)

**playlist_items**
- id (uuid)
- playlist_id (uuid)
- video_id (text)
- title (text)
- thumbnail_url (text)
- channel_name (text)
- duration (text)
- position (integer)
- created_at (timestamp)

**favorites**
- id (uuid)
- user_id (uuid)
- video_id (text)
- title (text)
- thumbnail_url (text)
- channel_name (text)
- duration (text)
- created_at (timestamp)

**recently_played**
- id (uuid)
- user_id (uuid)
- video_id (text)
- title (text)
- thumbnail_url (text)
- channel_name (text)
- duration (text)
- played_at (timestamp)

## 🔒 Validations

### Playlist Validations
- User must be logged in to create/modify playlists
- Playlist name cannot be empty
- Playlist name must be at least 3 characters
- Playlist name must be unique per user
- Same song cannot be added twice to the same playlist

### Authentication Validations
- Valid email format required
- Password must be at least 8 characters
- Password must contain uppercase, lowercase, number, and special character
- Confirm password must match

## 📱 Screenshots

### Home Page
- Trending music display
- Song cards with play on hover

### Search Page
- Search input with results
- Grid layout for songs

### Fullscreen Player
- Large album art
- Playback controls
- Lyrics section

### Playlists
- Create new playlist
- View playlist details
- Add/remove songs

## 🚀 Deployment

### Build for production
```bash
npm run build
```

### Preview production build
```bash
npm run preview
```

## 📄 License

This project is for educational purposes only. All music content is streamed from YouTube and is subject to YouTube's terms of service.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Contact

For any questions or feedback, please open an issue on GitHub.

---

Made with ❤️ and 🎵
