(() => {
  const OWNER = "kartikey10-10";
  const REPO = "bug-over-feature";
  const BRANCH = "main";
  const DRAFT_KEY = "bugverse-private-drafts-v1";
  const params = new URLSearchParams(location.search);
  const dialog = document.getElementById("admin-dialog");
  const launch = document.getElementById("admin-launch");
  const authView = document.getElementById("admin-auth");
  const workspace = document.getElementById("admin-workspace");
  const authForm = document.getElementById("admin-auth-form");
  const editor = document.getElementById("admin-editor");
  const status = document.getElementById("admin-status");
  const list = document.getElementById("admin-list");
  let token = "";
  let view = "writeups";
  let published = { writeups: [], creations: [] };
  let drafts = readDrafts();
  let pendingCover = null;
  let pendingStepImages = [];
  let existingEvidence = [];
  const stagedUploads = new Map();

  const isAdminRoute = document.body.classList.contains("admin-route");
  const remember = document.getElementById("remember-browser");
  function vault(operation) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("bugverse-studio-v1", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("session");
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("session", "readwrite");
        tx.onabort = () => reject(tx.error);
        try {
          const result = operation(tx.objectStore("session"));
          tx.oncomplete = () => resolve(result.result);
        } catch (error) { reject(error); }
        finally { db.close(); }
      };
    });
  }

  async function saveLogin(value) {
    const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(value));
    await vault(store => store.put({ key, iv, data }, OWNER));
  }

  async function restoreLogin() {
    const button = authForm.querySelector("button");
    button.disabled = true;
    try {
      const saved = await vault(store => store.get(OWNER));
      if (!saved) return;
      const bytes = await crypto.subtle.decrypt({ name: "AES-GCM", iv: saved.iv }, saved.key, saved.data);
      remember.checked = true;
      await verify(new TextDecoder().decode(bytes), true);
    } catch { setError("admin-auth-error", "Saved sign-in unavailable. Enter your token to continue."); }
    finally { button.disabled = false; }
  }
  if (params.get("manage") === "1" || isAdminRoute) openStudio();
  launch?.addEventListener("click", event => { event.preventDefault(); openStudio(); });
  document.querySelector(".admin-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    editor.hidden = true;
    document.getElementById("admin-auth-error").textContent = "";
    if (isAdminRoute) { location.replace(new URL("index.html", document.baseURI).href); return; }
    if (new URLSearchParams(location.search).has("manage")) history.replaceState({}, "", location.pathname + location.hash);
  });

  function openStudio() {
    if (!dialog.open) dialog.showModal();
    authView.hidden = Boolean(token);
    workspace.hidden = !token;
    if (!token) document.getElementById("admin-token").focus();
  }

  function readDrafts() {
    try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || "[]").filter(item => item && item.id && item.type); }
    catch { return []; }
  }
  function storeDrafts() { localStorage.setItem(DRAFT_KEY, JSON.stringify(drafts)); }
  function setError(id, message) { document.getElementById(id).textContent = message || ""; }
  function setBusy(button, busy, label) { button.disabled = busy; if (busy) { button.dataset.label ||= button.textContent; button.textContent = label; } else if (button.dataset.label) { button.textContent = button.dataset.label; delete button.dataset.label; } }

  function updateUploadHint(id, files, emptyMessage) {
    const hint = document.getElementById(id);
    if (files.length) hint.textContent = `${files.length} selected: ${files.map(file => file.name).join(", ")}. Uploaded when you publish.`;
    else hint.textContent = emptyMessage;
  }

  function checkImageFiles(files) {
    if (files.some(file => !["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type))) throw new Error("Choose PNG, JPG, WEBP, or GIF image files.");
    if (files.some(file => file.size > 5 * 1024 * 1024)) throw new Error("Each image must be 5 MB or smaller.");
  }

  const coverUpload = document.getElementById("edit-cover-upload");
  const stepUpload = document.getElementById("edit-step-uploads");
  coverUpload.addEventListener("change", () => {
    try { pendingCover = coverUpload.files[0] || null; checkImageFiles(pendingCover ? [pendingCover] : []); updateUploadHint("cover-upload-hint", pendingCover ? [pendingCover] : [], "PNG, JPG, WEBP, or GIF · up to 5 MB"); }
    catch (error) { coverUpload.value = ""; pendingCover = null; setError("editor-error", error.message); }
  });
  stepUpload.addEventListener("change", () => {
    try { pendingStepImages = [...stepUpload.files]; checkImageFiles(pendingStepImages); if (pendingStepImages.length > 8) throw new Error("Choose up to 8 step screenshots."); updateUploadHint("step-upload-hint", pendingStepImages, "Choose up to 8 images in step order. Each appears under its matching step and uploads on publish. Drafts keep text; reselect files after a page refresh."); }
    catch (error) { stepUpload.value = ""; pendingStepImages = []; setError("editor-error", error.message); }
  });

  async function uploadImage(file, entryId, suffix) {
    const extension = ({ "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" })[file.type];
    const safeId = entryId.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
    const path = `assets/uploads/${safeId}-${Date.now().toString(36)}-${suffix}.${extension}`;
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
    const result = await github(`/repos/${OWNER}/${REPO}/contents/${path}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: `Add image for ${safeId}`, content: btoa(binary), branch: BRANCH })
    });
    return result.content.path;
  }

  async function uploadEntryImages(item) {
    const stepList = item.sections[2].steps;
    if (pendingStepImages.length > stepList.length) throw new Error("There are more screenshots than steps. Add steps or remove extra screenshots.");
    if (pendingCover) item.image = await uploadImage(pendingCover, item.id, "cover");
    if (pendingStepImages.length) {
      const replacedSteps = new Set(pendingStepImages.map((_, index) => index + 1));
      const evidence = existingEvidence.filter(image => (!Number(image.step) || Number(image.step) <= stepList.length) && !replacedSteps.has(Number(image.step)));
      for (let index = 0; index < pendingStepImages.length; index++) {
        const file = pendingStepImages[index];
        const path = await uploadImage(file, item.id, `step-${index + 1}`);
        evidence.push({ step: index + 1, src: path, alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "), caption: `Step ${index + 1} / ${file.name}` });
      }
      item.sections[2].evidence = evidence;
    }
  }

  async function github(path, options = {}) {
    const response = await fetch(`https://api.github.com${path}`, {
      cache: "no-store", ...options,
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28", ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw Object.assign(new Error(data.message || `GitHub returned ${response.status}.`), { status: response.status });
    return data;
  }

  authForm.addEventListener("submit", event => {
    event.preventDefault();
    verify(document.getElementById("admin-token").value.trim(), false);
  });
  async function verify(candidate, restored) {
    const button = authForm.querySelector("button[type=submit]");
    setError("admin-auth-error", ""); setBusy(button, true, "Checking…");
    token = candidate;
    try {
      const user = await github("/user");
      if (user.login?.toLowerCase() !== OWNER) throw new Error(`This account is ${user.login || "unknown"}. Sign in as ${OWNER}.`);
      const repo = await github(`/repos/${OWNER}/${REPO}`);
      if (!repo.permissions?.push) throw new Error("This account cannot write to the site repository. Check the token's Contents permission.");
      published = (await readPublished()).data;
      published.writeups ||= []; published.creations ||= [];
      let message = "KARTIKEY / VERIFIED";
      if (!restored) {
        try {
          if (remember.checked) await saveLogin(candidate);
          else await vault(store => store.delete(OWNER));
        } catch { message = "Browser could not update saved sign-in"; }
      }
      authView.hidden = true; workspace.hidden = false; status.textContent = message;
      if (launch) launch.hidden = false;
      authForm.reset();
      renderList();
    } catch (error) {
      token = "";
      if (restored && error.status === 401) await vault(store => store.delete(OWNER)).catch(() => {});
      setError("admin-auth-error", error.message);
    }
    finally { setBusy(button, false); }
  }
  if (isAdminRoute || params.get("manage") === "1") restoreLogin();

  function renderList() {
    editor.hidden = true; list.hidden = false;
    document.querySelectorAll(".admin-tabs button").forEach(button => button.classList.toggle("is-active", button.dataset.view === view));
    const entries = [...(published[view] || []).filter(item => item.status === "published").map(item => ({ ...item, type: view, isDraft: false })), ...drafts.filter(item => item.type === view).map(item => ({ ...item, isDraft: true }))];
    list.replaceChildren();
    if (!entries.length) { const empty = document.createElement("p"); empty.className = "admin-empty"; empty.textContent = "Nothing here yet. Start with a new entry."; list.append(empty); return; }
    entries.forEach(item => {
      const row = document.createElement("div"); row.className = "admin-row";
      const detail = document.createElement("div"); detail.className = "admin-row-copy";
      const title = document.createElement("strong"); title.textContent = item.title;
      const badge = document.createElement("span"); badge.className = item.isDraft ? "draft-pill" : "published-pill"; badge.textContent = item.isDraft ? "DRAFT / THIS BROWSER" : "PUBLISHED";
      const summary = document.createElement("small"); summary.textContent = item.summary;
      detail.append(title, badge, summary);
      const edit = document.createElement("button"); edit.type = "button"; edit.className = "admin-secondary"; edit.textContent = "Edit";
      edit.addEventListener("click", () => openEditor(item));
      row.append(detail, edit); list.append(row);
    });
  }

  document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", () => { view = button.dataset.view; renderList(); }));
  document.querySelectorAll("[data-new]").forEach(button => button.addEventListener("click", () => { view = button.dataset.new; openEditor({ type: view, status: "draft", sections: [{}, {}, {}] }); }));
  document.getElementById("editor-cancel").addEventListener("click", renderList);
  document.getElementById("admin-logout").addEventListener("click", () => {
    vault(store => store.delete(OWNER)).catch(() => setError("admin-auth-error", "Could not forget sign-in. Clear site data in this browser."));
    token = ""; authForm.reset(); authView.hidden = false; workspace.hidden = true; editor.hidden = true;
    if (launch) launch.hidden = true;
    status.textContent = "NOT CONNECTED"; setError("admin-auth-error", "");
  });

  function openEditor(item) {
    const type = item.type || view; view = type;
    const sections = item.sections || [{}, {}, {}];
    document.getElementById("edit-id").value = item.id || "";
    document.getElementById("edit-type").value = type;
    document.getElementById("edit-name").value = item.title || "";
    document.getElementById("edit-summary").value = item.summary || "";
    const categoryWrap = document.getElementById("edit-category-wrap");
    categoryWrap.hidden = type !== "writeups";
    document.getElementById("edit-category").value = item.category || "web-penetration-testing";
    document.getElementById("edit-meta").value = item.meta || (type === "writeups" ? "AUTHENTICATION · LAB" : "PROJECT · CREATION");
    document.getElementById("edit-image").value = item.image || "";
    const staged = stagedUploads.get(item.id) || {};
    pendingCover = staged.cover || null;
    pendingStepImages = staged.steps || [];
    existingEvidence = sections[2]?.evidence || [];
    coverUpload.value = ""; stepUpload.value = "";
    updateUploadHint("cover-upload-hint", pendingCover ? [pendingCover] : [], "PNG, JPG, WEBP, or GIF · up to 5 MB");
    updateUploadHint("step-upload-hint", pendingStepImages, "Choose up to 8 images in step order. Each appears under its matching step and uploads on publish. Drafts keep text; reselect files after a page refresh.");
    sections.slice(0, 3).forEach((section, index) => {
      document.getElementById(`edit-section${index + 1}-title`).value = section.title || "";
      if (index < 2) document.getElementById(`edit-section${index + 1}-body`).value = section.body || "";
    });
    document.getElementById("edit-section3-steps").value = (sections[2]?.steps || []).join("\n");
    document.getElementById("edit-note").value = sections[2]?.note || "";
    const writeup = type === "writeups";
    document.getElementById("edit-section1-label").textContent = writeup ? "Section 1 — lab overview heading" : "Section 1 — what it is";
    document.getElementById("edit-section2-label").textContent = writeup ? "Section 2 — vulnerability heading" : "Section 2 — how it works";
    document.getElementById("edit-section3-label").textContent = writeup ? "Section 3 — methodology heading" : "Section 3 — build notes";
    document.getElementById("edit-section3-content-label").textContent = writeup ? "Methodology steps (one per line)" : "Build steps (one per line)";
    document.getElementById("edit-note-label").textContent = writeup ? "Result or note (optional)" : "Additional detail (optional)";
    if (writeup) {
      document.getElementById("edit-section1-title").value = "What’s the lab about?";
      document.getElementById("edit-section2-title").value = "What was the vulnerability?";
      document.getElementById("edit-section3-title").value = "Steps and methodology";
      document.getElementById("edit-section1-title").readOnly = true;
      document.getElementById("edit-section2-title").readOnly = true;
      document.getElementById("edit-section3-title").readOnly = true;
      document.getElementById("edit-note").required = false;
    } else {
      [1, 2, 3].forEach(index => { document.getElementById(`edit-section${index}-title`).readOnly = false; });
      document.getElementById("edit-note").required = false;
      if (!sections[0]?.title) document.getElementById("edit-section1-title").value = "What’s the creation?";
      if (!sections[1]?.title) document.getElementById("edit-section2-title").value = "How does it work?";
      if (!sections[2]?.title) document.getElementById("edit-section3-title").value = "Build notes";
    }
    document.getElementById("editor-mode").textContent = item.title ? `${item.isDraft ? "EDIT DRAFT" : "EDIT PUBLISHED"} / ${type.toUpperCase()}` : `NEW ${type === "writeups" ? "WRITE-UP" : "CREATION"}`;
    document.getElementById("editor-title").textContent = item.title || "New entry";
    document.getElementById("delete-entry").hidden = !item.id;
    document.getElementById("delete-entry").dataset.draft = item.isDraft ? "yes" : "no";
    list.hidden = true; editor.hidden = false; setError("editor-error", "");
  }

  function formEntry(statusValue) {
    const type = document.getElementById("edit-type").value;
    const title = document.getElementById("edit-name").value.trim();
    const id = document.getElementById("edit-id").value || `${type}-${(title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 56) || "untitled")}-${Date.now().toString(36)}`;
    const image = document.getElementById("edit-image").value.trim() ||
      (type === "writeups" ? "assets/writeup-signal.svg" : "assets/creation-circuit.svg");
    if (image && (image.includes("..") || !(/^https:\/\//i.test(image) || /^assets\/[\w./-]+(?:\?[^\s]*)?$/.test(image)))) throw new Error("Use an HTTPS image URL or a path inside the assets folder.");
    const sections = [1, 2, 3].map(index => ({ title: document.getElementById(`edit-section${index}-title`).value.trim() }));
    sections[0].body = document.getElementById("edit-section1-body").value.trim();
    sections[1].body = document.getElementById("edit-section2-body").value.trim();
    sections[2].steps = document.getElementById("edit-section3-steps").value.split("\n").map(step => step.trim()).filter(Boolean);
    sections[2].note = document.getElementById("edit-note").value.trim();
    if (existingEvidence.length) sections[2].evidence = existingEvidence;
    return { id, status: statusValue, title, summary: document.getElementById("edit-summary").value.trim(), meta: document.getElementById("edit-meta").value.trim(), ...(type === "writeups" ? { category: document.getElementById("edit-category").value } : {}), ...(image ? { image } : {}), sections, type };
  }

  document.getElementById("save-draft").addEventListener("click", () => {
    try {
      const item = formEntry("draft");
      stagedUploads.set(item.id, { cover: pendingCover, steps: [...pendingStepImages] });
      drafts = drafts.filter(draft => !(draft.id === item.id && draft.type === item.type));
      drafts.unshift(item); storeDrafts(); view = item.type; renderList();
    } catch (error) { setError("editor-error", error.message); }
  });

  editor.addEventListener("submit", async event => {
    event.preventDefault();
    if (!editor.reportValidity()) return;
    const button = document.getElementById("publish-entry");
    try {
      const item = formEntry("published");
      setBusy(button, true, "Uploading images…"); setError("editor-error", "");
      await uploadEntryImages(item);
      const { type, ...entry } = item;
      setBusy(button, true, "Publishing…"); setError("editor-error", "");
      await savePublished(type, entry);
      stagedUploads.delete(entry.id);
      pendingCover = null; pendingStepImages = []; existingEvidence = [];
      drafts = drafts.filter(draft => !(draft.id === entry.id && draft.type === type)); storeDrafts();
      view = type; renderList(); status.textContent = "PUBLISHED TO GITHUB";
    } catch (error) { setError("editor-error", error.message); }
    finally { setBusy(button, false); }
  });

  async function readPublished() {
    const file = await github(`/repos/${OWNER}/${REPO}/contents/content.json?ref=${BRANCH}`);
    const decoded = Uint8Array.from(atob(file.content.replace(/\n/g, "")), char => char.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(decoded));
    data.writeups ||= []; data.creations ||= [];
    return { file, data };
  }

  async function savePublished(type, entry) {
    const { file, data } = await readPublished();
    const index = data[type].findIndex(item => item.id === entry.id);
    if (index >= 0) data[type][index] = entry; else data[type].push(entry);
    await github(`/repos/${OWNER}/${REPO}/contents/content.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: `Publish ${type === "writeups" ? "write-up" : "creation"}: ${entry.title}`, content: btoa(Array.from(new TextEncoder().encode(JSON.stringify(data, null, 2)), byte => String.fromCharCode(byte)).join("")), sha: file.sha, branch: BRANCH })
    });
    published = data;
  }

  document.getElementById("delete-entry").addEventListener("click", async event => {
    const button = event.currentTarget;
    const id = document.getElementById("edit-id").value;
    const type = document.getElementById("edit-type").value;
    if (!id || !confirm("Delete " + (button.dataset.draft === "yes" ? "local draft" : "published entry") + " - " + document.getElementById("edit-name").value + "?")) return;
    setBusy(button, true, "Deleting…"); setError("editor-error", "");
    try {
      const isDraft = button.dataset.draft === "yes";
      if (!isDraft) {
        const { file, data } = await readPublished();
        const exists = data[type].some(item => item.id === id);
        data[type] = (data[type] || []).filter(item => item.id !== id);
        if (exists) await github(`/repos/${OWNER}/${REPO}/contents/content.json`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: `Delete ${type === "writeups" ? "write-up" : "creation"}`, content: btoa(Array.from(new TextEncoder().encode(JSON.stringify(data, null, 2)), byte => String.fromCharCode(byte)).join("")), sha: file.sha, branch: BRANCH }) });
        published = data;
      }
      drafts = drafts.filter(draft => !(draft.id === id && draft.type === type)); storeDrafts(); view = type; renderList(); status.textContent = isDraft ? "DRAFT DELETED" : "DELETED / SITE UPDATING";
    } catch (error) {
      setError("editor-error", error.status === 409 ? "Content changed on GitHub. Reload Studio and retry." : error.message);
      document.getElementById("editor-error").scrollIntoView({block:"nearest"});
    } finally { setBusy(button, false); }
  });
})();
