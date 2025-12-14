import { useRouter } from 'next/router';
import Preview from '../shared/profile-preview/preview';
import PreviewBtn from '../shared/profile-preview/preview-btn';
import Navbar from './navbar/navbar';
import { useSession } from 'next-auth/react';
import UserAlert from '../alerts/UserAlert';

export default function Layout({ children }) {
  const router = useRouter();
  const { data: session } = useSession();
  const showPreview = router.pathname !== '/admin/analytics';

  return (
    <div className="min-h-screen bg-gray-50">
      {session && <UserAlert />}
      <Navbar />

      <div className="flex">
        {/* Main Content */}
        <main
          className={`flex-1 min-h-[calc(100vh-48px)] ${
            showPreview ? 'lg:mr-[380px]' : ''
          }`}
        >
          {children}
        </main>

        {/* Preview Panel */}
        {showPreview && (
          <aside className="hidden lg:block fixed right-0 top-12 w-[380px] h-[calc(100vh-48px)] bg-gray-900">
            <Preview />
          </aside>
        )}

        <PreviewBtn />
      </div>
    </div>
  );
}
