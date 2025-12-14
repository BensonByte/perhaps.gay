import React from 'react';
import { Shield, Star, Award, BadgeCheck, Crown, Sparkles } from 'lucide-react';

/**
 * Badge variants:
 * - staff: Blue shield for team members
 * - partner: Purple star for partners
 * - earlySupporter: Amber award for early supporters
 * - verified: Blue checkmark for verified accounts
 * - pro: Gradient gold for PRO users
 */

const badgeConfig = {
  staff: {
    icon: Shield,
    label: 'Staff',
    colors: 'bg-blue-500',
    textColor: 'text-white',
    iconColor: 'text-blue-500',
    bgLight: 'bg-blue-50',
    borderColor: 'border-blue-200',
  },
  partner: {
    icon: Star,
    label: 'Partner',
    colors: 'bg-purple-500',
    textColor: 'text-white',
    iconColor: 'text-purple-500',
    bgLight: 'bg-purple-50',
    borderColor: 'border-purple-200',
  },
  earlySupporter: {
    icon: Award,
    label: 'Early Supporter',
    colors: 'bg-amber-500',
    textColor: 'text-white',
    iconColor: 'text-amber-500',
    bgLight: 'bg-amber-50',
    borderColor: 'border-amber-200',
  },
  verified: {
    icon: BadgeCheck,
    label: 'Verified',
    colors: 'bg-blue-500',
    textColor: 'text-white',
    iconColor: 'text-blue-500',
    bgLight: 'bg-blue-50',
    borderColor: 'border-blue-200',
  },
  pro: {
    icon: Crown,
    label: 'PRO',
    colors: 'bg-gradient-to-r from-amber-400 to-yellow-500',
    textColor: 'text-white',
    iconColor: 'text-amber-500',
    bgLight: 'bg-amber-50',
    borderColor: 'border-amber-200',
  },
};

/**
 * Icon-only badge with tooltip (for profile pages)
 */
export const BadgeIcon = ({ type, size = 'md' }) => {
  const config = badgeConfig[type];
  if (!config) return null;

  const Icon = config.icon;
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <div className="relative group inline-flex">
      <div className={`${config.colors} rounded-full p-1 shadow-sm`}>
        <Icon className={`${sizeClasses[size]} text-white`} />
      </div>
      <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] font-medium px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
        {config.label}
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
      </div>
    </div>
  );
};

/**
 * Text badge (for cards, lists)
 */
export const BadgeText = ({ type, size = 'sm' }) => {
  const config = badgeConfig[type];
  if (!config) return null;

  const Icon = config.icon;
  const sizeClasses = {
    xs: 'text-[9px] px-1.5 py-0.5 gap-0.5',
    sm: 'text-[10px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
  };
  const iconSizes = {
    xs: 'w-2.5 h-2.5',
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
  };

  return (
    <span
      className={`inline-flex items-center ${sizeClasses[size]} ${config.colors} ${config.textColor} font-semibold rounded-full`}
    >
      <Icon className={iconSizes[size]} />
      {config.label}
    </span>
  );
};

/**
 * Minimal badge (just icon, inline)
 */
export const BadgeMinimal = ({ type, size = 'sm' }) => {
  const config = badgeConfig[type];
  if (!config) return null;

  const Icon = config.icon;
  const sizeClasses = {
    xs: 'w-3 h-3',
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <span className="relative group inline-flex">
      <Icon className={`${sizeClasses[size]} ${config.iconColor}`} />
      <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[9px] font-medium px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
        {config.label}
      </span>
    </span>
  );
};

/**
 * Card-style badge (for settings, admin)
 */
export const BadgeCard = ({
  type,
  active = false,
  onClick,
  disabled = false,
}) => {
  const config = badgeConfig[type];
  if (!config) return null;

  const Icon = config.icon;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
        disabled
          ? 'opacity-50 cursor-not-allowed bg-gray-50 border-gray-200'
          : active
          ? `${config.bgLight} ${config.borderColor} border-2`
          : 'bg-white border-gray-200 hover:border-gray-300'
      }`}
    >
      <div
        className={`w-9 h-9 ${config.colors} rounded-lg flex items-center justify-center`}
      >
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div className="text-left">
        <p className="text-sm font-medium text-gray-900">{config.label}</p>
        <p className="text-xs text-gray-500">
          {disabled ? 'Not eligible' : active ? 'Visible on profile' : 'Hidden'}
        </p>
      </div>
    </button>
  );
};

/**
 * PRO badge specifically styled (special gradient version)
 */
export const ProBadge = ({ size = 'sm', showIcon = true }) => {
  const sizeClasses = {
    xs: 'text-[8px] px-1.5 py-0.5',
    sm: 'text-[10px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 ${sizeClasses[size]} bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-amber-900 font-bold rounded-full shadow-sm`}
    >
      {showIcon && (
        <Crown
          className={
            size === 'xs'
              ? 'w-2 h-2'
              : size === 'sm'
              ? 'w-2.5 h-2.5'
              : 'w-3 h-3'
          }
        />
      )}
      PRO
    </span>
  );
};

/**
 * Badge group - renders multiple badges together
 */
export const BadgeGroup = ({
  isStaff,
  isPartner,
  isEarlySupporter,
  isVerified,
  isPro,
  variant = 'icon', // 'icon' | 'minimal' | 'text'
  size = 'sm',
  className = '',
}) => {
  const badges = [];

  if (isStaff) badges.push({ type: 'staff', key: 'staff' });
  if (isPartner) badges.push({ type: 'partner', key: 'partner' });
  if (isEarlySupporter)
    badges.push({ type: 'earlySupporter', key: 'earlySupporter' });
  if (isVerified) badges.push({ type: 'verified', key: 'verified' });
  if (isPro) badges.push({ type: 'pro', key: 'pro' });

  if (badges.length === 0) return null;

  const BadgeComponent =
    variant === 'icon'
      ? BadgeIcon
      : variant === 'minimal'
      ? BadgeMinimal
      : BadgeText;

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {badges.map(({ type, key }) =>
        type === 'pro' && variant !== 'text' ? (
          <ProBadge key={key} size={size} showIcon={variant === 'icon'} />
        ) : (
          <BadgeComponent key={key} type={type} size={size} />
        )
      )}
    </div>
  );
};

export default BadgeGroup;
