import * as Dialog from '@radix-ui/react-dialog';
import { X, Keyboard } from 'lucide-react';
import { SHORTCUTS_LIST } from '@/hooks/useKeyboardShortcuts';

export default function ShortcutsModal({ isOpen, onClose }) {
  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden focus:outline-none">
          {/* Header - matches sidebar section style */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                <Keyboard className="w-4 h-4 text-gray-500" />
              </div>
              <Dialog.Title className="text-[15px] font-semibold text-gray-900">
                Keyboard shortcuts
              </Dialog.Title>
            </div>
            <Dialog.Close className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
              <X className="w-4 h-4" />
            </Dialog.Close>
          </div>

          {/* Content */}
          <div className="p-4 max-h-[55vh] overflow-y-auto">
            {SHORTCUTS_LIST.map((category, idx) => (
              <div key={category.category} className={idx > 0 ? 'mt-5' : ''}>
                <h3 className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">
                  {category.category}
                </h3>
                <div className="space-y-1">
                  {category.shortcuts.map((shortcut) => (
                    <div
                      key={shortcut.description}
                      className="flex items-center justify-between gap-3 py-2 px-3 bg-gray-50 rounded-xl"
                    >
                      <span className="text-[13px] text-gray-700">
                        {shortcut.description}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {shortcut.keys.map((key, i) => (
                          <span key={i} className="flex items-center">
                            <kbd className="min-w-[26px] h-6 px-1.5 bg-white border border-gray-200 rounded-md text-[11px] font-medium text-gray-600 flex items-center justify-center">
                              {key}
                            </kbd>
                            {i < shortcut.keys.length - 1 && (
                              <span className="mx-0.5 text-gray-400 text-[10px]">+</span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50/80">
            <p className="text-[11px] text-gray-500 text-center">
              Press <kbd className="px-1.5 py-0.5 bg-white border border-gray-200 rounded text-[10px] font-medium">?</kbd> anytime to toggle this
            </p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
