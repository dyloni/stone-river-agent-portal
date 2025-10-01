import { useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { RequestStatus, AppRequest } from '../types';

export interface Notification {
    id: string;
    type: 'message' | 'request';
    title: string;
    description: string;
    timestamp: string;
    path: string;
    isRead: boolean;
}

export const useNotifications = () => {
    const { state } = useData();
    const { user } = useAuth();

    const notifications = useMemo(() => {
        const notifs: Notification[] = [];
        if (!user) return [];

        const { messages, requests, agents } = state;

        // Message Notifications
        if (user.type === 'admin') {
            const unreadMessages = messages.filter(m => m.recipientId === 'admin' && m.status === 'unread');
            unreadMessages.forEach(msg => {
                const agent = agents.find(a => a.id === msg.senderId);
                notifs.push({
                    id: `msg-${msg.id}`,
                    type: 'message',
                    title: `New message from ${agent ? agent.firstName : 'Agent'}`,
                    description: msg.text.substring(0, 50) + (msg.text.length > 50 ? '...' : ''),
                    timestamp: msg.timestamp,
                    path: '/messages',
                    isRead: false,
                });
            });
        }
        
        // Request Notifications (for Admin)
        if (user.type === 'admin') {
            const pendingRequests = requests.filter(r => r.status === RequestStatus.PENDING);
            pendingRequests.forEach(req => {
                 const agent = agents.find(a => a.id === req.agentId);
                 notifs.push({
                    id: `req-${req.id}`,
                    type: 'request',
                    title: `New ${req.requestType}`,
                    description: `Submitted by ${agent ? agent.firstName : 'Agent'}. Needs review.`,
                    timestamp: req.createdAt,
                    path: '/requests',
                    isRead: false,
                 });
            });
        }
        
        // You could add notifications for agents about their request status changes here
        // For example, when a request is approved or rejected.

        return notifs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    }, [state, user]);
    
    const unreadCount = notifications.filter(n => !n.isRead).length;

    return { notifications, unreadCount };
};
