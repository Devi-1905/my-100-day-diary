/* My 100-Day Diary — reliable editable-day add-on v2
   Keeps the existing 100-day content and checklist. Custom content is saved
   locally in this browser. Cloud/account sync is not included in this file. */
(() => {
  "use strict";
  const STORAGE_KEY = "my100DayDiary_customIdeas_v2";
  const byId = id => document.getElementById(id);

  function readAll() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
    catch (_) { return {}; }
  }
  function writeAll(value) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  }
  function getDay() {
    const text = byId("detailTitle")?.textContent || "";
    const match = text.match(/Day\s*(\d+)/i);
    return match ? Number(match[1]) : 0;
  }
  function setList(id, text) {
    const list = byId(id);
    if (!list) return;
    list.replaceChildren();
    String(text || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean).forEach(s => {
      const li = document.createElement("li");
      li.textContent = s;
      list.appendChild(li);
    });
  }
  function showSavedContent(day) {
    const data = readAll()[day];
    if (!data) return;
    const title = byId("detailTitle");
    if (title) title.textContent = `Day ${day} · ${data.title || "My own idea"}`;
    if (byId("detailIdea")) byId("detailIdea").textContent = data.idea || "";
    if (byId("detailHook")) byId("detailHook").textContent = data.hook ? `“${data.hook}”` : "";
    if (byId("detailCaption")) byId("detailCaption").textContent = data.caption || "";
    setList("shootList", data.shots);
    setList("editList", data.editing);
  }
  function getCurrentContent(day) {
    const titleText = byId("detailTitle")?.textContent || "";
    return {
      title: titleText.replace(/^Day\s*\d+\s*[·-]?\s*/, "").trim(),
      idea: byId("detailIdea")?.textContent || "",
      shots: [...(byId("shootList")?.querySelectorAll("li") || [])].map(x => x.textContent).join("\n"),
      hook: (byId("detailHook")?.textContent || "").replace(/^“|”$/g, ""),
      editing: [...(byId("editList")?.querySelectorAll("li") || [])].map(x => x.textContent).join("\n"),
      caption: byId("detailCaption")?.textContent || ""
    };
  }
  function addEditor() {
    const modal = document.querySelector("#detailBackdrop .modal");
    if (!modal || byId("customDayEditor")) return;

    const section = document.createElement("section");
    section.id = "customDayEditor";
    section.className = "detail-block";
    section.innerHTML = `
      <h3>✏️ Make this day yours</h3>
      <p class="reminder-note">Your original idea stays until you save your edits. Put each shot or editing step on a separate line.</p>
      <button type="button" class="btn" id="toggleDayEditor" style="width:100%">Edit this day's content</button>
      <div id="dayEditorFields" hidden style="margin-top:12px">
        <label class="field-label" for="customTitle">Day title</label>
        <input class="field" id="customTitle" maxlength="100">
        <label class="field-label" for="customIdea" style="margin-top:10px">Content idea</label>
        <textarea class="field" id="customIdea" rows="3"></textarea>
        <label class="field-label" for="customShots" style="margin-top:10px">What to shoot — one shot per line</label>
        <textarea class="field" id="customShots" rows="5"></textarea>
        <label class="field-label" for="customHook" style="margin-top:10px">Hook / on-screen text</label>
        <textarea class="field" id="customHook" rows="3"></textarea>
        <label class="field-label" for="customEditing" style="margin-top:10px">Editing plan — one step per line</label>
        <textarea class="field" id="customEditing" rows="5"></textarea>
        <label class="field-label" for="customCaption" style="margin-top:10px">Caption</label>
        <textarea class="field" id="customCaption" rows="3"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <button type="button" class="btn primary" id="saveCustomDay" style="flex:1">Save changes</button>
          <button type="button" class="btn" id="restoreOriginalDay">Restore original idea</button>
        </div>
        <p id="customDayStatus" class="reminder-note" aria-live="polite"></p>
      </div>`;
    const checklistBlock = [...modal.querySelectorAll(".detail-block")]
      .find(el => el.querySelector("#taskProgress"));
    if (checklistBlock) modal.insertBefore(section, checklistBlock);
    else modal.appendChild(section);
  }

  function openEditor() {
    const day = getDay();
    if (!day) return;
    const custom = readAll()[day];
    const values = custom || getCurrentContent(day);
    byId("customTitle").value = values.title || "";
    byId("customIdea").value = values.idea || "";
    byId("customShots").value = values.shots || "";
    byId("customHook").value = values.hook || "";
    byId("customEditing").value = values.editing || "";
    byId("customCaption").value = values.caption || "";
    byId("dayEditorFields").hidden = false;
    byId("toggleDayEditor").textContent = "Close editor";
  }
  function closeEditor() {
    byId("dayEditorFields").hidden = true;
    byId("toggleDayEditor").textContent = "Edit this day's content";
  }
  function saveEditor() {
    const day = getDay();
    if (!day) return;
    const all = readAll();
    all[day] = {
      title: byId("customTitle").value.trim() || "My own idea",
      idea: byId("customIdea").value.trim(),
      shots: byId("customShots").value.trim(),
      hook: byId("customHook").value.trim(),
      editing: byId("customEditing").value.trim(),
      caption: byId("customCaption").value.trim()
    };
    writeAll(all);
    showSavedContent(day);
    if (typeof window.render === "function") window.render();
    byId("customDayStatus").textContent = "Saved on this browser and device ✓";
    closeEditor();
  }
  function restoreOriginal() {
    const day = getDay();
    if (!day) return;
    const all = readAll();
    delete all[day];
    writeAll(all);
    // The planner's own openDay function repopulates its original built-in idea.
    if (typeof window.openDay === "function") window.openDay(day);
    if (typeof window.render === "function") window.render();
    byId("customDayStatus").textContent = "Original planner idea restored.";
    closeEditor();
  }

  function install() {
    addEditor();

    // Delegated listener: it still works if the modal or editor is re-rendered.
    document.addEventListener("click", event => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("#toggleDayEditor")) {
        event.preventDefault();
        const fields = byId("dayEditorFields");
        if (!fields) return;
        if (fields.hidden) openEditor();
        else closeEditor();
      } else if (target.closest("#saveCustomDay")) {
        event.preventDefault();
        saveEditor();
      } else if (target.closest("#restoreOriginalDay")) {
        event.preventDefault();
        restoreOriginal();
      }
    });

    // The original planner fills the day details before showing this modal.
    const backdrop = byId("detailBackdrop");
    if (backdrop) {
      const observer = new MutationObserver(() => {
        addEditor();
        if (backdrop.classList.contains("show")) showSavedContent(getDay());
        else { closeEditor(); byId("customDayStatus").textContent = ""; }
      });
      observer.observe(backdrop, { attributes: true, attributeFilter: ["class"] });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", install, { once: true });
  } else {
    install();
  }
})();
