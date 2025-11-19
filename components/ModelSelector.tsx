import React from 'react';
import { Check, Zap, Brain, Sparkles } from 'lucide-react';
import { ModelType } from '../types';

interface ModelSelectorProps {
  selectedModel: ModelType;
  onSelect: (model: ModelType) => void;
  isOpen: boolean;
  onClose: () => void;
}

const ModelSelector: React.FC<ModelSelectorProps> = ({ selectedModel, onSelect, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="absolute bottom-full right-0 mb-2 w-[320px] bg-[#f0f4f9] rounded-2xl shadow-lg border border-gray-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
      <div className="px-3 py-2 text-sm text-gray-500 font-medium">Choose your model</div>
      
      <button 
        onClick={() => { onSelect(ModelType.FAST); onClose(); }}
        className="w-full text-left flex items-start p-3 rounded-xl hover:bg-white transition-colors group"
      >
        <Zap size={18} className="mt-0.5 mr-3 text-gray-600 group-hover:text-blue-600" />
        <div className="flex-1">
          <div className="text-sm font-medium text-gray-800 flex items-center">
            Fast
          </div>
          <div className="text-xs text-gray-500 mt-0.5">Answers quickly</div>
        </div>
        {selectedModel === ModelType.FAST && <Check size={16} className="text-blue-600" />}
      </button>

      <button 
        onClick={() => { onSelect(ModelType.THINKING); onClose(); }}
        className="w-full text-left flex items-start p-3 rounded-xl hover:bg-white transition-colors group"
      >
        <Brain size={18} className="mt-0.5 mr-3 text-gray-600 group-hover:text-blue-600" />
        <div className="flex-1">
          <div className="text-sm font-medium text-gray-800 flex items-center">
            Thinking
          </div>
          <div className="text-xs text-gray-500 mt-0.5">Thinks through complex topics with 3 Pro</div>
        </div>
        {selectedModel === ModelType.THINKING && <Check size={16} className="text-blue-600" />}
      </button>

       <div className="mt-2 pt-2 border-t border-gray-200 px-3 pb-2">
          <div className="flex items-center justify-between">
             <div className="text-xs font-medium text-gray-800">Upgrade to Google AI Pro</div>
             <button className="text-xs font-medium text-blue-600 hover:bg-blue-50 px-2 py-1 rounded">Upgrade</button>
          </div>
          <div className="text-xs text-gray-500 mt-1">Our most capable models and features</div>
       </div>
    </div>
  );
};

export default ModelSelector;