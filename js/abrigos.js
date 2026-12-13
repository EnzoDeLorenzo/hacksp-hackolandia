
// ELEMENTOS
const grid = document.querySelector("#sheltersGrid");
const modal = document.querySelector("#shelterModal");
const modalClose = document.querySelector("#modalClose");
const modalImage = document.querySelector("#modalImage");

let shelters = [
    {
        id: "9156594e-266a-4c5c-8c98-a589bf52015b",
        name: "Nexus Prime",
        code: "NEXUS-PRIME",
        category: "premium",
        categoryName: "ABRIGO PREMIUM",
        location: "Setor Norte / Distrito 01",
        description: "Uma estrutura subterrânea de alto padrão, projetada para oferecer segurança e conforto.",
        capacity: 120,
        rooms: 60000,
        available: 36000,
        price: 8500,
        image: "assets/images/bunker-1.jpg",
        amenities: ["Segurança avançada", "Enfermaria", "Energia independente"]
    },
    {
        id: "d136f256-3400-4730-b3ec-a498efa0b120",
        name: "Haven Residence",
        code: "HAVEN-RESIDENCE",
        category: "family",
        categoryName: "ABRIGO FAMILIAR",
        location: "Setor Central / Distrito 04",
        description: "Um abrigo familiar com infraestrutura planejada para longas estadias.",
        capacity: 200,
        rooms: 100000,
        available: 64000,
        price: 6200,
        image: "assets/images/bunker-2.jpg",
        amenities: ["Alojamentos familiares", "Área de convivência", "Enfermaria"]
    },
    {
        id: "ca2905d1-df08-4a4e-9574-2d0e25f40bdd",
        name: "Orion Research",
        code: "ORION-RESEARCH",
        category: "research",
        categoryName: "ABRIGO CIENTÍFICO",
        location: "Setor Sul / Distrito 09",
        description: "Uma instalação voltada à pesquisa científica e à preservação do conhecimento.",
        capacity: 80,
        rooms: 40000,
        available: 22000,
        price: 12000,
        image: "assets/images/bunker-3.jpg",
        amenities: ["Laboratórios", "Centro de pesquisa", "Energia independente"]
    },
    {
        id: "6d0afc7e-4327-45ca-80c1-021a67597971",
        name: "Elysium Vault",
        code: "ELYSIUM-VAULT",
        category: "premium",
        categoryName: "ABRIGO PREMIUM",
        location: "Setor Leste / Distrito 12",
        description: "Uma estrutura subterrânea de alto padrão, com tecnologia e infraestrutura de proteção.",
        capacity: 150,
        rooms: 75000,
        available: 48000,
        price: 9800,
        image: "assets/images/bunker-1.jpg",
        amenities: ["Segurança avançada", "Centro médico", "Energia independente"]
    },
    {
        id: "735ea8b5-6d33-4a43-bc24-aa210480fe26",
        name: "Aurora Haven",
        code: "AURORA-HAVEN",
        category: "family",
        categoryName: "ABRIGO FAMILIAR",
        location: "Setor Oeste / Distrito 15",
        description: "Um complexo residencial subterrâneo preparado para acolher famílias.",
        capacity: 250,
        rooms: 125000,
        available: 85000,
        price: 7200,
        image: "assets/images/bunker-2.jpg",
        amenities: ["Alojamentos familiares", "Área de convivência", "Enfermaria"]
    },
    {
        id: "802e5b46-1919-43af-a62e-a6f9bebd3795",
        name: "Terra Nova",
        code: "TERRA-NOVA",
        category: "research",
        categoryName: "ABRIGO CIENTÍFICO",
        location: "Setor Sul / Distrito 18",
        description: "Uma estação subterrânea de autossuficiência, preparada para longos períodos de isolamento.",
        capacity: 100,
        rooms: 50000,
        available: 27000,
        price: 11500,
        image: "assets/images/bunker-3.jpg",
        amenities: ["Produção de alimentos", "Laboratórios", "Energia independente"]
    }
];

let selectedShelter = null;
let quantity = 1;

const money = (value) => {
    return Number(value).toLocaleString("pt-BR") + " HC";
};


// CRIAR CARDS
function renderShelters(filter = "all") {
    const filtered = shelters.filter(shelter => {
        return filter === "all" ||
            shelter.category === filter;
    });

    grid.innerHTML = "";

    if (filtered.length === 0) {
        grid.innerHTML = `
            <p class="loading-state">
                Nenhuma estrutura encontrada.
            </p>
        `;
    }

    filtered.forEach(shelter => {
        const card = document.createElement("article");

        card.className = "shelter-card";

        card.innerHTML = `
            <div class="shelter-image"
                style="background-image: url('${shelter.image}')">

                <span class="shelter-badge">
                    ${shelter.categoryName}
                </span>

            </div>

            <div class="shelter-card-content">

                <div class="shelter-location">
                    ${shelter.location}
                </div>

                <h3>${shelter.name}</h3>

                <p>${shelter.description}</p>

                <div class="shelter-card-info">

                    <div>
                        <span>CAPACIDADE</span>
                        <strong>${shelter.capacity.toLocaleString("pt-BR")} pessoas</strong>
                    </div>

                    <div>
                        <span>QUARTOS</span>
                        <strong>${shelter.rooms.toLocaleString("pt-BR")}</strong>
                    </div>

                    <div>
                        <span>DISPONÍVEIS</span>
                        <strong>${shelter.available.toLocaleString("pt-BR")}</strong>
                    </div>

                </div>

                <div class="shelter-card-footer">

                    <div class="shelter-price">
                        <span>POR QUARTO</span>
                        <strong>${money(shelter.price)}</strong>
                    </div>

                    <button class="details-button" type="button">
                        Ver detalhes →
                    </button>

                </div>

            </div>
        `;

        card.querySelector(".details-button")
            .addEventListener("click", () => {
                openShelter(shelter.id);
            });

        grid.appendChild(card);
    });

    document.querySelector("#shelterCount").textContent =
        `${String(filtered.length).padStart(2, "0")} ESTRUTURAS`;
}

// ABRIR MODAL
function openShelter(id) {
    selectedShelter = shelters.find(
        shelter => shelter.id === id
    );

    if (!selectedShelter) return;

    quantity = 1;

    const shelter = selectedShelter;

    modalImage.style.backgroundImage =
        `url('${shelter.image}')`;

    document.querySelector("#modalCategory").textContent =
        shelter.categoryName;

    document.querySelector("#modalTitle").textContent =
        shelter.name;

    document.querySelector("#modalDescription").textContent =
        shelter.description;

    document.querySelector("#modalCapacity").textContent =
        `${shelter.capacity.toLocaleString("pt-BR")} pessoas`;

    document.querySelector("#modalRooms").textContent =
        shelter.rooms.toLocaleString("pt-BR");

    document.querySelector("#modalAvailable").textContent =
        shelter.available.toLocaleString("pt-BR");

    document.querySelector("#modalPrice").textContent =
        money(shelter.price);

    const amenities = document.querySelector("#modalAmenities");

    amenities.innerHTML = "";

    shelter.amenities.forEach(item => {
        const element = document.createElement("span");

        element.className = "amenity";
        element.textContent = item;

        amenities.appendChild(element);
    });

    const reserveButton = document.querySelector("#reserveButton");

    reserveButton.disabled = shelter.available <= 0;

    reserveButton.textContent = shelter.available > 0
        ? "Reservar"
        : "Sem quartos disponíveis";

    updateQuantity();

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    modalClose.focus();
}

// FECHAR MODAL
function closeShelter() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

    selectedShelter = null;
}

modalClose.addEventListener("click", closeShelter);

modal.addEventListener("click", event => {
    if (event.target === modal) {
        closeShelter();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" &&
        modal.classList.contains("open")) {
        closeShelter();
    }
});

// QUANTIDADE DE QUARTOS
function updateQuantity() {
    if (!selectedShelter) return;

    document.querySelector("#roomQuantity").textContent =
        quantity;

    const total = selectedShelter.price * quantity;

    document.querySelector("#modalTotal").textContent =
        money(total);
}

document.querySelector("#increaseRooms")
    .addEventListener("click", () => {
        if (!selectedShelter) return;

        if (quantity < selectedShelter.available) {
            quantity++;
            updateQuantity();
        }
    });

document.querySelector("#decreaseRooms")
    .addEventListener("click", () => {
        if (quantity > 1) {
            quantity--;
            updateQuantity();
        }
    });

// RESERVAR
document.querySelector("#reserveButton")
    .addEventListener("click", async () => {
        if (!selectedShelter) return;

        const button = document.querySelector("#reserveButton");

        button.disabled = true;
        button.textContent = "Verificando conta...";

        try {
            const { data, error } =
                await shelterClient.auth.getSession();

            if (error) throw error;

            const reservation = {
                shelterId: selectedShelter.id,
                shelterName: selectedShelter.name,
                quantity: quantity
            };

            sessionStorage.setItem(
                "pendingReservation",
                JSON.stringify(reservation)
            );
            const popup = document.querySelector("#reservationPopup");

            popup.classList.add("show");

            setTimeout(() => {
            if (data.session) {
                window.location.href = "dashboard.html";
            } else {
                window.location.href = "entrar.html";
            }
            }, 1500);

        } catch (error) {
            console.error("Erro ao iniciar reserva:", error);

            button.disabled = false;
            button.textContent = "Reservar";

            alert("Não foi possível iniciar a reserva. Tente novamente.");
        }
    });

// FILTROS
document.querySelectorAll(".filter-button")
    .forEach(button => {
        button.addEventListener("click", () => {
            document.querySelectorAll(".filter-button")
                .forEach(item => {
                    item.classList.remove("active");
                });

            button.classList.add("active");

            renderShelters(button.dataset.filter);
        });
    });

// MENU MOBILE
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

            menuToggle.setAttribute(
                "aria-expanded",
                "false"
            );
        });
    });
}

renderShelters();
