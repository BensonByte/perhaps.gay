import { motion } from 'framer-motion';
import { MdEmail, MdPhone, MdLocationOn, MdLanguage } from 'react-icons/md';

const ContactInfo = ({ contactInfo, theme, headingFont, bodyFont }) => {
  if (!contactInfo) return null;

  const contactItems = [
    { icon: MdEmail, value: contactInfo.email, label: 'Email', href: `mailto:${contactInfo.email}` },
    { icon: MdPhone, value: contactInfo.phone, label: 'Phone', href: `tel:${contactInfo.phone}` },
    { icon: MdLocationOn, value: contactInfo.location, label: 'Location', href: null },
    { icon: MdLanguage, value: contactInfo.website, label: 'Website', href: contactInfo.website }
  ].filter(item => item.value);

  if (!contactItems.length) return null;

  return (
    <div className="grid gap-4">
      {contactItems.map((item) => {
        const ContactWrapper = item.href ? 'a' : 'div';
        const wrapperProps = item.href ? {
          href: item.href,
          target: item.label === 'Website' ? '_blank' : undefined,
          rel: item.label === 'Website' ? 'noopener noreferrer' : undefined,
          className: "flex items-center gap-3 p-4 rounded-xl transition-all duration-200 hover:scale-[1.02]"
        } : {
          className: "flex items-center gap-3 p-4 rounded-xl"
        };

        return (
          <ContactWrapper
            key={item.label}
            {...wrapperProps}
            style={{ 
              backgroundColor: theme.palette[1],
              color: theme.palette[2],
              border: `1px solid ${theme.palette[2]}20`
            }}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg" style={{ backgroundColor: `${theme.palette[2]}10` }}>
                <item.icon className="text-xl" style={{ color: theme.palette[2] }} />
              </div>
              <span 
                className="font-medium"
                style={{
                  fontFamily: `"${bodyFont || 'Inter'}", sans-serif`
                }}
              >
                {item.value}
              </span>
            </div>
          </ContactWrapper>
        );
      })}
    </div>
  );
};

export default ContactInfo; 