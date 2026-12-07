// Centralize the destination here so the ad link can be changed in one place.
const DESTINATION_URL = "https://seu-destino-aqui.com.br";

document.querySelectorAll("[data-destination-link]").forEach((link) => {
  link.href = DESTINATION_URL;

  link.addEventListener("click", (event) => {
    if (DESTINATION_URL.includes("seu-destino-aqui")) {
      event.preventDefault();
      const hint = document.querySelector("[data-link-hint]");
      if (hint) {
        hint.textContent = "Edite o destino no arquivo script.js antes de publicar.";
        hint.style.color = "#ffe3a0";
      }
    }
  });
});

const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();
