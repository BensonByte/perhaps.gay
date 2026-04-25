import { useState, useEffect } from 'react';
import { Sun, Moon, Sunset, Coffee } from 'lucide-react';

/**
 * Time-based greeting component
 * Shows contextual greeting based on visitor's local time
 */
const Greeting = ({ name, className = '', showIcon = true }) => {
  const [greeting, setGreeting] = useState({ text: 'Hello', icon: Sun });

  useEffect(() => {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) {
      setGreeting({ text: 'Good morning', icon: Coffee });
    } else if (hour >= 12 && hour < 17) {
      setGreeting({ text: 'Good afternoon', icon: Sun });
    } else if (hour >= 17 && hour < 21) {
      setGreeting({ text: 'Good evening', icon: Sunset });
    } else {
      setGreeting({ text: 'Good night', icon: Moon });
    }
  }, []);

  const Icon = greeting.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      {showIcon && <Icon className="w-4 h-4" />}
      <span>
        {greeting.text}
        {name ? `, welcome to ${name}'s page` : ''}
      </span>
    </span>
  );
};

export default Greeting;
