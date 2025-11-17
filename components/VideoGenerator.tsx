
import React, { useState, useEffect, useCallback } from 'react';
import { generateDishVideo } from '../services/geminiService';
import { LoadingSpinner } from './LoadingSpinner';
import { WandIcon } from './Icons';

export const VideoGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [progressMessage, setProgressMessage] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [apiKeySelected, setApiKeySelected] = useState<boolean>(false);

    const checkApiKey = useCallback(async () => {
        if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
            setApiKeySelected(true);
        } else {
            setApiKeySelected(false);
        }
    }, []);

    useEffect(() => {
        checkApiKey();
    }, [checkApiKey]);

    const handleSelectKey = async () => {
        if (window.aistudio) {
            await window.aistudio.openSelectKey();
            // Assume success after dialog opens to avoid race conditions
            setApiKeySelected(true);
            setError(null);
        } else {
            setError("API key selection is not available in this environment.");
        }
    };
    
    const handleGenerate = async () => {
        if (!prompt.trim()) {
            setError("Please enter a prompt for the video.");
            return;
        }
        
        await checkApiKey();
        if (!apiKeySelected) {
            setError("Please select an API key to generate videos.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setVideoUrl(null);
        
        try {
            const url = await generateDishVideo(prompt, aspectRatio, setProgressMessage);
            setVideoUrl(url);
            setProgressMessage('Your video is ready!');
        } catch (e: any) {
            console.error(e);
            setError(e.message || 'An unknown error occurred during video generation.');
            if(e.message?.includes("API key invalid")){
                setApiKeySelected(false); // Force user to re-select key
            }
        } finally {
            setIsLoading(false);
        }
    };

    if (!apiKeySelected) {
        return (
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-100 text-center">
                <h2 className="text-3xl font-bold">Dish Visualizer</h2>
                <p className="text-gray-600 mt-2 mb-6">This feature requires a Google AI API key for Veo video generation. Please select your key to continue.</p>
                <p className="text-sm text-gray-500 mb-6">For information on billing, please visit <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-[#f05b56] underline">ai.google.dev/gemini-api/docs/billing</a>.</p>
                <button
                    onClick={handleSelectKey}
                    className="bg-[#f05b56] text-white font-bold py-3 px-8 rounded-full hover:opacity-90 transition-opacity"
                >
                    Select API Key
                </button>
                {error && <p className="mt-4 text-center text-red-500">{error}</p>}
            </div>
        );
    }

    return (
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-100">
            <div className="text-center mb-6">
                <h2 className="text-3xl font-bold">Dish Visualizer</h2>
                <p className="text-gray-600 mt-2">Describe a dish, and our AI will generate a short video of it!</p>
            </div>
            
            <div className="max-w-xl mx-auto space-y-4">
                <div>
                    <label htmlFor="video-prompt" className="block text-lg font-bold mb-2">Video Prompt</label>
                    <textarea
                        id="video-prompt"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., A beautiful, steamy plate of spaghetti carbonara on a rustic wooden table."
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#f05b56] focus:border-[#f05b56] transition"
                        rows={3}
                        disabled={isLoading}
                    />
                </div>
                <div>
                  <label className="block text-lg font-bold mb-2">Aspect Ratio</label>
                  <div className="flex gap-4">
                      <button onClick={() => setAspectRatio('16:9')} disabled={isLoading} className={`py-2 px-4 rounded-full border-2 transition ${aspectRatio === '16:9' ? 'bg-[#f05b56] text-white border-[#f05b56]' : 'border-gray-300 hover:border-[#f05b56]'}`}>Landscape (16:9)</button>
                      <button onClick={() => setAspectRatio('9:16')} disabled={isLoading} className={`py-2 px-4 rounded-full border-2 transition ${aspectRatio === '9:16' ? 'bg-[#f05b56] text-white border-[#f05b56]' : 'border-gray-300 hover:border-[#f05b56]'}`}>Portrait (9:16)</button>
                  </div>
                </div>
                <div className="text-center pt-4">
                    <button
                        onClick={handleGenerate}
                        disabled={isLoading}
                        className="bg-[#f05b56] text-white font-bold py-3 px-8 rounded-full hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed text-lg inline-flex items-center gap-2"
                    >
                        <WandIcon />
                        {isLoading ? 'Generating...' : 'Generate Video'}
                    </button>
                </div>
            </div>

            {(isLoading || progressMessage) && (
                 <div className="mt-8 text-center bg-gray-50 p-4 rounded-lg">
                    {isLoading && <div className="flex justify-center mb-2"><LoadingSpinner /></div>}
                    <p className="text-gray-600 font-semibold">{progressMessage}</p>
                 </div>
            )}
            {error && <p className="mt-4 text-center text-red-500">{error}</p>}
            
            {videoUrl && (
                <div className="mt-8">
                    <video 
                        controls 
                        src={videoUrl} 
                        className={`w-full mx-auto rounded-lg shadow-xl ${aspectRatio === '16:9' ? 'aspect-video' : 'aspect-[9/16] max-w-sm'}`}
                    >
                        Your browser does not support the video tag.
                    </video>
                </div>
            )}
        </div>
    );
};
