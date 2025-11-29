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
    placingTower: false,
    maxWaves: 15
};

// Game Objects
const zombies = [];
const towers = [];
const bullets = [];
const particles = [];
const floatingTexts = [];

// Path for zombies (more interesting path)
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
        damage: 25,
        range: 130,
        fireRate: 900,
        color: '#4a90e2',
        icon: '🔫',
        upgradeCost: 150
    },
    rapid: {
        name: 'Rapid Tower',
        cost: 200,
        damage: 18,
        range: 110,
        fireRate: 400,
        color: '#e24a4a',
        icon: '⚡',
        upgradeCost: 250
    },
    sniper: {
        name: 'Sniper Tower',
        cost: 300,
        damage: 60,
        range: 220,
        fireRate: 1800,
        color: '#4ae24a',
        icon: '🎯',
        upgradeCost: 350
    }
};

// Particle Class
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 4;
        this.vy = (Math.random() - 0.5) * 4;
        this.life = 1.0;
        this.decay = 0.02;
        this.color = color;
        this.size = Math.random() * 4 + 2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
        this.vy += 0.1; // Gravity
        return this.life > 0;
    }

    draw() {
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}

// Floating Text Class
class FloatingText {
    constructor(x, y, text, color = '#fff') {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.life = 1.0;
        this.vy = -1;
    }

    update() {
        this.y += this.vy;
        this.life -= 0.02;
        return this.life > 0;
    }

    draw() {
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.text, this.x, this.y);
        ctx.globalAlpha = 1;
    }
}

// Zombie Class
class Zombie {
    constructor(type = 'normal') {
        this.pathIndex = 0;
        this.x = path[0].x;
        this.y = path[0].y;
        this.progress = 0;
        this.radius = 15;
        this.health = type === 'fast' ? 35 : type === 'tank' ? 180 : 60;
        this.maxHealth = this.health;
        this.speed = type === 'fast' ? 0.9 : type === 'tank' ? 0.25 : 0.55;
        this.type = type;
        this.reward = type === 'fast' ? 18 : type === 'tank' ? 35 : 25;
        this.hitFlash = 0;
    }

    update() {
        if (this.pathIndex >= path.length - 1) {
            gameState.lives--;
            createParticles(this.x, this.y, '#ff0000', 5);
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
        
        this.progress += this.speed * gameState.gameSpeed;
        
        if (this.progress >= distance) {
            this.progress = 0;
            this.pathIndex++;
            if (this.pathIndex >= path.length - 1) return false;
        }

        const ratio = this.progress / distance;
        this.x = current.x + dx * ratio;
        this.y = current.y + dy * ratio;

        if (this.hitFlash > 0) this.hitFlash -= 0.1;

        return true;
    }

    draw() {
        // Draw zombie shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + this.radius + 2, this.radius * 0.8, this.radius * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Draw zombie body with flash effect
        const flashColor = this.hitFlash > 0 ? '#ffffff' : 
                          this.type === 'tank' ? '#8b4513' : 
                          this.type === 'fast' ? '#ff6b6b' : '#4a4a4a';
        
        ctx.fillStyle = flashColor;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw zombie outline
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw zombie eyes
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(this.x - 5, this.y - 3, 3, 0, Math.PI * 2);
        ctx.arc(this.x + 5, this.y - 3, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw health bar
        const barWidth = this.radius * 2.5;
        const barHeight = 5;
        const barY = this.y - this.radius - 15;
        
        // Health bar background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(this.x - barWidth/2, barY, barWidth, barHeight);
        
        // Health bar fill
        const healthPercent = this.health / this.maxHealth;
        const healthColor = healthPercent > 0.6 ? '#00ff00' : healthPercent > 0.3 ? '#ffff00' : '#ff0000';
        ctx.fillStyle = healthColor;
        ctx.fillRect(this.x - barWidth/2, barY, barWidth * healthPercent, barHeight);
        
        // Health bar border
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x - barWidth/2, barY, barWidth, barHeight);
    }

    takeDamage(damage) {
        this.health -= damage;
        this.hitFlash = 1.0;
        createParticles(this.x, this.y, '#ffff00', 3);
        floatingTexts.push(new FloatingText(this.x, this.y - 20, `-${damage}`, '#ff6b6b'));
        return this.health <= 0;
    }
}

// Tower Class
class Tower {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.stats = { ...towerTypes[type] };
        this.lastShot = 0;
        this.radius = this.stats.range;
        this.target = null;
        this.level = 1;
        this.maxLevel = 3;
    }

    upgrade() {
        if (this.level >= this.maxLevel) return false;
        const upgradeCost = this.stats.upgradeCost * this.level;
        if (gameState.money >= upgradeCost) {
            gameState.money -= upgradeCost;
            this.level++;
            this.stats.damage = Math.floor(this.stats.damage * 1.5);
            this.stats.range = Math.floor(this.stats.range * 1.1);
            this.stats.fireRate = Math.floor(this.stats.fireRate * 0.9);
            this.radius = this.stats.range;
            createParticles(this.x, this.y, '#00ff00', 10);
            updateUI();
            return true;
        }
        return false;
    }

    getUpgradeCost() {
        return this.stats.upgradeCost * this.level;
    }

    update() {
        if (gameState.paused) return;

        // Find target (closest zombie)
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
            speed: 10,
            angle: angle,
            type: this.type
        });

        // Muzzle flash
        createParticles(this.x, this.y, '#ffff00', 2);
    }

    draw() {
        // Draw range circle when selected
        if (gameState.selectedTower === this) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Draw tower base (gradient effect)
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, 25);
        gradient.addColorStop(0, this.stats.color);
        gradient.addColorStop(1, this.darkenColor(this.stats.color, 0.3));
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 22, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw tower border
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Draw level indicator
        if (this.level > 1) {
            ctx.fillStyle = '#ffd700';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`L${this.level}`, this.x, this.y + 35);
        }

        // Draw tower icon
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'white';
        ctx.fillText(this.stats.icon, this.x, this.y);

        // Draw aiming line
        if (this.target) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.target.x, this.target.y);
            ctx.stroke();
        }
    }

    darkenColor(color, amount) {
        const num = parseInt(color.replace('#', ''), 16);
        const r = Math.max(0, ((num >> 16) & 0xFF) * (1 - amount));
        const g = Math.max(0, ((num >> 8) & 0xFF) * (1 - amount));
        const b = Math.max(0, (num & 0xFF) * (1 - amount));
        return `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`;
    }
}

// Create particle explosion
function createParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
        particles.push(new Particle(x, y, color));
    }
}

// Update UI
function updateUI() {
    document.getElementById('waveNumber').textContent = gameState.wave;
    document.getElementById('lives').textContent = gameState.lives;
    document.getElementById('money').textContent = `$${gameState.money}`;
    document.getElementById('score').textContent = gameState.score.toLocaleString();
    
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

    // Update upgrade button
    const upgradeBtn = document.getElementById('upgradeBtn');
    if (gameState.selectedTower && gameState.selectedTower instanceof Tower) {
        const cost = gameState.selectedTower.getUpgradeCost();
        upgradeBtn.textContent = `Upgrade ($${cost})`;
        upgradeBtn.disabled = gameState.money < cost || gameState.selectedTower.level >= gameState.selectedTower.maxLevel;
        upgradeBtn.style.display = 'block';
    } else {
        upgradeBtn.style.display = 'none';
    }
}

// Start Wave
function startWave() {
    if (gameState.waveActive) return;
    if (gameState.wave > gameState.maxWaves) {
        showVictory();
        return;
    }
    
    gameState.waveActive = true;
    const baseCount = 6;
    const zombieCount = baseCount + Math.floor(gameState.wave * 1.5);
    
    let spawnDelay = 0;
    for (let i = 0; i < zombieCount; i++) {
        setTimeout(() => {
            let type = 'normal';
            const rand = Math.random();
            if (rand < 0.15 && gameState.wave >= 3) {
                type = 'tank';
            } else if (rand < 0.4 && gameState.wave >= 2) {
                type = 'fast';
            }
            zombies.push(new Zombie(type));
        }, spawnDelay);
        spawnDelay += 800;
    }
    
    document.getElementById('waveStatus').textContent = `Wave ${gameState.wave} in progress`;
    
    setTimeout(() => {
        gameState.waveActive = false;
        if (zombies.length === 0) {
            const bonus = 100 + gameState.wave * 15;
            gameState.wave++;
            gameState.money += bonus;
            floatingTexts.push(new FloatingText(canvas.width / 2, 100, `Wave Complete! +$${bonus}`, '#00ff00'));
            updateUI();
            if (gameState.wave > gameState.maxWaves) {
                showVictory();
            } else {
                document.getElementById('waveStatus').textContent = `Wave ${gameState.wave} ready`;
            }
        }
    }, spawnDelay + 3000);
}

// Game Loop
function gameLoop() {
    // Clear canvas with gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1a4a1a');
    gradient.addColorStop(1, '#2d5016');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw path with better graphics
    ctx.strokeStyle = '#1a3309';
    ctx.lineWidth = 50;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(path[0].x, path[0].y);
    for (let i = 1; i < path.length; i++) {
        ctx.lineTo(path[i].x, path[i].y);
    }
    ctx.stroke();
    
    ctx.strokeStyle = '#8b7355';
    ctx.lineWidth = 42;
    ctx.stroke();
    
    // Draw path center line
    ctx.strokeStyle = '#6b5b3d';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.stroke();
    ctx.setLineDash([]);
    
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
            
            if (dist < 8) {
                // Hit target
                if (bullet.target.takeDamage(bullet.damage)) {
                    // Zombie killed
                    gameState.money += bullet.target.reward;
                    gameState.score += bullet.target.reward * 10;
                    createParticles(bullet.target.x, bullet.target.y, bullet.target.type === 'tank' ? '#8b4513' : '#4a4a4a', 15);
                    floatingTexts.push(new FloatingText(bullet.target.x, bullet.target.y - 30, `+$${bullet.target.reward}`, '#00ff00'));
                    const index = zombies.indexOf(bullet.target);
                    if (index > -1) zombies.splice(index, 1);
                }
                bullets.splice(i, 1);
            } else {
                bullet.x += Math.cos(bullet.angle) * bullet.speed * gameState.gameSpeed;
                bullet.y += Math.sin(bullet.angle) * bullet.speed * gameState.gameSpeed;
            }
        }

        // Update particles
        for (let i = particles.length - 1; i >= 0; i--) {
            if (!particles[i].update()) {
                particles.splice(i, 1);
            }
        }

        // Update floating texts
        for (let i = floatingTexts.length - 1; i >= 0; i--) {
            if (!floatingTexts[i].update()) {
                floatingTexts.splice(i, 1);
            }
        }
        
        document.getElementById('zombiesRemaining').textContent = `Zombies: ${zombies.length}`;
    }
    
    // Draw particles
    particles.forEach(particle => particle.draw());
    
    // Draw bullets with trail effect
    bullets.forEach(bullet => {
        const gradient = ctx.createRadialGradient(bullet.x, bullet.y, 0, bullet.x, bullet.y, 6);
        gradient.addColorStop(0, '#ffff00');
        gradient.addColorStop(1, '#ff8800');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, 5, 0, Math.PI * 2);
        ctx.fill();
    });
    
    // Draw towers
    towers.forEach(tower => tower.draw());
    
    // Draw zombies
    zombies.forEach(zombie => zombie.draw());
    
    // Draw floating texts
    floatingTexts.forEach(text => text.draw());
    
    // Draw placing tower preview
    if (gameState.placingTower && gameState.selectedTower) {
        const stats = towerTypes[gameState.selectedTower];
        const mx = canvas.mouseX || 0;
        const my = canvas.mouseY || 0;
        
        // Check if valid position
        let valid = true;
        for (let i = 0; i < path.length - 1; i++) {
            const p1 = path[i];
            const p2 = path[i + 1];
            const dist = distanceToLineSegment(mx, my, p1.x, p1.y, p2.x, p2.y);
            if (dist < 50) {
                valid = false;
                break;
            }
        }

        ctx.strokeStyle = valid ? 'rgba(0, 255, 0, 0.5)' : 'rgba(255, 0, 0, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(mx, my, stats.range, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Draw preview tower
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = stats.color;
        ctx.beginPath();
        ctx.arc(mx, my, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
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
            // Check if position is valid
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
            
            // Check if too close to other towers
            for (const tower of towers) {
                const dx = x - tower.x;
                const dy = y - tower.y;
                if (Math.sqrt(dx * dx + dy * dy) < 50) {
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
                createParticles(x, y, '#00ff00', 8);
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
            if (Math.sqrt(dx * dx + dy * dy) < 25) {
                gameState.selectedTower = gameState.selectedTower === tower ? null : tower;
                found = true;
                break;
            }
        }
        if (!found) {
            gameState.selectedTower = null;
        }
        updateUI();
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

document.getElementById('upgradeBtn').addEventListener('click', () => {
    if (gameState.selectedTower && gameState.selectedTower instanceof Tower) {
        if (gameState.selectedTower.upgrade()) {
            floatingTexts.push(new FloatingText(gameState.selectedTower.x, gameState.selectedTower.y - 30, 'UPGRADED!', '#00ff00'));
        }
    }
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
    document.getElementById('finalScore').textContent = gameState.score.toLocaleString();
    document.getElementById('gameOver').classList.remove('hidden');
}

function showVictory() {
    document.getElementById('victoryScore').textContent = gameState.score.toLocaleString();
    document.getElementById('victory').classList.remove('hidden');
}

// Initialize
updateUI();
gameLoop();
