const checkoutLinks = document.querySelectorAll("[data-checkout]");
const megaForm = document.querySelector("#megaForm");
const megaMessage = document.querySelector("#megaMessage");
const megaResults = document.querySelector("#megaResults");
const supportForm = document.querySelector("#supportForm");
const supportMessage = document.querySelector("#supportMessage");
const leadForm = document.querySelector("#leadForm");
const formMessage = document.querySelector("#formMessage");
const menuButton = document.querySelector(".menu-toggle");
const sidebar = document.querySelector("#primaryNav");
const navBackdrop = document.querySelector(".nav-backdrop");
const isStaticPreview = window.GENOMA_STATIC_PREVIEW === true;

if (isStaticPreview) {
  const workspace = document.querySelector(".workspace");
  if (workspace) {
    const notice = document.createElement("aside");
    notice.className = "file-mode-notice";
    notice.setAttribute("role", "status");
    notice.textContent = "Prévia pública no GitHub Pages: navegação e conteúdo demonstrativo estão disponíveis; API, formulários e pagamentos não estão conectados.";
    workspace.prepend(notice);
  }
}

function supportDirectFileNavigation() {
  if (window.location.protocol !== "file:") return;

  document.querySelectorAll('a[href^="/"]').forEach((link) => {
    const href = link.getAttribute("href");
    if (href.startsWith("/html/")) {
      link.setAttribute("href", href.slice("/html/".length));
    } else if (href === "/" || href.startsWith("/#")) {
      link.setAttribute("href", `index.html${href.slice(1)}`);
    }
  });

  const workspace = document.querySelector(".workspace");
  if (workspace) {
    const notice = document.createElement("aside");
    notice.className = "file-mode-notice";
    notice.setAttribute("role", "status");
    notice.textContent = "Arquivo aberto diretamente: a navegação entre páginas funciona; calculadora, formulários e status da API precisam do servidor Node.js.";
    workspace.prepend(notice);
  }
}

supportDirectFileNavigation();

function setMenuOpen(open) {
  if (!menuButton || !sidebar || !navBackdrop) return;
  sidebar.classList.toggle("is-open", open);
  document.body.classList.toggle("nav-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  navBackdrop.hidden = !open;
}

menuButton?.addEventListener("click", () => {
  setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
});
navBackdrop?.addEventListener("click", () => setMenuOpen(false));
sidebar?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuOpen(false);
});

function parseNumberList(value) {
  return String(value || "")
    .split(/[,\s;]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

async function loadCheckoutConfig() {
  if (!checkoutLinks.length) {
    return;
  }

  if (isStaticPreview) {
    checkoutLinks.forEach((link) => {
      link.href = "#";
      link.textContent = "Pagamento indisponível nesta prévia";
      link.classList.add("is-disabled");
      link.setAttribute("aria-disabled", "true");
      link.addEventListener("click", (event) => event.preventDefault());
    });
    return;
  }

  try {
    const response = await fetch("/api/config");
    const data = await response.json();
    const checkoutUrl = data.checkoutConfigured ? data.checkoutUrl : "#";

    checkoutLinks.forEach((link) => {
      link.href = checkoutUrl;
      if (checkoutUrl === "#") {
        link.textContent = "Checkout em configuração";
        link.classList.add("is-disabled");
        link.setAttribute("aria-disabled", "true");
        link.removeAttribute("target");
        link.addEventListener("click", (event) => event.preventDefault());
      } else {
        link.textContent = "Comprar agora · R$ 39,90";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.removeAttribute("aria-disabled");
      }
    });
  } catch (error) {
    checkoutLinks.forEach((link) => {
      link.href = "#";
      link.textContent = "Checkout indisponível";
      link.classList.add("is-disabled");
      link.setAttribute("aria-disabled", "true");
      link.addEventListener("click", (event) => event.preventDefault());
    });
  }
}

async function loadDashboardStatus() {
  const apiLabel = document.querySelector("#apiStatus");
  const apiChip = document.querySelector("#apiStatusChip");
  const checkoutLabel = document.querySelector("#checkoutStatus");
  const checkoutChip = document.querySelector("#checkoutStatusChip");
  if (!apiLabel || !apiChip || !checkoutLabel || !checkoutChip) return;

  if (isStaticPreview) {
    apiLabel.textContent = "Backend não conectado";
    apiChip.textContent = "Prévia estática";
    apiChip.classList.add("pending");
    checkoutLabel.textContent = "Não conectado";
    checkoutChip.textContent = "Demonstração";
    checkoutChip.classList.add("pending");
    return;
  }

  try {
    const [statusResponse, configResponse] = await Promise.all([
      fetch("/api/status"),
      fetch("/api/config")
    ]);
    if (!statusResponse.ok || !configResponse.ok) throw new Error("Status indisponivel.");
    const [status, config] = await Promise.all([statusResponse.json(), configResponse.json()]);

    apiLabel.textContent = status.ok ? "Conectada" : "Indisponível";
    apiChip.textContent = status.ok ? "Online" : "Offline";
    apiChip.classList.toggle("pending", !status.ok);

    const checkoutReady = config.checkoutConfigured === true;
    checkoutLabel.textContent = checkoutReady ? "Link configurado" : "Não configurado";
    checkoutChip.textContent = checkoutReady ? "Externo" : "Pendente";
    checkoutChip.classList.toggle("pending", !checkoutReady);
  } catch (error) {
    apiLabel.textContent = "Indisponível";
    apiChip.textContent = "Offline";
    apiChip.classList.add("pending");
    checkoutLabel.textContent = "Não verificado";
    checkoutChip.textContent = "Pendente";
    checkoutChip.classList.add("pending");
  }
}

if (megaForm) {
  megaForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isStaticPreview) {
      megaMessage.textContent = "A calculadora precisa do backend GENOMA, que não é executado pelo GitHub Pages. Esta demonstração não gera nem envia combinações.";
      megaResults.innerHTML = "";
      return;
    }
    megaMessage.textContent = "Calculando...";
    megaResults.innerHTML = "";
    const submitButton = megaForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    const formData = new FormData(megaForm);
    const payload = {
      games: Number(formData.get("games") || 6),
      strategy: formData.get("strategy"),
      fixedNumbers: parseNumberList(formData.get("fixed")),
      excludedNumbers: parseNumberList(formData.get("excluded"))
    };

    try {
      const response = await fetch("/api/mega-sena/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        megaMessage.textContent = data.message || "Nao foi possivel calcular.";
        return;
      }

      megaMessage.textContent = data.legalNotice;
      for (const [index, game] of data.games.entries()) {
        const card = document.createElement("article");
        card.className = "game-card";
        const title = document.createElement("strong");
        title.textContent = `Jogo ${index + 1}`;
        const numbers = document.createElement("div");
        numbers.className = "game-numbers";
        for (const number of game.numbers) {
          const ball = document.createElement("span");
          ball.textContent = String(number).padStart(2, "0");
          numbers.append(ball);
        }
        const stats = document.createElement("p");
        stats.textContent = `Soma: ${game.stats.sum} | Pares: ${game.stats.even} | Ímpares: ${game.stats.odd}`;
        const score = document.createElement("p");
        score.textContent = `Aderência heurística aos filtros: ${game.score}. Não é probabilidade.`;
        card.append(title, numbers, stats, score);
        megaResults.append(card);
      }
    } catch (error) {
      megaMessage.textContent = "Para testar a calculadora, rode o backend com npm start.";
    } finally {
      submitButton.disabled = false;
    }
  });
}

if (supportForm) {
  supportForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isStaticPreview) {
      supportMessage.textContent = "Este formulário é apenas demonstrativo e não envia nem armazena sua mensagem.";
      return;
    }
    supportMessage.textContent = "Enviando...";

    const formData = new FormData(supportForm);
    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message")
    };

    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      supportMessage.textContent = data.message || "Mensagem recebida.";

      if (response.ok) {
        supportForm.reset();
      }
    } catch (error) {
      supportMessage.textContent = "Nao foi possivel enviar agora. Tente novamente em instantes.";
    }
  });
}

if (leadForm) {
  leadForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isStaticPreview) {
      formMessage.textContent = "Este cadastro é apenas demonstrativo. Nenhum dado foi enviado ou armazenado.";
      return;
    }
    formMessage.textContent = "Enviando...";

    const formData = new FormData(leadForm);
    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      consent: formData.get("consent") === "on",
      source: "genoma-interest"
    };

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      formMessage.textContent = data.message || "Cadastro recebido.";

      if (response.ok) {
        leadForm.reset();
      }
    } catch (error) {
      formMessage.textContent = "Nao foi possivel cadastrar agora.";
    }
  });
}

loadCheckoutConfig();
loadDashboardStatus();
