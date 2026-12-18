// apps/web/src/components/ui/Modal.tsx
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
import { useEffect } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  fullscreen?: boolean;   // when true, the panel covers the whole viewport
  className?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  fullscreen = false,
  className = "",
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/45"
            onClick={onClose}
          />

          {/* Modal content */}
          <motion.div
            initial={{ y: 16, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 16, opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className={`
              relative glass-strong
              ${fullscreen ? "w-full h-full max-w-none rounded-none" : "rounded-2xl w-full max-w-md p-6"}
              ${className}
            `}
          >
            {!fullscreen && (
              <div className="flex items-center justify-between mb-4">
                {title && (
                  <h2 className="font-ui text-xl font-semibold tracking-tight">{title}</h2>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="ml-auto"
                >
                  <X className="size-5" />
                </Button>
              </div>
            )}
            {fullscreen && (
              <div className="h-full w-full p-6 overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                  {title && (
                    <h2 className="font-ui text-2xl font-semibold tracking-tight">{title}</h2>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    aria-label="Close dialog"
                    className="ml-auto"
                  >
                    <X className="size-5" />
                  </Button>
                </div>
                {children}
              </div>
            )}
            {!fullscreen && children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
