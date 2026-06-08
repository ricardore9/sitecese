/* ============================================================
   CESE Kids — Central de Recordes (Scores Manager)
   ============================================================ */

const LOCAL_STORAGE_KEY = 'cesekids_scores';

const defaultScores = {
    memoria: {
        '1': { moves: null, time: null, stars: 0, date: null },
        '2': { moves: null, time: null, stars: 0, date: null },
        '3': { moves: null, time: null, stars: 0, date: null }
    },
    queme: {
        highScore: 0,
        maxRound: 0,
        date: null
    },
    ordem: {
        highScore: 0,
        maxRound: 0,
        date: null
    }
};

window.ScoresManager = {
    // Retrieve all scores from LocalStorage
    getScores() {
        try {
            const data = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (!data) return defaultScores;
            
            // Merge retrieved data with defaults to ensure compatibility
            const parsed = JSON.parse(data);
            return {
                memoria: { ...defaultScores.memoria, ...parsed.memoria },
                queme: { ...defaultScores.queme, ...parsed.queme },
                ordem: { ...defaultScores.ordem, ...parsed.ordem }
            };
        } catch (e) {
            console.error('Erro ao ler recordes do localStorage:', e);
            return defaultScores;
        }
    },

    // Save a score for a specific game and level
    saveScore(gameId, key, scoreData) {
        const scores = this.getScores();
        const now = new Date().toISOString();
        let updated = false;

        if (gameId === 'memoria') {
            const current = scores.memoria[key];
            
            // For Jogo da Memória, a record is better if:
            // 1. It has more stars, OR
            // 2. It has the same stars but fewer moves, OR
            // 3. It has the same stars & moves but faster time.
            const isBetter = !current || current.stars === 0 || 
                scoreData.stars > current.stars ||
                (scoreData.stars === current.stars && scoreData.moves < current.moves) ||
                (scoreData.stars === current.stars && scoreData.moves === current.moves && scoreData.time < current.time);

            if (isBetter) {
                scores.memoria[key] = {
                    moves: scoreData.moves,
                    time: scoreData.time,
                    stars: scoreData.stars,
                    date: now
                };
                updated = true;
            }
        } 
        else if (gameId === 'queme' || gameId === 'ordem') {
            const current = scores[gameId];
            
            // For continuous games, a record is better if the total score is higher
            if (scoreData.score > current.highScore) {
                current.highScore = scoreData.score;
                current.maxRound = scoreData.round;
                current.date = now;
                updated = true;
            }
        }

        if (updated) {
            try {
                localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(scores));
                // Dispatch event so that open pages can update if needed
                window.dispatchEvent(new CustomEvent('ceseKidsScoresUpdated', { detail: scores }));
                
                // Future Hook: Sync with online database
                this.syncOnline(gameId, key, scoreData);
            } catch (e) {
                console.error('Erro ao salvar recordes no localStorage:', e);
            }
        }
        return updated;
    },

    // Clear all high scores
    clearScores() {
        try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaultScores));
            window.dispatchEvent(new CustomEvent('ceseKidsScoresUpdated', { detail: defaultScores }));
            return true;
        } catch (e) {
            console.error('Erro ao limpar recordes:', e);
            return false;
        }
    },

    // Extensible async hook for future global leaderboards
    async syncOnline(gameId, key, scoreData) {
        console.log(`[ScoresManager] Preparado para sincronizar: ${gameId} | Chave: ${key}`, scoreData);
        /*
        // Futura implementação do ranking global:
        try {
            const response = await fetch('/api/ranking/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ gameId, key, scoreData, player: 'Jogador Local' })
            });
            return await response.json();
        } catch (err) {
            console.warn('Erro ao sincronizar ranking com servidor:', err);
        }
        */
    }
};
