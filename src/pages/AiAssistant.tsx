import React, { useState, useRef, useEffect } from 'react';
import { Card } from '../components/ui/card';
import { Sparkles, Send, User, Bot, Loader2, BarChart2, FileText, AlertTriangle } from 'lucide-react';
import { cn } from '../lib/utils';
import ReactMarkdown from 'react-markdown';

type Message = {
  id: string;
  role: 'user' | 'ai';
  content: string;
};

export function AiAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'ai',
      content: 'Bonjour ! Je suis votre assistant CivilTrack Pro. Je peux vous aider à analyser l\'avancement du projet, prédire les dates d\'achèvement, détecter les retards et générer des rapports. Que souhaitez-vous savoir sur votre projet de construction aujourd\'hui ?'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { id: Date.now().toString(), role: 'user' as const, content: input.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: `You are an expert Civil Engineering AI assistant integrated into a project management platform. 
          Provide a professional, concise, and insightful response to the user's query IN FRENCH: "${userMessage.content}"`
        }),
      });

      if (!response.ok) throw new Error('Failed to fetch response');
      
      const data = await response.json();
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'ai', content: data.text }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        role: 'ai', 
        content: 'Je m\'excuse, mais j\'ai rencontré une erreur lors de la connexion au moteur d\'analyse. Veuillez réessayer plus tard.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestionPills = [
    { icon: BarChart2, text: "Analyser l'avancement actuel par rapport au planning initial" },
    { icon: AlertTriangle, text: "Identifier les risques de retard potentiels" },
    { icon: FileText, text: "Générer un rapport de synthèse exécutif" },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-4 shrink-0">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-blue-600 dark:text-blue-500" />
          Intelligence de Projet IA
        </h1>
        <p className="text-slate-500 dark:text-dark-text-disabled">Posez des questions, analysez des données et générez des informations automatiquement</p>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden bg-white/50 dark:bg-dark-surface/50 backdrop-blur-sm border-blue-100 dark:border-dark-border ">
        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg) => (
            <div key={msg.id} className={cn("flex gap-4 max-w-4xl", msg.role === 'user' ? "ml-auto" : "")}>
              {msg.role === 'ai' && (
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center shrink-0 mt-1 border border-blue-200 dark:border-blue-800">
                  <Bot className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                </div>
              )}
              <div 
                className={cn(
                  "px-5 py-4 rounded-2xl",
                  msg.role === 'user' 
                    ? "bg-blue-600 text-white rounded-br-sm " 
                    : "bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border text-slate-800 dark:text-dark-text-secondary rounded-bl-sm "
                )}
              >
                {msg.role === 'user' ? (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                ) : (
                  <div className="markdown-body prose prose-slate prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-slate-50 dark:bg-dark-bg prose-pre:text-slate-800 dark:text-dark-text-secondary prose-headings:text-slate-900 dark:text-dark-text-primary">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-dark-border flex items-center justify-center shrink-0 mt-1 border border-slate-300 dark:border-dark-border">
                  <User className="w-5 h-5 text-slate-600 dark:text-dark-text-disabled" />
                </div>
              )}
            </div>
          ))}
          
          {isLoading && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center shrink-0 mt-1 border border-blue-200 dark:border-blue-800">
                <Bot className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              </div>
              <div className="bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border px-5 py-4 rounded-2xl rounded-bl-sm  flex items-center gap-2">
                <Loader2 className="w-5 h-5 text-blue-600 dark:text-blue-500 animate-spin" />
                <span className="text-slate-500 dark:text-dark-text-disabled text-sm">Analyse des données du projet...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-slate-200 dark:border-dark-border bg-white dark:bg-dark-surface shrink-0">
          <div className="flex flex-wrap gap-2 mb-3">
            {suggestionPills.map((pill, idx) => (
              <button 
                key={idx}
                onClick={() => setInput(pill.text)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-dark-bg hover:bg-blue-50 dark:bg-blue-900/30 text-slate-600 dark:text-dark-text-disabled hover:text-blue-700 dark:text-blue-400 text-xs rounded-full border-[1.5px] border-slate-200 dark:border-dark-border hover:border-blue-200 dark:border-blue-800 transition-colors"
              >
                <pill.icon className="w-3.5 h-3.5" />
                {pill.text}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Demandez des informations sur le planning, le budget ou demandez un résumé..."
              className="w-full pl-4 pr-12 py-3 bg-slate-50 dark:bg-dark-bg border-[1.5px] border-slate-200 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-dark-surface outline-none transition-all"
              disabled={isLoading}
            />
            <button 
              type="submit"
              disabled={!input.trim() || isLoading}
              className="absolute right-2 p-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-600 text-white rounded-lg transition-colors flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="text-center mt-2">
            <span className="text-[10px] text-slate-400 dark:text-dark-text-placeholder">L'IA peut faire des erreurs. Veuillez vérifier les calculs d'ingénierie critiques.</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
