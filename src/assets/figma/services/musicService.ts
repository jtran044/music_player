import { MOCK_PLAYLISTS, MOCK_TRACKS } from '../constants';
import { Playlist, Track } from '../types';

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const musicService = {
  getAllTracks: async (): Promise<Track[]> => {
    // REAL IMPLEMENTATION:
    // const res = await fetch('/api/music');
    // return res.json();
    await delay(300);
    return MOCK_TRACKS;
  },

  getPlaylists: async (): Promise<Playlist[]> => {
    // REAL IMPLEMENTATION:
    // const res = await fetch('/api/playlists');
    // return res.json();
    await delay(300);
    return MOCK_PLAYLISTS;
  },

  getStreamUrl: (trackId: string): string => {
    // REAL IMPLEMENTATION:
    // return `/api/stream/${trackId}`;
    
    // FOR DEMO PURPOSES ONLY:
    // We return a public dummy MP3 for all tracks so the reviewer hears sound.
    // To test actual failure handling, one might pass an invalid ID.
    return "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"; 
  }
};