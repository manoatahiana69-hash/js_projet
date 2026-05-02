const imagesList = document.querySelector(".images-list");
const errorMsg = document.querySelector(".error-msg");
let searchQuery = "nature";
let pageIndex = 1;
let isLoading = false;

// REMPLACE PAR TA VRAIE CLÉ
const ACCESS_KEY = "zP-sD7rGPxqRWZqup8q6D6EkF5kbBsg44CejlLrTXK8";

async function fetchData() {
  if (isLoading) return;
  isLoading = true;

  try {
    const url = `https://api.unsplash.com/search/photos?page=${pageIndex}&per_page=20&query=${searchQuery}&client_id=${ACCESS_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("Clé API invalide. Vérifie ta clé sur unsplash.com/oauth/applications");
      }
      throw new Error(`Erreur: ${response.status}`);
    }

    const data = await response.json();

    if (data.results.length === 0) {
      if (pageIndex === 1) {
        imagesList.innerHTML = "";
        throw new Error("Aucune image trouvée. Essaye un autre mot-clé.");
      }
      return;
    }

    createImages(data.results);
    
  } catch (error) {
    errorMsg.textContent = error.message;
    console.error(error);
  } finally {
    isLoading = false;
  }
}

function createImages(data) {
  data.forEach(img => {
    const newImg = document.createElement("img");
    newImg.src = img.urls.regular;
    newImg.alt = img.alt_description || "Image Unsplash";
    newImg.loading = "lazy";
    imagesList.appendChild(newImg);
  });
}

const observer = new IntersectionObserver(handleIntersect, {
  rootMargin: "200px",
  threshold: 0
});

function handleIntersect(entries) {
  entries.forEach(entry => {
    if (entry.isIntersecting && !isLoading) {
      pageIndex++;
      fetchData();
    }
  });
}

const marker = document.querySelector(".infinite-marker");
if (marker) {
  observer.observe(marker);
}

const input = document.querySelector("#search");
const form = document.querySelector("form");

form.addEventListener("submit", handleSearch);

function handleSearch(e) {
  e.preventDefault();

  if (!input.value.trim()) {
    errorMsg.textContent = "Le champ de recherche ne peut être vide.";
    return;
  }

  imagesList.innerHTML = "";
  errorMsg.textContent = "";
  searchQuery = input.value.trim();
  pageIndex = 1;
  fetchData();
}

const scrollToTop = document.querySelector(".scroll-to-top");

scrollToTop.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

fetchData();