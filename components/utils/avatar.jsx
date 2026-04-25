import React from 'react';
import * as Avatar from '@radix-ui/react-avatar';
import useCurrentUser from '@/hooks/useCurrentUser';

export const UserAvatar = React.memo(() => {
  const { data: currentUser } = useCurrentUser();

  return (
    <Avatar.Root
      className="inline-flex h-[35px] w-[35px] border-2 border-blue-300
       items-center justify-center overflow-hidden rounded-full align-middle lg:w-[45px] lg:h-[45px]"
    >
      <Avatar.Image
        className="h-full w-full rounded-[inherit] object-cover"
        src={currentUser?.image}
        referrerPolicy="no-referrer"
        alt="avatar"
      />
      <Avatar.Fallback
        className="leading-1 text-slate-900 flex h-full w-full items-center justify-center bg-white text-[15px] font-medium"
        delayMs={100}
      >
        @
      </Avatar.Fallback>
    </Avatar.Root>
  );
});

UserAvatar.displayName = 'UserAvatar';

export const UserAvatarSetting = React.memo(({ size = 'lg' }) => {
  const { data: currentUser } = useCurrentUser();

  // Size variants
  const sizeClasses = {
    sm: 'h-10 w-10',
    md: 'h-14 w-14',
    lg: 'h-[100px] w-[100px]',
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-[35px]',
  };

  const avatarClass = `inline-flex ${sizeClasses[size]} items-center justify-center overflow-hidden rounded-full align-middle bg-gray-100`;

  if (!currentUser) {
    return (
      <Avatar.Root className={avatarClass}>
        <Avatar.Fallback
          className={`leading-1 flex h-full w-full items-center justify-center bg-gray-100 text-gray-400 ${textSizes[size]} font-medium`}
          delayMs={0}
        >
          @
        </Avatar.Fallback>
      </Avatar.Root>
    );
  }

  return (
    <Avatar.Root className={avatarClass}>
      <Avatar.Image
        className="h-full w-full rounded-full object-cover"
        src={currentUser.image}
        referrerPolicy="no-referrer"
        alt="avatar"
      />
      <Avatar.Fallback
        className={`leading-1 flex h-full w-full items-center justify-center bg-gray-100 text-gray-400 ${textSizes[size]} font-medium`}
        delayMs={100}
      >
        @
      </Avatar.Fallback>
    </Avatar.Root>
  );
});

UserAvatarSetting.displayName = 'UserAvatarSetting';
