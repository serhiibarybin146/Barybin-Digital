const requestForm = document.querySelector("#request-form");
const requestConfirmation = document.querySelector("#request-confirmation");
const pet = document.querySelector("#request-pet");
const otherPetField = document.querySelector("#request-other-pet-field");
const otherPet = document.querySelector("#request-other-pet");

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
