"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useSpeechContext } from '../context/SpeechContext';
import { WordMatchQuality } from '../hooks/useWordMatcher';
import { RotateCcw, Volume2, X, Trophy, Star, Zap, Target } from 'lucide-react';

// ── Animated Score Circle ─────────────────────────────────────────
const ScoreCircle = ({ score, size = 160 }: { score: number; size?: number }) => {
    const [animatedScore, setAnimatedScore] = useState(0);
    const radius = (size - 16) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

    useEffect(() => {
        let frame: number;
        const duration = 1200;
        const start = performance.now();

        const animate = (now: number) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            setAnimatedScore(Math.round(score * eased));
            if (progress < 1) frame = requestAnimationFrame(animate);
        };

        frame = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frame);
    }, [score]);

    const getColor = () => {
        if (animatedScore >= 80) return { stroke: '#22c55e', text: 'text-green-500', bg: 'bg-green-50', label: 'Excellent!' };
        if (animatedScore >= 60) return { stroke: '#f59e0b', text: 'text-amber-500', bg: 'bg-amber-50', label: 'Good' };
        if (animatedScore >= 40) return { stroke: '#f97316', text: 'text-orange-500', bg: 'bg-orange-50', label: 'Keep Practicing' };
        return { stroke: '#ef4444', text: 'text-red-500', bg: 'bg-red-50', label: 'Needs Work' };
    };

    const color = getColor();

    return (
        <div className="flex flex-col items-center">
            <div className="relative" style={{ width: size, height: size }}>
                <svg width={size} height={size} className="-rotate-90">
                    {/* Background circle */}
                    <circle
                        cx={size / 2} cy={size / 2} r={radius}
                        fill="none" stroke="#e5e7eb" strokeWidth="10"
                    />
                    {/* Score arc */}
                    <circle
                        cx={size / 2} cy={size / 2} r={radius}
                        fill="none" stroke={color.stroke} strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        className="transition-all duration-100"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-4xl md:text-5xl font-black ${color.text}`}>
                        {animatedScore}%
                    </span>
                </div>
            </div>
            <span className={`mt-2 text-sm font-semibold ${color.text} px-3 py-1 rounded-full ${color.bg}`}>
                {color.label}
            </span>
        </div>
    );
};

// ── Quality Badge Colors ──────────────────────────────────────────
const qualityConfig: Record<WordMatchQuality, { bg: string; text: string; border: string; label: string }> = {
    perfect: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200', label: 'Perfect' },
    good: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', label: 'Close' },
    missed: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', label: 'Missed' },
    pending: { bg: 'bg-gray-100', text: 'text-gray-400', border: 'border-gray-200', label: 'Skipped' },
};

// ── Word Detail Popup ─────────────────────────────────────────────
interface WordDetailProps {
    targetWord: string;
    spokenAs: string | null;
    quality: WordMatchQuality;
    distance: number;
    onClose: () => void;
    onSpeak: (word: string) => void;
}

const WordDetail = ({ targetWord, spokenAs, quality, distance, onClose, onSpeak }: WordDetailProps) => {
    const config = qualityConfig[quality];

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div
                className="bg-white rounded-2xl shadow-2xl p-5 md:p-6 w-full max-w-xs relative animate-in"
                onClick={e => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 p-1 hover:bg-gray-100 rounded-full text-gray-400"
                >
                    <X size={18} />
                </button>

                {/* Quality Badge */}
                <div className="flex justify-center mb-4">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${config.bg} ${config.text} ${config.border} border`}>
                        {config.label}
                    </span>
                </div>

                {/* Target Word */}
                <div className="text-center mb-4">
                    <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Target</div>
                    <div className={`text-3xl font-black ${config.text}`}>{targetWord}</div>
                </div>

                {/* You Said */}
                {spokenAs && (
                    <div className="text-center mb-4 p-3 bg-gray-50 rounded-xl">
                        <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">You Said</div>
                        <div className="text-xl font-bold text-gray-700">{spokenAs}</div>
                        {distance > 0 && (
                            <div className="text-xs text-gray-400 mt-1">Distance: {distance}</div>
                        )}
                    </div>
                )}

                {!spokenAs && (
                    <div className="text-center mb-4 p-3 bg-gray-50 rounded-xl">
                        <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">You Said</div>
                        <div className="text-sm text-gray-400 italic">Not detected</div>
                    </div>
                )}

                {/* Listen Button */}
                <button
                    onClick={() => onSpeak(targetWord)}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                >
                    <Volume2 size={18} /> Listen to Pronunciation
                </button>
            </div>
        </div>
    );
};

// ── Main Pronunciation Review Component ───────────────────────────
export const PronunciationReview = () => {
    const {
        isCompleted, wordScores, pronunciationScore, reset, speak,
        mode, elapsedTime, penaltyCount, wpm, accuracy,
        segmentCount, sessionHistory,
    } = useSpeechContext();

    const [selectedWord, setSelectedWord] = useState<number | null>(null);

    if (!isCompleted) return null;

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const perfectCount = wordScores.filter(s => s.quality === 'perfect').length;
    const goodCount = wordScores.filter(s => s.quality === 'good').length;
    const missedCount = wordScores.filter(s => s.quality === 'missed' || s.quality === 'pending').length;
    const sessionNumber = sessionHistory.length;

    return (
        <>
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 md:p-4">
                <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md relative overflow-hidden max-h-[92vh] overflow-y-auto">
                    {/* Header Stripe */}
                    <div className="h-2 bg-gradient-to-r from-green-400 via-amber-400 to-red-400"></div>

                    <div className="p-5 md:p-6">
                        {/* Title */}
                        <div className="text-center mb-1">
                            <h2 className="text-xl md:text-2xl font-black text-gray-800">Pronunciation Review</h2>
                            <p className="text-xs text-gray-400">Session #{sessionNumber} • {mode === 'speed-run' ? '🏎️ Speed Run' : mode === 'relay' ? `🤝 Relay (${segmentCount} segments)` : '📖 Practice'}</p>
                        </div>

                        {/* Score Circle */}
                        <div className="flex justify-center my-5">
                            <ScoreCircle score={pronunciationScore} />
                        </div>

                        {/* Stats Row */}
                        <div className="grid grid-cols-3 gap-2 mb-5">
                            <div className="flex flex-col items-center p-2 bg-blue-50 rounded-xl">
                                <Zap className="w-4 h-4 text-blue-500 mb-1" />
                                <div className="text-lg font-bold text-blue-700">{wpm}</div>
                                <div className="text-[10px] text-blue-400 font-medium">WPM</div>
                            </div>
                            <div className="flex flex-col items-center p-2 bg-green-50 rounded-xl">
                                <Target className="w-4 h-4 text-green-500 mb-1" />
                                <div className="text-lg font-bold text-green-700">{accuracy}%</div>
                                <div className="text-[10px] text-green-400 font-medium">Accuracy</div>
                            </div>
                            <div className="flex flex-col items-center p-2 bg-purple-50 rounded-xl">
                                <Star className="w-4 h-4 text-purple-500 mb-1" />
                                <div className="text-lg font-bold text-purple-700">{formatTime(elapsedTime)}</div>
                                <div className="text-[10px] text-purple-400 font-medium">Time</div>
                            </div>
                        </div>

                        {/* Word Quality Breakdown */}
                        <div className="flex gap-2 justify-center mb-4">
                            <div className="flex items-center gap-1.5 text-xs">
                                <div className="w-3 h-3 rounded-full bg-green-400"></div>
                                <span className="text-gray-600 font-medium">{perfectCount} Perfect</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs">
                                <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                                <span className="text-gray-600 font-medium">{goodCount} Close</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs">
                                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                                <span className="text-gray-600 font-medium">{missedCount} Missed</span>
                            </div>
                        </div>

                        {/* Color-Coded Text — Click any word for details */}
                        <div className="bg-gray-50 rounded-xl p-4 mb-5 border border-gray-100">
                            <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-2 font-bold">Tap any word for details</div>
                            <div className="leading-relaxed text-base md:text-lg">
                                {wordScores.map((ws, i) => {
                                    const wordColor =
                                        ws.quality === 'perfect' ? 'text-green-600 bg-green-50 border-green-200' :
                                            ws.quality === 'good' ? 'text-amber-600 bg-amber-50 border-amber-200' :
                                                'text-red-600 bg-red-50 border-red-200';

                                    return (
                                        <span
                                            key={i}
                                            onClick={() => setSelectedWord(i)}
                                            className={`
                                                inline-block mr-1 mb-1 px-1.5 py-0.5 rounded-md border cursor-pointer
                                                font-medium transition-all hover:scale-105 hover:shadow-sm
                                                ${wordColor}
                                            `}
                                        >
                                            {ws.targetWord}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Speed Run specific */}
                        {mode === 'speed-run' && penaltyCount > 0 && (
                            <div className="text-center text-sm text-red-500 mb-4">
                                ⚠ {penaltyCount} penalties (+{penaltyCount * 2}s)
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                            <button
                                onClick={() => speak(wordScores.map(w => w.targetWord).join(' '))}
                                className="flex-1 py-3 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors min-h-[48px]"
                            >
                                <Volume2 size={18} /> Listen
                            </button>
                            <button
                                onClick={reset}
                                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-lg hover:shadow-blue-500/30 min-h-[48px]"
                            >
                                <RotateCcw size={18} /> Try Again
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Word Detail Popup */}
            {selectedWord !== null && wordScores[selectedWord] && (
                <WordDetail
                    targetWord={wordScores[selectedWord].targetWord}
                    spokenAs={wordScores[selectedWord].spokenAs}
                    quality={wordScores[selectedWord].quality}
                    distance={wordScores[selectedWord].distance}
                    onClose={() => setSelectedWord(null)}
                    onSpeak={speak}
                />
            )}
        </>
    );
};
