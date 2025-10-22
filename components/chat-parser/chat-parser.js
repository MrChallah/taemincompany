/**
 * Chat Parser Component
 * Parses chat messages for leaderboard commands
 */

class ChatParser {
    constructor(leaderboard) {
        this.leaderboard = leaderboard;
        this.commandHandlers = {
            '!add': this.handleAddCommand.bind(this),
            '!remove': this.handleRemoveCommand.bind(this),
            '!addpoints': this.handleAddPointsCommand.bind(this),
            '!minuspoints': this.handleMinusPointsCommand.bind(this)
        };
    }

    /**
     * Parse and handle a chat message
     */
    parseMessage(messageData) {
        try {
            // Extract message details
            const sender = messageData.sender;
            const content = messageData.content;

            if (!sender || !content) {
                return;
            }

            // Check if sender is moderator or broadcaster
            if (!this.isModerator(sender)) {
                return;
            }

            console.log(`[MOD/HOST] ${sender.username}: ${content}`);

            // Parse command from message
            const trimmedContent = content.trim();
            const parts = trimmedContent.split(/\s+/);
            
            if (parts.length === 0) {
                return;
            }

            const command = parts[0].toLowerCase();
            const args = parts.slice(1);

            // Execute command if it exists
            if (this.commandHandlers[command]) {
                this.commandHandlers[command](args, sender);
            }

        } catch (error) {
            console.error('Error parsing message:', error);
        }
    }

    /**
     * Check if user is a moderator or broadcaster
     */
    isModerator(sender) {
        if (!sender.identity || !sender.identity.badges) {
            return false;
        }

        const badges = sender.identity.badges;

        // Check for moderator or broadcaster badge
        for (const badge of badges) {
            if (!badge.type) continue;

            const badgeType = badge.type.toLowerCase();
            
            // Check for moderator
            if (badgeType === 'moderator' || badgeType === 'mod') {
                console.log(`✅ ${sender.username} is a moderator`);
                return true;
            }

            // Check for broadcaster/owner/streamer
            if (badgeType === 'broadcaster' || 
                badgeType === 'streamer' || 
                badgeType === 'owner') {
                console.log(`✅ ${sender.username} is the broadcaster`);
                return true;
            }
        }

        return false;
    }

    /**
     * Handle !add NAME command
     */
    handleAddCommand(args, sender) {
        if (args.length < 1) {
            console.log('❌ !add command requires a name');
            return;
        }

        const name = args[0];
        const success = this.leaderboard.addPlayer(name);

        if (success) {
            console.log(`✅ ${sender.username} added player: ${name}`);
        } else {
            console.log(`❌ Player ${name} already exists`);
        }
    }

    /**
     * Handle !remove NAME command
     */
    handleRemoveCommand(args, sender) {
        if (args.length < 1) {
            console.log('❌ !remove command requires a name');
            return;
        }

        const name = args[0];
        const success = this.leaderboard.removePlayer(name);

        if (success) {
            console.log(`✅ ${sender.username} removed player: ${name}`);
        } else {
            console.log(`❌ Player ${name} not found`);
        }
    }

    /**
     * Handle !addpoints NAME AMOUNT command
     */
    handleAddPointsCommand(args, sender) {
        if (args.length < 2) {
            console.log('❌ !addpoints command requires name and amount');
            return;
        }

        const name = args[0];
        const amount = parseInt(args[1]);

        if (isNaN(amount)) {
            console.log('❌ Amount must be a number');
            return;
        }

        const success = this.leaderboard.addPoints(name, amount);

        if (success) {
            console.log(`✅ ${sender.username} added ${amount} points to ${name}`);
        }
    }

    /**
     * Handle !minuspoints NAME AMOUNT command
     */
    handleMinusPointsCommand(args, sender) {
        if (args.length < 2) {
            console.log('❌ !minuspoints command requires name and amount');
            return;
        }

        const name = args[0];
        const amount = parseInt(args[1]);

        if (isNaN(amount)) {
            console.log('❌ Amount must be a number');
            return;
        }

        const success = this.leaderboard.subtractPoints(name, amount);

        if (success) {
            console.log(`✅ ${sender.username} subtracted ${amount} points from ${name}`);
        } else {
            console.log(`❌ Player ${name} not found`);
        }
    }

    /**
     * Get list of available commands
     */
    getCommands() {
        return Object.keys(this.commandHandlers);
    }
}

// Export for use in other scripts
window.ChatParser = ChatParser;

