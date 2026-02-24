"use client";

import React, { useMemo } from 'react';
import { useSpeechContext } from '../context/SpeechContext';

export const FocusDisplay = () => {
    const { targetText, currentWordIndex } = useSpeechContext();
    const words = useMemo(
        () => targetText.split(/\s+/).filter(w => w.length > 0),
        [targetText]
    );

    const currentWord = currentWordIndex < words.length ? words[currentWordIndex] : "Great Job!";

    // Dynamic font size based on word length to prevent overflow
    const getFontClass = (word: string): string => {
        const len = word.length;
        if (len <= 4) return 'text-5xl sm:text-6xl md:text-7xl lg:text-8xl';
        if (len <= 8) return 'text-4xl sm:text-5xl md:text-6xl lg:text-7xl';
        if (len <= 12) return 'text-3xl sm:text-4xl md:text-5xl lg:text-6xl';
        return 'text-2xl sm:text-3xl md:text-4xl lg:text-5xl'; // Very long words
    };

    return (
        <div className="flex flex-col items-center justify-center p-6 sm:p-8 md:p-12 bg-white rounded-2xl shadow-lg border border-gray-100 mb-6 md:mb-8 w-full max-w-2xl mx-auto min-h-[180px] md:min-h-[250px] transition-all">
            <h2 className="text-gray-400 text-xs uppercase tracking-[0.2em] mb-4 md:mb-6 font-bold">Focus Word</h2>
            <div
                className={`${getFontClass(currentWord)} font-black text-gray-800 tracking-tight transition-all duration-300 ease-out transform break-all text-center max-w-full overflow-hidden`}
            >
                {currentWord}
            </div>
            <div className="mt-4 md:mt-6 text-gray-300 text-xs md:text-sm font-medium">
                {currentWordIndex + 1} / {words.length}
            </div>
        </div>
    );
};
