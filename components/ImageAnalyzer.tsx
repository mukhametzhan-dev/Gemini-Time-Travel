
import React, { useState, useRef } from 'react';
import { analyzeImage } from '../services/geminiService';

interface ImageAnalyzerProps {
  onBack: () => void;
}

const Spinner: React.FC = () => (
    <div className="flex justify-center items-center space-x-2">
        <div className="w-4 h-4 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-4 h-4 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-4 h-4 rounded-full bg-cyan-400 animate-bounce"></div>
    </div>
);


const ImageAnalyzer: React.FC<ImageAnalyzerProps> = ({ onBack }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setAnalysis(null);
      setError(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    
    setIsLoading(true);
    setAnalysis(null);
    setError(null);

    try {
      const result = await analyzeImage(selectedFile);
      setAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <div className="w-full max-w-4xl mx-auto p-4 flex flex-col items-center">
      <h2 className="text-3xl font-bold text-cyan-400 mb-2">Gemini Image Analyzer</h2>
      <p className="text-gray-300 mb-8 text-center">Upload any image and get a detailed analysis from Gemini.</p>

      <div className="w-full bg-gray-800 border-2 border-dashed border-gray-600 rounded-lg p-8 text-center">
        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
        
        {!previewUrl ? (
          <div className="flex flex-col items-center">
            <svg className="w-16 h-16 text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            <button onClick={triggerFileSelect} className="px-6 py-2 bg-cyan-500 text-gray-900 font-bold rounded-full hover:bg-cyan-400 transition-all">
              Choose an Image
            </button>
            <p className="text-sm text-gray-400 mt-2">PNG, JPG, WEBP up to 10MB</p>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row gap-8">
            <div className="md:w-1/2 flex-shrink-0">
                <img src={previewUrl} alt="Preview" className="max-h-64 mx-auto rounded-lg shadow-lg" />
                 <button onClick={triggerFileSelect} className="mt-4 text-sm text-cyan-400 hover:text-cyan-300">
                    Choose a different image
                 </button>
            </div>
            <div className="md:w-1/2 text-left">
                {isLoading && <Spinner />}
                {error && <p className="text-red-400">{error}</p>}
                {analysis && (
                    <div className="bg-gray-900/50 p-4 rounded-lg h-full overflow-y-auto max-h-64">
                        <h3 className="font-bold text-lg text-cyan-400 mb-2">Analysis:</h3>
                        <p className="text-gray-300 whitespace-pre-wrap">{analysis}</p>
                    </div>
                )}
                {!analysis && !isLoading && (
                    <div className="flex flex-col items-center justify-center h-full">
                        <p className="text-gray-400 mb-4">Your image is ready to be analyzed.</p>
                        <button onClick={handleAnalyze} disabled={isLoading} className="w-full px-6 py-3 bg-green-500 text-gray-900 font-bold rounded-lg hover:bg-green-400 transition-all shadow-lg shadow-green-500/30 disabled:bg-gray-600">
                            {isLoading ? 'Analyzing...' : 'Analyze Image'}
                        </button>
                    </div>
                )}
            </div>
          </div>
        )}
      </div>
       <button onClick={onBack} className="mt-8 text-cyan-400 hover:text-cyan-300 transition-colors">
          &larr; Back to Home
       </button>
    </div>
  );
};

export default ImageAnalyzer;
