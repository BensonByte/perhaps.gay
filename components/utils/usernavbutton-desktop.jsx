import { UserAvatar } from './avatar';
import * as Popover from '@radix-ui/react-popover';
import { useSession } from 'next-auth/react';
import { signOut } from 'next-auth/react';
import { useRouter } from 'next/router';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import { User, LogOut, MessageSquare } from 'lucide-react';
import useMediaQuery from '@/hooks/use-media-query';
import { Drawer } from 'vaul';
import UserNavButtonMobile from './usernavbutton-mobile';

const UserAccountNavDesktop = () => {
  const session = useSession();
  const { data } = session;
  const router = useRouter();
  const { isMobile } = useMediaQuery();

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Signed out');
    } catch (error) {
      toast.error('Failed');
    } finally {
      router.push('/login');
    }
  };

  return (
    <Popover.Root>
      {isMobile ? (
        <Drawer.Root shouldScaleBackground>
          <Drawer.Trigger>
            <UserAvatar size={32} />
          </Drawer.Trigger>
          <UserNavButtonMobile data={data} logout={handleLogout} />
        </Drawer.Root>
      ) : (
        <Popover.Trigger className="rounded-full">
          <UserAvatar size={32} />
        </Popover.Trigger>
      )}

      <Popover.Portal>
        <Popover.Content
          className="z-50 w-40 rounded-lg border border-gray-200 bg-white shadow-lg overflow-hidden"
          sideOffset={8}
          align="end"
        >
          <div className="p-1">
            <Link
              href="/admin/settings"
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 rounded-md hover:bg-gray-100"
            >
              <User className="w-4 h-4 text-gray-500" />
              <span className="truncate">{data?.user?.name || 'Account'}</span>
            </Link>
            <Link
              target="_blank"
              href="https://trackly.canny.io/feedback"
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 rounded-md hover:bg-gray-100"
            >
              <MessageSquare className="w-4 h-4 text-gray-500" />
              <span>Feedback</span>
            </Link>
            <div className="h-px bg-gray-100 my-1" />
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 rounded-md hover:bg-red-50 w-full"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign out</span>
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

export default UserAccountNavDesktop;
