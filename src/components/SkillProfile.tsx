"use client";

import React, { useState, useMemo } from 'react';
import { useSpeechContext } from '../context/SpeechContext';
import { X, Trash2, TrendingUp, Award, Volume2, Zap, Target, Activity, BookOpen } from 'lucide-react';

// ── Skill Ring Component ──────────────────────────────────────────
const SkillRing = ({
    label, value, maxValue, color, icon
}: {
    label: string; value: number; maxValue: number; color: string; icon: React.ReactNode;
}) => {
    const size = 90;
    const radius = 34;
    const circumference = 2 * Math.PI * radius;
    const ratio = Math.min(value / maxValue, 1);
    const strokeDashoffset = circumference - ratio * circumference;

    return (
        <div className="flex flex-col items-center">
            <div className="relative" style={{ width: size, height: size }}>
                <svg width={size} height={size} className="-rotate-90">
                    <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e5e7eb" strokeWidth="6" />
                    <circle
                        cx={size / 2} cy={size / 2} r={radius}
                        fill="none" stroke={color} strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    {icon}
                    <span className="text-sm font-bold text-gray-700 mt-0.5">
                        {typeof value === 'number' && maxValue === 100 ? `${value}%` : value}
                    </span>
                </div>
            </div>
            <span className="text-[10px] text-gray-500 font-medium mt-1">{label}</span>
        </div>
    );
};

// ── Main Skill Profile Component ──────────────────────────────────
export const SkillProfile = ({ onClose }: { onClose: () => void }) => {
    const { sessionHistory, clearHistory } = useSpeechContext();
    const [showConfirmClear, setShowConfirmClear] = useState(false);

    // Aggregate stats from all sessions
    const stats = useMemo(() => {
        if (sessionHistory.length === 0) {
            return {
                avgPronunciation: 0,
                avgWpm: 0,
                avgAccuracy: 0,
                totalSessions: 0,
                totalWords: 0,
                topErrors: [] as { word: string; count: number }[],
                recentSessions: [] as typeof sessionHistory,
                bestWpm: 0,
                streak: 0,
            };
        }

        const totalSessions = sessionHistory.length;
        const avgWpm = Math.round(sessionHistory.reduce((s, h) => s + h.wpm, 0) / totalSessions);
        const avgAccuracy = Math.round(sessionHistory.reduce((s, h) => s + h.accuracy, 0) / totalSessions);
        const totalWords = sessionHistory.reduce((s, h) => s + h.totalWords, 0);
        const bestWpm = Math.max(...sessionHistory.map(h => h.wpm));

        // Aggregate pronunciation score from accuracy (as proxy)
        const avgPronunciation = avgAccuracy;

        // Aggregate error words across sessions
        const errorMap = new Map<string, number>();
        sessionHistory.forEach(session => {
            session.errorWords.forEach(ew => {
                errorMap.set(ew.word, (errorMap.get(ew.word) || 0) + ew.count);
            });
        });
        const topErrors = Array.from(errorMap.entries())
            .map(([word, count]) => ({ word, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 8);

        // Activity streak (consecutive days)
        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const sessionDates = [...new Set(
            sessionHistory.map(s => {
                const d = new Date(s.date);
                d.setHours(0, 0, 0, 0);
                return d.getTime();
            })
        )].sort((a, b) => b - a);

        for (let i = 0; i < sessionDates.length; i++) {
            const expectedDate = new Date(today);
            expectedDate.setDate(today.getDate() - i);
            expectedDate.setHours(0, 0, 0, 0);
            if (sessionDates[i] === expectedDate.getTime()) {
                streak++;
            } else {
                break;
            }
        }

        return {
            avgPronunciation,
            avgWpm,
            avgAccuracy,
            totalSessions,
            totalWords,
            topErrors,
            recentSessions: [...sessionHistory].reverse().slice(0, 10),
            bestWpm,
            streak,
        };
    }, [sessionHistory]);

    const handleClearHistory = () => {
        clearHistory();
        setShowConfirmClear(false);
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 md:p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md relative overflow-hidden max-h-[92vh] overflow-y-auto">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-5 md:p-6 text-white relative">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-1.5 hover:bg-white/20 rounded-full transition-colors"
                    >
                        <X size={20} />
                    </button>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-white/20 rounded-full">
                            <Award size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black">Your Profile</h2>
                            <p className="text-xs text-white/70">{stats.totalSessions} sessions • {stats.totalWords} words read</p>
                        </div>
                    </div>
                    {stats.streak > 0 && (
                        <div className="flex items-center gap-1.5 bg-white/15 rounded-full px-3 py-1 w-fit">
                            <span className="text-sm">🔥</span>
                            <span className="text-xs font-bold">{stats.streak} day streak</span>
                        </div>
                    )}
                </div>

                <div className="p-5 md:p-6">
                    {stats.totalSessions === 0 ? (
                        <div className="text-center py-12">
                            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-400 font-medium">No sessions yet</p>
                            <p className="text-sm text-gray-300 mt-1">Complete a reading to see your stats!</p>
                        </div>
                    ) : (
                        <>
                            {/* Skill Rings */}
                            <div className="flex justify-center gap-4 md:gap-6 mb-6">
                                <SkillRing
                                    label="Pronunciation"
                                    value={stats.avgPronunciation}
                                    maxValue={100}
                                    color="#22c55e"
                                    icon={<Volume2 className="w-3.5 h-3.5 text-green-500" />}
                                />
                                <SkillRing
                                    label="Fluency"
                                    value={stats.avgWpm}
                                    maxValue={200}
                                    color="#3b82f6"
                                    icon={<Zap className="w-3.5 h-3.5 text-blue-500" />}
                                />
                                <SkillRing
                                    label="Accuracy"
                                    value={stats.avgAccuracy}
                                    maxValue={100}
                                    color="#a855f7"
                                    icon={<Target className="w-3.5 h-3.5 text-purple-500" />}
                                />
                            </div>

                            {/* Quick Stats */}
                            <div className="grid grid-cols-2 gap-3 mb-6">
                                <div className="p-3 bg-blue-50 rounded-xl text-center">
                                    <div className="text-2xl font-black text-blue-700">{stats.bestWpm}</div>
                                    <div className="text-[10px] text-blue-400 font-medium">Best WPM</div>
                                </div>
                                <div className="p-3 bg-green-50 rounded-xl text-center">
                                    <div className="text-2xl font-black text-green-700">{stats.totalSessions}</div>
                                    <div className="text-[10px] text-green-400 font-medium">Sessions</div>
                                </div>
                            </div>

                            {/* Challenging Words */}
                            {stats.topErrors.length > 0 && (
                                <div className="mb-6">
                                    <h3 className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-2">
                                        Most Challenging Words
                                    </h3>
                                    <div className="flex flex-wrap gap-1.5">
                                        {stats.topErrors.map((err) => (
                                            <span
                                                key={err.word}
                                                className="text-xs px-2.5 py-1 bg-red-50 text-red-600 rounded-full border border-red-100 font-medium"
                                            >
                                                {err.word} <span className="text-red-400">({err.count}×)</span>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Recent Sessions */}
                            <div className="mb-4">
                                <h3 className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-2">
                                    Recent Sessions
                                </h3>
                                <div className="space-y-2 max-h-48 overflow-y-auto">
                                    {stats.recentSessions.map((session, i) => {
                                        const date = new Date(session.date);
                                        const timeStr = date.toLocaleDateString(undefined, {
                                            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                                        });

                                        return (
                                            <div
                                                key={session.id || i}
                                                className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl text-sm"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span className="text-base">
                                                        {session.mode === 'speed-run' ? '🏎️' : session.mode === 'relay' ? '🤝' : '📖'}
                                                    </span>
                                                    <div>
                                                        <div className="font-medium text-gray-700 text-xs">{timeStr}</div>
                                                        <div className="text-[10px] text-gray-400">{session.totalWords} words</div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="text-right">
                                                        <div className="text-xs font-bold text-gray-700">{session.wpm} WPM</div>
                                                        <div className="text-[10px] text-gray-400">{session.accuracy}%</div>
                                                    </div>
                                                    <div
                                                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${session.accuracy >= 80 ? 'bg-green-100 text-green-600' :
                                                                session.accuracy >= 60 ? 'bg-amber-100 text-amber-600' :
                                                                    'bg-red-100 text-red-600'
                                                            }`}
                                                    >
                                                        {session.accuracy}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Clear History */}
                            {!showConfirmClear ? (
                                <button
                                    onClick={() => setShowConfirmClear(true)}
                                    className="w-full py-2.5 text-sm text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors flex items-center justify-center gap-2"
                                >
                                    <Trash2 size={14} /> Clear History
                                </button>
                            ) : (
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setShowConfirmClear(false)}
                                        className="flex-1 py-2.5 text-sm text-gray-500 bg-gray-100 rounded-xl font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleClearHistory}
                                        className="flex-1 py-2.5 text-sm text-white bg-red-500 hover:bg-red-600 rounded-xl font-medium"
                                    >
                                        Confirm Delete
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
