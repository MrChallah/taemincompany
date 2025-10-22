# Kick Leaderboard Overlay

A dynamic leaderboard overlay for Kick.com streams that updates in real-time based on chat commands from moderators and broadcasters.

## Features

- 🎮 Real-time leaderboard updates
- 🔐 Command access restricted to moderators and broadcasters only
- 💾 Auto-saves leaderboard data to browser localStorage
- 🎨 Styled to match your TAEMIN COMPANY theme
- 📊 Automatic ranking and sorting
- ⚡ Smooth animations and transitions

## Setup for OBS

1. **Open OBS Studio**

2. **Add Browser Source**
   - Click `+` in Sources
   - Select `Browser`
   - Name it "Kick Leaderboard"

3. **Configure Browser Source**
   - **URL**: `file:///C:/Users/ramno/Desktop/pinned2/leaderboard.html?channel=YOUR_CHANNEL_NAME`
     - Replace `YOUR_CHANNEL_NAME` with your Kick channel name
     - Example: `file:///C:/Users/ramno/Desktop/pinned2/leaderboard.html?channel=xqc`
   - **Width**: 1920
   - **Height**: 1080
   - **FPS**: 30
   - ✅ Check "Shutdown source when not visible"
   - ✅ Check "Refresh browser when scene becomes active"

4. **Position the overlay** in your OBS scene (it will appear in the bottom-right corner)

## Chat Commands

All commands can only be used by **moderators** and the **broadcaster**:

### Player Management
- `!add NAME` - Add a player to the leaderboard
  - Example: `!add JENNY`

- `!remove NAME` - Remove a player from the leaderboard
  - Example: `!remove JENNY`

### Points Management
- `!addpoints NAME AMOUNT` - Add points to a player's score
  - Example: `!addpoints JENNY 10000`

- `!minuspoints NAME AMOUNT` - Subtract points from a player's score
  - Example: `!minuspoints JENNY 5000`

## File Structure

```
pinned2/
├── leaderboard.html          # Main HTML file
├── app.js                    # Main application logic
├── components/
│   ├── leaderboard/
│   │   ├── leaderboard.js    # Leaderboard component
│   │   └── styles.css        # Leaderboard styles
│   ├── websocket/
│   │   └── websocket.js      # WebSocket connection
│   └── chat-parser/
│       └── chat-parser.js    # Command parser
└── README.md
```

## Customization

### Change Company Title
Edit `leaderboard.html` line 44:
```html
<h1 class="company-title">YOUR COMPANY NAME</h1>
```

### Change Colors
Edit `components/leaderboard/styles.css`:
- Main color: `#53fc18` (green)
- Background: `#0a0a0a` to `#1a1a1a` (dark gradient)
- Gold (1st place): `#ffd700`
- Silver (2nd place): `#c0c0c0`
- Bronze (3rd place): `#cd7f32`

### Change Position
Edit `components/leaderboard/styles.css` line 12-13:
```css
bottom: 20px;  /* Distance from bottom */
right: 20px;   /* Distance from right */
```

## Troubleshooting

### Overlay not showing
1. Right-click the browser source in OBS → Refresh
2. Right-click → Interact → Press F12 to open console
3. Check for any error messages

### Commands not working
1. Make sure the user has moderator or broadcaster badge
2. Check browser console for command execution logs
3. Verify channel name in URL is correct

### Connection issues
1. The overlay will automatically reconnect up to 5 times
2. If it fails, refresh the browser source
3. Check your internet connection

## Debug Commands

Open browser console (F12 in Interact mode) and use these commands:

```javascript
// Manually test a command
debugCommand('!add', 'TESTPLAYER');
debugCommand('!addpoints', 'TESTPLAYER', '100');

// View current leaderboard data
showLeaderboard();

// Clear all data and reload
clearLeaderboard();
```

## Data Persistence

The leaderboard automatically saves to browser localStorage:
- Auto-saves every 10 seconds
- Saves when OBS browser source closes
- Data persists between stream sessions

To reset the leaderboard:
1. Open Interact mode on the browser source
2. Press F12 to open console
3. Run: `clearLeaderboard()`

## Browser Compatibility

- ✅ OBS Browser Source (Chromium Embedded Framework)
- ✅ Chrome/Edge
- ✅ Firefox
- ✅ Safari

## Support

For issues or questions:
1. Check the browser console for error messages
2. Verify all file paths are correct
3. Ensure channel name is correct in URL
4. Test with debug commands first

## License

Free to use and modify for your streams!

