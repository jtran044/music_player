import React, { useEffect, useState } from 'react';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import { PlayerBar } from './components/PlayerBar';
import { musicService } from './services/musicService';
import { Playlist, Track } from './types';
import { ListMusic, Play, Clock, Search, Menu, X } from 'lucide-react';

const MainContent = () => {
    const { playTrack, currentTrack, isPlaying } = usePlayer();
    const [tracks, setTracks] = useState<Track[]>([]);
    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [selectedPlaylistId, setSelectedPlaylistId] = useState<string>('all');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        // Initial Data Fetch
        const loadData = async () => {
            const [fetchedTracks, fetchedPlaylists] = await Promise.all([
                musicService.getAllTracks(),
                musicService.getPlaylists()
            ]);
            setTracks(fetchedTracks);
            setPlaylists(fetchedPlaylists);
        };
        loadData();
    }, []);

    const getFilteredTracks = () => {
        let list = tracks;

        // Filter by Playlist
        if (selectedPlaylistId !== 'all') {
            const playlist = playlists.find(p => p.id === selectedPlaylistId);
            if (playlist) {
                // Filter tracks that are in the playlist ID list
                list = tracks.filter(t => playlist.tracks.includes(t.id));
            }
        }

        // Filter by Search
        if (searchQuery) {
            const lowerQ = searchQuery.toLowerCase();
            list = list.filter(t => t.title.toLowerCase().includes(lowerQ));
        }

        return list;
    };

    const filteredTracks = getFilteredTracks();

    const handleTrackClick = (track: Track) => {
        playTrack(track, filteredTracks);
    };

    const formatDuration = (sec: number) => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className="flex h-screen bg-zinc-950 text-zinc-200 overflow-hidden">

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-20 bg-black/50 md:hidden backdrop-blur-sm"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
        fixed md:static inset-y-0 left-0 z-30 w-64 bg-zinc-900 border-r border-white/5 transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
                <div className="p-6">
                    <div className="flex items-center gap-2 mb-8 text-indigo-500">
                        <h1 className="text-xl font-bold tracking-tight text-white">Aura Music</h1>
                    </div>

                    <nav className="space-y-1">
                        <div className="px-3 py-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                            Library
                        </div>
                        <button
                            onClick={() => { setSelectedPlaylistId('all'); setSidebarOpen(false); }}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${selectedPlaylistId === 'all' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'}`}
                        >
                            <ListMusic size={18} />
                            All Tracks
                        </button>

                        <div className="mt-8 px-3 py-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                            Playlists
                        </div>
                        {playlists.map(pl => (
                            <button
                                key={pl.id}
                                onClick={() => { setSelectedPlaylistId(pl.id); setSidebarOpen(false); }}
                                className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${selectedPlaylistId === pl.id ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'}`}
                            >
                                <span className="w-4 h-4 rounded-full bg-zinc-700 flex items-center justify-center text-[8px] text-zinc-300">#</span>
                                {pl.name}
                            </button>
                        ))}
                    </nav>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col relative min-w-0">
                {/* Header */}
                <header className="h-16 border-b border-white/5 flex items-center justify-between px-4 md:px-8 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-10">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden text-zinc-400">
                            {sidebarOpen ? <X /> : <Menu />}
                        </button>
                        <h2 className="text-lg font-semibold text-white">
                            {selectedPlaylistId === 'all' ? 'All Tracks' : playlists.find(p => p.id === selectedPlaylistId)?.name}
                        </h2>
                    </div>

                    <div className="relative w-40 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
                        <input
                            type="text"
                            placeholder="Search tracks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-zinc-900 border border-white/10 rounded-full py-1.5 pl-9 pr-4 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 placeholder-zinc-600"
                        />
                    </div>
                </header>

                {/* Track List */}
                <div className="flex-1 overflow-y-auto pb-32">
                    <div className="min-w-full inline-block align-middle">
                        <div className="md:px-8">
                            {/* Table Header */}
                            <div className="grid grid-cols-[auto_1fr_auto] md:grid-cols-[auto_1fr_1fr_auto] gap-4 px-4 py-3 text-xs font-medium text-zinc-500 uppercase border-b border-white/5">
                                <div className="w-8 text-center">#</div>
                                <div>Title</div>
                                <div className="hidden md:block">File</div>
                                <div className="w-12 text-right"><Clock size={14} className="inline" /></div>
                            </div>

                            {/* Rows */}
                            {filteredTracks.length === 0 ? (
                                <div className="p-8 text-center text-zinc-500 text-sm">No tracks found.</div>
                            ) : (
                                filteredTracks.map((track, index) => {
                                    const isCurrent = currentTrack?.id === track.id;
                                    return (
                                        <div
                                            key={track.id}
                                            onClick={() => handleTrackClick(track)}
                                            className={`
                           group grid grid-cols-[auto_1fr_auto] md:grid-cols-[auto_1fr_1fr_auto] gap-4 px-4 py-3 text-sm items-center cursor-pointer border-b border-white/5 hover:bg-white/5 transition-colors
                           ${isCurrent ? 'bg-white/5' : ''}
                         `}
                                        >
                                            <div className="w-8 text-center text-zinc-500 flex justify-center">
                                                {isCurrent && isPlaying ? (
                                                    <div className="w-3 h-3 relative flex items-center justify-center">
                                                        <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75 animate-ping"></span>
                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                                                    </div>
                                                ) : (
                                                    <span className="group-hover:hidden">{index + 1}</span>
                                                )}
                                                <Play size={14} className="hidden group-hover:block text-zinc-300" />
                                            </div>

                                            <div className={`font-medium ${isCurrent ? 'text-indigo-400' : 'text-zinc-300 group-hover:text-white'}`}>
                                                {track.title}
                                            </div>

                                            <div className="hidden md:block text-zinc-500 truncate">
                                                {track.filename}
                                            </div>

                                            <div className="w-12 text-right text-zinc-500 font-mono text-xs">
                                                {formatDuration(track.duration_sec)}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </main>

            <PlayerBar />
        </div>
    );
};

export default function App() {
    return (
        <PlayerProvider>
            <MainContent />
        </PlayerProvider>
    );
}
