import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface NavItemProps {
    to: string;
    icon: React.ReactNode;
    label: string;
}

const NavItem: React.FC<NavItemProps> = ({ to, icon, label }) => {
    const location = useLocation();
    const isActive = location.pathname.startsWith(to);

    return (
        <NavLink
            to={to}
            className={`flex flex-col items-center justify-center flex-1 transition-colors ${
                isActive ? 'text-pink-600 dark:text-pink-400' : 'text-gray-500 dark:text-gray-400 hover:text-pink-500 dark:hover:text-pink-300'
            }`}
        >
            {icon}
            <span className="text-xs mt-1">{label}</span>
        </NavLink>
    );
};

const BottomNavBar: React.FC = () => {
    const { user } = useAuth();
    if (!user) return null;

    const commonLinks = [
        { to: '/dashboard', label: 'Home', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg> },
        { to: '/customers', label: 'Customers', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21v-1a6 6 0 00-5.176-5.97m-7.824 5.97a6 6 0 016-5.97M15 21a6 6 0 00-9-5.197" /></svg> },
        { to: '/requests', label: 'Requests', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg> },
        { to: '/profile', label: 'Profile', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg> },
    ];
    
    // Admin might have an 'Agents' link instead of 'Customers' on bottom bar
    const agentLinks = commonLinks;
    const adminLinks = [
        ...commonLinks.slice(0, 1),
        { to: '/agents', label: 'Agents', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.28-1.25-.74-1.667M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.28-1.25.74-1.667m0 0L9 15m-2 1.857A3 3 0 013 18v2M9 15l3-3m0 0l3 3m-3-3v-3m0 0L9 5m3 3L15 5" /></svg> },
        ...commonLinks.slice(2),
    ];

    const links = user.type === 'agent' ? agentLinks : adminLinks;

    return (
        <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-t-md z-40">
            <div className="flex justify-around items-center h-full">
                {links.map(link => (
                    <NavItem key={link.to} to={link.to} icon={link.icon} label={link.label} />
                ))}
            </div>
        </div>
    );
};

export default BottomNavBar;