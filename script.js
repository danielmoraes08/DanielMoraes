// =====================================
// MOUSE POSITION (used by particles)
// =====================================
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

// =====================================
// LANGUAGE SWITCHER (i18n)
// =====================================
const SUPPORTED_LANGS = ['pt', 'en'];

function getStoredLang() {
    const stored = localStorage.getItem('lang');
    if (stored && SUPPORTED_LANGS.includes(stored)) return stored;
    return 'pt';
}

function applyLang(lang) {
    if (!SUPPORTED_LANGS.includes(lang)) lang = 'pt';
    const dict = window.translations || {};

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        const entry = dict[key];
        if (!entry || entry[lang] == null) return;
        const target = el.dataset.i18nAttr;
        if (target) {
            el.setAttribute(target, entry[lang]);
            el.textContent = entry[lang];
        } else {
            el.innerHTML = entry[lang];
        }
    });

    // Swap CV/Resume links based on language
    const cvHref = lang === 'pt' ? 'Curriculo.html' : 'Resume.html';
    document.querySelectorAll('[href="Curriculo.html"], [href="Resume.html"]').forEach(a => {
        a.setAttribute('href', cvHref);
    });

    // Update <html lang> + <title> + <meta description>
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
    if (window.metaTranslations) {
        document.title = window.metaTranslations.title[lang];
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) metaDesc.setAttribute('content', window.metaTranslations.description[lang]);
    }

    // Update active state on buttons
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    // Notify typing animation
    window.currentLang = lang;
    if (typeof window.refreshTypingPhrases === 'function') {
        window.refreshTypingPhrases();
    }

    localStorage.setItem('lang', lang);
}

document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => applyLang(btn.dataset.lang));
});

// Apply stored language on load
applyLang(getStoredLang());

// =====================================
// PARTICLE NETWORK CANVAS
// =====================================
const canvas = document.getElementById('particles');
if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    const PARTICLE_COUNT = window.innerWidth < 768 ? 30 : 70;
    const CONNECTION_DIST = 130;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.size = Math.random() * 1.5 + 0.5;
            this.life = Math.random();
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.life += 0.005;
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

            // Repel from mouse
            const dx = this.x - mouseX;
            const dy = this.y - mouseY;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < 120) {
                const force = (120 - dist) / 120;
                this.x += (dx / dist) * force * 1.5;
                this.y += (dy / dist) * force * 1.5;
            }
        }
        draw() {
            const pulse = 0.5 + Math.sin(this.life * 2) * 0.5;
            ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + pulse * 0.3})`;
            ctx.shadowBlur = 6;
            ctx.shadowColor = '#ffffff';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if (dist < CONNECTION_DIST) {
                    const opacity = (1 - dist / CONNECTION_DIST) * 0.2;
                    ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
                    ctx.lineWidth = 0.6;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        drawConnections();
        requestAnimationFrame(animate);
    }
    animate();
}

// =====================================
// MOBILE NAVIGATION
// =====================================
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');

navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
});

document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// =====================================
// NAVBAR SCROLL EFFECT
// =====================================
const navbar = document.querySelector('.navbar');
const scrollTopBtn = document.getElementById('scroll-top');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');

    if (window.scrollY > 500) scrollTopBtn.classList.add('show');
    else scrollTopBtn.classList.remove('show');
});

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// =====================================
// ACTIVE NAV LINK ON SCROLL
// =====================================
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
});

// =====================================
// TYPING ANIMATION
// =====================================
const typedText = document.getElementById('typed-text');
let phrases = (window.typingPhrases && window.typingPhrases[window.currentLang || 'pt']) || [
    'Desenvolvedor de Sistemas',
    'Estudante na Etec de Cotia',
    'Front-End & Back-End',
    'Em busca de oportunidades'
];

let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typingSpeed = 100;

window.refreshTypingPhrases = function () {
    const lang = window.currentLang || 'pt';
    if (window.typingPhrases && window.typingPhrases[lang]) {
        phrases = window.typingPhrases[lang];
        phraseIndex = phraseIndex % phrases.length;
        charIndex = 0;
        isDeleting = false;
        if (typedText) typedText.textContent = '';
    }
};

function type() {
    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
        typedText.textContent = currentPhrase.substring(0, charIndex - 1);
        charIndex--;
        typingSpeed = 40;
    } else {
        typedText.textContent = currentPhrase.substring(0, charIndex + 1);
        charIndex++;
        typingSpeed = 90;
    }

    if (!isDeleting && charIndex === currentPhrase.length) {
        typingSpeed = 2000;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typingSpeed = 500;
    }

    setTimeout(type, typingSpeed);
}

setTimeout(type, 1000);

// =====================================
// SCRAMBLE TEXT EFFECT (Hero title on load)
// =====================================
class TextScramble {
    constructor(el) {
        this.el = el;
        this.chars = '!<>-_\\/[]{}—=+*^?#________';
        this.update = this.update.bind(this);
    }
    setText(newText) {
        const oldText = this.el.innerText;
        const length = Math.max(oldText.length, newText.length);
        const promise = new Promise(resolve => this.resolve = resolve);
        this.queue = [];
        for (let i = 0; i < length; i++) {
            const from = oldText[i] || '';
            const to = newText[i] || '';
            const start = Math.floor(Math.random() * 40);
            const end = start + Math.floor(Math.random() * 40);
            this.queue.push({ from, to, start, end });
        }
        cancelAnimationFrame(this.frameRequest);
        this.frame = 0;
        this.update();
        return promise;
    }
    update() {
        let output = '';
        let complete = 0;
        for (let i = 0, n = this.queue.length; i < n; i++) {
            let { from, to, start, end, char } = this.queue[i];
            if (this.frame >= end) {
                complete++;
                output += to;
            } else if (this.frame >= start) {
                if (!char || Math.random() < 0.28) {
                    char = this.chars[Math.floor(Math.random() * this.chars.length)];
                    this.queue[i].char = char;
                }
                output += `<span style="color:var(--accent);opacity:0.7">${char}</span>`;
            } else {
                output += from;
            }
        }
        this.el.innerHTML = output;
        if (complete === this.queue.length) {
            this.resolve();
        } else {
            this.frameRequest = requestAnimationFrame(this.update);
            this.frame++;
        }
    }
}

const gradientText = document.querySelector('.gradient-text');
if (gradientText) {
    const fx = new TextScramble(gradientText);
    setTimeout(() => fx.setText('Moraes'), 600);
}

// =====================================
// REVEAL ON SCROLL
// =====================================
const revealElements = document.querySelectorAll(
    '.section-header, .about-text, .about-card, .skill-card, .project-card, .contact-card, .contact-text, .section-subtitle, .timeline-item, .project-featured, .cert-card, .languages-block'
);

revealElements.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
            setTimeout(() => entry.target.classList.add('visible'), i * 60);
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

revealElements.forEach(el => revealObserver.observe(el));

// =====================================
// ANIMATE SKILL BARS
// =====================================
const skillBars = document.querySelectorAll('.skill-progress');
const skillsSection = document.querySelector('.skills');

const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            skillBars.forEach((bar, i) => {
                setTimeout(() => bar.classList.add('animate'), i * 100);
            });
            skillObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.3 });

if (skillsSection) skillObserver.observe(skillsSection);

// =====================================
// ANIMATE LANGUAGE BARS
// =====================================
const langBars = document.querySelectorAll('.lang-progress');
const langSection = document.querySelector('.languages-block');

const langObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            langBars.forEach((bar, i) => {
                setTimeout(() => bar.classList.add('animate'), i * 150);
            });
            langObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.3 });

if (langSection) langObserver.observe(langSection);

// =====================================
// COUNTER ANIMATION
// =====================================
const counters = document.querySelectorAll('.stat-number');

const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            counters.forEach(counter => {
                const target = parseInt(counter.dataset.target);
                const duration = 1500;
                const increment = target / (duration / 16);
                let current = 0;

                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        counter.textContent = Math.ceil(current);
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.textContent = target;
                    }
                };

                updateCounter();
            });
            counterObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

const aboutStats = document.querySelector('.about-stats');
if (aboutStats) counterObserver.observe(aboutStats);

// =====================================
// MAGNETIC BUTTONS
// =====================================
document.querySelectorAll('.btn, .hero-socials a, .contact-card').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });
    btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
    });
});

// =====================================
// CONSOLE EASTER EGG
// =====================================
console.log(
    '%cSISTEMA INICIALIZADO',
    'font-size: 22px; font-weight: bold; color: #ffffff; padding: 10px; text-shadow: 0 0 10px #ffffff;'
);
console.log(
    '%c> Acesso autorizado.\n> Daniel Moraes :: Desenvolvedor de Sistemas\n> Status: Procurando estágio',
    'font-size: 13px; color: #a1a1aa; font-family: monospace; line-height: 1.8;'
);
console.log(
    '%cLinkedIn: https://www.linkedin.com/in/danielmoraes08/\nGitHub:   https://github.com/danielmoraes08',
    'font-size: 12px; color: #d4d4dc; font-family: monospace;'
);
