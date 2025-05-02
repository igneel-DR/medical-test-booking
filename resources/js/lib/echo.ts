import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

// Disable Pusher logging in production for better performance
//Pusher.logToConsole = import.meta.env.DEV;

// @ts-ignore
window.Pusher = Pusher;

//console.log('Initializing Echo with Pusher settings:', {
//    key: import.meta.env.VITE_PUSHER_APP_KEY,
//    cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
//});

// Add error check for environment variables
//if (!import.meta.env.VITE_PUSHER_APP_KEY || !import.meta.env.VITE_PUSHER_APP_CLUSTER) {
//    console.error('Missing Pusher environment variables:', {
//        key: import.meta.env.VITE_PUSHER_APP_KEY,
//        cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER
//    });
//}

const echo = new Echo({
    broadcaster: 'pusher',
    key: import.meta.env.VITE_PUSHER_APP_KEY,
    cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
    forceTLS: true,
    encrypted: true,
    authEndpoint: '/broadcasting/auth',
    // Add performance optimizations
    activityTimeout: 120000, // Increase timeout to reduce reconnections
    pongTimeout: 30000,      // Longer ping tolerance
    wsHost: window.location.hostname, // This can help with same-origin optimizations
    wsPort: 6001, // Only if you have a local WebSocket server
    enableStats: false, // Fixed deprecated option
    // Enhanced transport options with fallbacks
    enabledTransports: ['ws', 'wss', 'xhr_streaming', 'xhr_polling']
});

// Add a global event listener for connection state changes
const pusher = echo.connector.pusher;

// Add connection state change handler with reconnection strategy
pusher.connection.bind('state_change', (states: any) => {
    //if (import.meta.env.DEV) {
        //console.log('Pusher connection state changed from', states.previous, 'to', states.current);
    //}
    
    // Implement exponential backoff for reconnection
    if (states.current === 'connecting' && states.previous === 'failed') {
        // Use a counter stored in a variable instead of on the connection object
        const retryAttempts = (window as any).pusherRetryCount || 0;
        const reconnectDelay = Math.min(30000, 1000 * Math.pow(2, retryAttempts));
        //console.log(`Reconnecting with delay of ${reconnectDelay}ms`);
        
        // Update retry count
        (window as any).pusherRetryCount = retryAttempts + 1;
        
        setTimeout(() => {
            pusher.connect();
        }, reconnectDelay);
    }
});

pusher.connection.bind('connected', () => {
    //if (import.meta.env.DEV) {
        //console.log('Successfully connected to Pusher!');
    //}
    // Reset retry count on successful connection
    (window as any).pusherRetryCount = 0;
});

pusher.connection.bind('error', (err: any) => {
    //console.error('Pusher connection error:', err);
});

// Add subscription succeeded handler
pusher.connection.bind('message', (msg: any) => {
    //console.log('Pusher message received:', msg);
});

// Export for debugging purposes
if (import.meta.env.DEV) {
    (window as any).echoInstance = echo;
}

export default echo; 