
export interface WardrobeItem {
  id: string;
  imageUrl: string;
  category?: string;
}

export interface OutfitCombination {
  id: string;
  itemIds: string[]; // IDs of the WardrobeItems that form this outfit
  description: string;
  category: string; // e.g., 'Casual', 'Business', 'Night Out'
  generatedLookUrl?: string; // The URL of the AI-generated visualization of this outfit
}

export interface ShoppingRecommendation {
  imageUrl: string;
  itemName: string;
  reason: string;
}

export interface GeneratedOutfit {
  id: string;
  imageUrl: string;
  description?: string;
}

export type ViewState = 'wardrobe' | 'results';

export interface LoadingState {
  status: 'idle' | 'analyzing' | 'generating' | 'visualizing';
  message?: string;
  targetId?: string; // For loading specific items (like generating a look for a specific combo)
}
