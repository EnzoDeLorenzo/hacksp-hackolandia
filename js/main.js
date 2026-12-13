
const apocalypse = document.querySelector(".apocalypse");
const star = document.querySelector(".star-light");
const sky = document.querySelector(".sky");
const planet = document.querySelector(".apocalypse-planet");

const steps = document.querySelectorAll(".story-step");

function updateApocalypse() {

    if (!apocalypse) return;

    const rect = apocalypse.getBoundingClientRect();

    const totalDistance = apocalypse.offsetHeight - window.innerHeight;

    const scrolled = Math.min(
        Math.max(-rect.top, 0),
        totalDistance
    );

    const progress = totalDistance > 0
        ? scrolled / totalDistance
        : 0;

    // Sirius perde luminosidade gradualmente

    const brightness = 1 - progress * 0.85;

    star.style.opacity = brightness;

    star.style.filter = `
        brightness(${brightness})
        saturate(${1 - progress * 0.7})
    `;

    // O céu escurece

    const darkness = Math.floor(progress * 220);

    sky.style.filter = `
        brightness(${1 - progress * 0.85})
        saturate(${1 - progress * 0.9})
    `;

    // O planeta congela

    planet.style.filter = `
        grayscale(${progress})
        brightness(${1 - progress * 0.6})
        contrast(${1 + progress * 0.3})
    `;

    // Alternância das narrativas

    let activeStep = 0;

    if (progress > 0.66) {
        activeStep = 2;
    } else if (progress > 0.33) {
        activeStep = 1;
    }

    steps.forEach((step, index) => {

        step.classList.toggle(
            "active",
            index === activeStep
        );

    });

}

let ticking = false;

window.addEventListener("scroll", () => {

    if (!ticking) {

        window.requestAnimationFrame(() => {

            updateApocalypse();

            ticking = false;

        });

        ticking = true;

    }

}, { passive: true });

updateApocalypse();


// Navegação suave

document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", event => {

        const target = document.querySelector(
            link.getAttribute("href")
        );

        if (target) {

            event.preventDefault();

            target.scrollIntoView({
                behavior: "smooth"
            });

        }

    });

});


/* MENU MOBILE */

const menuToggle = document.querySelector("#menuToggle");
const navLinks = document.querySelector("#navLinks");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {

        const isOpen = navLinks.classList.toggle("open");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

    });

    navLinks.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {
            navLinks.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        });

    });

}
