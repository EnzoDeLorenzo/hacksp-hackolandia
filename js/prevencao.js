
const checklist = document.querySelector("#checklistItems");
const progressNumber = document.querySelector("#progressNumber");
const progressFill = document.querySelector("#progressFill");
const checklistMessage = document.querySelector("#checklistMessage");

function updateProgress() {
    const items = checklist.querySelectorAll('input[type="checkbox"]');
    const completed = checklist.querySelectorAll('input[type="checkbox"]:checked');

    const percentage = Math.round((completed.length / items.length) * 100);

    progressNumber.textContent = `${percentage}%`;
    progressFill.style.width = `${percentage}%`;

    if (percentage === 100) {
        checklistMessage.textContent =
            "Preparação concluída! Continue revisando seu plano periodicamente.";
    } else if (percentage >= 50) {
        checklistMessage.textContent =
            "Você está avançando. Continue preparando seu plano.";
    } else if (percentage > 0) {
        checklistMessage.textContent =
            "Bom começo. Cada item concluído aumenta sua preparação.";
    } else {
        checklistMessage.textContent =
            "Sua preparação começa com o primeiro passo.";
    }
}

checklist.addEventListener("change", updateProgress);

// Menu responsivo
const menuToggle = document.querySelector("#menuToggle");
const navLinks = document.querySelector("#navLinks");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

updateProgress();
