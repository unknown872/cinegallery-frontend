import { useEffect } from 'react';
import { createPortal } from 'react-dom';

const Modal = ({ open, onClose, children, size = 'md' }) => {
  // Fermeture sur Escape
  useEffect(() => {
    if (!open) return;
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open, onClose]);

  // Bloquer le scroll du body
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [open]);

  if (!open) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-ink-950/85 backdrop-blur-sm" />

      {/* Contenu */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${sizeClasses[size]} max-h-[90vh] overflow-y-auto bg-ink-900 border border-cream/10 shadow-2xl animate-slide-up`}
      >
        {children}
      </div>
    </div>,
    document.body
  );
};

export default Modal;