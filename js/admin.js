
const client = window.supabaseClient;

// ELEMENTOS
const adminName = document.querySelector("#adminName");
const adminAvatar = document.querySelector("#adminAvatar");
const logoutButton = document.querySelector("#logoutButton");

const totalCount = document.querySelector("#totalCount");
const pendingCount = document.querySelector("#pendingCount");
const approvedCount = document.querySelector("#approvedCount");
const rejectedCount = document.querySelector("#rejectedCount");

const recentProposals = document.querySelector("#recentProposals");
const proposalList = document.querySelector("#proposalList");
const proposalResultCount = document.querySelector("#proposalResultCount");

const refreshButton = document.querySelector("#refreshButton");
const proposalSearch = document.querySelector("#proposalSearch");

const proposalModal = document.querySelector("#proposalModal");
const modalTitle = document.querySelector("#modalTitle");
const closeModalButton = document.querySelector("#closeModal");

const modalCategory = document.querySelector("#modalCategory");
const modalStatus = document.querySelector("#modalStatus");
const modalAvatar = document.querySelector("#modalAvatar");
const modalAuthor = document.querySelector("#modalAuthor");
const modalDate = document.querySelector("#modalDate");
const modalDescription = document.querySelector("#modalDescription");

const approveButton = document.querySelector("#approveButton");
const rejectButton = document.querySelector("#rejectButton");

const adminToast = document.querySelector("#adminToast");

const adminSidebar = document.querySelector("#adminSidebar");
const adminOverlay = document.querySelector("#adminOverlay");
const adminMenuToggle = document.querySelector("#adminMenuToggle");

// ESTADO
let proposals = [];
let currentFilter = "all";
let selectedProposal = null;
let isLoading = false;
let toastTimeout = null;

// CONFIGURAÇÕES
const STATUS_LABELS = {
    pending: "Pendente",
    approved: "Aprovada",
    rejected: "Rejeitada"
};

const CATEGORY_LABELS = {
    technology: "Tecnologia",
    science: "Ciência",
    environment: "Meio ambiente",
    energy: "Energia",
    health: "Saúde",
    infrastructure: "Infraestrutura",
    other: "Outros"
};

// INICIALIZAÇÃO
async function initializeAdmin() {
    if (!client) {
        console.error("Cliente Supabase não encontrado.");
        showToast("Erro ao conectar com o Supabase.", "error");
        return;
    }

    const { data: sessionData, error: sessionError } =
        await client.auth.getSession();

    if (sessionError || !sessionData.session) {
        window.location.href = "entrar.html";
        return;
    }

    const { data: isAdmin, error: adminError } =
        await client.rpc("is_admin");

    if (adminError) {
        console.error("Erro ao verificar administrador:", adminError);
        showToast("Não foi possível verificar suas permissões.", "error");
        return;
    }

    if (!isAdmin) {
        window.location.href = "dashboard.html";
        return;
    }

    const user = sessionData.session.user;
    const displayName =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email?.split("@")[0] ||
        "Administrador";

    if (adminName) {
        adminName.textContent = displayName;
    }

    if (adminAvatar) {
        adminAvatar.textContent = displayName.charAt(0).toUpperCase();
    }

    await loadProposals();
}

// CARREGAR PROPOSTAS
async function loadProposals() {
    if (isLoading) return;

    isLoading = true;

    if (refreshButton) {
        refreshButton.disabled = true;
        refreshButton.textContent = "Atualizando...";
    }

    if (recentProposals) {
        recentProposals.innerHTML =
            '<p class="admin-empty">Carregando propostas...</p>';
    }

    if (proposalList) {
        proposalList.innerHTML =
            '<p class="admin-empty">Carregando propostas...</p>';
    }

    const { data, error } = await client
        .from("proposals")
        .select(`
            id,
            user_id,
            author_name,
            title,
            category,
            description,
            status,
            created_at
        `)
        .order("created_at", { ascending: false });

    isLoading = false;

    if (refreshButton) {
        refreshButton.disabled = false;
        refreshButton.textContent = "Atualizar";
    }

    if (error) {
        console.error("Erro ao carregar propostas:", error);

        if (recentProposals) {
            recentProposals.innerHTML =
                '<p class="admin-empty">Não foi possível carregar as propostas.</p>';
        }

        if (proposalList) {
            proposalList.innerHTML =
                '<p class="admin-empty">Erro ao carregar. Verifique o Console.</p>';
        }

        if (proposalResultCount) {
            proposalResultCount.textContent = "Erro ao carregar propostas";
        }

        showToast("Erro ao carregar as propostas.", "error");
        return;
    }

    proposals = data || [];

    updateStatistics();
    renderRecentProposals();
    renderProposalList();
}

// ESTATÍSTICAS
function updateStatistics() {
    const total = proposals.length;
    const pending = proposals.filter(p => p.status === "pending").length;
    const approved = proposals.filter(p => p.status === "approved").length;
    const rejected = proposals.filter(p => p.status === "rejected").length;

    if (totalCount) totalCount.textContent = total;
    if (pendingCount) pendingCount.textContent = pending;
    if (approvedCount) approvedCount.textContent = approved;
    if (rejectedCount) rejectedCount.textContent = rejected;

    const sidebarPendingCount =
        document.querySelector("#sidebarPendingCount");

    if (sidebarPendingCount) {
        sidebarPendingCount.textContent = pending;
    }
}

// FORMATAÇÃO DE DATA
function formatDate(dateString) {
    if (!dateString) return "Data indisponível";

    return new Date(dateString).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// ESCAPAR HTML
function escapeHTML(value) {
    const element = document.createElement("div");
    element.textContent = value ?? "";
    return element.innerHTML;
}

// BADGE DE STATUS
function createStatusBadge(status) {
    const label = STATUS_LABELS[status] || status;

    return `
        <span class="status-badge ${escapeHTML(status)}">
            ${escapeHTML(label)}
        </span>
    `;
}

// CATEGORIA
function getCategoryLabel(category) {
    return CATEGORY_LABELS[category] ||
        category ||
        "Não informada";
}

// PROPOSTAS RECENTES
function renderRecentProposals() {
    if (!recentProposals) return;

    const recent = proposals.slice(0, 5);

    if (recent.length === 0) {
        recentProposals.innerHTML = `
            <p class="admin-empty">
                Nenhuma proposta recebida ainda.
            </p>
        `;
        return;
    }

    recentProposals.innerHTML = recent.map(proposal => `
        <article class="recent-proposal"
            data-view-proposal="${escapeHTML(proposal.id)}">

            <div class="recent-proposal-info">
                <strong>${escapeHTML(proposal.title)}</strong>
                <span>${escapeHTML(proposal.author_name)}</span>
            </div>

            ${createStatusBadge(proposal.status)}

            <span class="recent-proposal-date">
                ${formatDate(proposal.created_at)}
            </span>
        </article>
    `).join("");
}

// LISTA DE PROPOSTAS
function renderProposalList() {
    if (!proposalList) return;

    const searchTerm =
        proposalSearch?.value.trim().toLowerCase() || "";

    let filtered = proposals.filter(proposal => {
        const matchesFilter =
            currentFilter === "all" ||
            proposal.status === currentFilter;

        const matchesSearch =
            proposal.title.toLowerCase().includes(searchTerm) ||
            proposal.author_name.toLowerCase().includes(searchTerm) ||
            proposal.description.toLowerCase().includes(searchTerm);

        return matchesFilter && matchesSearch;
    });

    if (proposalResultCount) {
        proposalResultCount.textContent =
            `${filtered.length} proposta(s) encontrada(s)`;
    }

    if (filtered.length === 0) {
        proposalList.innerHTML = `
            <p class="admin-empty">
                Nenhuma proposta encontrada.
            </p>
        `;
        return;
    }

    proposalList.innerHTML = filtered.map(proposal => `
        <article class="proposal-row">

            <div class="proposal-cell proposal-main-cell">
                <strong>${escapeHTML(proposal.title)}</strong>
                <span>${escapeHTML(proposal.description.substring(0, 75))}${proposal.description.length > 75 ? "..." : ""}</span>
            </div>

            <div class="proposal-cell">
                ${escapeHTML(getCategoryLabel(proposal.category))}
            </div>

            <div class="proposal-cell">
                ${escapeHTML(proposal.author_name)}
            </div>

            <div class="proposal-cell">
                ${createStatusBadge(proposal.status)}
            </div>

            <div class="proposal-cell">
                ${formatDate(proposal.created_at)}
            </div>

            <div class="proposal-cell proposal-actions-cell">
                <button
                    type="button"
                    class="view-proposal-button"
                    data-view-proposal="${escapeHTML(proposal.id)}">
                    Ver
                </button>
            </div>

        </article>
    `).join("");
}

// ABRIR MODAL
function openProposalModal(proposalId) {
    const proposal = proposals.find(p => p.id === proposalId);

    if (!proposal || !proposalModal) return;

    selectedProposal = proposal;

    if (modalTitle) {
        modalTitle.textContent = proposal.title;
    }

    if (modalCategory) {
        modalCategory.textContent =
            getCategoryLabel(proposal.category);
    }

    if (modalStatus) {
        modalStatus.innerHTML = createStatusBadge(proposal.status);
    }

    if (modalAvatar) {
        modalAvatar.textContent =
            (proposal.author_name || "?").charAt(0).toUpperCase();
    }

    if (modalAuthor) {
        modalAuthor.textContent = proposal.author_name;
    }

    if (modalDate) {
        modalDate.textContent = formatDate(proposal.created_at);
    }

    if (modalDescription) {
        modalDescription.textContent = proposal.description;
    }

    const isPending = proposal.status === "pending";

    if (approveButton) {
        approveButton.style.display = isPending ? "" : "none";
    }

    if (rejectButton) {
        rejectButton.style.display = isPending ? "" : "none";
    }

    proposalModal.classList.add("active");
    document.body.style.overflow = "hidden";
}

// FECHAR MODAL
function closeProposalModal() {
    if (!proposalModal) return;

    proposalModal.classList.remove("active");
    document.body.style.overflow = "";
    selectedProposal = null;
}

// MODERAR PROPOSTA
async function moderateProposal(newStatus) {
    if (!selectedProposal) return;

    const proposalId = selectedProposal.id;

    if (approveButton) approveButton.disabled = true;
    if (rejectButton) rejectButton.disabled = true;

    const { data, error } = await client
        .from("proposals")
        .update({ status: newStatus })
        .eq("id", proposalId)
        .eq("status", "pending")
        .select()
        .maybeSingle();

    if (approveButton) approveButton.disabled = false;
    if (rejectButton) rejectButton.disabled = false;

    if (error) {
        console.error("Erro ao moderar proposta:", error);
        showToast("Não foi possível atualizar a proposta.", "error");
        return;
    }

    if (!data) {
        showToast("Esta proposta já foi moderada.", "error");
        closeProposalModal();
        await loadProposals();
        return;
    }

    closeProposalModal();

    showToast(
        newStatus === "approved"
            ? "Proposta aprovada com sucesso!"
            : "Proposta rejeitada.",
        "success"
    );

    await loadProposals();
}

// NOTIFICAÇÕES
function showToast(message, type = "success") {
    if (!adminToast) return;

    clearTimeout(toastTimeout);

    adminToast.textContent = message;
    adminToast.className = `admin-toast ${type} active`;

    toastTimeout = setTimeout(() => {
        adminToast.classList.remove("active");
    }, 3500);
}

// FILTROS
document.querySelectorAll(".filter-button").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter-button").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter || "all";

        renderProposalList();
    });
});

// PESQUISA
proposalSearch?.addEventListener("input", renderProposalList);

// ATUALIZAR
refreshButton?.addEventListener("click", loadProposals);

// ABRIR PROPOSTA
document.addEventListener("click", event => {
    const button = event.target.closest("[data-view-proposal]");

    if (!button) return;

    openProposalModal(button.dataset.viewProposal);
});

// BOTÕES DE MODERAÇÃO
approveButton?.addEventListener("click", () => {
    moderateProposal("approved");
});

rejectButton?.addEventListener("click", () => {
    moderateProposal("rejected");
});

// FECHAR MODAL
closeModalButton?.addEventListener("click", closeProposalModal);

proposalModal?.addEventListener("click", event => {
    if (event.target === proposalModal) {
        closeProposalModal();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeProposalModal();
    }
});

// NAVEGAÇÃO ENTRE SEÇÕES
document.querySelectorAll("[data-section]").forEach(link => {
    link.addEventListener("click", () => {
        const sectionId = link.dataset.section;

        document.querySelectorAll(".admin-section").forEach(section => {
            section.classList.remove("active");
        });

        document.querySelectorAll(".admin-nav-link").forEach(item => {
            item.classList.remove("active");
        });

        document.getElementById(sectionId)?.classList.add("active");
        link.classList.add("active");

        closeMobileMenu();
    });
});

// IR PARA PROPOSTAS
document.querySelectorAll("[data-go-proposals]").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelector('[data-section="proposals"]')?.click();
    });
});

// MENU MOBILE
function closeMobileMenu() {
    adminSidebar?.classList.remove("active");
    adminOverlay?.classList.remove("active");
}

adminMenuToggle?.addEventListener("click", () => {
    adminSidebar?.classList.toggle("active");
    adminOverlay?.classList.toggle("active");
});

adminOverlay?.addEventListener("click", closeMobileMenu);

// SAIR DA CONTA
logoutButton?.addEventListener("click", async () => {
    const { error } = await client.auth.signOut();

    if (error) {
        console.error("Erro ao sair:", error);
        showToast("Não foi possível sair da conta.", "error");
        return;
    }

    window.location.href = "entrar.html";
});

// INICIAR
initializeAdmin();
