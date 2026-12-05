const requestForm = document.querySelector("#request-form");
const requestConfirmation = document.querySelector("#request-confirmation");
const pet = document.querySelector("#request-pet");
const otherPetField = document.querySelector("#request-other-pet-field");
const otherPet = document.querySelector("#request-other-pet");
const treatment = document.querySelector("#request-treatment");

for (const category of document.querySelectorAll("#prisliste .price-category")) {
  const group = document.createElement("optgroup");
  group.label = category.querySelector("h3").textContent.trim();

  for (const item of category.querySelectorAll("dt")) {
    const name = item.cloneNode(true);
    name.querySelectorAll("span").forEach((note) => note.remove());
    const animal = item.closest("dl").previousElementSibling?.textContent.trim();
    const suffix = animal === "Hund" || animal === "Katt" ? ` (${animal.toLowerCase()})` : "";
    group.append(new Option(name.textContent.trim() + suffix));
  }

  treatment.append(group);
}

function updateOtherPet() {
  const isOther = pet.value === "Annet";
  otherPetField.hidden = !isOther;
  otherPet.disabled = !isOther;
  otherPet.required = isOther;
  if (!isOther) otherPet.value = "";
}

pet.addEventListener("change", updateOtherPet);

requestForm.addEventListener("input", () => {
  requestConfirmation.hidden = true;
});

requestForm.addEventListener("submit", (event) => {
  event.preventDefault();
  requestForm.reset();
  updateOtherPet();
  requestConfirmation.hidden = false;
  requestConfirmation.focus();
});

updateOtherPet();
requestForm.hidden = false;
document.querySelector("#booking-fallback").hidden = true;
