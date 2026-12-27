// QResto website: menu, scroll motion, pricing toggle and contact form.
// Same origin in production; port 5500 is the local Live Server setup
const BACKEND_URL = window.location.port === '5500' ? 'http://localhost:3001' : '';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
    setupMobileMenu();
    setupScrollEffects();
    setupReveal();
    setupPauseOffscreen();
    setupFlowStory();
    setupPricing();
    setupPointerEffects();
    setupContactForm();
});

// Links like /#pricing from other pages can land in the wrong place while the
// font and animations settle, so jump to the section again once the page has loaded.
window.addEventListener('load', () => {
    if (!location.hash || location.hash.length < 2) return;
    let target = null;
    try { target = document.querySelector(location.hash); } catch (e) { return; }
    if (target) target.scrollIntoView({ block: 'start' });
});

/* ---------- mobile menu ---------- */
function setupMobileMenu() {
    const toggleBtn = document.querySelector('.menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    if (!toggleBtn || !mobileMenu) return;

    const setOpen = (open) => {
        if (open) mobileMenu.removeAttribute('hidden');
        else mobileMenu.setAttribute('hidden', '');
        toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggleBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        document.querySelector('.site-header')?.classList.toggle('menu-open', open);
    };

    toggleBtn.addEventListener('click', () => setOpen(mobileMenu.hasAttribute('hidden')));
    mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
}

/* ---------- header, progress bar, active link ---------- */
function setupScrollEffects() {
    const header = document.querySelector('.site-header');
    const bar = document.querySelector('.scroll-progress');
    const links = [...document.querySelectorAll('.nav-links a')];
    const sections = links
        .map((a) => document.querySelector(a.getAttribute('href')))
        .filter(Boolean);
    let ticking = false;

    const update = () => {
        ticking = false;
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        header?.classList.toggle('scrolled', y > 20);
        if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;

        let current = null;
        sections.forEach((sec) => { if (sec.getBoundingClientRect().top < window.innerHeight * 0.4) current = sec; });
        links.forEach((a) => a.classList.toggle('active', current && a.getAttribute('href') === `#${current.id}`));
    };

    window.addEventListener('scroll', () => {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
}

/* ---------- reveal on scroll, with a small stagger inside grids ---------- */
function setupReveal() {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    document.querySelectorAll('.bento, .plans').forEach((group) => {
        [...group.children].forEach((child, i) => child.style.setProperty('--d', `${(i % 4) * 0.08}s`));
    });

    if (reduceMotion || !('IntersectionObserver' in window)) {
        items.forEach((el) => el.classList.add('in'));
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    items.forEach((el) => observer.observe(el));
}

/* ---------- stop looping animations that are off screen (saves battery on phones) ---------- */
function setupPauseOffscreen() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    const blocks = document.querySelectorAll('.hero, .marquee, #flow, #features, #waiters, #pricing, .partner, .final-cta');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => entry.target.classList.toggle('anim-off', !entry.isIntersecting));
    }, { rootMargin: '100px 0px' });
    blocks.forEach((el) => observer.observe(el));
}

/* ---------- "How it works": the step nearest the reading line drives the stage ---------- */
function setupFlowStory() {
    const steps = [...document.querySelectorAll('.flow-step')];
    const stage = document.querySelector('.flow-stage');
    const dots = [...document.querySelectorAll('.flow-dots i')];
    const track = document.querySelector('.flow-steps');
    if (!steps.length || !stage || !track) return;

    // Phones: the steps are cards you swipe sideways. Tablet and desktop: the page scroll drives it.
    const phone = window.matchMedia('(max-width: 760px)');
    let active = '1';
    let pageTicking = false;
    let trackTicking = false;

    const setActive = (n) => {
        if (n === active) return;
        active = n;
        stage.dataset.active = n;
        steps.forEach((s) => s.classList.toggle('is-active', s.dataset.step === n));
        dots.forEach((d) => d.classList.toggle('on', d.dataset.dot === n));
    };

    // Desktop and tablet: the step nearest the middle of the screen
    const updateFromPage = () => {
        pageTicking = false;
        if (phone.matches) return;
        const line = window.innerHeight * 0.5;
        let best = steps[0];
        let bestDist = Infinity;
        steps.forEach((step) => {
            const r = step.getBoundingClientRect();
            const dist = Math.abs(r.top + r.height / 2 - line);
            if (dist < bestDist) { bestDist = dist; best = step; }
        });
        setActive(best.dataset.step);
    };

    // Phone: the card that is snapped into view
    const indexFromTrack = () => {
        const width = steps[0].getBoundingClientRect().width || 1;
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        return Math.max(0, Math.min(steps.length - 1, Math.round(track.scrollLeft / (width + gap))));
    };
    const updateFromTrack = () => {
        trackTicking = false;
        if (phone.matches) setActive(steps[indexFromTrack()].dataset.step);
    };
    const goTo = (index) => {
        const i = Math.max(0, Math.min(steps.length - 1, index));
        track.scrollTo({ left: steps[i].offsetLeft - steps[0].offsetLeft, behavior: 'smooth' });
    };

    window.addEventListener('scroll', () => {
        if (!pageTicking) { pageTicking = true; requestAnimationFrame(updateFromPage); }
    }, { passive: true });
    track.addEventListener('scroll', () => {
        if (!trackTicking) { trackTicking = true; requestAnimationFrame(updateFromTrack); }
    }, { passive: true });

    // Phone: tap a dot to jump to that step (the dots are only buttons on phone)
    const labelDots = () => dots.forEach((dot, i) => {
        if (phone.matches) {
            dot.setAttribute('role', 'button');
            dot.setAttribute('tabindex', '0');
            dot.setAttribute('aria-label', `Show step ${i + 1}`);
        } else {
            ['role', 'tabindex', 'aria-label'].forEach((a) => dot.removeAttribute(a));
        }
    });
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => { if (phone.matches) goTo(i); });
        dot.addEventListener('keydown', (e) => {
            if (phone.matches && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); goTo(i); }
        });
    });

    // Phone: a sideways swipe on the screen above changes the step too (up and down still scrolls the page)
    let startX = 0;
    let startY = 0;
    let tracking = false;
    stage.addEventListener('touchstart', (e) => {
        if (!phone.matches || e.touches.length !== 1) return;
        tracking = true;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
        if (!tracking) return;
        tracking = false;
        const t = e.changedTouches[0];
        const dx = t.clientX - startX;
        const dy = t.clientY - startY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
            goTo(indexFromTrack() + (dx < 0 ? 1 : -1));
        }
    }, { passive: true });

    const refresh = () => (phone.matches ? updateFromTrack() : updateFromPage());
    window.addEventListener('resize', refresh);
    phone.addEventListener?.('change', () => { track.scrollLeft = 0; labelDots(); refresh(); });
    labelDots();
    refresh();
}

/* ---------- pricing: one period switch for all plans ---------- */
function setupPricing() {
    const wrap = document.querySelector('.duration');
    const buttons = [...document.querySelectorAll('.dur')];
    const pill = document.querySelector('.dur-pill');
    const plans = [...document.querySelectorAll('.plan[data-prices]')];
    if (!wrap || !buttons.length || !plans.length) return;

    const rupees = (n) => Math.round(n).toLocaleString('en-IN');

    const movePill = (btn) => {
        if (!pill) return;
        pill.style.left = `${btn.offsetLeft}px`;
        pill.style.width = `${btn.offsetWidth}px`;
    };

    const animateNumber = (el, to) => {
        const from = Number(String(el.textContent).replace(/[^\d]/g, '')) || 0;
        el.dataset.target = String(to);
        if (reduceMotion || from === to) { el.textContent = rupees(to); return; }
        let start = null;
        const dur = 550;
        const step = (now) => {
            if (start === null) start = now;
            const t = Math.max(0, Math.min(1, (now - start) / dur));
            const eased = 1 - Math.pow(1 - t, 3);
            if (el.dataset.target !== String(to)) return;
            el.textContent = rupees(from + (to - from) * eased);
            if (t < 1) requestAnimationFrame(step);
            else el.textContent = rupees(to);
        };
        requestAnimationFrame(step);
        el.classList.remove('bump');
        void el.offsetWidth;
        el.classList.add('bump');
    };

    const show = (months) => {
        plans.forEach((plan) => {
            let prices;
            try { prices = JSON.parse(plan.dataset.prices); } catch { return; }
            const total = Number(prices[months]);
            const monthly = Number(prices['1']);
            if (!total) return;
            animateNumber(plan.querySelector('.amt'), total);
            plan.querySelector('.per').textContent = months === '1' ? '/ month' : `/ ${months} months`;
            const note = plan.querySelector('.price-note');
            if (months === '1') {
                note.innerHTML = '&nbsp;';
            } else {
                const perMonth = total / Number(months);
                const save = Math.round((1 - total / (monthly * Number(months))) * 100);
                note.textContent = `₹${rupees(perMonth)} a month${save > 0 ? ` · save ${save}%` : ''}`;
            }
        });
    };

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            buttons.forEach((b) => {
                const on = b === btn;
                b.classList.toggle('on', on);
                b.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            movePill(btn);
            show(btn.dataset.months);
        });
    });

    const placeActive = () => movePill(buttons.find((b) => b.classList.contains('on')) || buttons[0]);
    placeActive();
    window.addEventListener('resize', placeActive);
    if (document.fonts?.ready) document.fonts.ready.then(placeActive);
}

/* ---------- desktop-only pointer effects: card spotlight, hero tilt, glow, magnetic buttons ---------- */
function setupPointerEffects() {
    if (!finePointer || reduceMotion) return;

    document.querySelectorAll('.spot').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - r.left}px`);
            card.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
    });

    const hero = document.querySelector('.hero');
    const tilt = document.querySelector('.tilt');
    if (hero && tilt) {
        hero.addEventListener('pointermove', (e) => {
            const r = hero.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            tilt.style.setProperty('--ry', `${x * 12}deg`);
            tilt.style.setProperty('--rx', `${-y * 10}deg`);
        });
        hero.addEventListener('pointerleave', () => {
            tilt.style.setProperty('--ry', '0deg');
            tilt.style.setProperty('--rx', '0deg');
        });
    }

    const glow = document.querySelector('.cursor-glow');
    if (glow) {
        let gx = 0; let gy = 0; let raf = 0;
        window.addEventListener('pointermove', (e) => {
            gx = e.clientX; gy = e.clientY;
            glow.classList.add('on');
            if (!raf) raf = requestAnimationFrame(() => { raf = 0; glow.style.transform = `translate(${gx}px, ${gy}px)`; });
        }, { passive: true });
        document.addEventListener('pointerleave', () => glow.classList.remove('on'));
    }

    document.querySelectorAll('.magnetic').forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
            const r = btn.getBoundingClientRect();
            const x = e.clientX - r.left - r.width / 2;
            const y = e.clientY - r.top - r.height / 2;
            btn.style.translate = `${x * 0.18}px ${y * 0.3}px`;
        });
        btn.addEventListener('pointerleave', () => { btn.style.translate = ''; });
    });
}

/* ---------- contact form (posts to /submit-inquiry, same as before) ---------- */
function setupContactForm() {
    const form = document.getElementById('contactForm');
    const formMessage = document.getElementById('formMessage');
    const successModal = document.getElementById('successModal');
    const okButton = document.getElementById('okButton');
    if (!form) return;

    form.reset();

    const closeModal = () => successModal?.setAttribute('hidden', '');
    okButton?.addEventListener('click', closeModal);
    successModal?.addEventListener('click', (e) => { if (e.target === successModal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const cafeName = document.getElementById('cafe-name').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.replace(/[\s-]/g, '').replace(/^(\+91|91(?=\d{10}$)|0(?=\d{10}$))/, '');
        const city = document.getElementById('city').value.trim();
        const message = document.getElementById('message').value.trim();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phonePattern = /^\d{10}$/;

        if (!cafeName || !email || !phone || !city || !message) {
            setFormMessage(formMessage, 'Please fill all required fields.', true);
            return;
        }
        if (!emailPattern.test(email)) {
            setFormMessage(formMessage, 'Please enter a valid email address.', true);
            return;
        }
        if (!phonePattern.test(phone)) {
            setFormMessage(formMessage, 'Please enter a valid 10-digit phone number.', true);
            return;
        }

        // Hidden box that only bots fill in; sent as is so the server can drop those
        const website = form.querySelector('[name="website"]')?.value || '';
        const payload = { cafe_name: cafeName, email, phone, city, message, website };
        const submitButton = form.querySelector('[type="submit"]');
        submitButton.disabled = true;
        setFormMessage(formMessage, '', false);

        try {
            await sendEnquiry(payload);
            successModal?.removeAttribute('hidden');
            okButton?.focus();
            form.reset();
        } catch (error) {
            setFormMessage(formMessage, error.message || 'Unable to submit right now. Please try again.', true);
            console.error('Submit inquiry error:', error);
        } finally {
            submitButton.disabled = false;
        }
    });
}

// QResto app server: messages sent here show up in the admin panel under Enquiries.
// Set in <meta name="qresto-api"> so a test copy can point somewhere else.
const ENQUIRY_API = (document.querySelector('meta[name="qresto-api"]')?.content || '').replace(/\/+$/, '');

async function postJson(url, payload) {
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    const result = await response.json().catch(() => ({}));
    return { response, result };
}

/**
 * Sends the contact form to the app server, which alerts the admin panel. If that server
 * can't be reached or isn't set up for messages yet, it falls back to the website's own
 * endpoint, so a message is never lost while the app server is being set up.
 */
async function sendEnquiry(payload) {
    if (ENQUIRY_API) {
        try {
            const { response, result } = await postJson(`${ENQUIRY_API}/api/enquiries`, payload);
            if (response.ok) return;
            // 400 (bad input) and 429 (too many) are real answers: show them
            if (response.status === 400 || response.status === 429) {
                throw new Error(result.error || 'There was an error submitting your inquiry.');
            }
        } catch (error) {
            if (error instanceof Error && !(error instanceof TypeError)) throw error;
            // TypeError: network or CORS failure, so try the fallback below
        }
    }
    const { cafe_name, email, phone, city, message } = payload;
    const { response, result } = await postJson(`${BACKEND_URL}/submit-inquiry`, { cafe_name, email, phone, city, message });
    if (!response.ok) {
        throw new Error(result.error || 'There was an error submitting your inquiry.');
    }
}

function setFormMessage(target, message, isError) {
    if (!target) return;
    target.textContent = message;
    target.style.color = isError ? '#ff8a8a' : '#3ddc97';
}
