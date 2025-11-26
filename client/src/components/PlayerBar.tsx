import React, { useState } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { SeekBar } from './SeekBar';
import {
    Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1, Volume2, VolumeX, Maximize2, ChevronDown, Music
} from 'lucide-react';
import { LoopMode } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

export const PlayerBar: React.FC = () => {
    const {
        currentTrack, isPlaying, currentTime, duration, volume, isMuted, isShuffle, loopMode,
        togglePlay, nextTrack, prevTrack, seek, setVolume, toggleMute, toggleShuffle, toggleLoop
    } = usePlayer();

    const [isExpanded, setIsExpanded] = useState(false);

    if (!currentTrack) return null;

    return (
        <>
            {/* Mini Player / Bottom Bar */}
            <div className="fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/90 backdrop-blur-lg border-t border-white/5 px-4 py-3 md:py-4 safe-area-bottom">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">

                    {/* Track Info */}
                    <div
                        className="flex items-center gap-3 min-w-0 w-1/3 cursor-pointer md:cursor-default"
                        onClick={() => setIsExpanded(true)}
                    >
                        <div className="w-10 h-10 md:w-12 md:h-12 bg-zinc-800 rounded-md flex items-center justify-center flex-shrink-0">
                            <Music className="w-5 h-5 text-zinc-500" />
                        </div>
                        <div className="overflow-hidden">
                            <h3 className="text-sm font-medium text-white truncate">{currentTrack.title}</h3>
                            <p className="text-xs text-zinc-400 truncate hidden md:block">{currentTrack.filename}</p>
                        </div>
                    </div>

                    {/* Desktop Controls */}
                    <div className="hidden md:flex flex-col items-center w-1/3">
                        <div className="flex items-center gap-6 mb-2">
                            <button
                                onClick={toggleShuffle}
                                className={`transition ${isShuffle ? 'text-indigo-400' : 'text-zinc-400 hover:text-white'}`}
                            >
                                <Shuffle size={16} />
                            </button>
                            <button onClick={prevTrack} className="text-zinc-200 hover:text-white transition">
                                <SkipBack size={20} />
                            </button>
                            <button
                                onClick={togglePlay}
                                className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 transition"
                            >
                                {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
                            </button>
                            <button onClick={nextTrack} className="text-zinc-200 hover:text-white transition">
                                <SkipForward size={20} />
                            </button>
                            <button
                                onClick={toggleLoop}
                                className={`transition ${loopMode !== LoopMode.None ? 'text-indigo-400' : 'text-zinc-400 hover:text-white'}`}
                            >
                                {loopMode === LoopMode.One ? <Repeat1 size={16} /> : <Repeat size={16} />}
                            </button>
                        </div>
                        <SeekBar currentTime={currentTime} duration={duration} onSeek={seek} className="w-full max-w-md" />
                    </div>

                    {/* Mobile Play Button & Expand */}
                    <div className="flex md:hidden items-center gap-4">
                        <button
                            onClick={(e) => { e.stopPropagation(); togglePlay(); }}
                            className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center"
                        >
                            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
                        </button>
                    </div>

                    {/* Volume Control (Desktop) */}
                    <div className="hidden md:flex items-center justify-end w-1/3 gap-3">
                        <button onClick={toggleMute} className="text-zinc-400 hover:text-white">
                            {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                        </button>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={isMuted ? 0 : volume}
                            onChange={(e) => setVolume(parseFloat(e.target.value))}
                            className="w-24 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
                        />
                        <button onClick={() => setIsExpanded(true)} className="text-zinc-400 hover:text-white ml-2">
                            <Maximize2 size={16} />
                        </button>
                    </div>
                </div>
                {/* Mobile Mini Seek Bar */}
                <div className="md:hidden absolute top-0 left-0 right-0 h-0.5 bg-zinc-800">
                    <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${(currentTime / duration) * 100}%` }}></div>
                </div>
            </div>

            {/* Full Screen Player Overlay (Mobile & Desktop Expanded) */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed inset-0 z-50 bg-zinc-950 flex flex-col md:bg-zinc-950/95 md:backdrop-blur-xl"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-6">
                            <button onClick={() => setIsExpanded(false)} className="text-zinc-400 hover:text-white">
                                <ChevronDown size={28} />
                            </button>
                            <span className="text-xs uppercase tracking-widest text-zinc-500 font-semibold">Now Playing</span>
                            <div className="w-7"></div> {/* Spacer */}
                        </div>

                        {/* Main Content */}
                        <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-2xl mx-auto w-full">
                            {/* Art Placeholder */}
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="w-64 h-64 md:w-80 md:h-80 bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-2xl shadow-2xl flex items-center justify-center mb-10 border border-white/5"
                            >
                                <Music size={80} className="text-zinc-700" />
                            </motion.div>

                            {/* Meta */}
                            <div className="text-center mb-8 w-full">
                                <h2 className="text-2xl md:text-3xl font-bold text-white mb-2 truncate">{currentTrack.title}</h2>
                                <p className="text-zinc-400 text-sm">{currentTrack.filename}</p>
                            </div>

                            {/* Progress */}
                            <div className="w-full mb-8">
                                <SeekBar currentTime={currentTime} duration={duration} onSeek={seek} />
                            </div>

                            {/* Controls */}
                            <div className="flex items-center justify-between w-full max-w-sm mb-10">
                                <button
                                    onClick={toggleShuffle}
                                    className={`p-2 rounded-full ${isShuffle ? 'text-indigo-400 bg-indigo-500/10' : 'text-zinc-400'}`}
                                >
                                    <Shuffle size={24} />
                                </button>
                                <button onClick={prevTrack} className="p-2 text-white hover:text-zinc-300">
                                    <SkipBack size={32} fill="currentColor" />
                                </button>
                                <button
                                    onClick={togglePlay}
                                    className="w-20 h-20 bg-white text-black rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition"
                                >
                                    {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
                                </button>
                                <button onClick={nextTrack} className="p-2 text-white hover:text-zinc-300">
                                    <SkipForward size={32} fill="currentColor" />
                                </button>
                                <button
                                    onClick={toggleLoop}
                                    className={`p-2 rounded-full ${loopMode !== LoopMode.None ? 'text-indigo-400 bg-indigo-500/10' : 'text-zinc-400'}`}
                                >
                                    {loopMode === LoopMode.One ? <Repeat1 size={24} /> : <Repeat size={24} />}
                                </button>
                            </div>

                            {/* Volume (Expanded View) */}
                            <div className="w-full max-w-xs flex items-center gap-4">
                                <Volume2 size={20} className="text-zinc-500" />
                                <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.01"
                                    value={volume}
                                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                                    className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-zinc-400 [&::-webkit-slider-thumb]:rounded-full"
                                />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
