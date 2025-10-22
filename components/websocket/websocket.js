/**
 * WebSocket Component
 * Manages connection to Kick's Pusher WebSocket
 */

class KickWebSocket {
    constructor() {
        this.ws = null;
        this.channelSlug = null;
        this.chatroomId = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.isConnected = false;
        this.messageHandlers = [];
        this.statusHandlers = [];
    }

    /**
     * Initialize connection with channel info
     */
    async connect(channelSlug) {
        this.channelSlug = channelSlug;
        this.updateStatus('Fetching channel info...');

        try {
            // Fetch channel info from Kick API
            const response = await fetch(`https://kick.com/api/v2/channels/${channelSlug}`);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            this.chatroomId = data.chatroom.id;
            
            this.updateStatus(`Found chatroom ID: ${this.chatroomId}. Connecting...`);
            this.connectWebSocket();

        } catch (error) {
            console.error('Error fetching channel info:', error);
            this.updateStatus(`Error: Could not fetch channel info - ${error.message}`);
        }
    }

    /**
     * Connect to Kick's Pusher WebSocket
     */
    connectWebSocket() {
        try {
            this.updateStatus(`Connecting to WebSocket... (Attempt ${this.reconnectAttempts + 1}/${this.maxReconnectAttempts})`);

            if (this.reconnectAttempts >= this.maxReconnectAttempts) {
                this.updateStatus('Max reconnection attempts reached. Please refresh.');
                return;
            }

            // Kick's Pusher WebSocket URL
            const wsUrl = `wss://ws-us2.pusher.com/app/32cbd69e4b950bf97679?protocol=7&client=js&version=8.4.0&flash=false`;

            this.ws = new WebSocket(wsUrl);
            let connectionTimeout = setTimeout(() => {
                if (!this.isConnected) {
                    console.log('Connection timeout, retrying...');
                    this.ws.close();
                }
            }, 10000);

            this.ws.onopen = () => {
                console.log('WebSocket connected to Kick');
                this.updateStatus('WebSocket connected! Subscribing...');
                this.reconnectAttempts = 0;
                clearTimeout(connectionTimeout);

                // Subscribe to chatroom channel
                const subscribeMessage = {
                    event: 'pusher:subscribe',
                    data: {
                        channel: `chatrooms.${this.chatroomId}.v2`
                    }
                };

                this.ws.send(JSON.stringify(subscribeMessage));
            };

            this.ws.onmessage = (event) => {
                try {
                    const message = JSON.parse(event.data);

                    if (message.event === 'pusher:connection_established') {
                        this.isConnected = true;
                        this.updateStatus('Connected! Waiting for messages...');
                    } else if (message.event === 'pusher_internal:subscription_succeeded') {
                        this.updateStatus('Subscribed! Monitoring chat commands...');
                    } else if (message.channel && message.channel.includes('chatrooms')) {
                        this.handleChatMessage(message);
                    } else if (message.event === 'pusher:error') {
                        console.error('Pusher error:', message);
                        this.updateStatus(`Error: ${message.data?.message || 'Unknown error'}`);
                    }
                } catch (error) {
                    console.error('Error parsing WebSocket message:', error);
                }
            };

            this.ws.onerror = (error) => {
                console.error('WebSocket error:', error);
                this.updateStatus(`WebSocket error: Connection failed`);
                clearTimeout(connectionTimeout);
            };

            this.ws.onclose = (event) => {
                console.log('WebSocket closed:', event.code);
                this.isConnected = false;
                clearTimeout(connectionTimeout);

                if (this.reconnectAttempts < this.maxReconnectAttempts) {
                    const delay = 5000;
                    this.updateStatus(`Connection closed. Reconnecting in ${delay/1000}s...`);
                    
                    setTimeout(() => {
                        this.reconnectAttempts++;
                        this.connectWebSocket();
                    }, delay);
                } else {
                    this.updateStatus('Max reconnection attempts reached. Please refresh.');
                }
            };

        } catch (error) {
            console.error('Error connecting to WebSocket:', error);
            this.updateStatus(`Failed to connect: ${error.message}`);

            if (this.reconnectAttempts < this.maxReconnectAttempts) {
                setTimeout(() => {
                    this.reconnectAttempts++;
                    this.connectWebSocket();
                }, 5000);
            }
        }
    }

    /**
     * Handle incoming chat messages
     */
    handleChatMessage(message) {
        // Only handle chat message events
        if (message.event === 'App\\Events\\ChatMessageEvent') {
            try {
                const eventData = JSON.parse(message.data);
                
                // Notify all registered message handlers
                this.messageHandlers.forEach(handler => {
                    handler(eventData);
                });

            } catch (error) {
                console.error('Error parsing chat message:', error);
            }
        }
    }

    /**
     * Register a message handler callback
     */
    onMessage(callback) {
        this.messageHandlers.push(callback);
    }

    /**
     * Register a status update callback
     */
    onStatusUpdate(callback) {
        this.statusHandlers.push(callback);
    }

    /**
     * Update connection status
     */
    updateStatus(status) {
        console.log('Status:', status);
        this.statusHandlers.forEach(handler => {
            handler(status);
        });
    }

    /**
     * Disconnect WebSocket
     */
    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
            this.isConnected = false;
        }
    }
}

// Export for use in other scripts
window.KickWebSocket = KickWebSocket;

