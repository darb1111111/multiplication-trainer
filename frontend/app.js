const answerForm = document.querySelector("#answer-form");
const answerInput = document.querySelector("#answer");
const submitButton = document.querySelector("#submit-answer");
const newQuestionButton = document.querySelector("#new-question");
const themeToggle = document.querySelector("#theme-toggle");
const statusBadge = document.querySelector("#status-badge");
const equation = document.querySelector("#equation");
const num1 = document.querySelector("#num1");
const num2 = document.querySelector("#num2");
const result = document.querySelector("#result");
const resultIcon = document.querySelector("#result-icon");
const resultTitle = document.querySelector("#result-title");
const resultMessage = document.querySelector("#result-message");

let questionId = null;
let requestInProgress = false;

const savedTheme = localStorage.getItem("arithmetic-theme");
if (savedTheme === "light") {
  document.documentElement.classList.add("light");
}

themeToggle.addEventListener("click", () => {
  const isLight = document.documentElement.classList.toggle("light");
  localStorage.setItem("arithmetic-theme", isLight ? "light" : "dark");
});

function setLoading(isLoading) {
  requestInProgress = isLoading;
  equation.classList.toggle("loading", isLoading);
  newQuestionButton.disabled = isLoading;
  submitButton.disabled = isLoading || !questionId;
  answerInput.disabled = isLoading || !questionId;
}

function showError(message) {
  result.hidden = false;
  result.className = "result incorrect";
  resultIcon.textContent = "!";
  resultTitle.textContent = "Не получилось";
  resultMessage.textContent = message;
}

async function generateQuestion() {
  if (requestInProgress) return;

  setLoading(true);
  statusBadge.classList.add("loading");
  statusBadge.textContent = "Загрузка";
  result.hidden = true;
  answerInput.value = "";
  answerInput.disabled = true;
  submitButton.disabled = true;

  try {
    const response = await fetch("/generate_question", {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error(`Сервер ответил кодом ${response.status}`);
    }

    const data = await response.json();
    questionId = data.question_id;
    num1.textContent = data.num1;
    num2.textContent = data.num2;
    equation.setAttribute("aria-label", `${data.num1} умножить на ${data.num2}`);
    statusBadge.textContent = "Введите ответ";
    statusBadge.classList.remove("loading");
  } catch (error) {
    questionId = null;
    num1.textContent = "—";
    num2.textContent = "—";
    statusBadge.textContent = "Ошибка подключения";
    showError("Не удалось получить пример. Проверьте, запущен ли сервер.");
  } finally {
    setLoading(false);
    if (questionId) {
      answerInput.disabled = false;
      submitButton.disabled = false;
      answerInput.focus();
    }
  }
}

answerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!questionId || requestInProgress) return;

  if (answerInput.value.trim() === "") {
    answerInput.focus();
    return;
  }

  setLoading(true);
  statusBadge.textContent = "Проверяем";

  try {
    const response = await fetch("/submit_answer", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        question_id: questionId,
        answer: Number(answerInput.value),
      }),
    });

    if (!response.ok) {
      throw new Error(`Сервер ответил кодом ${response.status}`);
    }

    const data = await response.json();

    if (data.error) {
      showError(data.error);
      questionId = null;
      return;
    }

    result.hidden = false;
    result.className = `result ${data.is_correct ? "correct" : "incorrect"}`;
    resultIcon.textContent = data.is_correct ? "✓" : "×";
    resultTitle.textContent = data.is_correct ? "Верно" : "Нужно ещё раз";
    resultMessage.textContent = data.is_correct
      ? `Правильный ответ: ${data.correct_answer}`
      : `Вы ответили ${data.user_answer}. Правильный ответ: ${data.correct_answer}`;
    statusBadge.textContent = data.is_correct ? "Ответ верный" : "Ответ неверный";
  } catch (error) {
    showError("Ответ не отправился. Попробуйте ещё раз.");
  } finally {
    setLoading(false);
    if (questionId) {
      answerInput.disabled = false;
      submitButton.disabled = false;
    }
  }
});

newQuestionButton.addEventListener("click", generateQuestion);

generateQuestion();
