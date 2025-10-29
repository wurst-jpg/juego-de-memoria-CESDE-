document.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.getElementById('gameBoard');
    const scoreElement = document.getElementById('score');
    const livesElement = document.getElementById('lives');
    const timerElement = document.getElementById('timer');

    // Elementos de la pantalla de Game Over
    const gameOverScreen = document.getElementById('gameOverScreen');
    const gameOverTitle = document.getElementById('gameOverTitle');
    const gameOverMessage = document.getElementById('gameOverMessage');
    const reviveButton = document.getElementById('reviveButton');
    const restartButton = document.getElementById('restartButton');

    // Elementos del Modal de Revivir
    const reviveModal = document.getElementById('reviveModal');
    const closeModalButton = document.getElementById('closeModalButton');

    const cardImages = [
        'images/1f99b.png',
        'images/bear_1f43b.png',
        'images/e90132549c44087766c72c5c1ad109.webp',
        'images/giraffe-face_1f992.png',
        'images/lion_1f981.png',
        'images/pegatinas-coches-motos-emoticono-cara-de-mono.png',
        'images/tiger_emoji_icon_png_grande.webp',
        'images/zebra-face_1f993.png'
    ];
    let cards = [];
    let flippedCards = [];
    let matchedPairs = 0;
    let score = 0;
    let lives = 7;
    let lockBoard = false;
    let timerInterval;
    let seconds = 0;

    function startGame() {
        // Resetear variables
        matchedPairs = 0;
        score = 0;
        lives = 7;
        seconds = 0;
        lockBoard = false;
        flippedCards = [];
        gameBoard.innerHTML = '';
        gameOverScreen.classList.add('hidden');
        reviveModal.classList.add('hidden');

        updateStats();
        createBoard();
        startTimer();
    }

    function updateStats() {
        scoreElement.textContent = score;
        livesElement.textContent = lives;
        timerElement.textContent = `${seconds}s`;
    }

    function startTimer() {
        clearInterval(timerInterval); // Limpiar cualquier temporizador anterior
        timerInterval = setInterval(() => {
            seconds++;
            timerElement.textContent = `${seconds}s`;
        }, 1000);
    }

    function createBoard() {
        const cardValues = shuffle([...cardImages, ...cardImages]);
        cards = []; // Limpiar el array de cartas
        cardValues.forEach(value => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.dataset.value = value;

            card.innerHTML = `
                <div class="card-face card-front">?</div>
                <div class="card-face card-back">
                    <img src="${value}" alt="Imagen de la carta">
                </div>
            `;

            card.addEventListener('click', flipCard);
            gameBoard.appendChild(card);
            cards.push(card);
        });
    }

    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    function flipCard() {
        if (lockBoard) return;
        if (this === flippedCards[0]) return; // Evitar doble clic en la misma carta

        this.classList.add('flipped');

        if (flippedCards.length === 0) {
            flippedCards.push(this);
        } else {
            flippedCards.push(this);
            lockBoard = true; // Bloquear el tablero mientras se comprueba
            checkForMatch();
        }
    }

    function checkForMatch() {
        const [card1, card2] = flippedCards;
        const isMatch = card1.dataset.value === card2.dataset.value;

        isMatch ? handleMatch(card1, card2) : handleMismatch(card1, card2);
    }

    function handleMatch(card1, card2) {
        score += 10;
        matchedPairs++;
        updateStats();

        card1.removeEventListener('click', flipCard);
        card2.removeEventListener('click', flipCard);

        // Añadir animación de éxito
        card1.classList.add('matched');
        card2.classList.add('matched');

        resetBoard();
        checkGameOver();
    }

    function handleMismatch(card1, card2) {
        lives--;
        updateStats();

        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            resetBoard();
            checkGameOver();
        }, 1200);
    }

    function resetBoard() {
        [flippedCards, lockBoard] = [[], false];
    }

    function checkGameOver() {
        if (matchedPairs === cardImages.length) {
            endGame(true); // Victoria
        } else if (lives <= 0) {
            endGame(false); // Derrota
        }
    }

    function endGame(isWin) {
        clearInterval(timerInterval);
        lockBoard = true;

        if (isWin) {
            gameOverTitle.textContent = '¡Felicidades, Ganaste!';
            gameOverMessage.textContent = `Completaste el juego en ${seconds} segundos con una puntuación de ${score}.`;
            reviveButton.classList.add('hidden');
        } else {
            gameOverTitle.textContent = '¡Juego Terminado!';
            gameOverMessage.textContent = 'Te has quedado sin vidas.';
            reviveButton.classList.remove('hidden');
        }
        
        setTimeout(() => gameOverScreen.classList.remove('hidden'), 500);
    }

    // Lógica de "Revivir"
    reviveButton.addEventListener('click', () => {
        gameOverScreen.classList.add('hidden');
        reviveModal.classList.remove('hidden');
    });

    closeModalButton.addEventListener('click', () => {
        reviveModal.classList.add('hidden');
        // Mostrar de nuevo la pantalla de Game Over final, pero sin la opción de revivir
        gameOverTitle.textContent = '¡Juego Terminado!';
        gameOverMessage.textContent = 'Elige jugar de nuevo para intentarlo otra vez.';
        reviveButton.classList.add('hidden');
        gameOverScreen.classList.remove('hidden');
    });

    restartButton.addEventListener('click', startGame);

    // Iniciar el juego por primera vez
    startGame();
});
