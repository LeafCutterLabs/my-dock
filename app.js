const STORAGE_KEY = "leafcutter_dock_state_v1";
const GITHUB_USER = "LeafCutterLabs";

const ICONS = {
  notes: '<path d="M5 7h14M5 12h10M5 17h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  sketch: '<rect x="5" y="5" width="6" height="6" rx="1.5" fill="currentColor"/><rect x="13" y="5" width="6" height="6" rx="1.5" fill="currentColor" opacity="0.65"/><rect x="5" y="13" width="14" height="6" rx="1.5" fill="currentColor" opacity="0.9"/>',
  page: '<path d="M7 4h7l4 4v12H7V4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M14 4v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  palette: '<circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9.5" cy="10" r="1.4" fill="currentColor"/><circle cx="14.5" cy="10" r="1.4" fill="currentColor"/><circle cx="12" cy="14.5" r="1.4" fill="currentColor"/>',
  tower: '<path d="M7 18V9l2-3h6l2 3v9H7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 18v-4h4v4" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  cards: '<rect x="6" y="5" width="9" height="13" rx="1.8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="10" y="7" width="9" height="13" rx="1.8" fill="none" stroke="currentColor" stroke-width="2" opacity="0.8"/>',
  star: '<polygon points="12,5 15,10 20,11 16,15 17,20 12,17.5 7,20 8,15 4,11 9,10" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
  scales: '<path d="M12 5v14M7 8h10M5 14l2-6 2 6a2.5 2.5 0 0 1-4 0zm10 0l2-6 2 6a2.5 2.5 0 0 1-4 0z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  printer: '<rect x="6" y="4" width="12" height="16" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 9h6M9 13h6M9 17h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  chat: '<path d="M5 6h14v9H9l-4 3V6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  code: '<path d="M9 8 5 12l4 4M15 8l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  link: '<path d="M10 14l4-4M8.5 11.5l-2 2a3 3 0 1 0 4.2 4.2l2-2M15.5 12.5l2-2a3 3 0 1 0-4.2-4.2l-2 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
};

const DEFAULT_STATE = {
  activeDockId: "work",
  viewMode: "dock", // "dock" | "grid"
  vertical: false,
  showLabels: false,
  theme: "system", // "system" | "light" | "dark"
  dockPos: null,
  docks: [
    {
      id: "work",
      name: "Work",
      color: "#3b82f6",
      apps: [
        {
          id: "tabforge-too",
          name: "TabForge Too",
          desc: "Plain-text note and outline editor for case notes",
          url: "https://tabforge-too.netlify.app/",
          color: "#6366f1",
          icon: "notes"
        },
        {
          id: "snap-sketch",
          name: "Snap Sketch",
          desc: "Flat-design layout sketching & color harmonies",
          url: "https://leafcutterlabs.github.io/snap-sketch/",
          color: "#3b82f6",
          icon: "sketch"
        },
        {
          id: "page-baker",
          name: "Page Baker",
          desc: "Make and share custom notepages",
          url: "https://leafcutterlabs.github.io/page-baker/",
          color: "#f59e0b",
          icon: "page"
        }
      ]
    },
    {
      id: "home",
      name: "At Home",
      color: "#10b981",
      apps: [
        {
          id: "colortime",
          name: "Color Time",
          desc: "Upload and color coloring-book pages",
          url: "https://leafcutterlabs.github.io/ColorTime/",
          color: "#ec4899",
          icon: "palette"
        },
        {
          id: "hopper-td",
          name: "Hopper TD",
          desc: "Two-way, three-path tower defense web game",
          url: "https://leafcutterlabs.github.io/hopper-td/",
          color: "#10b981",
          icon: "tower"
        },
        {
          id: "card-arena",
          name: "Card Arena",
          desc: "Mobile-first multiplayer card game sandbox",
          url: "https://leafcutterlabs.github.io/card_arena/",
          color: "#f97316",
          icon: "cards"
        },
        {
          id: "caveslam",
          name: "CaveSlam",
          desc: "Two-player fantasy wrestling in a cave",
          url: "https://leafcutterlabs.github.io/caveslam/",
          color: "#ef4444",
          icon: "star"
        }
      ]
    }
  ]
};

let state = loadState();
let editMode = false;
let pipWindow = null;

// DOM refs
const elDockTabs = document.getElementById("dock-tabs");
const elStage = document.getElementById("stage");
const elDockShell = document.getElementById("dock-shell");
const elDockHandle = document.getElementById("dock-handle");
const elDockIcons = document.getElementById("dock-icons");
const elDesktopGrid = document.getElementById("desktop-grid");
const elActiveDot = document.getElementById("active-dock-dot");
const elActiveTitle = document.getElementById("active-dock-title");
const elActiveCount = document.getElementById("active-dock-count");
const elStatusText = document.getElementById("status-text");
const elPipIndicator = document.getElementById("pip-indicator");
const elModalBackdrop = document.getElementById("modal-backdrop");
const elModalTitle = document.getElementById("modal-title");
const elModalBody = document.getElementById("modal-body");
const elFileImport = document.getElementById("file-import");

const btnNewDock = document.getElementById("btn-new-dock");
const btnPopout = document.getElementById("btn-popout");
const btnAddApp = document.getElementById("btn-add-app");
const btnEditMode = document.getElementById("btn-edit-mode");
const btnViewMode = document.getElementById("btn-view-mode");
const btnOrient = document.getElementById("btn-orient");
const btnSettings = document.getElementById("btn-settings");
const btnCopyLink = document.getElementById("btn-copy-link");
const btnCycleDock = document.getElementById("btn-cycle-dock");
const btnModalClose = document.getElementById("modal-close");

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.docks) && parsed.docks.length > 0) {
        return { ...structuredClone(DEFAULT_STATE), ...parsed };
      }
    }
  } catch (_) {}
  return structuredClone(DEFAULT_STATE);
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function getActiveDock() {
  return state.docks.find((d) => d.id === state.activeDockId) || state.docks[0];
}

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `dock-${Date.now()}`;
}

function applyUrlDockParam() {
  const params = new URLSearchParams(window.location.search);
  const requested = params.get("dock");
  if (!requested) return;
  const match = state.docks.find(
    (d) => d.id.toLowerCase() === requested.toLowerCase() || d.name.toLowerCase() === requested.toLowerCase()
  );
  if (match) {
    state.activeDockId = match.id;
  }
}

function syncUrlParam() {
  const dock = getActiveDock();
  const url = new URL(window.location.href);
  url.searchParams.set("dock", dock.id);
  window.history.replaceState({}, "", url.toString());
}

function applyTheme() {
  if (state.theme === "light" || state.theme === "dark") {
    document.documentElement.setAttribute("data-theme", state.theme);
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  if (pipWindow && !pipWindow.closed) {
    if (state.theme === "light" || state.theme === "dark") {
      pipWindow.document.documentElement.setAttribute("data-theme", state.theme);
    } else {
      pipWindow.document.documentElement.removeAttribute("data-theme");
    }
  }
}

function setStatus(msg) {
  elStatusText.textContent = msg;
}

function renderSvg(iconKey, size = 24) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[iconKey] || ICONS.link}</svg>`;
}

function switchDock(id) {
  state.activeDockId = id;
  saveState();
  syncUrlParam();
  render();
}

function cycleDock() {
  const idx = state.docks.findIndex((d) => d.id === state.activeDockId);
  const next = state.docks[(idx + 1) % state.docks.length];
  switchDock(next.id);
}

function applyDockPosition() {
  if (state.dockPos && typeof state.dockPos.left === "number" && typeof state.dockPos.top === "number") {
    const stageRect = elStage.getBoundingClientRect();
    const dockRect = elDockShell.getBoundingClientRect();
    const maxX = Math.max(10, stageRect.width - dockRect.width - 10);
    const maxY = Math.max(54, stageRect.height - dockRect.height - 44);
    elDockShell.style.transform = "none";
    elDockShell.style.bottom = "auto";
    elDockShell.style.left = `${Math.min(maxX, Math.max(10, state.dockPos.left))}px`;
    elDockShell.style.top = `${Math.min(maxY, Math.max(54, state.dockPos.top))}px`;
  } else if (state.vertical) {
    elDockShell.style.left = "20px";
    elDockShell.style.top = "72px";
    elDockShell.style.bottom = "auto";
    elDockShell.style.transform = "none";
  } else {
    elDockShell.style.left = "50%";
    elDockShell.style.top = "auto";
    elDockShell.style.bottom = "52px";
    elDockShell.style.transform = "translateX(-50%)";
  }
}

function render() {
  applyTheme();
  const dock = getActiveDock();

  // Dock tabs
  elDockTabs.innerHTML = "";
  state.docks.forEach((d) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `dock-tab${d.id === dock.id ? " active" : ""}`;
    btn.innerHTML = `<span class="dot" style="background:${d.color}"></span><span>${escapeHtml(d.name)}</span>`;
    btn.addEventListener("click", () => switchDock(d.id));
    elDockTabs.appendChild(btn);
  });

  // Meta badge
  elActiveDot.style.background = dock.color;
  elActiveTitle.textContent = dock.name;
  elActiveCount.textContent = `${dock.apps.length} app${dock.apps.length === 1 ? "" : "s"}`;

  // Toggle buttons
  btnEditMode.classList.toggle("active", editMode);
  btnEditMode.setAttribute("aria-pressed", String(editMode));
  btnEditMode.textContent = editMode ? "Done Editing" : "Edit";

  const isGrid = state.viewMode === "grid";
  btnViewMode.textContent = isGrid ? "Dock" : "Grid";
  btnOrient.classList.toggle("hidden", isGrid);
  btnOrient.textContent = state.vertical ? "Horizontal" : "Vertical";

  elDockShell.classList.toggle("hidden", isGrid);
  elDesktopGrid.classList.toggle("hidden", !isGrid);
  elDockShell.classList.toggle("vertical", state.vertical);

  // Render floating dock icons
  elDockIcons.innerHTML = "";
  if (dock.apps.length === 0) {
    const empty = document.createElement("span");
    empty.className = "empty-dock";
    empty.textContent = "Empty dock — click + App";
    elDockIcons.appendChild(empty);
  } else {
    dock.apps.forEach((app, index) => {
      const wrap = document.createElement("div");
      wrap.className = "dock-app-wrap";

      const a = document.createElement("a");
      a.className = "dock-app";
      a.href = app.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.style.background = app.color || "#3b82f6";
      a.innerHTML = `
        ${renderSvg(app.icon, 24)}
        <span class="dock-tooltip">${escapeHtml(app.name)}</span>
      `;
      a.addEventListener("mouseenter", () => setStatus(`${app.name} — ${app.desc || app.url}`));
      a.addEventListener("focus", () => setStatus(`${app.name} — ${app.desc || app.url}`));
      if (editMode) {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          openAppModal(app);
        });
      }
      wrap.appendChild(a);

      if (state.showLabels) {
        const lbl = document.createElement("span");
        lbl.className = "dock-label";
        lbl.textContent = app.name;
        wrap.appendChild(lbl);
      }

      if (editMode) {
        const ctrl = document.createElement("div");
        ctrl.className = "edit-controls";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "edit-chip";
        editBtn.title = `Edit ${app.name}`;
        editBtn.textContent = "✎";
        editBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          openAppModal(app);
        });

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "edit-chip delete";
        delBtn.title = `Remove ${app.name}`;
        delBtn.textContent = "×";
        delBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          dock.apps.splice(index, 1);
          saveState();
          render();
        });

        ctrl.appendChild(editBtn);
        ctrl.appendChild(delBtn);
        wrap.appendChild(ctrl);
      }

      elDockIcons.appendChild(wrap);
    });
  }

  // Render desktop grid
  elDesktopGrid.innerHTML = "";
  dock.apps.forEach((app, index) => {
    const a = document.createElement("a");
    a.className = "desktop-tile";
    a.href = app.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.innerHTML = `
      <div class="desktop-tile-icon" style="background:${app.color || "#3b82f6"}">
        ${renderSvg(app.icon, 26)}
      </div>
      <span class="desktop-tile-name">${escapeHtml(app.name)}</span>
    `;
    a.addEventListener("mouseenter", () => setStatus(`${app.name} — ${app.desc || app.url}`));
    if (editMode) {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        openAppModal(app);
      });
      const ctrl = document.createElement("div");
      ctrl.className = "edit-controls";
      ctrl.style.top = "6px";
      ctrl.style.right = "6px";
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "edit-chip delete";
      delBtn.textContent = "×";
      delBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        dock.apps.splice(index, 1);
        saveState();
        render();
      });
      ctrl.appendChild(delBtn);
      a.appendChild(ctrl);
    }
    elDesktopGrid.appendChild(a);
  });

  if (!isGrid) {
    requestAnimationFrame(applyDockPosition);
  }
  renderPipDock();
}

/* ---------- Document Picture-in-Picture Always-on-Top Pop-Out ---------- */
async function openPopoutDock() {
  if (!("documentPictureInPicture" in window)) {
    setStatus("Pop Out Dock requires desktop Chrome or Edge (Document Picture-in-Picture). You can also install this page as a PWA!");
    return;
  }

  if (pipWindow && !pipWindow.closed) {
    pipWindow.focus();
    return;
  }

  const dock = getActiveDock();
  const count = Math.max(2, dock.apps.length + 1);
  const width = state.vertical ? 82 : Math.min(680, count * 54 + 44);
  const height = state.vertical ? Math.min(540, count * 54 + 44) : 82;

  try {
    pipWindow = await window.documentPictureInPicture.requestWindow({ width, height });
    const link = pipWindow.document.createElement("link");
    link.rel = "stylesheet";
    link.href = new URL("./styles.css", window.location.href).href;
    pipWindow.document.head.appendChild(link);
    pipWindow.document.title = `${dock.name} Dock`;
    pipWindow.document.body.className = "pip-body";

    pipWindow.addEventListener("pagehide", () => {
      pipWindow = null;
      elPipIndicator.classList.add("hidden");
    });

    elPipIndicator.classList.remove("hidden");
    applyTheme();
    renderPipDock();
    setStatus("Floating always-on-top dock popped out! Drag it anywhere on your screen.");
  } catch (err) {
    setStatus(`Could not open pop-out dock: ${err.message}`);
  }
}

function renderPipDock() {
  if (!pipWindow || pipWindow.closed) return;
  const dock = getActiveDock();
  pipWindow.document.title = `${dock.name} Dock`;

  const container = pipWindow.document.createElement("div");
  container.className = `pip-dock${state.vertical ? " vertical" : ""}`;

  dock.apps.forEach((app) => {
    const a = pipWindow.document.createElement("a");
    a.className = "pip-app";
    a.href = app.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = `${app.name}${app.desc ? " — " + app.desc : ""}`;
    a.style.background = app.color || "#3b82f6";
    a.innerHTML = renderSvg(app.icon, 21);
    container.appendChild(a);
  });

  const switcher = pipWindow.document.createElement("button");
  switcher.type = "button";
  switcher.className = "pip-switch";
  switcher.title = `Active: ${dock.name} — Click to switch dock`;
  switcher.innerHTML = `<span class="dot" style="background:${dock.color}"></span><span>${escapeHtml(dock.name.slice(0, 4))}</span>`;
  switcher.addEventListener("click", () => cycleDock());
  container.appendChild(switcher);

  pipWindow.document.body.innerHTML = "";
  pipWindow.document.body.appendChild(container);
}

/* ---------- Modals ---------- */
function openModal(title, contentEl) {
  elModalTitle.textContent = title;
  elModalBody.innerHTML = "";
  elModalBody.appendChild(contentEl);
  elModalBackdrop.classList.remove("hidden");
}

function closeModal() {
  elModalBackdrop.classList.add("hidden");
}

function openDockModal(existingDock = null) {
  const form = document.createElement("form");
  form.className = "modal-body";
  form.style.padding = "0";

  const isEdit = Boolean(existingDock);
  form.innerHTML = `
    <div class="field">
      <label for="dock-name">Dock Name</label>
      <input id="dock-name" name="name" class="input" required placeholder="e.g. Work, At Home, Court, Hardware" value="${escapeAttr(existingDock?.name || "")}" />
    </div>
    <div class="field">
      <label for="dock-color">Accent Color</label>
      <input id="dock-color" name="color" type="color" value="${existingDock?.color || "#8b5cf6"}" style="height:36px;width:72px;border:none;background:transparent;cursor:pointer;" />
    </div>
    <div class="modal-actions">
      ${isEdit && state.docks.length > 1 ? '<button id="btn-delete-dock" type="button" class="btn btn-danger btn-sm" style="margin-right:auto;">Delete Dock</button>' : ""}
      <button type="button" class="btn btn-ghost btn-sm" data-cancel>Cancel</button>
      <button type="submit" class="btn btn-primary btn-sm">${isEdit ? "Save Changes" : "Create Dock"}</button>
    </div>
  `;

  form.querySelector("[data-cancel]").addEventListener("click", closeModal);

  const delBtn = form.querySelector("#btn-delete-dock");
  if (delBtn) {
    delBtn.addEventListener("click", () => {
      state.docks = state.docks.filter((d) => d.id !== existingDock.id);
      state.activeDockId = state.docks[0].id;
      saveState();
      syncUrlParam();
      closeModal();
      render();
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const color = String(fd.get("color") || "#8b5cf6");
    if (!name) return;

    if (isEdit) {
      existingDock.name = name;
      existingDock.color = color;
    } else {
      let id = slugify(name);
      while (state.docks.some((d) => d.id === id)) {
        id = `${id}-${Math.floor(Math.random() * 90 + 10)}`;
      }
      state.docks.push({ id, name, color, apps: [] });
      state.activeDockId = id;
    }

    saveState();
    syncUrlParam();
    closeModal();
    render();
  });

  openModal(isEdit ? `Edit "${existingDock.name}" Dock` : "New Situational Dock", form);
  form.querySelector("#dock-name").focus();
}

function openAppModal(existingApp = null) {
  const dock = getActiveDock();
  const isEdit = Boolean(existingApp);
  let selectedIcon = existingApp?.icon || "link";

  const form = document.createElement("form");
  form.className = "modal-body";
  form.style.padding = "0";

  form.innerHTML = `
    <div class="field">
      <label for="app-name">App Name</label>
      <input id="app-name" name="name" class="input" required placeholder="e.g. CaseBatch" value="${escapeAttr(existingApp?.name || "")}" />
    </div>
    <div class="field">
      <label for="app-url">URL</label>
      <input id="app-url" name="url" type="url" class="input" required placeholder="https://leafcutterlabs.github.io/..." value="${escapeAttr(existingApp?.url || "")}" />
    </div>
    <div class="field">
      <label for="app-desc">Short Description</label>
      <input id="app-desc" name="desc" class="input" placeholder="Optional tooltip description" value="${escapeAttr(existingApp?.desc || "")}" />
    </div>
    <div class="row-between">
      <div class="field" style="flex:0 0 auto;">
        <label for="app-color">Icon Color</label>
        <input id="app-color" name="color" type="color" value="${existingApp?.color || "#0ea5e9"}" style="height:36px;width:68px;border:none;background:transparent;cursor:pointer;" />
      </div>
      ${!isEdit ? '<button id="btn-fetch-gh" type="button" class="btn btn-secondary btn-sm" style="margin-top:18px;">Browse LeafCutterLabs Repos</button>' : ""}
    </div>
    <div id="gh-picker" class="gh-list hidden"></div>
    <div class="field">
      <label>Icon</label>
      <div id="icon-picker" class="icon-picker"></div>
    </div>
    ${isEdit ? `
      <div class="row">
        <button id="btn-move-left" type="button" class="btn btn-ghost btn-sm">← Move Left</button>
        <button id="btn-move-right" type="button" class="btn btn-ghost btn-sm">Move Right →</button>
      </div>
    ` : ""}
    <div class="modal-actions">
      <button type="button" class="btn btn-ghost btn-sm" data-cancel>Cancel</button>
      <button type="submit" class="btn btn-primary btn-sm">${isEdit ? "Save App" : "Add to Dock"}</button>
    </div>
  `;

  const picker = form.querySelector("#icon-picker");
  Object.keys(ICONS).forEach((key) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `icon-option${key === selectedIcon ? " selected" : ""}`;
    b.title = key;
    b.innerHTML = renderSvg(key, 18);
    b.addEventListener("click", () => {
      selectedIcon = key;
      picker.querySelectorAll(".icon-option").forEach((el) => el.classList.remove("selected"));
      b.classList.add("selected");
    });
    picker.appendChild(b);
  });

  form.querySelector("[data-cancel]").addEventListener("click", closeModal);

  if (isEdit) {
    const move = (delta) => {
      const idx = dock.apps.indexOf(existingApp);
      const next = idx + delta;
      if (idx < 0 || next < 0 || next >= dock.apps.length) return;
      [dock.apps[idx], dock.apps[next]] = [dock.apps[next], dock.apps[idx]];
      saveState();
      render();
    };
    form.querySelector("#btn-move-left").addEventListener("click", () => move(-1));
    form.querySelector("#btn-move-right").addEventListener("click", () => move(1));
  }

  const ghBtn = form.querySelector("#btn-fetch-gh");
  const ghList = form.querySelector("#gh-picker");
  if (ghBtn) {
    ghBtn.addEventListener("click", async () => {
      ghBtn.disabled = true;
      ghBtn.textContent = "Loading...";
      ghList.classList.remove("hidden");
      ghList.innerHTML = '<span class="empty-dock">Fetching GitHub Pages repos...</span>';
      try {
        const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`);
        const repos = await res.json();
        const pagesRepos = repos.filter((r) => r.has_pages);
        ghList.innerHTML = "";
        pagesRepos.forEach((r) => {
          const url = r.homepage || `https://${GITHUB_USER.toLowerCase()}.github.io/${r.name}/`;
          const item = document.createElement("div");
          item.className = "gh-item";
          item.innerHTML = `
            <div class="gh-item-info">
              <div class="gh-item-name">${escapeHtml(r.name)}</div>
              <div class="gh-item-desc">${escapeHtml(r.description || url)}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm">Use</button>
          `;
          item.querySelector("button").addEventListener("click", () => {
            form.querySelector("#app-name").value = r.name.replace(/[-_]+/g, " ");
            form.querySelector("#app-url").value = url;
            form.querySelector("#app-desc").value = r.description || "";
            ghList.classList.add("hidden");
          });
          ghList.appendChild(item);
        });
      } catch (err) {
        ghList.innerHTML = `<span class="empty-dock">Could not load GitHub repos: ${escapeHtml(err.message)}</span>`;
      } finally {
        ghBtn.disabled = false;
        ghBtn.textContent = "Browse LeafCutterLabs Repos";
      }
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const url = String(fd.get("url") || "").trim();
    const desc = String(fd.get("desc") || "").trim();
    const color = String(fd.get("color") || "#0ea5e9");
    if (!name || !url) return;

    if (isEdit) {
      existingApp.name = name;
      existingApp.url = url;
      existingApp.desc = desc;
      existingApp.color = color;
      existingApp.icon = selectedIcon;
    } else {
      dock.apps.push({
        id: `${slugify(name)}-${Date.now()}`,
        name,
        url,
        desc,
        color,
        icon: selectedIcon
      });
    }

    saveState();
    closeModal();
    render();
  });

  openModal(isEdit ? `Edit "${existingApp.name}"` : `Add App to "${dock.name}"`, form);
  form.querySelector("#app-name").focus();
}

function openSettingsModal() {
  const dock = getActiveDock();
  const wrap = document.createElement("div");
  wrap.className = "modal-body";
  wrap.style.padding = "0";

  wrap.innerHTML = `
    <div class="row-between">
      <div>
        <div style="font-weight:600;font-size:13px;">Active Dock: ${escapeHtml(dock.name)}</div>
        <div style="font-size:12px;color:var(--muted);">Rename, recolor, or delete this dock</div>
      </div>
      <button id="s-edit-dock" type="button" class="btn btn-secondary btn-sm">Edit Dock</button>
    </div>

    <div class="row-between">
      <label for="s-labels" style="font-size:13px;font-weight:550;">Show icon labels in Dock</label>
      <input id="s-labels" type="checkbox" ${state.showLabels ? "checked" : ""} />
    </div>

    <div class="row-between">
      <label for="s-theme" style="font-size:13px;font-weight:550;">Theme</label>
      <select id="s-theme" class="select" style="width:140px;">
        <option value="system" ${state.theme === "system" ? "selected" : ""}>System</option>
        <option value="light" ${state.theme === "light" ? "selected" : ""}>Light</option>
        <option value="dark" ${state.theme === "dark" ? "selected" : ""}>Dark</option>
      </select>
    </div>

    <div class="row" style="flex-wrap:wrap;padding-top:6px;border-top:1px solid var(--border);">
      <button id="s-center" type="button" class="btn btn-secondary btn-sm">Re-center Dock</button>
      <button id="s-export" type="button" class="btn btn-secondary btn-sm">Export JSON</button>
      <button id="s-import" type="button" class="btn btn-secondary btn-sm">Import JSON</button>
      <button id="s-reset" type="button" class="btn btn-danger btn-sm">Reset Defaults</button>
    </div>
  `;

  wrap.querySelector("#s-edit-dock").addEventListener("click", () => openDockModal(dock));
  wrap.querySelector("#s-labels").addEventListener("change", (e) => {
    state.showLabels = e.target.checked;
    saveState();
    render();
  });
  wrap.querySelector("#s-theme").addEventListener("change", (e) => {
    state.theme = e.target.value;
    saveState();
    render();
  });
  wrap.querySelector("#s-center").addEventListener("click", () => {
    state.dockPos = null;
    saveState();
    render();
    closeModal();
  });
  wrap.querySelector("#s-export").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "leafcutter-docks.json";
    a.click();
    URL.revokeObjectURL(a.href);
    setStatus("Exported situational docks backup to leafcutter-docks.json");
  });
  wrap.querySelector("#s-import").addEventListener("click", () => elFileImport.click());
  wrap.querySelector("#s-reset").addEventListener("click", () => {
    state = structuredClone(DEFAULT_STATE);
    saveState();
    syncUrlParam();
    closeModal();
    render();
    setStatus("Reset docks to default Work and At Home profiles.");
  });

  openModal("Dock Settings & Sync", wrap);
}

/* ---------- Dragging ---------- */
let dragging = false;
let dragOffsetX = 0;
let dragOffsetY = 0;

elDockHandle.addEventListener("pointerdown", (e) => {
  dragging = true;
  elDockHandle.setPointerCapture(e.pointerId);
  const stageRect = elStage.getBoundingClientRect();
  const dockRect = elDockShell.getBoundingClientRect();
  elDockShell.style.transform = "none";
  elDockShell.style.bottom = "auto";
  elDockShell.style.left = `${dockRect.left - stageRect.left}px`;
  elDockShell.style.top = `${dockRect.top - stageRect.top}px`;
  dragOffsetX = e.clientX - dockRect.left;
  dragOffsetY = e.clientY - dockRect.top;
});

elDockHandle.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const stageRect = elStage.getBoundingClientRect();
  const dockRect = elDockShell.getBoundingClientRect();
  const maxX = Math.max(10, stageRect.width - dockRect.width - 10);
  const maxY = Math.max(54, stageRect.height - dockRect.height - 44);
  const left = Math.min(maxX, Math.max(10, e.clientX - stageRect.left - dragOffsetX));
  const top = Math.min(maxY, Math.max(54, e.clientY - stageRect.top - dragOffsetY));
  elDockShell.style.left = `${left}px`;
  elDockShell.style.top = `${top}px`;
  state.dockPos = { left, top };
});

function stopDrag() {
  if (!dragging) return;
  dragging = false;
  saveState();
}

elDockHandle.addEventListener("pointerup", stopDrag);
elDockHandle.addEventListener("pointercancel", stopDrag);

/* ---------- Events ---------- */
btnNewDock.addEventListener("click", () => openDockModal(null));
btnPopout.addEventListener("click", openPopoutDock);
btnAddApp.addEventListener("click", () => openAppModal(null));
btnEditMode.addEventListener("click", () => {
  editMode = !editMode;
  render();
});
btnViewMode.addEventListener("click", () => {
  state.viewMode = state.viewMode === "dock" ? "grid" : "dock";
  saveState();
  render();
});
btnOrient.addEventListener("click", () => {
  state.vertical = !state.vertical;
  state.dockPos = null;
  saveState();
  render();
});
btnSettings.addEventListener("click", openSettingsModal);
btnCycleDock.addEventListener("click", cycleDock);
btnModalClose.addEventListener("click", closeModal);
elModalBackdrop.addEventListener("click", (e) => {
  if (e.target === elModalBackdrop) closeModal();
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

btnCopyLink.addEventListener("click", async () => {
  const dock = getActiveDock();
  const url = new URL(window.location.href);
  url.searchParams.set("dock", dock.id);
  try {
    await navigator.clipboard.writeText(url.toString());
    setStatus(`Copied direct link for "${dock.name}" dock: ${url.toString()}`);
  } catch (_) {
    setStatus(`Direct link for "${dock.name}": ${url.toString()}`);
  }
});

elFileImport.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed || !Array.isArray(parsed.docks) || parsed.docks.length === 0) {
      throw new Error("Invalid dock configuration file.");
    }
    state = { ...structuredClone(DEFAULT_STATE), ...parsed };
    saveState();
    syncUrlParam();
    closeModal();
    render();
    setStatus("Imported situational docks backup.");
  } catch (err) {
    setStatus(`Import failed: ${err.message}`);
  } finally {
    elFileImport.value = "";
  }
});

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(str) {
  return escapeHtml(str).replaceAll("'", "&#39;");
}

// Register lightweight service worker for PWA installability
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

applyUrlDockParam();
syncUrlParam();
render();
