
const supabaseClient = window.supabaseClient;

// ======================================
// ELEMENTOS
// ======================================

const ideasCarousel = document.querySelector("#ideasCarousel");
const previousIdea = document.querySelector("#previousIdea");
const nextIdea = document.querySelector("#nextIdea");
const carouselIndicators = document.querySelector("#carouselIndicators");

const menuToggle = document.querySelector("#menuToggle");
const navLinks = document.querySelector("#navLinks");

const accountLink = document.querySelector("#accountLink");
const navSubmitButton = document.querySelector("#navSubmitButton");
const heroSubmitButton = document.querySelector("#heroSubmitButton");
const submitIdeaButton = document.querySelector("#submitIdeaButton");

// ======================================
// ESTADO
// ======================================

let approvedIdeas = [];
let currentIdea = 0;

// ======================================
// AUTENTICAÇÃO E REDIRECIONAMENTO
// ======================================

async function setupAccountLinks() {
    if (!supabaseClient) {
        console.error("Supabase não foi inicializado.");
        return;
    }

    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Erro ao verificar sessão:", error);
        return;
    }

    const isLoggedIn = Boolean(data.session);

    const destination = isLoggedIn
        ? "dashboard.html"
        : "entrar.html";

    if (accountLink) {
        accountLink.href = destination;
        accountLink.textContent = isLoggedIn
            ? "Minha conta"
            : "Entrar";
    }

    if (navSubmitButton) {
        navSubmitButton.href = destination;
    }

    if (heroSubmitButton) {
        heroSubmitButton.href = destination;
    }

    if (submitIdeaButton) {
        submitIdeaButton.href = destination;
    }
}

// ======================================
// CARROSSEL
// ======================================

function getVisibleCardsCount() {
    if (window.matchMedia("(max-width: 650px)").matches) {
        return 1;
    }

    if (window.matchMedia("(max-width: 950px)").matches) {
        return 2;
    }

    return 3;
}

// ======================================
// SÍMBOLOS DAS CATEGORIAS
// ======================================

function getCategorySymbol(category) {
    const symbols = {
        "Energia": "⚡",
        "Tecnologia": "⌘",
        "Ciência": "◎",
        "Infraestrutura": "⌂",
        "Alimentação": "◇",
        "Comunicação": "⌁",
        "Transporte": "↗",
        "Saúde": "+",
        "Meio ambiente": "♧",
        "Outra": "✳",
        "Outros": "✳"
    };

    return symbols[category] || "✳";
}

// ======================================
// CRIAÇÃO DOS CARTÕES
// ======================================

function createIdeaCard(idea) {
    const card = document.createElement("article");
    card.className = "idea-card card-enter";

    const top = document.createElement("div");
    top.className = "idea-card-top";

    const category = document.createElement("span");
    category.className = "idea-category";
    category.textContent = idea.category;

    const status = document.createElement("span");
    status.className = "idea-status approved";
    status.textContent = "APROVADA";

    top.append(category, status);

    const symbol = document.createElement("div");
    symbol.className = "idea-symbol";
    symbol.textContent = getCategorySymbol(idea.category);

    const title = document.createElement("h3");
    title.textContent = idea.title;

    const description = document.createElement("p");
    description.textContent = idea.description;

    const author = document.createElement("div");
    author.className = "idea-author";

    const avatar = document.createElement("span");
    avatar.className = "author-avatar";

    avatar.textContent = (idea.author_name || "?")
        .trim()
        .charAt(0)
        .toUpperCase();

    const authorInformation = document.createElement("div");

    const authorName = document.createElement("strong");
    authorName.textContent = idea.author_name || "Contribuidor";

    const authorLabel = document.createElement("small");
    authorLabel.textContent = "Contribuidor da Hackolândia";

    authorInformation.append(authorName, authorLabel);
    author.append(avatar, authorInformation);

    card.append(top, symbol, title, description, author);

    return card;
}

// ======================================
// ESTADO VAZIO
// ======================================

function renderEmptyState(message) {
    ideasCarousel.innerHTML = "";
    carouselIndicators.innerHTML = "";

    const empty = document.createElement("div");
    empty.className = "empty-ideas carousel-empty";

    const symbol = document.createElement("span");
    symbol.textContent = "◇";

    const text = document.createElement("p");
    text.textContent = message;

    empty.append(symbol, text);
    ideasCarousel.appendChild(empty);

    previousIdea.disabled = true;
    nextIdea.disabled = true;
}

// ======================================
// RENDERIZAÇÃO DO CARROSSEL
// ======================================

function renderCarousel() {
    ideasCarousel.innerHTML = "";
    carouselIndicators.innerHTML = "";

    if (approvedIdeas.length === 0) {
        renderEmptyState(
            "Ainda não existem soluções aprovadas. Seja o primeiro a contribuir!"
        );
        return;
    }

    const visibleCount = Math.min(
        getVisibleCardsCount(),
        approvedIdeas.length
    );

    for (let i = 0; i < visibleCount; i++) {
        const ideaIndex =
            (currentIdea + i) % approvedIdeas.length;

        const card = createIdeaCard(approvedIdeas[ideaIndex]);

        ideasCarousel.appendChild(card);
    }

    approvedIdeas.forEach((idea, index) => {
        const indicator = document.createElement("button");

        indicator.type = "button";

        indicator.setAttribute(
            "aria-label",
            `Mostrar ideias a partir da posição ${index + 1}`
        );

        if (index === currentIdea) {
            indicator.classList.add("active");
        }

        indicator.addEventListener("click", () => {
            currentIdea = index;
            renderCarousel();
        });

        carouselIndicators.appendChild(indicator);
    });

    const hasMultipleIdeas = approvedIdeas.length > visibleCount;

    previousIdea.disabled = !hasMultipleIdeas;
    nextIdea.disabled = !hasMultipleIdeas;
}

// ======================================
// BUSCAR SOLUÇÕES APROVADAS
// ======================================

async function loadApprovedIdeas() {
    renderEmptyState("Carregando soluções aprovadas...");

    const { data, error } = await supabaseClient
        .from("proposals")
        .select("id, author_name, title, category, description, created_at")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Erro ao carregar soluções:", error);

        renderEmptyState(
            "Não foi possível carregar as soluções. Atualize a página para tentar novamente."
        );

        return;
    }

    approvedIdeas = data || [];
    currentIdea = 0;

    renderCarousel();
}

// ======================================
// CONTROLES DO CARROSSEL
// ======================================

nextIdea.addEventListener("click", () => {
    if (approvedIdeas.length <= getVisibleCardsCount()) {
        return;
    }

    currentIdea =
        (currentIdea + 1) % approvedIdeas.length;

    renderCarousel();
});

previousIdea.addEventListener("click", () => {
    if (approvedIdeas.length <= getVisibleCardsCount()) {
        return;
    }

    currentIdea =
        (currentIdea - 1 + approvedIdeas.length) %
        approvedIdeas.length;

    renderCarousel();
});

window.addEventListener("resize", () => {
    if (approvedIdeas.length > 0) {
        renderCarousel();
    }
});

// ======================================
// MENU RESPONSIVO
// ======================================

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    });

    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");

            menuToggle.setAttribute(
                "aria-expanded",
                "false"
            );
        });
    });
}

// ======================================
// ANIMAÇÕES AO ROLAR A PÁGINA
// ======================================

function setupScrollAnimations() {
    const sections = document.querySelectorAll(
        ".solutions-intro, .ideas-section, .submission-info, .submit-section"
    );

    sections.forEach((section) => {
        section.classList.add("reveal-on-scroll");
    });

    if (!("IntersectionObserver" in window)) {
        sections.forEach((section) => {
            section.classList.add("is-visible");
        });

        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.12
        }
    );

    sections.forEach((section) => {
        observer.observe(section);
    });
}

// ======================================
// INICIALIZAÇÃO
// ======================================

async function initializeSolutionsPage() {
    if (!supabaseClient) {
        console.error(
            "Supabase não foi inicializado. Confira js/supabase.js."
        );

        renderEmptyState(
            "Não foi possível conectar ao banco de soluções."
        );

        return;
    }

    await Promise.all([
        setupAccountLinks(),
        loadApprovedIdeas()
    ]);

    setupScrollAnimations();
}

initializeSolutionsPage();
