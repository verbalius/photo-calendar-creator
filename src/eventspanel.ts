/* "Birthdays & events" in the settings panel: a form to add or edit one, and the list. */

import { $, $$, h } from "./dom";
import { byDate, newId, occursIn, validDate } from "./events";
import type { CustomEvent, EventKind } from "./events";
import { t, uiLang } from "./i18n";
import { state } from "./state";

const S = () => state.project.settings;
let kind: EventKind = "birthday";
let editing: string | null = null;
let changed: () => void = () => {};

const field = (id: string) => $<HTMLInputElement>(id);

/** Texts and states that depend on the kind, on editing and on the interface language. */
export function syncEventForm() {
  $$<HTMLButtonElement>("#event-kind button").forEach(b => b.classList.toggle("on", b.dataset.v === kind));
  field("#event-name").placeholder = kind === "birthday" ? t("Name, e.g. Sofia") : t("Event, e.g. Wedding anniversary");
  field("#event-year").placeholder = kind === "birthday" ? t("Birth year") : t("Year");
  $("#event-hint").textContent = kind === "birthday"
    ? t("The birth year is optional; with it, the calendar shows the age.")
    : t("Leave the year empty to repeat the event every year.");
  $("#event-submit").textContent = editing ? t("Save changes") : t("Add");
  $("#event-cancel").style.display = editing ? "" : "none";
  const month = $<HTMLSelectElement>("#event-month"), keep = month.value || "1";
  const name = new Intl.DateTimeFormat(uiLang, { month: "long" });
  month.replaceChildren(...[...Array(12).keys()].map(m => h("option", { value: String(m + 1) }, name.format(new Date(2001, m, 1)))));
  month.value = keep;
}

export function renderEventList() {
  const date = new Intl.DateTimeFormat(uiLang, { day: "numeric", month: "long" });
  $("#event-list").replaceChildren(...[...S().events].sort(byDate).map(e => h("div", {
    class: "event-row" + (occursIn(e, S().year) ? "" : " off") + (e.id === editing ? " editing" : ""),
  },
  h("button", { type: "button", class: "event-edit", onclick: () => edit(e) },
    h("b", {}, e.name),
    h("small", {}, [date.format(new Date(2000, e.month - 1, e.day)), e.year, e.kind === "birthday" ? t("birthday") : e.year ? null : t("every year")]
      .filter(Boolean).join(" · "))),
  h("button", {
    type: "button", class: "event-del", "aria-label": t("Delete {name}", { name: e.name }),
    onclick: () => {
      S().events = S().events.filter(x => x.id !== e.id);
      if (editing === e.id) reset();
      changed();
    },
  }, "✕"))));
}

function reset() {
  editing = null;
  for (const id of ["#event-name", "#event-day", "#event-year"]) field(id).value = "";
  field("#event-day").setCustomValidity("");
  syncEventForm();
}

function edit(e: CustomEvent) {
  editing = e.id; kind = e.kind;
  syncEventForm();
  field("#event-name").value = e.name;
  field("#event-day").value = String(e.day);
  field("#event-month").value = String(e.month);
  field("#event-year").value = e.year == null ? "" : String(e.year);
  field("#event-day").setCustomValidity("");
  renderEventList();
  field("#event-name").focus();
}

export function bindEvents(onChange: () => void) {
  changed = onChange;
  $$<HTMLButtonElement>("#event-kind button").forEach(b => b.addEventListener("click", () => {
    kind = b.dataset.v as EventKind;
    syncEventForm();
  }));
  const form = $<HTMLFormElement>("#event-form");
  form.addEventListener("input", () => field("#event-day").setCustomValidity(""));
  form.addEventListener("submit", ev => {
    ev.preventDefault();
    const name = field("#event-name").value.trim();
    const day = +field("#event-day").value, month = +field("#event-month").value;
    const year = field("#event-year").value ? +field("#event-year").value : null;
    if (!name) { field("#event-name").value = ""; field("#event-name").reportValidity(); return; }
    if (!validDate(day, month, year)) {
      field("#event-day").setCustomValidity(t("This date does not exist."));
      field("#event-day").reportValidity();
      return;
    }
    const e: CustomEvent = { id: editing ?? newId(), kind, name, month, day, year };
    S().events = editing ? S().events.map(x => (x.id === editing ? e : x)) : [...S().events, e];
    reset();
    changed();
    field("#event-name").focus();
  });
  $("#event-cancel").addEventListener("click", () => { reset(); renderEventList(); });
  syncEventForm();
  renderEventList();
}
