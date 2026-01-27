'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserPlus, UserMinus, Info } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'join' | 'leave' | 'info';
  message: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export default function Toast({ toasts, onDismiss }: ToastProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastItem({ toast, onDismiss }: { toast: ToastMessage; onDismiss: (id: string) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 4000);

    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const icons = {
    join: <UserPlus className="h-4 w-4 text-emerald-500" />,
    leave: <UserMinus className="h-4 w-4 text-surface-400" />,
    info: <Info className="h-4 w-4 text-accent-500" />,
  };

  const backgrounds = {
    join: 'bg-surface-900/90 border-emerald-500/20',
    leave: 'bg-surface-900/90 border-surface-700',
    info: 'bg-surface-900/90 border-accent-500/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={`flex items-center gap-3 rounded-xl border px-4 py-3 shadow-xl backdrop-blur-md ${backgrounds[toast.type]}`}
    >
      {icons[toast.type]}
      <p className="text-sm text-surface-100">{toast.message}</p>
      <button
        onClick={() => onDismiss(toast.id)}
        className="ml-2 rounded-lg p-1 text-surface-500 transition-colors hover:bg-surface-800 hover:text-surface-300"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );
}
