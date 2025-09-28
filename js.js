// Inicializa el estado del juego
function estadoInicial() {
    paletaX = (fondoW - paletaW) / 2;
    paletaY = 270;
    pelotaX = paletaX + paletaW/2 - pelotaD/2;
    pelotaY = paletaY - pelotaD;
    if (nivel === 2) {
        dx = 5 * (Math.random() > 0.5 ? 1 : -1);
        dy = -5;
    } else {
        dx = 3 * (Math.random() > 0.5 ? 1 : -1);
        dy = -3;
    }
    right = false;
    left = false;
    jugando = false;
    win = false;
    bloquesVivos = Array(bloques.length).fill(true);
    vidas = 3;
    tiempo = 0;
    score = 0;
    started = false;
    // Configuración de bloques según nivel
    irrompibles = Array(bloques.length).fill(false);
    if (nivel === 2) {
        let piramide = [
            0,1,2,3,4,5,6, // fila 1
            8,9,10,11,12, // fila 2 (sin extremos)
            16,17,18, // fila 3 (solo centro)
            24 // fila 4 (solo centro)
        ];
        for (let i = 0; i < bloques.length; i++) {
            if (!piramide.includes(i)) {
                irrompibles[i] = true;
            }
        }
    }
    dibujarBloques();
    actualizarUI();
    dibujarPaleta();
    dibujarPelota();
}
// Selección de elementos y variables de UI
const fondo = document.querySelector('.fondo-juego');
const paleta = document.querySelector('.paleta');
const pelota = document.querySelector('.pelota');
const bloques = Array.from(document.querySelectorAll('.bloque'));
const vidasUI = document.querySelector('.vidas');
const tiempoUI = document.querySelector('.tiempo');
const scoreUI = document.querySelector('.score');
const btnPlay = document.querySelector('.btn-play');
const pantallaFin = document.querySelector('.pantalla-fin');
const btnReiniciar = document.querySelector('.btn-reiniciar');
const mensajeFin = document.querySelector('.mensaje-fin');
const pantallaProx = document.querySelector('.pantalla-prox');

// Botón siguiente nivel
let btnSiguiente = null;
let btnNivel1 = null;
let btnNivel2 = null;
let nivel = 1;
let irrompibles = [];

// Medidas
const fondoW = 460;
const fondoH = 300;
const paletaW = 75;
const paletaH = 10;
const pelotaD = 16;
const bloqueW = 55;
const bloqueH = 20;
const filas = 5;
const columnas = 7;

function actualizarUI() {
    vidasUI.textContent = 'Vidas: ' + vidas;
    tiempoUI.textContent = 'Tiempo: ' + tiempo.toFixed(1) + 's';
    scoreUI.textContent = 'Score: ' + score;
}

// Posicionar bloques (solo una vez)
for (let i = 0; i < bloques.length; i++) {
    const fila = Math.floor(i / columnas);
    const col = i % columnas;
    bloques[i].style.position = 'absolute';
    bloques[i].style.left = (20 + col * 63) + 'px';
    bloques[i].style.top = (30 + fila * 28) + 'px';
    bloques[i].style.width = bloqueW + 'px';
    bloques[i].style.height = bloqueH + 'px';
    bloques[i].style.borderRadius = '4px';
    bloques[i].style.boxShadow = '0 2px 6px #0003';
}

// Función para renderizar los bloques según el estado actual
function dibujarBloques() {
    for (let i = 0; i < bloques.length; i++) {
        if (bloquesVivos && bloquesVivos[i]) {
            bloques[i].style.visibility = 'visible';
        } else {
            bloques[i].style.visibility = 'hidden';
        }
        // Color y clase según irrompibles y nivel
        if (nivel === 2 && irrompibles[i]) {
            bloques[i].style.background = '#181818';
            bloques[i].classList.add('irrompible');
        } else {
            bloques[i].style.background = '#a83ce791';
            bloques[i].classList.remove('irrompible');
        }
    }
}

// Dibujar paleta y pelota
function dibujarPaleta() {
    paleta.style.position = 'absolute';
    paleta.style.left = paletaX + 'px';
    paleta.style.top = paletaY + 'px';
    paleta.style.width = paletaW + 'px';
    paleta.style.height = paletaH + 'px';
    paleta.style.background = '#34c8dba4';
    paleta.style.borderRadius = '5px';
}
function dibujarPelota() {
    pelota.style.position = 'absolute';
    pelota.style.left = pelotaX + 'px';
    pelota.style.top = pelotaY + 'px';
    pelota.style.width = pelotaD + 'px';
    pelota.style.height = pelotaD + 'px';
    pelota.style.borderRadius = '50%';
    if (nivel === 2) {
        pelota.style.background = '#e74c3c';
        pelota.style.boxShadow = '0 0 8px #e74c3caa';
    } else {
        pelota.style.background = '#f39c12';
        pelota.style.boxShadow = '0 0 8px #f39c12aa';
    }
}

// Movimiento de paleta con mouse
fondo.addEventListener('mousemove', e => {
    // Obtener posición relativa al fondo juego
    const rect = fondo.getBoundingClientRect();
    let mouseX = e.clientX - rect.left;
    paletaX = Math.max(0, Math.min(mouseX - paletaW/2, fondoW - paletaW));
    if (!jugando && started) {
        pelotaX = paletaX + paletaW/2 - pelotaD/2;
    }
    dibujarPaleta();
    dibujarPelota();
});

// Iniciar con click en cualquier parte del fondo juego
fondo.addEventListener('click', () => {
    // Solo permitir iniciar si se dio play
    if (!started) return;
    if (!jugando) {
        jugando = true;
    }
});

function moverPaleta() {
    if (right && paletaX < fondoW - paletaW) paletaX += 7;
    if (left && paletaX > 0) paletaX -= 7;
    // Si la pelota está en la paleta y no ha iniciado, la movemos con la paleta
    if (!jugando && started) {
        pelotaX = paletaX + paletaW/2 - pelotaD/2;
    }
    dibujarPaleta();
    dibujarPelota();
}

function moverPelota() {
    if (!jugando) return;
    pelotaX += dx;
    pelotaY += dy;
    // Rebote en paredes
    if (pelotaX <= 0 || pelotaX >= fondoW - pelotaD) dx = -dx;
    if (pelotaY <= 0) dy = -dy;
    // Rebote con paleta
    if (
        pelotaY + pelotaD >= paletaY &&
        pelotaX + pelotaD > paletaX &&
        pelotaX < paletaX + paletaW &&
        dy > 0
    ) {
        dy = -Math.abs(dy);
        // Efecto según zona de la paleta
        let hit = (pelotaX + pelotaD/2) - (paletaX + paletaW/2);
        dx = hit * 0.15;
    }
    // Caída
    if (pelotaY > fondoH - pelotaD) {
        perderVida();
    }
    dibujarPelota();
}

function perderVida() {
    vidas--;
    actualizarUI();
    if (vidas === 0) {
        finJuego(false);
    } else {
        // Reset pelota y paleta
        paletaX = (fondoW - paletaW) / 2;
        paletaY = 270;
        pelotaX = paletaX + paletaW/2 - pelotaD/2;
        pelotaY = paletaY - pelotaD;
        dx = 3 * (Math.random() > 0.5 ? 1 : -1);
        dy = -3;
        jugando = false;
    }
}

function colisionBloques() {
    for (let i = 0; i < bloques.length; i++) {
        if (!bloquesVivos[i] || irrompibles[i]) continue;
        const bx = parseInt(bloques[i].style.left);
        const by = parseInt(bloques[i].style.top);
        if (
            pelotaX + pelotaD > bx &&
            pelotaX < bx + bloqueW &&
            pelotaY + pelotaD > by &&
            pelotaY < by + bloqueH
        ) {
            bloques[i].style.visibility = 'hidden';
            bloquesVivos[i] = false;
            dy = -dy;
            score++;
            actualizarUI();
            if (bloquesVivos.every((v, idx) => !v || irrompibles[idx])) {
                finJuego(true);
            }
            break;
        }
    }
}

function loop() {
    if (!started) return;
    moverPaleta();
    moverPelota();
    colisionBloques();
    requestAnimationFrame(loop);
}

// Cronómetro
function iniciarTimer() {
    timerInterval = setInterval(() => {
        if (jugando) {
            tiempo += 0.1;
            actualizarUI();
        }
    }, 100);
}
function pararTimer() {
    clearInterval(timerInterval);
}

// Pantalla de fin de juego
function finJuego(gano) {
    jugando = false;
    win = gano;
    pararTimer();
    if (gano) {
        pantallaFin.style.display = 'flex';
        if (nivel === 1) {
            mensajeFin.innerHTML = '¡Ganaste!';
            // Crear botón siguiente nivel
            if (!btnSiguiente) {
                btnSiguiente = document.createElement('button');
                btnSiguiente.className = 'btn-siguiente';
                btnSiguiente.textContent = 'Siguiente nivel';
                btnSiguiente.onclick = () => {
                    pantallaFin.style.display = 'none';
                    pantallaProx.style.display = 'flex';
                    document.querySelector('.mensaje-prox').textContent = 'Nivel 2';
                    setTimeout(() => {
                        pantallaProx.style.display = 'none';
                        btnPlay.style.display = 'block';
                        nivel = 2;
                        estadoInicial();
                    }, 2000);
                };
                pantallaFin.appendChild(btnSiguiente);
            }
            btnSiguiente.style.display = 'block';
        } else if (nivel === 2) {
            mensajeFin.innerHTML = '¡Completaste el nivel 2!';
            if (btnSiguiente) btnSiguiente.style.display = 'none';
        }
    } else {
        pantallaFin.style.display = 'flex';
        mensajeFin.textContent = 'Perdiste';
        if (nivel === 2) {
            // Botones para elegir nivel
            if (!btnNivel1) {
                btnNivel1 = document.createElement('button');
                btnNivel1.className = 'btn-reiniciar';
                btnNivel1.textContent = 'Jugar Nivel 1';
                btnNivel1.onclick = () => {
                    pantallaFin.style.display = 'none';
                    btnPlay.style.display = 'block';
                    nivel = 1;
                    estadoInicial();
                };
                pantallaFin.appendChild(btnNivel1);
            }
            if (!btnNivel2) {
                btnNivel2 = document.createElement('button');
                btnNivel2.className = 'btn-reiniciar';
                btnNivel2.textContent = 'Jugar Nivel 2';
                btnNivel2.onclick = () => {
                    pantallaFin.style.display = 'none';
                    btnPlay.style.display = 'block';
                    nivel = 2;
                    estadoInicial();
                };
                pantallaFin.appendChild(btnNivel2);
            }
            btnNivel1.style.display = 'block';
            btnNivel2.style.display = 'block';
        }
        if (btnSiguiente) btnSiguiente.style.display = 'none';
    }
}

// Botón Play y Reiniciar
btnPlay.addEventListener('click', () => {
    btnPlay.style.display = 'none';
    pantallaFin.style.display = 'none';
    if (btnNivel1) btnNivel1.style.display = 'none';
    if (btnNivel2) btnNivel2.style.display = 'none';
    started = true;
    actualizarUI();
    iniciarTimer();
    requestAnimationFrame(loop);
});
btnReiniciar.addEventListener('click', () => {
    pantallaFin.style.display = 'none';
    btnPlay.style.display = 'block';
    nivel = 1;
    estadoInicial();
});

// Inicialización
nivel = 1;
btnPlay.style.display = 'block';
pantallaFin.style.display = 'none';
document.querySelector('.mensaje-prox').textContent = '¡Próximamente!';
estadoInicial();

