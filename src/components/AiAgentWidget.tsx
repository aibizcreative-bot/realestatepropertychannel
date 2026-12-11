import { useState } from 'react';
import { Bot, MessageCircle, Send, X, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ChatItem {
  role: 'user' | 'assistant';
  content: string;
}

export function AiAgentWidget() {
  const { properties, platformSettings, aiWidgetOpen, setAiWidgetOpen, navigate } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      role: 'assistant',
      content:
        'Hello! I am your AI Real Estate Agent. Ask me about available properties by location, budget, or category (for example: "House and lot in Laguna under ₱5M").',
    },
  ]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const updatedHistory: ChatItem[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(updatedHistory);
    setInput('');
    setLoading(true);

    try {
      const compactListings = properties.slice(0, 30).map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        category: p.category,
        listingType: p.listingType,
        price: p.price,
        city: p.city,
        province: p.province,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        lotAreaSqm: p.lotAreaSqm,
        floorAreaSqm: p.floorAreaSqm,
        amenities: p.amenities.slice(0, 8),
        isSampleData: p.isSampleData,
      }));

      const res = await fetch('/api/ai-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: updatedHistory,
          personaNote: platformSettings.aiPersonaNote,
          listings: compactListings,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessages([
          ...updatedHistory,
          {
            role: 'assistant',
            content:
              data.error ||
              'Our AI assistant is temporarily unavailable. You can browse listings directly or click Let\'s Talk for human assistance.',
          },
        ]);
      } else {
        setMessages([...updatedHistory, { role: 'assistant', content: data.reply }]);
      }
    } catch {
      setMessages([
        ...updatedHistory,
        {
          role: 'assistant',
          content:
            'Network connection error while contacting the AI assistant. Please try again or reach out via our Let\'s Talk inquiry form.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-16 right-4 z-50 md:bottom-6 md:right-6">
      {aiWidgetOpen ? (
        <div className="w-[330px] sm:w-[380px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#071B45] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1677F2]">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold leading-tight">AI Real Estate Agent</p>
                <p className="text-[11px] text-blue-200">Grounded in database inventory</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAiWidgetOpen(false)}
              aria-label="Close AI Real Estate Agent"
              className="rounded-lg p-1 text-blue-200 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="h-72 overflow-y-auto space-y-3 bg-[#F5F8FF] p-4 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                  m.role === 'user'
                    ? 'ml-auto bg-[#0646B8] text-white'
                    : 'bg-white text-[#071B45] border border-slate-200/80'
                }`}
              >
                {m.content}
              </div>
            ))}
            {loading && <p className="text-xs text-slate-500">Checking available listings...</p>}
          </div>

          <div className="border-t border-slate-200 bg-white px-3 py-2 flex items-center justify-between text-[11px] text-slate-500">
            <span>Prefer human guidance?</span>
            <button
              type="button"
              onClick={() => {
                setAiWidgetOpen(false);
                navigate('/contact');
              }}
              className="inline-flex items-center gap-1 font-bold text-[#E51B2A] hover:underline"
            >
              Let&apos;s Talk <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-slate-100 bg-white p-2.5">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Laguna homes, ₱3M budget..."
              className="flex-1 rounded-lg bg-slate-100 px-3 py-2 text-xs text-[#071B45] focus:outline-none focus:ring-2 focus:ring-[#1677F2]"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Send message"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0646B8] text-white hover:bg-[#1677F2] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAiWidgetOpen(true)}
          className="flex items-center gap-2 rounded-full bg-[#0646B8] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-xl hover:bg-[#1677F2] transition-colors"
        >
          <MessageCircle className="h-4 w-4" />
          <span>Ask AI Agent</span>
        </button>
      )}
    </div>
  );
}
