import useCurrentUser from '@/hooks/useCurrentUser';
import ProUpgradeBanner from '@/components/core/admin-panel/pro-upgrade-banner';

const ProBannerWrapper = () => {
  const { data: currentUser } = useCurrentUser();

  if (!currentUser || currentUser.hasPurchasedPro) return null;

  return (
    <div 
      className="fixed bottom-4 right-4 z-[9999] pointer-events-auto" 
      style={{ isolation: 'isolate' }}
    >
      <ProUpgradeBanner />
    </div>
  );
};

export default ProBannerWrapper; 