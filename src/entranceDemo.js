import hospitalBackground from "./assets/hospital-bg.png";

const entranceSprites = import.meta.glob("./assets/entrance-sprites/*.png", {
  eager: true,
  import: "default",
});

const spriteFiles = {
  Boy: "Boy.png",
  Boy2: "Boy2.png",
  Detective: "Detective.png",
  FarmerBoy: "FarmerBoy.png",
  Girl: "Girl.png",
  Girl2: "Girl2.png",
  Glasses: "Glasses.png",
  Goblin: "Goblin.png",
  Kid1: "Kid1.png",
  Kid2: "Kid2.png",
  Knight: "Knight.png",
  Lady: "Lady.png",
  Lady2: "Lady2.png",
  Lumberjack: "Lumberjack.png",
  old_man: "old_man.png",
  old_man2: "old_man2.png",
  Punk: "Punk.png",
  Viking: "Viking.png",
  Wizard1: "Wizard.png",
  Wizard2: "Wizard.png",
};

const scene = document.querySelector(".scene");
if (!scene) {
  throw new Error("The entrance demo scene element is missing.");
}
scene.style.setProperty(
  "--hospital-background-image",
  `url("${hospitalBackground}")`,
);

const character = document.querySelector(".character");
if (!character) {
  throw new Error("The entrance demo character element is missing.");
}

const characterId = character.dataset.character;
const spriteFile = spriteFiles[characterId];
if (!spriteFile) {
  throw new Error(`No entrance sprite is configured for "${characterId}".`);
}

const spritePath = `./assets/entrance-sprites/${spriteFile}`;
const spriteUrl = entranceSprites[spritePath];
if (typeof spriteUrl !== "string") {
  throw new Error(`The entrance sprite asset is missing: ${spritePath}`);
}

character.style.setProperty("--sprite-image", `url("${spriteUrl}")`);

const replayButton = document.querySelector(".replay");
if (!replayButton) {
  throw new Error("The entrance demo replay button is missing.");
}

character.addEventListener("animationend", (event) => {
  if (event.animationName !== "enter-scene") return;
  character.classList.remove("is-entering");
  character.classList.add("is-front");
});

replayButton.addEventListener("click", () => {
  character.classList.remove("is-entering", "is-front");
  void character.offsetWidth;
  character.classList.add("is-entering");
});
