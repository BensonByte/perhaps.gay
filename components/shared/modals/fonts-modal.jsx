import * as Dialog from '@radix-ui/react-dialog';
import { X, Check } from 'lucide-react';
import { useState } from 'react';

export const FontsModal = ({ isOpen, onClose, onSelectFont }) => {
  const fonts = [
    'Epilogue',
    'Poppins',
    'Inter',
    'Roboto',
    'Open Sans',
    'Raleway',
  ];
  const [selectedFont, setSelectedFont] = useState('');

  const handleFontSelect = (font) => {
    setSelectedFont(font);
    onSelectFont(font);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white rounded-lg shadow-lg">
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <Dialog.Title className="text-base font-semibold text-gray-900">
              Select Font
            </Dialog.Title>
            <Dialog.Close className="p-1 text-gray-400 hover:text-gray-600 rounded">
              <X className="w-4 h-4" />
            </Dialog.Close>
          </div>

          <div className="p-4">
            <div className="space-y-1 max-h-60 overflow-y-auto">
              {fonts.map((font) => (
                <button
                  key={font}
                  onClick={() => handleFontSelect(font)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-colors ${
                    selectedFont === font
                      ? 'bg-gray-100 text-gray-900'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                  style={{ fontFamily: font }}
                >
                  {font}
                  {selectedFont === font && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>

            <Dialog.Close asChild>
              <button className="w-full h-9 mt-4 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800">
                Save
              </button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
