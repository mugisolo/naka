import React, { useState } from 'react';
import { 
  Sparkles, 
  X, 
  Send, 
  Search, 
  MapPin, 
  Calculator, 
  Bot, 
  User, 
  Compass, 
  ExternalLink, 
  CheckCircle2, 
  Flame 
} from 'lucide-react';

interface AiAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

export const AiAdvisorModal: React.FC<AiAdvisorModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'CHAT' | 'SEARCH_GROUNDING' | 'MAPS_GROUNDING'>('CHAT');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: "Hello! I am Naka’s AI Bio-Economy & Business Advisor. I can help calculate fuel ROI for your household or institution, analyze Uganda biomass trends with Google Search grounding, or optimize delivery routes from our Kawempe factory with Google Maps grounding. How may I assist you today?",
    },
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Search Grounding State
  const [searchTopic, setSearchTopic] = useState('Uganda charcoal price inflation and clean cooking bio-briquette market growth 2026');
  const [searchResult, setSearchResult] = useState<{ analysis: string; sources: any[] } | null>(null);
  const [isSearchLoading, setIsSearchLoading] = useState(false);

  // Maps Grounding State
  const [destination, setDestination] = useState('Mukono Industrial Hub and Namugongo Schools');
  const [routePlan, setRoutePlan] = useState<string | null>(null);
  const [isMapsLoading, setIsMapsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || chatInput;
    if (!textToSend.trim() || isChatLoading) return;

    const newMsgs: Message[] = [...messages, { role: 'user', text: textToSend }];
    setMessages(newMsgs);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          conversationHistory: newMsgs.slice(-6),
        }),
      });
      const data = await res.json();
      setMessages([...newMsgs, { role: 'model', text: data.reply }]);
    } catch (err) {
      setMessages([
        ...newMsgs,
        {
          role: 'model',
          text: "Naka's Best briquettes burn for 4 to 10 hours with 0% toxic smoke and 4,500+ kcal/kg. Contact our sales hotline at +256 702 119 883 for bulk contracts.",
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleRunSearchGrounding = async () => {
    if (!searchTopic.trim() || isSearchLoading) return;
    setIsSearchLoading(true);
    try {
      const res = await fetch('/api/gemini/search-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: searchTopic }),
      });
      const data = await res.json();
      setSearchResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearchLoading(false);
    }
  };

  const handleRunMapsGrounding = async () => {
    if (!destination.trim() || isMapsLoading) return;
    setIsMapsLoading(true);
    try {
      const res = await fetch('/api/gemini/maps-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: 'Kawempe Industrial Zone, Kampala',
          destination,
        }),
      });
      const data = await res.json();
      setRoutePlan(data.logisticsPlan);
    } catch (err) {
      console.error(err);
    } finally {
      setIsMapsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl max-w-3xl w-full h-[85vh] flex flex-col shadow-2xl border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-white flex items-center justify-between border-b border-emerald-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-emerald-950 flex items-center justify-center font-black shadow-lg">
              <Sparkles className="w-5 h-5 text-emerald-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-white">Naka AI Business & Bio-Advisor</h3>
                <span className="text-[10px] font-bold bg-amber-400 text-emerald-950 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Gemini Powered
                </span>
              </div>
              <p className="text-xs text-emerald-300">
                Grounding with Google Search & Maps • Uganda Clean Energy Intelligence
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-emerald-300 hover:text-white rounded-full hover:bg-emerald-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feature Tabs */}
        <div className="flex bg-gray-100 p-1 border-b border-gray-200 shrink-0">
          {[
            { id: 'CHAT', label: 'Advisor Chatbot', icon: <Bot className="w-4 h-4" /> },
            { id: 'SEARCH_GROUNDING', label: 'Google Search Grounding', icon: <Search className="w-4 h-4" /> },
            { id: 'MAPS_GROUNDING', label: 'Google Maps Logistics', icon: <MapPin className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === tab.id
                  ? 'bg-emerald-900 text-amber-300 shadow'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: Multi-Turn Chatbot */}
        {activeTab === 'CHAT' && (
          <div className="flex-1 flex flex-col justify-between overflow-hidden p-4 bg-gray-50">
            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {m.role === 'model' && (
                    <div className="w-8 h-8 rounded-full bg-emerald-900 text-amber-300 flex items-center justify-center shrink-0 text-xs font-black">
                      <Sparkles className="w-4 h-4" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-amber-500 text-emerald-950 font-bold rounded-tr-none shadow'
                        : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none shadow-sm'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-amber-600 text-white flex items-center justify-center shrink-0 text-xs font-bold">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))}
              {isChatLoading && (
                <div className="flex items-center gap-2 text-xs text-gray-500 italic">
                  <div className="w-4 h-4 border-2 border-amber-500 border-t-emerald-900 rounded-full animate-spin" />
                  <span>Naka AI is analyzing clean energy metrics...</span>
                </div>
              )}
            </div>

            {/* Suggested Quick Questions */}
            <div className="py-2 flex flex-wrap gap-1.5 shrink-0">
              {[
                'How much can a 1000-student school save?',
                'Compare 50kg bag vs lump charcoal',
                'What is the binder ratio in Naka briquettes?',
              ].map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(q)}
                  className="px-2.5 py-1 bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-50 text-[11px] font-semibold rounded-full shadow-sm"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div className="flex gap-2 pt-2 border-t border-gray-200 shrink-0">
              <input
                type="text"
                placeholder="Ask about fuel savings, delivery routes, production formulas, or URA taxes..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1 px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-xs sm:text-sm outline-none focus:ring-2 focus:ring-emerald-700"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={isChatLoading || !chatInput.trim()}
                className="px-5 py-2.5 bg-emerald-900 hover:bg-emerald-800 disabled:bg-gray-300 text-amber-300 font-bold text-xs sm:text-sm rounded-xl shadow flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Google Search Grounding */}
        {activeTab === 'SEARCH_GROUNDING' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50">
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                <Search className="w-4 h-4 text-amber-500" />
                <span>Ground with Google Search Real-Time Web Intelligence</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchTopic}
                  onChange={(e) => setSearchTopic(e.target.value)}
                  className="flex-1 px-3 py-2 border rounded-xl text-xs outline-none focus:ring-1 focus:ring-emerald-700"
                />
                <button
                  onClick={handleRunSearchGrounding}
                  disabled={isSearchLoading}
                  className="px-4 py-2 bg-emerald-900 hover:bg-emerald-800 text-amber-300 font-bold text-xs rounded-xl shadow"
                >
                  {isSearchLoading ? 'Searching...' : 'Run Grounding'}
                </button>
              </div>
            </div>

            {searchResult && (
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4 text-xs">
                <h4 className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Grounded Market Analysis</span>
                </h4>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {searchResult.analysis}
                </p>

                {searchResult.sources && searchResult.sources.length > 0 && (
                  <div className="pt-3 border-t border-gray-200 space-y-1.5">
                    <p className="font-bold text-gray-500 text-[11px]">Cited Real-Time Sources:</p>
                    <div className="flex flex-wrap gap-2">
                      {searchResult.sources.map((s, i) => (
                        <a
                          key={i}
                          href={s.url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 rounded-lg text-[11px] font-semibold flex items-center gap-1 border border-emerald-200"
                        >
                          <ExternalLink className="w-3 h-3 text-emerald-600" />
                          <span>{s.title}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Google Maps Grounding */}
        {activeTab === 'MAPS_GROUNDING' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50">
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                <MapPin className="w-4 h-4 text-amber-500" />
                <span>Google Maps Grounded Delivery Route Optimization</span>
              </div>
              <p className="text-xs text-gray-500">
                Origin: <strong>Kawempe Industrial Zone, Kampala (Factory Dispatch HQ)</strong>
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter destination (e.g. Jinja City, Mukono Hub, Namugongo Schools)..."
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="flex-1 px-3 py-2 border rounded-xl text-xs outline-none focus:ring-1 focus:ring-emerald-700"
                />
                <button
                  onClick={handleRunMapsGrounding}
                  disabled={isMapsLoading}
                  className="px-4 py-2 bg-emerald-900 hover:bg-emerald-800 text-amber-300 font-bold text-xs rounded-xl shadow"
                >
                  {isMapsLoading ? 'Calculating...' : 'Plan Route'}
                </button>
              </div>
            </div>

            {routePlan && (
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3 text-xs">
                <h4 className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-emerald-600" />
                  <span>Optimized Dispatch & Logistics Plan</span>
                </h4>
                <div className="text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 p-4 rounded-xl border border-gray-200 font-mono text-[11px]">
                  {routePlan}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
