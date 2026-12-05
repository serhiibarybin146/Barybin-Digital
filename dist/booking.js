const form = document.querySelector("#booking-form");
const service = document.querySelector("#booking-service");
const calendar = document.querySelector("#booking-days");
const monthLabel = document.querySelector("#booking-month");
const dayLabel = document.querySelector("#booking-day-label");
const slots = document.querySelector("#booking-slots");
const monthButtons = [...form.querySelectorAll("[data-month-step]")];
const submit = form.querySelector('[type="submit"]');
const error = document.querySelector("#booking-error");
const confirmation = document.querySelector("#booking-confirmation");

const monthFormat = new Intl.DateTimeFormat("nb-NO", {
  month: "long", year: "numeric", timeZone: "UTC",
});
const dayFormat = new Intl.DateTimeFormat("nb-NO", {
  weekday: "long", day: "numeric", month: "long", timeZone: "UTC",
});
const osloToday = new Intl.DateTimeFormat("sv-SE", {
  year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Europe/Oslo",
}).format(new Date());

const openingDate = dateFromIso(osloToday);
openingDate.setUTCDate(openingDate.getUTCDate() + 1);
const firstDate = isoDate(openingDate);
const closingDate = dateFromIso(osloToday);
closingDate.setUTCDate(closingDate.getUTCDate() + 28);
const lastDate = isoDate(closingDate);
const firstSlotHour = 9;
const closingHour = 16;
const times = Array.from({ length: closingHour - firstSlotHour }, (_, index) => hourLabel(firstSlotHour + index));
const bookingPrefix = "nordic-vet-demo-slot:";
const sessionBookings = new Set();

let displayedMonth = monthStart(openingDate);
let selectedDate = null;

function dateFromIso(value) {
  return new Date(value + "T00:00:00Z");
}

function isoDate(value) {
  return value.toISOString().slice(0, 10);
}

function monthStart(date, offset = 0) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1));
}

function bookingKey(date, time) {
  return bookingPrefix + isoDate(date) + "T" + time;
}

function hourLabel(hour) {
  return String(hour).padStart(2, "0") + ":00";
}

function slotLabel(time) {
  return time + "–" + hourLabel(Number(time.slice(0, 2)) + 1);
}

function isOccupied(date, time) {
  const key = bookingKey(date, time);
  if (sessionBookings.has(key)) return true;
  try {
    return localStorage.getItem(key) === "occupied";
  } catch {
    return false;
  }
}

function canBookDate(date) {
  const iso = isoDate(date);
  const weekday = date.getUTCDay();
  return iso >= firstDate && iso <= lastDate && weekday > 0 && weekday < 6
    && times.some((time) => !isOccupied(date, time));
}

function datesInMonth(month) {
  const length = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate();
  return Array.from({ length }, (_, i) => new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), i + 1)));
}

function renderCalendar() {
  monthLabel.textContent = monthFormat.format(displayedMonth);
  monthButtons[0].disabled = isoDate(displayedMonth) <= isoDate(monthStart(openingDate));
  monthButtons[1].disabled = isoDate(displayedMonth) >= isoDate(monthStart(closingDate));
  const cells = document.createDocumentFragment();
  const offset = (displayedMonth.getUTCDay() + 6) % 7;

  for (let index = 0; index < offset; index++) cells.append(document.createElement("span"));
  for (const date of datesInMonth(displayedMonth)) {
    const day = document.createElement("button");
    day.type = "button";
    day.className = "calendar-day";
    day.textContent = date.getUTCDate();
    day.dataset.bookingDate = isoDate(date);
    day.disabled = !canBookDate(date);
    day.setAttribute("aria-label", dayFormat.format(date) + (day.disabled ? ", ingen ledige tider" : ""));
    day.setAttribute("aria-pressed", day.dataset.bookingDate === selectedDate);
    cells.append(day);
  }
  calendar.replaceChildren(cells);
}

function renderSlots() {
  const checked = slots.querySelector("input:checked")?.value;
  if (!selectedDate) {
    dayLabel.textContent = "Ingen ledige dager i denne måneden.";
    slots.replaceChildren();
    submit.disabled = true;
    return;
  }

  const date = dateFromIso(selectedDate);
  const hasOpenSlot = times.some((time) => !isOccupied(date, time));
  dayLabel.textContent = dayFormat.format(date) + (hasOpenSlot ? "" : " – velg en annen dato.");
  submit.disabled = !hasOpenSlot;
  slots.replaceChildren(...times.map((time) => {
    const unavailable = isOccupied(date, time);
    const label = document.createElement("label");
    label.className = "booking-slot";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "time";
    input.value = time;
    input.disabled = unavailable;
    input.required = !unavailable;
    input.checked = !unavailable && time === checked;
    const body = document.createElement("span");
    body.className = "slot-body";
    const clock = document.createElement("strong");
    clock.textContent = slotLabel(time);
    const state = document.createElement("span");
    state.textContent = unavailable ? "Opptatt" : "Ledig";
    body.append(clock, state);
    label.append(input, body);
    return label;
  }));
}

function showMonth(month) {
  displayedMonth = month;
  const firstAvailable = datesInMonth(month).find(canBookDate);
  selectedDate = firstAvailable ? isoDate(firstAvailable) : null;
  renderCalendar();
  renderSlots();
  error.hidden = true;
  confirmation.hidden = true;
}

for (const button of monthButtons) {
  button.addEventListener("click", () => showMonth(monthStart(displayedMonth, Number(button.dataset.monthStep))));
}

calendar.addEventListener("click", (event) => {
  const day = event.target.closest("[data-booking-date]");
  if (!day || day.disabled || day.dataset.bookingDate === selectedDate) return;

  selectedDate = day.dataset.bookingDate;
  for (const button of calendar.querySelectorAll("[data-booking-date]")) {
    button.setAttribute("aria-pressed", button === day);
  }
  slots.replaceChildren();
  renderSlots();
  error.hidden = true;
  confirmation.hidden = true;
});

slots.addEventListener("change", () => { error.hidden = true; });

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const time = slots.querySelector("input:checked")?.value;
  const date = selectedDate ? dateFromIso(selectedDate) : null;
  if (!date || !times.includes(time) || !canBookDate(date) || isOccupied(date, time)) {
    renderCalendar();
    renderSlots();
    error.textContent = "Tiden er ikke lenger ledig. Velg en annen tid.";
    error.hidden = false;
    return;
  }

  const key = bookingKey(date, time);
  sessionBookings.add(key);
  let saved = false;
  try {
    localStorage.setItem(key, "occupied");
    saved = true;
  } catch {
    // The demo remains usable for this page visit when browser storage is blocked.
  }

  document.querySelector("#booking-confirmation-details").textContent =
    service.selectedOptions[0].textContent + " · " + dayFormat.format(date) + " kl. " + slotLabel(time);
  document.querySelector("#booking-confirmation-storage").textContent = saved
    ? "Tiden er markert som opptatt i denne nettleseren."
    : "Tiden er markert som opptatt frem til siden lastes på nytt.";
  form.elements.namedItem("name").value = "";
  form.elements.namedItem("phone").value = "";
  error.hidden = true;
  renderCalendar();
  renderSlots();
  confirmation.hidden = false;
  confirmation.focus({ preventScroll: true });
  confirmation.scrollIntoView({ block: "nearest" });
});

window.addEventListener("storage", (event) => {
  if (!event.key?.startsWith(bookingPrefix)) return;
  renderCalendar();
  renderSlots();
});

showMonth(displayedMonth);
document.querySelector("#booking-fallback").hidden = true;
form.hidden = false;
