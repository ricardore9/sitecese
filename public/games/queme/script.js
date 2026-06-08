/* ============================================================
   CESE Kids — Quem é Quem?  |  script.js
   ============================================================ */

/* ── Personagens + dicas (ordem: mais difícil → mais fácil) ── */
const CHARACTERS = [
    {
        id: 'daniel',
        name: 'Daniel',
        subtitle: 'Na cova dos leões',
        img: '../img/jm-daniel.webp',
        clues: [
            'Sou um jovem que foi levado prisioneiro para um reino muito poderoso.',
            'Eu interpretava sonhos para o rei e nunca deixava de orar três vezes por dia.',
            'Por causa da minha fé, fui jogado num lugar muito perigoso, cheio de feras.',
            'Deus enviou um anjo que fechou a boca dos animais e eu saí sem nenhum arranhão.',
            'Fui jogado numa cova cheia de leões e Deus me salvou!'
        ]
    },
    {
        id: 'davi',
        name: 'Davi',
        subtitle: 'O pastor corajoso',
        img: '../img/jm-davi.webp',
        clues: [
            'Eu era o filho mais novo da minha família e cuidava das ovelhas no campo.',
            'Tocava harpa e compunha canções de louvor para Deus (os Salmos).',
            'Quando criança, enfrentei um gigante guerreiro que ninguém tinha coragem de enfrentar.',
            'Usei apenas cinco pedras e uma funda (estilingue) para vencer ele.',
            'Mais tarde eu me tornei o grande rei de Israel!'
        ]
    },
    {
        id: 'ester',
        name: 'Rainha Ester',
        subtitle: 'Rainha de oração',
        img: '../img/jm-ester.webp',
        clues: [
            'Eu era uma jovem judia que vivia num reino estrangeiro chamado Pérsia.',
            'Fui escolhida entre muitas moças para um lugar muito especial no palácio.',
            'Meu povo estava em grande perigo e eu precisei tomar uma decisão corajosa.',
            'Antes de falar com o rei, pedi para todos jejuarem e orarem por três dias.',
            'Eu sou a rainha que salvou o povo de Deus da destruição!'
        ]
    },
    {
        id: 'jose',
        name: 'José',
        subtitle: 'Do Egito',
        img: '../img/jm-jose.webp',
        clues: [
            'Meu pai me amava muito e me deu uma túnica colorida muito bonita.',
            'Meus irmãos ficaram com ciúmes de mim e me venderam como escravo.',
            'Mesmo longe de casa, Deus me ajudou a interpretar sonhos importantes.',
            'Virei a segunda pessoa mais poderosa de um grande país, depois do Faraó.',
            'Perdoei meus irmãos e salvei toda a minha família da fome!'
        ]
    },
    {
        id: 'miria',
        name: 'Miriã',
        subtitle: 'A profetisa que dançou',
        img: '../img/jm-miria.webp',
        clues: [
            'Sou a irmã mais velha de um grande líder do povo de Deus.',
            'Quando meu irmãozinho era bebê, eu o protegi escondido num cestinho no rio.',
            'Sou conhecida como profetisa e líder das mulheres do meu povo.',
            'Depois que Deus abriu o mar para o povo passar, eu peguei meu pandeiro.',
            'Cantei e dancei louvando a Deus com todas as mulheres após o Mar Vermelho!'
        ]
    },
    {
        id: 'raabe',
        name: 'Raabe',
        subtitle: 'Na muralha de Jericó',
        img: '../img/jm-raabe.webp',
        clues: [
            'Eu morava numa cidade muito famosa, dentro da sua enorme muralha.',
            'Dois espiões do povo de Deus chegaram à minha casa precisando de ajuda.',
            'Eu os escondi no meu telhado e os ajudei a fugir em segurança.',
            'Como sinal combinado, amarrei uma corda vermelha na janela da minha casa.',
            'Quando a muralha caiu, minha família foi salva por causa da minha fé!'
        ]
    },
    {
        id: 'sansao',
        name: 'Sansão',
        subtitle: 'Força dada por Deus',
        img: '../img/jm-sansao.webp',
        clues: [
            'Antes de eu nascer, um anjo apareceu para os meus pais com uma promessa.',
            'Eu era nazireu, o que significa que eu nunca podia cortar o meu cabelo.',
            'Deus me deu uma força incrível para libertar o povo dos filisteus.',
            'Uma vez, derrotei um leão com as minhas próprias mãos.',
            'Meu segredo estava no meu cabelo comprido — eu era o homem mais forte!'
        ]
    },
    {
        id: 'sara',
        name: 'Sara',
        subtitle: 'Esposa de Abraão',
        img: '../img/jm-sara.webp',
        clues: [
            'Saí da minha terra com meu marido, indo para um lugar que Deus prometeu.',
            'Sou esposa de um grande patriarca, considerado o pai da fé.',
            'Quando ouvi a promessa de Deus, eu ri porque achei impossível.',
            'Mesmo bem idosa, Deus realizou um milagre comigo.',
            'Sou a mãe de Isaque, que nasceu quando eu tinha quase 100 anos!'
        ]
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
        if (type === 'clue') {
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(620, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + .12);
            gain.gain.setValueAtTime(.1, now);
            gain.gain.exponentialRampToValueAtTime(.01, now + .12);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(now); osc.stop(now + .12);
        } else if (type === 'correct') {
            [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
                const o = ctx.createOscillator(), g = ctx.createGain();
                const t = now + i * .07;
                o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
                g.gain.setValueAtTime(0, now);
                g.gain.linearRampToValueAtTime(.15, t);
                g.gain.exponentialRampToValueAtTime(.01, t + .2);
                o.connect(g); g.connect(ctx.destination);
                o.start(t); o.stop(t + .25);
            });
        } else if (type === 'wrong') {
            const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
            o.type = 'sawtooth';
            o.frequency.setValueAtTime(220, now);
            o.frequency.linearRampToValueAtTime(110, now + .25);
            f.type = 'lowpass'; f.frequency.value = 280;
            g.gain.setValueAtTime(.08, now);
            g.gain.exponentialRampToValueAtTime(.01, now + .25);
            o.connect(f); f.connect(g); g.connect(ctx.destination);
            o.start(now); o.stop(now + .25);
        } else if (type === 'victory') {
            [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((f, i) => {
                const o = ctx.createOscillator(), g = ctx.createGain();
                const t = now + i * .09;
                o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
                g.gain.setValueAtTime(0, now);
                g.gain.linearRampToValueAtTime(.18, t);
                g.gain.exponentialRampToValueAtTime(.01, t + .3);
                o.connect(g); g.connect(ctx.destination);
                o.start(t); o.stop(t + .35);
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
    cluesShown: 0,
    target: null,
    answered: false,
    deck: [] // remaining characters for this game
};

const POINTS_BY_CLUES = { 1: 50, 2: 40, 3: 30, 4: 20, 5: 10 };

/* ── DOM ── */
const scoreEl = document.getElementById('score');
const roundEl = document.getElementById('round');
const clueCountEl = document.getElementById('clue-count');
const clueListEl = document.getElementById('clue-list');
const clueEmptyEl = document.getElementById('clue-empty');
const charBoardEl = document.getElementById('char-board');
const nextClueBtn = document.getElementById('next-clue-btn');
const restartBtn = document.getElementById('restart-btn');
const soundBtn = document.getElementById('sound-btn');
const startModal = document.getElementById('start-modal');
const startBtn = document.getElementById('start-btn');
const resultModal = document.getElementById('result-modal');
const resultTitle = document.getElementById('result-modal-title');
const resultCharImg = document.getElementById('result-char-img');
const resultCharName = document.getElementById('result-char-name');
const resultMessage = document.getElementById('result-message');
const resultClues = document.getElementById('result-clues');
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

function renderBoard() {
    charBoardEl.innerHTML = '';
    const ordered = shuffle(CHARACTERS);
    ordered.forEach(c => {
        const btn = document.createElement('button');
        btn.className = 'char-card';
        btn.dataset.id = c.id;
        btn.setAttribute('aria-label', c.name);
        btn.innerHTML = `<img src="${c.img}" alt="${c.name}" loading="lazy">`;
        btn.addEventListener('click', () => handleGuess(c.id, btn));
        charBoardEl.appendChild(btn);
    });
}

function updateStats() {
    scoreEl.textContent = state.score;
    roundEl.textContent = state.round;
    clueCountEl.textContent = `${state.cluesShown} / 5`;
}

function resetClues() {
    clueListEl.innerHTML = '';
    clueEmptyEl.style.display = 'block';
    state.cluesShown = 0;
    nextClueBtn.disabled = false;
    nextClueBtn.textContent = '💡 Próxima Dica';
}

function newRound() {
    if (state.deck.length === 0) {
        state.deck = shuffle(CHARACTERS);
    }
    state.target = state.deck.pop();
    state.answered = false;
    resetClues();
    renderBoard();
    updateStats();
    // First clue auto-shown
    showNextClue();
}

function showNextClue() {
    if (state.answered) return;
    if (state.cluesShown >= 5) return;
    const clue = state.target.clues[state.cluesShown];
    state.cluesShown++;
    clueEmptyEl.style.display = 'none';
    const li = document.createElement('li');
    li.textContent = `Dica ${state.cluesShown}: ${clue}`;
    clueListEl.appendChild(li);
    playSound('clue');
    updateStats();
    if (state.cluesShown >= 5) {
        nextClueBtn.disabled = true;
        nextClueBtn.textContent = '💡 Todas usadas';
    }
}

function handleGuess(id, btnEl) {
    if (state.answered) return;
    if (id === state.target.id) {
        state.answered = true;
        btnEl.classList.add('correct');
        document.querySelectorAll('.char-card').forEach(b => {
            if (b !== btnEl) b.classList.add('disabled');
        });
        const earned = POINTS_BY_CLUES[state.cluesShown] || 10;
        state.score += earned;
        playSound('correct');
        launchConfetti();
        showToast('🎉 Acertou!');
        updateStats();
        setTimeout(() => showResult(true, earned), 900);
    } else {
        btnEl.classList.add('wrong');
        playSound('wrong');
        showToast('Ops! Tente outro personagem.', true);
        // auto-reveal next clue as a help (if available)
        if (state.cluesShown < 5) {
            setTimeout(showNextClue, 400);
        } else {
            // No more clues — end round with no points
            state.answered = true;
            setTimeout(() => showResult(false, 0), 900);
        }
    }
}

function showResult(correct, earned) {
    resultCharImg.src = state.target.img;
    resultCharImg.alt = state.target.name;
    resultCharName.textContent = state.target.name;
    resultClues.textContent = state.cluesShown;
    resultPoints.textContent = `+${earned}`;

    if (correct) {
        resultTitle.textContent = '🎉 Acertou! 🎉';
        const messages = {
            1: 'Sensacional! Acertou de primeira! 🌟',
            2: 'Muito bem! Quase de primeira! ✨',
            3: 'Boa! Você conhece bem a Bíblia! 👏',
            4: 'Conseguiu! Continue estudando! 💪',
            5: 'Acertou no fim! Cada vitória conta! 🙌'
        };
        resultMessage.textContent = messages[state.cluesShown] || 'Parabéns!';
        // stars based on clues
        const stars = state.cluesShown <= 1 ? 3 : state.cluesShown <= 3 ? 2 : 1;
        ['r-star-1','r-star-2','r-star-3'].forEach((id, i) => {
            document.getElementById(id).classList.toggle('earned', i < stars);
        });
        
        // Save score in local registry
        if (window.ScoresManager) {
            window.ScoresManager.saveScore('queme', null, {
                score: state.score,
                round: state.round
            });
        }
        
        playSound('victory');
    } else {
        resultTitle.textContent = '😅 Quase!';
        resultMessage.textContent = `O personagem era ${state.target.name}. Continue tentando!`;
        ['r-star-1','r-star-2','r-star-3'].forEach(id => {
            document.getElementById(id).classList.remove('earned');
        });
    }
    resultModal.classList.remove('hidden');
}

/* ── Events ── */
nextClueBtn.addEventListener('click', showNextClue);
restartBtn.addEventListener('click', () => {
    state.score = 0;
    state.round = 1;
    state.deck = [];
    newRound();
});
nextRoundBtn.addEventListener('click', () => {
    resultModal.classList.add('hidden');
    state.round++;
    newRound();
});
soundBtn.addEventListener('click', () => {
    isSoundMuted = !isSoundMuted;
    soundBtn.textContent = isSoundMuted ? '🔇 Som: OFF' : '🔊 Som: ON';
});
startBtn.addEventListener('click', () => {
    startModal.classList.add('hidden');
    getAudioContext(); // unlock audio
    state.deck = [];
    newRound();
});
