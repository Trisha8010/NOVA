'use client';
import { useState, useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';

export const toast = (message: string) => {
  if (typeof window !== 'undefined') {
    const event = new CustomEvent('nova-toast', { detail: message });
    window.dispatchEvent(event);
  }
};

export default function Toaster() {
  const [messages, setMessages] = useState<{ id: number; text: string }[]>([]);

  useEffect(() => {
    const handleToast = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      const newMsg = { id: Date.now(), text: customEvent.detail };
      setMessages(prev => [...prev, newMsg]);
      
      setTimeout(() => {
        setMessages(prev => prev.filter(m => m.id !== newMsg.id));
      }, 4000);
    };

    window.addEventListener('nova-toast', handleToast);
    return () => window.removeEventListener('nova-toast', handleToast);
  }, []);

  if (messages.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pt-10 pointer-events-none">
      {messages.map((msg) => (
        <div key={msg.id} className="animate-fade-in-up glass-panel border border-[var(--border-color)] text-[var(--foreground)] px-4 py-3 rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.1)] flex items-center gap-3 backdrop-blur-xl bg-[var(--panel-bg)]/90 pointer-events-auto">
          <CheckCircle2 size={18} className="text-[var(--success)]" />
          <span className="text-sm font-medium">{msg.text}</span>
          <button onClick={() => setMessages(prev => prev.filter(m => m.id !== msg.id))} className="text-gray-400 hover:text-[var(--foreground)] transition ml-2">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
