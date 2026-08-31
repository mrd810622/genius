const buttons =
    document.querySelectorAll(".genius-button");

const startButton =
    document.getElementById("startButton");

const pauseButton =
    document.getElementById("pauseButton");

const newGameButton =
    document.getElementById("newGameButton");

const restartModalButton =
    document.getElementById("restartModalButton");

const roundElement =
    document.getElementById("round");

const scoreElement =
    document.getElementById("score");

const highScoreElement =
    document.getElementById("highScore");

const statusElement =
    document.getElementById("status");

const timerText =
    document.getElementById("timerText");

const timerProgress =
    document.getElementById("timerProgress");

const gameMode =
    document.getElementById("gameMode");

const difficulty =
    document.getElementById("difficulty");

const centerMessage =
    document.getElementById("centerMessage");

const centerLight =
    document.getElementById("centerLight");

const modal =
    document.getElementById("gameOverModal");

const finalRound =
    document.getElementById("finalRound");

const finalScore =
    document.getElementById("finalScore");


/*
    ESTADO DO JOGO
*/

let sequence = [];

let playerSequence = [];

let currentIndex = 0;

let round = 0;

let score = 0;

let highScore =
    Number(localStorage.getItem("geniusHighScore")) || 0;

let playing = false;

let showingSequence = false;

let paused = false;

let timerInterval = null;

let audioContext = null;


/*
    CORES
*/

const colors = [
    "green",
    "red",
    "yellow",
    "blue"
];


/*
    FREQUÊNCIAS DOS SONS
*/

const frequencies = {

    green: 329.63,

    red: 261.63,

    yellow: 392.00,

    blue: 523.25

};


/*
    ATUALIZA RECORDE
*/

highScoreElement.textContent =
    highScore;


/*
    INICIALIZA ÁUDIO
*/

function initAudio() {

    if (!audioContext) {

        audioContext =
            new (
                window.AudioContext ||
                window.webkitAudioContext
            )();

    }

}


/*
    TOCA SOM
*/

function playSound(color) {

    initAudio();

    const oscillator =
        audioContext.createOscillator();

    const gain =
        audioContext.createGain();


    oscillator.type = "sine";

    oscillator.frequency.value =
        frequencies[color];


    gain.gain.setValueAtTime(
        0.0001,
        audioContext.currentTime
    );


    gain.gain.exponentialRampToValueAtTime(
        0.25,
        audioContext.currentTime + 0.02
    );


    gain.gain.exponentialRampToValueAtTime(
        0.0001,
        audioContext.currentTime + 0.35
    );


    oscillator.connect(gain);

    gain.connect(audioContext.destination);


    oscillator.start();

    oscillator.stop(
        audioContext.currentTime + 0.4
    );

}


/*
    PISCA BOTÃO
*/

function flashButton(color, duration = 400) {

    const button =
        document.querySelector(
            `.genius-button.${color}`
        );


    if (!button) return;


    button.classList.add("active");

    playSound(color);


    setTimeout(() => {

        button.classList.remove("active");

    }, duration);

}


/*
    GERA NOVA COR
*/

function addColor() {

    const randomIndex =
        Math.floor(
            Math.random() * colors.length
        );

    sequence.push(
        colors[randomIndex]
    );

}


/*
    MOSTRA SEQUÊNCIA
*/

async function showSequence() {

    showingSequence = true;

    centerMessage.textContent =
        "OBSERVE";

    statusElement.textContent =
        "Memorize a sequência...";


    const mode =
        Number(gameMode.value);


    let delay = 650;


    if (mode === 2) {

        delay = Math.max(
            350,
            650 - round * 20
        );

    }


    if (mode === 3) {

        delay = Math.max(
            250,
            600 - round * 30
        );

    }


    await sleep(700);


    for (const color of sequence) {

        if (paused) {

            await waitUntilUnpaused();

        }


        flashButton(
            color,
            delay * 0.7
        );


        await sleep(delay);

    }


    showingSequence = false;

    centerMessage.textContent =
        "SUA VEZ";

    statusElement.textContent =
        "Repita a sequência!";


    startTimer();

}


/*
    ESPERA
*/

function sleep(ms) {

    return new Promise(
        resolve =>
            setTimeout(resolve, ms)
    );

}


/*
    AGUARDA DESPAUSA
*/

function waitUntilUnpaused() {

    return new Promise(resolve => {

        const check =
            setInterval(() => {

                if (!paused) {

                    clearInterval(check);

                    resolve();

                }

            }, 100);

    });

}


/*
    INICIA TIMER
*/

function startTimer() {

    clearInterval(timerInterval);


    const maxSeconds =
        Number(difficulty.value);


    let remaining =
        maxSeconds;


    updateTimer(
        remaining,
        maxSeconds
    );


    timerInterval =
        setInterval(() => {

            if (paused) return;


            remaining -= 0.1;


            updateTimer(
                remaining,
                maxSeconds
            );


            if (remaining <= 0) {

                clearInterval(timerInterval);

                gameOver(
                    "Tempo esgotado!"
                );

            }

        }, 100);

}


/*
    ATUALIZA TIMER
*/

function updateTimer(
    remaining,
    maxSeconds
) {

    const value =
        Math.max(0, remaining);


    timerText.textContent =
        Math.ceil(value);


    const percentage =
        (value / maxSeconds) * 100;


    timerProgress.style.width =
        `${percentage}%`;


    if (percentage <= 30) {

        timerProgress.style.background =
            "#ef4444";

    } else if (percentage <= 60) {

        timerProgress.style.background =
            "#f59e0b";

    } else {

        timerProgress.style.background =
            "#22c55e";

    }

}


/*
    INICIA RODADA
*/

async function nextRound() {

    if (!playing) return;


    round++;

    roundElement.textContent =
        round;


    playerSequence = [];

    currentIndex = 0;


    addColor();


    centerLight.classList.add("on");


    setTimeout(() => {

        centerLight.classList.remove("on");

    }, 300);


    await showSequence();

}


/*
    JOGADOR CLICOU
*/

function playerMove(color) {

    if (!playing) return;

    if (showingSequence) return;

    if (paused) return;


    flashButton(
        color,
        180
    );


    playerSequence.push(
        color
    );


    const expected =
        sequence[currentIndex];


    if (color !== expected) {

        gameOver(
            "Você errou a sequência!"
        );

        return;

    }


    currentIndex++;


    /*
        SE COMPLETOU A SEQUÊNCIA
    */

    if (
        currentIndex ===
        sequence.length
    ) {

        clearInterval(
            timerInterval
        );


        const bonus =
            round * 10;


        score += bonus;


        scoreElement.textContent =
            score;


        if (score > highScore) {

            highScore =
                score;

            highScoreElement.textContent =
                highScore;


            localStorage.setItem(
                "geniusHighScore",
                highScore
            );

        }


        statusElement.textContent =
            `Acertou! +${bonus} pontos`;


        centerMessage.textContent =
            "CORRETO!";


        setTimeout(() => {

            if (playing) {

                nextRound();

            }

        }, 900);

    }

}


/*
    GAME OVER
*/

function gameOver(message) {

    playing = false;

    showingSequence = false;

    clearInterval(
        timerInterval
    );


    statusElement.textContent =
        message;


    centerMessage.textContent =
        "FIM";


    finalRound.textContent =
        round;


    finalScore.textContent =
        score;


    modal.classList.remove(
        "hidden"
    );

}


/*
    NOVO JOGO
*/

function newGame() {

    clearInterval(
        timerInterval
    );


    sequence = [];

    playerSequence = [];

    currentIndex = 0;

    round = 0;

    score = 0;

    playing = true;

    showingSequence = false;

    paused = false;


    roundElement.textContent =
        "0";

    scoreElement.textContent =
        "0";


    timerText.textContent =
        difficulty.value;


    timerProgress.style.width =
        "100%";


    centerMessage.textContent =
        "PREPARE-SE";


    statusElement.textContent =
        "O jogo vai começar";


    modal.classList.add(
        "hidden"
    );


    initAudio();


    setTimeout(() => {

        nextRound();

    }, 1000);

}


/*
    PAUSAR
*/

function togglePause() {

    if (!playing) return;


    paused =
        !paused;


    if (paused) {

        pauseButton.textContent =
            "▶ Continuar";


        statusElement.textContent =
            "Jogo pausado";


        centerMessage.textContent =
            "PAUSA";


    } else {

        pauseButton.textContent =
            "⏸ Pausar";


        statusElement.textContent =
            showingSequence
                ? "Memorize a sequência..."
                : "Sua vez!";


        centerMessage.textContent =
            showingSequence
                ? "OBSERVE"
                : "SUA VEZ";

    }

}


/*
    EVENTOS DOS BOTÕES
*/

buttons.forEach(button => {

    button.addEventListener(
        "click",
        () => {

            const color =
                button.dataset.color;


            playerMove(color);

        }
    );

});


/*
    BOTÃO INICIAR
*/

startButton.addEventListener(
    "click",
    () => {

        if (!playing) {

            newGame();

        }

    }
);


/*
    PAUSAR
*/

pauseButton.addEventListener(
    "click",
    togglePause
);


/*
    NOVO JOGO
*/

newGameButton.addEventListener(
    "click",
    newGame
);


/*
    REINICIAR PELO MODAL
*/

restartModalButton.addEventListener(
    "click",
    newGame
);


/*
    TECLADO

    Verde   = A
    Vermelho = S
    Amarelo = D
    Azul    = F
*/

document.addEventListener(
    "keydown",
    event => {

        const keys = {

            a: "green",

            s: "red",

            d: "yellow",

            f: "blue"

        };


        const color =
            keys[event.key.toLowerCase()];


        if (color) {

            playerMove(color);

        }

    }
);