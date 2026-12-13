// Facilities page: stats, category filter, equipment cards, info cards, booking note.
import { fetchJSON, esc, filled } from "./utils.js";
import { icon, hasIcon } from "./icons.js";

const CATEGORY_CLASS_MAP = {
  "Characterization": "cat-characterization",
  "Fabrication":      "cat-fabrication",
  "Mechanical":       "cat-mechanical",
  "Thermal":          "cat-thermal",
  "Computational":    "cat-computational",
  "Imaging":          "cat-imaging",
  "Other":            "cat-other",
};

document.addEventListener("DOMContentLoaded", () => {
  fetchJSON("facilities.json")
    .then((data) => {
      renderRibbon(data.ribbon);
      renderStats(data.stats);
      renderFilters(data.equipment);
      renderEquipment(data.equipment);
      renderBookingNote(data.bookingNote);
      renderInfoCards(data.info);
      renderBookingButton(data.bookingButton, data.resourceLinks);
      renderResourceLinks(data.resourceLinks);
    })
    .catch((err) => console.error("Facilities load error:", err));
});

function renderRibbon({ title, description }) {
  document.getElementById("ribbonTitle").innerHTML = title;
  document.getElementById("ribbonDesc").innerHTML  = description;
}

function renderBookingNote(note) {
  const el = document.getElementById("facBookingNote");
  if (!el) return;
  if (note && note.trim()) {
    el.innerHTML = note;
    el.hidden = false;
  }
}

// "Book a Slot" button: uses the resource link with id "slot-booking".
function renderBookingButton(button = {}, links = []) {
  const btn = document.getElementById("facBookBtn");
  const booking = links.find(l => l.id === "slot-booking");
  if (!btn || !booking || !filled(booking.url)) return;

  btn.href = booking.url;
  btn.innerHTML = `${icon("calendar-clock", { size: 18 })}<span>${esc(button.label || "Book a Slot")}</span>${icon("arrow-up-right", { size: 16 })}`;
  btn.hidden = false;
}

// Booking & Resources links under the info cards. A link with an empty url
// shows as "Link coming soon" until it is filled in.
function renderResourceLinks(links) {
  const block = document.getElementById("facLinksBlock");
  const grid = document.getElementById("facLinks");
  if (!block || !grid || !Array.isArray(links) || !links.length) return;

  grid.innerHTML = links.map(link => {
    const hasUrl = filled(link.url);
    const inner = `
      <span class="fac-link-icon">${icon(hasIcon(link.icon) ? link.icon : "link", { size: 20 })}</span>
      <span class="fac-link-text">
        <strong>${esc(link.label)}</strong>
        <small>${esc(hasUrl ? link.description || "" : "Link coming soon")}</small>
      </span>
      ${hasUrl ? `<span class="fac-link-arrow">${icon("arrow-up-right", { size: 18 })}</span>` : ""}`;

    return hasUrl
      ? `<a class="fac-link-card" href="${esc(link.url)}" target="_blank" rel="noopener">${inner}</a>`
      : `<div class="fac-link-card is-pending" aria-disabled="true">${inner}</div>`;
  }).join("");

  block.hidden = false;
}

function renderStats(stats) {
  const grid = document.getElementById("facStatsGrid");
  grid.innerHTML = stats.map(s => `
    <div class="fac-stat-item">
      <div class="fac-stat-value">${s.value}</div>
      <div class="fac-stat-label">${s.label}</div>
    </div>
  `).join("");
}

function renderFilters(equipment) {
  const categories = ["All", ...new Set(equipment.map(e => e.category))];
  const filterBar  = document.getElementById("facFilter");

  filterBar.innerHTML = categories.map((cat, i) => `
    <button class="fac-tab ${i === 0 ? "active" : "."}" data-filter="${cat}">
      ${cat}
    </button>
  `).join("");

  filterBar.addEventListener("click", (e) => {
    const btn = e.target.closest(".fac-tab");
    if (!btn) return;

    filterBar.querySelectorAll(".fac-tab").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    applyFilter(btn.dataset.filter);
  });
}

function applyFilter(selected) {
  const cards  = document.querySelectorAll(".fac-card");
  const empty  = document.getElementById("facEmpty");
  let visible  = 0;

  cards.forEach(card => {
    const match = selected === "All" || card.dataset.category === selected;
    card.classList.toggle("hidden", !match);
    if (match) visible++;
  });

  empty.classList.toggle("hidden", visible > 0);
}

function renderEquipment(equipment) {
  const grid = document.getElementById("facGrid");

  grid.innerHTML = equipment.map(item => {
    const catClass  = CATEGORY_CLASS_MAP[item.category] || "cat-other";
    const statusClass = `status-${item.status.toLowerCase().replace(/\s+/g, "-")}`;
    const imageHTML = item.image
      ? `<img src="${item.image}" alt="${item.name}" class="fac-card-img" loading="lazy">`
      : `<div class="fac-card-placeholder">${icon(hasIcon(item.icon) ? item.icon : "cpu", { strokeWidth: 1.5 })}</div>`;

    const specsHTML = item.specs.map(spec =>
      `<li>${icon("check")}${spec}</li>`
    ).join("");

    return `
      <div class="fac-card" data-category="${item.category}">
        ${imageHTML}
        <div class="fac-card-body">
          <span class="fac-card-category ${catClass}">${item.category}</span>
          <div class="fac-card-title">${item.name}</div>
          ${item.model ? `<div class="fac-card-model">${item.model}</div>` : ""}
          <p class="fac-card-desc">${item.description}</p>
          <ul class="fac-specs">${specsHTML}</ul>
          <div class="fac-status-label">${item.availabilityLabel || "Facility Availability"}</div>
          <div class="fac-status ${statusClass}">
            <span class="fac-status-dot"></span>
            ${item.status}
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function renderInfoCards(info) {
  const grid = document.getElementById("facInfoGrid");

  grid.innerHTML = info.map(card => {
    const itemsHTML = card.items.map(item =>
      `<li>${icon("chevron-right")}${item}</li>`
    ).join("");

    return `
      <div class="fac-info-card">
        <div class="fac-info-icon">${icon(hasIcon(card.icon) ? card.icon : "info")}</div>
        <div class="fac-info-title">${card.title}</div>
        <ul class="fac-info-list">${itemsHTML}</ul>
      </div>
    `;
  }).join("");
}
