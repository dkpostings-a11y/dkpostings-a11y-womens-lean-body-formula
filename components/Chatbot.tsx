import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage, RecipeData } from '../types';
import { startChat } from '../services/geminiService';
import type { Chat } from '@google/genai';
import { SendIcon, BotIcon, UserIcon } from './Icons';
import { LoadingSpinner } from './LoadingSpinner';

interface ChatbotProps {
    recipeData: RecipeData | null;
}

export const Chatbot: React.FC<ChatbotProps> = ({ recipeData }) => {
    const [chat, setChat] = useState<Chat | null>(null);
    const [history, setHistory] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Prepare context string if recipeData is available
        const context = recipeData ? JSON.stringify(recipeData, null, 2) : undefined;
        
        // Initialize chat with context
        setChat(startChat(context));

        // Reset history when recipe changes
        const initialMessage = recipeData 
            ? `Hi! I see you're looking at the "${recipeData.recipeName}". What would you like to know about it?`
            : "Hi there! I'm NutriBot. Ask me anything about your recipe or general nutrition.";
            
        setHistory([{ role: 'model', text: initialMessage }]);
    }, [recipeData]);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [history]);

    const handleSendMessage = async () => {
        if (!input.trim() || !chat || isLoading) return;

        const userMessage: ChatMessage = { role: 'user', text: input };
        setHistory(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await chat.sendMessageStream({ message: input });
            let modelResponseText = '';
            setHistory(prev => [...prev, { role: 'model', text: '' }]);

            for await (const chunk of response) {
                modelResponseText += chunk.text;
                setHistory(prev => {
                    const newHistory = [...prev];
                    newHistory[newHistory.length - 1] = { role: 'model', text: modelResponseText };
                    return newHistory;
                });
            }
        } catch (e) {
            console.error(e);
            setHistory(prev => [...prev, { role: 'model', text: "Sorry, I encountered an error. Please try again." }]);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="bg-white p-4 md:p-6 rounded-2xl shadow-lg border border-gray-100 max-w-3xl mx-auto animate-fade-in">
            <h2 className="text-2xl font-bold mb-4 text-center">Chat with NutriBot</h2>
            {recipeData && (
                <div className="bg-[#f4dedd] px-4 py-2 rounded-lg mb-4 text-sm text-[#f05b56] text-center font-semibold border border-[#f05b56]/20">
                    Active Context: {recipeData.recipeName}
                </div>
            )}
            <div ref={chatContainerRef} className="h-96 overflow-y-auto p-4 space-y-4 bg-gray-50 rounded-lg border">
                {history.map((msg, index) => (
                    <div key={index} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'model' && <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#f05b56] flex items-center justify-center text-white"><BotIcon /></div>}
                        <div className={`max-w-md p-3 rounded-2xl ${msg.role === 'user' ? 'bg-[#f05b56] text-white rounded-br-none' : 'bg-gray-200 text-[#3b3b3b] rounded-bl-none'}`}>
                           <p className="whitespace-pre-wrap">{msg.text}</p>
                        </div>
                        {msg.role === 'user' && <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-gray-600"><UserIcon /></div>}
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start gap-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#f05b56] flex items-center justify-center text-white"><BotIcon /></div>
                        <div className="bg-gray-200 p-3 rounded-2xl rounded-bl-none">
                            <LoadingSpinner />
                        </div>
                    </div>
                )}
            </div>
            <div className="mt-4 flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder={recipeData ? "Ask about steps, ingredients, or nutrition..." : "Ask a nutrition question..."}
                    className="flex-grow p-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-[#f05b56] focus:border-[#f05b56] transition"
                    disabled={isLoading}
                />
                <button
                    onClick={handleSendMessage}
                    disabled={isLoading || !input.trim()}
                    className="bg-[#f05b56] text-white p-3 rounded-full hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                >
                    <SendIcon />
                </button>
            </div>
        </div>
    );
};