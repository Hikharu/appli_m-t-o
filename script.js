const API_KEY = "e3860a6f482ef86ac6d45d10e3e7601e";

const container = document.getElementById("weather-container");
const input = document.getElementById("city-input");
const button = document.getElementById("search-btn");
const cityName = document.getElementById("city-name");

// Charger la dernière ville sauvegardée ou une ville par défaut
const savedCity = localStorage.getItem("city") || "Montbéliard";

//  FOND DYNAMIQUE
function setBackground(weather) {
  document.body.className = ""; // reset

  if (weather.includes("cloud")) {
    document.body.classList.add("cloudy");
  } else if (weather.includes("rain")) {
    document.body.classList.add("rainy");
  } else if (weather.includes("snow")) {
    document.body.classList.add("snowy");
  } else if (weather.includes("clear")) {
    document.body.classList.add("sunny");
  } else {
    document.body.classList.add("default-bg");
  }
}

//  CHARGEMENT MÉTÉO
function loadWeather(city) {
  container.innerHTML = "";
  cityName.textContent = "Chargement...";

  axios
    .get("https://api.openweathermap.org/data/2.5/forecast", {
      params: {
        q: city,
        units: "metric",
        lang: "fr",
        appid: API_KEY,
      },
    })
    .then((res) => {
      // Sauvegarde ville
      localStorage.setItem("city", city);

      // Nom ville affiché
      cityName.textContent = res.data.city.name;

      // Fond dynamique (basé sur la météo actuelle)
      const mainWeather = res.data.list[0].weather[0].main.toLowerCase();
      setBackground(mainWeather);

      const days = res.data.list
        .filter((_, i) => i % 8 === 0)
        .slice(0, 5);

      days.forEach((day, index) => {
        const card = document.createElement("div");
        card.className = "weather-card";
        card.style.animationDelay = `${index * 0.15}s`;

        const date = new Date(day.dt * 1000).toLocaleDateString("fr-FR", {
          weekday: "long",
          day: "numeric",
          month: "short",
        });

        card.innerHTML = `
          <h3>${date}</h3>
          <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
          <p> ${Math.round(day.main.temp)}°C</p>
          <p> ${day.main.humidity}%</p>
          <p> ${Math.round(day.wind.speed)} km/h</p>
        `;

        container.appendChild(card);
      });
    })
    .catch(() => {
      cityName.textContent = "";
      container.innerHTML =
        "<p>Ville introuvable ou erreur de chargement </p>";
    });
}

//  Recherche
button.addEventListener("click", () => {
  const city = input.value.trim();
  if (city) loadWeather(city);
});

input.addEventListener("keypress", (e) => {
  if (e.key === "Enter") button.click();
});

// Chargement initial
loadWeather(savedCity);
