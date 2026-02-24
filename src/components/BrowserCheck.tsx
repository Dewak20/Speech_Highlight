"use client";

import React from 'react';
import { AlertTriangle, Chrome } from 'lucide-react';

interface BrowserCheckProps {
    isSupported: boolean;
    children: React.ReactNode;
}

/**
 * Renders a browser-support warning page if Web Speech API is not available.
 * Otherwise renders children normally.
 */
export const BrowserCheck = ({ isSupported, children }: BrowserCheckProps) => {
    if (isSupported) {
        return <>{children}</>;
    }

    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-6">
            <div className="max-w-lg w-full text-center">
                <div className="mb-6 flex justify-center">
                    <div className="p-5 bg-amber-100 rounded-full text-amber-600">
                        <AlertTriangle size={48} />
                    </div>
                </div>

                <h2 className="text-2xl font-bold text-gray-800 mb-3">
                    Browser Not Supported
                </h2>
                <p className="text-gray-500 mb-8 leading-relaxed">
                    This application requires the <strong>Web Speech API</strong> for real-time speech recognition.
                    Your current browser does not support this feature.
                </p>

                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6 mb-8">
                    <h3 className="font-semibold text-gray-700 mb-4">Recommended Browsers:</h3>
                    <div className="flex flex-col gap-3">
                        <a
                            href="https://www.google.com/chrome/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all group"
                        >
                            <Chrome className="w-8 h-8 text-blue-500" />
                            <div className="text-left">
                                <div className="font-medium text-gray-800 group-hover:text-blue-600 transition-colors">
                                    Google Chrome
                                </div>
                                <div className="text-sm text-gray-400">Best support — recommended</div>
                            </div>
                        </a>
                        <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-200">
                            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                                E
                            </div>
                            <div className="text-left">
                                <div className="font-medium text-gray-800">Microsoft Edge</div>
                                <div className="text-sm text-gray-400">Full support on desktop</div>
                            </div>
                        </div>
                    </div>
                </div>

                <p className="text-xs text-gray-400">
                    Speech Highlight uses browser-native speech recognition. No data is sent to external servers.
                </p>
            </div>
        </div>
    );
};
