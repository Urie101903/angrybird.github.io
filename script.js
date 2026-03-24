const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');

// Game state
let gameRunning = true;
let score = 0;

// Bird object - EASIER SETTINGS
const bird = {
    x: 80,
    y: canvas.height / 2,
    width: 34,
    height: 24,
    velocity: 0,
    gravity: 0.4,        // Reduced from 0.5
    jumpPower: -7,      // Stronger jump from -10
    color: '#FFD700'
};

// Pipes array
let pipes = [];
const pipeWidth = 52;
const pipeGap = 170;     // Increased from 150 (bigger gap!)
let pipeSpeed = 1.8;     // Slower start from 2.0

// Add initial pipes
function addPipe() {
    const minHeight = 60;        // Higher minimum
    const maxHeight = canvas.height - pipeGap - minHeight;
    const topHeight = minHeight + Math.random() * (maxHeight - minHeight);
    
    pipes.push({
        x: canvas.width,
        topHeight: topHeight,
        bottomY: topHeight + pipeGap,
        bottomHeight: canvas.height - (topHeight + pipeGap),
        passed: false
    });
}

// Collision detection - MORE FORGIVING
function checkCollision() {
    for (let pipe of pipes) {
        // Slightly larger collision buffer
        if (bird.x < pipe.x + pipeWidth + 2 &&
            bird.x + bird.width - 2 > pipe.x &&
            (bird.y < pipe.topHeight || 
             bird.y + bird.height > pipe.bottomY)) {
            return true;
        }
    }
    
    // Higher ground ceiling (forgiving)
    if (bird.y + bird.height > canvas.height - 10 || bird.y < -10) {
        return true;
    }
    
    return false;
}

// Update game speed based on score - MUCH SLOWER PROGRESSION
function updateGameSpeed() {
    pipeSpeed = 1.8 + (score * 0.05);  // Half the speed increase (0.05 vs 0.1)
    bird.gravity = 0.4 + (score * 0.002); // Much smaller gravity increase
}

// Update game logic
function update() {
    if (!gameRunning) return;

    // Bird physics
    bird.velocity += bird.gravity;
    bird.y += bird.velocity;

    // Update pipes
    for (let i = pipes.length - 1; i >= 0; i--) {
        pipes[i].x -= pipeSpeed;

        // Score when passing pipe
        if (!pipes[i].passed && pipes[i].x + pipeWidth < bird.x) {
            pipes[i].passed = true;
            score++;
            scoreElement.textContent = score;
            updateGameSpeed();
        }

        // Remove off-screen pipes
        if (pipes[i].x + pipeWidth < 0) {
            pipes.splice(i, 1);
        }
    }

    // Add new pipes - more spacing
    if (pipes.length === 0 || pipes[pipes.length - 1].x < canvas.width - 300) {
        addPipe();
    }

    // Check collisions
    if (checkCollision()) {
        gameRunning = false;
        finalScoreElement.textContent = score;
        gameOverElement.style.display = 'block';
    }
}

// Render everything
function render() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw clouds (moving background)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let i = 0; i < 3; i++) {
        const cloudX = (canvas.width * i * 0.3 - Date.now() * 0.1) % (canvas.width * 1.3);
        ctx.beginPath();
        ctx.arc(cloudX + 50, 80 + i * 20, 25, 0, Math.PI * 2);
        ctx.arc(cloudX + 75, 80 + i * 20, 35, 0, Math.PI * 2);
        ctx.arc(cloudX + 100, 80 + i * 20, 25, 0, Math.PI * 2);
        ctx.fill();
    }

    // Draw bird (simple floppy disk style)
    ctx.save();
    ctx.translate(bird.x + bird.width/2, bird.y + bird.height/2);
    
    // Bird body (floppy disk)
    ctx.fillStyle = bird.color;
    ctx.fillRect(-bird.width/2 + 2, -bird.height/2 + 2, bird.width - 4, bird.height - 4);
    
    // Floppy disk details
    ctx.fillStyle = '#DAA520';
    ctx.fillRect(-bird.width/2 + 8, -bird.height/2 + 8, bird.width - 16, 6);
    ctx.fillRect(-bird.width/2 + 8, bird.height/2 - 14, 6, bird.height - 22);
    
    // Wing
    ctx.fillStyle = '#B8860B';
    ctx.beginPath();
    ctx.moveTo(-bird.width/2 + 10, 0);
    ctx.lineTo(-bird.width/2 + 5, bird.height/4);
    ctx.lineTo(-bird.width/2 + 15, bird.height/4);
    ctx.fill();
    
    ctx.restore();

    // Draw pipes
    ctx.fillStyle = '#228B22';
    ctx.strokeStyle = '#006400';
    ctx.lineWidth = 4;
    
    for (let pipe of pipes) {
        // Top pipe
        ctx.fillRect(pipe.x, 0, pipeWidth, pipe.topHeight);
        ctx.strokeRect(pipe.x, 0, pipeWidth, pipe.topHeight);
        
        // Bottom pipe
        ctx.fillRect(pipe.x, pipe.bottomY, pipeWidth, pipe.bottomHeight);
        ctx.strokeRect(pipe.x, pipe.bottomY, pipeWidth, pipe.bottomHeight);
        
        // Pipe caps
        ctx.fillRect(pipe.x - 5, pipe.topHeight - 25, pipeWidth + 10, 25);
        ctx.strokeRect(pipe.x - 5, pipe.topHeight - 25, pipeWidth + 10, 25);
        ctx.fillRect(pipe.x - 5, pipe.bottomY, pipeWidth + 10, 25);
        ctx.strokeRect(pipe.x - 5, pipe.bottomY, pipeWidth + 10, 25);
    }

    // Draw ground
    const groundHeight = 30;
    const gradient = ctx.createLinearGradient(0, canvas.height - groundHeight, 0, canvas.height);
    gradient.addColorStop(0, '#DEB887');
    gradient.addColorStop(0.5, '#CD853F');
    gradient.addColorStop(1, '#8B4513');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, canvas.height - groundHeight, canvas.width, groundHeight);
    
    // Add ground texture lines
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2;
    for (let i = 0; i < canvas.width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, canvas.height - groundHeight);
        ctx.lineTo(i + 10, canvas.height);
        ctx.stroke();
    }
}

// Game loop
function gameLoop() {
    update();
    render();
    requestAnimationFrame(gameLoop);
}

// Input handling
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && gameRunning) {
        e.preventDefault();
        bird.velocity = bird.jumpPower;
    }
});

canvas.addEventListener('click', () => {
    if (gameRunning) {
        bird.velocity = bird.jumpPower;
    }
});

// Restart game
function restartGame() {
    gameRunning = true;
    score = 0;
    bird.y = canvas.height / 2;
    bird.velocity = 0;
    pipes = [];
    pipeSpeed = 1.8;
    bird.gravity = 0.4;
    scoreElement.textContent = score;
    gameOverElement.style.display = 'none';
    addPipe();
}

// Start game
addPipe();
gameLoop();
