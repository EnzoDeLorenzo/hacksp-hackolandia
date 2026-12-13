
const supabaseClient = window.supabaseClient;

// ELEMENTOS
const welcomeName = document.querySelector("#welcomeName");
const topUserName = document.querySelector("#topUserName");
const topAvatar = document.querySelector("#topAvatar");
const profileName = document.querySelector("#profileName");
const profileEmail = document.querySelector("#profileEmail");
const profileAvatar = document.querySelector("#profileAvatar");

const proposalForm = document.querySelector("#proposalForm");
const proposalTitle = document.querySelector("#proposalTitle");
const proposalCategory = document.querySelector("#proposalCategory");
const proposalDescription = document.querySelector("#proposalDescription");
const descriptionCounter = document.querySelector("#descriptionCounter");
const formFeedback = document.querySelector("#formFeedback");
const submitButton = document.querySelector("#submitButton");

const myProposalsList = document.querySelector("#myProposalsList");
const proposalTotal = document.querySelector("#proposalTotal");

const totalCount = document.querySelector("#totalCount");
const pendingCount = document.querySelector("#pendingCount");
const approvedCount = document.querySelector("#approvedCount");
const rejectedCount = document.querySelector("#rejectedCount");

const myReservationsList = document.querySelector("#myReservationsList");

const logoutButton = document.querySelector("#logoutButton");

let currentUser = null;

// MENSAGENS
function showFeedback(message, type = "success") {
  formFeedback.textContent = message;
  formFeedback.className = `form-feedback ${type}`;
}

function clearFeedback() {
  formFeedback.textContent = "";
  formFeedback.className = "form-feedback";
}

// INFORMAÇÕES DO USUÁRIO
function updateUserInterface(user) {
  const name =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Usuário";

  const initial = name.charAt(0).toUpperCase();

  welcomeName.textContent = name.split(" ")[0];
  topUserName.textContent = name;
  profileName.textContent = name;
  profileEmail.textContent = user.email || "";

  topAvatar.textContent = initial;
  profileAvatar.textContent = initial;
}

// AUTENTICAÇÃO
async function initializeDashboard() {
  if (!supabaseClient) {
    document.body.innerHTML = `
      <div style="padding:40px;color:white;font-family:Arial">
        Não foi possível conectar ao Supabase.
        Confira o arquivo js/supabase.js e a ordem dos scripts.
      </div>
    `;
    return;
  }

  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error("Erro ao verificar sessão:", error);
    window.location.href = "entrar.html";
    return;
  }

  if (!data.session) {
    window.location.href = "entrar.html";
    return;
  }

  currentUser = data.session.user;

  updateUserInterface(currentUser);

  // Processa uma reserva iniciada na página de abrigos
  await processPendingReservation();

  // Carrega os dados do usuário
  await loadMyProposals();
  await loadMyReservations();

  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT" || !session) {
      window.location.href = "entrar.html";
    }
  });
}

// RESERVA PENDENTE
async function processPendingReservation() {
  const pendingData = sessionStorage.getItem("pendingReservation");

  if (!pendingData) return;

  let pending;

  try {
    pending = JSON.parse(pendingData);
  } catch (error) {
    console.error("Reserva pendente inválida:", error);
    sessionStorage.removeItem("pendingReservation");
    return;
  }

  if (!pending.shelterId || !pending.quantity) {
    sessionStorage.removeItem("pendingReservation");
    return;
  }

  if (!myReservationsList) return;

  myReservationsList.innerHTML = `
    <div class="loading-state">
      Confirmando sua reserva...
    </div>
  `;

  const { data, error } = await supabaseClient.rpc(
    "create_shelter_reservation",
    {
      p_shelter_id: pending.shelterId,
      p_rooms: Number(pending.quantity)
    }
  );

  if (error) {
    console.error("Erro ao realizar reserva:", error);

    myReservationsList.innerHTML = `
      <div class="empty-state">
        Não foi possível confirmar sua reserva.
        <br>
        ${error.message}
        <br><br>
        Você pode voltar à página de abrigos e tentar novamente.
      </div>
    `;

    return;
  }

  // Só remove a reserva pendente depois da confirmação do banco
  sessionStorage.removeItem("pendingReservation");

  alert(
    `Reserva confirmada!\n\n` +
    `Abrigo: ${pending.shelterName}\n` +
    `Quartos reservados: ${pending.quantity}`
  );

  console.log("Reserva criada:", data);
}

// CONTADOR DE CARACTERES
proposalDescription.addEventListener("input", () => {
  descriptionCounter.textContent =
    `${proposalDescription.value.length}/1000`;
});

// ENVIO DE PROPOSTA
proposalForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFeedback();

  if (!currentUser) {
    showFeedback(
      "Sua sessão expirou. Entre novamente na sua conta.",
      "error"
    );
    return;
  }

  const title = proposalTitle.value.trim();
  const category = proposalCategory.value;
  const description = proposalDescription.value.trim();

  if (!title || !category || description.length < 20) {
    showFeedback(
      "Preencha todos os campos. A descrição precisa ter pelo menos 20 caracteres.",
      "error"
    );
    return;
  }

  submitButton.disabled = true;
  submitButton.innerHTML = "<span>Enviando...</span><span>◌</span>";

  const { error } = await supabaseClient
    .from("proposals")
    .insert({
      user_id: currentUser.id,
      author_name:
        currentUser.user_metadata?.full_name ||
        currentUser.user_metadata?.name ||
        currentUser.email.split("@")[0],
      title,
      category,
      description
    });

  submitButton.disabled = false;
  submitButton.innerHTML = "<span>Enviar proposta</span><span>→</span>";

  if (error) {
    console.error("Erro ao enviar proposta:", error);

    showFeedback(
      "Não foi possível enviar sua proposta. Tente novamente.",
      "error"
    );
    return;
  }

  proposalForm.reset();
  descriptionCounter.textContent = "0/1000";

  showFeedback(
    "Sua proposta foi enviada! Ela ficará disponível após a avaliação da equipe.",
    "success"
  );

  await loadMyProposals();
});

// STATUS DAS PROPOSTAS
function getStatusInfo(status) {
  const statuses = {
    pending: {
      label: "Em análise",
      className: "status-pending"
    },
    approved: {
      label: "Aprovada",
      className: "status-approved"
    },
    rejected: {
      label: "Rejeitada",
      className: "status-rejected"
    }
  };

  return statuses[status] || {
    label: "Desconhecido",
    className: "status-pending"
  };
}

// CRIAR ITEM DA LISTA
function createProposalItem(proposal) {
  const item = document.createElement("article");
  item.className = "proposal-item";

  const information = document.createElement("div");

  const title = document.createElement("h3");
  title.textContent = proposal.title;

  const metadata = document.createElement("div");
  metadata.className = "proposal-meta";

  const category = document.createElement("span");
  category.textContent = proposal.category;

  const date = document.createElement("span");
  date.textContent = new Date(proposal.created_at).toLocaleDateString("pt-BR");

  metadata.append(category, date);
  information.append(title, metadata);

  const statusInfo = getStatusInfo(proposal.status);
  const status = document.createElement("span");

  status.className = `proposal-status ${statusInfo.className}`;
  status.textContent = statusInfo.label;

  item.append(information, status);

  return item;
}

// CARREGAR PROPOSTAS DO USUÁRIO
async function loadMyProposals() {
  myProposalsList.innerHTML =
    '<div class="loading-state">Carregando propostas...</div>';

  const { data, error } = await supabaseClient
    .from("proposals")
    .select("id, title, category, status, created_at")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro ao carregar propostas:", error);

    myProposalsList.innerHTML =
      '<div class="empty-state">Não foi possível carregar suas propostas. Atualize a página e tente novamente.</div>';

    return;
  }

  const proposals = data || [];

  const total = proposals.length;
  const pending = proposals.filter(p => p.status === "pending").length;
  const approved = proposals.filter(p => p.status === "approved").length;
  const rejected = proposals.filter(p => p.status === "rejected").length;

  totalCount.textContent = total;
  pendingCount.textContent = pending;
  approvedCount.textContent = approved;
  rejectedCount.textContent = rejected;

  proposalTotal.textContent =
    `${total} ${total === 1 ? "proposta" : "propostas"}`;

  myProposalsList.innerHTML = "";

  if (proposals.length === 0) {
    myProposalsList.innerHTML = `
      <div class="empty-state">
        Você ainda não enviou nenhuma proposta.<br>
        Que tal compartilhar sua primeira ideia?
      </div>
    `;
    return;
  }

  proposals.forEach(proposal => {
    myProposalsList.appendChild(createProposalItem(proposal));
  });
}

// FORMATAÇÃO DE VALORES
function formatCredits(value) {
  return Number(value).toLocaleString("pt-BR") + " HC";
}

// CRIAR ITEM DE RESERVA
function createReservationItem(reservation, shelterName) {
  const item = document.createElement("article");
  item.className = "reservation-item";

  const information = document.createElement("div");
  information.className = "reservation-information";

  const title = document.createElement("h3");
  title.textContent = shelterName;

  const details = document.createElement("p");
  details.textContent =
    `${reservation.rooms_reserved.toLocaleString("pt-BR")} quartos reservados`;

  const date = document.createElement("span");
  date.textContent =
    new Date(reservation.created_at).toLocaleDateString("pt-BR");

  information.append(title, details, date);

  const side = document.createElement("div");
  side.className = "reservation-side";

  const price = document.createElement("strong");
  price.textContent = formatCredits(reservation.total_price);

  const status = document.createElement("span");
  status.className = "reservation-status";

  if (reservation.status === "confirmed") {
    status.textContent = "Confirmada";
    status.classList.add("status-confirmed");
  } else {
    status.textContent = reservation.status;
  }

  side.append(price, status);
  item.append(information, side);

  return item;
}

// CARREGAR RESERVAS DO USUÁRIO
async function loadMyReservations() {
  if (!myReservationsList) return;

  myReservationsList.innerHTML =
    '<div class="loading-state">Carregando suas reservas...</div>';

  const { data: reservations, error } = await supabaseClient
    .from("reservations")
    .select("id, shelter_id, rooms_reserved, unit_price, total_price, status, created_at")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro ao carregar reservas:", error);

    myReservationsList.innerHTML = `
      <div class="empty-state">
        Não foi possível carregar suas reservas.
        Atualize a página e tente novamente.
      </div>
    `;
    return;
  }

  if (!reservations || reservations.length === 0) {
    myReservationsList.innerHTML = `
      <div class="empty-state">
        Você ainda não possui reservas.
        <br>
        Explore os abrigos disponíveis e encontre seu refúgio.
      </div>
    `;
    return;
  }

  // Busca os nomes dos abrigos relacionados às reservas
  const shelterIds = [
    ...new Set(reservations.map(reservation => reservation.shelter_id))
  ];

  const { data: shelters, error: sheltersError } = await supabaseClient
    .from("shelters")
    .select("id, name")
    .in("id", shelterIds);

  if (sheltersError) {
    console.error("Erro ao buscar nomes dos abrigos:", sheltersError);
  }

  const shelterNames = {};

  (shelters || []).forEach(shelter => {
    shelterNames[shelter.id] = shelter.name;
  });

  myReservationsList.innerHTML = "";

  reservations.forEach(reservation => {
    const shelterName =
      shelterNames[reservation.shelter_id] || "Abrigo não identificado";

    myReservationsList.appendChild(
      createReservationItem(reservation, shelterName)
    );
  });
}

// SAIR DA CONTA
logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    console.error("Erro ao sair:", error);
    logoutButton.disabled = false;
    alert("Não foi possível sair da conta. Tente novamente.");
    return;
  }

  window.location.href = "entrar.html";
});

// MENU MOBILE
const mobileMenuButton = document.querySelector("#mobileMenuButton");
const sidebar = document.querySelector("#sidebar");
const sidebarOverlay = document.querySelector("#sidebarOverlay");

function closeSidebar() {
  sidebar.classList.remove("open");
  sidebarOverlay.classList.remove("active");
}

mobileMenuButton.addEventListener("click", () => {
  sidebar.classList.toggle("open");
  sidebarOverlay.classList.toggle("active");
});

sidebarOverlay.addEventListener("click", closeSidebar);

document.querySelectorAll(".sidebar-link").forEach(link => {
  link.addEventListener("click", () => {
    if (window.innerWidth <= 700) {
      closeSidebar();
    }
  });
});

// INICIAR
initializeDashboard();
