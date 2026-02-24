"use client";

import React, { useMemo } from 'react';
import { useSpeechContext } from '../context/SpeechContext';

// ── Memoized Word Span ──────────────────────────────────────────────
interface WordSpanProps {
    word: string;
    isRead: boolean;
    isCurrent: boolean;
    isError: boolean;
    isInActiveSegment: boolean;
    isInFutureSegment: boolean;
    isRelayMode: boolean;
    onSpeak: (word: string) => void;
}

const WordSpan = React.memo(({
    word, isRead, isCurrent, isError,
    isInActiveSegment, isInFutureSegment, isRelayMode, onSpeak
}: WordSpanProps) => {
    return (
        <span
            onClick={() => onSpeak(word)}
            title="Click to listen"
            className={`
                inline-block mr-1.5 md:mr-2 px-1 rounded-md transition-all duration-300 cursor-pointer hover:bg-indigo-50
                text-base md:text-xl
                ${isRead ? 'text-green-600 font-medium opacity-50' : ''}
                ${isCurrent
                    ? isError
                        ? 'bg-red-200 text-red-900 border border-red-300 shadow-sm mx-1 md:mx-1.5 animate-pulse'
                        : 'bg-yellow-200 text-yellow-900 font-bold scale-110 shadow-sm mx-1 md:mx-1.5'
                    : 'hover:text-indigo-600'
                }
                ${isRelayMode && !isRead && !isCurrent
                    ? isInActiveSegment
                        ? 'text-gray-700'
                        : isInFutureSegment
                            ? 'text-gray-300'
                            : ''
                    : ''
                }
            `}
        >
            {word}
        </span>
    );
});

WordSpan.displayName = 'WordSpan';

// ── Main SpeechTracker ──────────────────────────────────────────────
export const SpeechTracker = () => {
    const {
        targetText,
        currentWordIndex,
        speak,
        isError,
        mode,
        isRelayPaused,
        nextSegment,
        relaySegments,
        currentSegmentIndex,
    } = useSpeechContext();

    const words = useMemo(
        () => targetText.split(/\s+/).filter(w => w.length > 0),
        [targetText]
    );

    // Precompute segment mapping for all words
    const wordSegments = useMemo(() => {
        if (mode !== 'relay' || relaySegments.length === 0) return null;
        return words.map((_, idx) => {
            for (let i = 0; i < relaySegments.length; i++) {
                const start = i === 0 ? 0 : relaySegments[i - 1];
                const end = relaySegments[i];
                if (idx >= start && idx < end) return i;
            }
            return relaySegments.length - 1;
        });
    }, [words, relaySegments, mode]);

    return (
        <div className="relative p-4 md:p-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-200/50 leading-loose text-base md:text-xl text-gray-500 max-w-2xl mx-auto">

            {/* Relay Mode Turn Overlay */}
            {mode === 'relay' && isRelayPaused && (
                <div className="absolute inset-0 z-10 bg-white/95 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6 md:p-8 text-center">
                    <div className="bg-purple-100 p-3 md:p-4 rounded-full mb-4 text-purple-600 animate-bounce">
                        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                    </div>
                    <h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-2">Segment {currentSegmentIndex + 1} Complete!</h3>
                    <p className="text-gray-500 mb-6 font-medium text-sm md:text-base">Pass the device to the next reader.</p>
                    <button
                        onClick={nextSegment}
                        className="px-6 md:px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-full font-bold shadow-lg hover:shadow-purple-500/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm md:text-base"
                    >
                        I&apos;m Ready! Start Next Turn
                    </button>
                </div>
            )}

            {/* Relay Mode Segment Labels */}
            {mode === 'relay' && relaySegments.length > 0 && (
                <div className="flex gap-1.5 md:gap-2 mb-3 md:mb-4 flex-wrap">
                    {relaySegments.map((_, segIdx) => (
                        <span
                            key={segIdx}
                            className={`text-xs px-2 md:px-3 py-1 rounded-full font-medium transition-all ${segIdx < currentSegmentIndex
                                    ? 'bg-green-100 text-green-600'
                                    : segIdx === currentSegmentIndex
                                        ? 'bg-purple-100 text-purple-600 ring-2 ring-purple-300'
                                        : 'bg-gray-100 text-gray-400'
                                }`}
                        >
                            Seg {segIdx + 1}
                        </span>
                    ))}
                </div>
            )}

            {words.map((word, index) => {
                const isRead = index < currentWordIndex;
                const isCurrent = index === currentWordIndex;
                const wordSeg = wordSegments ? wordSegments[index] : -1;

                return (
                    <WordSpan
                        key={index}
                        word={word}
                        isRead={isRead}
                        isCurrent={isCurrent}
                        isError={isCurrent && isError}
                        isInActiveSegment={wordSeg === currentSegmentIndex}
                        isInFutureSegment={wordSeg > currentSegmentIndex}
                        isRelayMode={mode === 'relay'}
                        onSpeak={speak}
                    />
                );
            })}
        </div>
    );
};
