import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../ui/Logo';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItemProps {
    to: string;
    label: string;
}

const NavItem: React.FC<NavItemProps> = ({ to, label }) => (
    <NavLink
        to={to}
        end
        className={({ isActive }) => 
            `block px-4 py-2 mt-2 text-sm rounded-lg transition-colors duration-200 ${
                isActive 
                ? 'bg-pink-600 text-white' 
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-800 dark:hover:text-gray-100'
            }`
        }
    >
        {label}
    </NavLink>
);

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    if(!user) return null;

    const agentLinks = [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/customers', label: 'My Customers' },
        { to: '/new-policy', label: 'New Policy' },
        { to: '/payment', label: 'Make Payment' },
        { to: '/requests', label: 'My Requests' },
    ];
    
    const adminLinks = [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/agents', label: 'Manage Agents' },
        { to: '/customers', label: 'All Customers' },
        { to: '/requests', label: 'Manage Requests' },
    ];

    const commonLinks = [
        { to: '/messages', label: 'Messages' },
        { to: '/profile', label: 'Profile' },
    ];

    const links = user.type === 'agent' ? [...agentLinks, ...commonLinks] : [...adminLinks, ...commonLinks];

    const sidebarContent = (
        <div className="py-4">
            <div className="flex justify-center">
              <Logo />
            </div>
            <nav className="mt-10 px-6">
                {links.map(link => <NavItem key={link.to} to={link.to} label={link.label} />)}
            </nav>
        </div>
    );

  return (
    <>
      {/* Mobile Sidebar */}
      <div className={`fixed inset-0 z-50 flex lg:hidden transition-opacity duration-300 print:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          <div className="fixed inset-0 bg-black opacity-50" onClick={onClose}></div>
          <div className={`relative flex-1 flex flex-col w-64 max-w-xs bg-white dark:bg-gray-800 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
              <div className="absolute top-0 right-0 -mr-12 pt-2">
                  <button onClick={onClose} className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white">
                      <span className="sr-only">Close sidebar</span>
                      <svg className="h-6 w-6 text-white" stroke="currentColor" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
              </div>
              {sidebarContent}
          </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden lg:flex lg:flex-shrink-0 print:hidden">
          <div className="flex flex-col w-64 bg-white dark:bg-gray-800 border-r dark:border-gray-700 shadow-md">
              {sidebarContent}
          </div>
      </div>
    </>
  );
};

export default Sidebar;
