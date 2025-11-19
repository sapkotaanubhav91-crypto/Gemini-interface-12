import React from 'react';
import { Menu, Plus, MessageSquare, Settings, HelpCircle, Activity, Link, Clock, ChevronDown, Gem, Pin } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  onNewChat: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar, onNewChat }) => {
  return (
    <div className={`flex flex-col h-full bg-[#f0f4f9] transition-all duration-300 ease-in-out ${isOpen ? 'w-[300px]' : 'w-[0px] md:w-[70px]'} overflow-hidden border-r border-gray-200`}>
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <button onClick={toggleSidebar} className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-600">
          <Menu size={24} />
        </button>
      </div>

      {/* New Chat Button */}
      <div className="px-4 pb-4">
        <button 
          onClick={onNewChat}
          className={`flex items-center ${isOpen ? 'bg-[#dde3ea] text-[#1f1f1f] hover:bg-[#d0d7de]' : 'bg-[#dde3ea] justify-center hover:bg-[#d0d7de]'} text-sm font-medium rounded-full transition-all h-12 w-full md:w-auto md:min-w-[48px]`}
        >
          <div className={`flex items-center justify-center ${isOpen ? 'pl-4' : 'w-full'}`}>
            <Plus size={20} className="text-gray-600" />
            {isOpen && <span className="ml-3 text-gray-600">New chat</span>}
          </div>
        </button>
      </div>

      {/* Recent / Nav Items */}
      <div className="flex-1 overflow-y-auto sidebar-scroll px-3">
        {isOpen && (
          <>
             <div className="mb-4">
              <div className="px-3 py-2 text-sm font-medium text-gray-600">Gems</div>
              <div className="flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-[#e3e3e3] rounded-full cursor-pointer">
                 <div className="w-6 h-6 rounded-full bg-orange-200 text-orange-700 flex items-center justify-center mr-3 text-xs">N</div>
                 <span className="flex-1 truncate">Neurox</span>
                 <Pin size={14} className="text-gray-500"/>
              </div>
              <div className="flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-[#e3e3e3] rounded-full cursor-pointer">
                 <div className="w-6 h-6 rounded-full bg-cyan-200 text-cyan-700 flex items-center justify-center mr-3 text-xs">A</div>
                 <span className="flex-1 truncate">Anthara</span>
              </div>
               <div className="flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-[#e3e3e3] rounded-full cursor-pointer">
                 <Gem size={18} className="text-gray-500 mr-3"/>
                 <span className="flex-1 truncate">Explore Gems</span>
              </div>
            </div>

            <div className="mb-2">
              <div className="px-3 py-2 text-sm font-medium text-gray-600">Recent</div>
              
              <div className="group flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-[#e3e3e3] rounded-full cursor-pointer relative">
                <MessageSquare size={16} className="mr-3 text-gray-500" />
                <span className="truncate flex-1">Gemini 3 Pro: AI Powerhouse</span>
              </div>
              <div className="group flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-[#e3e3e3] rounded-full cursor-pointer relative">
                <MessageSquare size={16} className="mr-3 text-gray-500" />
                <span className="truncate flex-1">Dubai Tipping: Drive-Thru...</span>
              </div>
               <div className="group flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-[#e3e3e3] rounded-full cursor-pointer relative">
                <MessageSquare size={16} className="mr-3 text-gray-500" />
                <span className="truncate flex-1">Explaining $3^4$ Equals...</span>
              </div>
               <div className="group flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-[#e3e3e3] rounded-full cursor-pointer relative">
                <MessageSquare size={16} className="mr-3 text-gray-500" />
                <span className="truncate flex-1">Solving a Four-Digit Puzzle</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="p-3 mt-auto">
        <div className={`flex items-center ${isOpen ? 'px-3' : 'justify-center'} py-2 text-sm text-gray-700 hover:bg-[#e3e3e3] rounded-full cursor-pointer transition-colors`}>
            <HelpCircle size={20} className={`${isOpen ? 'mr-3' : ''} text-gray-600`} />
            {isOpen && <span>Help</span>}
        </div>
        <div className={`flex items-center ${isOpen ? 'px-3' : 'justify-center'} py-2 text-sm text-gray-700 hover:bg-[#e3e3e3] rounded-full cursor-pointer transition-colors`}>
            <Activity size={20} className={`${isOpen ? 'mr-3' : ''} text-gray-600`} />
            {isOpen && <span>Activity</span>}
        </div>
        <div className={`flex items-center ${isOpen ? 'px-3' : 'justify-center'} py-2 text-sm text-gray-700 hover:bg-[#e3e3e3] rounded-full cursor-pointer transition-colors`}>
            <Settings size={20} className={`${isOpen ? 'mr-3' : ''} text-gray-600`} />
            {isOpen && <span>Settings</span>}
        </div>
        
        {isOpen && (
            <div className="mt-2 px-3 py-2 text-xs text-gray-500 flex items-center">
                <span className="w-2 h-2 rounded-full bg-gray-400 mr-2"></span>
                Fujairah - United Arab Emirates
            </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;