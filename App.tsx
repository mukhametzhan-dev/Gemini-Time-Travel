
import React, { useState } from 'react';
import { type AppView, type HistoricalScene } from './types';
import CameraView from './components/CameraView';
import SceneSelector from './components/SceneSelector';
import ResultView from './components/ResultView';
import ImageAnalyzer from './components/ImageAnalyzer';
import { generateTimeTravelImage, editImageWithPrompt } from './services/geminiService';

const Header: React.FC = () => (
  <header className="w-full p-4 text-center">
    <h1 className="text-4xl md:text-5xl font-bold text-white tracking-wider">
      Gemini <span className="text-cyan-400">Time-Travel</span> Photo Booth
    </h1>
  </header>
);

const Footer: React.FC = () => (
  <footer className="w-full p-4 text-center text-gray-500 text-sm">
    <p>Powered by the Google Gemini API. Images are AI-generated and may be inaccurate.</p>
  </footer>
);

const Spinner: React.FC<{ text: string }> = ({ text }) => (
    <div className="flex flex-col items-center justify-center text-center p-8">
        <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-cyan-400 mb-6"></div>
        <p className="text-2xl font-bold text-white">{text}</p>
        <p className="text-gray-400 mt-2">This may take a moment...</p>
    </div>
);


const HomeView: React.FC<{ onSelect: (view: AppView) => void }> = ({ onSelect }) => (
    <div className="text-center p-8">
        <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-10">
            Step into the past or analyze the present. Choose your adventure with the power of Gemini.
        </p>
        <div className="flex flex-col md:flex-row justify-center items-center gap-6">
            <button onClick={() => onSelect('CAMERA')} className="px-10 py-5 bg-cyan-500 text-gray-900 font-bold rounded-full text-xl hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-500/30 transform hover:scale-105">
                Start Time-Travel
            </button>
            <button onClick={() => onSelect('ANALYZER')} className="px-10 py-5 bg-gray-700 text-white font-bold rounded-full text-xl hover:bg-gray-600 transition-all transform hover:scale-105">
                Use Image Analyzer
            </button>
        </div>
    </div>
);


const App: React.FC = () => {
  const [view, setView] = useState<AppView>('HOME');
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingText, setLoadingText] = useState<string>('');

  const handlePhotoCapture = (base64: string) => {
    setUserPhoto(base64);
    setView('SCENE_SELECT');
  };

  const handleSceneSelect = async (scene: HistoricalScene) => {
    if (!userPhoto) return;
    setView('GENERATING');
    setLoadingText('Generating your portrait...');
    setError(null);
    try {
      const result = await generateTimeTravelImage(userPhoto, scene);
      setGeneratedImage(result);
      setView('RESULT');
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
      setView('SCENE_SELECT');
    }
  };
  
  const handleEdit = async (prompt: string) => {
    if (!generatedImage) return;
    setError(null);
    try {
      const result = await editImageWithPrompt(generatedImage, prompt);
      setGeneratedImage(result);
    } catch (err) {
      console.error("Edit failed:", err);
      // Re-throw to be caught in ResultView
      throw err;
    }
  };

  const handleReset = () => {
    setView('HOME');
    setUserPhoto(null);
    setGeneratedImage(null);
    setError(null);
    setLoadingText('');
  };
  
  const handleBackToHome = () => setView('HOME');

  const renderContent = () => {
    if (error && (view === 'SCENE_SELECT')) {
      return (
        <div className="text-center p-4">
            <p className="text-red-400 bg-red-900/50 p-4 rounded-lg mb-4">{error}</p>
        </div>
      );
    }

    switch (view) {
      case 'HOME':
        return <HomeView onSelect={setView} />;
      case 'CAMERA':
        return <CameraView onPhotoCapture={handlePhotoCapture} onBack={handleBackToHome} />;
      case 'SCENE_SELECT':
        return userPhoto && <SceneSelector userPhoto={userPhoto} onSceneSelect={handleSceneSelect} onBack={() => setView('CAMERA')} />;
      case 'GENERATING':
        return <Spinner text={loadingText} />;
      case 'RESULT':
        return generatedImage && <ResultView image={generatedImage} onEdit={handleEdit} onReset={handleReset} />;
      case 'ANALYZER':
        return <ImageAnalyzer onBack={handleBackToHome} />;
      default:
        return <HomeView onSelect={setView} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-between font-sans p-4">
      <Header />
      <main className="w-full flex-grow flex items-center justify-center">
        {renderContent()}
      </main>
      <Footer />
    </div>
  );
};

export default App;
