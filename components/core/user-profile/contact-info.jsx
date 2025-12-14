import { Mail, Phone, MapPin, Globe } from 'lucide-react';

const ContactInfo = ({ contactInfo, theme, headingFont, bodyFont }) => {
  if (!contactInfo) return null;

  const contactItems = [
    {
      icon: Mail,
      value: contactInfo.email,
      label: 'Email',
      href: `mailto:${contactInfo.email}`,
    },
    {
      icon: Phone,
      value: contactInfo.phone,
      label: 'Phone',
      href: `tel:${contactInfo.phone}`,
    },
    {
      icon: MapPin,
      value: contactInfo.location,
      label: 'Location',
      href: null,
    },
    {
      icon: Globe,
      value: contactInfo.website,
      label: 'Website',
      href: contactInfo.website,
    },
  ].filter((item) => item.value);

  if (!contactItems.length) return null;

  return (
    <div className="space-y-2">
      {contactItems.map((item) => {
        const ContactWrapper = item.href ? 'a' : 'div';
        const Icon = item.icon;

        return (
          <ContactWrapper
            key={item.label}
            href={item.href || undefined}
            target={item.label === 'Website' ? '_blank' : undefined}
            rel={item.label === 'Website' ? 'noopener noreferrer' : undefined}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              item.href ? 'hover:scale-[1.01] active:scale-[0.99]' : ''
            }`}
            style={{
              backgroundColor: theme.palette[1],
              border: `1px solid ${theme.palette[2]}10`,
            }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${theme.palette[2]}08` }}
            >
              <Icon
                className="w-4 h-4"
                style={{ color: `${theme.palette[2]}80` }}
              />
            </div>
            <span
              className="text-sm"
              style={{
                color: theme.palette[2],
                fontFamily: bodyFont || 'Inter',
              }}
            >
              {item.value}
            </span>
          </ContactWrapper>
        );
      })}
    </div>
  );
};

export default ContactInfo;
