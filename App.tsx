
import React, { useState, useRef, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ModelSelector from './components/ModelSelector';
import PlusMenu from './components/PlusMenu';
import { Plus, Mic, Send, ArrowRight, Sparkles, X, StopCircle, Settings, MoreVertical } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { generateChatResponse, transcribeAudio } from './services/geminiService';
import { Message, Role, ModelType } from './types';

const App: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [modelType, setModelType] = useState<ModelType>(ModelType.FAST);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  
  // UI States
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const handleNewChat = () => {
    setMessages([]);
    setInput('');
    setUploadedImages([]);
    setIsThinking(false);
    setIsSearching(false);
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking, isSearching]);

  // Image Upload Handler
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    }
  };

  // Audio Recording Handler
  const handleMicClick = async () => {
    if (isListening) {
      mediaRecorderRef.current?.stop();
      setIsListening(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            const base64Audio = (reader.result as string).split(',')[1];
            setInput("Transcribing...");
            try {
               const text = await transcribeAudio(base64Audio);
               setInput(text);
            } catch (e) {
               console.error("Transcription failed", e);
               setInput("");
               alert("Transcription failed. Please try again.");
            }
          };
        };

        mediaRecorder.start();
        setIsListening(true);
      } catch (err) {
        console.error("Error accessing microphone:", err);
        alert("Could not access microphone.");
      }
    }
  };

  const sendMessage = async (overrideInput?: string, overrideModel?: ModelType) => {
    const textToSend = overrideInput || input;
    const activeModel = overrideModel || modelType;

    if (!textToSend.trim() && uploadedImages.length === 0) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      text: textToSend,
      images: [...uploadedImages]
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setUploadedImages([]);
    
    // Determine if we need search based on keywords (simple heuristic for UI demo)
    const searchKeywords = /\b(latest|current|news|weather|price|score|who|when|where|what is the)\b/i;
    const needsSearch = searchKeywords.test(textToSend) || textToSend.includes('?');
    
    try {
      setIsThinking(true);
      if (needsSearch) {
        setIsSearching(true);
      }

      const response = await generateChatResponse(
        [...messages, userMsg],
        textToSend,
        activeModel,
        userMsg.images,
        needsSearch
      );

      const modelMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        text: response.text,
        groundingMetadata: response.groundingChunks,
        type: response.generatedImage ? 'image_generated' : 'text',
        images: response.generatedImage ? [`data:image/jpeg;base64,${response.generatedImage}`] : undefined
      };

      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: Role.MODEL,
        text: "Sorry, something went wrong. Please try again."
      }]);
    } finally {
      setIsThinking(false);
      setIsSearching(false);
    }
  };

  // Render Helpers
  const renderWelcomeScreen = () => (
    <div className="absolute inset-0 flex flex-col items-center justify-center -z-0">
      <div className="transform -translate-y-24 md:-translate-y-32 w-full text-center px-4">
        <h1 className="text-5xl md:text-6xl font-medium text-[#4485f3] mb-2 animate-in fade-in slide-in-from-bottom-4 duration-700 tracking-tight">
          Hello, Bro
        </h1>
      </div>
      
      {/* Chips - positioned relative to the input box which is at 50% */}
      <div className="absolute top-[calc(50%+90px)] w-full flex flex-wrap justify-center gap-3 px-4 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200 pointer-events-auto">
         <button onClick={() => sendMessage("Create an image of a futuristic city", ModelType.IMAGE_GEN)} className="px-5 py-2.5 bg-[#f0f4f9] hover:bg-[#dde3ea] rounded-full text-sm font-medium text-gray-700 flex items-center transition-colors">
           <span className="mr-2 text-lg">🍌</span> Create Image
         </button>
         <button onClick={() => setInput("Write a story about ")} className="px-5 py-2.5 bg-[#f0f4f9] hover:bg-[#dde3ea] rounded-full text-sm font-medium text-gray-700 transition-colors">
           Write
         </button>
         <button onClick={() => setInput("Build a react app that ")} className="px-5 py-2.5 bg-[#f0f4f9] hover:bg-[#dde3ea] rounded-full text-sm font-medium text-gray-700 transition-colors">
           Build
         </button>
         <button onClick={() => setInput("Teach me about ")} className="px-5 py-2.5 bg-[#f0f4f9] hover:bg-[#dde3ea] rounded-full text-sm font-medium text-gray-700 transition-colors">
           Learn
         </button>
      </div>
    </div>
  );

  const renderThinkingIndicator = () => {
    if (isSearching) {
      return (
        <div className="max-w-3xl mx-auto w-full px-4 py-6 animate-in fade-in duration-500">
           <div className="flex items-center space-x-2 text-[#0b57d0] mb-2">
              <div className="w-4 h-4 border-2 border-[#0b57d0] border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm font-medium">Google Search</span>
           </div>
           <div className="flex items-center h-8 pl-6 opacity-50">
              <span className="text-gray-400 text-lg font-normal animate-pulse">Just a second...</span>
           </div>
        </div>
      );
    }

    return (
      <div className="flex items-start space-x-4 max-w-3xl mx-auto w-full px-4 py-6 animate-in fade-in duration-500">
         <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 mt-1">
           <img src="https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg" className="w-full h-full animate-spin-slow" alt="Gemini" />
         </div>
         <div className="flex items-center h-8">
            <span className="text-gray-600 text-lg font-medium mr-2">Just a second...</span>
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full typing-dot"></div>
              <div className="w-2 h-2 bg-red-500 rounded-full typing-dot"></div>
              <div className="w-2 h-2 bg-yellow-500 rounded-full typing-dot"></div>
            </div>
         </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-white relative font-google overflow-hidden">
      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} onNewChat={handleNewChat} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full relative">
        {/* Header (Mobile/Tablet mostly, but also holds the profile on desktop) */}
        <div className="absolute top-0 right-0 p-4 z-20 flex items-center space-x-3">
          <button className="flex items-center px-3 py-1.5 bg-[#f0f4f9] rounded-lg text-xs font-medium text-gray-700 hover:bg-[#e3e3e3]">
             <Sparkles size={14} className="mr-2 text-yellow-600 fill-current" />
             Upgrade
          </button>
          <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center text-sm font-medium cursor-pointer">
            A
          </div>
        </div>

         {/* Top Left Mobile Hamburger (if sidebar closed) */}
        {!isSidebarOpen && (
            <div className="absolute top-4 left-4 z-20">
               <button onClick={toggleSidebar} className="p-2 hover:bg-gray-100 rounded-full text-gray-600">
                   <span className="sr-only">Open sidebar</span>
                   <div className="space-y-1">
                       <div className="w-5 h-0.5 bg-gray-600"></div>
                       <div className="w-5 h-0.5 bg-gray-600"></div>
                       <div className="w-5 h-0.5 bg-gray-600"></div>
                   </div>
               </button>
               <span className="ml-3 text-xl text-gray-600 font-medium align-middle">Gemini</span>
            </div>
        )}

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto pb-36 scroll-smooth relative">
          {messages.length === 0 && renderWelcomeScreen()}
          
          {messages.length > 0 && (
            <div className="max-w-3xl mx-auto pt-10 pb-10">
              {messages.map((msg) => (
                <div key={msg.id} className="px-4 py-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  {msg.role === Role.USER ? (
                    <div className="flex justify-end mb-2">
                       <div className="bg-[#f0f4f9] px-5 py-3 rounded-3xl rounded-tr-sm max-w-[80%] text-gray-800 text-base leading-relaxed">
                          {msg.images && msg.images.length > 0 && (
                            <div className="flex gap-2 mb-2 flex-wrap">
                              {msg.images.map((img, idx) => (
                                <img key={idx} src={img} alt="User upload" className="h-32 w-auto rounded-lg object-cover" />
                              ))}
                            </div>
                          )}
                          {msg.text}
                       </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-4 group">
                      <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 mt-1">
                        {msg.type === 'image_generated' ? <span className="text-2xl">🍌</span> : (
                           <img src="https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg" alt="Gemini" />
                        )}
                      </div>
                      <div className="flex-1 overflow-hidden">
                         {/* Search Grounding Header */}
                         {msg.groundingMetadata && (
                            <div className="mb-3">
                               <div className="inline-flex items-center space-x-2 py-1 text-[#0b57d0]">
                                    <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="G"/>
                                    <span className="text-sm font-medium">Google Search</span>
                               </div>
                            </div>
                         )}

                         {msg.type === 'image_generated' && msg.images ? (
                            <div className="mt-2">
                               <img src={msg.images[0]} alt="Generated" className="rounded-xl shadow-md max-w-full" />
                               <p className="text-sm text-gray-500 mt-2">Generated with Imagen</p>
                            </div>
                         ) : (
                            <div className="markdown-body text-gray-800 text-base leading-7">
                              <ReactMarkdown>{msg.text}</ReactMarkdown>
                            </div>
                         )}

                         {/* Search Sources Footer */}
                         {msg.groundingMetadata && msg.groundingMetadata.length > 0 && (
                            <div className="mt-4">
                               <div className="mt-2 grid gap-2">
                                  {msg.groundingMetadata.map((chunk, i) => (
                                      chunk.web && (
                                        <a key={i} href={chunk.web.uri} target="_blank" rel="noreferrer" className="block text-xs text-gray-500 hover:underline truncate max-w-xs bg-white border border-gray-200 rounded-lg p-2 shadow-sm hover:shadow-md transition-shadow">
                                            <div className="font-medium truncate">{chunk.web.title}</div>
                                            <div className="text-gray-400 truncate">{chunk.web.uri}</div>
                                        </a>
                                      )
                                  ))}
                               </div>
                            </div>
                         )}

                         {/* Response Actions */}
                         <div className="flex items-center mt-2 space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button className="p-1.5 hover:bg-gray-100 rounded-full text-gray-500"><Settings size={16}/></button>
                             <button className="p-1.5 hover:bg-gray-100 rounded-full text-gray-500"><MoreVertical size={16}/></button>
                         </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {isThinking && renderThinkingIndicator()}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className={`absolute left-0 right-0 bg-white transition-all duration-500 ease-in-out z-20 ${messages.length === 0 ? 'top-1/2 -translate-y-1/2' : 'bottom-0'}`}>
           <div className={`max-w-3xl mx-auto px-4 ${messages.length === 0 ? 'pb-6' : 'pb-6 pt-2'}`}>
              
              {/* Input Pill */}
              <div className={`bg-[#f0f4f9] rounded-[28px] flex flex-col transition-all duration-200 ${input.length > 50 ? 'rounded-3xl' : ''} border border-transparent focus-within:bg-white focus-within:border-gray-200 focus-within:shadow-md relative z-30`}>
                 
                 {/* Image Previews inside Input */}
                 {uploadedImages.length > 0 && (
                    <div className="px-4 pt-4 flex gap-2">
                        {uploadedImages.map((img, i) => (
                           <div key={i} className="relative group">
                              <img src={img} className="h-16 w-16 object-cover rounded-lg border border-gray-200" alt="preview" />
                              <button onClick={() => setUploadedImages(prev => prev.filter((_, idx) => idx !== i))} className="absolute -top-2 -right-2 bg-gray-800 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                 <X size={12} />
                              </button>
                           </div>
                        ))}
                    </div>
                 )}

                 <div className="flex items-center min-h-[64px] px-2">
                    {/* Plus Button */}
                    <div className="relative">
                      <button 
                        onClick={() => setShowPlusMenu(!showPlusMenu)}
                        className="p-3 m-1 hover:bg-[#dde3ea] rounded-full text-gray-600 transition-colors"
                      >
                        <Plus size={20} />
                      </button>
                      <PlusMenu 
                        isOpen={showPlusMenu} 
                        onClose={() => setShowPlusMenu(false)}
                        onImageUpload={handleImageUpload}
                        onTriggerImageGen={() => setModelType(ModelType.IMAGE_GEN)}
                      />
                    </div>

                    {/* Tools (Visual only for demo) */}
                    <button className="hidden md:flex items-center px-3 py-1.5 m-1 hover:bg-[#dde3ea] rounded-full text-xs font-medium text-gray-600 transition-colors">
                       <div className="mr-2">⊚-</div> Tools
                    </button>

                    {/* Text Input */}
                    <input 
                      type="text" 
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                      placeholder={isListening ? "Listening..." : "Ask Gemini"}
                      className="flex-1 bg-transparent border-none outline-none px-2 text-base text-gray-800 placeholder-gray-500 h-full py-4"
                    />

                    {/* Right Side Controls */}
                    <div className="flex items-center pr-2">
                       {/* Thinking Dropdown */}
                       <div className="relative hidden md:block">
                         <button 
                            onClick={() => setShowModelSelector(!showModelSelector)}
                            className="flex items-center px-3 py-1.5 hover:bg-[#dde3ea] rounded-lg text-xs font-medium text-gray-600 transition-colors mr-1"
                          >
                            {modelType === ModelType.FAST && "Fast"}
                            {modelType === ModelType.THINKING && "Thinking"}
                            {modelType === ModelType.IMAGE_GEN && "Image Gen"}
                            <ArrowRight className="ml-1 rotate-90 w-3 h-3" />
                         </button>
                         <ModelSelector 
                            isOpen={showModelSelector} 
                            onClose={() => setShowModelSelector(false)}
                            selectedModel={modelType}
                            onSelect={setModelType}
                         />
                       </div>
                       
                       {input.trim() || uploadedImages.length > 0 ? (
                           <button onClick={() => sendMessage()} className="p-2.5 bg-blue-600 hover:bg-blue-700 rounded-full text-white transition-all shadow-sm animate-in zoom-in duration-200">
                              <Send size={18} className="ml-0.5" />
                           </button>
                       ) : (
                           <button 
                              onClick={handleMicClick}
                              className={`p-3 rounded-full transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'hover:bg-[#dde3ea] text-gray-600'}`}
                           >
                              {isListening ? <StopCircle size={20} /> : <Mic size={20} />}
                           </button>
                       )}
                    </div>
                 </div>
              </div>
              
              <div className="text-center mt-4 text-xs text-gray-500">
                 Gemini can make mistakes, so double-check it
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default App;
