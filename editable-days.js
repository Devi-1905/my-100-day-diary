/* My 100-Day Diary — editable day content add-on
   Keeps the existing planner intact. Custom day content is stored in this browser
   using localStorage. Supabase cloud syncing is a separate next step. */
(() => {
  const CUSTOM_KEY = "my100DayDiary_customIdeas_v1";
  const $ = (id) => document.getElementById(id);

  function readCustom() {
    try { return JSON.parse(localStorage.getItem(CUSTOM_KEY) || "{}"); }
    catch (_) { return {}; }
  }
  function writeCustom(data) {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(data));
  }
  function dayNumber() {
    const match = ($("detailTitle")?.textContent || "").match(/Day\s+(\d+)/i);
    return match ? Number(match[1]) : null;
  }
  function linesToList(target, value) {
    target.innerHTML = "";
    String(value || "").split(/\r?\n/).map(x => x.trim()).filter(Boolean).forEach(line => {
      const li = document.createElement("li");
      li.textContent = line;
      target.appendChild(li);
    });
  }
  function currentValues() {
    return {
      title: $("detailTitle")?.textContent.replace(/^Day\s+\d+\s*[·-]\s*/, "") || "",
      idea: $("detailIdea")?.textContent || "",
      shots: [...($("shootList")?.querySelectorAll("li") || [])].map(x => x.textContent).join("\n"),
      hook: ($("detailHook")?.textContent || "").replace(/^“|”$/g, ""),
      editing: [...($("editList")?.querySelectorAll("li") || [])].map(x => x.textContent).join("\n"),
      caption: $("detailCaption")?.textContent || ""
    };
  }
  function applyValues(values, n) {
    if (!values) return;
    $("detailTitle").textContent = `Day ${n} · ${values.title || "My own idea"}`;
    $("detailIdea").textContent = values.idea || "";
    linesToList($("shootList"), values.shots);
    $("detailHook").textContent = values.hook || "";
    linesToList($("editList"), values.editing);
    $("detailCaption").textContent = values.caption || "";
  }
  function addEditor() {
    const modal = document.querySelector("#detailBackdrop .modal");
    if (!modal || $("customDayEditor")) return;

    const editor = document.createElement("section");
    editor.id = "customDayEditor";
    editor.className = "detail-block";
    editor.innerHTML = `
      <h3>✏️ Make this day yours</h3>
      <p class="reminder-note">Edit the title, idea, shot list, hook, editing plan and caption. Put each shot or editing step on a separate line.</p>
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
          <button type="button" class="btn" id="restoreOriginalDay">Use original idea</button>
        </div>
        <p id="customDayStatus" class="reminder-note" aria-live="polite"></p>
      </div>`;
    const checklist = [...modal.querySelectorAll(".detail-block")].find(el => el.querySelector("#taskProgress"));
    if (checklist) modal.insertBefore(editor, checklist);
    else modal.appendChild(editor);

    $("toggleDayEditor").addEventListener("click", () => {
      const fields = $("dayEditorFields");
      const opening = fields.hidden;
      fields.hidden = !opening;
      if (opening) {
        const n = dayNumber();
        const saved = readCustom()[n];
        const values = saved || currentValues();
        $("customTitle").value = values.title || "";
        $("customIdea").value = values.idea || "";
        $("customShots").value = values.shots || "";
        $("customHook").value = values.hook || "";
        $("customEditing").value = values.editing || "";
        $("customCaption").value = values.caption || "";
        $("toggleDayEditor").textContent = "Close editor";
      } else {
        $("toggleDayEditor").textContent = "Edit this day's content";
      }
    });

    $("saveCustomDay").addEventListener("click", () => {
      const n = dayNumber();
      if (!n) return;
      const data = readCustom();
      data[n] = {
        title: $("customTitle").value.trim() || "My own idea",
        idea: $("customIdea").value.trim(),
        shots: $("customShots").value.trim(),
        hook: $("customHook").value.trim(),
        editing: $("customEditing").value.trim(),
        caption: $("customCaption").value.trim()
      };
      writeCustom(data);
      applyValues(data[n], n);
      $("customDayStatus").textContent = "Saved on this browser and device ✓";
      $("toggleDayEditor").textContent = "Edit this day's content";
      $("dayEditorFields").hidden = true;
      refreshCardTitles();
    });

    $("restoreOriginalDay").addEventListener("click", () => {
      const n = dayNumber();
      if (!n) return;
      const data = readCustom();
      delete data[n];
      writeCustom(data);
      $("customDayStatus").textContent = "Your original planner idea has been restored.";
      if (typeof window.openDay === "function") window.openDay(n);
      refreshCardTitles();
    });
  }

  function refreshCardTitles() {
    const custom = readCustom();
    document.querySelectorAll("#days .day-card").forEach(card => {
      const number = Number(card.querySelector(".day-num")?.textContent);
      const title = card.querySelector(".day-meta strong");
      if (number && title && custom[number]?.title) title.textContent = custom[number].title;
    });
  }

  function install() {
    if (typeof window.openDay !== "function" || typeof window.render !== "function") {
      setTimeout(install, 150);
      return;
    }
    addEditor();

    const originalOpenDay = window.openDay;
    window.openDay = function(n) {
      originalOpenDay(n);
      addEditor();
      const custom = readCustom();
      if (custom[n]) applyValues(custom[n], n);
    };

    const originalRender = window.render;
    window.render = function() {
      originalRender();
      refreshCardTitles();
    };

    refreshCardTitles();
    // Keep the modal's edit button available after it has first been opened.
    const observer = new MutationObserver(() => addEditor());
    const backdrop = $("detailBackdrop");
    if (backdrop) observer.observe(backdrop, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", install, { once: true });
  } else {
    install();
  }
})();
