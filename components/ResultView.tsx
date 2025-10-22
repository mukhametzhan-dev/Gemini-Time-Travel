
import React, { useState } from 'react';

interface ResultViewProps {
  image: string;
  onEdit: (prompt: string) => Promise<void>;
  onReset: () => void;
}

const Spinner: React.FC = () => (
  <div className="absolute inset-0 bg-gray-900/80 flex items-center justify-center backdrop-blur-sm">
    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-400"></div>
  </div>
);

const ResultView: React.FC<ResultViewProps> = ({ image, onEdit, onReset }) => {
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editPrompt.trim()) return;
    
    setIsEditing(true);
    setError(null);
    try {
      await onEdit(editPrompt);
      setEditPrompt('');
    } catch (err) {
       setError(err instanceof Error ? err.message : "An unknown error occurred during edit.");
    } finally {
      setIsEditing(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 flex flex-col items-center">
      <h2 className="text-3xl font-bold text-cyan-400 mb-2">Your Time-Travel Portrait!</h2>
      <p className="text-gray-300 mb-6">Here is your AI-generated masterpiece. You can edit it further below.</p>

      <div className="w-full max-w-3xl aspect-video bg-black rounded-lg overflow-hidden shadow-2xl shadow-cyan-500/20 relative border-2 border-cyan-500/50">
        <img src={`data:image/png;base64,${image}`} alt="Generated time-travel" className="w-full h-full object-contain" />
        {isEditing && <Spinner />}
      </div>
      {error && <p className="mt-4 text-red-400">{error}</p>}

      <div className="mt-8 w-full max-w-3xl">
        <h3 className="text-2xl font-bold text-white mb-4">Edit Your Image</h3>
        <form onSubmit={handleEditSubmit} className="flex flex-col sm:flex-row gap-4">
          <input 
            type="text"
            value={editPrompt}
            onChange={(e) => setEditPrompt(e.target.value)}
            placeholder="e.g., 'add a retro filter' or 'make it black and white'"
            className="flex-grow bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            disabled={isEditing}
          />
          <button type="submit" disabled={isEditing || !editPrompt.trim()} className="px-6 py-3 bg-cyan-500 text-gray-900 font-bold rounded-lg hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-500/30 disabled:bg-gray-600 disabled:shadow-none disabled:cursor-not-allowed">
            {isEditing ? 'Applying...' : 'Apply Edit'}
          </button>
        </form>
      </div>

      <button onClick={onReset} className="mt-12 px-8 py-3 bg-red-600 text-white font-bold rounded-full hover:bg-red-500 transition-all text-lg shadow-lg shadow-red-500/30">
        Start Over
      </button>
    </div>
  );
};

export default ResultView;
