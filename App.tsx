
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { RecipeForm } from './components/RecipeForm';
import { RecipeDisplay } from './components/RecipeDisplay';
import { Chatbot } from './components/Chatbot';
import { PantryRecipeGenerator } from './components/PantryRecipeGenerator';
import { LoadingSpinner } from './components/LoadingSpinner';
import { generateRecipe } from './services/geminiService';
import type { RecipeData, FormData } from './types';
import { RecipeBookIcon, SparklesIcon, MessageSquareIcon, BookOpenCheckIcon } from './components/Icons';
import { SavedRecipes } from './components/SavedRecipes';

type Tab = 'generator' | 'pantry' | 'chatbot' | 'saved';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('generator');
  const [recipeData, setRecipeData] = useState<RecipeData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleRecipeGeneration = useCallback(async (formData: FormData, useProMode: boolean) => {
    setIsLoading(true);
    setError(null);
    setRecipeData(null);
    try {
      const data = await generateRecipe(formData, useProMode);
      setRecipeData(data);
    } catch (e) {
      console.error(e);
      setError('Failed to generate recipe. Please check your inputs and try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleReset = useCallback(() => {
    setRecipeData(null);
    setError(null);
  }, []);
  
  const renderContent = () => {
    switch (activeTab) {
      case 'generator':
        return (
          <>
            <RecipeForm onGenerate={handleRecipeGeneration} isLoading={isLoading} onReset={handleReset}/>
            {isLoading && <div className="mt-8 flex justify-center"><LoadingSpinner /></div>}
            {error && <p className="mt-8 text-center text-red-500">{error}</p>}
            {recipeData && <RecipeDisplay data={recipeData} />}
          </>
        );
      case 'pantry':
        return <PantryRecipeGenerator />;
      case 'saved':
        return <SavedRecipes />;
      case 'chatbot':
        return <Chatbot />;
      default:
        return null;
    }
  };

  const TabButton = ({ tab, label, icon }: { tab: Tab, label: string, icon: React.ReactNode }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex items-center gap-2 px-4 py-2 text-sm md:text-base font-bold rounded-full transition-all duration-300 ${activeTab === tab ? 'bg-[#f05b56] text-white shadow-md' : 'text-[#3b3b3b] hover:bg-[#f4dedd]'}`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#fff] text-[#3b3b3b]">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8 p-2 bg-white/80 backdrop-blur-sm sticky top-4 z-10 rounded-full border border-gray-200 shadow-sm flex flex-wrap justify-center gap-2 md:gap-4">
            <TabButton tab="generator" label="Recipe Generator" icon={<RecipeBookIcon />} />
            <TabButton tab="pantry" label="Pantry Helper" icon={<SparklesIcon />} />
            <TabButton tab="saved" label="Saved Recipes" icon={<BookOpenCheckIcon />} />
            <TabButton tab="chatbot" label="AI Chat" icon={<MessageSquareIcon />} />
        </div>
        {renderContent()}
      </main>
      <footer className="text-center py-6 text-sm text-gray-500 border-t border-gray-200 mt-12">
        <p>&copy; {new Date().getFullYear()} NutriCraft | <a href="https://womensleanbodyformula.com/" target="_blank" rel="noopener noreferrer" className="text-[#f05b56] hover:underline">Women's LEAN BODY Formula</a>. All rights reserved.</p>
        <p className="mt-1">Disclaimer: Not medical advice. Please consult a qualified professional for dietary guidance.</p>
      </footer>
    </div>
  );
};

export default App;
