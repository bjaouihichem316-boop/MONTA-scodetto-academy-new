import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Loader2, Sparkles, Youtube, ExternalLink } from 'lucide-react';
import { PlayerProfile } from '../types';
import Markdown from 'react-markdown';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface AiTacticalHubProps {
  players: PlayerProfile[];
}

export default function AiTacticalHub({ players }: AiTacticalHubProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'أهلاً بك أيها المدرب! أنا مساعدك التكتيكي الذكي. أنا جاهز لتقديم أحدث المناهج التدريبية والتكتيكات، وأيضاً تحليل قائمة فريقك الحالية لاقتراح تحسينات للتدريب.'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const simplifiedPlayers = players.map(p => ({
      name: p.name,
      age: p.age,
      position: p.position,
      ovr: Math.round(
        ((p.stats.vis ?? (p.stats as any).pac ?? 50) +
         (p.stats.dec ?? (p.stats as any).dri ?? 50) +
         (p.stats.tou ?? (p.stats as any).sho ?? 50) +
         (p.stats.pos ?? (p.stats as any).def ?? 50) +
         (p.stats.mnt ?? (p.stats as any).pas ?? 50) +
         (p.stats.phy ?? 50)) / 6
      ),
      matches: p.matches,
      goals: p.goals,
      assists: p.assists ?? 0,
      injuryStatus: p.injuryStatus,
    }));

    try {
      const response = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: input,
          playersContext: simplifiedPlayers
        })
      });

      const data = await response.json();

      if (response.ok) {
        const assistantMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: data.text };
        setMessages(prev => [...prev, assistantMsg]);
      } else {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: `عذراً، حدث خطأ: ${data.error}` }]);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: 'حدث خطأ في الاتصال بالمساعد الذكي. يرجى التأكد من الإعدادات.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[600px] w-full max-w-4xl mx-auto font-sans" dir="rtl">
      
      {/* Header */}
      <div className="bg-slate-900 p-6 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50">
            <Bot className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              المستشار التكتيكي <Sparkles className="w-4 h-4 text-emerald-400" />
            </h2>
            <p className="text-slate-400 text-sm font-bold mt-1">مدعوم بـ Gemini 3.1 Pro والبحث الحي المباشر (Google Grounding)</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-900/50">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-4 max-w-[85%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              
              <div className="flex-shrink-0 mt-1">
                {message.role === 'user' ? (
                  <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center border border-slate-600">
                    <User className="w-5 h-5 text-slate-300" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30 border border-indigo-400">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                )}
              </div>
              
              <div className={`rounded-2xl px-6 py-4 ${
                message.role === 'user' 
                  ? 'bg-slate-700 text-white rounded-tl-none border border-slate-600' 
                  : 'bg-slate-800 text-slate-200 rounded-tr-none border border-slate-700'
              }`}>
                {message.role === 'user' ? (
                  <div className="whitespace-pre-wrap font-bold">{message.content}</div>
                ) : (
                  <div className="markdown-body prose prose-invert max-w-none text-slate-200 prose-headings:text-indigo-300 prose-a:text-indigo-400">
                    <Markdown
                      components={{
                        a: ({node, ...props}) => {
                          const href = props.href || '';
                          const isVideo = href.includes('youtube.com') || href.includes('youtu.be') || href.includes('tiktok.com');
                          
                          if (isVideo) {
                            return (
                              <a 
                                {...props} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-4 py-2 mt-2 mb-2 bg-rose-600/10 text-rose-400 border border-rose-500/30 rounded-xl hover:bg-rose-600/20 transition-all font-bold no-underline group w-fit"
                              >
                                <Youtube className="w-5 h-5 text-rose-500 group-hover:scale-110 transition-transform" />
                                <span>{props.children}</span>
                              </a>
                            );
                          }

                          return (
                            <a 
                              {...props} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-indigo-400 hover:text-indigo-300 underline underline-offset-4 inline-flex items-center gap-1"
                            >
                              {props.children}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          );
                        }
                      }}
                    >
                      {message.content}
                    </Markdown>
                  </div>
                )}
              </div>

            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex gap-4 max-w-[85%] flex-row">
              <div className="flex-shrink-0 mt-1">
                <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30 opacity-70">
                  <Bot className="w-5 h-5 text-white animate-pulse" />
                </div>
              </div>
              <div className="rounded-2xl px-6 py-4 bg-slate-800 text-slate-300 rounded-tr-none border border-slate-700 flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
                <span className="font-bold text-sm">يقوم المستشار بالتحليل والبحث...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-900 border-t border-slate-800">
        <form onSubmit={handleSendMessage} className="relative flex items-center">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder="اسأل المستشار التكتيكي (مثال: اقترح تدريبات بدنية لتطوير لاعبي الوسط)..."
            className="w-full bg-slate-800 border-2 border-slate-700 rounded-2xl py-4 pl-16 pr-6 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-colors font-bold disabled:opacity-50"
          />
          <button 
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute left-3 p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed shadow-[0_4px_10px_rgba(79,70,229,0.3)]"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>

    </div>
  );
}
