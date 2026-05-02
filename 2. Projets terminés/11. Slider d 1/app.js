const slides = [...document.querySelectorAll(".slide")]

const sliderData = {
  locked: false,
  direction: 0,
  slideOutIndex: 0,
  slideInIndex: 0
}

const directionButtons = [...document.querySelectorAll(".direction-btn")];

directionButtons.forEach(btn => btn.addEventListener("click", handleClick))

function handleClick(e) {
  if(sliderData.locked) return;
  sliderData.locked = true;

  getDirection(e.currentTarget)

  prepareSlideIn()
  slideOut()
}

function getDirection(btn){
  sliderData.direction = btn.classList.contains("right") ? 1 : -1

  sliderData.slideOutIndex = slides.findIndex(slide => slide.classList.contains("active"))

  let newIndex = sliderData.slideOutIndex + sliderData.direction
  
  if(newIndex > slides.length - 1) {
    sliderData.slideInIndex = 0;
  }
  else if (newIndex < 0) {
    sliderData.slideInIndex = slides.length - 1;
  }
  else {
    sliderData.slideInIndex = newIndex;
  }
}

function prepareSlideIn() {
  const slideIn = slides[sliderData.slideInIndex]
  
  slideIn.style.display = "flex"
  slideIn.style.transition = "none"
  slideIn.style.transform = `translateX(${sliderData.direction < 0 ? "100%" : "-100%"})`
  slideIn.style.opacity = "0"
  
  slideIn.offsetHeight
  
  slideIn.style.transition = "transform 0.4s cubic-bezier(0.74, -0.34, 1, 1.19), opacity 0.4s ease-out"
}

function slideOut(){
  const slideOut = slides[sliderData.slideOutIndex]
  
  slideOut.style.transition = "transform 0.4s cubic-bezier(0.74, -0.34, 1, 1.19), opacity 0.4s ease-out"
  slideOut.style.transform = `translateX(${sliderData.direction < 0 ? "-100%" : "100%"})`
  slideOut.style.opacity = "0"
  
  slideOut.addEventListener("transitionend", function onTransitionEnd() {
    slideOut.removeEventListener("transitionend", onTransitionEnd)
    slideOut.style.display = "none"
    
    slideIn()
  })
}

function slideIn() {
  const slideIn = slides[sliderData.slideInIndex]
  
  slideIn.style.transition = "transform 0.4s ease-out, opacity 0.6s ease-out"
  slideIn.style.transform = "translateX(0%)"
  slideIn.style.opacity = "1"
  
  slideIn.classList.add("active")
  slides[sliderData.slideOutIndex].classList.remove("active")
  
  setTimeout(() => {
    sliderData.locked = false
  }, 500)
}

// ========== NOUVEAU : Gestion des boutons Subscribe ==========

const subscribeBtns = document.querySelectorAll(".content button");

subscribeBtns.forEach(btn => {
  btn.addEventListener("click", handleSubscribe);
});

function handleSubscribe(e) {
  e.stopPropagation();
  
  const slide = e.target.closest(".slide");
  const slideNumber = slide.classList.contains("slide-1") ? "1" :
                      slide.classList.contains("slide-2") ? "2" :
                      slide.classList.contains("slide-3") ? "3" : "";
  
  alert(`Merci pour votre abonnement ! (Slide ${slideNumber})`);
  
  // Option : changer le texte du bouton
  e.target.textContent = "Abonné ✓";
  e.target.disabled = true;
  e.target.style.opacity = "0.7";
  e.target.style.cursor = "default";
}