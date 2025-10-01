import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../hooks/useNotifications';

interface NotificationPanelProps {
    onClose: () => void;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ onClose }) => {
    const { notifications } = useNotifications();
    const navigate = useNavigate();

    const handleNotificationClick = (path: string) => {
        navigate(path);
        onClose();
    };

    return (
        <div className="origin-top-right absolute right-0 mt-2 w-80 max-h-[70vh] overflow-y-auto rounded-md shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
            <div className="p-4 border-b dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Notifications</h3>
            </div>
            <div className="py-1">
                {notifications.length > 0 ? (
                    notifications.map(notif => (
                        <div
                            key={notif.id}
                            onClick={() => handleNotificationClick(notif.path)}
                            className="flex items-start px-4 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                            <div className="flex-shrink-0 pt-1">
                                {notif.type === 'message' ? (
                                    <span className="h-3 w-3 rounded-full bg-blue-500 block"></span>
                                ) : (
                                    <span className="h-3 w-3 rounded-full bg-yellow-500 block"></span>
                                )}
                            </div>
                            <div className="ml-3 w-0 flex-1">
                                <p className="text-sm font-medium text-gray-900 dark:text-gray-200">{notif.title}</p>
                                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{notif.description}</p>
                                <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">{new Date(notif.timestamp).toLocaleString()}</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400">No new notifications.</p>
                )}
            </div>
        </div>
    );
};

export default NotificationPanel;
