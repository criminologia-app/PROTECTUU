/* PROTECTTÚ — verifica se cada ficheiro do site está mesmo a ser servido */
(function () {
  const $ = (id) => document.getElementById(id), el = PT.el, files = window.PT_FILES || [];
  $("base").textContent = location.href.replace(/diagnostico\.html.*$/, "");
  async function check(f) {
    try {
      const r = await fetch(f + "?d=" + Date.now(), { cache: "no-store" }), ct = r.headers.get("content-type") || "";
      const html = /text\/html/.test(ct), wantHtml = /\.html$/.test(f);
      return { f, ok: r.ok && (wantHtml || !html), why: !r.ok ? "erro " + r.status : !wantHtml && html ? "o servidor devolveu uma página em vez do ficheiro" : "" };
    } catch (e) { return { f, ok: false, why: "sem ligação" }; }
  }
  async function run() {
    $("missBox").classList.add("hidden"); $("helpBox").classList.add("hidden");
    if (!files.length) { $("sum").textContent = "A lista de ficheiros (diagnostico-lista.js) não chegou ao site: envie também esse ficheiro."; return; }
    $("sum").textContent = "A verificar " + files.length + " ficheiros…";
    const res = await Promise.all(files.map(check)), bad = res.filter((r) => !r.ok);
    $("sum").replaceChildren(el("span", { class: "zbadge", style: "background:" + (bad.length ? "#ff4d4f" : "#22d36b"), text: bad.length ? "Faltam " + bad.length + " ficheiro(s)" : "Tudo certo" }),
      el("p", { style: "margin-top:8px", text: (files.length - bad.length) + " de " + files.length + " ficheiros estão a ser servidos." }));
    if (!bad.length) return;
    $("miss").replaceChildren(...bad.map((b) => el("li", {}, el("code", { text: b.f }), " — " + b.why)));
    $("missBox").classList.remove("hidden");
    const tips = [], dirs = {};
    files.forEach((f) => { const d = f.includes("/") ? f.split("/")[0] : ""; if (d) (dirs[d] = dirs[d] || []).push(f); });
    Object.entries(dirs).forEach(([d, l]) => { if (l.every((f) => bad.some((b) => b.f === f))) tips.push("A pasta «" + d + "» não chegou ao site (nenhum dos seus ficheiros é servido). Envie a pasta «" + d + "» inteira, mantendo o nome."); });
    tips.push("Envie as PASTAS (não só os ficheiros soltos), mantendo a estrutura: images/ e vendor/ (com vendor/leaflet/ e vendor/leaflet/images/) têm de existir dentro da pasta principal do site.");
    tips.push("No GitHub, cada envio aceita no máximo 100 ficheiros e os últimos da lista (como a pasta vendor) ficam de fora: envie em duas partes — primeiro as pastas images e vendor, depois o resto.");
    tips.push("Se os ficheiros aparecem no GitHub mas continuam em falta aqui, crie na raiz do repositório um ficheiro vazio chamado .nojekyll e espere 1–2 minutos.");
    tips.push("Depois de corrigir, carregue em «Limpar a cache da app e recarregar».");
    $("help").replaceChildren(...tips.map((t) => el("li", { text: t }))); $("helpBox").classList.remove("hidden");
  }
  $("again").onclick = run;
  $("clean").onclick = async () => {
    try { (await navigator.serviceWorker.getRegistrations()).forEach((r) => r.unregister()); } catch (e) { /* sem SW */ }
    try { (await caches.keys()).forEach((k) => caches.delete(k)); } catch (e) { /* sem cache */ }
    location.reload();
  };
  run();
})();
