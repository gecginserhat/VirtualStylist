import React, { useState } from 'react';
import { Header } from './components/Header';
import { UploadSection } from './components/UploadSection';
import { Gallery } from './components/Gallery';
import { Editor } from './components/Editor';
import { WardrobeItem, LoadingState, ViewState, OutfitCombination, ShoppingRecommendation, GeneratedOutfit } from './types';
import { analyzeWardrobe, suggestPurchase, visualizeOutfit } from './services/geminiService';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<ViewState>('wardrobe');
  const [loading, setLoading] = useState<LoadingState>({ status: 'idle' });
  
  // Data State
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [faceImage, setFaceImage] = useState<string | null>(null); // New State for Face
  const [combinations, setCombinations] = useState<OutfitCombination[]>([]);
  const [recommendation, setRecommendation] = useState<ShoppingRecommendation | null>(null);
  
  // Editor State
  const [selectedOutfit, setSelectedOutfit] = useState<GeneratedOutfit | null>(null);

  const handleAddItem = (base64: string) => {
    const newItem: WardrobeItem = {
      id: Math.random().toString(36).substring(7),
      imageUrl: base64,
    };
    setWardrobe(prev => [...prev, newItem]);
  };

  const handleRemoveItem = (id: string) => {
    setWardrobe(prev => prev.filter(item => item.id !== id));
  };

  const handleAnalyze = async () => {
    if (wardrobe.length < 2) return;
    
    setLoading({ status: 'analyzing', message: 'Scanning your wardrobe...' });

    try {
      // Run analysis and shopping suggestion in parallel
      const [combos, shopItem] = await Promise.all([
        analyzeWardrobe(wardrobe),
        suggestPurchase(wardrobe)
      ]);

      setCombinations(combos);
      setRecommendation(shopItem);
      setView('results');
    } catch (error) {
      console.error(error);
      alert("We couldn't analyze your wardrobe right now. Please try again.");
    } finally {
      setLoading({ status: 'idle' });
    }
  };

  const handleVisualizeOutfit = async (combinationId: string, items: WardrobeItem[]) => {
    setLoading({ status: 'visualizing', targetId: combinationId });
    try {
      // Pass faceImage to the service
      const visualizedImage = await visualizeOutfit(items, faceImage);
      setCombinations(prev => prev.map(c => 
        c.id === combinationId ? { ...c, generatedLookUrl: visualizedImage } : c
      ));
    } catch (error) {
      console.error(error);
      alert("Could not generate visualization at this time.");
    } finally {
      setLoading({ status: 'idle' });
    }
  };

  const handleOpenEditor = (outfit: GeneratedOutfit) => {
    setSelectedOutfit(outfit);
  };

  const handleUpdateOutfit = (updatedOutfit: GeneratedOutfit) => {
    // Update the combination that matches this ID
    setCombinations(prev => prev.map(c => 
      c.id === updatedOutfit.id 
        ? { ...c, generatedLookUrl: updatedOutfit.imageUrl } 
        : c
    ));
    setSelectedOutfit(null);
  };

  const handleReset = () => {
    setView('wardrobe');
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col font-sans">
      <Header onReset={handleReset} />
      
      <main className="flex-1 flex flex-col relative">
        {view === 'wardrobe' && (
          <UploadSection 
            items={wardrobe}
            faceImage={faceImage}
            onFaceChange={setFaceImage}
            onAddItem={handleAddItem}
            onRemoveItem={handleRemoveItem}
            onAnalyze={handleAnalyze}
            isProcessing={loading.status !== 'idle'} 
          />
        )}

        {view === 'results' && (
          <Gallery 
            wardrobe={wardrobe}
            combinations={combinations}
            recommendation={recommendation}
            onVisualize={handleVisualizeOutfit}
            onEdit={handleOpenEditor}
            loading={loading}
            faceImage={faceImage}
          />
        )}
      </main>

      {/* Full Screen Editor Modal */}
      {selectedOutfit && (
        <Editor 
          outfit={selectedOutfit} 
          onClose={() => setSelectedOutfit(null)} 
          onUpdate={handleUpdateOutfit} 
        />
      )}

      {/* Loading Overlay */}
      {loading.status === 'analyzing' && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center animate-fade-in">
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-stone-100 text-center max-w-sm mx-4">
             <div className="mb-4 relative">
                <div className="absolute inset-0 animate-ping rounded-full bg-stone-200 opacity-75"></div>
                <div className="relative bg-stone-900 text-white p-4 rounded-full inline-flex">
                   <Loader2 className="animate-spin" size={32} />
                </div>
             </div>
             <h3 className="text-xl font-serif font-bold text-stone-900 mb-2">Styling Your Collection</h3>
             <p className="text-stone-500">Gemini is finding the best matches...</p>
          </div>
        </div>
      )}
    </div>
  );
}
