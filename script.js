const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    entry.target.classList.add("visible");
    revealObserver.unobserve(entry.target);
  }
}), {threshold: .12});
document.querySelectorAll(".reveal").forEach(element => revealObserver.observe(element));

const projectTrack = document.querySelector("#project-track");
const projectControls = document.querySelector(".listing-controls");
const projectStatus = document.querySelector("#project-status");
const projectTemplate = document.querySelector("#project-card-template");
const moreProjects = projectTrack.querySelector(".listing-more");
const isCatalog = document.documentElement.classList.contains("project-catalog");
const filters = [...document.querySelectorAll(".filter")];
const previous = projectControls.querySelector('[data-project-step="-1"]');
const next = projectControls.querySelector('[data-project-step="1"]');
const projects = new Map();
const priceFormat = new Intl.NumberFormat("en-MY");
const shortPriceFormat = new Intl.NumberFormat("en", {notation: "compact", maximumFractionDigits: 1});
const tagLabels = {new: "New launch", transit: "Near MRT", investment: "Investment"};
const dialog = document.querySelector(".project-dialog");

function updateProjectControls() {
  if (isCatalog) return;
  const end = projectTrack.scrollWidth - projectTrack.clientWidth;
  projectControls.hidden = end <= 1;
  previous.disabled = projectTrack.scrollLeft <= 1;
  next.disabled = projectTrack.scrollLeft >= end - 1;
}

function priceText(project) {
  return Number.isFinite(project.price) ? `From RM ${priceFormat.format(project.price)}` : "Price on request";
}

function openProject(project) {
  dialog.querySelector(".dialog-eyebrow").textContent = project.demo ? "Demo project" : "Project details";
  dialog.querySelector(".dialog-title").textContent = project.title;
  dialog.querySelector(".dialog-location").textContent = project.location;
  const [price, connection] = dialog.querySelectorAll(".dialog-stats strong");
  price.textContent = priceText(project);
  connection.textContent = project.connection || project.highlight || "Enquire for details";
  const description = dialog.querySelector(".dialog-copy");
  description.textContent = project.description || (project.demo
    ? "Illustrative project and sample pricing."
    : "");
  description.hidden = !description.textContent;
  dialog.showModal();
}

function makeProjectCard(project) {
  const card = projectTemplate.content.firstElementChild.cloneNode(true);
  const image = card.querySelector("img");
  image.src = project.image;
  card.classList.toggle("project-card-east", project.demo && project.id === "east");
  card.querySelector(".listing-demo").hidden = !project.demo;
  const tags = card.querySelector(".listing-tags");
  const badges = project.badges ?? project.tags.map(tag => tagLabels[tag]).filter(Boolean);
  for (const badge of badges) {
    const chip = document.createElement("li");
    chip.textContent = badge;
    tags.append(chip);
  }
  tags.hidden = !tags.children.length;
  const [area, highlight] = card.querySelectorAll(".listing-meta span");
  area.textContent = project.location;
  highlight.textContent = project.highlight || "";
  highlight.hidden = !highlight.textContent;
  card.querySelector("h3").textContent = project.title;
  const fullPrice = card.querySelector(".listing-full-price");
  const shortPrice = card.querySelector(".listing-short-price");
  if (Number.isFinite(project.price)) {
    const amount = document.createElement("strong");
    amount.textContent = "RM " + priceFormat.format(project.price);
    fullPrice.append("From ", amount);
    shortPrice.textContent = "RM " + shortPriceFormat.format(project.price).toLowerCase();
  } else {
    fullPrice.textContent = "Price on request";
    shortPrice.textContent = "Enquire";
  }
  const action = card.querySelector(".card-button");
  const label = "View details for " + project.title;
  if (/^projects\/[a-z0-9][a-z0-9_-]*\.html$/i.test(project.detailPage ?? "")) {
    const link = document.createElement("a");
    link.className = action.className;
    link.href = project.detailPage;
    link.setAttribute("aria-label", label);
    link.append(...action.childNodes);
    action.replaceWith(link);
    card.addEventListener("click", event => {
      if (!event.target.closest("a")) window.location.assign(link.href);
    });
  } else {
    action.setAttribute("aria-label", label);
    card.addEventListener("click", () => openProject(project));
  }
  return card;
}

let visibleProjects = [];
function showFilter(selected) {
  projectTrack.querySelectorAll(".project-card").forEach(card => card.remove());
  const filtered = visibleProjects.filter(project => selected === "all" || project.tags.includes(selected));
  const cards = document.createDocumentFragment();
  filtered.forEach(project => cards.append(makeProjectCard(project)));
  projectTrack.insertBefore(cards, moreProjects);
  projectTrack.scrollLeft = 0;
  projectStatus.textContent = filtered.length
    ? (filtered.every(project => project.demo) ? "Demo listings with illustrative imagery and sample prices." : "")
    : (selected === "all" ? "No projects to display yet." : "No projects match this filter.");
  projectStatus.hidden = !projectStatus.textContent;
  updateProjectControls();
}

async function loadProjects() {
  try {
    const response = await fetch("projects/catalog.json", {cache: "no-cache"});
    if (!response.ok) throw new Error("Catalogue unavailable");
    const catalog = await response.json();
    catalog.forEach(project => projects.set(project.id, project));
    const live = catalog.filter(project => !project.demo);
    const published = live.length ? live : catalog;
    visibleProjects = isCatalog ? published : published.filter(project => project.featured).slice(0, 7);
    showFilter(filters.find(button => button.classList.contains("active")).dataset.filter);
  } catch (error) {
    console.error(error);
    projectStatus.textContent = "Projects are temporarily unavailable. Please reload to try again.";
  }
}

if (isCatalog) {
  document.title = "All projects — The Home by Kobe";
  document.querySelectorAll('.nav-links a:not([href="#projects"])').forEach(link => {
    link.href = "index.html" + link.hash;
  });
} else {
  projectControls.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      const card = projectTrack.querySelector(".project-card");
      if (!card) return;
      const gap = Number.parseFloat(getComputedStyle(projectTrack).columnGap);
      const step = card.getBoundingClientRect().width + gap;
      const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
      projectTrack.scrollBy({left: Number(button.dataset.projectStep) * step, behavior});
    });
  });
  projectTrack.addEventListener("scroll", updateProjectControls, {passive: true});
  new ResizeObserver(updateProjectControls).observe(projectTrack);
}

filters.forEach(button => {
  button.setAttribute("aria-pressed", String(button.classList.contains("active")));
  button.addEventListener("click", () => {
    filters.forEach(item => {
      item.classList.toggle("active", item === button);
      item.setAttribute("aria-pressed", String(item === button));
    });
    if (projects.size) showFilter(button.dataset.filter);
  });
});

dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
dialog.querySelector("a").addEventListener("click", () => dialog.close());

const selection = document.querySelector(".map-selection");
const pins = [...document.querySelectorAll(".map-pin")];
pins.forEach(pin => pin.addEventListener("click", () => {
  const data = projects.get(pin.dataset.project);
  if (!data) return;
  pins.forEach(item => item.classList.toggle("active", item === pin));
  selection.querySelector(".selection-number").textContent = pin.textContent.trim();
  selection.querySelector("strong").textContent = data.title;
  selection.querySelector("small").textContent = `${data.location} · ${data.connection}`;
}));

const mapModes = [...document.querySelectorAll(".map-tilt")];
mapModes.forEach((button, index) => button.addEventListener("click", () => {
  mapModes.forEach(item => item.classList.toggle("active", item === button));
  document.querySelector(".map-stage").classList.toggle("is-flat", index === 1);
}));

const nav = document.querySelector(".nav");
const menu = document.querySelector(".menu-button");
menu.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
});
document.querySelectorAll(".nav-links a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
}));

loadProjects();
