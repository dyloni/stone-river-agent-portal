// A simple event bus to simulate WebSocket communication for real-time updates.
// This allows different components (and simulated users) to communicate without a backend.

interface Socket {
  emit: (eventName: string, data: any) => void;
  on: (eventName: string, callback: (data: any) => void) => () => void; // Returns a cleanup function
}

export const socket: Socket = {
  emit: (eventName: string, data: any) => {
    // Dispatch a custom event on the window object
    window.dispatchEvent(new CustomEvent(eventName, { detail: data }));
  },
  on: (eventName: string, callback: (data: any) => void) => {
    const handler = (event: Event) => {
        // Listen for the custom event and call the callback with the data
        callback((event as CustomEvent).detail);
    };
    window.addEventListener(eventName, handler);

    // Return a function to remove the event listener for cleanup
    return () => window.removeEventListener(eventName, handler);
  },
};
