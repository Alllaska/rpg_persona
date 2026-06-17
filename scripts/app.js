const initialState = {
  xp: 0,
  expenses: [],
  fields: {
    nutrition: "Белок есть почти каждый день, сладкое иногда, воды мало.",
    shortPlans: "Собрать MVP, настроить финансы, вернуть регулярные тренировки.",
    longPlans: "Стать сильнее как разработчик, закрыть долги, сделать полезный личный продукт."
  }
};

const classDescriptions = {
  "Программист": "Сильный интеллект, средняя выносливость, высокий риск сидячего урона.",
  "Аналитик": "Хорошо видит закономерности, но может застревать в планировании.",
  "Спортсмен": "Высокая выносливость, быстрый рост здоровья, нужен режим восстановления.",
  "Кассир в пиццерии": "Много социального опыта, стабильная рутина, риск усталости от смен."
};

let state = loadState();

function loadState() {
  const saved = localStorage.getItem("rpg-persona-state");
  return saved ? { ...initialState, ...JSON.parse(saved) } : structuredClone(initialState);
}

function saveState() {
  localStorage.setItem("rpg-persona-state", JSON.stringify(state));
}

function calculateHp() {
  const sleep = Number(document.querySelector('[data-metric="sleep"]').value);
  const steps = Number(document.querySelector('[data-metric="steps"]').value);
  const workouts = Number(document.querySelector('[data-metric="workouts"]').value);
  const checkup = Number(document.querySelector('[data-metric="checkup"]').value);

  let hp = 50;
  hp += Math.min(20, sleep * 2.6);
  hp += Math.min(15, steps / 700);
  hp += Math.min(12, workouts * 3);
  hp -= Math.max(0, checkup - 12) * 1.8;

  document.getElementById("hpValue").textContent = Math.max(1, Math.min(100, Math.round(hp)));
}

function calculateFinance() {
  const cash = Number(document.querySelector('[data-money="cash"]').value);
  const debt = Number(document.querySelector('[data-money="debt"]').value);
  const monthly = Number(document.querySelector('[data-money="monthly"]').value);
  const balance = cash - debt - monthly;
  const status = balance > monthly ? "Запас" : balance > 0 ? "Стабильно" : "Опасно";

  document.getElementById("financeStatus").textContent = status;
  document.getElementById("moneyState").textContent = status === "Опасно" ? "RISK" : "OK";
}

function updateXp() {
  state.xp = [...document.querySelectorAll(".quest:checked")]
    .reduce((sum, item) => sum + Number(item.dataset.xp), 0);

  const level = 7 + Math.floor(state.xp / 100);
  const current = state.xp % 100;
  document.getElementById("levelValue").textContent = level;
  document.getElementById("xpText").textContent = `${current} / 100 XP. Общий опыт: ${state.xp}.`;
  document.getElementById("xpBar").style.width = `${current}%`;
  saveState();
}

function renderExpenses() {
  const list = document.getElementById("expenseList");
  list.innerHTML = "";

  state.expenses.forEach((expense) => {
    const row = document.createElement("div");
    row.className = "expense-item";
    row.innerHTML = `<span>${expense.name}</span><strong>${expense.amount.toLocaleString("ru-RU")} ₽</strong>`;
    list.append(row);
  });
}

function bindTabs() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab, .tab-panel").forEach((item) => item.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.dataset.tab).classList.add("active");
    });
  });
}

function bindFields() {
  document.querySelectorAll("[data-field]").forEach((field) => {
    const key = field.dataset.field;
    field.value = state.fields[key] || field.value;
    field.addEventListener("input", () => {
      state.fields[key] = field.value;
      saveState();
    });
  });
}

function bindControls() {
  document.querySelectorAll("[data-metric]").forEach((input) => {
    input.addEventListener("input", calculateHp);
  });

  document.querySelectorAll("[data-money]").forEach((input) => {
    input.addEventListener("input", calculateFinance);
  });

  document.querySelectorAll(".quest").forEach((quest) => {
    quest.addEventListener("change", updateXp);
  });

  document.querySelectorAll(".class-option").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".class-option").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      document.getElementById("className").textContent = button.dataset.class;
      document.getElementById("classDesc").textContent = classDescriptions[button.dataset.class];
    });
  });

  document.getElementById("addExpense").addEventListener("click", () => {
    const name = document.getElementById("expenseName");
    const amount = document.getElementById("expenseAmount");
    if (!name.value.trim() || !Number(amount.value)) return;

    state.expenses.unshift({ name: name.value.trim(), amount: Number(amount.value) });
    state.expenses = state.expenses.slice(0, 6);
    name.value = "";
    amount.value = "";
    renderExpenses();
    saveState();
  });

  document.getElementById("resetButton").addEventListener("click", () => {
    localStorage.removeItem("rpg-persona-state");
    window.location.reload();
  });
}

bindTabs();
bindFields();
bindControls();
renderExpenses();
calculateHp();
calculateFinance();
updateXp();
