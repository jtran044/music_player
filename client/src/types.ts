export interface Track {
    id: string;
    title: string;
    filename: string;
    duration_sec: number;
}

export interface Playlist {
    id: string;
    name: string;
    tracks: string[]; // Array of Track IDs
}

export enum LoopMode {
    None = 'none',
    One = 'one',
    All = 'all',
}

export interface PlayerState {
    currentTrack: Track | null;
    isPlaying: boolean;
    currentTime: number;
    duration: number;
    volume: number;
    isMuted: boolean;
    isShuffle: boolean;
    loopMode: LoopMode;
    queue: Track[];
    queueIndex: number;
}

export interface PlayerContextType extends PlayerState {
    playTrack: (track: Track, playlistContext?: Track[]) => void;
    togglePlay: () => void;
    nextTrack: () => void;
    prevTrack: () => void;
    seek: (time: number) => void;
    setVolume: (vol: number) => void;
    toggleMute: () => void;
    toggleShuffle: () => void;
    toggleLoop: () => void;
}
