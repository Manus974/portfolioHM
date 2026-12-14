/* ==========================================================================
   Portfolio de Marius Hadoux
   1. Particules en fond, qui réagissent à la souris
   2. Formulaire de contact
   3. Bouton « Copier l'adresse »
   ========================================================================== */

/* ---------- 1. Particules ---------- */
const canvas = document.getElementById("particules");
const ctx = canvas.getContext("2d");

const NOMBRE = window.innerWidth < 700 ? 35 : 70;  /* moins de points sur téléphone */
const DISTANCE = 140;                               /* distance max pour relier deux points */
const RAYON_SOURIS = 160;                           /* zone d'effet autour de la souris */

let points = [];
const souris = { x: null, y: null };

// Si le visiteur a demandé moins d'animations, les points restent immobiles
const animationsReduites = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Adapte la taille du canvas à la fenêtre
function redimensionner() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

// Crée les points à des positions et vitesses aléatoires
function creerPoints() {
    points = [];
    for (let i = 0; i < NOMBRE; i++) {
        points.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
        });
    }
}

// Trace une ligne entre deux positions
function ligne(x1, y1, x2, y2, couleur) {
    ctx.strokeStyle = couleur;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
}

function animer() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const p of points) {
        // Déplacement, avec rebond sur les bords
        if (!animationsReduites) {
            p.x += p.vx;
            p.y += p.vy;
        }
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        // La souris repousse les points proches et se relie à eux
        if (souris.x !== null && !animationsReduites) {
            const dx = p.x - souris.x;
            const dy = p.y - souris.y;
            const d = Math.hypot(dx, dy);
            if (d < RAYON_SOURIS) {
                p.x += (dx / d) * 1.2;
                p.y += (dy / d) * 1.2;
                const opacite = 1 - d / RAYON_SOURIS;
                ligne(p.x, p.y, souris.x, souris.y, `rgba(223, 60, 95, ${opacite * 0.7})`);
            }
        }

        // Le point lui-même
        ctx.fillStyle = "rgba(111, 155, 209, 0.8)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    // Lignes entre les points proches
    for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
            const d = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
            if (d < DISTANCE) {
                const opacite = 1 - d / DISTANCE;
                ligne(points[i].x, points[i].y, points[j].x, points[j].y, `rgba(111, 155, 209, ${opacite * 0.35})`);
            }
        }
    }

    if (!animationsReduites) requestAnimationFrame(animer);
}

window.addEventListener("mousemove", (e) => {
    souris.x = e.clientX;
    souris.y = e.clientY;
});

document.addEventListener("mouseleave", () => {
    souris.x = null;
    souris.y = null;
});

window.addEventListener("resize", () => {
    redimensionner();
    creerPoints();
    if (animationsReduites) animer();
});

redimensionner();
creerPoints();
animer();


/* ---------- 2. Formulaire de contact ---------- */
// Ouvre la messagerie du visiteur avec le message déjà rempli
const formulaire = document.getElementById("formulaire");

if (formulaire) {
    formulaire.addEventListener("submit", (e) => {
        e.preventDefault();

        const nom = formulaire.nom.value;
        const email = formulaire.email.value;
        const objet = formulaire.objet.value || "Contact depuis le portfolio";
        const message = formulaire.message.value;

        const corps = `${message}\n\n${nom}\n${email}`;
        window.location.href =
            "mailto:contactportfoliohm@gmail.com" +
            "?subject=" + encodeURIComponent(objet) +
            "&body=" + encodeURIComponent(corps);

        document.getElementById("message-envoi").textContent =
            "Votre messagerie s'ouvre avec le message prêt : il ne reste qu'à l'envoyer.";
    });
}


/* ---------- 3. Copier l'adresse e-mail ---------- */
const boutonCopier = document.getElementById("copier");

if (boutonCopier) {
    boutonCopier.addEventListener("click", () => {
        navigator.clipboard.writeText("contactportfoliohm@gmail.com");
        boutonCopier.textContent = "Adresse copiée";
        setTimeout(() => (boutonCopier.textContent = "Copier l'adresse"), 2000);
    });
}
