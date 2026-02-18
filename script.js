const display = document.getElementById('result');
const expression = document.getElementById('expression');

let currentInput = '0';
let firstOperand = null;
let operator = null;
let waitingForSecond = false;
let expressionStr = '';

const operatorSymbols = {
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
};

function updateDisplay(value) {
  display.textContent = value;
  display.classList.toggle('small', value.toString().length > 9);
}

function handleNumber(value) {
  if (waitingForSecond) {
    currentInput = value === '.' ? '0.' : value;
    waitingForSecond = false;
  } else {
    if (value === '.' && currentInput.includes('.')) return;
    if (currentInput === '0' && value !== '.') {
      currentInput = value;
    } else {
      if (currentInput.length >= 12) return;
      currentInput += value;
    }
  }
  updateDisplay(currentInput);
}

function handleOperator(action) {
  const current = parseFloat(currentInput);

  if (firstOperand !== null && !waitingForSecond) {
    const result = calculate(firstOperand, current, operator);
    if (result === null) return;
    currentInput = formatResult(result);
    firstOperand = result;
    expressionStr = formatResult(result) + ' ' + operatorSymbols[action];
  } else {
    firstOperand = current;
    expressionStr = formatResult(current) + ' ' + operatorSymbols[action];
  }

  operator = action;
  waitingForSecond = true;
  expression.textContent = expressionStr;
  updateDisplay(currentInput);
}

function calculate(a, b, op) {
  switch (op) {
    case 'add':      return a + b;
    case 'subtract': return a - b;
    case 'multiply': return a * b;
    case 'divide':
      if (b === 0) {
        showError('Error');
        return null;
      }
      return a / b;
    default: return b;
  }
}

function formatResult(value) {
  if (Number.isInteger(value)) return String(value);
  const str = parseFloat(value.toPrecision(10)).toString();
  return str;
}

function handleEquals() {
  if (operator === null || waitingForSecond) return;

  const current = parseFloat(currentInput);
  const result = calculate(firstOperand, current, operator);
  if (result === null) return;

  expression.textContent =
    formatResult(firstOperand) + ' ' + operatorSymbols[operator] + ' ' + formatResult(current) + ' =';

  currentInput = formatResult(result);
  firstOperand = null;
  operator = null;
  waitingForSecond = false;
  updateDisplay(currentInput);
}

function handleBackspace() {
  if (waitingForSecond) return;
  if (currentInput.length === 1 || (currentInput.length === 2 && currentInput.startsWith('-'))) {
    currentInput = '0';
  } else {
    currentInput = currentInput.slice(0, -1);
  }
  updateDisplay(currentInput);
}

function handleClear() {
  currentInput = '0';
  firstOperand = null;
  operator = null;
  waitingForSecond = false;
  expressionStr = '';
  expression.textContent = '';
  updateDisplay('0');
}

function showError(msg) {
  currentInput = '0';
  firstOperand = null;
  operator = null;
  waitingForSecond = false;
  expressionStr = '';
  expression.textContent = '';
  display.textContent = msg;
}

// Button click events
document.querySelectorAll('.btn-number').forEach(btn => {
  btn.addEventListener('click', () => handleNumber(btn.dataset.value));
});

document.querySelectorAll('.btn-operator').forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    if (action === 'backspace') handleBackspace();
    else handleOperator(action);
  });
});

document.querySelector('.btn-equals').addEventListener('click', handleEquals);
document.getElementById('clear').addEventListener('click', handleClear);

// Keyboard support
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') handleNumber(e.key);
  else if (e.key === '.') handleNumber('.');
  else if (e.key === '+') handleOperator('add');
  else if (e.key === '-') handleOperator('subtract');
  else if (e.key === '*') handleOperator('multiply');
  else if (e.key === '/') { e.preventDefault(); handleOperator('divide'); }
  else if (e.key === 'Enter' || e.key === '=') handleEquals();
  else if (e.key === 'Backspace') handleBackspace();
  else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') handleClear();
});
