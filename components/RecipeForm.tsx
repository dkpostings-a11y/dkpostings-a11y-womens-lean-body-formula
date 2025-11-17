
import React, { useState } from 'react';
import type { FormData } from '../types';
import { CUISINES, ALLERGIES, DEFICIENCIES } from '../constants';
import { BrainCircuitIcon } from './Icons';

interface RecipeFormProps {
  onGenerate: (formData: FormData, useProMode: boolean) => void;
  isLoading: boolean;
  onReset: () => void;
}

const formInitialState: FormData = {
  preferences: '',
  allergies: 'No allergies',
  gender: '',
  weight: '',
  weightUnit: 'lbs',
  deficiencies: 'None',
  cuisine: 'No preference',
  otherCuisine: '',
  servings: '2',
};

export const RecipeForm: React.FC<RecipeFormProps> = ({ onGenerate, isLoading, onReset }) => {
  const [formData, setFormData] = useState<FormData>(formInitialState);
  const [useProMode, setUseProMode] = useState<boolean>(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleUnitChange = (unit: 'lbs' | 'kg') => {
    const currentWeightValue = formData.weight;
    
    // Don't do anything if the unit is already selected, just set the unit.
    if (unit === formData.weightUnit) {
        setFormData(prev => ({ ...prev, weightUnit: unit }));
        return;
    }
    
    // if value is empty, just switch units
    if (currentWeightValue === '') {
        setFormData(prev => ({ ...prev, weightUnit: unit }));
        return;
    }

    const currentWeight = parseFloat(currentWeightValue);
    if (isNaN(currentWeight)) {
        // If it's not a valid number, just switch the unit
        setFormData(prev => ({ ...prev, weightUnit: unit }));
        return;
    }

    let newWeight: number;
    if (unit === 'kg') { // converting from lbs to kg
        newWeight = currentWeight * 0.453592;
    } else { // converting from kg to lbs
        newWeight = currentWeight / 0.453592;
    }
    
    // Round to one decimal place for kg, and whole number for lbs
    const formattedWeight = unit === 'kg' 
      ? newWeight.toFixed(1) 
      : Math.round(newWeight).toString();

    setFormData(prev => ({ ...prev, weightUnit: unit, weight: formattedWeight }));
  };
  
  const handleResetClick = () => {
    setFormData(formInitialState);
    onReset();
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.preferences.trim() === '') {
        alert("Please describe your food preferences.");
        return;
    }
    onGenerate(formData, useProMode);
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-100">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="preferences" className="block text-lg font-bold mb-2">Food Preferences</label>
          <textarea
            id="preferences"
            name="preferences"
            value={formData.preferences}
            onChange={handleChange}
            placeholder="e.g., I love veggies and chicken, looking for low-carb meals..."
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#f05b56] focus:border-[#f05b56] transition"
            rows={4}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="servings" className="block text-lg font-bold mb-2">Servings</label>
            <select id="servings" name="servings" value={formData.servings} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#f05b56] focus:border-[#f05b56] transition">
              {[1, 2, 3, 4, 5, 6].map(i => <option key={i} value={i}>{i} Person{i > 1 ? 's' : ''}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="cuisine" className="block text-lg font-bold mb-2">Cuisine</label>
            <select id="cuisine" name="cuisine" value={formData.cuisine} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#f05b56] focus:border-[#f05b56] transition">
              {CUISINES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {formData.cuisine === 'Other' && (
          <div>
            <label htmlFor="otherCuisine" className="block text-lg font-bold mb-2">Specify Other Cuisine</label>
            <input
              type="text"
              id="otherCuisine"
              name="otherCuisine"
              value={formData.otherCuisine}
              onChange={handleChange}
              placeholder="e.g., Caribbean"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#f05b56] focus:border-[#f05b56] transition"
            />
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="allergies" className="block text-lg font-bold mb-2">Allergies</label>
              <select id="allergies" name="allergies" value={formData.allergies} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#f05b56] focus:border-[#f05b56] transition">
                {ALLERGIES.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="deficiencies" className="block text-lg font-bold mb-2">Deficiencies (Optional)</label>
              <select id="deficiencies" name="deficiencies" value={formData.deficiencies} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#f05b56] focus:border-[#f05b56] transition">
                {DEFICIENCIES.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="gender" className="block text-lg font-bold mb-2">Gender (Optional)</label>
            <select id="gender" name="gender" value={formData.gender} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#f05b56] focus:border-[#f05b56] transition">
              <option value="">Prefer not to say</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <div className="flex justify-between items-center mb-2">
                <label htmlFor="weight" className="block text-lg font-bold">
                    Weight <span className="font-normal text-gray-500">(Optional)</span>
                </label>
                <div className="flex items-center border border-gray-300 rounded-full p-0.5 text-sm bg-gray-50">
                    <button
                        type="button"
                        onClick={() => handleUnitChange('lbs')}
                        className={`px-3 py-1 rounded-full transition-colors duration-200 ${formData.weightUnit === 'lbs' ? 'bg-[#f05b56] text-white shadow-sm' : 'text-gray-600 hover:bg-gray-200'}`}
                        aria-pressed={formData.weightUnit === 'lbs'}
                    >
                        lbs
                    </button>
                    <button
                        type="button"
                        onClick={() => handleUnitChange('kg')}
                        className={`px-3 py-1 rounded-full transition-colors duration-200 ${formData.weightUnit === 'kg' ? 'bg-[#f05b56] text-white shadow-sm' : 'text-gray-600 hover:bg-gray-200'}`}
                        aria-pressed={formData.weightUnit === 'kg'}
                    >
                        kg
                    </button>
                </div>
            </div>
            <input
              type="number"
              id="weight"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              placeholder={formData.weightUnit === 'lbs' ? 'e.g., 150' : 'e.g., 68'}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#f05b56] focus:border-[#f05b56] transition"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200">
            <label htmlFor="pro-mode-toggle" className="flex items-center cursor-pointer">
              <div className="relative">
                <input type="checkbox" id="pro-mode-toggle" className="sr-only" checked={useProMode} onChange={() => setUseProMode(!useProMode)} />
                <div className={`block w-14 h-8 rounded-full transition-colors ${useProMode ? 'bg-[#f05b56]' : 'bg-gray-200'}`}></div>
                <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${useProMode ? 'translate-x-6' : ''}`}></div>
              </div>
              <div className="ml-3 text-gray-700 font-semibold">
                <span>"Think More" Mode (For complex requests)</span>
              </div>
            </label>
            <p className="text-sm text-gray-500 mt-2 ml-1">Uses a more powerful AI model for deeper recipe analysis. Generation may take longer.</p>
        </div>


        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto flex-grow text-center bg-[#f05b56] text-white font-bold py-3 px-8 rounded-full hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed text-lg"
          >
            {isLoading ? 'Crafting Recipe...' : 'Generate Recipe'}
          </button>
           <button
            type="button"
            onClick={handleResetClick}
            disabled={isLoading}
            className="w-full sm:w-auto text-center bg-gray-200 text-[#3b3b3b] font-bold py-3 px-8 rounded-full hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg"
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  );
};
