const checkoutLinks = document.querySelectorAll("[data-checkout]");
const megaForm = document.querySelector("#megaForm");
const megaMessage = document.querySelector("#megaMessage");
const megaResults = document.querySelector("#megaResults");
const supportForm = document.querySelector("#supportForm");
const supportMessage = document.querySelector("#supportMessage");
const leadForm = document.querySelector("#leadForm");
const formMessage = document.querySelector("#formMessage");

function parseNumberList(value) {
  return String(value || "")
    .split(/[,\s;]+/)
    .map((item) => Number(item.trim()))
    .filter((item) => Number.isInteger(item) && item >= 1 && item <= 60);
}

async function loadCheckoutConfig() {
  if (!checkoutLinks.length) {
    return;
  }

  try {
    const response = await fetch("/api/config");
    const data = await response.json();
    const checkoutUrl = data.checkoutUrl || "#";

    checkoutLinks.forEach((link) => {
      link.href = checkoutUrl;
      if (checkoutUrl === "#") {
        link.addEventListener("click", (event) => {
          event.preventDefault();
          alert("Checkout ainda nao configurado. Defina a variavel CHECKOUT_URL no servidor.");
        });
      }
    });
  } catch (error) {
    checkoutLinks.forEach((link) => {
      link.href = "#";
    });
  }
}

if (megaForm) {
  megaForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    megaMessage.textContent = "Calculando...";
    megaResults.innerHTML = "";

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
      megaResults.innerHTML = data.games
        .map((game, index) => `
          <article class="game-card">
            <strong>Jogo ${index + 1}</strong>
            <div class="game-numbers">
              ${game.numbers.map((number) => `<span>${String(number).padStart(2, "0")}</span>`).join("")}
            </div>
            <p>Soma: ${game.stats.sum} | Pares: ${game.stats.even} | Impares: ${game.stats.odd} | Score: ${game.score}</p>
          </article>
        `)
        .join("");
    } catch (error) {
      megaMessage.textContent = "Para testar a calculadora, rode o backend com npm start.";
    }
  });
}

if (supportForm) {
  supportForm.addEventListener("submit", async (event) => {
    event.preventDefault();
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
    formMessage.textContent = "Enviando...";

    const formData = new FormData(leadForm);
    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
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
