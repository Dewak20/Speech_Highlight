"use client";

import React from 'react';
import { useSpeechContext } from '../context/SpeechContext';
import { Activity, Target, AlertTriangle, Zap } from 'lucide-react';

export const StatsPanel = () => {
    const {
        isListening,
        isCompleted,
        wpm,
        accuracy,
        errorWords,
        mode,
    } = useSpeechContext();

    // Only show when listening or after some progress
    if (!isListening && wpm === 0) return null;
    if (isCompleted) return null;

    const topErrors = errorWords.slice(0, 3);

    return (
        <div className="w-full max-w-2xl mx-auto mt-4 md:mt-6">
            <div className="flex flex-wrap gap-3 md:gap-4 justify-center">
                {/* WPM */}
                <div className="flex items-center gap-2 px-3 md:px-4 py-2 bg-blue-50 rounded-xl border border-blue-100">
                    <Zap className="w-4 h-4 text-blue-500" />
                    <div className="text-xs text-blue-400 font-medium">WPM</div>
                    <div className="text-lg md:text-xl font-bold text-blue-700">{wpm}</div>
                </div>

                {/* Accuracy */}
                <div className="flex items-center gap-2 px-3 md:px-4 py-2 bg-green-50 rounded-xl border border-green-100">
                    <Target className="w-4 h-4 text-green-500" />
                    <div className="text-xs text-green-400 font-medium">Accuracy</div>
                    <div className="text-lg md:text-xl font-bold text-green-700">{accuracy}%</div>
                </div>

                {/* Listening Status */}
                {isListening && (
                    <div className="flex items-center gap-2 px-3 md:px-4 py-2 bg-emerald-50 rounded-xl border border-emerald-100">
                        <Activity className="w-4 h-4 text-emerald-500 animate-pulse" />
                        <div className="text-sm font-medium text-emerald-600">Live</div>
                    </div>
                )}
            </div>

            {/* Error Words — show only if there are errors */}
            {topErrors.length > 0 && (
                <div className="flex items-center justify-center gap-2 mt-3 flex-wrap">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-xs text-amber-500 font-medium">Tricky words:</span>
                    {topErrors.map((err) => (
                        <span
                            key={err.word}
                            className="text-xs px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full border border-amber-100 font-medium"
                        >
                            {err.word} ({err.count}×)
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
};
