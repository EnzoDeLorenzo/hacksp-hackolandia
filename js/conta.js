
const client = window.supabaseClient;

// ELEMENTOS
const loginTab = document.querySelector("#loginTab");
const signupTab = document.querySelector("#signupTab");

const loginForm = document.querySelector("#loginForm");
const signupForm = document.querySelector("#signupForm");

const authPanel = document.querySelector("#authPanel");
const accountPanel = document.querySelector("#accountPanel");
const authMessage = document.querySelector("#authMessage");

const userEmail = document.querySelector("#userEmail");
const logoutButton = document.querySelector("#logoutButton");

// DESTINOS
const DASHBOARD_URL = "dashboard.html";
const ADMIN_URL = "admin.html";

let redirecting = false;

// VERIFICAR SUPABASE
if (!client) {
    showMessage(
        "Erro ao conectar com o sistema. Verifique a configuração do Supabase.",
        true
    );

    throw new Error("Supabase não foi inicializado.");
}

// MENSAGENS
function showMessage(message, isError = false) {
    if (!authMessage) return;

    authMessage.textContent = message;
    authMessage.classList.toggle("error", isError);
}

// CARREGAMENTO
function setLoading(form, loading) {
    const button = form.querySelector("button[type='submit']");

    if (!button) return;

    button.disabled = loading;

    if (loading) {
        button.textContent = "Aguarde...";
    } else {
        button.textContent =
            form.id === "loginForm"
                ? "Entrar na plataforma"
                : "Criar minha conta";
    }
}

// ALTERNAR PARA LOGIN
function showLogin() {
    loginTab?.classList.add("active");
    signupTab?.classList.remove("active");

    if (loginForm) loginForm.hidden = false;
    if (signupForm) signupForm.hidden = true;

    showMessage("");
}

// ALTERNAR PARA CADASTRO
function showSignup() {
    signupTab?.classList.add("active");
    loginTab?.classList.remove("active");

    if (signupForm) signupForm.hidden = false;
    if (loginForm) loginForm.hidden = true;

    showMessage("");
}

loginTab?.addEventListener("click", showLogin);
signupTab?.addEventListener("click", showSignup);

// IDENTIFICAR DESTINO DO USUÁRIO
async function getUserDestination() {
    const { data, error } = await client.rpc("is_admin");

    if (error) {
        console.error("Erro ao verificar administrador:", error);

        // Em caso de falha, não concede acesso administrativo.
        return DASHBOARD_URL;
    }

    return data === true ? ADMIN_URL : DASHBOARD_URL;
}

// REDIRECIONAR USUÁRIO AUTENTICADO
async function redirectAuthenticatedUser(session) {
    if (!session || redirecting) return;

    redirecting = true;

    showMessage("Verificando sua conta...");

    const destination = await getUserDestination();

    window.location.replace(destination);
}

// LOGIN
loginForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (redirecting) return;

    setLoading(loginForm, true);
    showMessage("");

    const email = document.querySelector("#loginEmail").value.trim();
    const password = document.querySelector("#loginPassword").value;

    const { data, error } = await client.auth.signInWithPassword({
        email,
        password
    });

    setLoading(loginForm, false);

    if (error) {
        showMessage(
            "Não foi possível entrar. Confira seu e-mail e sua senha.",
            true
        );

        console.error("Erro no login:", error);
        return;
    }

    showMessage("Login realizado! Verificando permissões...");

    await redirectAuthenticatedUser(data.session);
});

// CADASTRO
signupForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (redirecting) return;

    setLoading(signupForm, true);
    showMessage("");

    const name = document.querySelector("#signupName").value.trim();
    const email = document.querySelector("#signupEmail").value.trim();
    const password = document.querySelector("#signupPassword").value;

    const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: name
            },
            emailRedirectTo: window.location.href.split("?")[0]
        }
    });

    setLoading(signupForm, false);

    if (error) {
        showMessage(
            "Não foi possível criar a conta: " + error.message,
            true
        );

        console.error("Erro no cadastro:", error);
        return;
    }

    if (data.session) {
        showMessage("Conta criada! Verificando sua conta...");

        await redirectAuthenticatedUser(data.session);
    } else {
        showMessage(
            "Conta criada! Confira seu e-mail para confirmar o cadastro."
        );
    }
});

// ATUALIZAR INFORMAÇÕES DA CONTA
function updateAccount(user) {
    if (user) {
        if (authPanel) authPanel.hidden = true;
        if (accountPanel) accountPanel.hidden = false;

        if (userEmail) {
            userEmail.textContent = user.email;
        }
    } else {
        if (authPanel) authPanel.hidden = false;
        if (accountPanel) accountPanel.hidden = true;

        if (userEmail) {
            userEmail.textContent = "";
        }
    }
}

// CARREGAR SESSÃO
async function loadAccount() {
    const { data, error } = await client.auth.getSession();

    if (error) {
        console.error("Erro ao verificar sessão:", error);
        showMessage("Não foi possível verificar sua sessão.", true);
        return;
    }

    const session = data.session;

    if (session) {
        await redirectAuthenticatedUser(session);
        return;
    }

    updateAccount(null);
}

// OBSERVAR AUTENTICAÇÃO
client.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_IN" && session) {
        // Executa fora do callback de autenticação.
        setTimeout(() => {
            redirectAuthenticatedUser(session);
        }, 0);
    }

    if (event === "SIGNED_OUT") {
        redirecting = false;
        updateAccount(null);
    }
});

// SAIR DA CONTA
logoutButton?.addEventListener("click", async () => {
    const { error } = await client.auth.signOut();

    if (error) {
        showMessage("Não foi possível sair da conta.", true);
        console.error(error);
        return;
    }

    redirecting = false;
    updateAccount(null);

    showMessage("Você saiu da sua conta.");
});

// INICIAR
loadAccount();
