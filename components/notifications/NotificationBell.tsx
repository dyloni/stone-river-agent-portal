import React, { useState, useRef, useEffect } from 'react';
import { useNotifications } from '../../hooks/useNotifications';
import NotificationPanel from './NotificationPanel';

const NotificationBell: React.FC = () => {
    const { unreadCount } = useNotifications();
    const [isPanelOpen, setPanelOpen] = useState(false);
    const bellRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (bellRef.current && !bellRef.current.contains(event.target as Node)) {
                setPanelOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div ref={bellRef} className="relative">
            <button
                onClick={() => setPanelOpen(!isPanelOpen)}
                className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none"
            >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.5-1.5A5.002 5.002 0 0014 8c0-2.69-2.23-5-5-5s-5 2.31-5 5c0 1.76.96 3.36 2.37 4.16L6 17h5m-3.5 4a2.5 2.5 0 115 0H11.5z" /></svg>
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 block h-4 w-4 transform -translate-y-1/2 translate-x-1/2">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75 animate-ping"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-red-600 justify-center items-center text-white text-[10px]">{unreadCount}</span>
                    </span>
                )}
            </button>
            {isPanelOpen && <NotificationPanel onClose={() => setPanelOpen(false)} />}
        </div>
    );
};

export default NotificationBell;
