// Game Canvas Setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
canvas.width = 800;
canvas.height = 600;

// High Score Management
function getHighScore() {
    return parseInt(localStorage.getItem('zombieTDHighScore') || '0');
}

function setHighScore(score) {
    const current = getHighScore();
    if (score > current) {
        localStorage.setItem('zombieTDHighScore', score.toString());
        return true;
    }
    return false;
}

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
    maxWaves: 20,
    powerUps: [],
    achievements: {
        firstKill: false,
        wave5: false,
        wave10: false,
        wave20: false,
        bossKill: false,
        perfectWave: false
    },
    nextWavePreview: []
};

// Game Objects
const zombies = [];
const towers = [];
const bullets = [];
const particles = [];
const floatingTexts = [];
const explosions = [];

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
    },
    freeze: {
        name: 'Freeze Tower',
        cost: 250,
        damage: 10,
        range: 140,
        fireRate: 1200,
        color: '#00bfff',
        icon: '❄️',
        upgradeCost: 300,
        slowAmount: 0.5,
        slowDuration: 2000
    },
    cannon: {
        name: 'Cannon Tower',
        cost: 400,
        damage: 80,
        range: 150,
        fireRate: 2000,
        color: '#ff6b35',
        icon: '💣',
        upgradeCost: 450,
        splashRadius: 60,
        splashDamage: 0.5
    }
};

// Explosion Class
class Explosion {
    constructor(x, y, radius, damage) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.maxRadius = radius;
        this.damage = damage;
        this.life = 1.0;
    }

    update() {
        this.life -= 0.05;
        this.radius = this.maxRadius * (1 - this.life);
        return this.life > 0;
    }

    draw() {
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
        gradient.addColorStop(0, 'rgba(255, 200, 0, 0.8)');
        gradient.addColorStop(0.5, 'rgba(255, 100, 0, 0.4)');
        gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }

    checkHit(zombie) {
        const dx = zombie.x - this.x;
        const dy = zombie.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        return dist < this.radius;
    }
}

// Power-Up Class
class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type; // 'money', 'health', 'speed'
        this.radius = 15;
        this.life = 10; // seconds
        this.rotation = 0;
        this.pulse = 0;
    }

    update() {
        this.life -= 0.016 * gameState.gameSpeed;
        this.rotation += 0.1;
        this.pulse = Math.sin(Date.now() / 200) * 0.2 + 1;
        return this.life > 0;
    }

    draw() {
        const size = this.radius * this.pulse;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        const icons = {
            'money': '💰',
            'health': '❤️',
            'speed': '⚡'
        };
        
        ctx.font = `${20 * this.pulse}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(icons[this.type] || '?', 0, 0);
        
        ctx.restore();
    }

    collect() {
        switch(this.type) {
            case 'money':
                gameState.money += 100;
                floatingTexts.push(new FloatingText(this.x, this.y, '+$100', '#00ff00'));
                break;
            case 'health':
                gameState.lives = Math.min(20, gameState.lives + 5);
                floatingTexts.push(new FloatingText(this.x, this.y, '+5 Lives', '#ff0000'));
                break;
            case 'speed':
                gameState.gameSpeed = Math.min(3, gameState.gameSpeed + 0.5);
                floatingTexts.push(new FloatingText(this.x, this.y, 'Speed +', '#00bfff'));
                break;
        }
        updateUI();
    }
}

// Particle Class
class Particle {
    constructor(x, y, color, size = null) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 6;
        this.vy = (Math.random() - 0.5) * 6;
        this.life = 1.0;
        this.decay = 0.015;
        this.color = color;
        this.size = size || Math.random() * 4 + 2;
    }

    update() {
        this.x += this.vx * gameState.gameSpeed;
        this.y += this.vy * gameState.gameSpeed;
        this.life -= this.decay;
        this.vy += 0.1 * gameState.gameSpeed;
        this.vx *= 0.98;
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
        this.vy = -1.5;
        this.size = 16;
    }

    update() {
        this.y += this.vy * gameState.gameSpeed;
        this.life -= 0.02;
        this.size += 0.2;
        return this.life > 0;
    }

    draw() {
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.font = `bold ${this.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.lineWidth = 2;
        ctx.strokeText(this.text, this.x, this.y);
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
        this.radius = type === 'boss' ? 25 : 15;
        this.baseHealth = type === 'fast' ? 40 : type === 'tank' ? 200 : type === 'boss' ? 500 : 65;
        this.health = this.baseHealth;
        this.maxHealth = this.health;
        this.baseSpeed = type === 'fast' ? 0.9 : type === 'tank' ? 0.25 : type === 'boss' ? 0.4 : 0.55;
        this.speed = this.baseSpeed;
        this.type = type;
        this.reward = type === 'fast' ? 20 : type === 'tank' ? 40 : type === 'boss' ? 150 : 30;
        this.hitFlash = 0;
        this.slowTimer = 0;
        this.animationFrame = 0;
    }

    update() {
        if (this.pathIndex >= path.length - 1) {
            gameState.lives--;
            createParticles(this.x, this.y, '#ff0000', 8);
            updateUI();
            if (gameState.lives <= 0) {
                endGame();
            }
            return false;
        }

        // Handle slow effect
        if (this.slowTimer > 0) {
            this.slowTimer -= 16;
            this.speed = this.baseSpeed * 0.4;
        } else {
            this.speed = this.baseSpeed;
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
        this.animationFrame += 0.1;

        return true;
    }

    applySlow(duration) {
        this.slowTimer = Math.max(this.slowTimer, duration);
    }

    draw() {
        // Draw shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + this.radius + 3, this.radius * 0.9, this.radius * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Draw slow effect
        if (this.slowTimer > 0) {
            ctx.strokeStyle = 'rgba(0, 191, 255, 0.6)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius + 5, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Draw zombie body
        const flashColor = this.hitFlash > 0 ? '#ffffff' : 
                          this.type === 'tank' ? '#8b4513' : 
                          this.type === 'fast' ? '#ff6b6b' :
                          this.type === 'boss' ? '#8b0000' : '#4a4a4a';
        
        // Boss zombie has pulsing effect
        const size = this.type === 'boss' ? this.radius * (1 + Math.sin(this.animationFrame) * 0.1) : this.radius;
        
        ctx.fillStyle = flashColor;
        ctx.beginPath();
        ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = this.type === 'boss' ? 4 : 2;
        ctx.stroke();

        // Draw zombie eyes
        const eyeOffset = this.type === 'boss' ? 8 : 5;
        const eyeSize = this.type === 'boss' ? 5 : 3;
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(this.x - eyeOffset, this.y - 3, eyeSize, 0, Math.PI * 2);
        ctx.arc(this.x + eyeOffset, this.y - 3, eyeSize, 0, Math.PI * 2);
        ctx.fill();

        // Boss crown
        if (this.type === 'boss') {
            ctx.fillStyle = '#ffd700';
            ctx.font = '20px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('👑', this.x, this.y - this.radius - 15);
        }
        
        // Draw health bar
        const barWidth = this.radius * 3;
        const barHeight = this.type === 'boss' ? 7 : 5;
        const barY = this.y - this.radius - (this.type === 'boss' ? 25 : 15);
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(this.x - barWidth/2, barY, barWidth, barHeight);
        
        const healthPercent = this.health / this.maxHealth;
        const healthColor = healthPercent > 0.6 ? '#00ff00' : healthPercent > 0.3 ? '#ffff00' : '#ff0000';
        ctx.fillStyle = healthColor;
        ctx.fillRect(this.x - barWidth/2, barY, barWidth * healthPercent, barHeight);
        
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x - barWidth/2, barY, barWidth, barHeight);
    }

    takeDamage(damage) {
        this.health -= damage;
        this.hitFlash = 1.0;
        createParticles(this.x, this.y, '#ffff00', 4);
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
        this.rotation = 0;
    }

    upgrade() {
        if (this.level >= this.maxLevel) return false;
        const upgradeCost = this.stats.upgradeCost * this.level;
        if (gameState.money >= upgradeCost) {
            gameState.money -= upgradeCost;
            this.level++;
            this.stats.damage = Math.floor(this.stats.damage * 1.6);
            this.stats.range = Math.floor(this.stats.range * 1.15);
            this.stats.fireRate = Math.floor(this.stats.fireRate * 0.85);
            this.radius = this.stats.range;
            createParticles(this.x, this.y, '#00ff00', 15);
            floatingTexts.push(new FloatingText(this.x, this.y - 30, 'UPGRADED!', '#00ff00'));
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

        // Rotate towards target
        if (this.target) {
            const dx = this.target.x - this.x;
            const dy = this.target.y - this.y;
            this.rotation = Math.atan2(dy, dx);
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
        
        if (this.type === 'freeze') {
            // Freeze tower slows zombies
            this.target.applySlow(this.stats.slowDuration);
            bullets.push({
                x: this.x,
                y: this.y,
                target: this.target,
                damage: this.stats.damage,
                speed: 8,
                angle: angle,
                type: this.type,
                freeze: true
            });
        } else if (this.type === 'cannon') {
            // Cannon tower creates explosions
            bullets.push({
                x: this.x,
                y: this.y,
                target: this.target,
                damage: this.stats.damage,
                speed: 7,
                angle: angle,
                type: this.type,
                splashRadius: this.stats.splashRadius,
                splashDamage: this.stats.splashDamage
            });
        } else {
            bullets.push({
                x: this.x,
                y: this.y,
                target: this.target,
                damage: this.stats.damage,
                speed: 10,
                angle: angle,
                type: this.type
            });
        }

        createParticles(this.x, this.y, '#ffff00', 3);
    }

    draw() {
        // Draw range circle when selected
        if (gameState.selectedTower === this) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Draw tower base with rotation
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.target ? this.rotation : 0);
        
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 25);
        gradient.addColorStop(0, this.stats.color);
        gradient.addColorStop(1, this.darkenColor(this.stats.color, 0.3));
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Draw tower icon
        ctx.font = '26px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'white';
        ctx.fillText(this.stats.icon, 0, 0);
        
        ctx.restore();

        // Draw level indicator
        if (this.level > 1) {
            ctx.fillStyle = '#ffd700';
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 2;
            ctx.strokeText(`L${this.level}`, this.x, this.y + 38);
            ctx.fillText(`L${this.level}`, this.x, this.y + 38);
        }

        // Draw aiming line
        if (this.target) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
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
    document.getElementById('highScore').textContent = getHighScore().toLocaleString();
    
    // Update tower costs
    document.querySelectorAll('.tower-option').forEach(option => {
        const type = option.dataset.tower;
        if (!type) return;
        const cost = towerTypes[type]?.cost || 0;
        const costElement = option.querySelector('.tower-cost');
        if (costElement) {
            costElement.textContent = `$${cost}`;
        }
        
        if (gameState.money < cost) {
            option.classList.add('disabled');
        } else {
            option.classList.remove('disabled');
        }
    });

    // Update upgrade and sell buttons
    const upgradeBtn = document.getElementById('upgradeBtn');
    const sellBtn = document.getElementById('sellBtn');
    if (gameState.selectedTower && gameState.selectedTower instanceof Tower) {
        const cost = gameState.selectedTower.getUpgradeCost();
        upgradeBtn.textContent = `Upgrade ($${cost})`;
        upgradeBtn.disabled = gameState.money < cost || gameState.selectedTower.level >= gameState.selectedTower.maxLevel;
        upgradeBtn.style.display = 'block';
        
        const refund = Math.floor(towerTypes[gameState.selectedTower.type].cost * 0.7);
        sellBtn.textContent = `Sell ($${refund})`;
        sellBtn.style.display = 'block';
    } else {
        upgradeBtn.style.display = 'none';
        sellBtn.style.display = 'none';
    }
}

// Check Achievements
function checkAchievements(zombie) {
    if (!gameState.achievements.firstKill) {
        gameState.achievements.firstKill = true;
        showAchievement('First Kill!', '🎯');
    }
    
    if (zombie.type === 'boss' && !gameState.achievements.bossKill) {
        gameState.achievements.bossKill = true;
        showAchievement('Boss Slayer!', '👑');
    }
}

function showAchievement(title, icon) {
    const achievementDiv = document.createElement('div');
    achievementDiv.className = 'achievement-notification';
    achievementDiv.innerHTML = `<div class="achievement-content">${icon} ${title}</div>`;
    document.body.appendChild(achievementDiv);
    
    setTimeout(() => {
        achievementDiv.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        achievementDiv.classList.remove('show');
        setTimeout(() => achievementDiv.remove(), 500);
    }, 3000);
}

// Generate Wave Preview
function generateWavePreview(wave) {
    const baseCount = 7;
    const zombieCount = baseCount + Math.floor(wave * 1.8);
    const preview = { normal: 0, fast: 0, tank: 0, boss: 0 };
    
    for (let i = 0; i < zombieCount; i++) {
        if (wave % 5 === 0 && i === Math.floor(zombieCount / 2)) {
            preview.boss = 1;
        } else {
            const rand = Math.random();
            if (rand < 0.18 && wave >= 3) {
                preview.tank++;
            } else if (rand < 0.45 && wave >= 2) {
                preview.fast++;
            } else {
                preview.normal++;
            }
        }
    }
    
    return preview;
}

// Start Wave
function startWave() {
    if (gameState.waveActive) return;
    if (gameState.wave > gameState.maxWaves) {
        showVictory();
        return;
    }
    
    // Check wave achievements
    if (gameState.wave === 5 && !gameState.achievements.wave5) {
        gameState.achievements.wave5 = true;
        showAchievement('Wave 5 Complete!', '⭐');
    }
    if (gameState.wave === 10 && !gameState.achievements.wave10) {
        gameState.achievements.wave10 = true;
        showAchievement('Wave 10 Complete!', '🌟');
    }
    if (gameState.wave === 20 && !gameState.achievements.wave20) {
        gameState.achievements.wave20 = true;
        showAchievement('Wave 20 Complete!', '💫');
    }
    
    gameState.waveActive = true;
    const baseCount = 7;
    const zombieCount = baseCount + Math.floor(gameState.wave * 1.8);
    
    let spawnDelay = 0;
    let bossSpawned = false;
    
    for (let i = 0; i < zombieCount; i++) {
        setTimeout(() => {
            let type = 'normal';
            const rand = Math.random();
            
            // Boss on waves 5, 10, 15, 20
            if (!bossSpawned && (gameState.wave % 5 === 0) && i === Math.floor(zombieCount / 2)) {
                type = 'boss';
                bossSpawned = true;
                floatingTexts.push(new FloatingText(canvas.width / 2, 100, '⚠️ BOSS ZOMBIE INCOMING! ⚠️', '#ff0000'));
            } else if (rand < 0.18 && gameState.wave >= 3) {
                type = 'tank';
            } else if (rand < 0.45 && gameState.wave >= 2) {
                type = 'fast';
            }
            
            zombies.push(new Zombie(type));
        }, spawnDelay);
        spawnDelay += 700;
    }
    
    document.getElementById('waveStatus').textContent = `Wave ${gameState.wave} in progress`;
    updateWavePreview();
    
    // Check wave completion periodically
    const checkWaveComplete = setInterval(() => {
        if (!gameState.waveActive && zombies.length === 0) {
            clearInterval(checkWaveComplete);
            const bonus = 120 + gameState.wave * 20;
            gameState.wave++;
            gameState.money += bonus;
            floatingTexts.push(new FloatingText(canvas.width / 2, 100, `Wave Complete! +$${bonus}`, '#00ff00'));
            updateUI();
            if (gameState.wave > gameState.maxWaves) {
                showVictory();
            } else {
                document.getElementById('waveStatus').textContent = `Wave ${gameState.wave} ready`;
                updateWavePreview();
            }
        }
    }, 500);
    
    // Fallback timeout
    setTimeout(() => {
        clearInterval(checkWaveComplete);
        gameState.waveActive = false;
        if (zombies.length === 0) {
            const bonus = 120 + gameState.wave * 20;
            gameState.wave++;
            gameState.money += bonus;
            floatingTexts.push(new FloatingText(canvas.width / 2, 100, `Wave Complete! +$${bonus}`, '#00ff00'));
            updateUI();
            if (gameState.wave > gameState.maxWaves) {
                showVictory();
            } else {
                document.getElementById('waveStatus').textContent = `Wave ${gameState.wave} ready`;
                updateWavePreview();
            }
        }
    }, spawnDelay + 5000);
}

// Update Wave Preview
function updateWavePreview() {
    if (gameState.waveActive || gameState.wave > gameState.maxWaves) {
        document.getElementById('wavePreview').style.display = 'none';
        return;
    }
    
    const preview = generateWavePreview(gameState.wave);
    let previewText = 'Next Wave: ';
    const parts = [];
    if (preview.normal > 0) parts.push(`${preview.normal} Normal`);
    if (preview.fast > 0) parts.push(`${preview.fast} Fast`);
    if (preview.tank > 0) parts.push(`${preview.tank} Tank`);
    if (preview.boss > 0) parts.push('1 👑 Boss');
    
    document.getElementById('wavePreview').textContent = previewText + parts.join(', ');
    document.getElementById('wavePreview').style.display = 'block';
}

// Game Loop
function gameLoop() {
    // Clear canvas with gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1a4a1a');
    gradient.addColorStop(1, '#2d5016');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw path
    ctx.strokeStyle = '#1a3309';
    ctx.lineWidth = 52;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(path[0].x, path[0].y);
    for (let i = 1; i < path.length; i++) {
        ctx.lineTo(path[i].x, path[i].y);
    }
    ctx.stroke();
    
    ctx.strokeStyle = '#8b7355';
    ctx.lineWidth = 44;
    ctx.stroke();
    
    ctx.strokeStyle = '#6b5b3d';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 12]);
    ctx.stroke();
    ctx.setLineDash([]);
    
    if (!gameState.paused) {
        // Update explosions
        for (let i = explosions.length - 1; i >= 0; i--) {
            const explosion = explosions[i];
            if (!explosion.update()) {
                explosions.splice(i, 1);
                continue;
            }
            
            // Check for zombie hits
            for (const zombie of zombies) {
                if (explosion.checkHit(zombie)) {
                    zombie.takeDamage(explosion.damage);
                }
            }
        }
        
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
            
            // Check if target is still valid (exists in zombies array)
            if (!bullet.target || bullet.target.health <= 0 || zombies.indexOf(bullet.target) === -1) {
                bullets.splice(i, 1);
                continue;
            }
            
            const dx = bullet.target.x - bullet.x;
            const dy = bullet.target.y - bullet.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            // Check if bullet went off screen
            if (bullet.x < -50 || bullet.x > canvas.width + 50 || bullet.y < -50 || bullet.y > canvas.height + 50) {
                bullets.splice(i, 1);
                continue;
            }
            
            if (dist < 10) {
                // Hit target
                const hitX = bullet.target.x;
                const hitY = bullet.target.y;
                const targetStillAlive = zombies.indexOf(bullet.target) !== -1;
                
                // Cannon tower creates explosion
                if (bullet.type === 'cannon') {
                    const splashDamage = bullet.damage * bullet.splashDamage;
                    explosions.push(new Explosion(hitX, hitY, bullet.splashRadius, splashDamage));
                    createParticles(hitX, hitY, '#ff6b35', 25);
                    
                    // Damage all zombies in splash radius (including primary target)
                    const zombiesToCheck = [...zombies]; // Copy array to avoid modification during iteration
                    for (const zombie of zombiesToCheck) {
                        if (zombies.indexOf(zombie) === -1) continue; // Skip if already removed
                        
                        const dx = zombie.x - hitX;
                        const dy = zombie.y - hitY;
                        const splashDist = Math.sqrt(dx * dx + dy * dy);
                        if (splashDist < bullet.splashRadius) {
                            // Primary target gets full damage, others get splash
                            const damage = (zombie === bullet.target) ? bullet.damage : bullet.damage * (1 - splashDist / bullet.splashRadius) * bullet.splashDamage;
                            if (zombie.takeDamage(damage)) {
                                gameState.money += zombie.reward;
                                gameState.score += zombie.reward * 10;
                                checkAchievements(zombie);
                                
                                if (Math.random() < 0.15) {
                                    const types = ['money', 'health', 'speed'];
                                    const type = types[Math.floor(Math.random() * types.length)];
                                    gameState.powerUps.push(new PowerUp(zombie.x, zombie.y, type));
                                }
                                
                                createParticles(zombie.x, zombie.y, zombie.type === 'tank' ? '#8b4513' : zombie.type === 'boss' ? '#8b0000' : '#4a4a4a', 20);
                                floatingTexts.push(new FloatingText(zombie.x, zombie.y - 30, `+$${zombie.reward}`, '#00ff00'));
                                const index = zombies.indexOf(zombie);
                                if (index > -1) zombies.splice(index, 1);
                            }
                        }
                    }
                } else {
                    // Regular bullet - only damage if target still exists
                    if (targetStillAlive && bullet.target.takeDamage(bullet.damage)) {
                        // Zombie killed
                        gameState.money += bullet.target.reward;
                        gameState.score += bullet.target.reward * 10;
                        checkAchievements(bullet.target);
                        
                        // Chance to drop power-up
                        if (Math.random() < 0.15) {
                            const types = ['money', 'health', 'speed'];
                            const type = types[Math.floor(Math.random() * types.length)];
                            gameState.powerUps.push(new PowerUp(bullet.target.x, bullet.target.y, type));
                        }
                        
                        createParticles(bullet.target.x, bullet.target.y, bullet.target.type === 'tank' ? '#8b4513' : bullet.target.type === 'boss' ? '#8b0000' : '#4a4a4a', 20);
                        floatingTexts.push(new FloatingText(bullet.target.x, bullet.target.y - 30, `+$${bullet.target.reward}`, '#00ff00'));
                        const index = zombies.indexOf(bullet.target);
                        if (index > -1) zombies.splice(index, 1);
                    }
                }
                bullets.splice(i, 1);
            } else {
                bullet.x += Math.cos(bullet.angle) * bullet.speed * gameState.gameSpeed;
                bullet.y += Math.sin(bullet.angle) * bullet.speed * gameState.gameSpeed;
            }
        }

        // Update particles (limit to prevent performance issues)
        for (let i = particles.length - 1; i >= 0; i--) {
            if (!particles[i].update() || particles.length > 500) {
                particles.splice(i, 1);
            }
        }
        
        // Limit bullets to prevent performance issues
        if (bullets.length > 200) {
            bullets.splice(0, bullets.length - 200);
        }

        // Update floating texts
        for (let i = floatingTexts.length - 1; i >= 0; i--) {
            if (!floatingTexts[i].update()) {
                floatingTexts.splice(i, 1);
            }
        }

        // Update power-ups
        for (let i = gameState.powerUps.length - 1; i >= 0; i--) {
            const powerUp = gameState.powerUps[i];
            if (!powerUp.update()) {
                gameState.powerUps.splice(i, 1);
                continue;
            }
            
            // Check collection by towers (automatic)
            let collected = false;
            for (const tower of towers) {
                const dx = powerUp.x - tower.x;
                const dy = powerUp.y - tower.y;
                if (Math.sqrt(dx * dx + dy * dy) < 35) {
                    powerUp.collect();
                    gameState.powerUps.splice(i, 1);
                    collected = true;
                    break;
                }
            }
            
            // Also check if clicked (manual collection)
            if (!collected && canvas.mouseX && canvas.mouseY) {
                const dx = powerUp.x - canvas.mouseX;
                const dy = powerUp.y - canvas.mouseY;
                if (Math.sqrt(dx * dx + dy * dy) < powerUp.radius + 10) {
                    // Will be handled in click handler
                }
            }
        }
        
        document.getElementById('zombiesRemaining').textContent = `Zombies: ${zombies.length}`;
    }
    
    // Draw explosions
    explosions.forEach(explosion => explosion.draw());
    
    // Draw particles
    particles.forEach(particle => particle.draw());
    
        // Draw bullets
        bullets.forEach(bullet => {
            const gradient = ctx.createRadialGradient(bullet.x, bullet.y, 0, bullet.x, bullet.y, 7);
            if (bullet.freeze) {
                gradient.addColorStop(0, '#00bfff');
                gradient.addColorStop(1, '#0080ff');
            } else if (bullet.type === 'cannon') {
                gradient.addColorStop(0, '#ff6b35');
                gradient.addColorStop(1, '#ff4500');
            } else {
                gradient.addColorStop(0, '#ffff00');
                gradient.addColorStop(1, '#ff8800');
            }
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(bullet.x, bullet.y, bullet.type === 'cannon' ? 8 : 6, 0, Math.PI * 2);
            ctx.fill();
        });
    
    // Draw power-ups
    gameState.powerUps.forEach(powerUp => powerUp.draw());
    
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
        
        for (const tower of towers) {
            const dx = mx - tower.x;
            const dy = my - tower.y;
            if (Math.sqrt(dx * dx + dy * dy) < 50) {
                valid = false;
                break;
            }
        }

        ctx.strokeStyle = valid ? 'rgba(0, 255, 0, 0.6)' : 'rgba(255, 0, 0, 0.6)';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(mx, my, stats.range, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = stats.color;
        ctx.beginPath();
        ctx.arc(mx, my, 24, 0, Math.PI * 2);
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
    
    // Check power-up collection
    for (let i = gameState.powerUps.length - 1; i >= 0; i--) {
        const powerUp = gameState.powerUps[i];
        const dx = x - powerUp.x;
        const dy = y - powerUp.y;
        if (Math.sqrt(dx * dx + dy * dy) < powerUp.radius) {
            powerUp.collect();
            gameState.powerUps.splice(i, 1);
            return;
        }
    }
    
    if (gameState.placingTower && gameState.selectedTower) {
        const stats = towerTypes[gameState.selectedTower];
        if (gameState.money >= stats.cost) {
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
            
            for (const tower of towers) {
                const dx = x - tower.x;
                const dy = y - tower.y;
                if (Math.sqrt(dx * dx + dy * dy) < 50) {
                    valid = false;
                    break;
                }
            }
            
            // Check if within canvas bounds
            if (x < 30 || x > canvas.width - 30 || y < 30 || y > canvas.height - 30) {
                valid = false;
            }
            
            if (valid) {
                towers.push(new Tower(x, y, gameState.selectedTower));
                gameState.money -= stats.cost;
                gameState.placingTower = false;
                gameState.selectedTower = null;
                document.querySelectorAll('.tower-option').forEach(opt => opt.classList.remove('selected'));
                createParticles(x, y, '#00ff00', 10);
                updateUI();
            } else {
                // Show error feedback
                floatingTexts.push(new FloatingText(x, y, 'Invalid Position!', '#ff0000'));
            }
        }
    } else {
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
    if (gameState.paused) return; // Can't change speed while paused
    gameState.gameSpeed = gameState.gameSpeed === 1 ? 2 : gameState.gameSpeed === 2 ? 3 : 1;
    document.getElementById('speedBtn').textContent = `Speed: ${gameState.gameSpeed}x`;
    floatingTexts.push(new FloatingText(canvas.width / 2, canvas.height / 2, `Speed: ${gameState.gameSpeed}x`, '#00bfff'));
});

document.getElementById('upgradeBtn').addEventListener('click', () => {
    if (gameState.selectedTower && gameState.selectedTower instanceof Tower) {
        if (gameState.selectedTower.upgrade()) {
            // Already shows floating text in upgrade method
        }
    }
});

document.getElementById('sellBtn').addEventListener('click', () => {
    if (gameState.selectedTower && gameState.selectedTower instanceof Tower) {
        const refund = Math.floor(towerTypes[gameState.selectedTower.type].cost * 0.7);
        gameState.money += refund;
        const index = towers.indexOf(gameState.selectedTower);
        if (index > -1) {
            createParticles(gameState.selectedTower.x, gameState.selectedTower.y, '#ff0000', 15);
            towers.splice(index, 1);
        }
        gameState.selectedTower = null;
        updateUI();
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
    const isNewHigh = setHighScore(gameState.score);
    document.getElementById('finalWave').textContent = gameState.wave - 1;
    document.getElementById('finalScore').textContent = gameState.score.toLocaleString();
    if (isNewHigh) {
        document.getElementById('newHighScore').style.display = 'block';
    }
    document.getElementById('gameOver').classList.remove('hidden');
}

function showVictory() {
    const isNewHigh = setHighScore(gameState.score);
    document.getElementById('victoryScore').textContent = gameState.score.toLocaleString();
    if (isNewHigh) {
        document.getElementById('victoryNewHigh').style.display = 'block';
    }
    document.getElementById('victory').classList.remove('hidden');
}

// Prevent context menu on right click (better mobile experience)
canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

// Touch support for mobile
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    // Simulate click
    const clickEvent = new MouseEvent('click', {
        clientX: touch.clientX,
        clientY: touch.clientY,
        bubbles: true
    });
    canvas.dispatchEvent(clickEvent);
});

// Initialize
updateUI();
updateWavePreview();
gameLoop();
