/**
 * Main Application
 * Initializes and connects all components
 */

// Global application state
let leaderboard = null;
let websocket = null;
let chatParser = null;

/**
 * Initialize the application
 */
function init() {
    console.log('🚀 Initializing Kick Leaderboard Overlay...');

    // Get channel from URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const channelSlug = urlParams.get('channel');

    if (!channelSlug) {
        console.error('❌ No channel specified. Add ?channel=CHANNEL_NAME to URL');
        showError('No channel specified. Add ?channel=CHANNEL_NAME to URL');
        return;
    }

    console.log(`📺 Channel: ${channelSlug}`);

    // Initialize components
    leaderboard = new Leaderboard();
    websocket = new KickWebSocket();
    chatParser = new ChatParser(leaderboard);

    // Setup WebSocket message handler
    websocket.onMessage((messageData) => {
        chatParser.parseMessage(messageData);
    });

    // Setup status update handler (optional, for debugging)
    websocket.onStatusUpdate((status) => {
        console.log(`📡 ${status}`);
    });

    // Load saved leaderboard data from localStorage if available
    loadSavedData();

    // Connect to WebSocket
    websocket.connect(channelSlug);

    // Setup auto-save
    setupAutoSave();

    console.log('✅ Application initialized successfully!');
    console.log('📝 Available commands:');
    console.log('   !add NAME - Add player to leaderboard');
    console.log('   !remove NAME - Remove player from leaderboard');
    console.log('   !addpoints NAME AMOUNT - Add points to player');
    console.log('   !minuspoints NAME AMOUNT - Subtract points from player');
}

/**
 * Show error message in the UI
 */
function showError(message) {
    const container = document.getElementById('leaderboard-container');
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(255, 0, 0, 0.8);
        color: white;
        padding: 20px;
        border-radius: 8px;
        text-align: center;
        max-width: 300px;
        font-size: 14px;
        z-index: 1000;
    `;
    errorDiv.textContent = message;
    container.appendChild(errorDiv);
}

/**
 * Load saved leaderboard data from localStorage
 */
function loadSavedData() {
    try {
        const savedData = localStorage.getItem('kick-leaderboard-data');
        
        if (savedData) {
            const data = JSON.parse(savedData);
            
            if (data.players && Array.isArray(data.players)) {
                leaderboard.loadPlayers(data.players);
                console.log('✅ Loaded saved leaderboard data');
            }
        }
    } catch (error) {
        console.error('Error loading saved data:', error);
    }
}

/**
 * Save leaderboard data to localStorage
 */
function saveData() {
    try {
        const data = {
            players: leaderboard.getAllPlayers(),
            timestamp: Date.now()
        };
        
        localStorage.setItem('kick-leaderboard-data', JSON.stringify(data));
        console.log('💾 Saved leaderboard data');
    } catch (error) {
        console.error('Error saving data:', error);
    }
}

/**
 * Setup auto-save every 10 seconds
 */
function setupAutoSave() {
    setInterval(() => {
        saveData();
    }, 10000); // Save every 10 seconds

    // Also save when page is about to unload
    window.addEventListener('beforeunload', () => {
        saveData();
    });
}

/**
 * Debug function to manually test commands (available in browser console)
 */
window.debugCommand = function(command, ...args) {
    console.log(`🔧 Debug command: ${command} ${args.join(' ')}`);
    
    const mockSender = {
        username: 'DEBUG_USER',
        identity: {
            badges: [
                { type: 'moderator' }
            ]
        }
    };

    const mockMessage = {
        sender: mockSender,
        content: `${command} ${args.join(' ')}`
    };

    chatParser.parseMessage(mockMessage);
};

/**
 * Debug function to clear all data
 */
window.clearLeaderboard = function() {
    if (confirm('Are you sure you want to clear the leaderboard?')) {
        localStorage.removeItem('kick-leaderboard-data');
        location.reload();
    }
};

/**
 * Debug function to show current leaderboard data
 */
window.showLeaderboard = function() {
    console.log('Current leaderboard:', leaderboard.getAllPlayers());
};

// Start the application when page loads
window.addEventListener('load', init);

// Log initialization
console.log('📋 Kick Leaderboard Overlay Script Loaded');
console.log('💡 Debug commands available: debugCommand, clearLeaderboard, showLeaderboard');

