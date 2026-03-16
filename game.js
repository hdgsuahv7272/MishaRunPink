// ==================== АУДИО ====================
const deathSound = document.getElementById('deathSound');
const wheelSound = document.getElementById('wheelSound');
const coinSound = document.getElementById('coinSound');

let soundEnabled = true;

function toggleSound() {
soundEnabled = !soundEnabled;
const btn = document.getElementById('sound-toggle');
btn.textContent = soundEnabled ? '🔊 Звук вкл' : '🔇 Звук выкл';
}

function playSound(audioElement) {
if (!soundEnabled) return;
audioElement.currentTime = 0;
audioElement.play().catch(e => console.log('Не удалось воспроизвести звук'));
}

window.toggleSound = toggleSound;

// ==================== МОНЕТКИ И РЕКОРД ====================
let coins = 0;
let currentRecord = 0;
let unlockedChars = [true, false, false];

function updateCoinDisplay() {
const coinElements = document.querySelectorAll('#coin-count, #coins-display, #final-coins');
coinElements.forEach(el => {
if (el) el.textContent = coins;
});
}

function updateRecordDisplay() {
document.getElementById('menu-record').textContent = currentRecord;
document.getElementById('gameover-record').textContent = currentRecord;
}

function addCoin() {
coins++;
playSound(coinSound);
updateCoinDisplay();
}

function checkAndSetRecord(score) {
if (score > currentRecord) {
currentRecord = score;
updateRecordDisplay();
}
}

// ==================== УПРАВЛЕНИЕ ЭКРАНАМИ ====================
let currentScreen = 'menu-screen';

function showScreen(screenId) {
currentScreen = screenId;

document.getElementById('menu-screen').style.display = 'none';
document.getElementById('character-picker').style.display = 'none';
document.getElementById('wheel-screen').style.display = 'none';
document.getElementById('gameCanvas').style.display = 'none';
document.getElementById('gameover-screen').style.display = 'none';
document.getElementById('mobile-controls').style.display = 'none';

if (screenId === 'game-screen') {
document.getElementById('gameCanvas').style.display = 'block';
document.getElementById('mobile-controls').style.display = 'flex';
startGame();
} else if (screenId === 'gameover-screen') {
document.getElementById(screenId).style.display = 'block';
document.getElementById('final-score').textContent = score;
document.getElementById('final-coins').textContent = coins;
} else if (screenId === 'wheel-screen') {
document.getElementById(screenId).style.display = 'block';
drawWheel();
updateCoinDisplay();
updateSpinButtonState();
} else {
document.getElementById(screenId).style.display = 'block';
updateCoinDisplay();
updateRecordDisplay();
updateCharacterDisplay();
}
}

function playGame() {
showScreen('game-screen');
}

window.playGame = playGame;
window.showScreen = showScreen;

// ==================== ПЕРСОНАЖИ ====================
function updateCharacterDisplay() {
const char2 = document.getElementById('char2');
const char3 = document.getElementById('char3');
const char2Text = document.getElementById('char2-text');
const char3Text = document.getElementById('char3-text');

if (unlockedChars[1]) {
char2.style.opacity = '1';
char2Text.innerHTML = 'Мишаня в шапочке 🧢';
} else {
char2.style.opacity = '0.7';
char2Text.innerHTML = 'Мишаня в шапочке 🔒';
}

if (unlockedChars[2]) {
char3.style.opacity = '1';
char3Text.innerHTML = 'Мишаня вампир 🧛';
} else {
char3.style.opacity = '0.7';
char3Text.innerHTML = 'Мишаня вампир 🔒';
}
}

let selectedCharacter = 1;
let playerImage = new Image();

function trySelectCharacter(num) {
if (unlockedChars[num-1]) {
selectCharacter(num);
} else {
alert('❌ Этот Мишаня еще не открыт! Крути колесо!');
}
}

function selectCharacter(num) {
selectedCharacter = num;
playerImage.src = `img/mishanya${num}.png`;

let names = ['Мишаня в очках', 'Мишаня в шапочке', 'Мишаня вампир'];
alert(`✅ Выбран ${names[num-1]}!`);
showScreen('menu-screen');
}

playerImage.src = 'img/mishanya1.png';

window.selectCharacter = selectCharacter;
window.trySelectCharacter = trySelectCharacter;

// ==================== КОЛЕСО ====================
const wheelCanvas = document.getElementById('wheelCanvas');
const wheelCtx = wheelCanvas.getContext('2d');
const prizeMessage = document.getElementById('prizeMessage');

let wheelSpinning = false;
let wheelRotation = 0;

function getCurrentPrizes() {
let prizes = [];
if (!unlockedChars[1]) prizes.push('Мишаня в шапочке');
if (!unlockedChars[2]) prizes.push('Мишаня вампир');
while (prizes.length < 3) prizes.push('🔴 Пусто');
return prizes;
}

function drawWheel() {
const centerX = 150;
const centerY = 150;
const radius = 140;

wheelCtx.clearRect(0, 0, 300, 300);
const prizes = getCurrentPrizes();
const angleStep = 360 / prizes.length;

for (let i = 0; i < prizes.length; i++) {
const angle = (i * angleStep + wheelRotation) * Math.PI / 180;

wheelCtx.fillStyle = prizes[i] === '🔴 Пусто' ? '#ff4444' :
prizes[i] === 'Мишаня в шапочке' ? '#ffb6c1' : '#ff69b4';

wheelCtx.beginPath();
wheelCtx.moveTo(centerX, centerY);
wheelCtx.arc(centerX, centerY, radius, angle, angle + angleStep * Math.PI / 180);
wheelCtx.closePath();
wheelCtx.fill();

wheelCtx.fillStyle = 'white';
wheelCtx.font = 'bold 10px Arial';
wheelCtx.save();
wheelCtx.translate(
centerX + Math.cos(angle + angleStep/2 * Math.PI/180) * 100,
centerY + Math.sin(angle + angleStep/2 * Math.PI/180) * 100
);
wheelCtx.rotate(angle + angleStep/2 * Math.PI/180);

if (prizes[i] === '🔴 Пусто') {
wheelCtx.fillStyle = '#ff0000';
wheelCtx.fillRect(-15, -15, 30, 30);
} else {
wheelCtx.fillStyle = 'white';
wheelCtx.fillText(prizes[i] === 'Мишаня в шапочке' ? 'ШАПКА' : 'ВАМПИР', -25, -5);
}
wheelCtx.restore();
}

wheelCtx.fillStyle = '#ff1493';
wheelCtx.beginPath();
wheelCtx.moveTo(150, 20);
wheelCtx.lineTo(140, 0);
wheelCtx.lineTo(160, 0);
wheelCtx.closePath();
wheelCtx.fill();
}

function updateSpinButtonState() {
const spinBtn = document.getElementById('spinBtn');
if (spinBtn) {
spinBtn.disabled = coins < 5 || wheelSpinning;
spinBtn.textContent = coins < 5 ? '🎲 НУЖНО 5💰' : '🎲 КРУТИТЬ (5💰)';
}
}

function spinWheel() {
if (coins < 5 || wheelSpinning) return;

coins -= 5;
updateCoinDisplay();
updateSpinButtonState();
playSound(wheelSound);

wheelSpinning = true;
document.getElementById('spinBtn').disabled = true;

const spinTime = 2000;
const startRotation = wheelRotation;
const spinRotations = 360 * 5;
const startTime = Date.now();

function animateSpin() {
const elapsed = Date.now() - startTime;
const progress = Math.min(elapsed / spinTime, 1);
wheelRotation = (startRotation + spinRotations * progress) % 360;
drawWheel();

if (progress < 1) {
requestAnimationFrame(animateSpin);
} else {
wheelSpinning = false;
const prizes = getCurrentPrizes();
const angleStep = 360 / prizes.length;
const sector = Math.floor((wheelRotation + angleStep/2) / angleStep) % prizes.length;
const prize = prizes[sector];

if (prize === 'Мишаня в шапочке') {
unlockedChars[1] = true;
prizeMessage.textContent = '🎉 ТЫ ОТКРЫЛ МИШАНЮ В ШАПОЧКЕ!';
} else if (prize === 'Мишаня вампир') {
unlockedChars[2] = true;
prizeMessage.textContent = '🧛 ТЫ ОТКРЫЛ МИШАНЮ ВАМПИРА!';
} else {
prizeMessage.textContent = '🔴 Красный квадрат... Пусто!';
}

drawWheel();
updateCharacterDisplay();
updateSpinButtonState();
}
}

requestAnimationFrame(animateSpin);
}

// ==================== ИГРА ====================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameRunning = false;
let gameLoop = null;
let score = 0;

let player = {
x: 100,
y: 200,
width: 40,
height: 40,
vy: 0,
gravity: 0.5,
jumpPower: -10,
grounded: true
};

let obstacle = {
x: 800,
y: 210,
width: 20,
height: 30,
speed: 5
};

function resetGame() {
player.y = 200;
player.vy = 0;
player.grounded = true;
obstacle.x = 800;
score = 0;
gameRunning = true;
}

function startGame() {
resetGame();
if (gameLoop) clearInterval(gameLoop);
gameLoop = setInterval(update, 20);
}

function update() {
if (!gameRunning) return;

player.vy += player.gravity;
player.y += player.vy;

if (player.y > 200) {
player.y = 200;
player.vy = 0;
player.grounded = true;
}

obstacle.x -= obstacle.speed;

if (obstacle.x < -50) {
obstacle.x = 850;
score++;
addCoin();
}

if (obstacle.x < player.x + player.width &&
obstacle.x + obstacle.width > player.x &&
obstacle.y < player.y + player.height &&
obstacle.y + obstacle.height > player.y) {
gameOver();
}

draw();
}

function draw() {
ctx.clearRect(0, 0, 800, 300);

ctx.fillStyle = '#fff0f5';
ctx.fillRect(0, 240, 800, 60);

if (playerImage.complete && playerImage.src !== '') {
ctx.drawImage(playerImage, player.x, player.y, player.width, player.height);
} else {
ctx.fillStyle = '#ff69b4';
ctx.fillRect(player.x, player.y, player.width, player.height);
}

ctx.fillStyle = '#ff1493';
ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);

ctx.fillStyle = '#ff69b4';
ctx.fillRect(obstacle.x - 5, obstacle.y + 5, 5, 5);
ctx.fillRect(obstacle.x + obstacle.width, obstacle.y + 15, 5, 5);

ctx.fillStyle = '#ff69b4';
ctx.font = '20px Arial';
ctx.fillText('Счет: ' + score, 20, 30);
ctx.fillText('💰 ' + coins, 20, 60);
}

function gameOver() {
gameRunning = false;
clearInterval(gameLoop);
playSound(deathSound);
checkAndSetRecord(score);
document.getElementById('final-score').textContent = score;
document.getElementById('final-coins').textContent = coins;
document.getElementById('gameover-record').textContent = currentRecord;
showScreen('gameover-screen');
}

// ==================== УПРАВЛЕНИЕ ====================
function jump() {
if (gameRunning && player.grounded) {
player.vy = player.jumpPower;
player.grounded = false;
}
}

// Клавиша пробел
document.addEventListener('keydown', function(e) {
if (e.code === 'Space' && gameRunning) {
jump();
e.preventDefault();
}
});

// Мобильная кнопка
function mobileJump() {
jump();
}

window.mobileJump = mobileJump;

// Тап по экрану
canvas.addEventListener('touchstart', function(e) {
e.preventDefault();
jump();
});

// ==================== НАВИГАЦИЯ ====================
function restartGame() {
showScreen('game-screen');
}

function goToMainMenu() {
showScreen('menu-screen');
}

window.restartGame = restartGame;
window.goToMainMenu = goToMainMenu;

// Инициализация
updateCharacterDisplay();
updateCoinDisplay();
drawWheel();
