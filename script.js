// Centralize the destination here so the ad link can be changed in one place.
const DESTINATION_URL = "https://seu-destino-aqui.com.br";

document.querySelectorAll("[data-destination-link]").forEach((link) => {
  link.href = DESTINATION_URL;

  link.addEventListener("click", (event) => {
    if (DESTINATION_URL.includes("seu-destino-aqui")) {
      event.preventDefault();
    }
  });
});

const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();
