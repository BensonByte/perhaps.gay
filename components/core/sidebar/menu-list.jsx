import { BsLink45Deg, BsGear, BsBarChart, BsTrash, BsBuilding } from 'react-icons/bs';
import MenuItem from './menu-item';

const menuItems = [
  {
    label: 'Links',
    href: '/admin',
    icon: BsLink45Deg,
  },
  {
    label: 'Business Profile',
    href: '/admin/settings#business',
    icon: BsBuilding,
  },
  {
    label: 'Analytics',
    href: '/admin/analytics',
    icon: BsBarChart,
  },
  {
    label: 'Settings',
    href: '/admin/settings',
    icon: BsGear,
  },
];

const dangerItems = [
  {
    label: 'Danger Zone',
    href: '/admin/settings#danger',
    icon: BsTrash,
    className: 'text-red-500 hover:text-red-600',
  },
];

const MenuList = ({ onItemClick }) => {
  return (
    <div className="flex flex-col justify-between h-full">
      <div className="space-y-1">
        {menuItems.map((item) => (
          <MenuItem
            key={item.label}
            {...item}
            onClick={() => onItemClick?.(item)}
          />
        ))}
      </div>
      <div className="space-y-1 pt-4 mt-auto border-t">
        {dangerItems.map((item) => (
          <MenuItem
            key={item.label}
            {...item}
            onClick={() => onItemClick?.(item)}
          />
        ))}
      </div>
    </div>
  );
};

export default MenuList; 