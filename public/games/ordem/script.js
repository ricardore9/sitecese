/* ============================================================
   CESE Kids — Ordem Cronológica  |  script.js
   ============================================================ */

/* ── Histórias Bíblicas Cronológicas (Antigo Testamento) ── */
const STORY_SETS = [
    {
        id: 'ot-origins',
        title: 'Origens e Libertação do Povo de Deus',
        description: 'Organize estes heróis da fé desde a época das promessas de Abraão até a conquista da Terra Prometida.',
        correctOrder: ['sara', 'jose', 'miria', 'raabe'],
        cards: {
            sara: {
                id: 'sara',
                name: 'Sara',
                description: 'Esposa de Abraão e mãe de Isaque. Deus realizou a promessa da aliança nela.',
                img: '../img/jm-sara.webp'
            },
            jose: {
                id: 'jose',
                name: 'José do Egito',
                description: 'Vendido como escravo pelos irmãos, tornou-se governador e salvou seu povo da fome.',
                img: '../img/jm-jose.webp'
            },
            miria: {
                id: 'miria',
                name: 'Miriã',
                description: 'Irmã de Moisés. Liderou o povo em louvor cantando e dançando no Mar Vermelho.',
                img: '../img/jm-miria.webp'
            },
            raabe: {
                id: 'raabe',
                name: 'Raabe',
                description: 'Acolheu os espiões em Jericó por fé e protegeu toda a sua família na queda das muralhas.',
                img: '../img/jm-raabe.webp'
            }
        }
    },
    {
        id: 'ot-kings-prophets',
        title: 'Reis e Profetas de Israel',
        description: 'Organize estes importantes líderes, guerreiros e profetas ao longo da história de Israel.',
        correctOrder: ['sansao', 'davi', 'daniel', 'ester'],
        cards: {
            sansao: {
                id: 'sansao',
                name: 'Sansão',
                description: 'Um juiz de Israel com uma força incrível dada por Deus para libertar o povo.',
                img: '../img/jm-sansao.webp'
            },
            davi: {
                id: 'davi',
                name: 'Rei Davi',
                description: 'Pastor de ovelhas que derrotou o gigante Golias e se tornou o maior rei de Israel.',
                img: '../img/jm-davi.webp'
            },
            daniel: {
                id: 'daniel',
                name: 'Daniel',
                description: 'Jovem profeta levado para a Babilônia. Por causa de sua fé, foi salvo da cova dos leões.',
                img: '../img/jm-daniel.webp'
            },
            ester: {
                id: 'ester',
                name: 'Rainha Ester',
                description: 'Moça judia coroada rainha da Pérsia que agiu com coragem para salvar o povo judeu.',
                img: '../img/jm-ester.webp'
            }
        }
    }
];

/* ── Audio ── */
let audioCtx = null;
let isSoundMuted = false;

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
        if (type === 'click') {
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(580, now);
            osc.frequency.exponentialRampToValueAtTime(750, now + .08);
            gain.gain.setValueAtTime(.06, now);
            gain.gain.exponentialRampToValueAtTime(.005, now + .08);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(now); osc.stop(now + .08);
        } else if (type === 'correct') {
            [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
                const o = ctx.createOscillator(), g = ctx.createGain();
                const t = now + i * .07;
                o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
                g.gain.setValueAtTime(0, now);
                g.gain.linearRampToValueAtTime(.15, t);
                g.gain.exponentialRampToValueAtTime(.01, t + .25);
                o.connect(g); g.connect(ctx.destination);
                o.start(t); o.stop(t + .3);
            });
        } else if (type === 'wrong') {
            const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
            o.type = 'sawtooth';
            o.frequency.setValueAtTime(180, now);
            o.frequency.linearRampToValueAtTime(90, now + .3);
            f.type = 'lowpass'; f.frequency.value = 260;
            g.gain.setValueAtTime(.08, now);
            g.gain.exponentialRampToValueAtTime(.01, now + .3);
            o.connect(f); f.connect(g); g.connect(ctx.destination);
            o.start(now); o.stop(now + .3);
        } else if (type === 'victory') {
            [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((f, i) => {
                const o = ctx.createOscillator(), g = ctx.createGain();
                const t = now + i * .09;
                o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
                g.gain.setValueAtTime(0, now);
                g.gain.linearRampToValueAtTime(.18, t);
                g.gain.exponentialRampToValueAtTime(.01, t + .35);
                o.connect(g); g.connect(ctx.destination);
                o.start(t); o.stop(t + .4);
            });
        }
    } catch (e) { /* noop */ }
}

/* ── Confetti ── */
const confettiCanvas = document.getElementById('confetti-canvas');
const ctx2d = confettiCanvas.getContext('2d');
let confettiParticles = [], confettiRAF = null;

function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeConfetti);
resizeConfetti();

function launchConfetti() {
    confettiCanvas.style.display = 'block';
    confettiParticles = [];
    const colors = ['#f97316','#fbbf24','#22c55e','#818cf8','#ef4444','#ec4899'];
    for (let i = 0; i < 130; i++) {
        confettiParticles.push({
            x: Math.random() * confettiCanvas.width,
            y: -20 - Math.random() * confettiCanvas.height * .3,
            vx: (Math.random() - .5) * 6,
            vy: 2 + Math.random() * 4,
            size: 5 + Math.random() * 6,
            color: colors[Math.floor(Math.random() * colors.length)],
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - .5) * .2
        });
    }
    cancelAnimationFrame(confettiRAF);
    const start = performance.now();
    function tick(now) {
        ctx2d.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        confettiParticles.forEach(p => {
            p.x += p.vx; p.y += p.vy; p.vy += .08; p.rot += p.vrot;
            ctx2d.save();
            ctx2d.translate(p.x, p.y); ctx2d.rotate(p.rot);
            ctx2d.fillStyle = p.color;
            ctx2d.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * .6);
            ctx2d.restore();
        });
        if (now - start < 2800) {
            confettiRAF = requestAnimationFrame(tick);
        } else {
            ctx2d.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
            confettiCanvas.style.display = 'none';
        }
    }
    confettiRAF = requestAnimationFrame(tick);
}

/* ── Toast ── */
const toast = document.getElementById('encourage-toast');
let toastTimer = null;
function showToast(msg, isError = false) {
    toast.textContent = msg;
    toast.classList.toggle('error', isError);
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}

/* ── Game State ── */
const state = {
    score: 0,
    round: 1,
    moves: 0,
    currentSetIndex: 0,
    currentOrder: [], // Lista de strings (IDs dos cards) na ordem que estão na tela
    selectedCardIndex: null, // Índice da carta selecionada para swap
    answered: false
};

const POINTS_BY_MOVES = { 1: 50, 2: 40, 3: 30, 4: 20 };

/* ── DOM Elements ── */
const scoreEl = document.getElementById('score');
const roundEl = document.getElementById('round');
const movesEl = document.getElementById('moves');
const instructionTextEl = document.getElementById('instruction-text');
const orderBoardEl = document.getElementById('order-board');
const verifyBtn = document.getElementById('verify-btn');
const restartBtn = document.getElementById('restart-btn');
const soundBtn = document.getElementById('sound-btn');
const startModal = document.getElementById('start-modal');
const startBtn = document.getElementById('start-btn');
const resultModal = document.getElementById('result-modal');
const resultTitle = document.getElementById('result-modal-title');
const resultMessage = document.getElementById('result-message');
const resultMoves = document.getElementById('result-moves');
const resultPoints = document.getElementById('result-points');
const nextRoundBtn = document.getElementById('next-round-btn');

/* ── Helpers ── */
function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function updateStats() {
    scoreEl.textContent = state.score;
    roundEl.textContent = state.round;
    movesEl.textContent = state.moves;
}

function selectSet(index) {
    state.currentSetIndex = index % STORY_SETS.length;
    const currentSet = STORY_SETS[state.currentSetIndex];
    instructionTextEl.innerHTML = `<strong>${currentSet.title}</strong>: ${currentSet.description}`;
    
    // Garantir que a ordem inicial gerada seja embaralhada e diferente da ordem correta
    let shuffled;
    do {
        shuffled = shuffle(currentSet.correctOrder);
    } while (isCorrect(shuffled));
    
    state.currentOrder = shuffled;
    state.selectedCardIndex = null;
    state.answered = false;
    state.moves = 0;
    
    renderBoard();
    updateStats();
}

function isCorrect(orderArray) {
    const correct = STORY_SETS[state.currentSetIndex].correctOrder;
    return orderArray.every((id, idx) => id === correct[idx]);
}

function swapCards(idx1, idx2) {
    if (state.answered) return;
    
    const temp = state.currentOrder[idx1];
    state.currentOrder[idx1] = state.currentOrder[idx2];
    state.currentOrder[idx2] = temp;
    
    playSound('click');
    renderBoard();
}

function renderBoard() {
    orderBoardEl.innerHTML = '';
    const currentSet = STORY_SETS[state.currentSetIndex];
    
    state.currentOrder.forEach((cardId, idx) => {
        const cardData = currentSet.cards[cardId];
        
        // Elementos do container do Card + controles
        const container = document.createElement('div');
        container.className = 'order-card-container';
        
        // Elemento do card principal
        const card = document.createElement('div');
        card.className = 'order-card';
        if (state.selectedCardIndex === idx) {
            card.classList.add('selected');
        }
        if (state.answered) {
            card.classList.add('correct');
        }
        
        card.innerHTML = `
            <img src="${cardData.img}" alt="${cardData.name}" loading="lazy">
            <div class="card-banner">
                <h3>${cardData.name}</h3>
                <p>${cardData.description}</p>
            </div>
        `;
        
        // Click handler para o card (seleção e troca)
        card.addEventListener('click', () => {
            if (state.answered) return;
            if (state.selectedCardIndex === null) {
                state.selectedCardIndex = idx;
                playSound('click');
                renderBoard();
            } else if (state.selectedCardIndex === idx) {
                state.selectedCardIndex = null;
                playSound('click');
                renderBoard();
            } else {
                swapCards(state.selectedCardIndex, idx);
            }
        });
        
        // Elemento da barra de controles inferiores (setas de ordenação + número de posição)
        const controls = document.createElement('div');
        controls.className = 'card-controls';
        
        const leftBtn = document.createElement('button');
        leftBtn.className = 'arrow-btn left';
        leftBtn.disabled = idx === 0 || state.answered;
        leftBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            swapCards(idx, idx - 1);
        });
        
        const positionBadge = document.createElement('span');
        positionBadge.className = 'position-badge';
        positionBadge.textContent = `${idx + 1}º`;
        
        const rightBtn = document.createElement('button');
        rightBtn.className = 'arrow-btn right';
        rightBtn.disabled = idx === 3 || state.answered;
        rightBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            swapCards(idx, idx + 1);
        });
        
        controls.appendChild(leftBtn);
        controls.appendChild(positionBadge);
        controls.appendChild(rightBtn);
        
        container.appendChild(card);
        container.appendChild(controls);
        orderBoardEl.appendChild(container);
    });
}

function handleVerify() {
    if (state.answered) return;
    
    state.moves++;
    updateStats();
    
    if (isCorrect(state.currentOrder)) {
        state.answered = true;
        renderBoard(); // atualiza para estado .correct nos cards
        
        // Determina pontuação ganha
        const earned = POINTS_BY_MOVES[state.moves] || 10;
        state.score += earned;
        
        playSound('correct');
        launchConfetti();
        showToast('🎉 Parabéns! Ordem correta!');
        updateStats();
        
        setTimeout(() => showResult(true, earned), 1100);
    } else {
        // Balança os cards sinalizando erro
        document.querySelectorAll('.order-card').forEach(card => {
            card.classList.add('wrong');
            setTimeout(() => card.classList.remove('wrong'), 500);
        });
        playSound('wrong');
        showToast('Ainda não está correto. Tente reordenar!', true);
    }
}

function showResult(correct, earned) {
    resultMoves.textContent = state.moves;
    resultPoints.textContent = `+${earned}`;
    
    if (correct) {
        resultTitle.textContent = '🎉 Muito Bem! 🎉';
        const messages = {
            1: 'Sensacional! Acertou de primeira na ordem certa! 🌟',
            2: 'Excelente! Duas tentativas e acertou! ✨',
            3: 'Muito bom! Você conhece muito bem a história bíblica! 👏',
            4: 'Legal! Parabéns por organizar corretamente! 💪'
        };
        resultMessage.textContent = messages[state.moves] || 'Parabéns pela vitória!';
        
        // Cálculo de estrelas com base nas tentativas
        const stars = state.moves <= 1 ? 3 : state.moves <= 2 ? 2 : 1;
        ['r-star-1','r-star-2','r-star-3'].forEach((id, i) => {
            document.getElementById(id).classList.toggle('earned', i < stars);
        });
        
        // Save score in local registry
        if (window.ScoresManager) {
            window.ScoresManager.saveScore('ordem', null, {
                score: state.score,
                round: state.round
            });
        }
        
        playSound('victory');
    }
    resultModal.classList.remove('hidden');
}

function startNewGame() {
    state.score = 0;
    state.round = 1;
    selectSet(0);
}

/* ── Event Listeners ── */
verifyBtn.addEventListener('click', handleVerify);

restartBtn.addEventListener('click', () => {
    startNewGame();
    showToast('Jogo reiniciado!');
});

soundBtn.addEventListener('click', () => {
    isSoundMuted = !isSoundMuted;
    soundBtn.textContent = isSoundMuted ? '🔇 Som: OFF' : '🔊 Som: ON';
});

startBtn.addEventListener('click', () => {
    startModal.classList.add('hidden');
    getAudioContext(); // destrava audio context no mobile
    startNewGame();
});

nextRoundBtn.addEventListener('click', () => {
    resultModal.classList.add('hidden');
    state.round++;
    selectSet(state.round - 1);
});
