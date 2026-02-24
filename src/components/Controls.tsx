"use client";

import React, { useState } from 'react';
import { useSpeechContext } from '../context/SpeechContext';
import { TEXT_PRESETS } from '../context/SpeechContext';
import { Mic, MicOff, RotateCcw, Globe, Volume2, Edit, Check, Clock, Flag, Users, BookOpen } from 'lucide-react';

export const Controls = () => {
    const {
        isListening,
        startListening,
        stopListening,
        reset,
        language,
        setLanguage,
        isMicrophoneAvailable,
        progress,
        speak,
        targetText,
        setTargetText,
        mode,
        setMode,
        elapsedTime,
        penaltyCount,
        loadPreset,
    } = useSpeechContext();

    const [isEditing, setIsEditing] = useState(false);
    const [tempText, setTempText] = useState("");
    const [showPresets, setShowPresets] = useState(false);

    const handleEditClick = () => {
        setTempText(targetText);
        setIsEditing(true);
    };

    const handleSaveText = () => {
        setTargetText(tempText);
        reset();
        setIsEditing(false);
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
    };

    const toggleListening = () => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };

    const handlePresetSelect = (presetId: string) => {
        loadPreset(presetId);
        setShowPresets(false);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const filteredPresets = TEXT_PRESETS.filter(p => p.language === language);
    const difficultyColors = {
        easy: 'bg-green-100 text-green-700',
        medium: 'bg-yellow-100 text-yellow-700',
        hard: 'bg-red-100 text-red-700',
    };

    return (
        <div className="flex flex-col items-center gap-4 md:gap-6 mt-6 md:mt-10 w-full max-w-2xl mx-auto">

            {/* Mode Selector */}
            <div className="flex bg-gray-100 p-1 rounded-lg w-full sm:w-auto">
                {(['practice', 'speed-run', 'relay'] as const).map((m) => (
                    <button
                        key={m}
                        onClick={() => { setMode(m); reset(); }}
                        aria-pressed={mode === m}
                        className={`flex-1 sm:flex-initial px-3 md:px-4 py-2.5 md:py-2 rounded-md text-xs md:text-sm font-medium transition-all min-h-[44px] ${mode === m
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        {m === 'practice' ? '📖 Practice' : m === 'speed-run' ? '🏎️ Speed Run' : '🤝 Relay'}
                    </button>
                ))}
            </div>

            {/* Speed Run Stats */}
            {mode === 'speed-run' && (
                <div className="flex gap-4 md:gap-6 text-xl md:text-2xl font-bold text-gray-700">
                    <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 md:w-6 md:h-6 text-blue-500" />
                        <span>{formatTime(elapsedTime)}</span>
                    </div>
                    {penaltyCount > 0 && (
                        <div className="flex items-center gap-2 text-red-500 animate-pulse">
                            <Flag className="w-5 h-5 md:w-6 md:h-6" />
                            <span>+{penaltyCount * 2}s</span>
                        </div>
                    )}
                </div>
            )}

            {/* Relay Stats */}
            {mode === 'relay' && (
                <div className="flex gap-3 md:gap-4 items-center px-3 md:px-4 py-2 bg-purple-50 rounded-full border border-purple-100">
                    <Users className="w-4 h-4 md:w-5 md:h-5 text-purple-600" />
                    <span className="font-medium text-purple-900 text-sm md:text-base">Relay Mode: Team Play</span>
                </div>
            )}

            {/* Progress Bar */}
            <div className="w-full">
                <div
                    className="w-full bg-gray-200 rounded-full h-2 md:h-2.5"
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Reading progress: ${progress}%`}
                >
                    <div
                        className="bg-blue-600 h-2 md:h-2.5 rounded-full transition-all duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
                <div className="text-right text-xs text-gray-500 mt-1 font-medium">{progress}% Completed</div>
            </div>

            {/* Custom Text Editor Modal */}
            {isEditing && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-5 md:p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Edit Text</h3>
                        <textarea
                            value={tempText}
                            onChange={(e) => setTempText(e.target.value)}
                            className="w-full h-32 md:h-40 p-3 md:p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mb-4 resize-none text-gray-800 text-sm md:text-base"
                            placeholder="Enter text to read..."
                            autoFocus
                        />
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={handleCancelEdit}
                                className="px-4 py-2.5 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition-colors min-h-[44px]"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveText}
                                className="px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 min-h-[44px]"
                            >
                                <Check className="w-4 h-4" /> Save Text
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Text Presets Dropdown */}
            {showPresets && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-5 md:p-6 max-h-[80vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900">Choose a Text</h3>
                            <button
                                onClick={() => setShowPresets(false)}
                                className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                                aria-label="Close presets"
                            >
                                ✕
                            </button>
                        </div>

                        {filteredPresets.length === 0 ? (
                            <p className="text-gray-400 text-center py-8">No presets available for this language.</p>
                        ) : (
                            <div className="space-y-3">
                                {filteredPresets.map((preset) => (
                                    <button
                                        key={preset.id}
                                        onClick={() => handlePresetSelect(preset.id)}
                                        className="w-full text-left p-3 md:p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50/50 transition-all group min-h-[44px]"
                                    >
                                        <div className="flex items-center gap-2 mb-1.5 md:mb-2">
                                            <span className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors text-sm md:text-base">
                                                {preset.title}
                                            </span>
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${difficultyColors[preset.difficulty]}`}>
                                                {preset.difficulty}
                                            </span>
                                        </div>
                                        <p className="text-xs md:text-sm text-gray-400 line-clamp-2">
                                            {preset.text}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Main Controls */}
            <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4 w-full">

                {/* Language Selector */}
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Globe className="h-4 w-4 md:h-5 md:w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                    </div>
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="pl-9 md:pl-10 pr-6 md:pr-8 py-3 bg-white border border-gray-200 text-gray-700 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 appearance-none font-medium shadow-sm cursor-pointer hover:bg-gray-50 transition-all text-sm md:text-base min-h-[44px]"
                        aria-label="Select language"
                        suppressHydrationWarning
                    >
                        <option value="en-US">English (US)</option>
                        <option value="id-ID">Bahasa Indonesia</option>
                    </select>
                </div>

                {/* Start/Stop Button */}
                <button
                    onClick={toggleListening}
                    aria-label={isListening ? 'Stop recording' : 'Start speaking'}
                    className={`
                        flex items-center gap-2 md:gap-3 px-5 md:px-8 py-3 rounded-full font-bold text-white transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 active:scale-95 min-h-[44px] text-sm md:text-base
                        ${isListening
                            ? 'bg-red-500 hover:bg-red-600 shadow-red-500/30'
                            : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/30'
                        }
                    `}
                >
                    {isListening ? (
                        <>
                            <MicOff size={18} className="animate-pulse" />
                            <span>Stop</span>
                        </>
                    ) : (
                        <>
                            <Mic size={18} />
                            <span>Start Speaking</span>
                        </>
                    )}
                </button>

                {/* Action Buttons Row */}
                <div className="flex items-center gap-2 md:gap-3">
                    {/* TTS Button */}
                    <button
                        onClick={() => speak(targetText)}
                        className="p-3 rounded-full bg-indigo-100 text-indigo-600 hover:bg-indigo-200 transition-all hover:scale-105 active:scale-95 min-w-[44px] min-h-[44px]"
                        title="Listen to text"
                        aria-label="Listen to the text being read aloud"
                    >
                        <Volume2 className="w-5 h-5 md:w-6 md:h-6" />
                    </button>

                    {/* Presets Button */}
                    <button
                        onClick={() => setShowPresets(true)}
                        className="p-3 rounded-full bg-emerald-100 text-emerald-600 hover:bg-emerald-200 transition-all hover:scale-105 active:scale-95 min-w-[44px] min-h-[44px]"
                        title="Text Presets"
                        aria-label="Choose a preset text"
                    >
                        <BookOpen className="w-5 h-5 md:w-6 md:h-6" />
                    </button>

                    {/* Edit Button */}
                    <button
                        onClick={handleEditClick}
                        className="p-3 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all hover:scale-105 active:scale-95 min-w-[44px] min-h-[44px]"
                        title="Edit Text"
                        aria-label="Edit the text to read"
                    >
                        <Edit className="w-5 h-5 md:w-6 md:h-6" />
                    </button>

                    {/* Reset Button */}
                    <button
                        onClick={reset}
                        className="p-3 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all hover:scale-105 active:scale-95 min-w-[44px] min-h-[44px]"
                        title="Reset Progress"
                        aria-label="Reset reading progress"
                    >
                        <RotateCcw className="w-5 h-5 md:w-6 md:h-6" />
                    </button>
                </div>
            </div>

            <div
                className={`text-xs md:text-sm font-medium transition-colors duration-300 ${isListening ? 'text-green-500 animate-pulse' : 'text-gray-400'}`}
                role="status"
                aria-live="polite"
            >
                {!isMicrophoneAvailable ? (
                    <span className="text-red-500">Microphone access denied. Please allow permission.</span>
                ) : isListening ? (
                    '●  Listening to your voice...'
                ) : (
                    '●  Microphone is off'
                )}
            </div>
        </div>
    );
};
