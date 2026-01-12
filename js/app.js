/* =========================================
   PROMPTEDU CORE ENGINE (FINAL BUILD - STABLE)
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Visuelle Effekte starten
    initParticles();

    // 2. Inhalte aus data.js laden
    initContent();

    // 3. Interaktionen (Suche, FAQ, Menü) aktivieren
    setupInteractions();

    // 4. Wizard (Tutorial) Logik starten
    initWizard();

    // 5. Datenschutz & System-Checks
    checkPrivacy();
    toggleScrollBtn(); // Check beim Laden

    // 6. Stats Sensor scharfschalten
    runStatsAnimation();
});

/* -----------------------------------------
   1. CONTENT RENDERER (LÄDT DATEN)
   ----------------------------------------- */
function initContent() {
    // Sicherheitscheck: Existiert appData?
    if (typeof appData === 'undefined') {
        console.error("KRITISCH: data.js nicht geladen!");
        return;
    }

    // Hero & Story
    setHTML('hero-h1', appData.hero.title);
    setHTML('hero-p', appData.hero.subtitle);

    setText('story-h2', appData.story.headline);
    setHTML('story-p', appData.story.description);

    const vidFrame = document.getElementById('video-frame');
    if (vidFrame) vidFrame.src = `https://www.youtube.com/embed/${appData.story.videoID}`;

    setText('about-h2', appData.about.headline);
    setText('about-p', appData.about.text);

    // Features
    renderGrid('features-grid', appData.features, item => `
        <div class="feature-card">
            <span class="feature-icon">${item.icon}</span>
            <h3>${item.title}</h3>
            <p style="color:var(--text-muted)">${item.text}</p>
        </div>
    `);

    // Stats (Nur HTML Gerüst, Zahlen kommen später)
    const statsContainer = document.getElementById('stats-grid');
    if (statsContainer) {
        statsContainer.innerHTML = '';
        appData.stats.forEach(s => {
            statsContainer.innerHTML += `
                <div class="stat-card">
                    <span class="stat-number" data-target="${s.value}">0</span>
                    <span class="stat-label">${s.label}</span>
                </div>
            `;
        });
    }

    // Prompts (Bibliothek)
    renderPrompts(appData.prompts);

    // Labor (Generatoren)
    renderGrid('generator-grid', appData.generators, item => `
        <div class="card" style="border-top: 4px solid var(--neon-purple); background: linear-gradient(180deg, rgba(139, 92, 246, 0.05) 0%, rgba(20,20,20,0) 100%);">
            <span class="badge" style="color:var(--neon-purple); border-color:var(--neon-purple)">${item.badge}</span>
            <div style="color:var(--text-muted); font-size:0.8rem; margin-bottom:0.5rem; text-transform:uppercase; letter-spacing:1px;">${item.level}</div>
            <h3>${item.title}</h3>
            <p>${item.desc}</p>
            <button class="btn btn-primary" style="background:var(--bg-surface); border:1px solid var(--neon-purple); color:var(--neon-purple)" 
                onclick="copyText(this, '${escapeHtml(item.content)}')">
                Generator Kopieren
            </button>
        </div>
    `);

    // Simulationen
    renderGrid('sim-grid', appData.simulations, item => `
        <div class="card" style="border-top: 4px solid var(--neon-cyan)">
            <span class="badge" style="color:var(--neon-cyan)">${item.badge}</span>
            <h3>${item.title}</h3>
            <p>${item.desc}</p>
            <div class="btn-group">
                <a href="${item.yt}" target="_blank" class="btn btn-yt">▶ Video</a>
                <a href="${item.web}" target="_blank" class="btn btn-web">🌐 Starten</a>
            </div>
        </div>
    `);

    // Top 10
    renderGrid('top10-grid', appData.top10, item => `
        <div class="card top10-card">
            <div class="rank-badge">${item.rank}</div>
            <h3>${item.title}</h3>
            <p>${item.desc}</p>
            <button class="btn btn-primary" style="background:var(--bg-surface); border:1px solid var(--neon-gold); color:var(--neon-gold)" 
                onclick="copyText(this, '${escapeHtml(item.content)}')">
                Prompt Kopieren
            </button>
        </div>
    `);

    // FAQ
    renderGrid('faq-container', appData.faq, item => `
        <div class="faq-item">
            <div class="faq-question">${item.q} <span>+</span></div>
            <div class="faq-answer">${item.a}</div>
        </div>
    `);

    // Umfrage
    const surveyFrame = document.getElementById('survey-frame');
    if (surveyFrame && appData.surveyUrl) surveyFrame.src = appData.surveyUrl;
}

/* -----------------------------------------
   2. WIZARD LOGIK
   ----------------------------------------- */
function initWizard() {
    const wizardSteps = document.querySelectorAll('.wizard-step');
    const prevBtn = document.getElementById('prev-step');
    const nextBtn = document.getElementById('next-step');
    const stepCounter = document.getElementById('step-counter');
    const progressFill = document.getElementById('progress-fill');

    let currentStep = 0;

    if (prevBtn && nextBtn && wizardSteps.length > 0) {
        function updateWizardUI() {
            wizardSteps.forEach((step, index) => {
                step.classList.remove('active');
                if (index === currentStep) step.classList.add('active');
            });

            prevBtn.disabled = (currentStep === 0);
            prevBtn.style.opacity = (currentStep === 0) ? "0.5" : "1";

            if (currentStep === wizardSteps.length - 1) {
                nextBtn.innerHTML = "Verstanden ✅";
                nextBtn.style.background = "var(--neon-green)";
                nextBtn.style.color = "#000";
            } else {
                nextBtn.innerHTML = "Weiter";
                nextBtn.style.background = "";
                nextBtn.style.color = "";
            }

            const progress = ((currentStep + 1) / wizardSteps.length) * 100;
            if (progressFill) progressFill.style.width = `${progress}%`;
            if (stepCounter) stepCounter.innerText = `Schritt ${currentStep + 1} / ${wizardSteps.length}`;
        }

        nextBtn.addEventListener('click', () => {
            if (currentStep < wizardSteps.length - 1) {
                currentStep++;
                updateWizardUI();
            } else {
                window.scrollBy({ top: 400, behavior: 'smooth' });
            }
        });

        prevBtn.addEventListener('click', () => {
            if (currentStep > 0) {
                currentStep--;
                updateWizardUI();
            }
        });
        updateWizardUI();
    }
}

/* -----------------------------------------
   3. SYSTEM PROTOCOLS (LEGAL, SCROLL, MODALS)
   ----------------------------------------- */

// SCROLL TO TOP (Klassen-basiert)
const scrollBtn = document.getElementById('scroll-top');

function toggleScrollBtn() {
    if (!scrollBtn) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    if (scrollTop > 100) {
        scrollBtn.classList.add('visible');
    } else {
        scrollBtn.classList.remove('visible');
    }
}
window.addEventListener('scroll', toggleScrollBtn);


// MODALS (Impressum & Privacy)
window.openImpressumModal = function () {
    const contentBox = document.getElementById('impressum-text-body');
    if (typeof appData !== 'undefined' && appData.impressum) {
        contentBox.innerHTML = appData.impressum;
    } else {
        contentBox.innerHTML = "<p>Lade System-Daten...</p>";
    }
    const modal = document.getElementById('impressum-modal');
    if (modal) modal.style.display = 'flex';
}

window.closeImpressumModal = function () {
    const modal = document.getElementById('impressum-modal');
    if (modal) modal.style.display = 'none';
}

window.openPrivacyModal = function () {
    const modal = document.getElementById('privacy-modal');
    if (modal) modal.style.display = 'flex';
}

window.closePrivacyModal = function () {
    const modal = document.getElementById('privacy-modal');
    if (modal) modal.style.display = 'none';
}

// COOKIES
function checkPrivacy() {
    const banner = document.getElementById('cookie-banner');
    if (!localStorage.getItem('promptedu_consent')) {
        if (banner) banner.style.display = 'block';
    }
}

window.acceptCookies = function () {
    localStorage.setItem('promptedu_consent', 'true');
    const banner = document.getElementById('cookie-banner');
    if (banner) banner.style.display = 'none';
}

// GHOST MODE
let docTitle = document.title;
window.addEventListener("blur", () => {
    document.title = "⚠️ System Paused...";
});
window.addEventListener("focus", () => {
    document.title = docTitle;
});


/* -----------------------------------------
   4. STATS ANIMATION (MIT SENSOR)
   ----------------------------------------- */
function runStatsAnimation() {
    const statsSection = document.getElementById('stats-grid');
    if (!statsSection) return;

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                startCounting();
                obs.disconnect();
            }
        });
    }, { threshold: 0.3 });

    observer.observe(statsSection);
}

function startCounting() {
    const counters = document.querySelectorAll('.stat-number');
    counters.forEach(counter => {
        const target = +counter.getAttribute('data-target');
        const duration = 4500; // 4.5 Sekunden Laufzeit
        const start = performance.now();

        function step(currentTime) {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 4);

            counter.innerText = Math.floor(easeOut * target);

            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                counter.innerText = target;
            }
        }
        requestAnimationFrame(step);
    });
}


/* -----------------------------------------
   5. VISUALS & HELPERS
   ----------------------------------------- */

// COPY TEXT FIX (Behält Farbe!)
window.copyText = function (btn, text) {
    navigator.clipboard.writeText(text).then(() => {
        // Zustand speichern
        const originalText = btn.innerText;
        const originalBackground = btn.style.background;
        const originalColor = btn.style.color;
        const originalBorder = btn.style.border;

        // Erfolg anzeigen
        btn.innerText = "Kopiert! ✅";
        btn.style.background = "#10b981";
        btn.style.color = "#000";
        btn.style.border = "1px solid #10b981";

        // Reset nach 2 Sekunden
        setTimeout(() => {
            btn.innerText = originalText;
            btn.style.background = originalBackground;
            btn.style.color = originalColor;
            btn.style.border = originalBorder;
        }, 2000);
    });
}

// PARTIKEL
function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    window.addEventListener('resize', resize);
    resize();
    let particles = [];
    const particleCount = window.innerWidth < 768 ? 30 : 60;
    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * canvas.width, y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
            size: Math.random() * 2 + 1
        });
    }
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach((p, index) => {
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(59, 130, 246, 0.4)"; ctx.fill();
            for (let j = index; j < particles.length; j++) {
                const p2 = particles[j];
                const dx = p.x - p2.x; const dy = p.y - p2.y; const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    ctx.beginPath(); ctx.strokeStyle = `rgba(59, 130, 246, ${0.1 - dist / 1500})`;
                    ctx.lineWidth = 1; ctx.moveTo(p.x, p.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
                }
            }
        });
        requestAnimationFrame(animate);
    }
    animate();
}

function setText(id, text) { const el = document.getElementById(id); if (el) el.innerText = text; }
function setHTML(id, html) { const el = document.getElementById(id); if (el) el.innerHTML = html; }

function renderGrid(id, data, templateFn) {
    const el = document.getElementById(id);
    if (el && data) el.innerHTML = data.map(templateFn).join('');
}

function renderPrompts(data) {
    renderGrid('prompt-grid', data, item => `
        <div class="card">
            ${item.isNew ? '<span class="badge" style="color:var(--neon-green); border-color:var(--neon-green)">NEU</span>' : `<span class="badge">${item.category}</span>`}
            <h3>${item.title}</h3>
            <p>${item.desc}</p>
            <button class="btn btn-primary" onclick="copyText(this, '${escapeHtml(item.content)}')">Prompt Kopieren</button>
        </div>
    `);
}

function setupInteractions() {
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = appData.prompts.filter(p =>
                p.title.toLowerCase().includes(term) || p.category.toLowerCase().includes(term) || p.desc.toLowerCase().includes(term)
            );
            renderPrompts(filtered);
        });
    }

    const faqContainer = document.getElementById('faq-container');
    if (faqContainer) {
        faqContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('faq-question') || e.target.parentElement.classList.contains('faq-question')) {
                const el = e.target.classList.contains('faq-question') ? e.target : e.target.parentElement;
                el.classList.toggle('active');
                const icon = el.querySelector('span');
                icon.textContent = el.classList.contains('active') ? '-' : '+';
            }
        });
    }

    const hamburger = document.querySelector('.hamburger');
    const menu = document.querySelector('.nav-menu');
    if (hamburger && menu) {
        hamburger.addEventListener('click', () => {
            menu.classList.toggle('active');
            const bars = hamburger.querySelectorAll('.bar');
            if (menu.classList.contains('active')) {
                bars[0].style.transform = "rotate(45deg) translate(5px, 6px)";
                bars[1].style.opacity = "0";
                bars[2].style.transform = "rotate(-45deg) translate(5px, -6px)";
            } else {
                bars[0].style.transform = "none";
                bars[1].style.opacity = "1";
                bars[2].style.transform = "none";
            }
        });
    }
}

function escapeHtml(text) {
    return text.replace(/'/g, "\\'").replace(/"/g, '&quot;').replace(/\n/g, '\\n');
}