import { Playlist, Track } from '../types';

const API_BASE = 'http://localhost:3000';

export const musicService = {
    getAllTracks: async (): Promise<Track[]> => {
        try {
            const res = await fetch(`${API_BASE}/api/music`);
            if (!res.ok) throw new Error('Failed to fetch tracks');
            return res.json();
        } catch (error) {
            console.error(error);
            return [];
        }
    },

    getPlaylists: async (): Promise<Playlist[]> => {
        try {
            const res = await fetch(`${API_BASE}/api/playlists`);
            if (!res.ok) throw new Error('Failed to fetch playlists');
            return res.json();
        } catch (error) {
            console.error(error);
            return [];
        }
    },

    getStreamUrl: (trackId: string): string => {
        return `${API_BASE}/api/stream/${trackId}`;
    }
};
