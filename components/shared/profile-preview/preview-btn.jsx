import { useState } from 'react';
import Drawer from 'react-modern-drawer';
import 'react-modern-drawer/dist/index.css';
import PreviewMobile from './preview-mobile';
import { Eye } from 'lucide-react';

const PreviewBtn = () => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleDrawer = () => setIsOpen((prev) => !prev);

  return (
    <>
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 lg:hidden z-30">
        <button
          onClick={toggleDrawer}
          className="flex items-center gap-2 h-10 px-5 bg-gray-900 text-white text-sm font-medium rounded-full shadow-lg hover:bg-gray-800"
        >
          <Eye className="w-4 h-4" />
          Preview
        </button>
      </div>

      <Drawer
        open={isOpen}
        onClose={toggleDrawer}
        direction="bottom"
        size={'90vh'}
        className="overflow-auto h-[100vh]"
        customIdSuffix="preview-drawer"
      >
        <PreviewMobile close={toggleDrawer} />
      </Drawer>
    </>
  );
};

export default PreviewBtn;
