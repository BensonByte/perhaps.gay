import useCurrentUser from '@/hooks/useCurrentUser';
import useEditingContext from '@/hooks/useEditingContext';
import ProUpgradeBanner from '@/components/core/admin-panel/pro-upgrade-banner';

const ProBannerWrapper = () => {
  const { data: currentUser } = useCurrentUser();
  const { isEditingOwnPage } = useEditingContext();

  // Hide if: no user, already PRO, or editing someone else's page (collaborator)
  if (!currentUser || currentUser.hasPurchasedPro || !isEditingOwnPage) return null;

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