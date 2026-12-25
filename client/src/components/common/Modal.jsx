import { useEffect } from 'react';

export default function Modal({ open, title, children, onClose, footer, width = 'max-w-md' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} />
      <div role="dialog" aria-modal="true" className={`relative card w-full ${width} p-6 shadow-2xl`}>
        {title && <h3 className="text-lg font-extrabold tracking-tight">{title}</h3>}
        <div className="mt-2 text-sm text-muted">{children}</div>
        {footer && <div className="mt-6 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

/** Yes / No confirmation dialog */
export function ConfirmDialog({ open, title, message, confirmText = 'Confirm', danger = false, busy = false, onConfirm, onClose }) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose} disabled={busy}>Keep it</button>
          <button className={`btn ${danger ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'btn-primary'}`} onClick={onConfirm} disabled={busy}>
            {busy ? 'Please wait…' : confirmText}
          </button>
        </>
      }
    >
      {message}
    </Modal>
  );
}
