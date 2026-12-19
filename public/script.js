// Same origin in production; port 5500 is the local Live Server setup
const BACKEND_URL = window.location.port === '5500' ? 'http://localhost:3001' : '';

document.addEventListener('DOMContentLoaded', () => {
    setupMobileMenu();
    setupRevealAnimations();
    setupPricingSelector();
    setupContactForm();
});

function setupPricingSelector() {
    const planCards = document.querySelectorAll('.pricing-grid .product');

    if (!planCards.length) {
        return;
    }

    planCards.forEach((card) => {
        const monthButtons = card.querySelectorAll('.month-chip');
        const pricingBlock = card.querySelector('.plan-pricing');

        if (!monthButtons.length || !pricingBlock) {
            return;
        }

        const updatePrice = (month) => {
            const priceValue = pricingBlock.getAttribute(`data-${month}`);
            const amountEl = pricingBlock.querySelector('.price-amount');
            if (!priceValue || !amountEl) {
                return;
            }
            amountEl.textContent = `₹${priceValue}`;
            const periodEl = pricingBlock.querySelector('.price-period');
            if (periodEl) {
                periodEl.textContent = month === '1' ? 'per month' : `for ${month} months`;
            }
        };

        monthButtons.forEach((button) => {
            button.addEventListener('click', () => {
                const selectedMonth = button.getAttribute('data-month');
                if (!selectedMonth) {
                    return;
                }

                monthButtons.forEach((btn) => {
                    const isActive = btn === button;
                    btn.classList.toggle('active', isActive);
                    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
                });

                updatePrice(selectedMonth);
            });
        });

        updatePrice('1');
    });
}

function setupMobileMenu() {
    const toggleBtn = document.querySelector('.menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');

    if (!toggleBtn || !mobileMenu) {
        return;
    }

    toggleBtn.addEventListener('click', () => {
        const isOpen = !mobileMenu.hasAttribute('hidden');
        if (isOpen) {
            mobileMenu.setAttribute('hidden', '');
            toggleBtn.setAttribute('aria-expanded', 'false');
        } else {
            mobileMenu.removeAttribute('hidden');
            toggleBtn.setAttribute('aria-expanded', 'true');
        }
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            mobileMenu.setAttribute('hidden', '');
            toggleBtn.setAttribute('aria-expanded', 'false');
        });
    });
}

function setupRevealAnimations() {
    const revealItems = document.querySelectorAll('.reveal, .stepBox, .benefits, .product, .Answers-contents');
    if (!revealItems.length) {
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                obs.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12
    });

    revealItems.forEach((item) => observer.observe(item));
}

function setupContactForm() {
    const form = document.getElementById('contactForm');
    const formMessage = document.getElementById('formMessage');
    const successModal = document.getElementById('successModal');
    const okButton = document.getElementById('okButton');
    
    if (!form) {
        return;
    }

    form.reset();

    // Close modal when OK button is clicked
    if (okButton) {
        okButton.addEventListener('click', () => {
            if (successModal) {
                successModal.setAttribute('hidden', '');
            }
        });
    }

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

        const payload = {
            cafe_name: cafeName,
            email,
            phone,
            city,
            message
        };

        const submitButton = form.querySelector('[type="submit"]');
        submitButton.disabled = true;
        setFormMessage(formMessage, '', false);

        try {
            const response = await fetch(`${BACKEND_URL}/submit-inquiry`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(result.error || 'There was an error submitting your inquiry.');
            }

            // Show success modal
            if (successModal) {
                successModal.removeAttribute('hidden');
            }
            form.reset();
        } catch (error) {
            setFormMessage(formMessage, error.message || 'Unable to submit right now. Please try again.', true);
            console.error('Submit inquiry error:', error);
        } finally {
            submitButton.disabled = false;
        }
    });
}

function setFormMessage(target, message, isError) {
    if (!target) {
        return;
    }
    target.textContent = message;
    target.style.color = isError ? '#ff8a8a' : '#4be3c2';
}
