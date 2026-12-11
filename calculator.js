const display = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');
let expression = '';
let isResultDisplayed = false;

function updateDisplay() {
  display.textContent = expression || '0';
}

function handleNumber(value) {
  if (expression === 'Error') {
    expression = '';
  }

  if (isResultDisplayed && /\d/.test(value)) {
    expression = '';
    isResultDisplayed = false;
  }

  if (expression === '0' && value !== '.') {
    expression = value;
  } else {
    expression += value;
  }

  isResultDisplayed = false;
  updateDisplay();
}

function handleOperator(value) {
  if (expression === 'Error') {
    expression = '';
  }

  if (!expression) {
    if (value === '-') {
      expression = '-';
      updateDisplay();
    }
    return;
  }

  const lastChar = expression.slice(-1);

  if (/[+\-*/]/.test(lastChar)) {
    expression = expression.slice(0, -1) + value;
  } else {
    expression += value;
  }

  isResultDisplayed = false;
  updateDisplay();
}

function handleDecimal() {
  if (expression === 'Error') {
    expression = '';
  }

  const lastNumber = expression.split(/[+\-*/]/).pop();

  if (lastNumber.includes('.')) {
    return;
  }

  if (!expression || /[+\-*/]$/.test(expression)) {
    expression += '0.';
  } else {
    expression += '.';
  }

  updateDisplay();
}

function clearExpression() {
  expression = '';
  isResultDisplayed = false;
  updateDisplay();
}

function deleteLast() {
  if (expression === 'Error') {
    clearExpression();
    return;
  }

  if (isResultDisplayed) {
    clearExpression();
    return;
  }

  expression = expression.slice(0, -1);
  updateDisplay();
}

function evaluateExpression() {
  if (!expression || expression === 'Error') {
    return;
  }

  const sanitized = expression
    .replace(/\s+/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/');

  if (!/^[0-9+\-*/.()]+$/.test(sanitized)) {
    expression = 'Error';
    updateDisplay();
    return;
  }

  try {
    const result = Function(`"use strict"; return (${sanitized});`)();

    if (!Number.isFinite(result)) {
      throw new Error('Invalid calculation');
    }

    const formatted = Number.isInteger(result)
      ? String(result)
      : String(result).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');

    expression = formatted;
    isResultDisplayed = true;
  } catch (error) {
    expression = 'Error';
  }

  updateDisplay();
}

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    const value = button.dataset.value;

    if (value === 'C') {
      clearExpression();
      return;
    }

    if (value === 'DEL') {
      deleteLast();
      return;
    }

    if (value === '=') {
      evaluateExpression();
      return;
    }

    if (value === '.') {
      handleDecimal();
      return;
    }

    if (/[+\-*/%]/.test(value)) {
      if (value === '%') {
        expression += '/100';
      } else {
        handleOperator(value);
      }
      updateDisplay();
      return;
    }

    handleNumber(value);
  });
});

document.addEventListener('keydown', (event) => {
  const { key } = event;

  if (/^[0-9]$/.test(key)) {
    handleNumber(key);
    return;
  }

  if (['+', '-', '*', '/'].includes(key)) {
    handleOperator(key);
    return;
  }

  if (key === '.') {
    handleDecimal();
    return;
  }

  if (key === 'Enter' || key === '=') {
    evaluateExpression();
    return;
  }

  if (key === 'Backspace') {
    deleteLast();
    return;
  }

  if (key.toLowerCase() === 'c') {
    clearExpression();
  }
});

updateDisplay();
