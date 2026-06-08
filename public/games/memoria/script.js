/* ============================================================
   CESE Kids — Jogo da Memória  |  script.js  (versão melhorada)
   ============================================================ */

/* ── Web Audio Engine ─────────────────────────────────────── */
let audioCtx       = null;
let isSoundMuted   = false;
let bgMusicNode    = null;

function getAudioContext() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
}

function playSound(type) {
    if (isSoundMuted) return;
    try {
        const ctx = getAudioContext();
        const now = ctx.currentTime;

        if (type === 'flip') {
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(450, now);
            osc.frequency.exponentialRampToValueAtTime(750, now + 0.08);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(now); osc.stop(now + 0.08);
        }
        else if (type === 'match') {
            // Ascending C-major chime
            [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
                const osc = ctx.createOscillator(), gain = ctx.createGain();
                const t = now + idx * 0.07;
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, t);
                gain.gain.setValueAtTime(0, now);
                gain.gain.linearRampToValueAtTime(0.15, t);
                gain.gain.exponentialRampToValueAtTime(0.01, t + 0.18);
                osc.connect(gain); gain.connect(ctx.destination);
                osc.start(t); osc.stop(t + 0.22);
            });
        }
        else if (type === 'mismatch') {
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            const filter = ctx.createBiquadFilter();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.linearRampToValueAtTime(110, now + 0.22);
            filter.type = 'lowpass'; filter.frequency.value = 260;
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
            osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
            osc.start(now); osc.stop(now + 0.22);
        }
        else if (type === 'victory') {
            const fanfare = [
                { freq: 392.00, delay: 0.00 }, { freq: 523.25, delay: 0.12 },
                { freq: 659.25, delay: 0.24 }, { freq: 783.99, delay: 0.36 },
                { freq: 659.25, delay: 0.52 }, { freq: 783.99, delay: 0.64 }
            ];
            fanfare.forEach(({ freq, delay }, idx) => {
                const osc = ctx.createOscillator(), gain = ctx.createGain();
                const t = now + delay;
                const dur = idx === fanfare.length - 1 ? 0.55 : 0.22;
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, t);
                if (idx === fanfare.length - 1) {
                    const lfo = ctx.createOscillator(), lfoG = ctx.createGain();
                    lfo.frequency.value = 6; lfoG.gain.value = 8;
                    lfo.connect(lfoG); lfoG.connect(osc.frequency);
                    lfo.start(t); lfo.stop(t + dur);
                }
                gain.gain.setValueAtTime(0, now);
                gain.gain.linearRampToValueAtTime(0.12, t);
                gain.gain.exponentialRampToValueAtTime(0.01, t + dur - 0.05);
                osc.connect(gain); gain.connect(ctx.destination);
                osc.start(t); osc.stop(t + dur);
            });
        }
        else if (type === 'start') {
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(330, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.35);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(now); osc.stop(now + 0.35);
        }
    } catch (e) { console.warn('Audio error:', e); }
}

/* Background music — pentatonic children's melody */
function startBackgroundMusic() {
    if (isSoundMuted || bgMusicNode) return;
    try {
        const ctx = getAudioContext();
        const melody = [261.63, 293.66, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66];
        const noteDur = 0.4;
        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(0.07, ctx.currentTime);
        gainNode.connect(ctx.destination);
        bgMusicNode = { gainNode, oscillators: [], intervals: [] };

        function playLoop() {
            const start = ctx.currentTime;
            melody.forEach((freq, i) => {
                const osc = ctx.createOscillator(), noteG = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, start + i * noteDur);
                noteG.gain.setValueAtTime(0, start + i * noteDur);
                noteG.gain.linearRampToValueAtTime(0.20, start + i * noteDur + 0.05);
                noteG.gain.exponentialRampToValueAtTime(0.001, start + i * noteDur + noteDur - 0.02);
                osc.connect(noteG); noteG.connect(gainNode);
                osc.start(start + i * noteDur);
                osc.stop(start + i * noteDur + noteDur);
                bgMusicNode.oscillators.push(osc);
            });
        }
        playLoop();
        const id = setInterval(() => {
            if (ctx.state === 'running' && !isSoundMuted) playLoop();
        }, melody.length * noteDur * 1000);
        bgMusicNode.intervals.push(id);
    } catch (e) { console.warn('BG music error:', e); }
}

function stopBackgroundMusic() {
    if (!bgMusicNode) return;
    try {
        bgMusicNode.intervals.forEach(clearInterval);
        bgMusicNode.oscillators.forEach(o => { try { o.stop(); } catch (_) {} });
        bgMusicNode.gainNode.disconnect();
    } catch (_) {}
    bgMusicNode = null;
}

function toggleSound() {
    isSoundMuted = !isSoundMuted;
    document.querySelectorAll('.sound-btn').forEach(btn => {
        btn.textContent = isSoundMuted ? '🔇 Som: OFF' : '🔊 Som: ON';
        btn.setAttribute('aria-pressed', String(!isSoundMuted));
    });
    if (isSoundMuted) { stopBackgroundMusic(); }
    else if (victoryModal.classList.contains('hidden')) { startBackgroundMusic(); }
}

/* ── DOM references ──────────────────────────────────────── */
const gameBoard      = document.getElementById('game-board');
const movesEl        = document.getElementById('moves');
const matchesEl      = document.getElementById('matches');
const timerEl        = document.getElementById('timer');
const restartBtn     = document.getElementById('restart-btn');
const menuBtn        = document.getElementById('menu-btn');
const startBtn       = document.getElementById('start-btn');
const startModal     = document.getElementById('start-modal');
const victoryModal   = document.getElementById('victory-modal');
const finalMovesEl   = document.getElementById('final-moves');
const finalTimeEl    = document.getElementById('final-time');
const playAgainBtn   = document.getElementById('play-again-btn');

/* ── Game state ──────────────────────────────────────────── */
const allCharacters = [
    'jm-daniel.webp', 'jm-davi.webp', 'jm-ester.webp', 'jm-jose.webp',
    'jm-miria.webp',  'jm-raabe.webp', 'jm-sansao.webp', 'jm-sara.webp'
];

let cards            = [];
let flippedCards     = [];
let matchedPairs     = 0;
let moves            = 0;
let isLocked         = false;
let currentLevel     = 1;
let currentCharacters = [];
let timerInterval    = null;
let timeElapsed      = 0;
let isTimerRunning   = false;
let hintsLeft        = 1;
let toastTimer       = null;

/* ── Helpers ─────────────────────────────────────────────── */
function formatTime(s) {
    return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
}

function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}

/* ── Timer ───────────────────────────────────────────────── */
function startTimer() {
    if (isTimerRunning) return;
    isTimerRunning = true;
    timerInterval = setInterval(() => { timeElapsed++; timerEl.textContent = formatTime(timeElapsed); }, 1000);
}
function stopTimer()  { isTimerRunning = false; clearInterval(timerInterval); }
function resetTimer() { stopTimer(); timeElapsed = 0; timerEl.textContent = '00:00'; }

/* ── Level progress dots ─────────────────────────────────── */
function updateLevelDots(level) {
    const numEl = document.getElementById('level-number');
    if (numEl) numEl.textContent = level;
    document.querySelectorAll('.level-dot').forEach(dot => {
        const dl = parseInt(dot.dataset.level);
        dot.classList.remove('active', 'done');
        if (dl < level) dot.classList.add('done');
        else if (dl === level) dot.classList.add('active');
    });
}

/* ── Hint system ─────────────────────────────────────────── */
function updateHintButton() {
    const btn = document.getElementById('hint-btn');
    const badge = document.getElementById('hint-badge');
    if (btn) btn.disabled = hintsLeft <= 0;
    if (badge) badge.textContent = hintsLeft;
}

function useHint() {
    if (hintsLeft <= 0 || isLocked) return;
    hintsLeft--;
    updateHintButton();

    // Briefly reveal all unmatched, unflipped cards
    const hidden = document.querySelectorAll('.card:not(.matched):not(.flipped)');
    hidden.forEach(c => c.classList.add('flipped'));
    isLocked = true;

    setTimeout(() => {
        hidden.forEach(c => { if (!c.classList.contains('matched')) c.classList.remove('flipped'); });
        isLocked = false;
    }, 1500);
}

/* ── Encouragement toasts ────────────────────────────────── */
const encouragements = [
    { pairs: 1, msg: '🌟 Ótimo começo!'      },
    { pairs: 2, msg: '🎉 Continue assim!'     },
    { pairs: 3, msg: '💪 Você é incrível!'    },
    { pairs: 4, msg: '🚀 Quase lá!'           },
    { pairs: 5, msg: '⚡ Falta pouco!'        },
    { pairs: 6, msg: '🏅 Campeão(ã)!'         },
    { pairs: 7, msg: '🔥 Fenomenal!'          },
];

function showEncouragement(pairs) {
    const entry = encouragements.find(e => e.pairs === pairs);
    if (!entry) return;
    const toast = document.getElementById('encourage-toast');
    if (!toast) return;
    if (toastTimer) clearTimeout(toastTimer);
    toast.textContent = entry.msg;
    toast.classList.add('show');
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
}

/* ── Confetti ────────────────────────────────────────────── */
function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;

    canvas.style.display = 'block';
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx2 = canvas.getContext('2d');

    const COLORS = ['#f97316','#fbbf24','#22c55e','#a5b4fc','#f9a8d4','#38bdf8','#fb7185'];
    const particles = Array.from({ length: 130 }, () => ({
        x:     Math.random() * canvas.width,
        y:     Math.random() * canvas.height - canvas.height * 1.2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size:  Math.random() * 9 + 4,
        speed: Math.random() * 4 + 2.5,
        angle: 0,
        spin:  (Math.random() - 0.5) * 0.13,
        wobble:      Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 0.05 + 0.02,
        isRect: Math.random() > 0.45,
    }));

    let frame = 0;
    function tick() {
        ctx2.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.y += p.speed;
            p.wobble += p.wobbleSpeed;
            p.x += Math.sin(p.wobble) * 2.5;
            p.angle += p.spin;
            const alpha = frame < 160 ? 1 : Math.max(0, 1 - (frame - 160) / 40);
            ctx2.globalAlpha = alpha;
            ctx2.fillStyle = p.color;
            ctx2.save();
            ctx2.translate(p.x, p.y);
            ctx2.rotate(p.angle);
            if (p.isRect) {
                ctx2.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
            } else {
                ctx2.beginPath();
                ctx2.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                ctx2.fill();
            }
            ctx2.restore();
        });
        ctx2.globalAlpha = 1;
        frame++;
        if (frame < 200) requestAnimationFrame(tick);
        else canvas.style.display = 'none';
    }
    tick();
}

/* ── Match sparkle burst ─────────────────────────────────── */
function createMatchSparkles(card) {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    const COLORS = ['#fbbf24','#f97316','#22c55e','#a5b4fc','#ffffff','#f9a8d4'];

    for (let i = 0; i < 10; i++) {
        const el    = document.createElement('div');
        el.className = 'sparkle-particle';
        const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.5;
        const dist  = 45 + Math.random() * 55;
        el.style.left       = cx + 'px';
        el.style.top        = cy + 'px';
        el.style.setProperty('--tx', (Math.cos(angle) * dist) + 'px');
        el.style.setProperty('--ty', (Math.sin(angle) * dist) + 'px');
        const size = 7 + Math.random() * 9;
        el.style.width      = size + 'px';
        el.style.height     = size + 'px';
        el.style.background = COLORS[Math.floor(Math.random() * COLORS.length)];
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 680);
    }
}

/* ── Star rating ─────────────────────────────────────────── */
function calculateStars(moves, pairsCount) {
    const ratio = moves / pairsCount;
    if (ratio <= 1.5) return 3;
    if (ratio <= 2.5) return 2;
    return 1;
}

function showStars(count) {
    ['star-1','star-2','star-3'].forEach((id, i) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.remove('earned');
        if (i < count) setTimeout(() => el.classList.add('earned'), i * 320 + 220);
    });
}

/* ── Stats display ───────────────────────────────────────── */
function updateStatsDisplay() {
    movesEl.textContent  = moves;
    const total = currentCharacters.length || 0;
    matchesEl.textContent = `${matchedPairs} / ${total}`;
}

/* ── Menu ────────────────────────────────────────────────── */
function showMenu() {
    stopTimer();
    startBackgroundMusic();
    startModal.classList.remove('hidden');
    victoryModal.classList.add('hidden');
    gameBoard.innerHTML = '';
    currentLevel = 1;
    updateStatsDisplay();
    resetTimer();
    updateLevelDots(1);
}

/* ── Start level ─────────────────────────────────────────── */
function startLevel(level) {
    currentLevel = level;
    startModal.classList.add('hidden');
    victoryModal.classList.add('hidden');
    playSound('start');

    const pairsCount = [0, 2, 4, 6, 8][level]; // index = level
    gameBoard.className = `game-board grid-level-${level}`;

    const shuffled = [...allCharacters];
    shuffleArray(shuffled);
    currentCharacters = shuffled.slice(0, pairsCount);

    updateLevelDots(level);
    initGame();
}

/* ── Init game ───────────────────────────────────────────── */
function initGame() {
    gameBoard.innerHTML = '';
    cards         = [...currentCharacters, ...currentCharacters];
    flippedCards  = [];
    matchedPairs  = 0;
    moves         = 0;
    isLocked      = false;
    hintsLeft     = 1;

    resetTimer();
    updateStatsDisplay();
    updateHintButton();
    victoryModal.classList.add('hidden');
    startBackgroundMusic();
    shuffleArray(cards);

    cards.forEach((character, index) => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.character = character;
        card.dataset.index     = index;
        card.setAttribute('role',       'button');
        card.setAttribute('tabindex',   '0');
        card.setAttribute('aria-label', 'Carta fechada — clique para virar');

        card.innerHTML = `
            <div class="card-face card-front">
                <img src="images/${character}"
                     alt="${character.split('.')[0].replace('jm-','')}">
            </div>
            <div class="card-face card-back"></div>
        `;

        card.addEventListener('click', flipCard);
        // Keyboard accessibility: Enter or Space flips the card
        card.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipCard.call(card); }
        });

        gameBoard.appendChild(card);
    });
}

/* ── Flip card ───────────────────────────────────────────── */
function flipCard() {
    if (isLocked || this.classList.contains('flipped') || this.classList.contains('matched')) return;

    playSound('flip');
    if (!isTimerRunning) startTimer();

    this.classList.add('flipped');
    this.setAttribute('aria-label', 'Carta aberta');
    flippedCards.push(this);

    if (flippedCards.length === 2) { moves++; updateStatsDisplay(); checkForMatch(); }
}

/* ── Match check ─────────────────────────────────────────── */
function checkForMatch() {
    isLocked = true;
    const [c1, c2] = flippedCards;
    if (c1.dataset.character === c2.dataset.character) disableCards();
    else unflipCards();
}

function disableCards() {
    flippedCards.forEach(card => {
        card.classList.add('matched');
        card.setAttribute('aria-label', 'Par encontrado!');
        createMatchSparkles(card);        // ✨ sparkle burst
    });

    matchedPairs++;
    updateStatsDisplay();
    showEncouragement(matchedPairs);      // 🎉 toast
    resetBoard();
    playSound('match');

    if (matchedPairs === currentCharacters.length) {
        stopTimer();
        setTimeout(showVictory, 650);
    }
}

function unflipCards() {
    playSound('mismatch');
    flippedCards.forEach(card => card.classList.add('wrong'));  // 🔴 red flash
    setTimeout(() => {
        flippedCards.forEach(card => card.classList.remove('flipped', 'wrong'));
        resetBoard();
    }, 700);
}

function resetBoard() { flippedCards = []; isLocked = false; }

/* ── Victory screen ──────────────────────────────────────── */
function showVictory() {
    finalMovesEl.textContent = moves;
    finalTimeEl.textContent  = formatTime(timeElapsed);

    const starsEarned = calculateStars(moves, currentCharacters.length);

    // Save score in local registry
    if (window.ScoresManager) {
        window.ScoresManager.saveScore('memoria', String(currentLevel), {
            moves: moves,
            time: timeElapsed,
            stars: starsEarned
        });
    }

    // Phase label
    const levelTextEl = document.getElementById('victory-level-text');
    if (levelTextEl) levelTextEl.textContent = `Fase ${currentLevel} concluída! 🏆`;

    // Motivational message
    const msgEl = document.getElementById('victory-message');
    if (msgEl) {
        const msgs = {
            1: 'Bom trabalho! Continue praticando! 💪',
            2: 'Muito bem! Você está indo ótimo! ✨',
            3: 'Perfeito! Você é um verdadeiro campeão! 🏆',
        };
        msgEl.textContent = msgs[starsEarned];
    }

    showStars(starsEarned);                       // ⭐ animate stars

    playAgainBtn.textContent = currentLevel < 4
        ? '▶ Próxima Fase'
        : '🔄 Jogar Novamente';

    victoryModal.classList.remove('hidden');
    stopBackgroundMusic();
    playSound('victory');
    setTimeout(launchConfetti, 380);              // 🎊 confetti
}

function handlePlayAgain() {
    if (currentLevel < 4) startLevel(currentLevel + 1);
    else showMenu();
}

/* ── Carousel ────────────────────────────────────────────── */
function populateCarousel() {
    const track = document.getElementById('carousel-track');
    if (!track) return;
    // duplicate for seamless infinite scroll
    const items = [...allCharacters, ...allCharacters];
    track.innerHTML = items.map(char => {
        const name = char.split('.')[0].replace('jm-', '');
        const cap  = name.charAt(0).toUpperCase() + name.slice(1);
        return `<div class="carousel-card"><img src="images/${char}" alt="${cap}"></div>`;
    }).join('');
}

/* ── Event listeners ─────────────────────────────────────── */
startBtn.addEventListener('click', () => startLevel(1));
menuBtn.addEventListener('click', showMenu);
restartBtn.addEventListener('click', initGame);
playAgainBtn.addEventListener('click', handlePlayAgain);

const soundBtnEl = document.getElementById('sound-btn');
if (soundBtnEl) soundBtnEl.addEventListener('click', toggleSound);

const hintBtnEl = document.getElementById('hint-btn');
if (hintBtnEl) hintBtnEl.addEventListener('click', useHint);

const backToMenuBtn = document.getElementById('back-to-menu-btn');
if (backToMenuBtn) backToMenuBtn.addEventListener('click', showMenu);

/* ── Bootstrap ───────────────────────────────────────────── */
showMenu();
populateCarousel();

// Unlock AudioContext on first user gesture (browser autoplay policy)
document.addEventListener('click', () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    const resume = () => {
        if (!isSoundMuted && !bgMusicNode && victoryModal.classList.contains('hidden')) {
            startBackgroundMusic();
        }
    };
    if (ctx.state === 'suspended') ctx.resume().then(resume);
    else resume();
}, { once: true });
