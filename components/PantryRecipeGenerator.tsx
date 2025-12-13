import React, { useState, useCallback } from 'react';
import { generateRecipeFromImage } from '../services/geminiService';
import type { RecipeData } from '../types';
import { LoadingSpinner } from './LoadingSpinner';
import { RecipeDisplay } from './RecipeDisplay';
import { UploadCloudIcon } from './Icons';

const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result.split(',')[1]);
            } else {
                reject(new Error("Failed to convert blob to base64"));
            }
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};

interface PantryRecipeGeneratorProps {
    onRecipeGenerated: (data: RecipeData) => void;
}

export const PantryRecipeGenerator: React.FC<PantryRecipeGeneratorProps> = ({ onRecipeGenerated }) => {
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [recipeData, setRecipeData] = useState<RecipeData | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
            setRecipeData(null);
            setError(null);
        }
    };

    const handleGenerate = useCallback(async () => {
        if (!image) {
            setError("Please upload an image first.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setRecipeData(null);

        try {
            const base64Image = await blobToBase64(image);
            const data = await generateRecipeFromImage(base64Image, image.type);
            setRecipeData(data);
            onRecipeGenerated(data); // Notify parent to update context for Chatbot
        } catch (e) {
            console.error(e);
            setError("Failed to generate recipe from the image. The AI might not have recognized any ingredients.");
        } finally {
            setIsLoading(false);
        }
    }, [image, onRecipeGenerated]);

    return (
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-100">
            <div className="text-center mb-6">
                <h2 className="text-3xl font-bold">Pantry Helper</h2>
                <p className="text-gray-600 mt-2">Got ingredients but no ideas? Snap a pic and let AI create a recipe for you!</p>
            </div>

            <div className="max-w-lg mx-auto">
                <label htmlFor="pantry-image-upload" className="cursor-pointer block border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-[#f05b56] hover:text-[#f05b56] transition-colors">
                    <input id="pantry-image-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    <UploadCloudIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <span className="mt-2 block font-semibold">{image ? "Change Image" : "Upload an Image"}</span>
                    <span className="mt-1 block text-sm text-gray-500">PNG, JPG, GIF up to 10MB</span>
                </label>

                {imagePreview && (
                    <div className="mt-6">
                        <img src={imagePreview} alt="Ingredients preview" className="max-h-80 w-auto mx-auto rounded-lg shadow-md" />
                    </div>
                )}

                <div className="mt-6 text-center">
                    <button
                        onClick={handleGenerate}
                        disabled={!image || isLoading}
                        className="bg-[#f05b56] text-white font-bold py-3 px-8 rounded-full hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                    >
                        {isLoading ? 'Analyzing Ingredients...' : 'Generate Recipe'}
                    </button>
                </div>
            </div>
            
            {isLoading && <div className="mt-8 flex justify-center"><LoadingSpinner /></div>}
            {error && <p className="mt-8 text-center text-red-500">{error}</p>}
            {recipeData && <RecipeDisplay data={recipeData} />}
        </div>
    );
};