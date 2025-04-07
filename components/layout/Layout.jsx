import {useRouter} from 'next/router';
import Preview from '../shared/profile-preview/preview';
import PreviewBtn from '../shared/profile-preview/preview-btn';
import Navbar from './navbar/navbar';
import { useSession } from 'next-auth/react';
import UserAlert from '../alerts/UserAlert';

const Layout = ({children}) => {
  const router = useRouter();
  const { data: session } = useSession();

  return (
    <div className="min-h-screen bg-slate-50">
      {session && <UserAlert />}
      <Navbar showName={false} isHomePage={false} />
      <main className="bg-[#F9FAFB] flex flex-row min-h-screen pt-16">
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
        {router.pathname !== '/admin/analytics' && (
          <div className="hidden lg:block lg:w-2/5 sticky top-16 h-[calc(100vh-4rem)]">
            <Preview />
          </div>
        )}
        <PreviewBtn />
      </main>
    </div>
  );
};

export default Layout;
