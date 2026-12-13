
const shelterClient = window.supabaseshelterClient;

// ELEMENTOS
const shelterList = document.querySelector("#shelterList");
const shelterSearch = document.querySelector("#shelterSearch");
const shelterStatusFilter = document.querySelector("#shelterStatusFilter");

const shelterModal = document.querySelector("#shelterModal");
const shelterForm = document.querySelector("#shelterForm");

const openShelterFormButton = document.querySelector("#openShelterFormButton");
const closeShelterModal = document.querySelector("#closeShelterModal");
const cancelShelterButton = document.querySelector("#cancelShelterButton");
const refreshSheltersButton = document.querySelector("#refreshSheltersButton");

const saveShelterButton = document.querySelector("#saveShelterButton");
const shelterModalTitle = document.querySelector("#shelterModalTitle");

const shelterId = document.querySelector("#shelterId");
const shelterName = document.querySelector("#shelterName");
const shelterCode = document.querySelector("#shelterCode");
const shelterCity = document.querySelector("#shelterCity");
const shelterState = document.querySelector("#shelterState");
const shelterAddress = document.querySelector("#shelterAddress");
const shelterCapacity = document.querySelector("#shelterCapacity");
const shelterRooms = document.querySelector("#shelterRooms");
const shelterStatus = document.querySelector("#shelterStatus");
const shelterImage = document.querySelector("#shelterImage");
const shelterDescription = document.querySelector("#shelterDescription");

const shelterCount = document.querySelector("#shelterCount");
const shelterAvailableCount = document.querySelector("#shelterAvailableCount");
const shelterPreparingCount = document.querySelector("#shelterPreparingCount");
const shelterFullCount = document.querySelector("#shelterFullCount");

const sidebarShelterCount = document.querySelector("#sidebarShelterCount");
const shelterResultCount = document.querySelector("#shelterResultCount");

const shelterAdminToast = document.querySelector("#sheltershelterAdminToast");

// ESTADO
let shelters = [];
let isSaving = false;
let shelterToastTimeout;

const statusLabels = {
    available: "Disponível",
    preparing: "Em preparação",
    full: "Lotado",
    inactive: "Inativo"
};

const resourceLabels = {
    water: "Água",
    food: "Alimentação",
    energy: "Energia",
    medical: "Atendimento médico",
    internet: "Comunicação",
    accessibility: "Acessibilidade"
};

// PROTEÇÃO CONTRA HTML INJETADO
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// NOTIFICAÇÕES
function showShelterToast(message, type = "success") {
    if (!sheltershelterAdminToast) return;

    clearTimeout(shelterToastTimeout);

    sheltershelterAdminToast.textContent = message;
    sheltershelterAdminToast.className = `admin-toast active ${type}`;

    shelterToastTimeout = setTimeout(() => {
        sheltershelterAdminToast.classList.remove("active");
    }, 3500);
}

// VERIFICAR ADMINISTRADOR
async function verifyShelterAdmin() {
    const { data: { session }, error: sessionError } =
        await shelterClient.auth.getSession();

    if (sessionError || !session) {
        window.location.href = "entrar.html";
        return false;
    }

    const { data, error } = await shelterClient.rpc("is_admin");

    if (error || data !== true) {
        window.location.href = "dashboard.html";
        return false;
    }

    return true;
}

// CARREGAR ABRIGOS
async function loadShelters() {
    shelterList.innerHTML = `
        <div class="shelter-empty">Carregando abrigos...</div>
    `;

    const { data, error } = await shelterClient
        .from("shelters")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error(error);

        shelterList.innerHTML = `
            <div class="shelter-empty">
                Não foi possível carregar os abrigos.
            </div>
        `;

        showShelterToast("Erro ao carregar abrigos.", "error");
        return;
    }

    shelters = data || [];

    updateShelterStatistics();
    renderShelters();
}

// ATUALIZAR ESTATÍSTICAS
function updateShelterStatistics() {
    const total = shelters.length;

    const available = shelters.filter(
        shelter => shelter.status === "available"
    ).length;

    const preparing = shelters.filter(
        shelter => shelter.status === "preparing"
    ).length;

    const full = shelters.filter(
        shelter => shelter.status === "full"
    ).length;

    shelterCount.textContent = total;
    shelterAvailableCount.textContent = available;
    shelterPreparingCount.textContent = preparing;
    shelterFullCount.textContent = full;

    if (sidebarShelterCount) {
        sidebarShelterCount.textContent = total;
    }
}

// RENDERIZAR
function renderShelters() {
    const search = shelterSearch.value.trim().toLowerCase();
    const selectedStatus = shelterStatusFilter.value;

    const filtered = shelters.filter(shelter => {
        const matchesSearch = [
            shelter.name,
            shelter.code,
            shelter.city,
            shelter.state,
            shelter.address
        ].some(value =>
            String(value || "").toLowerCase().includes(search)
        );

        const matchesStatus =
            selectedStatus === "all" ||
            shelter.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    shelterResultCount.textContent =
        `${filtered.length} abrigo(s) encontrado(s)`;

    if (filtered.length === 0) {
        shelterList.innerHTML = `
            <div class="shelter-empty">
                <strong>Nenhum abrigo encontrado.</strong>
                <p>Cadastre um abrigo ou altere os filtros.</p>
            </div>
        `;
        return;
    }

    shelterList.innerHTML = filtered.map(shelter => {
        const resources = Array.isArray(shelter.resources)
            ? shelter.resources
            : [];

        const resourceHTML = resources.length
            ? resources.map(resource => `
                <span class="shelter-resource">
                    ${escapeHTML(resourceLabels[resource] || resource)}
                </span>
            `).join("")
            : `<span class="shelter-resource">Nenhum recurso informado</span>`;

        return `
            <article class="shelter-card">

                <div class="shelter-card-header">
                    <div>
                        <span class="shelter-code">
                            ${escapeHTML(shelter.code)}
                        </span>

                        <h3>${escapeHTML(shelter.name)}</h3>

                        <p>
                            ${escapeHTML(shelter.city)},
                            ${escapeHTML(shelter.state)}
                        </p>
                    </div>

                    <span class="shelter-status status-${escapeHTML(shelter.status)}">
                        ${escapeHTML(statusLabels[shelter.status] || shelter.status)}
                    </span>
                </div>

                <div class="shelter-card-info">
                    <div>
                        <strong>${escapeHTML(shelter.capacity)}</strong>
                        <span>Capacidade</span>
                    </div>

                    <div>
                        <strong>${escapeHTML(shelter.rooms)}</strong>
                        <span>Quartos</span>
                    </div>
                </div>

                <p class="shelter-address">
                    ${escapeHTML(shelter.address)}
                </p>

                <p class="shelter-description">
                    ${escapeHTML(shelter.description)}
                </p>

                <div class="shelter-resources">
                    ${resourceHTML}
                </div>

                <div class="shelter-card-actions">

                    <button
                        type="button"
                        class="shelter-edit-button"
                        data-edit-shelter="${escapeHTML(shelter.id)}"
                    >
                        Editar
                    </button>

                    <button
                        type="button"
                        class="shelter-delete-button"
                        data-delete-shelter="${escapeHTML(shelter.id)}"
                    >
                        Excluir
                    </button>

                </div>

            </article>
        `;
    }).join("");
}

// ABRIR MODAL
function openShelterModal() {
    shelterModal.classList.add("active");
    document.body.style.overflow = "hidden";
}

// FECHAR MODAL
function closeShelterForm() {
    shelterModal.classList.remove("active");
    document.body.style.overflow = "";

    shelterForm.reset();
    shelterId.value = "";

    shelterModalTitle.textContent = "Cadastrar abrigo";
}

// NOVO ABRIGO
function prepareNewShelter() {
    shelterForm.reset();
    shelterId.value = "";

    shelterModalTitle.textContent = "Cadastrar abrigo";

    openShelterModal();
}

// EDITAR ABRIGO
function editShelter(id) {
    const shelter = shelters.find(item => item.id === id);

    if (!shelter) return;

    shelterId.value = shelter.id;
    shelterName.value = shelter.name;
    shelterCode.value = shelter.code;
    shelterCity.value = shelter.city;
    shelterState.value = shelter.state;
    shelterAddress.value = shelter.address;
    shelterCapacity.value = shelter.capacity;
    shelterRooms.value = shelter.rooms;
    shelterStatus.value = shelter.status;
    shelterImage.value = shelter.image_url || "";
    shelterDescription.value = shelter.description;

    const resources = Array.isArray(shelter.resources)
        ? shelter.resources
        : [];

    document.querySelectorAll(
        'input[name="shelterResource"]'
    ).forEach(checkbox => {
        checkbox.checked = resources.includes(checkbox.value);
    });

    shelterModalTitle.textContent = "Editar abrigo";

    openShelterModal();
}

// SALVAR
async function saveShelter(event) {
    event.preventDefault();

    if (isSaving) return;

    const imageURL = shelterImage.value.trim();

    if (imageURL) {
        try {
            const parsedURL = new URL(imageURL);

            if (!["http:", "https:"].includes(parsedURL.protocol)) {
                throw new Error("URL inválida");
            }
        } catch {
            showShelterToast("Informe uma URL de imagem válida.", "error");
            return;
        }
    }

    const resources = Array.from(
        document.querySelectorAll(
            'input[name="shelterResource"]:checked'
        )
    ).map(checkbox => checkbox.value);

    const shelterData = {
        name: shelterName.value.trim(),
        code: shelterCode.value.trim().toUpperCase(),
        city: shelterCity.value.trim(),
        state: shelterState.value.trim().toUpperCase(),
        address: shelterAddress.value.trim(),
        capacity: Number(shelterCapacity.value),
        rooms: Number(shelterRooms.value),
        status: shelterStatus.value,
        image_url: imageURL || null,
        description: shelterDescription.value.trim(),
        resources
    };

    const editingId = shelterId.value;

    if (
        !shelterData.name ||
        !shelterData.code ||
        !shelterData.city ||
        !shelterData.state ||
        !shelterData.address ||
        !shelterData.description ||
        !Number.isInteger(shelterData.capacity) ||
        shelterData.capacity <= 0 ||
        !Number.isInteger(shelterData.rooms) ||
        shelterData.rooms < 0
    ) {
        showShelterToast("Confira os campos do formulário.", "error");
        return;
    }

    isSaving = true;
    saveShelterButton.disabled = true;
    saveShelterButton.textContent = "Salvando...";

    let result;

    if (editingId) {
        result = await shelterClient
            .from("shelters")
            .update({
                ...shelterData,
                updated_at: new Date().toISOString()
            })
            .eq("id", editingId);
    } else {
        result = await shelterClient
            .from("shelters")
            .insert(shelterData);
    }

    isSaving = false;
    saveShelterButton.disabled = false;
    saveShelterButton.textContent = "Salvar abrigo";

    if (result.error) {
        console.error(result.error);

        if (result.error.code === "23505") {
            showShelterToast("Este código já está em uso.", "error");
        } else {
            showShelterToast("Não foi possível salvar o abrigo.", "error");
        }

        return;
    }

    closeShelterForm();

    showShelterToast(
        editingId
            ? "Abrigo atualizado com sucesso!"
            : "Abrigo cadastrado com sucesso!"
    );

    await loadShelters();
}

// EXCLUIR
async function deleteShelter(id) {
    const shelter = shelters.find(item => item.id === id);

    if (!shelter) return;

    const confirmed = confirm(
        `Deseja realmente excluir o abrigo "${shelter.name}"?`
    );

    if (!confirmed) return;

    const { error } = await shelterClient
        .from("shelters")
        .delete()
        .eq("id", id);

    if (error) {
        console.error(error);
        showShelterToast("Erro ao excluir abrigo.", "error");
        return;
    }

    showShelterToast("Abrigo excluído com sucesso!");

    await loadShelters();
}

// EVENTOS
openShelterFormButton.addEventListener("click", prepareNewShelter);

closeShelterModal.addEventListener("click", closeShelterForm);
cancelShelterButton.addEventListener("click", closeShelterForm);

refreshSheltersButton.addEventListener("click", loadShelters);

shelterSearch.addEventListener("input", renderShelters);
shelterStatusFilter.addEventListener("change", renderShelters);

shelterForm.addEventListener("submit", saveShelter);

shelterList.addEventListener("click", event => {
    const editButton = event.target.closest("[data-edit-shelter]");
    const deleteButton = event.target.closest("[data-delete-shelter]");

    if (editButton) {
        editShelter(editButton.dataset.editShelter);
    }

    if (deleteButton) {
        deleteShelter(deleteButton.dataset.deleteShelter);
    }
});

shelterModal.addEventListener("click", event => {
    if (event.target === shelterModal) {
        closeShelterForm();
    }
});

// INICIALIZAÇÃO
async function initializeSheltersAdmin() {
    if (!shelterClient || !shelterList) return;

    const isAdmin = await verifyShelterAdmin();

    if (!isAdmin) return;

    await loadShelters();
}

initializeSheltersAdmin();
