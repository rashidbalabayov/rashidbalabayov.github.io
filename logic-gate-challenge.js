const gateDefinitions = [
  {
    name: "NOT",
    inputCount: 1,
    calculate: ([input]) => 1 - input,
    explain: (inputs, output) =>
      `A NOT gate flips its input. With an input of ${inputs[0]}, the output is ${output}.`,
  },
  {
    name: "AND",
    inputCount: 2,
    calculate: ([first, second]) => first && second ? 1 : 0,
    explain: (inputs, output) =>
      `An AND gate outputs 1 only when both inputs are 1. With inputs ${inputs[0]} and ${inputs[1]}, the output is ${output}.`,
  },
  {
    name: "OR",
    inputCount: 2,
    calculate: ([first, second]) => first || second ? 1 : 0,
    explain: (inputs, output) =>
      `An OR gate outputs 1 when at least one input is 1. With inputs ${inputs[0]} and ${inputs[1]}, the output is ${output}.`,
  },
];

const gamePlay = document.getElementById("game-play");
const gameProgress = document.getElementById("game-progress");
const gateName = document.getElementById("gate-name");
const gateInputs = document.getElementById("gate-inputs");
const answerFieldset = document.getElementById("answer-fieldset");
const answerButtons = [...document.querySelectorAll(".answer-button")];
const feedback = document.getElementById("game-feedback");
const nextRoundButton = document.getElementById("next-round");
const gameResult = document.getElementById("game-result");
const gameScore = document.getElementById("game-score");
const playAgainButton = document.getElementById("play-again");

function createRounds(previousRounds = []) {
  return gateDefinitions.map((gate, index) => {
    const inputs = Array.from({ length: gate.inputCount }, () =>
      Math.floor(Math.random() * 2),
    );

    if (
      previousRounds[index]?.inputs.every((value, inputIndex) => value === inputs[inputIndex])
    ) {
      inputs[0] = 1 - inputs[0];
    }

    return {
      ...gate,
      inputs,
      output: gate.calculate(inputs),
    };
  });
}

let rounds = createRounds();
let currentRound = 0;
let score = 0;
let hasAnswered = false;

function renderRound() {
  const round = rounds[currentRound];
  const inputNames = round.inputCount === 1 ? ["Input"] : ["Input A", "Input B"];

  gameProgress.textContent = `Round ${currentRound + 1} of ${rounds.length}`;
  gateName.textContent = `${round.name} gate`;
  gateInputs.replaceChildren(
    ...round.inputs.map((value, index) => {
      const input = document.createElement("span");
      input.className = "gate-input";
      input.textContent = `${inputNames[index]}: ${value}`;
      return input;
    }),
  );
  feedback.hidden = true;
  feedback.textContent = "";
  feedback.removeAttribute("data-result");
  nextRoundButton.hidden = true;
  hasAnswered = false;
  answerButtons.forEach((button) => {
    button.setAttribute("aria-disabled", "false");
  });
}

answerButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (hasAnswered) {
      return;
    }

    hasAnswered = true;
    const round = rounds[currentRound];
    const selectedOutput = Number(button.dataset.output);
    const isCorrect = selectedOutput === round.output;

    if (isCorrect) {
      score += 1;
    }

    feedback.dataset.result = isCorrect ? "correct" : "incorrect";
    feedback.textContent = isCorrect
      ? `Correct! ${round.explain(round.inputs, round.output)}`
      : `Not quite. You chose ${selectedOutput}; the correct output is ${round.output}. ${round.explain(round.inputs, round.output)}`;
    feedback.hidden = false;

    answerButtons.forEach((answerButton) => {
      answerButton.setAttribute("aria-disabled", "true");
    });

    nextRoundButton.textContent =
      currentRound === rounds.length - 1 ? "See your score" : "Next gate";
    nextRoundButton.hidden = false;
  });
});

nextRoundButton.addEventListener("click", () => {
  if (currentRound < rounds.length - 1) {
    currentRound += 1;
    renderRound();
    window.setTimeout(() => answerButtons[0].focus(), 0);
    return;
  }

  gamePlay.hidden = true;
  gameScore.textContent = `You got ${score} out of ${rounds.length} correct.`;
  gameResult.hidden = false;
  window.setTimeout(() => playAgainButton.focus(), 0);
});

playAgainButton.addEventListener("click", () => {
  rounds = createRounds(rounds);
  currentRound = 0;
  score = 0;
  gameResult.hidden = true;
  gamePlay.hidden = false;
  renderRound();
  window.setTimeout(() => answerButtons[0].focus(), 0);
});

renderRound();
