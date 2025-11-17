
export interface RecipeData {
  recipeName: string;
  description: string;
  instructions: string[];
  shoppingList: string[];
  nutritionalInfo: {
    calories: string;
    protein: string;
    carbs: string;
    fats: string;
  };
  youtubeQuery: string;
}

export interface FormData {
  preferences: string;
  allergies: string;

  // Optional fields
  gender: string;
  weight: string;
  weightUnit: 'lbs' | 'kg';
  deficiencies: string;
  cuisine: string;
  otherCuisine: string;
  servings: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}