
import React, { useState, useEffect } from 'react';
import type { RecipeData } from '../types';
import { ShoppingCartIcon, UtensilsIcon, ChartPieIcon, YoutubeIcon, BookmarkIcon } from './Icons';

interface RecipeDisplayProps {
  data: RecipeData;
}

// FIX: Changed Card component definition to use a separate interface for props and typed as React.FC.
// While the previous inline type was valid, this more explicit definition helps TypeScript's type
// inference, resolving the "children is missing" error.
interface CardProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ title, icon, children }) => (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-3 text-[#f05b56]">
            {icon}
            <span>{title}</span>
        </h3>
        {children}
    </div>
);

export const RecipeDisplay: React.FC<RecipeDisplayProps> = ({ data }) => {
    const [isSaved, setIsSaved] = useState(false);
    const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(data.youtubeQuery)}`;

    useEffect(() => {
        // Check if the recipe is already in localStorage when the component mounts or data changes
        const savedRecipes = JSON.parse(localStorage.getItem('savedRecipes') || '[]') as RecipeData[];
        const isAlreadySaved = savedRecipes.some(r => r.recipeName === data.recipeName);
        setIsSaved(isAlreadySaved);
    }, [data.recipeName]);

    const handleSaveRecipe = () => {
        const savedRecipes = JSON.parse(localStorage.getItem('savedRecipes') || '[]') as RecipeData[];
        const isAlreadySaved = savedRecipes.some(r => r.recipeName === data.recipeName);

        if (!isAlreadySaved) {
            const updatedRecipes = [...savedRecipes, data];
            localStorage.setItem('savedRecipes', JSON.stringify(updatedRecipes));
            setIsSaved(true);
        }
    };


  return (
    <div className="mt-10 animate-fade-in space-y-8">
        <div className="text-center">
            <h2 className="text-4xl font-extrabold mb-2">{data.recipeName}</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">{data.description}</p>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <a 
                href={youtubeSearchUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-red-600 text-white font-bold py-3 px-6 rounded-full hover:bg-red-700 transition-colors shadow-lg"
            >
                <YoutubeIcon />
                <span>Watch Tutorial on YouTube</span>
            </a>
            <button
                onClick={handleSaveRecipe}
                disabled={isSaved}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-white text-[#f05b56] border-2 border-[#f05b56] font-bold py-3 px-6 rounded-full hover:bg-[#f4dedd] transition-colors shadow-lg disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-gray-100"
            >
                <BookmarkIcon className={isSaved ? 'fill-[#f05b56]' : ''} />
                <span>{isSaved ? 'Recipe Saved!' : 'Save Recipe'}</span>
            </button>
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="Shopping List" icon={<ShoppingCartIcon />}>
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            {data.shoppingList.map((item, index) => <li key={index}>{item}</li>)}
          </ul>
        </Card>
        
        <Card title="Nutritional Info" icon={<ChartPieIcon />}>
            <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-[#f4dedd]/50 p-3 rounded-lg">
                    <p className="font-bold text-xl">{data.nutritionalInfo.calories}</p>
                    <p className="text-sm text-gray-600">Calories</p>
                </div>
                 <div className="bg-[#f4dedd]/50 p-3 rounded-lg">
                    <p className="font-bold text-xl">{data.nutritionalInfo.protein}</p>
                    <p className="text-sm text-gray-600">Protein</p>
                </div>
                 <div className="bg-[#f4dedd]/50 p-3 rounded-lg">
                    <p className="font-bold text-xl">{data.nutritionalInfo.carbs}</p>
                    <p className="text-sm text-gray-600">Carbs</p>
                </div>
                 <div className="bg-[#f4dedd]/50 p-3 rounded-lg">
                    <p className="font-bold text-xl">{data.nutritionalInfo.fats}</p>
                    <p className="text-sm text-gray-600">Fats</p>
                </div>
            </div>
        </Card>
      </div>

      <Card title="Instructions" icon={<UtensilsIcon />}>
        <ol className="list-decimal list-inside space-y-4 text-gray-700 prose">
          {data.instructions.map((step, index) => <li key={index}>{step}</li>)}
        </ol>
      </Card>
    </div>
  );
};
