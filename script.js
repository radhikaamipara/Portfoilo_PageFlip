const pages = [...document.querySelectorAll(".page")];
const prev = document.getElementById("prev");
const next = document.getElementById("next");
const progress = document.getElementById("progress");
const pageLabel = document.getElementById("page-label");
const pageCount = document.getElementById("page-count");
const dots = document.getElementById("dots");
const labels = ["COVER","ABOUT ME","SKILLS","PROJECTS","EDUCATION","GITHUB","CONTACT"];
let current = 0;
let isTurning = false;

labels.forEach((label, i) => {
  const dot = document.createElement("button");
  dot.className = "page-dot" + (i === 0 ? " active" : "");
  dot.setAttribute("aria-label", `Go to ${label.toLowerCase()} page`);
  dot.addEventListener("click", () => showPage(i));
  dots.appendChild(dot);
});

function showPage(index) {
  if (isTurning || index < 0 || index >= pages.length || index === current) return;
  isTurning = true;
  const direction = index > current ? "forward" : "back";
  pages[current].classList.remove("active", "turn-back");
  current = index;
  pages[current].classList.remove("active", "turn-back");
  // Force a layout pass so the page-turn animation restarts on every navigation.
  void pages[current].offsetWidth;
  pages[current].classList.add("active");
  if (direction === "back") pages[current].classList.add("turn-back");
  prev.disabled = current === 0;
  next.disabled = current === pages.length - 1;
  pageLabel.textContent = labels[current];
  pageCount.textContent = `${String(current + 1).padStart(2,"0")} / ${String(pages.length).padStart(2,"0")}`;
  progress.style.width = `${((current + 1) / pages.length) * 100}%`;
  [...dots.children].forEach((dot, i) => dot.classList.toggle("active", i === current));
  document.getElementById("book").scrollIntoView({behavior:"smooth",block:"nearest"});
  window.setTimeout(() => { isTurning = false; }, 740);
}
prev.addEventListener("click", () => showPage(current - 1));
next.addEventListener("click", () => showPage(current + 1));
document.querySelectorAll("[data-go]").forEach(btn => btn.addEventListener("click", () => showPage(Number(btn.dataset.go))));
document.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") showPage(current + 1);
  if (e.key === "ArrowLeft") showPage(current - 1);
});
prev.disabled = true;

async function loadRepos() {
  const status = document.getElementById("repo-status");
  const list = document.getElementById("repo-list");
  try {
    const response = await fetch("https://api.github.com/users/radhikaamipara/repos?per_page=100&sort=updated");
    if (!response.ok) throw new Error(response.status === 404 ? "GitHub profile was not found." : "GitHub could not be reached right now.");
    const repos = await response.json();
    document.getElementById("repo-count").textContent = repos.length;
    if (!repos.length) { status.textContent = "No public repositories are available yet."; return; }
    status.textContent = "Showing public repositories, sorted by recent activity.";
    repos.forEach(repo => {
      const card = document.createElement("article");
      card.className = "repo-card";
      const link = document.createElement("a");
      link.href = repo.html_url; link.target = "_blank"; link.rel = "noreferrer";
      link.textContent = repo.name;
      const desc = document.createElement("p");
      desc.textContent = repo.description || "No description added yet.";
      const meta = document.createElement("div");
      meta.className = "repo-meta";
      meta.textContent = `${repo.language || "Code"}  ·  ★ ${repo.stargazers_count}  ·  Updated ${new Date(repo.updated_at).toLocaleDateString()}`;
      card.append(link, desc, meta); list.appendChild(card);
    });
  } catch (error) {
    status.textContent = `${error.message} You can still browse the profile directly.`;
    document.getElementById("repo-count").textContent = "—";
  }
}
loadRepos();
