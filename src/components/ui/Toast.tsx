import React, { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

interface ToastMessage {
  id: number;
  title: string;
  description?: string;
}

interface ToastContextValue {
  toast: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue>({ toast: () => {} });

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [messages, setMessages] = useState<ToastMessage[]>([]);

  const toast = useCallback((title: string, description?: string) => {
    const id = Date.now() + Math.random();
    setMessages((prev) => [...prev.slice(-2), { id, title, description }]);
    window.setTimeout(() => {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }, 3200);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {/* Anchored top-right just below sticky 56px navbar — zero collision with Back-to-Top or Footer */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-[68px] right-4 left-4 z-[140] flex flex-col items-end gap-2 sm:left-auto sm:right-5 sm:w-[340px]"
      >
        <AnimatePresence>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              role="status"
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto flex w-full items-start gap-2.5 rounded-lg border border-border bg-background/95 px-4 py-3 text-foreground shadow-sm backdrop-blur-md"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="text-[13px] font-medium leading-tight">{m.title}</p>
                {m.description && (
                  <p className="mt-0.5 truncate text-[12px] leading-snug text-muted-foreground">
                    {m.description}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
