# 🧟 Zombie Tower Defense

A fully-featured tower defense game built with HTML5 Canvas and JavaScript. Defend against waves of zombies by strategically placing and upgrading towers!

![Game Screenshot](screenshot.png)

## 🎮 Features

### Core Gameplay
- **Tower Defense Mechanics**: Place towers strategically along the zombie path
- **5 Tower Types**: 
  - 🔫 Basic Tower - Balanced damage and range ($100)
  - ⚡ Rapid Tower - Fast firing rate ($200)
  - 🎯 Sniper Tower - High damage, long range ($300)
  - ❄️ Freeze Tower - Slows zombies, area control ($250)
  - 💣 Cannon Tower - Area damage with explosions ($400)
- **Tower Upgrades**: Upgrade towers up to level 3 for increased damage, range, and fire rate
- **Tower Selling**: Sell towers for 70% refund to reposition strategically
- **Zombie Variants**:
  - Normal zombies - Standard enemies (65 HP, $30 reward)
  - Fast zombies - Quick but weak (40 HP, $20 reward)
  - Tank zombies - Slow but heavily armored (200 HP, $40 reward)
  - 👑 Boss zombies - Massive HP, huge rewards (500 HP, $150 reward) - Appear on waves 5, 10, 15, 20
- **Wave System**: 20 progressively difficult waves with increasing zombie counts
- **Resource Management**: Earn money by defeating zombies, spend wisely on towers and upgrades

### Game Features
- **Real-time Combat**: Bullets track and hit targets dynamically with visual trails
- **Particle Effects**: Explosive particle effects when zombies die or towers fire
- **Power-Ups**: Collect power-ups dropped by zombies:
  - 💰 Money - +$100 bonus
  - ❤️ Health - +5 lives
  - ⚡ Speed - Increase game speed
- **Boss Zombies**: Special boss zombies with crowns appear on waves 5, 10, 15, and 20
- **Visual Feedback**: Floating damage numbers, money rewards, and upgrade notifications
- **Health System**: Color-coded health bars (green/yellow/red) for all zombies
- **High Score Tracking**: LocalStorage saves your best score
- **Achievement System**: Unlock achievements for milestones (First Kill, Wave 5/10/20, Boss Slayer)
- **Wave Preview**: See what zombies are coming in the next wave
- **Area Damage**: Cannon tower creates explosions that damage multiple zombies
- **Score System**: Earn points for defeating zombies, displayed with number formatting
- **Lives System**: Lose lives when zombies reach the end (start with 20 lives)
- **Tower Selection**: Click towers to view range, upgrade, or sell options
- **Tower Rotation**: Towers rotate to face their targets
- **Slow Effects**: Freeze tower applies slow effects with visual indicators
- **Game Speed Control**: 1x, 2x, and 3x speed options for faster gameplay
- **Pause/Resume**: Full game control with pause functionality
- **Victory Condition**: Survive all 20 waves to win
- **Responsive Design**: Works on desktop and mobile devices

### Technical Features
- **HTML5 Canvas**: Smooth 60fps rendering
- **Object-Oriented Design**: Clean, maintainable code structure
- **Touch Support**: Mobile-friendly controls
- **Performance Optimized**: Efficient collision detection and rendering

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No installation required!

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/zombie-tower-defense.git
cd zombie-tower-defense
```

2. Open `index.html` in your web browser:
```bash
open index.html
```

Or simply double-click the `index.html` file.

## 🎯 How to Play

1. **Start a Wave**: Click "Start Wave" to begin
2. **Build Towers**: Click on a tower type in the sidebar, then click on the map to place it
3. **Strategic Placement**: Place towers near the path for maximum coverage
4. **Manage Resources**: Earn money by defeating zombies, spend it wisely
5. **Survive**: Defend against 10 waves to win!

### Tips
- Place towers at corners and intersections for maximum coverage
- Mix tower types for different situations
- Fast towers are great for weak zombies
- Sniper towers excel against tank zombies
- Save money early for better towers later

## 🛠️ Technologies Used

- **HTML5**: Structure and canvas element
- **CSS3**: Styling and responsive design
- **JavaScript (ES6+)**: Game logic and mechanics
- **Canvas API**: 2D rendering and animations

## 📁 Project Structure

```
zombie-tower-defense/
├── index.html          # Main HTML file
├── style.css           # Styling and layout
├── game.js             # Game logic and mechanics
└── README.md           # This file
```

## 🎨 Game Mechanics

### Tower Stats
- **Basic Tower**: $100, 20 damage, 120 range, 1s fire rate
- **Rapid Tower**: $200, 15 damage, 100 range, 0.5s fire rate
- **Sniper Tower**: $300, 50 damage, 200 range, 2s fire rate

### Zombie Stats
- **Normal**: 50 HP, 0.5 speed, $20 reward
- **Fast**: 30 HP, 0.8 speed, $15 reward
- **Tank**: 150 HP, 0.3 speed, $30 reward

### Wave Progression
- Wave 1: 7 zombies
- Wave 2: 9 zombies
- Wave 3: 11 zombies
- ...and so on
- Each wave increases difficulty and rewards

## 🚀 Future Enhancements

Potential features for future versions:
- [ ] Tower upgrades system
- [ ] More tower types
- [ ] Special abilities
- [ ] Sound effects and music
- [ ] High score leaderboard
- [ ] Save/load game state
- [ ] More zombie types
- [ ] Boss zombies
- [ ] Multiple difficulty levels
- [ ] Mobile app version

## 📝 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

**Walter Rasic**
- GitHub: [@wmrasic01-oss](https://github.com/wmrasic01-oss)
- Email: Wmrasic01@gmail.com

## 🙏 Acknowledgments

- Built as a portfolio project to demonstrate game development skills
- Inspired by classic tower defense games
- Created using vanilla JavaScript for optimal performance

---

**Enjoy defending against the zombie horde! 🧟‍♂️💀**

