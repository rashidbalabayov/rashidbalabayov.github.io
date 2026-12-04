const gateDefinitions = [
  {
    gate: "NOT",
    project: "Logic Gates",
    inputCount: 1,
    photo: "assets/Project1_1.jpg",
    caption:
      "My part in this project was to build the NOT gate. It has one input, and its output is always the opposite.",
    hint: "A NOT gate flips its single input.",
    calculate: ([input]) => 1 - input,
  },
  {
    gate: "AND",
    project: "Hour of AI",
    inputCount: 2,
    photo: "assets/Project2_1.png",
    caption:
      "I introduced ADA University to the students, helped them understand the code, and answered their questions.",
    hint: "An AND gate outputs 1 only when both inputs are 1.",
    calculate: ([first, second]) => (first === 1 && second === 1 ? 1 : 0),
  },
  {
    gate: "OR",
    project: "Robotics",
    inputCount: 2,
    photo: "assets/Project3_2.png",
    caption:
      "I helped write the code that controlled our robot’s movements. I also filmed the robot as it moved along the course.",
    hint: "An OR gate outputs 1 when at least one input is 1.",
    calculate: ([first, second]) => (first === 1 || second === 1 ? 1 : 0),
  },
];

const startButton = document.getElementById("start-game");
const circuitBoard = document.getElementById("circuit-board");
const levelNodes = [...document.querySelectorAll(".level-node")];
const challengeStage = document.getElementById("challenge-stage");
const roundProgress = document.getElementById("round-progress");
const roundTitle = document.getElementById("round-title");
const diagramTitle = document.getElementById("diagram-title");
const inputNotWire = document.getElementById("input-not-wire");
const inputNotGroup = document.getElementById("input-not-group");
const inputNotValue = document.getElementById("input-not-value");
const inputBGroup = document.getElementById("input-b-group");
const inputAValue = document.getElementById("input-a-value");
const inputBValue = document.getElementById("input-b-value");
const gateSymbolLabel = document.getElementById("gate-symbol-label");
const gateSymbols = {
  NOT: document.getElementById("not-symbol"),
  AND: document.getElementById("and-symbol"),
  OR: document.getElementById("or-symbol"),
};
const outputValue = document.getElementById("output-value");
const signalPulse = document.querySelector(".signal-pulse");
const pulseMotion = signalPulse.querySelector("animateMotion");
const answerButtons = [...document.querySelectorAll(".answer-button")];
const feedback = document.getElementById("game-feedback");
const unlockedProjects = document.getElementById("unlocked-projects");
const unlockedCards = document.getElementById("unlocked-cards");
const nextRoundButton = document.getElementById("next-round");
const gameComplete = document.getElementById("game-complete");
const completeTitle = document.getElementById("complete-title");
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

let rounds = [];
let currentRound = 0;
let unlockedLevels = new Set();
let hasAnswered = false;

function renderLevelNodes(isComplete = false) {
  levelNodes.forEach((node, index) => {
    const isUnlocked = unlockedLevels.has(index);
    const isCurrent = !isComplete && index === currentRound;
    const label = node.querySelector(".node-label").textContent;

    node.classList.toggle("is-unlocked", isUnlocked);
    node.classList.toggle("is-current", isCurrent);
    node.setAttribute("aria-label", `${label}, ${isUnlocked ? "unlocked" : isCurrent ? "current level" : "locked"}`);

    if (isCurrent) {
      node.setAttribute("aria-current", "step");
    } else {
      node.removeAttribute("aria-current");
    }
  });
}

function renderRound() {
  const round = rounds[currentRound];
  const inputDescription = round.inputCount === 1
    ? `Input A: ${round.inputs[0]}`
    : `Input A: ${round.inputs[0]}, Input B: ${round.inputs[1]}`;

  roundProgress.textContent = `Round ${currentRound + 1} of ${rounds.length}`;
  roundTitle.textContent = `${round.gate} gate`;
  diagramTitle.textContent = `${round.gate} gate circuit. ${inputDescription}. Output unknown.`;
  inputNotWire.toggleAttribute("hidden", round.inputCount !== 1);
  inputNotGroup.toggleAttribute("hidden", round.inputCount !== 1);
  inputNotValue.textContent = String(round.inputs[0]);
  inputBGroup.toggleAttribute("hidden", round.inputCount !== 2);

  if (round.inputCount === 2) {
    inputAValue.textContent = String(round.inputs[0]);
    inputBValue.textContent = String(round.inputs[1]);
  }

  Object.entries(gateSymbols).forEach(([gate, symbol]) => {
    symbol.toggleAttribute("hidden", gate !== round.gate);
  });
  gateSymbolLabel.textContent = round.gate;
  outputValue.textContent = "?";
  signalPulse.classList.remove("is-visible");
  circuitBoard.classList.remove("is-solved");
  feedback.hidden = true;
  feedback.textContent = "";
  nextRoundButton.hidden = true;
  unlockedProjects.hidden = unlockedLevels.size === 0;
  gameComplete.hidden = true;
  challengeStage.hidden = false;
  hasAnswered = false;

  answerButtons.forEach((button) => {
    button.setAttribute("aria-disabled", "false");
  });
  renderLevelNodes();
}

function revealProject(round) {
  const card = document.createElement("article");
  const title = document.createElement("h4");
  const image = document.createElement("img");
  const caption = document.createElement("p");

  card.className = "unlocked-card";
  title.textContent = round.project;
  image.src = round.photo;
  image.alt = `Photo from the ${round.project} project`;
  caption.textContent = round.caption;

  card.append(title, image, caption);
  unlockedCards.append(card);
  unlockedProjects.hidden = false;
}

function startGame(previousRounds = []) {
  rounds = createRounds(previousRounds);
  currentRound = 0;
  unlockedLevels = new Set();
  unlockedCards.replaceChildren();
  startButton.hidden = true;
  circuitBoard.hidden = false;
  unlockedProjects.hidden = true;
  gameComplete.hidden = true;
  challengeStage.hidden = false;
  renderRound();
  window.setTimeout(() => answerButtons[0].focus(), 0);
}

startButton.addEventListener("click", () => {
  startGame();
});

answerButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (hasAnswered) {
      return;
    }

    const round = rounds[currentRound];
    const selectedOutput = Number(button.dataset.output);

    if (selectedOutput !== round.output) {
      feedback.textContent = `Not quite. ${round.hint} Try again.`;
      feedback.hidden = false;
      return;
    }

    hasAnswered = true;
    outputValue.textContent = String(round.output);
    diagramTitle.textContent =
      `${round.gate} gate circuit. Output ${round.output}. ${round.project} level unlocked.`;
    circuitBoard.classList.add("is-solved");
    unlockedLevels.add(currentRound);
    renderLevelNodes();
    revealProject(round);

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      signalPulse.classList.add("is-visible");
      pulseMotion.beginElement();
    }

    feedback.textContent =
      `Correct! ${round.project} unlocked. Read the caption, then choose Next round when you’re ready.`;
    feedback.hidden = false;
    answerButtons.forEach((answerButton) => {
      answerButton.setAttribute("aria-disabled", "true");
    });
    nextRoundButton.hidden = false;
  });
});

nextRoundButton.addEventListener("click", () => {
  if (currentRound === rounds.length - 1) {
    challengeStage.hidden = true;
    nextRoundButton.hidden = true;
    gameComplete.hidden = false;
    renderLevelNodes(true);
    window.setTimeout(() => completeTitle.focus(), 0);
    return;
  }

  currentRound += 1;
  renderRound();
  window.setTimeout(() => answerButtons[0].focus(), 0);
});

playAgainButton.addEventListener("click", () => {
  startGame(rounds);
});
