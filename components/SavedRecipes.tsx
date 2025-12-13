import React, { useState, useEffect } from 'react';
import type { RecipeData } from '../types';
import { RecipeDisplay } from './RecipeDisplay';
import { TrashIcon, ChevronLeftIcon } from './Icons';

interface SavedRecipesProps {
    onRecipeSelected: (data: RecipeData) => void;
}

export const SavedRecipes: React.FC<SavedRecipesProps> = ({ onRecipeSelected }) => {
    const [savedRecipes, setSavedRecipes] = useState<RecipeData[]>([]);
    const [selectedRecipe, setSelectedRecipe] = useState<RecipeData | null>(null);

    useEffect(() => {
        const recipesFromStorage = JSON.parse(localStorage.getItem('savedRecipes') || '[]') as RecipeData[];
        setSavedRecipes(recipesFromStorage);
    }, []);

    const handleSelectRecipe = (recipe: RecipeData) => {
        setSelectedRecipe(recipe);
        onRecipeSelected(recipe); // Notify parent for Chatbot context
    };

    const handleDeleteRecipe = (recipeNameToDelete: string, e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent card click event when deleting
        const updatedRecipes = savedRecipes.filter(recipe => recipe.recipeName !== recipeNameToDelete);
        setSavedRecipes(updatedRecipes);
        localStorage.setItem('savedRecipes', JSON.stringify(updatedRecipes));
        if (selectedRecipe?.recipeName === recipeNameToDelete) {
            setSelectedRecipe(null);
        }
    };

    if (selectedRecipe) {
        return (
            <div>
                <button
                    onClick={() => setSelectedRecipe(null)}
                    className="inline-flex items-center gap-2 px-4 py-2 mb-6 text-sm font-bold rounded-full transition-all duration-300 text-[#3b3b3b] bg-gray-200 hover:bg-gray-300"
                >
                    <ChevronLeftIcon />
                    Back to Saved Recipes
                </button>
                <RecipeDisplay data={selectedRecipe} />
            </div>
        );
    }
    
    return (
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-100">
            <div className="text-center mb-6">
                <h2 className="text-3xl font-bold">My Saved Recipes</h2>
            </div>
            
            {savedRecipes.length === 0 ? (
                <p className="text-center text-gray-600 mt-8">You haven't saved any recipes yet. Go generate one!</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {savedRecipes.map((recipe, index) => (
                        <div 
                            key={index} 
                            className="bg-white rounded-lg shadow-md border border-gray-200 p-4 flex flex-col justify-between cursor-pointer hover:shadow-xl hover:border-[#f05b56] transition-all"
                            onClick={() => handleSelectRecipe(recipe)}
                        >
                            <div>
                                <h3 className="text-xl font-bold text-[#3b3b3b] mb-2">{recipe.recipeName}</h3>
                                <p className="text-gray-600 text-sm line-clamp-3">{recipe.description}</p>
                            </div>
                            <button
                                onClick={(e) => handleDeleteRecipe(recipe.recipeName, e)}
                                className="mt-4 self-end text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-100 transition-colors"
                                aria-label={`Delete ${recipe.recipeName}`}
                            >
                                <TrashIcon />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};