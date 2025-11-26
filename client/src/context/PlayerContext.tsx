import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { LoopMode, PlayerContextType, Track } from '../types';
import { musicService } from '../services/musicService';

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // State
    const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolumeState] = useState(0.8);
    const [isMuted, setIsMuted] = useState(false);
    const [isShuffle, setIsShuffle] = useState(false);
    const [loopMode, setLoopMode] = useState<LoopMode>(LoopMode.None);

    // Queue Management
    const [queue, setQueue] = useState<Track[]>([]);
    const [originalQueue, setOriginalQueue] = useState<Track[]>([]); // To restore after shuffle
    const [queueIndex, setQueueIndex] = useState(-1);

    // Initialize Audio Object
    useEffect(() => {
        audioRef.current = new Audio();
        audioRef.current.preload = 'auto';

        const audio = audioRef.current;

        const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
        const handleDurationChange = () => setDuration(audio.duration || 0);
        const handleEnded = () => {
            // We handle next track logic in a separate effect or function call, 
            // but we need to know the 'latest' loopMode state.
            // It's safer to call a stable function or use a ref for state inside event listeners if not recreated.
            // For simplicity in this structure, we'll dispatch a custom event or check refs.
            // Actually, we can just use the handleNextTrack logic which we will memoize properly.
        };

        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('durationchange', handleDurationChange);
        // audio.addEventListener('ended', handleEnded); // Added manually below to access state

        return () => {
            audio.removeEventListener('timeupdate', handleTimeUpdate);
            audio.removeEventListener('durationchange', handleDurationChange);
            // audio.removeEventListener('ended', handleEnded);
            audio.pause();
        };
    }, []);

    // Handle Playback Source
    useEffect(() => {
        if (currentTrack && audioRef.current) {
            const url = musicService.getStreamUrl(currentTrack.id);

            // Only change src if it's different to avoid reloading
            const currentSrc = audioRef.current.src;
            // Note: Audio.src resolves to absolute URL, so strictly comparing might need care.
            // Simply checking if track ID changed is usually enough in React state.

            audioRef.current.src = url;
            audioRef.current.load();

            if (isPlaying) {
                const playPromise = audioRef.current.play();
                playPromise.catch(e => {
                    console.error("Playback failed", e);
                    setIsPlaying(false);
                });
            }
        }
    }, [currentTrack]); // Intentionally not including isPlaying here to prevent loop

    // Handle Volume
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = isMuted ? 0 : volume;
        }
    }, [volume, isMuted]);

    // Play/Pause Toggle
    useEffect(() => {
        if (!audioRef.current || !currentTrack) return;
        if (isPlaying) {
            audioRef.current.play().catch(e => {
                console.error("Play error", e);
                setIsPlaying(false);
            });
        } else {
            audioRef.current.pause();
        }
    }, [isPlaying, currentTrack]);

    // Helper to shuffle array
    const shuffleArray = <T,>(array: T[]): T[] => {
        const newArr = [...array];
        for (let i = newArr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
        }
        return newArr;
    };

    const playTrack = useCallback((track: Track, contextQueue?: Track[]) => {
        let newQueue = contextQueue ? [...contextQueue] : (queue.length ? queue : [track]);

        // If we are providing a new context, allow shuffle logic to apply immediately if active
        if (contextQueue && isShuffle) {
            setOriginalQueue([...contextQueue]); // Save order
            newQueue = shuffleArray(contextQueue);
            // Ensure the selected track is first or found in the shuffle
            // Simplified: Just shuffle and find index.
        } else if (contextQueue) {
            setOriginalQueue([...contextQueue]);
        }

        const idx = newQueue.findIndex(t => t.id === track.id);
        setQueue(newQueue);
        setQueueIndex(idx !== -1 ? idx : 0);
        setCurrentTrack(track);
        setIsPlaying(true);
    }, [queue, isShuffle]);

    const togglePlay = useCallback(() => {
        if (!currentTrack && queue.length > 0) {
            playTrack(queue[0]);
            return;
        }
        setIsPlaying(prev => !prev);
    }, [currentTrack, queue, playTrack]);

    const nextTrack = useCallback(() => {
        if (queue.length === 0) return;

        if (loopMode === LoopMode.One) {
            // Loop one means seek to 0 and play
            if (audioRef.current) {
                audioRef.current.currentTime = 0;
                if (!isPlaying) setIsPlaying(true);
            }
            return;
        }

        let nextIndex = queueIndex + 1;
        if (nextIndex >= queue.length) {
            if (loopMode === LoopMode.All) {
                nextIndex = 0;
            } else {
                // Stop playback at end of queue
                setIsPlaying(false);
                return;
            }
        }

        setQueueIndex(nextIndex);
        setCurrentTrack(queue[nextIndex]);
        setIsPlaying(true);
    }, [queue, queueIndex, loopMode, isPlaying]);

    const prevTrack = useCallback(() => {
        if (queue.length === 0) return;

        // If user is more than 3 seconds in, restart track
        if (audioRef.current && audioRef.current.currentTime > 3) {
            audioRef.current.currentTime = 0;
            return;
        }

        let prevIndex = queueIndex - 1;
        if (prevIndex < 0) {
            prevIndex = queue.length - 1;
        }

        setQueueIndex(prevIndex);
        setCurrentTrack(queue[prevIndex]);
        setIsPlaying(true);
    }, [queue, queueIndex]);

    const seek = useCallback((time: number) => {
        if (audioRef.current) {
            audioRef.current.currentTime = time;
            setCurrentTime(time);
        }
    }, []);

    const setVolume = useCallback((vol: number) => {
        setVolumeState(Math.max(0, Math.min(1, vol)));
        if (vol > 0 && isMuted) setIsMuted(false);
    }, [isMuted]);

    const toggleMute = useCallback(() => setIsMuted(prev => !prev), []);

    const toggleShuffle = useCallback(() => {
        setIsShuffle(prev => {
            const newVal = !prev;
            if (newVal) {
                // Enable Shuffle: Shuffle current queue, keeping current track
                setOriginalQueue([...queue]); // Backup
                const shuffled = shuffleArray([...queue]);
                // Ideally move current track to front or find new index
                setQueue(shuffled);
                if (currentTrack) {
                    setQueueIndex(shuffled.findIndex(t => t.id === currentTrack.id));
                }
            } else {
                // Disable Shuffle: Restore original order
                if (originalQueue.length > 0) {
                    setQueue([...originalQueue]);
                    if (currentTrack) {
                        setQueueIndex(originalQueue.findIndex(t => t.id === currentTrack.id));
                    }
                }
            }
            return newVal;
        });
    }, [queue, currentTrack, originalQueue]);

    const toggleLoop = useCallback(() => {
        setLoopMode(prev => {
            if (prev === LoopMode.None) return LoopMode.All;
            if (prev === LoopMode.All) return LoopMode.One;
            return LoopMode.None;
        });
    }, []);

    // Listen for 'ended' event with access to latest state via refs or closure effect
    // A cleaner way in React hooks is using a useEffect that binds the event listener whenever the dependencies change
    // OR using a ref to hold the 'nextTrack' function.
    const nextTrackRef = useRef(nextTrack);
    useEffect(() => { nextTrackRef.current = nextTrack; }, [nextTrack]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const handleEnded = () => {
            nextTrackRef.current();
        };
        audio.addEventListener('ended', handleEnded);
        return () => audio.removeEventListener('ended', handleEnded);
    }, []);

    const value = {
        currentTrack, isPlaying, currentTime, duration, volume, isMuted, isShuffle, loopMode, queue, queueIndex,
        playTrack, togglePlay, nextTrack, prevTrack, seek, setVolume, toggleMute, toggleShuffle, toggleLoop
    };

    return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};

export const usePlayer = () => {
    const context = useContext(PlayerContext);
    if (!context) throw new Error("usePlayer must be used within PlayerProvider");
    return context;
};
