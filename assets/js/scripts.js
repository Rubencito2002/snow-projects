const canvas = document.getElementById('snowCanvas');
const ctx = canvas.getContext('2d');
const input = document.getElementById('wordInput');
const btn = document.getElementById('updateBtn');

let cw = canvas.width = window.innerWidth;
let ch = canvas.height = window.innerHeight;

let flakes = [];
let textCoords = [];

function getPositions(text) {
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = cw;
    tempCanvas.height = ch;

    const fontSize = Math.min(cw / text.length, 150); 
    tempCtx.font = `bold ${fontSize}px Arial`;
    tempCtx.fillStyle = "white";
    tempCtx.textAlign = "center";
    tempCtx.textBaseline = "middle";
    tempCtx.fillText(text.toUpperCase(), cw / 2, ch / 2);

    const imageData = tempCtx.getImageData(0, 0, cw, ch).data;
    const positions = [];
    for (let y = 0; y < ch; y += 4) {
        for (let x = 0; x < cw; x += 4) {
            if (imageData[(y * cw + x) * 4 + 3] > 128) {
                positions.push({ x, y });
            }
        }
    }
    return positions;
}

function init(word) {
    // 1. Limpiar animaciones anteriores
    gsap.killTweensOf(".flake"); // Detiene animaciones previas
    flakes = [];
    textCoords = getPositions(word);

    // 2. Crear nieve de fondo (siempre cae)
    for (let i = 0; i < 300; i++) {
        const f = { x: Math.random() * cw, y: Math.random() * ch, s: gsap.utils.random(1, 3), a: gsap.utils.random(0.2, 0.5) };
        flakes.push(f);
        gsap.to(f, { y: ch + 20, duration: gsap.utils.random(5, 10), repeat: -1, ease: "none" });
    }

    // 3. Crear nieve de palabra
    const particlesForText = Math.min(textCoords.length, 1200);
    for (let i = 0; i < particlesForText; i++) {
        const target = textCoords[Math.floor(Math.random() * textCoords.length)];
        const f = { x: Math.random() * cw, y: -20, s: gsap.utils.random(1, 2.5), a: 0 };
        flakes.push(f);

        gsap.to(f, {
            x: target.x,
            y: target.y,
            a: 1,
            duration: gsap.utils.random(2, 4),
            delay: gsap.utils.random(0, 2),
            ease: "power2.out"
        });
    }
}

// Escuchar el botón
btn.addEventListener('click', () => {
    if (input.value.trim() !== "") {
        init(input.value);
    }
});

// Permitir presionar "Enter"
input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && input.value.trim() !== "") {
        init(input.value);
    }
});

function draw() {
    ctx.clearRect(0, 0, cw, ch);
    flakes.forEach(f => {
        ctx.globalAlpha = f.a;
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.s, 0, Math.PI * 2);
        ctx.fill();
    });
    requestAnimationFrame(draw);
}

// Inicio por defecto
init("SNOW");
draw();

window.addEventListener('resize', () => {
    cw = canvas.width = window.innerWidth;
    ch = canvas.height = window.innerHeight;
    init(input.value || "SNOW");
});