# ⚽ 2026 World Cup Tournament Simulator

An interactive World Cup tournament game where you play against AI opponents through the entire competition - from the draw ceremony to the final!

## 🎮 Features

- **Team Selection**: Choose from all 32 World Cup teams
- **Official Draw Ceremony**: Realistic draw with FIFA confederation rules
- **Group Stage**: Play 3 matches in your group
- **Knockout Stages**: Round of 16, Quarter-finals, Semi-finals, and Final
- **Unique Football Game**: Number-based goal-scoring mechanism
- **AI Simulation**: Realistic score generation based on team rankings
- **Full Tournament Bracket**: See all results with scores

## 🚀 How to Play

1. **Select Your Team** - Pick any of the 32 teams
2. **Watch the Draw** - Click mystery balls to draw teams into groups
3. **Group Stage** - Play 3 matches against teams in your group
4. **Knockout Stage** - Win and advance through the bracket to become World Champion!

### Game Rules

Each match uses a unique number-guessing system:
- Both teams pick a number (0-10)
- **Goal conditions** (determined by toss):
  - Same number = Goal for one team
  - Difference of 1 = Goal for the other team
  - Any other difference = Time advances by that amount
- Match runs for 2 halves of 45 minutes each

## 🛠️ Tech Stack

- **React** - UI framework
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

## 📦 Installation
```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/world-cup-2026-game.git

# Navigate to project directory
cd world-cup-2026-game

# Install dependencies
npm install

# Start development server
npm start
```

## 🎯 Confederation Rules

The draw follows official FIFA rules:
- ❌ No two teams from same confederation (except UEFA)
- ✅ UEFA: 1-2 teams per group maximum
- 🏆 Qatar (host) automatically in Group A

## 🏆 Win Conditions

- **Group Stage**: Top 2 teams from each group advance
- **Knockouts**: Single elimination (penalties if draw)
- **Champion**: Win all knockout matches to lift the trophy!

## 📝 License

MIT License - Feel free to use and modify!

## 🤝 Contributing

Pull requests welcome! Feel free to improve the game mechanics, add features, or fix bugs.

## 🙏 Acknowledgments

- Team data based on FIFA World Rankings (March 2022)
- Inspired by the 2026 FIFA World Cup format