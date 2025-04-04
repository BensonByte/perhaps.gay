import { motion } from 'framer-motion';
import { MdEmail, MdPhone, MdLocationOn, MdLanguage } from 'react-icons/md';

const ContactInfo = ({ contactInfo }) => {
  if (!contactInfo) return null;

  const contactItems = [
    { icon: MdEmail, value: contactInfo.email, label: 'Email' },
    { icon: MdPhone, value: contactInfo.phone, label: 'Phone' },
    { icon: MdLocationOn, value: contactInfo.location, label: 'Location' },
    { icon: MdLanguage, value: contactInfo.website, label: 'Website' },
  ].filter(item => item.value);

  if (!contactItems.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto mb-8"
    >
      <h3 className="text-xl font-semibold mb-4 text-gray-200">Contact Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {contactItems.map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center gap-3 bg-white/5 backdrop-blur-lg rounded-xl p-4 border border-white/10"
          >
            <item.icon className="text-2xl text-purple-500" />
            <div>
              <p className="text-sm text-gray-400">{item.label}</p>
              <p className="text-gray-200">{item.value}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default ContactInfo; 