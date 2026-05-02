const sentence = document.querySelector(".sentence-to-write");
const textareaToTest = document.querySelector(".textarea-to-test");
const timeDisplayed = document.querySelector(".time span:last-child");
const scoreDisplayed = document.querySelector(".score span:last-child");
let spansFromAPISentence;

const APIEndpoint = "https://api.quotable.io/random";

let time;
let score;
let timerID;
let locked = false;

// Phrases de secours en français
const fallbackSentences = [
  "Il faut accepter le changement comme une règle et non comme un obstacle.",
  "La seule façon de faire du bon travail est d'aimer ce que vous faites.",
  "La vie est ce qui arrive pendant que vous faites d'autres projets.",
  "La simplicité est la sophistication ultime.",
  "Restez affamé, restez fou.",
  "L'avenir appartient à ceux qui croient en la beauté de leurs rêves.",
  "Peu importe la lenteur à laquelle vous avancez, tant que vous ne vous arrêtez pas.",
  "Le succès n'est pas final, l'échec n'est pas fatal.",
  "Croyez que vous le pouvez et vous êtes à mi-chemin.",
  "Plus vous travaillez dur, plus vous avez de chance.",
  "Le meilleur moment pour planter un arbre était il y a vingt ans. Le deuxième meilleur moment est maintenant.",
  "Ne compte pas les jours, fais en sorte que les jours comptent.",
  "Le courage n'est pas l'absence de peur, mais la capacité de la vaincre.",
  "Chaque expert a déjà été débutant.",
  "Rien n'est impossible, le mot lui-même dit 'je suis possible'."
];

async function getNewSentence() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(APIEndpoint, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) throw new Error("Erreur API");

    const { content } = await response.json();
    
    // Vérifier si la phrase est en anglais (contient trop de mots anglais)
    // Si c'est le cas, on prend une phrase française
    if (content.match(/[a-zA-Z]{3,}/g) && content.match(/[a-zA-Z]{3,}/g).length > 5) {
      throw new Error("Phrase en anglais, utilisation français");
    }
    
    displaySentence(content);
    
  } catch (error) {
    console.log("API indisponible ou phrase anglaise, utilisation phrase française");
    const randomIndex = Math.floor(Math.random() * fallbackSentences.length);
    displaySentence(fallbackSentences[randomIndex]);
  }
}

function displaySentence(text) {
  sentence.innerHTML = "";
  
  text.split("").forEach(character => {
    const spanCharacter = document.createElement("span");
    spanCharacter.textContent = character;
    sentence.appendChild(spanCharacter);
  });
  
  spansFromAPISentence = document.querySelectorAll(".sentence-to-write span");
  textareaToTest.value = "";
  locked = false;
  textareaToTest.disabled = false;
}

function resetGame() {
  if (timerID) {
    clearInterval(timerID);
    timerID = undefined;
  }

  time = 60;
  score = 0;

  timeDisplayed.textContent = time;
  scoreDisplayed.textContent = score;
  textareaToTest.value = "";
  textareaToTest.disabled = false;
  textareaToTest.classList.add("active");
  
  if (spansFromAPISentence) {
    spansFromAPISentence.forEach(span => span.className = "");
  }

  textareaToTest.addEventListener("input", handleTyping);
  textareaToTest.focus();
  
  startTimer();
}

window.addEventListener("keydown", handleStart);

function handleStart(e) {
  if (e.key === "Escape") {
    if (sentence.textContent === "Erreur de chargement. Réessaie avec Échap." || !spansFromAPISentence) {
      getNewSentence();
    }
    resetGame();
  }
}

function startTimer() {
  timerID = setInterval(() => {
    if (time > 0) {
      time--;
      timeDisplayed.textContent = time;
    }
    
    if (time === 0) {
      clearInterval(timerID);
      timerID = undefined;
      endGame();
    }
  }, 1000);
}

function endGame() {
  textareaToTest.disabled = true;
  textareaToTest.classList.remove("active");
  textareaToTest.removeEventListener("input", handleTyping);
  
  let finalScore = 0;
  spansFromAPISentence.forEach(span => {
    if (span.classList.contains("correct")) {
      finalScore++;
    }
  });
  
  scoreDisplayed.textContent = finalScore;
}

function handleTyping(e) {
  if (locked) return;

  const textareaValue = textareaToTest.value;
  const textareaChars = textareaValue.split("");
  
  let currentScore = 0;
  let completedSentence = true;

  for (let i = 0; i < spansFromAPISentence.length; i++) {
    const currentSpan = spansFromAPISentence[i];
    const typedChar = textareaChars[i];
    const expectedChar = currentSpan.textContent;

    if (typedChar === undefined) {
      currentSpan.className = "";
      completedSentence = false;
    } 
    else if (typedChar === expectedChar) {
      currentSpan.classList.remove("wrong");
      currentSpan.classList.add("correct");
      currentScore++;
    } 
    else {
      currentSpan.classList.add("wrong");
      currentSpan.classList.remove("correct");
      completedSentence = false;
    }
  }

  scoreDisplayed.textContent = currentScore;

  if (completedSentence && textareaValue.length === spansFromAPISentence.length) {
    locked = true;
    score = currentScore;
    getNewSentence();
    
    setTimeout(() => {
      locked = false;
      textareaToTest.value = "";
      handleTyping();
    }, 50);
  }
}

// ========== ONGLET FLOTTANT D'AIDE ==========

const helpBtn = document.createElement("button");
helpBtn.textContent = "?";
helpBtn.className = "help-btn";
document.body.appendChild(helpBtn);

const helpTooltip = document.createElement("div");
helpTooltip.className = "help-tooltip";
helpTooltip.innerHTML = `
  <h4>🎮 Comment jouer</h4>
  <p>1. Appuie sur <kbd>Échap</kbd> pour commencer</p>
  <p>2. Recopie la phrase dans le champ texte</p>
  <p>3. Les lettres vertes = correctes</p>
  <p>4. Les lettres rouges = erreurs</p>
  <p>5. Termine la phrase pour en avoir une nouvelle</p>
  <p>6. Le score augmente à chaque lettre correcte</p>
  <p>7. Tu as 60 secondes !</p>
`;
document.body.appendChild(helpTooltip);

helpBtn.addEventListener("mouseenter", () => {
  helpTooltip.classList.add("show");
});

helpBtn.addEventListener("mouseleave", () => {
  helpTooltip.classList.remove("show");
});

// Chargement initial
getNewSentence();