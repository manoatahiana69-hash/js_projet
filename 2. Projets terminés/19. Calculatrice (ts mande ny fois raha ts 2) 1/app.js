const calculatorData = {
  calculation: "",
  result: "",
  displayedResults: false
}

const buttons = [...document.querySelectorAll("[data-action]")]
const digitsBtns = buttons.filter(button => /[0-9]/.test(button.getAttribute("data-action")))

digitsBtns.forEach(btn => btn.addEventListener("click", handleDigits))

const calculationDisplay = document.querySelector(".calculation");
const resultDisplay = document.querySelector(".result");

function handleDigits(e) {
  const buttonValue = e.target.getAttribute("data-action");

  if (calculatorData.displayedResults) {
    calculatorData.calculation = "";
    calculatorData.displayedResults = false;
  }

  calculatorData.calculation += buttonValue;
  resultDisplay.textContent = calculatorData.calculation;
}

const operatorsBtns = buttons.filter(button => /[\/+*-]/.test(button.getAttribute("data-action")))

operatorsBtns.forEach(btn => btn.addEventListener("click", handleOperators))

function handleOperators(e) {
  const buttonValue = e.target.getAttribute("data-action");

  if (calculatorData.displayedResults) {
    calculatorData.calculation = calculatorData.result + buttonValue;
    resultDisplay.textContent = calculatorData.calculation;
    calculatorData.displayedResults = false;
    return;
  }
  
  if (!calculatorData.calculation && buttonValue === "-") {
    calculatorData.calculation = buttonValue;
    resultDisplay.textContent = calculatorData.calculation;
    return;
  }
  
  if (!calculatorData.calculation) return;
  
  const lastChar = calculatorData.calculation.slice(-1);
  if (lastChar.match(/[\/+*-]/)) {
    calculatorData.calculation = calculatorData.calculation.slice(0, -1) + buttonValue;
    resultDisplay.textContent = calculatorData.calculation;
  } else {
    calculatorData.calculation += buttonValue;
    resultDisplay.textContent = calculatorData.calculation;
  }
}

const decimalButton = document.querySelector("[data-action='.']")

decimalButton.addEventListener("click", handleDecimal);

function handleDecimal() {
  if (calculatorData.displayedResults) return;
  if (!calculatorData.calculation) return;

  const parts = calculatorData.calculation.split(/[\/+*-]/);
  const lastPart = parts[parts.length - 1];
  
  if (!lastPart.includes(".")) {
    calculatorData.calculation += ".";
    resultDisplay.textContent = calculatorData.calculation;
  }
}

const equalBtn = document.querySelector("[data-action='=']")

equalBtn.addEventListener("click", handleEqualBtn);

function handleEqualBtn() {
  const calculation = calculatorData.calculation;
  
  if (!calculation) return;
  
  const lastChar = calculation.slice(-1);
  if (lastChar.match(/[\/+*-.]/)) {
    calculationDisplay.textContent = "Terminez le calcul par un chiffre.";
    setTimeout(() => {
      calculationDisplay.textContent = "";
    }, 2500);
    return;
  }
  
  try {
    // Remplacer x par * pour l'évaluation
    const expression = calculation.replace(/x/g, "*");
    const result = eval(expression);
    
    calculatorData.result = result.toString();
    resultDisplay.textContent = calculatorData.result;
    calculationDisplay.textContent = calculatorData.calculation;
    calculatorData.displayedResults = true;
    
  } catch (error) {
    calculationDisplay.textContent = "Erreur de calcul";
    setTimeout(() => {
      calculationDisplay.textContent = "";
    }, 1500);
  }
}

const resetButton = document.querySelector("[data-action='c']")

resetButton.addEventListener("click", reset);

function reset() {
  calculatorData.calculation = "";
  calculatorData.displayedResults = false;
  calculatorData.result = "";
  resultDisplay.textContent = "0";
  calculationDisplay.textContent = "";
}

const clearEntryButton = document.querySelector("[data-action='ce']")

clearEntryButton.addEventListener("click", clearEntry);

function clearEntry() {
  if (calculatorData.displayedResults) {
    reset();
    return;
  }
  
  if (calculatorData.calculation.length === 0) return;
  
  calculatorData.calculation = calculatorData.calculation.slice(0, -1);
  
  if (calculatorData.calculation.length === 0) {
    resultDisplay.textContent = "0";
  } else {
    resultDisplay.textContent = calculatorData.calculation;
  }
}