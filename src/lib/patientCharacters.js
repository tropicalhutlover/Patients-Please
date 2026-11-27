export const PATIENT_CHARACTER_SPRITES = {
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

export function getPatientCharacterId(portraitId) {
  const spriteFile = PATIENT_CHARACTER_SPRITES[portraitId];
  return spriteFile ? spriteFile.replace(/\.png$/i, "") : portraitId;
}
