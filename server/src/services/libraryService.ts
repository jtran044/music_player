import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { parseFile } from 'music-metadata';

export interface Track {
    id: string;
    title: string;
    filename: string;
    duration_sec: number;
    path: string; // Internal use only
}

export interface Playlist {
    id: string;
    name: string;
    tracks: string[];
}

const MUSIC_DIR = path.resolve(__dirname, '../../../music/playlist');
const SUPPORTED_EXTS = ['.mp3', '.aac', '.ogg', '.wav'];

let tracksCache: Track[] = [];
let playlistsCache: Playlist[] = [];

// Helper to generate stable ID
const generateId = (filePath: string): string => {
    return crypto.createHash('sha1').update(filePath).digest('hex');
};

export const libraryService = {
    scanLibrary: async () => {
        console.log(`Scanning library at: ${MUSIC_DIR}`);
        try {
            // Ensure directory exists
            try {
                await fs.access(MUSIC_DIR);
            } catch {
                console.log("Music directory not found, creating...");
                await fs.mkdir(MUSIC_DIR, { recursive: true });
            }

            const files = await fs.readdir(MUSIC_DIR);
            const tracks: Track[] = [];

            for (const file of files) {
                const ext = path.extname(file).toLowerCase();
                if (!SUPPORTED_EXTS.includes(ext)) continue;

                const filePath = path.join(MUSIC_DIR, file);
                const id = generateId(filePath);

                // Title formatting: remove ext, replace -/_ with space
                const title = path.basename(file, ext).replace(/[-_]/g, ' ');

                let duration = 0;
                try {
                    const metadata = await parseFile(filePath);
                    duration = metadata.format.duration || 0;
                } catch (e) {
                    console.error(`Failed to parse metadata for ${file}`, e);
                }

                tracks.push({
                    id,
                    title,
                    filename: file,
                    duration_sec: Math.round(duration),
                    path: filePath
                });
            }

            tracksCache = tracks;

            // Initialize default "All Tracks" playlist
            playlistsCache = [
                {
                    id: 'all',
                    name: 'All Tracks',
                    tracks: tracks.map(t => t.id)
                }
            ];

            console.log(`Library scanned: ${tracks.length} tracks found.`);
        } catch (error) {
            console.error("Error scanning library:", error);
        }
    },

    getTracks: () => tracksCache,

    getPlaylists: () => playlistsCache,

    getTrackById: (id: string) => tracksCache.find(t => t.id === id)
};
