import { useState } from 'react';
import Modal from './Modal';

const ConfirmDeleteModal = ({ open, onClose, onConfirm, serie }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleConfirm = async () => {
    setError(null);
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err.response?.data?.msg || 'Erreur lors de la suppression');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={loading ? () => {} : onClose} size="sm">
      <div className="p-8">
        <div className="editorial-number mb-4 text-blood">— SUPPRESSION</div>

        <h2 className="font-display text-3xl font-bold mb-4 text-balance leading-tight">
          Supprimer<br />
          <span className="accent-serif text-blood">"{serie?.titre}"</span> ?
        </h2>

        <p className="text-cream-dim mb-8 leading-relaxed">
          Cette action est définitive. L'œuvre sera retirée du catalogue
          et de tous les favoris des utilisateurs.
        </p>

        {error && (
          <div className="border-l-2 border-blood pl-4 py-2 text-sm text-cream-dim mb-6 animate-fade-in">
            <span className="font-mono text-xs text-blood uppercase tracking-widest mr-2">
              Erreur
            </span>
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-ghost disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className="bg-blood hover:bg-blood-dark text-cream font-medium px-6 py-3 transition-colors duration-300 tracking-wide uppercase text-sm disabled:opacity-50"
          >
            {loading ? 'Suppression…' : 'Supprimer définitivement'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDeleteModal;