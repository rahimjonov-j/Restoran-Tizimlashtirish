import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface SnackbarMessage {
  id: number;
  text: string;
}

type Listener = (message: SnackbarMessage) => void;
const listeners = new Set<Listener>();
let nextId = 1;

export function showSnackbar(text: string): void {
  const message = { id: nextId++, text };
  listeners.forEach((l) => l(message));
}

export function SnackbarHost() {
  const [message, setMessage] = useState<SnackbarMessage | null>(null);

  useEffect(() => {
    const listener: Listener = (m) => {
      setMessage(m);
      const timer = setTimeout(() => setMessage((cur) => (cur?.id === m.id ? null : cur)), 2200);
      return () => clearTimeout(timer);
    };
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return (
    <div className="fixed left-0 right-0 bottom-36 z-[60] flex justify-center px-4 pointer-events-none">
      <AnimatePresence>
        {message && (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            className="bg-gray-900 text-white text-sm font-medium px-4 py-3 rounded-card shadow-lg max-w-app w-full text-center"
          >
            {message.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
