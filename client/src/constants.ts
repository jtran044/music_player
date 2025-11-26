import { Playlist, Track } from './types';

// In a real scenario, this data comes from GET /api/music
export const MOCK_TRACKS: Track[] = [
    { id: 't1', title: 'Midnight City Drive', filename: 'midnight_city.mp3', duration_sec: 184 },
    { id: 't2', title: 'Deep Ocean Echoes', filename: 'deep_ocean.mp3', duration_sec: 245 },
    { id: 't3', title: 'Lo-Fi Study Beats', filename: 'lofi_study.mp3', duration_sec: 156 },
    { id: 't4', title: 'Synthwave Sunset', filename: 'synth_sunset.mp3', duration_sec: 210 },
    { id: 't5', title: 'Ambient Rain', filename: 'ambient_rain.mp3', duration_sec: 300 },
    { id: 't6', title: 'Cyberpunk Alley', filename: 'cyberpunk.mp3', duration_sec: 195 },
    { id: 't7', title: 'Jazz Coffee', filename: 'jazz_coffee.mp3', duration_sec: 178 },
    { id: 't8', title: 'Mountain Breeze', filename: 'mountain.mp3', duration_sec: 220 },
    { id: 't9', title: 'Urban Flow', filename: 'urban_flow.mp3', duration_sec: 190 },
    { id: 't10', title: 'Night Walk', filename: 'night_walk.mp3', duration_sec: 205 },
];

// In a real scenario, this comes from GET /api/playlists
export const MOCK_PLAYLISTS: Playlist[] = [
    { id: 'p_all', name: 'All Tracks', tracks: MOCK_TRACKS.map(t => t.id) },
    { id: 'p_focus', name: 'Focus Mode', tracks: ['t3', 't5', 't7'] },
    { id: 'p_drive', name: 'Night Drive', tracks: ['t1', 't4', 't6', 't9', 't10'] },
];

export const MOCK_AUDIO_URL = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";
// Note: In the real app, the URL would be `/api/stream/${trackId}`
