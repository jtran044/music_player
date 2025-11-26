# Aura Music Player 🎵

A modern, web-based music player with a beautiful dark theme and smooth animations. Built with React, TypeScript, and Fastify.

![Music Player](https://img.shields.io/badge/status-active-success.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## Features

- 🎨 **Beautiful Dark UI** - Modern, minimalistic design with smooth animations
- 🎵 **Audio Streaming** - Efficient HTTP 206 range request streaming
- 🔀 **Shuffle & Loop** - Multiple playback modes
- 🔍 **Search** - Real-time track filtering
- 📱 **Responsive** - Works on desktop and mobile
- 🎚️ **Volume Control** - Smooth volume adjustment
- ⏯️ **Playback Controls** - Play, pause, next, previous, seek
- 📂 **Auto Library Scan** - Automatically detects music files on startup

## Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Fast build tool
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime
- **Fastify** - Web framework
- **TypeScript** - Type safety
- **music-metadata** - Audio metadata extraction

## Project Structure

```
music_player/
├── client/              # Frontend React application
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── context/     # Global state management
│   │   ├── services/    # API integration
│   │   └── types/       # TypeScript definitions
│   └── package.json
├── server/              # Backend Fastify server
│   ├── src/
│   │   ├── routes/      # API endpoints
│   │   ├── services/    # Business logic
│   │   └── playlists/   # Playlist definitions
│   └── package.json
└── music/
    └── playlist/        # Audio files directory
```

## Getting Started

### Prerequisites

- Node.js >= 16.0.0
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/music-player.git
   cd music-player
   ```

2. **Install dependencies**

   Install server dependencies:
   ```bash
   cd server
   npm install
   ```

   Install client dependencies:
   ```bash
   cd ../client
   npm install
   ```

3. **Add music files**
   
   Place your audio files (.mp3, .aac, .ogg, .wav) in the `music/playlist` directory.

### Running the Application

1. **Start the backend server** (from `server` directory)
   ```bash
   npm run build
   npm start
   ```
   Server will run on `http://localhost:3000`

2. **Start the frontend** (from `client` directory)
   ```bash
   npm run dev
   ```
   Client will run on `http://localhost:5173`

3. **Open your browser**
   
   Navigate to `http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/music` | Get all tracks |
| GET | `/api/playlists` | Get all playlists |
| GET | `/api/stream/:id` | Stream audio file |

## Configuration

### Adding Custom Playlists

Create JSON files in `server/src/playlists/` with the following format:

```json
{
  "id": "my-playlist",
  "name": "My Playlist",
  "tracks": ["track-id-1", "track-id-2"]
}
```

## Development

### Build for Production

**Client:**
```bash
cd client
npm run build
```

**Server:**
```bash
cd server
npm run build
```

## Features Roadmap

- [ ] User authentication
- [ ] Playlist creation UI
- [ ] Cover art support
- [ ] Audio visualization
- [ ] Lyrics display
- [ ] Queue management
- [ ] Keyboard shortcuts

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.

## Acknowledgments

- Design inspired by modern music streaming platforms
- Built following the PRD specifications in `src/docs/prd.md`

## Support

For issues and questions, please open an issue on GitHub.

---

Made with ❤️ by Johnny
