
import React from 'react';
import { type HistoricalScene } from '../types';
import { HISTORICAL_SCENES } from '../constants';

interface SceneSelectorProps {
  onSceneSelect: (scene: HistoricalScene) => void;
  onBack: () => void;
  userPhoto: string;
}

const SceneSelector: React.FC<SceneSelectorProps> = ({ onSceneSelect, onBack, userPhoto }) => {
  return (
    <div className="w-full max-w-5xl mx-auto p-4 flex flex-col items-center">
      <h2 className="text-3xl font-bold text-cyan-400 mb-2">Step 2: Choose Your Era</h2>
      <p className="text-gray-300 mb-6 text-center">Select a historical scene to travel to.</p>

      <div className="flex justify-center mb-8">
        <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-cyan-500 shadow-lg">
           <img src={`data:image/jpeg;base64,${userPhoto}`} alt="Your face" className="w-full h-full object-cover"/>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
        {HISTORICAL_SCENES.map(scene => (
          <div 
            key={scene.id} 
            onClick={() => onSceneSelect(scene)}
            className="group cursor-pointer bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-cyan-500/30 transition-all duration-300 transform hover:-translate-y-1 border border-gray-700 hover:border-cyan-500"
          >
            <img src={scene.image} alt={scene.name} className="w-full h-48 object-cover" />
            <div className="p-4">
              <h3 className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors">{scene.name}</h3>
              <p className="text-gray-400 text-sm mt-1">{scene.description}</p>
            </div>
          </div>
        ))}
      </div>
      <button onClick={onBack} className="mt-8 text-cyan-400 hover:text-cyan-300 transition-colors">
        &larr; Retake Photo
      </button>
    </div>
  );
};

export default SceneSelector;
