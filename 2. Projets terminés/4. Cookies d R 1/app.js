const inputs = document.querySelectorAll("input")

inputs.forEach(input => {
  input.addEventListener("invalid", handleValidation)
  input.addEventListener("input", handleValidation)
})

function handleValidation(e){
  if(e.type === "invalid") {
    e.target.setCustomValidity("Ce champ ne peut être vide.")
  }
  else if (e.type === "input"){
    e.target.setCustomValidity("")
  }
}

const cookieForm = document.querySelector("form")
const cookiesList = document.querySelector(".cookies-list")
const displayCookieBtn = document.querySelector(".display-cookie-btn")
const infoTxt = document.querySelector(".info-txt")
const toastsContainer = document.querySelector(".toasts-container")

cookieForm.addEventListener("submit", handleForm)
displayCookieBtn.addEventListener("click", () => displayCookies())

let lock = false;

function getCookiesFromStorage() {
  const cookies = localStorage.getItem("cookies")
  if(cookies) {
    return JSON.parse(cookies)
  }
  return []
}

function saveCookiesToStorage(cookies) {
  localStorage.setItem("cookies", JSON.stringify(cookies))
}

function handleForm(e){
  e.preventDefault()

  const name = document.querySelector("#name").value
  const value = document.querySelector("#value").value
  
  if(!name || !value) return

  const cookies = getCookiesFromStorage()
  const existingIndex = cookies.findIndex(c => c.name === name)
  
  if(existingIndex !== -1) {
    cookies[existingIndex].value = value
    createToast({name: name, state: "modifié", color: "#ff9800"})
  } else {
    cookies.push({name: name, value: value})
    createToast({name: name, state: "créé", color: "#4caf50"})
  }
  
  saveCookiesToStorage(cookies)
  cookieForm.reset()
  displayCookies()
}

function createToast({name, state, color}){
  const toastInfo = document.createElement("p");
  toastInfo.className = "toast";
  toastInfo.textContent = `Cookie ${name} ${state}.`;
  toastInfo.style.backgroundColor = color;
  toastsContainer.appendChild(toastInfo)

  setTimeout(() =>{
    toastInfo.remove()
  }, 2500)
}

function displayCookies(){
  cookiesList.innerHTML = ""
  
  const cookies = getCookiesFromStorage()
  
  if(cookies.length === 0) {
    if(lock) return;
    lock = true;
    infoTxt.textContent = "Pas de cookies à afficher, créez-en un!"
    setTimeout(() =>{
      infoTxt.textContent = "";
      lock = false;
    }, 1500)
    return;
  }
  
  cookies.forEach(cookie => {
    const listItem = document.createElement("li");
    listItem.innerHTML = `
      <div class="cookie-info">
        <p>
          <span>Nom</span> : ${cookie.name}
        </p>
        <p>
          <span>Valeur</span>: ${cookie.value}
        </p>
      </div>
      <div class="delete-btn">X</div>
    `;
    
    listItem.querySelector(".delete-btn").addEventListener("click", () => {
      const updatedCookies = getCookiesFromStorage().filter(c => c.name !== cookie.name)
      saveCookiesToStorage(updatedCookies)
      createToast({name: cookie.name, state: "supprimé", color: "#dc3545"})
      listItem.remove()
      
      if(cookiesList.children.length === 0) {
        infoTxt.textContent = "Pas de cookies à afficher, créez-en un!"
        setTimeout(() => {
          infoTxt.textContent = ""
        }, 1500)
      }
    })
    
    cookiesList.appendChild(listItem);
  })
}