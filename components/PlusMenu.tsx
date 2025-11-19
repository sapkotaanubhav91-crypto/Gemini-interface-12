import React from 'react';
import { Image as ImageIcon, Upload, Camera, HardDrive, File, Layout, BookOpen } from 'lucide-react';

interface PlusMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onTriggerImageGen: () => void;
}

const PlusMenu: React.FC<PlusMenuProps> = ({ isOpen, onClose, onImageUpload, onTriggerImageGen }) => {
  if (!isOpen) return null;

  return (
    <div className="absolute bottom-full left-0 mb-2 w-[260px] bg-[#f0f4f9] rounded-2xl shadow-lg border border-gray-200 p-1 z-50 animate-in fade-in zoom-in-95 duration-100 overflow-hidden">
      
      <label className="flex items-center px-4 py-3 hover:bg-white rounded-xl cursor-pointer transition-colors text-gray-700 text-sm">
        <Camera size={18} className="mr-3" />
        <span>Camera</span>
      </label>
      
      <label className="flex items-center px-4 py-3 hover:bg-white rounded-xl cursor-pointer transition-colors text-gray-700 text-sm">
        <Upload size={18} className="mr-3" />
        <span>Upload files</span>
        <input type="file" className="hidden" onChange={(e) => { onImageUpload(e); onClose(); }} accept="image/*" />
      </label>

      <label className="flex items-center px-4 py-3 hover:bg-white rounded-xl cursor-pointer transition-colors text-gray-700 text-sm">
        <HardDrive size={18} className="mr-3" />
        <span>Add from Drive</span>
      </label>

      <label className="flex items-center px-4 py-3 hover:bg-white rounded-xl cursor-pointer transition-colors text-gray-700 text-sm">
        <ImageIcon size={18} className="mr-3" />
        <span>Photos</span>
      </label>

      <div className="h-px bg-gray-200 my-1 mx-2"></div>

      <button 
        onClick={() => { onTriggerImageGen(); onClose(); }}
        className="w-full flex items-center px-4 py-3 hover:bg-white rounded-xl cursor-pointer transition-colors text-gray-700 text-sm"
      >
        <span className="mr-3 text-lg">🍌</span>
        <span>Create images</span>
      </button>

       <button className="w-full flex items-center px-4 py-3 hover:bg-white rounded-xl cursor-pointer transition-colors text-gray-700 text-sm">
        <Layout size={18} className="mr-3" />
        <span>Canvas</span>
      </button>
      
       <button className="w-full flex items-center px-4 py-3 hover:bg-white rounded-xl cursor-pointer transition-colors text-gray-700 text-sm">
        <BookOpen size={18} className="mr-3" />
        <span>Guided Learning</span>
      </button>
    </div>
  );
};

export default PlusMenu;