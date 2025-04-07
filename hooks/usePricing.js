import { useRouter } from 'next/router';

const usePricing = () => {
  const router = useRouter();
  
  // Check if user is in onboarding flow
  const isOnboarding = router.pathname.startsWith('/onboarding');
  
  // Define pricing tiers
  const pricing = {
    regular: {
      amount: 700, // $7.00
      display: '$7.00',
      savings: 0,
      savingsPercent: 0
    },
    onboarding: {
      amount: 499, // $4.99
      display: '$4.99',
      savings: 201, // $2.01 savings
      savingsPercent: 29 // 29% off
    }
  };

  // Return appropriate pricing based on context
  const currentPricing = isOnboarding ? pricing.onboarding : pricing.regular;

  return {
    ...currentPricing,
    isSpecialOffer: isOnboarding,
  };
};

export default usePricing;