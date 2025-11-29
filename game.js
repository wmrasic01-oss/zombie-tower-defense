// Game Canvas Setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
canvas.width = 800;
canvas.height = 600;

// Game State
const gameState = {
    paused: false,
    gameSpeed: 1,
    wave: 1,
    lives: 20,
    money: 500,
    score: 0,
    waveActive: false,
    selectedTower: null,
    placingTower: false
};

// Game Objects
const zombies = [];
const towers = [];
const bullets = [];
const particles = [];

// Path for zombies (simple path from left to right)
const path = [
    { x: 0, y: 300 },
    { x: 200, y: 300 },
    { x: 200, y: 150 },
    { x: 400, y: 150 },
    { x: 400, y: 450 },
    { x: 600, y: 450 },
    { x: 600, y: 250 },
    { x: 800, y: 250 }
];

// Tower Types
const towerTypes = {
    basic: {
        name: 'Basic Tower',
        cost: 100,
        damage: 20,
        range: 120,
        fireRate: 1000,
        color: '#4a90e2',
        icon: '🔫'
    },
    rapid: {
        name: 'Rapid Tower',
        cost: 200,
        damage: 15,
        range: 100,
        fireRate: 500,
        color: '#e24a4a',
        icon: '⚡'
    },
    sniper: {
        name: 'Sniper Tower',
        cost: 300,
        damage: 50,
        range: 200,
        fireRate: 2000,
        color: '#4ae24a',
        icon: '🎯'
    }
};

// Zombie Class
class Zombie {
    constructor(type = 'normal') {
        this.pathIndex = 0;
        this.x = path[0].x;
        this.y = path[0].y;
        this.progress = 0;
        this.radius = 15;
        this.health = type === 'fast' ? 30 : type === 'tank' ? 150 : 50;
        this.maxHealth = this.health;
        this.speed = type === 'fast' ? 0.8 : type === 'tank' ? 0.3 : 0.5;
        this.type = type;
        this.reward = type === 'fast' ? 15 : type === 'tank' ? 30 : 20;
    }

    update() {
        if (this.pathIndex >= path.length - 1) {
            // Reached the end
            gameState.lives--;
            updateUI();
            if (gameState.lives <= 0) {
                endGame();
            }
            return false;
        }

        const current = path[this.pathIndex];
        const next = path[this.pathIndex + 1];
        const dx = next.x - current.x;
        const dy = next.y - current.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        this.progress += this.speed;
        
        if (this.progress >= distance) {
            this.progress = 0;
            this.pathIndex++;
            if (this.pathIndex >= path.length - 1) return false;
        }

        const ratio = this.progress / distance;
        this.x = current.x + dx * ratio;
        this.y = current.y + dy * ratio;

        return true;
    }

    draw() {
        // Draw zombie body
        ctx.fillStyle = this.type === 'tank' ? '#8b4513' : this.type === 'fast' ? '#ff6b6b' : '#4a4a4a';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw health bar
        const barWidth = this.radius * 2;
        const barHeight = 4;
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(this.x - barWidth/2, this.y - this.radius - 10, barWidth, barHeight);
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(this.x - barWidth/2, this.y - this.radius - 10, barWidth * (this.health / this.maxHealth), barHeight);
    }

    takeDamage(damage) {
        this.health -= damage;
        return this.health <= 0;
    }
}

// Tower Class
class Tower {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.stats = towerTypes[type];
        this.lastShot = 0;
        this.radius = this.stats.range;
        this.target = null;
    }

    update() {
        if (gameState.paused) return;

        // Find target
        this.target = null;
        let closestDist = this.radius;
        
        for (const zombie of zombies) {
            const dx = zombie.x - this.x;
            const dy = zombie.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < closestDist) {
                closestDist = dist;
                this.target = zombie;
            }
        }

        // Shoot at target
        const now = Date.now();
        if (this.target && now - this.lastShot > this.stats.fireRate / gameState.gameSpeed) {
            this.shoot();
            this.lastShot = now;
        }
    }

    shoot() {
        if (!this.target) return;
        
        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const angle = Math.atan2(dy, dx);
        
        bullets.push({
            x: this.x,
            y: this.y,
            target: this.target,
            damage: this.stats.damage,
            speed: 8,
            angle: angle
        });
    }

    draw() {
        // Draw range circle when selected
        if (gameState.selectedTower === this) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Draw tower base
        ctx.fillStyle = this.stats.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 20, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw tower icon
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'white';
        ctx.fillText(this.stats.icon, this.x, this.y);

        // Draw aiming line
        if (this.target) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.target.x, this.target.y);
            ctx.stroke();
        }
    }
}

// Update UI
function updateUI() {
    document.getElementById('waveNumber').textContent = gameState.wave;
    document.getElementById('lives').textContent = gameState.lives;
    document.getElementById('money').textContent = `$${gameState.money}`;
    document.getElementById('score').textContent = gameState.score;
    
    // Update tower costs
    document.querySelectorAll('.tower-option').forEach(option => {
        const type = option.dataset.tower;
        const cost = towerTypes[type].cost;
        const costElement = option.querySelector('.tower-cost');
        costElement.textContent = `$${cost}`;
        
        if (gameState.money < cost) {
            option.classList.add('disabled');
        } else {
            option.classList.remove('disabled');
        }
    });
}

// Start Wave
function startWave() {
    if (gameState.waveActive) return;
    
    gameState.waveActive = true;
    const zombieCount = 5 + gameState.wave * 2;
    const zombieTypes = ['normal', 'fast', 'tank'];
    
    let spawnDelay = 0;
    for (let i = 0; i < zombieCount; i++) {
        setTimeout(() => {
            const type = Math.random() < 0.1 ? 'tank' : Math.random() < 0.3 ? 'fast' : 'normal';
            zombies.push(new Zombie(type));
        }, spawnDelay);
        spawnDelay += 1000;
    }
    
    setTimeout(() => {
        gameState.waveActive = false;
        if (zombies.length === 0) {
            gameState.wave++;
            gameState.money += 100 + gameState.wave * 10;
            updateUI();
            document.getElementById('waveStatus').textContent = 'Wave complete!';
        }
    }, spawnDelay + 5000);
}

// Game Loop
function gameLoop() {
    // Clear canvas
    ctx.fillStyle = '#2d5016';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw path
    ctx.strokeStyle = '#8b7355';
    ctx.lineWidth = 40;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(path[0].x, path[0].y);
    for (let i = 1; i < path.length; i++) {
        ctx.lineTo(path[i].x, path[i].y);
    }
    ctx.stroke();
    
    // Draw path border
    ctx.strokeStyle = '#1a3309';
    ctx.lineWidth = 44;
    ctx.stroke();
    ctx.strokeStyle = '#8b7355';
    ctx.lineWidth = 40;
    ctx.stroke();
    
    if (!gameState.paused) {
        // Update zombies
        for (let i = zombies.length - 1; i >= 0; i--) {
            if (!zombies[i].update()) {
                zombies.splice(i, 1);
            }
        }
        
        // Update towers
        towers.forEach(tower => tower.update());
        
        // Update bullets
        for (let i = bullets.length - 1; i >= 0; i--) {
            const bullet = bullets[i];
            if (!bullet.target || bullet.target.health <= 0) {
                bullets.splice(i, 1);
                continue;
            }
            
            const dx = bullet.target.x - bullet.x;
            const dy = bullet.target.y - bullet.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 5) {
                // Hit target
                if (bullet.target.takeDamage(bullet.damage)) {
                    // Zombie killed
                    gameState.money += bullet.target.reward;
                    gameState.score += bullet.target.reward * 10;
                    const index = zombies.indexOf(bullet.target);
                    if (index > -1) zombies.splice(index, 1);
                }
                bullets.splice(i, 1);
            } else {
                bullet.x += Math.cos(bullet.angle) * bullet.speed;
                bullet.y += Math.sin(bullet.angle) * bullet.speed;
            }
        }
        
        // Check wave status
        if (!gameState.waveActive && zombies.length === 0 && gameState.wave <= 10) {
            document.getElementById('waveStatus').textContent = 'Ready for next wave';
        }
        
        document.getElementById('zombiesRemaining').textContent = `Zombies: ${zombies.length}`;
    }
    
    // Draw bullets
    bullets.forEach(bullet => {
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, 4, 0, Math.PI * 2);
        ctx.fill();
    });
    
    // Draw towers
    towers.forEach(tower => tower.draw());
    
    // Draw zombies
    zombies.forEach(zombie => zombie.draw());
    
    // Draw placing tower preview
    if (gameState.placingTower && gameState.selectedTower) {
        const stats = towerTypes[gameState.selectedTower];
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(canvas.mouseX || 0, canvas.mouseY || 0, stats.range, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
    }
    
    requestAnimationFrame(gameLoop);
}

// Canvas Click Handler
canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (gameState.placingTower && gameState.selectedTower) {
        const stats = towerTypes[gameState.selectedTower];
        if (gameState.money >= stats.cost) {
            // Check if position is valid (not on path)
            let valid = true;
            for (let i = 0; i < path.length - 1; i++) {
                const p1 = path[i];
                const p2 = path[i + 1];
                const dist = distanceToLineSegment(x, y, p1.x, p1.y, p2.x, p2.y);
                if (dist < 50) {
                    valid = false;
                    break;
                }
            }
            
            if (valid) {
                towers.push(new Tower(x, y, gameState.selectedTower));
                gameState.money -= stats.cost;
                gameState.placingTower = false;
                gameState.selectedTower = null;
                document.querySelectorAll('.tower-option').forEach(opt => opt.classList.remove('selected'));
                updateUI();
            }
        }
    } else {
        // Select tower
        let found = false;
        for (let i = towers.length - 1; i >= 0; i--) {
            const tower = towers[i];
            const dx = x - tower.x;
            const dy = y - tower.y;
            if (Math.sqrt(dx * dx + dy * dy) < 20) {
                gameState.selectedTower = gameState.selectedTower === tower ? null : tower;
                found = true;
                break;
            }
        }
        if (!found) {
            gameState.selectedTower = null;
        }
    }
});

// Mouse move for tower placement preview
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    canvas.mouseX = e.clientX - rect.left;
    canvas.mouseY = e.clientY - rect.top;
});

// Tower Selection
document.querySelectorAll('.tower-option').forEach(option => {
    option.addEventListener('click', () => {
        if (option.classList.contains('disabled')) return;
        
        const type = option.dataset.tower;
        const stats = towerTypes[type];
        
        if (gameState.money >= stats.cost) {
            document.querySelectorAll('.tower-option').forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            gameState.selectedTower = type;
            gameState.placingTower = true;
        }
    });
});

// Button Handlers
document.getElementById('startWaveBtn').addEventListener('click', startWave);
document.getElementById('pauseBtn').addEventListener('click', () => {
    gameState.paused = !gameState.paused;
    document.getElementById('pauseBtn').textContent = gameState.paused ? 'Resume' : 'Pause';
});
document.getElementById('speedBtn').addEventListener('click', () => {
    gameState.gameSpeed = gameState.gameSpeed === 1 ? 2 : 1;
    document.getElementById('speedBtn').textContent = `Speed: ${gameState.gameSpeed}x`;
});

document.getElementById('restartBtn').addEventListener('click', () => {
    location.reload();
});
document.getElementById('victoryRestartBtn').addEventListener('click', () => {
    location.reload();
});

// Helper Functions
function distanceToLineSegment(px, py, x1, y1, x2, y2) {
    const A = px - x1;
    const B = py - y1;
    const C = x2 - x1;
    const D = y2 - y1;
    
    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;
    if (lenSq !== 0) param = dot / lenSq;
    
    let xx, yy;
    if (param < 0) {
        xx = x1;
        yy = y1;
    } else if (param > 1) {
        xx = x2;
        yy = y2;
    } else {
        xx = x1 + param * C;
        yy = y1 + param * D;
    }
    
    const dx = px - xx;
    const dy = py - yy;
    return Math.sqrt(dx * dx + dy * dy);
}

function endGame() {
    document.getElementById('finalWave').textContent = gameState.wave - 1;
    document.getElementById('finalScore').textContent = gameState.score;
    document.getElementById('gameOver').classList.remove('hidden');
}

// Initialize
updateUI();
gameLoop();

