// Counts which tools people use, with Google Analytics. It never sends what someone picks, types or scores.
// To count a new tool, put data-tool="its-name" on it. Keep a tool's name the same, so its history stays in one place.
(() => {
  const page = location.pathname.replace(/^\/|\.html$|\/$/g, "") || "home", seen = new Set();
  const send = (event, name, more) => { try { if (typeof gtag === "function") gtag("event", event, { content_id: name, content_type: page, ...more }); } catch (e) {} };
  const once = (event, name) => { const key = event + name; if (!seen.has(key)) { seen.add(key); send(event, name); } };
  const toolOf = el => el.closest("[data-tool]")?.dataset.tool;

  document.addEventListener("click", e => {
    const el = e.target.closest?.("a,button"); if (!el) return;
    if (el.dataset.want) return send("tools_filtered", el.dataset.want);
    if (el.id === "print") return send("tool_printed", "call-playbook");
    const tool = toolOf(el); if (!tool) return;
    if (el.tagName === "A") return send("tool_opened", tool);
    // Count a copy only if it worked. The button says so.
    if (el.matches(".copy,[data-copy],#outline,#qs")) setTimeout(() => send(el.textContent.startsWith("Copied") ? "tool_copied" : "tool_copy_failed", tool), 400);
  }, true);
  document.addEventListener("toggle", e => {
    const d = e.target; if (d.tagName !== "DETAILS" || !d.open) return;
    const tool = toolOf(d); if (tool) once("tool_previewed", tool);
    else if (d.closest(".faq")) once("question_opened", d.querySelector("summary").textContent.trim().slice(0, 100));
  }, true);

  const on = (id, event, done) => document.getElementById(id)?.addEventListener(event, () => setTimeout(done));
  on("opts", "click", () => once("practice_started", "practice-a-call"));
  on("next", "click", () => { if (document.getElementById("count")?.textContent === "Done") once("practice_finished", "practice-a-call"); });
  on("card", "change", () => { const f = [...document.querySelectorAll("#card fieldset")]; if (f.length && f.every(x => x.querySelector(":checked"))) once("score_finished", "score-your-call"); });
})();
