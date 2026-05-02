const loader = document.querySelector(".loader-container");
const errorInformation = document.querySelector(".error-information");
const cityName = document.querySelector(".city-name");
const countryName = document.querySelector(".country-name");
const temperature = document.querySelector(".temperature");
const infoIcon = document.querySelector(".info-icon");

const API_KEY = "e226c09444bccd3fefbb208e0816d728";

// Liste des noms de pays complets
const countryNames = {
  "MG": "Madagascar",
  "FR": "France",
  "US": "États-Unis",
  "GB": "Royaume-Uni",
  "DE": "Allemagne",
  "IT": "Italie",
  "ES": "Espagne",
  "PT": "Portugal",
  "BE": "Belgique",
  "CH": "Suisse",
  "CA": "Canada",
  "MA": "Maroc",
  "TN": "Tunisie",
  "SN": "Sénégal",
  "CI": "Côte d'Ivoire",
  "CM": "Cameroun"
};

async function getWeatherData() {
  try {
    loader.classList.add("active");
    errorInformation.textContent = "";

    let city = "Antananarivo";
    let countryCode = "MG";

    try {
      const geoResponse = await fetch("https://ipapi.co/json/");
      const geoData = await geoResponse.json();
      if (geoData.city) {
        city = geoData.city;
        countryCode = geoData.country_code;
      }
    } catch (geoError) {
      console.log("Géolocalisation IP échouée, utilisation de Antananarivo");
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city},${countryCode}&units=metric&lang=fr&appid=${API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("Clé API invalide");
      }
      if (response.status === 404) {
        throw new Error(`Ville "${city}" non trouvée`);
      }
      throw new Error(`Erreur ${response.status}`);
    }

    const data = await response.json();

    const fullCountryName = countryNames[data.sys.country] || data.sys.country;

    const sortedData = {
      city: data.name,
      country: fullCountryName,
      temperature: Math.round(data.main.temp),
      iconId: data.weather[0].icon
    };

    populateUI(sortedData);

  } catch (error) {
    console.error("Erreur:", error);
    errorInformation.textContent = error.message;
    loader.classList.remove("active");
    
    cityName.textContent = "---";
    countryName.textContent = "---";
    temperature.textContent = "--°";
    infoIcon.src = "ressources/browser.svg";
  }
}

function populateUI(data) {
  cityName.textContent = data.city;
  countryName.textContent = data.country;
  temperature.textContent = `${data.temperature}°`;
  
  // Utilisation des icônes locales
  if (data.iconId) {
    infoIcon.src = `ressources/icons/${data.iconId}.svg`;
  } else {
    infoIcon.src = "ressources/browser.svg";
  }
  
  infoIcon.style.width = "80px";
  infoIcon.style.height = "80px";
  loader.classList.remove("active");
}

getWeatherData();