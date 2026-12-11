const display = document.getElementById('display');
const historyLine = document.getElementById('history');
const buttons = document.querySelector('.buttons');

let expression = '';
let justCalculated = false;

function render() {
  display.value = expression || '0';
}

function addValue(value) {
  if (justCalculated && /[0-9.]/.test(value)) {
    expression = '';
    historyLine.textContent = '';
  }
  justCalculated = false;

  const operators = ['+', '-', '*', '/', '%'];
  const last = expression.slice(-1);

  if (operators.includes(value)) {
    if (!expression && value !== '-') return;
    if (operators.includes(last)) expression = expression.slice(0, -1);
  }

  if (value === '.') {
    const currentNumber = expression.split(/[+\-*/%]/).pop();
    if (currentNumber.includes('.')) return;
    if (!currentNumber) value = '0.';
  }

  expression += value;
  render();
}

function clearDisplay() {
  expression = '';
  justCalculated = false;
  historyLine.textContent = '';
  render();
}

function deleteLast() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  render();
}

function calculate() {
  if (!expression) return;
  if (!/^[0-9+\-*/%.]+$/.test(expression) || /[+\-*/%.]$/.test(expression)) {
    display.value = 'Error';
    expression = '';
    justCalculated = true;
    return;
  }

  try {
    // Evaluate only a restricted arithmetic expression made from calculator buttons.
    const result = Function('"use strict"; return (' + expression + ')')();
    if (!Number.isFinite(result)) throw new Error('Invalid calculation');
    historyLine.textContent = expression + ' =';
    expression = String(Number(result.toPrecision(12)));
    justCalculated = true;
    render();
  } catch {
    display.value = 'Error';
    expression = '';
    justCalculated = true;
  }
}

buttons.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.action === 'clear') clearDisplay();
  else if (button.dataset.action === 'delete') deleteLast();
  else if (button.dataset.action === 'calculate') calculate();
  else if (button.dataset.value !== undefined) addValue(button.dataset.value);
});

document.addEventListener('keydown', (event) => {
  if (/^[0-9.+\-*/%]$/.test(event.key)) addValue(event.key);
  else if (event.key === 'Enter' || event.key === '=') { event.preventDefault(); calculate(); }
  else if (event.key === 'Backspace') deleteLast();
  else if (event.key === 'Escape') clearDisplay();
});

render();
