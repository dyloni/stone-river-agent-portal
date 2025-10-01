import { useEffect, useRef } from 'react';

const CHANNEL_NAME = 'stone-river-chat';

export const useBroadcastChannel = (onMessageReceived: (data: any) => void) => {
    const channel = useRef<BroadcastChannel | null>(null);

    useEffect(() => {
        // Create a new channel instance
        channel.current = new BroadcastChannel(CHANNEL_NAME);

        // Set up the message listener
        const handleMessage = (event: MessageEvent) => {
            onMessageReceived(event.data);
        };
        channel.current.onmessage = handleMessage;

        // Clean up the channel on component unmount
        return () => {
            channel.current?.close();
        };
    }, [onMessageReceived]);

    const sendMessage = (data: any) => {
        channel.current?.postMessage(data);
    };

    return { sendMessage };
};
