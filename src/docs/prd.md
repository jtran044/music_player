# Music Player

# 🎧 Product Requirements Document (PRD)

## Web-Based Music Player Application (MVP v1.0)

## 1. Overview

### 1.1 Product Summary

A highly responsive, browser-based music player designed for aesthetic playback. It streams audio files stored server-side in the `/music/playlist` directory. The UI features subtle animations, is optimized for both mobile and desktop, and uses a clean, minimalistic design (dark mode default) without cover art. All audio library and playlist definitions are managed exclusively on the server by the hosting administrator.

### 1.2 Platforms

- Mobile Browsers (iOS, Android)
- Desktop Browsers (Chrome, Firefox, Safari, Edge)

## 2. Goals & Non-Goals

### 2.1 Goals

- Smooth, subtle-animated audio player UI.
- **Auto-detected audio library from `/music/playlist` (Scan on Server Start Only).**
- Fully server-managed playlists (File system managed by Admin).
- Efficient streaming via backend **HTTP 206 Range requests**.
- Fully responsive layout for mobile and desktop.
- **Prioritize Dark Mode (Default).**

### 2.2 Non-Goals

- No user uploads.
- No offline support.
- No cover art.
- No metadata extraction (filenames only).
- No complex audio visualization.
- No Admin UI for playlist management.

## 3. User Personas

| **Persona** | **Needs and Behaviors** |
| --- | --- |
| **Casual Listener** | Wants easy, aesthetic playback of available tracks. Uses playlists and simple controls. Expects clean, readable titles and reliable skipping of unplayable tracks. |
| **Admin / Host** | Manages audio files physically in `/music/playlist`. Controls playlist definitions server-side via JSON/DB files. |

## 4. Functional Requirements

### 4.1 Music Library

- **Library Handling:** Backend scans `/music/playlist` directory **only upon server startup.**
- **Track Titles:** Filenames are converted to track titles by removing the extension and replacing dashes/underscores with spaces (e.g., `track_01-test.mp3` $\rightarrow$ "Track 01 Test").
- **Supported File Types:** `.mp3`, `.aac`, `.ogg`, `.wav`.
- **File Validation:** Ignore unsupported formats and skip hidden/system files.
- **API Response Structure:** The backend *must* include track duration for UI display.

JSON

`{
  "tracks": [
    { 
      "id": "unique-stable-id", 
      "filename": "track1.mp3", 
      "title": "Track 1",
      "duration_sec": 180 
    }
  ]
}`

- **Unique ID Generation:** The `id` must be stable across server restarts. The recommended implementation is using a **SHA-1 hash of the file's canonical path and filename**.

### 4.2 Playlists

- **Server-Side Playlists:** Stored as JSON or simple database entries. Managed manually by the Admin/Host.
- **Standard System Playlists:** "All Tracks" (default view).
- **Admin-defined Playlists:** Stored and served by backend only.
- **Playlist Data Structure:**

JSON

`{
  "id": "p1", 
  "name": "Favorites", 
  "tracks": ["unique-stable-id-1", "unique-stable-id-5"]
}`

- **Playlist Behavior:** Play in order or shuffled. Loop modes: Loop single, Loop playlist. Frontend respects server-defined ordering.

### 4.3 Playback Features

- **Controls:** Play / Pause, Next / Previous, Shuffle, Loop one / loop all, Seek bar, Volume slider + mute, Track time display (Current time / Total time).
- **Player Behavior:**
    - Auto-advance to the next track.
    - Playback persists within SPA navigation.
    - Subtle animations between states (fade/slide).
    - **Unplayable Track Handling:** If streaming fails or the file is corrupted, the player must log an error server-side, show a brief notification (e.g., "Skipped track"), and automatically advance to the next track.
    - **Mobile Seeking:** The seek bar must support **tap-and-drag** interaction.

### 4.4 User Interface Requirements

- **General Style:** Clean, modern design. Subtle animations. **Default to Dark Mode**. No cover art placeholder (pure text header/title only).
- **Mobile:** Bottom mini-player bar. Expandable full-screen player. Touch-friendly layout. Responsive track list.
- **Desktop:** Sidebar for playlists. Large track list area. Bottom playback bar. Hover states and soft transitions.
- **Animations:** Smooth play/pause morphing. Fade transitions when switching tracks. Soft slide animations for expanding/collapsing UI. Subtle progress animation on the seek bar.

## 5. Backend Requirements

### 5.1 Folder Structure

`/music
/server
   app.js (or index.js)
   /routes
   /services
   /playlists`

### 5.2 API Endpoints

| **Method** | **Endpoint** | **Description** |
| --- | --- | --- |
| `GET` | `/api/music` | Returns the list of tracks (including duration). |
| `GET` | `/api/playlists` | Returns list of server-side playlist metadata. |
| `GET` | `/api/playlist/:id` | Returns content of a specific playlist. |
| `GET` | `/api/stream/:id` | Streams audio file via Range requests. |
| `GET` | `/api/health` | Server health check. |

### 5.3 Streaming Requirements

- Must support `HTTP 206 Partial Content` (Range requests).
- Efficient buffering for large files.
- Validate and sanitize file paths based on the requested stable ID.
- Prevent directory traversal attacks (`../` or similar).
- Disable folder indexing on the web server/host.

## 6. Non-Functional Requirements

### 6.1 Security

- HTTPS only.
- Sanitized file access (file path must be derived *only* from the validated track ID).
- Ignore invalid or non-existent track references in playlist files.
- No direct exposure of the folder structure via the web server.
- **CORS/CSRF protection** must be implemented if the client and server are not on the same origin.

### 6.2 Performance

- UI load $< 1$ second on mobile.
- Smooth 60 FPS animations.
- Lightweight SPA bundle.
- Efficient backend file streaming (low Time-to-First-Byte for Range Requests).

### 6.3 Scalability

- Support multiple simultaneous audio streams.
- Optional caching layer for playlist metadata.

### 6.4 Maintainability

- Modular code structure (separation of concerns: library scanning, streaming, and playlist logic).
- Clear separation between frontend (React) and backend (Node/Fastify).
- Simple, documented API.

## 7. Technical Stack

| **Area** | **Technologies** | **Rationale** |
| --- | --- | --- |
| **Frontend** | React (Vite), TypeScript, Tailwind CSS | Modern, fast development and styling. |
| **Animation/State** | Framer Motion (subtle animations), Zustand (global audio state) | Focused, performant state and animation management. |
| **Backend** | Node.js + Fastify | High performance and low overhead for streaming and API handling. |
| **Library** | File-system based track scanning, JSON-based server-side playlists | Matches the Admin's file-system management requirement. |

## 8. System Architecture (High-Level)

Code snippet

`graph TD
    A[Client (React SPA)] -->|1. Fetch /api/music, /api/playlists| B(API Gateway / Backend - Fastify)
    B -->|2. Scans on Startup| C[File System (/music)]
    C -->|3. Returns track list/data| B
    A -->|4. Request /api/stream/:id| B
    B -->|5. Range Request (206) Stream| C
    B -->|6. Streams Audio| A`

## 9. User Flow

1. User loads the web app.
2. App requests `/api/music` and `/api/playlists`.
3. User selects a playlist.
4. Playlist view loads the track list (with titles and duration).
5. User taps a track $\rightarrow$ global player animates open/updates.
6. Playback begins via `/api/stream/:id`.
7. User interacts with controls (seek, volume, next, etc., using **tap-and-drag** on mobile seek bar).
8. End of track $\rightarrow$ next track plays automatically.

## 10. Wireframe Concepts (Text-Based)

### Mobile (Collapsed Player)

- `----------------------------------------
| Playlist |
| track1 (03:00) |
| track2 (04:15) |
-----------------------------------------
| ▶ track1 01:20 ────────── 03:00 |
-----------------------------------------`

### Mobile (Expanded Player - Dark Mode Default)

- `----------------------------------------
| < Back |
| track1 |
| 01:20 ───────── 03:00 | (Must support tap-and-drag seeking)
| ⏮︎ ⏯︎ ⏭︎ |
| Shuffle ○ Loop ● |
-----------------------------------------`

### Desktop (Dark Mode Default)

`+-------------------+------------------------------+
| Playlists Sidebar | Track List (Main Area)       |
| - All Tracks      |                              |
| - Recently Added  | track1 (03:00)               |
|                   | track2 (04:15)               |
|                   | track3 (02:55)               |
|                   | ... (Scrollable)             |
| Track List Area   |                              |
| (Secondary list)  |                              |
+-------------------+------------------------------+
| Bottom Playback Bar (Always Visible)             |
| track1 (03:00) | ⏮︎  ⏯︎  ⏭︎   Volume slider     |
| 01:20 ─────────── 03:00 (Seek Bar)               |
| Shuffle ○ Loop ●                                |
+--------------------------------------------------+`