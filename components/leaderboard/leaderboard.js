/**
 * Leaderboard Component
 * Manages leaderboard data and rendering
 */

class Leaderboard {
    constructor() {
        this.players = new Map(); // Map<name, {name, score, total, rank}>
        this.tableBody = document.getElementById('leaderboard-body');
    }

    /**
     * Add a player to the leaderboard
     */
    addPlayer(name) {
        const upperName = name.toUpperCase();
        
        if (this.players.has(upperName)) {
            console.log(`Player ${upperName} already exists`);
            return false;
        }

        this.players.set(upperName, {
            name: upperName,
            score: 0,
            total: 0,
            rank: 0
        });

        console.log(`Added player: ${upperName}`);
        this.updateRankings();
        this.render();
        return true;
    }

    /**
     * Remove a player from the leaderboard
     */
    removePlayer(name) {
        const upperName = name.toUpperCase();
        
        if (!this.players.has(upperName)) {
            console.log(`Player ${upperName} not found`);
            return false;
        }

        this.players.delete(upperName);
        console.log(`Removed player: ${upperName}`);
        this.updateRankings();
        this.render();
        return true;
    }

    /**
     * Add points to a player's score
     */
    addPoints(name, amount) {
        const upperName = name.toUpperCase();
        
        if (!this.players.has(upperName)) {
            console.log(`Player ${upperName} not found, adding them first`);
            this.addPlayer(upperName);
        }

        const player = this.players.get(upperName);
        player.score = parseInt(player.score) + parseInt(amount);
        player.total = parseInt(player.total) + parseInt(amount);

        console.log(`Added ${amount} points to ${upperName}. New score: ${player.score}, Total: ${player.total}`);
        
        this.updateRankings();
        this.render(upperName);
        return true;
    }

    /**
     * Subtract points from a player's score
     */
    subtractPoints(name, amount) {
        const upperName = name.toUpperCase();
        
        if (!this.players.has(upperName)) {
            console.log(`Player ${upperName} not found`);
            return false;
        }

        const player = this.players.get(upperName);
        player.score = parseInt(player.score) - parseInt(amount);
        player.total = parseInt(player.total) - parseInt(amount);

        console.log(`Subtracted ${amount} points from ${upperName}. New score: ${player.score}, Total: ${player.total}`);
        
        this.updateRankings();
        this.render(upperName);
        return true;
    }

    /**
     * Update player rankings based on total points
     */
    updateRankings() {
        // Convert to array and sort by total (descending)
        const sortedPlayers = Array.from(this.players.values())
            .sort((a, b) => b.total - a.total);

        // Update ranks
        sortedPlayers.forEach((player, index) => {
            player.rank = index + 1;
        });
    }

    /**
     * Render the leaderboard table
     */
    render(updatedPlayer = null) {
        // Clear current table
        this.tableBody.innerHTML = '';

        // Get sorted players
        const sortedPlayers = Array.from(this.players.values())
            .sort((a, b) => a.rank - b.rank);

        if (sortedPlayers.length === 0) {
            this.renderEmptyState();
            return;
        }

        // Render each player row
        sortedPlayers.forEach(player => {
            const row = this.createPlayerRow(player, updatedPlayer);
            this.tableBody.appendChild(row);
        });
    }

    /**
     * Create a table row for a player
     */
    createPlayerRow(player, updatedPlayer = null) {
        const row = document.createElement('tr');
        
        // Add rank class for top 3
        if (player.rank === 1) row.classList.add('rank-1');
        else if (player.rank === 2) row.classList.add('rank-2');
        else if (player.rank === 3) row.classList.add('rank-3');

        // Add updated animation if this player was just updated
        if (updatedPlayer && player.name === updatedPlayer) {
            row.classList.add('updated');
            setTimeout(() => row.classList.remove('updated'), 600);
        }

        // Create cells
        const rankCell = document.createElement('td');
        rankCell.className = 'rank';
        rankCell.textContent = player.rank;

        const nameCell = document.createElement('td');
        nameCell.className = 'name';
        nameCell.textContent = player.name;

        const scoreCell = document.createElement('td');
        scoreCell.className = 'score';
        scoreCell.textContent = player.score;

        const totalCell = document.createElement('td');
        totalCell.className = 'total';
        totalCell.textContent = player.total;

        // Append cells
        row.appendChild(rankCell);
        row.appendChild(nameCell);
        row.appendChild(scoreCell);
        row.appendChild(totalCell);

        return row;
    }

    /**
     * Render empty state when no players
     */
    renderEmptyState() {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 4;
        cell.className = 'empty-state';
        cell.innerHTML = `
            <p>No players yet!</p>
            <p style="font-size: 12px; color: #53fc18;">Use !add NAME to add players</p>
        `;
        row.appendChild(cell);
        this.tableBody.appendChild(row);
    }

    /**
     * Get all players data (for debugging/storage)
     */
    getAllPlayers() {
        return Array.from(this.players.values());
    }

    /**
     * Load players from data (for persistence)
     */
    loadPlayers(playersData) {
        this.players.clear();
        playersData.forEach(player => {
            this.players.set(player.name, player);
        });
        this.updateRankings();
        this.render();
    }
}

// Export for use in other scripts
window.Leaderboard = Leaderboard;

