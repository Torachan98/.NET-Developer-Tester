import { ReactNode } from 'react';

type Props = {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
};

export function Modal({ open, onClose, title, children }: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" />
      <div className="relative w-full max-w-3xl rounded-xl bg-white shadow-lg">
        {title && (
          <div className="border-b px-6 py-4 text-lg font-semibold">
            {title}
          </div>
        )}
        <div className="max-h-[80vh] overflow-y-auto p-6">{children}</div>
        <div className="border-t px-6 py-4 text-right">
          <button
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-4 py-2 text-sm hover:bg-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
