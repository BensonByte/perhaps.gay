/* eslint-disable @next/next/no-img-element */
import { getApexDomain, removeHashFromHexColor } from '@/utils/helpers';

export const SocialCards = ({ url, title, color, registerClicks }) => {
  const validColor = removeHashFromHexColor(color);

  const specialCases = {
    x: 'twitter',
    fb: 'facebook',
    pin: 'pinterest',
    discordapp: 'discord',
    t: 'telegram',
  };

  const getSocialMediaName = (url) => {
    const domainURL = getApexDomain(url);
    const siteName = domainURL.match(/^[^.]+/);

    if (siteName && !(siteName in specialCases)) {
      return siteName[0];
    } else {
      return specialCases[siteName[0]];
    }
  };

  const socialIcon = getSocialMediaName(url);

  return (
    <a
      onClick={registerClicks}
      target="_blank"
      href={url}
      className="w-9 h-9 flex items-center justify-center rounded-full transition-all duration-200 hover:scale-110 hover:opacity-80"
      style={{ backgroundColor: `#${validColor}10` }}
    >
      <img
        loading="lazy"
        src={`https://s2.svgbox.net/social.svg?color=${validColor}&ic=${socialIcon}`}
        className="w-5 h-5"
        alt={title}
      />
    </a>
  );
};
