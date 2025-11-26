import React, { useState, useEffect, useRef } from 'react';

interface SeekBarProps {
    currentTime: number;
    duration: number;
    onSeek: (time: number) => void;
    className?: string;
}

export const SeekBar: React.FC<SeekBarProps> = ({ currentTime, duration, onSeek, className }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [localTime, setLocalTime] = useState(currentTime);
    const progressBarRef = useRef<HTMLDivElement>(null);

    // Sync with prop time unless dragging
    useEffect(() => {
        if (!isDragging) {
            setLocalTime(currentTime);
        }
    }, [currentTime, isDragging]);

    const calculateTime = (e: MouseEvent | TouchEvent | React.MouseEvent | React.TouchEvent) => {
        if (!progressBarRef.current) return 0;
        const rect = progressBarRef.current.getBoundingClientRect();
        const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        return ratio * duration;
    };

    const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
        setIsDragging(true);
        const newTime = calculateTime(e);
        setLocalTime(newTime);
    };

    const handleMove = (e: MouseEvent | TouchEvent) => {
        if (isDragging) {
            const newTime = calculateTime(e);
            setLocalTime(newTime);
        }
    };

    const handleEnd = (e: MouseEvent | TouchEvent) => {
        if (isDragging) {
            // Calculate final time one last time in case of a tap-release
            // Note: For touch end, touches is empty, so we rely on last localTime or changedTouches if needed.
            // Simpler: Just commit the localTime.
            onSeek(localTime);
            setIsDragging(false);
        }
    };

    // Global event listeners for drag
    useEffect(() => {
        if (isDragging) {
            window.addEventListener('mousemove', handleMove);
            window.addEventListener('mouseup', handleEnd);
            window.addEventListener('touchmove', handleMove);
            window.addEventListener('touchend', handleEnd);
        } else {
            window.removeEventListener('mousemove', handleMove);
            window.removeEventListener('mouseup', handleEnd);
            window.removeEventListener('touchmove', handleMove);
            window.removeEventListener('touchend', handleEnd);
        }
        return () => {
            window.removeEventListener('mousemove', handleMove);
            window.removeEventListener('mouseup', handleEnd);
            window.removeEventListener('touchmove', handleMove);
            window.removeEventListener('touchend', handleEnd);
        };
    }, [isDragging, localTime, duration]); // Added deps to be safe

    const formatTime = (time: number) => {
        if (isNaN(time)) return "00:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const percentage = duration > 0 ? (localTime / duration) * 100 : 0;

    return (
        <div className={`flex flex-col w-full group ${className}`}>
            <div
                ref={progressBarRef}
                className="relative h-6 flex items-center cursor-pointer"
                onMouseDown={handleStart}
                onTouchStart={handleStart}
            >
                {/* Background Track */}
                <div className="absolute w-full h-1 bg-zinc-700/50 rounded-full overflow-hidden group-hover:h-1.5 transition-all">
                    {/* Progress */}
                    <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${percentage}%` }}
                    />
                </div>

                {/* Thumb (Only visible on hover or drag) */}
                <div
                    className={`absolute h-3 w-3 bg-white rounded-full shadow-lg transform -translate-x-1/2 transition-opacity duration-200 ${isDragging ? 'opacity-100 scale-125' : 'opacity-0 group-hover:opacity-100'}`}
                    style={{ left: `${percentage}%` }}
                />
            </div>

            <div className="flex justify-between text-xs text-zinc-400 -mt-1 font-mono">
                <span>{formatTime(localTime)}</span>
                <span>{formatTime(duration)}</span>
            </div>
        </div>
    );
};
