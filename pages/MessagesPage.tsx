import React, { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import Card from '../components/ui/Card';
import ChatInterface from '../components/chat/ChatInterface';
import { Agent, ChatMessage } from '../types';
import * as firebaseService from '../utils/firebaseService';

const MessagesPage: React.FC = () => {
    const { user } = useAuth();
    const { state } = useData();
    const { agents, messages } = state;
    const location = useLocation();

    const [selectedChatId, setSelectedChatId] = useState<number | 'admin' | null>(null);

    const currentUserId = user?.type === 'agent' ? user.id : 'admin';

    // Set initial chat from navigation state if available
    useEffect(() => {
        if (location.state?.agentId) {
            setSelectedChatId(location.state.agentId);
        }
    }, [location.state]);

    const chatPartners = useMemo(() => {
        if (user?.type === 'admin') {
            return agents;
        }
        if (user?.type === 'agent') {
            // Agent only chats with admin
            return [{ id: 'admin', firstName: 'Admin', surname: 'Support', type: 'admin' as const }];
        }
        return [];
    }, [user, agents]);

    const messagesWithPartners = useMemo(() => {
        const partnerIds = new Set(chatPartners.map(p => p.id));
        const relevantMessages = messages.filter(m =>
            (m.senderId === currentUserId && partnerIds.has(m.recipientId)) ||
            (partnerIds.has(m.senderId) && m.recipientId === currentUserId)
        );
        return relevantMessages;
    }, [messages, chatPartners, currentUserId]);


    const unreadCounts = useMemo(() => {
        const counts = new Map<number | 'admin', number>();
        messagesWithPartners.forEach(msg => {
            if (msg.recipientId === currentUserId && msg.status === 'unread') {
                counts.set(msg.senderId, (counts.get(msg.senderId) || 0) + 1);
            }
        });
        return counts;
    }, [messagesWithPartners, currentUserId]);

    const handleSelectChat = (partnerId: number | 'admin') => {
        setSelectedChatId(partnerId);
        // Mark messages as read on chat selection
        firebaseService.markMessagesAsRead(partnerId, currentUserId);
    };
    
    const selectedChatMessages = useMemo(() => {
        if (!selectedChatId) return [];
        return messages.filter(m =>
            (m.senderId === currentUserId && m.recipientId === selectedChatId) ||
            (m.senderId === selectedChatId && m.recipientId === currentUserId)
        ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    }, [messages, selectedChatId, currentUserId]);

    const selectedPartner = useMemo(() => {
        if (!selectedChatId) return null;
        if (selectedChatId === 'admin') return { id: 'admin', fullName: 'Admin Support' };
        const agent = agents.find(a => a.id === selectedChatId);
        return agent ? { id: agent.id, fullName: `${agent.firstName} ${agent.surname}` } : null;
    }, [selectedChatId, agents]);
    
    const handleSendMessage = async (text: string) => {
        if (!selectedChatId || !user) return;

        await firebaseService.sendMessage({
            senderId: currentUserId,
            senderName: user.type === 'agent' ? `${user.firstName} ${user.surname}` : 'Admin User',
            recipientId: selectedChatId,
            text,
        });
    };

    return (
        <div className="flex h-[calc(100vh-100px)]">
            <Card className="w-1/3 flex flex-col p-0">
                <div className="p-4 border-b">
                    <h2 className="text-xl font-bold text-gray-800">Conversations</h2>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {chatPartners.map(partner => (
                        <div
                            key={partner.id}
                            onClick={() => handleSelectChat(partner.id)}
                            className={`p-4 cursor-pointer border-l-4 ${selectedChatId === partner.id ? 'border-pink-500 bg-pink-50 dark:bg-pink-900/20' : 'border-transparent hover:bg-gray-100 dark:hover:bg-gray-700/50'}`}
                        >
                            <div className="flex justify-between items-center">
                                <p className="font-semibold text-gray-800 dark:text-gray-200">{`${partner.firstName} ${partner.surname}`}</p>
                                {unreadCounts.get(partner.id) && unreadCounts.get(partner.id)! > 0 &&
                                    <span className="px-2 py-1 text-xs font-bold text-white bg-red-500 rounded-full">{unreadCounts.get(partner.id)}</span>
                                }
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
            <Card className="w-2/3 flex flex-col ml-4 p-0">
                {selectedPartner ? (
                    <ChatInterface
                        chatPartnerName={selectedPartner.fullName}
                        messages={selectedChatMessages}
                        currentUserId={currentUserId}
                        onSendMessage={handleSendMessage}
                    />
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-500 dark:text-gray-400">Select a conversation to start chatting.</p>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default MessagesPage;