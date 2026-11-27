import hospitalBackground from "./assets/hospital-bg.png";
import { PATIENT_CHARACTER_SPRITES } from "./lib/patientCharacters.js";

const entranceSprites = import.meta.glob("./assets/entrance-sprites/*.png", {
  eager: true,
  import: "default",
});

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
const spriteFile = PATIENT_CHARACTER_SPRITES[characterId];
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
