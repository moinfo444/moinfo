/* ===== بيانات المنصات (56+) ===== */
let PROVIDERS = {"chatgpt": {"title": "ChatGPT / OpenAI", "url": "https://chatgpt.com/", "type": "text", "icon": "🟩"}, "gemini": {"title": "Google Gemini (جمناي)", "url": "https://gemini.google.com/app", "type": "text", "icon": "🟢"}, "claude": {"title": "Anthropic Claude (كلود)", "url": "https://claude.ai/new", "type": "text", "icon": "🟣"}};

const DOMAIN_LABELS = {
  marketing: "تسويق وSEO",
  all: "جميع المجالات", graphics: "جرافيك وتصميم وطباعة", software: "برمجيات وتطوير تطبيقات",
  webdev: "عمل صفحات إنترنت وتطوير ويب", video: "إنتاج فيديو وصناعة محتوى", motion: "موشن جرافيك وأنيميشن",
  writing: "كتابة ومحتوى", data: "بيانات وتحليل", automation: "أتمتة ووكلاء", social: "نشر على منصات التواصل"
};

const DOMAIN_EN_LABELS = {
  all: "All Domains", graphics: "Graphic Design & Commercial Print", software: "Software & App Development",
  webdev: "Web Pages & Frontend Development", video: "Video Production & Content Creation", motion: "Motion Graphics & Animation",
  writing: "Writing & Editorial Content", data: "Data & Analytics", automation: "Automation & AI Agents", social: "Social Media Publishing"
};

const DOMAIN_QUERIES = {
  all: "claude code skill OR gemini cli skill OR opencode plugin mcp",
  graphics: "graphic design svg print skill claude gemini",
  software: "claude code skill gemini cli opencode software tool",
  webdev: "frontend web builder react html skill claude gemini",
  video: "remotion ffmpeg video skill claude gemini",
  motion: "manim motion graphics animation skill claude",
  writing: "writing assistant skill claude gemini",
  data: "data analysis python skill claude gemini",
  automation: "automation agent mcp skill opencode",
  social: "social media posting automation skill"
};

const ARABIC_TO_ENGLISH_PHRASES = [
  [/صمّم\s*بوستر\s*طباعة\s*\d+[×x*]\d+\s*سم\s*بدقة\s*\d+\s*DPI/gi, "Design a commercial print poster at specified DPI"],
  [/بوستر\s*طباعة\s*\d+\s*DPI/gi, "commercial print poster at specified DPI"],
  [/صفحة\s*ويب\s*متجاوبة/gi, "responsive web page"],
  [/سكربت\s*بايثون/gi, "Python script"],
  [/أتمتة/gi, "automation"],
  [/موشن\s*جرافيك/gi, "motion graphics"],
  [/فيديو/gi, "video"],
  [/تصميم/gi, "design"],
  [/طباعة/gi, "print"],
  [/برمجة/gi, "programming"],
  [/موقع|صفحة/gi, "web page"],
  [/تحليل\s*بيانات/gi, "data analysis"],
  [/مهارات|إضافات/gi, "skills and plugins"],
  [/نموذج\s*ثلاثي\s*الأبعاد|3D/gi, "3D model"],
  [/موسيقى|صوت/gi, "audio/music"],
  [/انشر|نشر/gi, "publish/post"],
  [/تويتر|تغريدة/gi, "Twitter/tweet"],
  [/لينكدإن/gi, "LinkedIn"]
];

const EMBEDDED_DEFAULT_PLUGINS = [
  {"name":"Model Context Protocol (MCP) Servers","repo":"https://github.com/modelcontextprotocol/servers","category":"software","domain_label":"برمجيات وتطوير تطبيقات","status":"مجاني ومفتوح المصدر ومختبر رسمياً","safety_note":"مستودع رسمي من منظومة MCP.","install_cmd":"npx -y @modelcontextprotocol/server-filesystem .","run_instruction":"Connect MCP servers in Claude Code / Gemini CLI settings.","favorite":true},
  {"name":"Gemini CLI","repo":"https://github.com/google-gemini/gemini-cli","category":"software","domain_label":"برمجيات وتطوير تطبيقات","status":"مجاني ومفتوح المصدر ومختبر رسمياً","safety_note":"عميل سطر أوامر من Google.","install_cmd":"npm install -g @google/gemini-cli","run_instruction":"Install skill into ~/.gemini/skills/","favorite":true},
  {"name":"Claude Code","repo":"https://github.com/anthropics/claude-code","category":"software","domain_label":"برمجيات وتطوير تطبيقات","status":"مفتوح المصدر ومختبر رسمياً","safety_note":"أداة برمجة وكيلة من Anthropic.","install_cmd":"npm install -g @anthropic-ai/claude-code","run_instruction":"Install skill into ~/.claude/skills/","favorite":true},
  {"name":"Anthropic Official Skills","repo":"https://github.com/anthropics/skills","category":"graphics","domain_label":"جرافيك وتصميم وطباعة","status":"مجاني ومفتوح المصدر ومختبر رسمياً","safety_note":"مهارات رسمية معيارية.","install_cmd":"git clone https://github.com/anthropics/skills.git ~/.claude/skills/official-skills","run_instruction":"Load SKILL.md guidelines for 300 DPI print layout.","favorite":true},
  {"name":"Rembg Local Background Remover","repo":"https://github.com/danielgatis/rembg","category":"graphics","domain_label":"جرافيك وتصميم وطباعة","status":"مجاني ومفتوح المصدر","safety_note":"أداة محلية لعزل الخلفيات.","install_cmd":"pip install \"rembg[cli]\"","run_instruction":"Run rembg i input.png output.png","favorite":false},
  {"name":"OpenCode","repo":"https://github.com/sst/opencode","category":"webdev","domain_label":"عمل صفحات إنترنت وتطوير ويب","status":"مجاني ومفتوح المصدر","safety_note":"بيئة تطوير وكيلة.","install_cmd":"npm install -g opencode-ai","run_instruction":"Sync skill into ~/.config/opencode/skills/","favorite":false},
  {"name":"FFmpeg","repo":"https://github.com/FFmpeg/FFmpeg","category":"video","domain_label":"إنتاج فيديو وصناعة محتوى","status":"مجاني ومفتوح المصدر","safety_note":"معيار عالمي لمعالجة الفيديو.","install_cmd":"winget install Gyan.FFmpeg","run_instruction":"Generate ffmpeg CLI commands.","favorite":false},
  {"name":"Manim","repo":"https://github.com/ManimCommunity/manim","category":"motion","domain_label":"موشن جرافيك وأنيميشن","status":"مجاني ومفتوح المصدر","safety_note":"مكتبة بايثون للرسوم المتحركة.","install_cmd":"pip install manim","run_instruction":"Write Python Manim Scene class.","favorite":false},
  {"name":"LangChain","repo":"https://github.com/langchain-ai/langchain","category":"automation","domain_label":"أتمتة ووكلاء","status":"مجاني ومفتوح المصدر","safety_note":"إطار بناء تطبيقات LLM.","install_cmd":"pip install langchain","run_instruction":"Build modular agent chains.","favorite":false},
  {"name":"n8n Workflow Automation","repo":"https://github.com/n8n-io/n8n","category":"automation","domain_label":"أتمتة ووكلاء","status":"مجاني ومفتوح المصدر","safety_note":"منصة أتمتة Workflows مفتوحة المصدر بديل Zapier.","install_cmd":"npx n8n","run_instruction":"Build visual workflows connecting AI models, APIs, and services.","favorite":true},
  {"name":"Activepieces","repo":"https://github.com/activepieces/activepieces","category":"automation","domain_label":"أتمتة ووكلاء","status":"مجاني ومفتوح المصدر","safety_note":"بديل مفتوح المصدر لـ Zapier و Make.","install_cmd":"docker run -p 8080:80 activepieces/activepieces","run_instruction":"Self-host automation platform with 200+ integrations.","favorite":false},
  {"name":"FlowiseAI","repo":"https://github.com/FlowiseAI/Flowise","category":"automation","domain_label":"أتمتة ووكلاء","status":"مجاني ومفتوح المصدر","safety_note":"بناء وكلاء LLM بواجهة سحب وإفلات.","install_cmd":"npx flowise start","run_instruction":"Build LLM flows visually using drag & drop interface.","favorite":false},
  {"name":"Langflow","repo":"https://github.com/langflow-ai/langflow","category":"automation","domain_label":"أتمتة ووكلاء","status":"مجاني ومفتوح المصدر","safety_note":"منصة أتمتة LangChain بصرية.","install_cmd":"pip install langflow && langflow run","run_instruction":"Build and experiment with LLM pipelines visually.","favorite":false},
  {"name":"Dify","repo":"https://github.com/langgenius/dify","category":"automation","domain_label":"أتمتة ووكلاء","status":"مجاني ومفتوح المصدر","safety_note":"منصة LLM التطبيقية مفتوحة المصدر.","install_cmd":"git clone https://github.com/langgenius/dify && cd dify/docker && docker compose up -d","run_instruction":"Build production-grade LLM apps and agents.","favorite":false},
  {"name":"Shoutrrr","repo":"https://github.com/containrrr/shoutrrr","category":"social","domain_label":"نشر على منصات التواصل","status":"مجاني ومفتوح المصدر","safety_note":"أداة إرسال إشعارات لأكثر من 20 منصة.","install_cmd":"docker run -d -p 8080:8080 --name shoutrrr containrrr/shoutrrr","run_instruction":"Send notifications to Twitter, Telegram, Discord, Slack, Email, and more using unified API.","favorite":true},
  {"name":"Amazon Q Developer","repo":"https://aws.amazon.com/q/developer/","category":"software","domain_label":"برمجيات وتطوير تطبيقات","status":"مجاني للاستخدام الشخصي","safety_note":"مساعد AWS للذكاء الاصطناعي التوليدي.","install_cmd":"aws configure","run_instruction":"Use Amazon Q for code generation, debugging, and AWS best practices.","favorite":false}
];

const STORAGE_KEYS = {
  plugins: "moinfo_plugins_v14",
  theme: "moinfo_theme",
  history: "moinfo_prompt_history_v2",
  linkedSkill: "moinfo_linked_skill_repo_v2",
  selectedProvider: "moinfo_selected_provider_v1",
  workflows: "moinfo_workflows_v1",
  shoutrrr: "moinfo_shoutrrr_config_v1",
  projects: "moinfo_projects_v1",
  customProviders: "moinfo_custom_providers_v1",
  aiEngine: "moinfo_ai_engine_v1"
};

let PLUGINS = [];
let DEFAULT_PLUGINS = [...EMBEDDED_DEFAULT_PLUGINS];
let PROMPT_HISTORY = [];
let PROJECTS = [];
let ATTACHMENTS = [];
let selectedSkillRepo = "";
let selectedProviderKey = "gemini";
let lastGeneratedPrompt = "";
let onlyFavorites = false;
let providerTypeFilter = "all";
let providerPlanFilter = "all";
const PROVIDER_PLANS = {
  free: new Set(["gemini","claude","chatgpt","deepseek","qwen","perplexity","grok","mistral","copilot","metaai","kimi","glm","huggingchat","opencode","stability","playground","civitai","seaart","haiper","meshy","gamma","trellis"]),
  limited: new Set(["together","openrouter","bedrock","amazonq","magnific","krea","flux","imagen","ideogram","runway","pika","luma","minimax","elevenlabs","suno","udio","meshy","tripo","rodin","csm","lumaGenie","recraft","clipdrop","firefly","leonardo"]),
  paid: new Set(["midjourney","nightcafe","tensor","veo","kling","heygen","synthesia","murf","playht","aiva"]),
  labels: { free: "مجاني بالكامل", limited: "مجاني محدود / توكنات", paid: "مدفوع / اشتراك" },
  classes: { free: "free", limited: "limited", paid: "paid" }
};
function getProviderPlan(k) {
  if (PROVIDER_PLANS.free.has(k)) return "free";
  if (PROVIDER_PLANS.limited.has(k)) return "limited";
  if (PROVIDER_PLANS.paid.has(k)) return "paid";
  return "limited";
}
let WORKFLOWS = [];
let currentEditingWorkflow = null;

const $ = (id) => document.getElementById(id);
const toast = (msg) => {
  const t = $("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2300);
};

function isSafeHttpUrl(raw) {
  return Boolean(window.SecurityCore && SecurityCore.isSafeHttpUrl(raw));
}

// ✅ دالة escapeHtml المصححة (الإصلاح الرئيسي!)
function escapeHtml(s) {
  return String(s || "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  }[c]));
}

function deriveInstallCommand(repo, name) {
  const cleanRepo = String(repo || "").trim();
  const slug = String(name || "custom-skill").toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "custom-skill";
  if (/github\.com\//i.test(cleanRepo)) {
    const gitUrl = cleanRepo.endsWith(".git") ? cleanRepo : `${cleanRepo}.git`;
    return `git clone ${gitUrl} ~/.claude/skills/${slug}`;
  }
  return `# Configure skill from: ${cleanRepo}`;
}

function normalizePluginRecord(item) {
  if (!item || typeof item !== "object") return null;
  const name = SecurityCore.text(item.name || "", 120);
  const repo = String(item.repo || "").trim();
  if (!name || !isSafeHttpUrl(repo)) return null;
  const cat = SecurityCore.text(item.category || "software", 40) || "software";
  const installCmd = SecurityCore.text(item.install_cmd || "", 1500) || deriveInstallCommand(repo, name);
  const runInst = SecurityCore.text(item.run_instruction || "", 1500) || `Apply the workflow of "${name}".`;
  return {
    name, repo, category: cat,
    domain_label: SecurityCore.text(item.domain_label || DOMAIN_LABELS[cat] || "برمجيات وتطوير تطبيقات", 100),
    status: SecurityCore.text(item.status || "مجاني ومفتوح", 120),
    safety_note: SecurityCore.text(item.safety_note || "", 500),
    install_cmd: installCmd,
    run_instruction: runInst,
    favorite: Boolean(item.favorite)
  };
}

function getLinkedSkill() {
  if (!selectedSkillRepo) return null;
  return PLUGINS.find(p => p.repo === selectedSkillRepo) || null;
}

function buildSkillExecutionCommand(skill) {
  if (!skill) return "";
  const slug = skill.name.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "linked-skill";
  return [
    `# === Auto-Install Skill: ${skill.name} ===`,
    skill.install_cmd,
    `mkdir -p ~/.claude/skills/${slug} ~/.gemini/skills/${slug}`
  ].join("\n");
}

function updateLinkedSkillSelector() {
  const sel = $("linkedSkillSelect");
  if (!sel) return;
  const dKey = ($("domainSelect") && $("domainSelect").value) || "all";
  const domainMatched = PLUGINS.filter(p => dKey === "all" || p.category === dKey);
  const ordered = [...domainMatched, ...PLUGINS.filter(p => !domainMatched.some(m => m.repo === p.repo))];
  const options = ['<option value="">— بدون ربط مهارة —</option>']
    .concat(ordered.map(p => {
      const prefix = (dKey !== "all" && p.category === dKey) ? "★ " : "";
      return `<option value="${escapeHtml(p.repo)}">${prefix}${escapeHtml(p.name)} [${escapeHtml(p.domain_label)}]</option>`;
    }));
  sel.innerHTML = options.join("");
  if (selectedSkillRepo && ordered.some(p => p.repo === selectedSkillRepo)) sel.value = selectedSkillRepo;
  else if (domainMatched.length) { selectedSkillRepo = domainMatched[0].repo; sel.value = selectedSkillRepo; }
  else if (ordered.length) { selectedSkillRepo = ordered[0].repo; sel.value = selectedSkillRepo; }
  else { selectedSkillRepo = ""; sel.value = ""; }
  renderLinkedSkillMeta();
}

function renderLinkedSkillMeta() {
  const info = $("linkedSkillInfo");
  if (!info) return;
  const skill = getLinkedSkill();
  if (!skill) { info.innerHTML = "لم يتم تحديد مهارة بعد."; return; }
  info.innerHTML = `المهارة: <strong>${escapeHtml(skill.name)}</strong> · الأمر: <code>${escapeHtml(skill.install_cmd)}</code>`;
}

function bindSkillByRepo(repo, switchToChat = true) {
  const target = PLUGINS.find(p => p.repo === repo);
  if (!target) return;
  selectedSkillRepo = target.repo;
  try { localStorage.setItem(STORAGE_KEYS.linkedSkill, selectedSkillRepo); } catch {}
  updateLinkedSkillSelector();
  renderPlugins();
  if (switchToChat) switchTab("chatTab");
  toast(`تم ربط: ${target.name}`);
}

function convertRequestToEnglish(rawText) {
  const trimmed = String(rawText || "").trim();
  if (!trimmed) return "Execute the task with high quality.";
  let converted = trimmed;
  for (const [rx, en] of ARABIC_TO_ENGLISH_PHRASES) converted = converted.replace(rx, en);
  const hasArabic = /[\u0600-\u06FF]/.test(converted);
  if (!hasArabic) return converted;
  const asciiParts = converted.match(/[A-Za-z0-9._:/+-]+(?:\s+[A-Za-z0-9._:/+-]+)*/g) || [];
  const extracted = asciiParts.join(" ").trim();
  return extracted ? `Fulfill the Arabic request accurately (${extracted}).` : "Fulfill the user's Arabic task request.";
}

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, idx)).toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

function formatTimeAgo(timestamp) {
  const now = Date.now();
  const diff = now - timestamp;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "الآن";
  if (mins < 60) return `منذ ${mins} دقيقة`;
  if (hours < 24) return `منذ ${hours} ساعة`;
  if (days < 7) return `منذ ${days} يوم`;
  return new Date(timestamp).toLocaleDateString("ar-EG");
}

async function handleFilesAdded(fileList, forceImageMode = false) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  const maxFiles = 10;
  const maxFileBytes = 20 * 1024 * 1024;
  const maxTotalBytes = 50 * 1024 * 1024;
  let added = 0;
  let totalBytes = ATTACHMENTS.reduce((sum, item) => sum + (Number(item.size) || 0), 0);
  for (const file of files) {
    if (ATTACHMENTS.length >= maxFiles) break;
    if (!file || !Number.isFinite(file.size) || file.size <= 0 || file.size > maxFileBytes) continue;
    if (totalBytes + file.size > maxTotalBytes) continue;
    const isImg = forceImageMode || /^image\//i.test(file.type || "");
    if (forceImageMode && !/^image\//i.test(file.type || "")) continue;
    const item = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${added}`,
      name: String(file.name || "مرفق").slice(0, 180), size: file.size,
      type: String(file.type || (isImg ? "image/*" : "application/octet-stream")).slice(0, 120),
      isImage: isImg, previewUrl: ""
    };
    if (isImg && typeof URL !== "undefined" && URL.createObjectURL) {
      try { item.previewUrl = URL.createObjectURL(file); } catch {}
    }
    ATTACHMENTS.push(item);
    totalBytes += file.size;
    added++;
  }
  renderAttachments();
  if (added) toast(`تمت إضافة ${added} مرفق. الملفات لا تُرفع إلى المنصة الأخرى تلقائياً.`);
  else toast("لم تتم إضافة ملفات: تحقق من الحد الأقصى 10 ملفات، و20 MB للملف، و50 MB للإجمالي.");
}

function renderAttachments() {
  const box = $("attachmentsPreview");
  if (!box) return;
  if (!ATTACHMENTS.length) { box.innerHTML = '<div class="muted-sm">لا توجد مرفقات.</div>'; return; }
  box.innerHTML = ATTACHMENTS.map(att => `<div class="attach-chip"> ${att.isImage && att.previewUrl ? `<img src="${escapeHtml(att.previewUrl)}" alt="${escapeHtml(att.name)}" />` : `<span>${att.isImage ? "🖼️" : "📎"}</span>`} <div> <div><strong>${escapeHtml(att.name)}</strong></div> <div class="muted-sm">${escapeHtml(formatBytes(att.size))} · ${escapeHtml(att.type)}</div> </div> <button type="button" class="attach-remove" data-att-id="${escapeHtml(att.id)}">✕</button> </div>`).join("");
  box.querySelectorAll(".attach-remove").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = ATTACHMENTS.find(a => a.id === btn.dataset.attId);
      if (target && target.previewUrl && typeof URL !== "undefined" && URL.revokeObjectURL) {
        try { URL.revokeObjectURL(target.previewUrl); } catch {}
      }
      ATTACHMENTS = ATTACHMENTS.filter(a => a.id !== btn.dataset.attId);
      renderAttachments();
      toast("تمت إزالة المرفق");
    });
  });
}

function clearAllAttachments() {
  ATTACHMENTS.forEach(a => {
    if (a.previewUrl && typeof URL !== "undefined" && URL.revokeObjectURL) {
      try { URL.revokeObjectURL(a.previewUrl); } catch {}
    }
  });
  ATTACHMENTS = [];
  if ($("extraTextInput")) $("extraTextInput").value = "";
  renderAttachments();
  toast("تم مسح المرفقات");
}

function buildFullPromptText() {
  const provider = PROVIDERS[selectedProviderKey] || PROVIDERS.gemini || Object.values(PROVIDERS)[0];
  const dKey = ($("domainSelect") && $("domainSelect").value) || "all";
  const rawTask = (($("taskInput") && $("taskInput").value) || "").trim();
  const lang = getPromptLang();
  const shouldBind = $("autoBindSkillCheck") ? $("autoBindSkillCheck").checked : true;
  const linkedSkill = shouldBind ? getLinkedSkill() : null;
  const domainLabel = lang === "en" ? (dKey === "all" ? "General" : dKey) : ((DOMAIN_LABELS && DOMAIN_LABELS[dKey]) || "عام");
  const slashCmds = window.SlashCommands ? window.SlashCommands.getAll() : [];
  const slashMode = window.SlashCommands ? window.SlashCommands.getMode() : "expanded";
  const text = PromptCore.build({
    lang, dialect: getPromptDialect(), task: rawTask, extra: $("extraTextInput") ? $("extraTextInput").value : "",
    platform: provider.title, domain: domainLabel, skill: linkedSkill,
    attachments: ATTACHMENTS.map(a => `${a.name} (${a.isImage ? "image" : "file"}, ${formatBytes(a.size)})`),
    commands: slashCmds, commandMode: slashMode
  });
  return { rawTask, provider, linkedSkill, text };
}

async function generateAndDispatchPrompt() {
  const task = ($("taskInput")?.value || "").trim();
  const extra = ($("extraTextInput")?.value || "").trim();
  if (!task && !extra && !ATTACHMENTS.length) {
    toast("اكتب المهمة أولاً");
    $("taskInput")?.focus();
    const notice = $("dispatchNotice");
    if (notice) notice.textContent = "⚠️ لم يتم التوليد: اكتب المهمة أو أضف سياقاً/مرفقاً أولاً.";
    return null;
  }
  const built = buildFullPromptText();
  lastGeneratedPrompt = built.text;
  const _po=$("promptOutput"); if(_po) _po.textContent = built.text;
  const copied = await copyTextToClipboard(built.text);
  if (built.rawTask) {
    PROMPT_HISTORY = [built.rawTask, ...PROMPT_HISTORY.filter(x => x !== built.rawTask)].slice(0, 8);
    try { localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(PROMPT_HISTORY)); } catch {}
    renderHistory();
  }
  const notice = $("dispatchNotice");
  if (notice) notice.textContent = copied
    ? `✅ تم توليد البرومت ونسخه (${new Date().toLocaleTimeString('ar-EG')}). الخطوة التالية: اضغط "فتح المنصة" ثم الصق البرومت داخل ${built.provider.title}.${ATTACHMENTS.some(a => a.isImage) ? " وأعد رفع الصورة هناك." : ""}`
    : `✅ تم توليد البرومت (${new Date().toLocaleTimeString('ar-EG')}) لكن تعذر النسخ تلقائياً. انسخه يدوياً ثم افتح ${built.provider.title}.`;
  const _po2=$("promptOutput"); if(_po2) _po2.scrollIntoView({ behavior: "smooth", block: "nearest" });
  toast(copied ? "تم توليد البرومت ونسخه" : "تم توليد البرومت (انسخه يدوياً)");
  return built;
}

async function copyTextToClipboard(text) {
  if (!text) return false;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
  }
  try {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(helper);
    return Boolean(ok);
  } catch { return false; }
}

function downloadSkillInstallerBat(skill) {
  const target = skill || getLinkedSkill();
  if (!target) { toast("اختر مهارة أولاً"); return; }
  const slug = target.name.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "linked-skill";
  const commandContent = `# أمر تثبيت مقترح — راجعه قبل التنفيذ\n# المهارة: ${target.name}\n# المصدر: ${target.repo}\n\n${target.install_cmd}\n`;
  const blob = new Blob([commandContent], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `install_${slug}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`تم تحميل أمر المراجعة: install_${slug}.txt`);
}

async function autoInstallSkill(skill) {
  const target = skill || getLinkedSkill();
  if (!target) { toast("اختر مهارة أولاً"); return; }
  openSkillInstallWizard(target.repo);
}

function loadProjects() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.projects) || "[]");
    PROJECTS = Array.isArray(raw) ? raw.filter(p => p && p.id && p.name) : [];
  } catch { PROJECTS = []; }
}
function persistProjects() {
  try { localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(PROJECTS.slice(0, 30))); } catch {}
}
function formatProjectDate(ts) {
  try { return new Date(ts).toLocaleString("ar-EG", { dateStyle: "short", timeStyle: "short" }); } catch { return ""; }
}
function getCurrentProjectSnapshot(name) {
  const built = buildFullPromptText();
  return {
    id: `prj_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,
    name: name || (built.rawTask || "مشروع بدون اسم").slice(0, 60),
    createdAt: Date.now(), updatedAt: Date.now(), status: "محفوظ محلياً",
    provider: selectedProviderKey,
    domain: $("domainSelect") ? $("domainSelect").value : "all",
    task: $("taskInput") ? $("taskInput").value : "",
    extraText: $("extraTextInput") ? $("extraTextInput").value : "",
    prompt: $("promptOutput")?.textContent || built.text || "",
    linkedSkill: selectedSkillRepo || "",
    attachments: ATTACHMENTS.map(a => ({ name: a.name, type: a.type, size: a.size, isImage: !!a.isImage }))
  };
}
function saveCurrentAsProject() {
  const task = ($("taskInput")?.value || "").trim();
  const prompt = ($("promptOutput")?.textContent || "").trim();
  if (!task && !prompt && !ATTACHMENTS.length) { toast("اكتب مهمة أو ولّد برومتاً أولاً"); return; }
  const defaultName = (task || prompt || "مشروع جديد").replace(/\s+/g, " ").slice(0, 50);
  const name = window.prompt("اسم المشروع:", defaultName);
  if (name === null) return;
  const project = getCurrentProjectSnapshot(name.trim() || defaultName);
  PROJECTS = [project, ...PROJECTS].slice(0, 30);
  persistProjects(); renderProjects(); toast("تم حفظ المشروع محلياً");
}
function renderProjects() {
  const box = $("savedProjectsList");
  if (!box) return;
  if (!PROJECTS.length) { box.innerHTML = '<div class="muted-sm">لا توجد طلبات محفوظة بعد.</div>'; return; }
  box.innerHTML = PROJECTS.map(p => {
    const meta = `${formatProjectDate(p.updatedAt || p.createdAt)} · ${(p.attachments||[]).length} مرفق · ${escapeHtml((PROVIDERS[p.provider] && PROVIDERS[p.provider].title) || p.provider || "منصة")}`;
    return `<div class="saved-project-item">
      <div class="saved-project-main">
        <div class="saved-project-title">${escapeHtml(p.name || "طلب بدون اسم")}</div>
        <div class="saved-project-meta"><span class="project-status ${escapeHtml(p.status || '')}">${escapeHtml(p.status || "محفوظ")}</span> ${meta}</div>
      </div>
      <div class="saved-project-actions">
        <button class="secondary" data-project-action="open" data-project-id="${escapeHtml(p.id)}">فتح</button>
        <button class="secondary" data-project-action="rename" data-project-id="${escapeHtml(p.id)}">تسمية</button>
        <button class="danger" data-project-action="delete" data-project-id="${escapeHtml(p.id)}">حذف</button>
      </div>
    </div>`;
  }).join("");
  box.querySelectorAll("[data-project-action]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.projectId;
      const action = btn.dataset.projectAction;
      const project = PROJECTS.find(x => x.id === id);
      if (!project) return;
      if (action === "open") {
        const taskEl=$("taskInput"); if (taskEl) taskEl.value = project.task || "";
        const extraEl=$("extraTextInput"); if (extraEl) extraEl.value = project.extraText || "";
        const outEl=$("promptOutput"); if (outEl) outEl.textContent = project.prompt || "";
        const dEl=$("domainSelect"); if (dEl && project.domain) dEl.value = project.domain;
        if (project.provider && PROVIDERS[project.provider]) { const ps=$("providerSelect"); if (ps) ps.value = project.provider; selectedProviderKey = project.provider; try { localStorage.setItem(STORAGE_KEYS.selectedProvider, selectedProviderKey); } catch {} }
        if (project.linkedSkill) { selectedSkillRepo = project.linkedSkill; try { localStorage.setItem(STORAGE_KEYS.linkedSkill, selectedSkillRepo); } catch {} try { updateLinkedSkillSelector(); } catch(e){} }
        // ملفات المستخدم لا تُحفظ داخل المشروع؛ نظّف معاينات المرفقات دون مسح النص الإضافي المستعاد.
        ATTACHMENTS.forEach(a => { try { if (a.previewUrl) URL.revokeObjectURL(a.previewUrl); } catch {} });
        ATTACHMENTS = [];
        renderAttachments();
        const needsReattach = Array.isArray(project.attachments) && project.attachments.length > 0;
        toast(needsReattach ? `تم فتح الطلب. أعد إرفاق ${project.attachments.length} ملفاً؛ الملفات الأصلية لم تُحفظ.` : "تم فتح الطلب");
        try { switchTab("chatTab"); } catch(e){}
      } else if (action === "rename") {
        const name = window.prompt("اسم الطلب:", project.name || ""); if (name === null) return;
        project.name = name.trim() || project.name || "طلب بدون اسم"; project.updatedAt = Date.now(); persistProjects(); renderProjects(); toast("تم تحديث الاسم");
      } else if (action === "delete") {
        if (!confirm("حذف هذا الطلب؟")) return; PROJECTS = PROJECTS.filter(x => x.id !== id); persistProjects(); renderProjects(); toast("تم الحذف");
      }
    });
  });
}
function renderHistory() {
  const box = $("historyList");
  if (!box) return;
  if (!PROMPT_HISTORY.length) { box.innerHTML = '<div class="muted-sm">لا يوجد سجل بعد.</div>'; return; }
  box.innerHTML = PROMPT_HISTORY.map((item, idx) => `<button type="button" class="history-item" data-idx="${idx}">${escapeHtml(item)}</button>`).join("");
  box.querySelectorAll(".history-item").forEach(btn => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.idx);
      if (!Number.isNaN(i) && PROMPT_HISTORY[i]) { const t=$("taskInput"); if(t) t.value = PROMPT_HISTORY[i]; toast("تم الاسترجاع"); }
    });
  });
}

function buildSummaryText(dKey, newlyAdded, totalMatched) {
  const domainAr = DOMAIN_LABELS[dKey] || DOMAIN_LABELS.all;
  const linked = getLinkedSkill();
  const topNames = (newlyAdded.length ? newlyAdded : PLUGINS.filter(p => dKey === "all" || p.category === dKey).slice(0, 4)).slice(0, 4).map(p => `- ${p.name}`);
  return [`المجال: ${domainAr}`, `المهارة: ${linked ? linked.name : "تلقائي"}`, `الإجمالي: ${PLUGINS.length}`, ...topNames].join("\n");
}

async function runAutoPluginUpdate(showToast) {
  const dKey = ($("domainSelect") && $("domainSelect").value) || "all";
  const q = encodeURIComponent(DOMAIN_QUERIES[dKey] || DOMAIN_QUERIES.all);
  const newlyAdded = [];
  let totalMatched = 0;
  try {
    const resp = await fetch(`https://api.github.com/search/repositories?q=${q}&sort=updated&per_page=6`);
    if (resp.ok) {
      const data = await resp.json();
      const repos = Array.isArray(data.items) ? data.items : [];
      totalMatched = repos.length;
      const existingUrls = new Set(PLUGINS.map(x => x.repo));
      for (const r of repos) {
        const entry = normalizePluginRecord({ name: r.full_name, repo: r.html_url, category: dKey === "all" ? "software" : dKey, domain_label: DOMAIN_LABELS[dKey] || "برمجيات", status: `مفتوح المصدر (★ ${r.stargazers_count || 0})`, safety_note: r.description || "مستودع مفتوح.", favorite: false });
        if (entry && !existingUrls.has(entry.repo)) { PLUGINS.unshift(entry); existingUrls.add(entry.repo); newlyAdded.push(entry); }
      }
    }
  } catch {}
  updateLinkedSkillSelector();
  { const _tab=$("tabAddedSkillBox"); if(_tab) _tab.value = buildSummaryText(dKey, newlyAdded, totalMatched); }
  persistPlugins();
  renderPlugins();
  if (showToast) toast("تم التحديث");
}

function renderPlugins() {
  const dKey = ($("domainSelect") && $("domainSelect").value) || "all";
  const q = ((($("searchPlugin")||{}).value) || "").trim().toLowerCase();
  const sort = (($("sortPlugin")||{}).value) || "name";
  let filtered = PLUGINS.filter(item => {
    const matchDomain = (dKey === "all") || (item.category === dKey);
    const matchFav = !onlyFavorites || Boolean(item.favorite);
    const matchSearch = !q || JSON.stringify(item).toLowerCase().includes(q);
    return matchDomain && matchFav && matchSearch;
  });
  if (sort === "name") filtered.sort((a, b) => a.name.localeCompare(b.name, "ar"));
  else if (sort === "category") filtered.sort((a, b) => (a.domain_label || "").localeCompare(b.domain_label || "", "ar"));

  const setT=(id,v)=>{const el=$(id); if(el) el.textContent=String(v);};
  setT("pluginsCount", filtered.length);
  setT("statTotal", PLUGINS.length);
  setT("statSafe", PLUGINS.filter(p => /رسمي|مختبر/i.test(p.status || "")).length);
  setT("statOpen", PLUGINS.filter(p => /مفتوح/i.test(p.status || "")).length);
  setT("statFavs", PLUGINS.filter(p => Boolean(p.favorite)).length);
  setT("statDomains", new Set(PLUGINS.map(p => p.category)).size);
  const grid = $("pluginsGrid");
  if (!grid) return;
  if (!filtered.length) { grid.innerHTML = '<div class="muted-sm">لا توجد عناصر.</div>'; return; }
  grid.innerHTML = filtered.map(item => {
    const isLinked = item.repo === selectedSkillRepo;
    return `<div class="plugin-card ${isLinked ? "linked-active" : ""}"> <div> <div class="card-top-row"> <div> <span class="tag">${escapeHtml(item.domain_label)}</span> <span class="tag safe">${escapeHtml(item.status)}</span> </div> <button type="button" class="fav-btn ${item.favorite ? "active" : ""}" data-fav="${escapeHtml(item.repo)}">★</button> </div> <h3 style="margin:10px 0 6px;">${escapeHtml(item.name)}</h3> <p style="margin:0 0 8px; font-size:12.5px; opacity:.85;">${escapeHtml(item.safety_note)}</p> <div class="card-cmd-preview">${escapeHtml(item.install_cmd)}</div> </div> <div class="card-actions-bar"> <button type="button" class="success mini-action-btn" data-bind-repo="${escapeHtml(item.repo)}">${isLinked ? "✓ مربوطة" : "🔗 ربط"}</button> <button type="button" class="warn mini-action-btn" data-auto-install="${escapeHtml(item.repo)}">📥 تثبيت/استخدام</button> </div> <div class="card-footer"> <a href="${escapeHtml(item.repo)}" target="_blank" rel="noopener noreferrer">فتح ↗</a> <button type="button" class="del-btn" data-del="${escapeHtml(item.repo)}">حذف</button> </div> </div>`;
  }).join("");

  grid.querySelectorAll("[data-bind-repo]").forEach(btn => btn.addEventListener("click", () => bindSkillByRepo(btn.dataset.bindRepo, true)));
  grid.querySelectorAll("[data-auto-install]").forEach(btn => btn.addEventListener("click", () => { const t = PLUGINS.find(p => p.repo === btn.dataset.autoInstall); if (t) { bindSkillByRepo(t.repo, false); openSkillInstallWizard(t.repo); } }));
  grid.querySelectorAll(".fav-btn").forEach(btn => btn.addEventListener("click", () => { const t = PLUGINS.find(p => p.repo === btn.dataset.fav); if (t) { t.favorite = !t.favorite; persistPlugins(); renderPlugins(); } }));
  grid.querySelectorAll(".del-btn").forEach(btn => btn.addEventListener("click", () => { PLUGINS = PLUGINS.filter(p => p.repo !== btn.dataset.del); if (selectedSkillRepo === btn.dataset.del) selectedSkillRepo = ""; persistPlugins(); updateLinkedSkillSelector(); renderPlugins(); toast("تم الحذف"); }));
}

function persistPlugins() { try { localStorage.setItem(STORAGE_KEYS.plugins, JSON.stringify(PLUGINS)); } catch {} }

function saveNewPlugin() {
  const name = (($("newName")||{}).value||"").trim();
  const repo = (($("newRepo")||{}).value||"").trim();
  if (!name || !repo) { toast("الاسم والرابط مطلوبان"); return; }
  if (!isSafeHttpUrl(repo)) { toast("يجب أن يبدأ الرابط بـ https://"); return; }
  const cat = (($("newCategory")||{}).value) || "software";
  const entry = normalizePluginRecord({ name, repo, category: cat, domain_label: DOMAIN_LABELS[cat] || "برمجيات", install_cmd: $("newInstallCmd").value.trim(), status: $("newStatus").value.trim() || "مضاف يدوياً", safety_note: $("newSafety").value.trim() || "أضيف يدوياً.", favorite: false });
  if (!entry) { toast("تعذر الحفظ"); return; }
  PLUGINS.unshift(entry);
  selectedSkillRepo = entry.repo;
  persistPlugins();
  updateLinkedSkillSelector();
  renderPlugins();
  const _am=$("addModal"); if(_am) _am.classList.remove("open");
  ["newName", "newRepo", "newInstallCmd", "newStatus", "newSafety"].forEach(id => $(id).value = "");
  toast("تمت الإضافة");
}

function exportPlugins() {
  const blob = new Blob([JSON.stringify(PLUGINS, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `plugins_${Date.now()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("تم التصدير");
}

function importPlugins(ev) {
  const file = ev?.target?.files?.[0];
  if (!file) return;
  if (file.size > 1024 * 1024) { toast("حجم ملف الإضافات يتجاوز 1 MB"); ev.target.value = ""; return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const arr = JSON.parse(e.target.result);
      if (!Array.isArray(arr)) throw new Error("صيغة غير صالحة");
      const existing = new Set(PLUGINS.map(p => p.repo));
      let added = 0;
      arr.slice(0, 300).forEach(raw => { const p = normalizePluginRecord(raw); if (p && !existing.has(p.repo)) { PLUGINS.push(p); existing.add(p.repo); added++; } });
      persistPlugins();
      updateLinkedSkillSelector();
      renderPlugins();
      toast(`تم استيراد ${added} إضافة`);
    } catch { toast("ملف غير صالح"); }
  };
  reader.onerror = () => toast("تعذر قراءة ملف الإضافات");
  reader.readAsText(file);
  ev.target.value = "";
}





function renderProviders() {
  const TYPE_TAG_CLASS = { text: "txt", image: "img", video: "vid", audio: "aud", "3d": "thr", aws: "aws" };
  const TYPE_LABELS = { text: "?? ????", image: "?? ???", video: "?? ?????", audio: "?? ???", "3d": "?? 3D", aws: "?? AWS" };
  const search = ((($("providerSearch")||{}).value) || "").trim().toLowerCase();

  const matches = (k, p) => {
    if (providerTypeFilter !== "all" && p.type !== providerTypeFilter) return false;
    if (providerPlanFilter !== "all" && getProviderPlan(k) !== providerPlanFilter) return false;
    if (search && !(`${p.title} ${k}`.toLowerCase().includes(search))) return false;
    return true;
  };

  const cardHtml = ([k, p]) => {
    const isSelected = k === selectedProviderKey;
    const plan = getProviderPlan(k);
    const tagClass = TYPE_TAG_CLASS[p.type] || "txt";
    return `<div class="provider-card ${isSelected ? "selected" : ""}" data-pkey="${escapeHtml(k)}"><div class="provider-card-head"><span class="ptype-tag ${tagClass}">${TYPE_LABELS[p.type] || ""}</span><span class="plan-badge ${PROVIDER_PLANS.classes[plan]}">${PROVIDER_PLANS.labels[plan]}</span></div><h4>${escapeHtml(p.icon)} ${escapeHtml(p.title)}</h4><small>${escapeHtml(p.url)}</small><div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button class="mini-action-btn ${isSelected ? "success" : "secondary"}" data-open="${escapeHtml(k)}">${isSelected ? "? ??????" : "??? ?"}</button></div></div>`;
  };

  const wire = (grid) => {
    grid.querySelectorAll(".provider-card").forEach(card => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        selectedProviderKey = card.dataset.pkey;
        try { localStorage.setItem(STORAGE_KEYS.selectedProvider, selectedProviderKey); } catch {}
        renderProviders();
        toast(`?? ??????: ${PROVIDERS[selectedProviderKey].title}`);
      });
    });
    grid.querySelectorAll("[data-open]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const k = btn.dataset.open;
        selectedProviderKey = k;
        try { localStorage.setItem(STORAGE_KEYS.selectedProvider, k); } catch {}
        renderProviders();
        const p = PROVIDERS[k];
        if (p && p.url) window.open(p.url, "_blank", "noopener,noreferrer");
      });
    });
  };

  const legacy = $("providerGrid");
  const entries = Object.entries(PROVIDERS).filter(([k, p]) => matches(k, p));
  const groupedMode = !!$("providerGridFree");

  if (groupedMode) {
    ["free","limited","paid"].forEach(plan => {
      const wrap = document.querySelector('.provider-group[data-plan-group="'+plan+'"]');
      const grid = $("providerGrid" + plan.charAt(0).toUpperCase() + plan.slice(1));
      const list = entries.filter(([k]) => getProviderPlan(k) === plan);
      if (wrap) wrap.hidden = providerPlanFilter !== "all" && providerPlanFilter !== plan;
      if (grid) { grid.innerHTML = list.length ? list.map(cardHtml).join("") : '<div class="muted-sm">?? ???? ????? ?????? ?? ??? ?????.</div>'; wire(grid); }
    });
    if (legacy) legacy.hidden = true;
    return;
  }

  if (legacy) {
    legacy.hidden = false;
    if (!entries.length) legacy.innerHTML = '<div class="muted-sm">?? ???? ????? ??????.</div>';
    else { legacy.innerHTML = entries.map(cardHtml).join(""); wire(legacy); }
  }
}
async function findSkillFromGitHub(taskOverride = "") {
  const task = String(taskOverride || $("taskInput")?.value || "").trim();
  if (!task) { toast("اكتب أمراً أولاً"); return false; }

  const resultsBox = $("findSkillResults");
  resultsBox.innerHTML = '<p class="muted-sm">⏳ جاري البحث في GitHub...</p>';

  const keywords = extractKeywords(task);
  const query = encodeURIComponent(keywords.join(" ") + " skill claude gemini");

  try {
    const res = await fetch(`https://api.github.com/search/repositories?q=${query}&sort=stars&order=desc&per_page=5`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const repos = Array.isArray(data.items) ? data.items.slice(0, 3) : [];

    if (!repos.length) {
      resultsBox.innerHTML = '<p class="muted-sm">لم يتم العثور على مهارات مناسبة.</p>';
      return false;
    }

    resultsBox.innerHTML = repos.map(repo => {
      const safeStars = Math.max(0, Number(repo.stargazers_count) || 0);
      const entry = normalizePluginRecord({
        name: repo.full_name,
        repo: repo.html_url,
        category: "software",
        domain_label: "برمجيات وتطوير تطبيقات",
        status: `مفتوح المصدر (★ ${safeStars})`,
        safety_note: repo.description || "مستودع مفتوح.",
        favorite: false
      });
      if (!entry) return "";
      return `<div class="find-skill-item">
        <div class="find-skill-info">
          <strong>${escapeHtml(entry.name)}</strong>
          <small>${escapeHtml(entry.safety_note)}</small>
        </div>
        <div class="find-skill-stars">⭐ ${safeStars}</div>
        <button type="button" class="success mini-action-btn" data-find-bind="${escapeHtml(entry.repo)}">🔗 ربط</button>
      </div>`;
    }).join("");
    resultsBox.querySelectorAll("[data-find-bind]").forEach(btn => btn.addEventListener("click", () => bindSkillByRepo(btn.dataset.findBind, true)));
    toast("✅ تم العثور على أفضل المهارات");
    return repos.length > 0;
  } catch (e) {
    resultsBox.innerHTML = `<p class="muted-sm">❌ خطأ: ${escapeHtml(e.message)}</p>`;
    return false;
  }
}


function extractKeywords(text) {
  const stopWords = ["صمّم", "اعمل", "أنشئ", "حوّل", "ولّد", "اكتب", "لي", "هذا", "هذه", "ذلك", "تلك", "على", "إلى", "من", "في", "مع", "عن", "عند", "إذا", "ثم", "أو", "و", "لا", "لم", "لن", "كان", "يكون", "هو", "هي", "هم", "أنا", "نحن", "أنت", "أنتم"];
  const words = text.split(/\s+/).filter(w => w.length > 2 && !stopWords.includes(w));
  return words.slice(0, 5);
}

/* ===== نظام الأتمتة والـ Workflows ===== */
const NODE_TYPES = {
  trigger_manual: { icon: "🔔", label: "Trigger يدوي", color: "#38bdf8" },
  trigger_daily: { icon: "⏰", label: "وقت مرجعي (لا ينشئ جدولة)", color: "#a78bfa" },
  generate_prompt: { icon: "📝", label: "توليد البرومت", color: "#10b981" },
  fetch_github: { icon: "🔍", label: "جلب GitHub", color: "#f59e0b" },
  find_skill: { icon: "🔍", label: "Find Skill AI", color: "#a78bfa" },
  send_to_provider: { icon: "🌐", label: "فتح منصة AI ونسخ البرومت (يدوي)", color: "#ef4444" },
  shoutrrr_notify: { icon: "📢", label: "Shoutrrr (يتطلب خادماً) ", color: "#fb923c" },
  notify: { icon: "🔔", label: "إشعار داخل الصفحة فقط", color: "#7dd3fc" }
};

function loadWorkflows() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.workflows);
    const parsed = saved ? JSON.parse(saved) : [];
    const ids = new Set();
    const rawList = Array.isArray(parsed) ? parsed.slice(0, 100) : [];
    WORKFLOWS = rawList.map((wf, index) => SecurityCore.normalizeWorkflow(wf, {
      providerKeys: Object.keys(PROVIDERS), existingIds: ids, index
    })).filter(Boolean);
    WORKFLOWS.forEach(wf => ids.add(wf.id));
    if (saved) localStorage.setItem(STORAGE_KEYS.workflows, JSON.stringify(WORKFLOWS));
  } catch { WORKFLOWS = []; }
}

function saveWorkflows() {
  try { localStorage.setItem(STORAGE_KEYS.workflows, JSON.stringify(WORKFLOWS)); } catch {}
}

function exportWorkflows() {
  if (!WORKFLOWS.length) { toast("لا توجد Workflows لتصديرها"); return; }
  const blob = new Blob([JSON.stringify(WORKFLOWS, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `workflows_${Date.now()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`تم تصدير ${WORKFLOWS.length} Workflow`);
}

function importWorkflows(ev) {
  const file = ev?.target?.files?.[0];
  if (!file) return;
  if (file.size > 1024 * 1024) { toast("حجم ملف Workflows يتجاوز 1 MB"); ev.target.value = ""; return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const arr = JSON.parse(e.target.result);
      if (!Array.isArray(arr)) throw new Error("صيغة غير صالحة");
      if (arr.length > 100) throw new Error("عدد Workflows يتجاوز 100");
      const existingIds = new Set(WORKFLOWS.map(w => w.id));
      let added = 0;
      arr.forEach((raw, index) => {
        const normalized = SecurityCore.normalizeWorkflow(raw, {
          providerKeys: Object.keys(PROVIDERS), existingIds, index
        });
        if (!normalized) return;
        existingIds.add(normalized.id);
        WORKFLOWS.unshift(normalized);
        added++;
      });
      WORKFLOWS = WORKFLOWS.slice(0, 100);
      saveWorkflows();
      renderWorkflows();
      toast(`تم استيراد ${added} Workflow بعد التحقق من العقد والإعدادات`);
    } catch (error) {
      toast(error?.message === "عدد Workflows يتجاوز 100" ? error.message : "ملف Workflows غير صالح");
    }
  };
  reader.onerror = () => toast("تعذر قراءة ملف Workflows");
  reader.readAsText(file);
  ev.target.value = "";
}

function renderWorkflows() {
  const list = $("workflowsList");
  if (!list) return;

  if (!WORKFLOWS.length) {
    list.innerHTML = `<div class="empty-state"><div style="font-size:48px">⚡</div><h4>لا توجد Workflows بعد</h4><p>أنشئ أول Workflow لبدء أتمتة مهامك</p></div>`;
    return;
  }

  list.innerHTML = WORKFLOWS.map(wf => {
    const nodesPreview = (wf.nodes || []).slice(0, 5).map(n => {
      const nt = NODE_TYPES[n.type];
      return `<span class="node-preview-chip">${nt ? nt.icon : "⚙️"} ${escapeHtml(nt ? nt.label : n.type)}</span>`;
    }).join("");

    return `
      <div class="workflow-card">
        <div>
          <h4>${escapeHtml(wf.name || "بدون اسم")}</h4>
          <p>${escapeHtml(wf.description || "بدون وصف")}</p>
          <div class="workflow-nodes-preview">${nodesPreview || '<span class="muted-sm">لا توجد عقد</span>'}</div>
        </div>
        <div class="workflow-card-actions">
          <button type="button" class="success mini-action-btn" data-wf-action="edit" data-wf-id="${escapeHtml(wf.id)}">✏️ تعديل</button>
          <button type="button" class="warn mini-action-btn" data-wf-action="run" data-wf-id="${escapeHtml(wf.id)}">▶️ تشغيل</button>
          <button type="button" class="secondary mini-action-btn" data-wf-action="duplicate" data-wf-id="${escapeHtml(wf.id)}">📋 نسخ</button>
          <button type="button" class="danger mini-action-btn" data-wf-action="delete" data-wf-id="${escapeHtml(wf.id)}">🗑️ حذف</button>
        </div>
      </div>
    `;
  }).join("");
  list.querySelectorAll("[data-wf-action]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.wfId;
      const action = btn.dataset.wfAction;
      if (action === "edit") editWorkflow(id);
      else if (action === "run") runWorkflowById(id);
      else if (action === "duplicate") duplicateWorkflow(id);
      else if (action === "delete") deleteWorkflow(id);
    });
  });
}

function createNewWorkflow() {
  if (WORKFLOWS.length >= 100) { toast("وصلت إلى الحد الأقصى: 100 Workflow"); return; }
  const wf = {
    id: `wf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: "Workflow جديد",
    description: "",
    nodes: [
      { id: `n_${Date.now()}`, type: "trigger_manual", config: {}, label: "Trigger يدوي" }
    ],
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  WORKFLOWS.push(wf);
  saveWorkflows();
  editWorkflow(wf.id);
}


function runWorkflow(id){ return runWorkflowById(id); }
function deleteWorkflow(id){ if(!confirm('حذف هذا الـ Workflow؟')) return; WORKFLOWS = WORKFLOWS.filter(w=>w.id!==id); saveWorkflows(); renderWorkflows(); toast('تم الحذف'); }
function duplicateWorkflow(id){ const wf = WORKFLOWS.find(w=>w.id===id); if(!wf) return; const copy = JSON.parse(JSON.stringify(wf)); copy.id = 'wf_' + Date.now() + '_' + Math.random().toString(36).slice(2,8); copy.name = (wf.name||'Workflow') + ' (نسخة)'; copy.updatedAt = Date.now(); WORKFLOWS.unshift(copy); saveWorkflows(); renderWorkflows(); toast('تم النسخ'); }
function editWorkflow(id) {
  const wf = WORKFLOWS.find(w => w.id === id);
  if (!wf) return;
  currentEditingWorkflow = wf;
  const _wt=$("workflowTitle"); if(_wt) _wt.textContent = `تحرير: ${wf.name}`;
  const _wn=$("workflowName"); if(_wn) _wn.value = wf.name;
  const _wd=$("workflowDesc"); if(_wd) _wd.value = wf.description || "";
  const _we=$("workflowEditor"); if(_we) _we.style.display = "block";
  renderNodes();
}

function renderNodes() {
  const list = $("nodesList");
  if (!list || !currentEditingWorkflow) return;

  if (!currentEditingWorkflow.nodes.length) {
    list.innerHTML = '<div class="muted-sm">لا توجد عقد. أضف عقدة من الأسفل.</div>';
    return;
  }

  list.innerHTML = currentEditingWorkflow.nodes.map((node, idx) => {
    const nt = NODE_TYPES[node.type] || { icon: "⚙️", label: node.type };
    return `
      <div class="node-item">
        <div class="node-icon" style="background:${nt.color}">${nt.icon}</div>
        <div class="node-info">
          <strong>${idx + 1}. ${escapeHtml(nt.label)}</strong>
          <small>${escapeHtml(node.label || "")}</small>
        </div>
        <div class="node-actions">
          <button type="button" class="secondary mini-action-btn" data-node-action="config" data-node-idx="${idx}">⚙️</button>
          <button type="button" class="danger mini-action-btn" data-node-action="remove" data-node-idx="${idx}">✕</button>
        </div>
      </div>
    `;
  }).join("");
  list.querySelectorAll("[data-node-action]").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.nodeIdx);
      if (Number.isNaN(idx)) return;
      if (btn.dataset.nodeAction === "config") configureNode(idx);
      else if (btn.dataset.nodeAction === "remove") removeNode(idx);
    });
  });
}

function addNode() {
  const type = (($("nodeTypeSelect")||{}).value) || "generate";
  if (!type || !currentEditingWorkflow) { toast("اختر نوع العقدة"); return; }
  const nt = NODE_TYPES[type];
  currentEditingWorkflow.nodes.push({
    id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type: type,
    config: {},
    label: nt.label
  });
  renderNodes();
  const _nts=$("nodeTypeSelect"); if(_nts) _nts.value = "";
  toast("تمت إضافة العقدة");
}

function removeNode(idx) {
  if (!currentEditingWorkflow) return;
  currentEditingWorkflow.nodes.splice(idx, 1);
  renderNodes();
}

function configureNode(idx) {
  const node = currentEditingWorkflow.nodes[idx];
  if (!node) return;
  const nt = NODE_TYPES[node.type];
  if (!nt) { toast("نوع عقدة غير معروف"); return; }
  const _nmt=$("nodeModalTitle"); if(_nmt) _nmt.textContent = "إعداد: " + nt.label;

  let formHTML = "";
  if (node.type === "trigger_daily") {
    formHTML = '<label>الوقت المرجعي</label><input type="time" id="nodeConfigTime" value="'+escapeHtml(node.config.time || "08:00")+'"><p class="muted-sm">تنبيه: هذه النسخة لا تشغّل المهام المجدولة في الخلفية. هذه القيمة مرجع توضيحي فقط؛ التشغيل الفعلي يحتاج خادماً أو خدمة جدولة خارجية.</p>';
  } else if (node.type === "generate_prompt") {
    formHTML = '<label>نص البرومبت</label><textarea id="nodeConfigPrompt" class="small-textarea">'+escapeHtml(node.config.prompt || "")+'</textarea>'
      + '<label>المنصة الافتراضية (اختياري)</label><select id="nodeConfigProvider"><option value="">حسب الاختيار الحالي</option>'
      + Object.entries(PROVIDERS).map(([k, v]) => '<option value="'+escapeHtml(k)+'" '+(node.config.provider===k?'selected':'')+'>'+escapeHtml(v.title)+'</option>').join("") + '</select>';
  } else if (node.type === "fetch_github") {
    formHTML = '<label>كلمة البحث</label><input type="text" id="nodeConfigQuery" value="'+escapeHtml(node.config.query || "AI agent")+'">'
      + '<label>عدد النتائج</label><input type="number" id="nodeConfigCount" value="'+(node.config.count || 10)+'" min="1" max="30">';
  } else if (node.type === "find_skill") {
    formHTML = '<label>وصف ما تريد البحث عنه</label><textarea id=\"nodeConfigPrompt\" class="small-textarea">'+escapeHtml(node.config.prompt || "")+'</textarea>'
      + '<label>عدد النتائج</label><input type="number" id=\"nodeConfigCount\" value="'+(node.config.count || 3)+'" min="1" max="10">';
  } else if (node.type === "send_to_provider") {
    formHTML = '<label>المنصة</label><select id=\"nodeConfigProvider\">'
      + Object.entries(PROVIDERS).map(([k, v]) => '<option value="'+escapeHtml(k)+'" '+(node.config.provider===k?'selected':'')+'>'+escapeHtml(v.title)+'</option>').join("") + '</select>'
      + '<p class="muted-sm">هذه النسخة تنسخ البرومت وتفتح المنصة في تبويب جديد فقط. لا تتحكم في Chrome أو Edge أو Ego Lite ولا ترسل الرسالة آلياً؛ يتطلب ذلك خادماً/وكيل متصفح متصلاً.</p>';
  } else if (node.type === "shoutrrr_notify") {
    formHTML = '<label>القناة/الهدف</label><input type="text" id="nodeConfigPlatform" value="'+escapeHtml(node.config.platform || "")+'">'
      + '<label>الرسالة</label><textarea id="nodeConfigMessage" class="small-textarea">'+escapeHtml(node.config.message || "")+'</textarea>';
  } else if (node.type === "notify") {
    formHTML = '<label>نص الإشعار</label><textarea id=\"nodeConfigMessage\" class="small-textarea">'+escapeHtml(node.config.message || "")+'</textarea>';
  } else {
    formHTML = '<p class="muted-sm">لا توجد إعدادات لهذه العقدة.</p>';
  }

  const _nmb=$("nodeModalBody"); if(_nmb) _nmb.innerHTML = formHTML;
  const _nmb2=$("nodeModalBody"); if(_nmb2) _nmb2.dataset.nodeIdx = idx;
  const _nm=$("nodeModal"); if(_nm) _nm.classList.add("open");
}

function saveNodeConfig() {
  const body = $("nodeModalBody");
  const idx = parseInt(body && body.dataset ? body.dataset.nodeIdx : '-1');
  if (!currentEditingWorkflow || !currentEditingWorkflow.nodes[idx]) return;
  const node = currentEditingWorkflow.nodes[idx];

  if (node.type === "trigger_daily") {
    node.config.time = (($("nodeConfigTime")||{}).value) || "";
  } else if (node.type === "generate_prompt") {
    node.config.prompt = (($("nodeConfigPrompt")||{}).value) || "";
    node.config.provider = (($("nodeConfigProvider")||{}).value) || "";
  } else if (node.type === "fetch_github") {
    node.config.query = (($("nodeConfigQuery")||{}).value) || "";
    node.config.count = Math.max(1, Math.min(30, parseInt((($("nodeConfigCount")||{}).value) || '10', 10) || 10));
  } else if (node.type === "find_skill") {
    node.config.prompt = (($("nodeConfigPrompt")||{}).value) || "";
    node.config.count = Math.max(1, Math.min(10, parseInt((($("nodeConfigCount")||{}).value) || '3', 10) || 3));
  } else if (node.type === "send_to_provider") {
    node.config.provider = (($("nodeConfigProvider")||{}).value) || selectedProviderKey || "chatgpt";
    node.config.executionMode = "manual";
  } else if (node.type === "shoutrrr_notify") {
    node.config.platform = (($("nodeConfigPlatform")||{}).value) || "";
    node.config.message = (($("nodeConfigMessage")||{}).value) || "";
  } else if (node.type === "notify") {
    node.config.message = (($("nodeConfigMessage")||{}).value) || "";
  }
  closeNodeModal();
  renderNodes();
}

function closeNodeModal() {
  const _nm2=$("nodeModal"); if(_nm2) _nm2.classList.remove("open");
}

function saveCurrentWorkflow() {
  if (!currentEditingWorkflow) return;
  currentEditingWorkflow.name = $("workflowName").value.trim() || "بدون اسم";
  currentEditingWorkflow.description = $("workflowDesc").value.trim();
  currentEditingWorkflow.updatedAt = Date.now();
  saveWorkflows();
  renderWorkflows();
  $("workflowEditor").style.display = "none";
  currentEditingWorkflow = null;
  toast("تم حفظ الـ Workflow");
}

let workflowRunning = false;

async function runWorkflowById(id) {
  const wf = WORKFLOWS.find(w => w.id === id);
  if (!wf) return false;
  if (workflowRunning) { toast("هناك Workflow قيد التشغيل بالفعل"); return false; }
  if (!Array.isArray(wf.nodes) || !wf.nodes.length) {
    const log = $("executionLog");
    if (log) log.textContent = "لا توجد خطوات في هذا الـ Workflow.";
    toast("الـ Workflow فارغ");
    return false;
  }
  workflowRunning = true;
  const log = $("executionLog");
  let workflowWindow = null;
  // فتح الوجهة مباشرة من نقرة المستخدم قبل أي await لتقليل حظر النوافذ المنبثقة.
  const firstSendNode = wf.nodes.find(node => node.type === "send_to_provider");
  if (firstSendNode) {
    const targetKey = firstSendNode.config?.provider || selectedProviderKey || "chatgpt";
    const targetProvider = PROVIDERS[targetKey];
    if (targetProvider && SecurityCore.isSafeHttpUrl(targetProvider.url)) {
      try {
        workflowWindow = window.open(targetProvider.url, "_blank");
        if (workflowWindow) workflowWindow.opener = null;
      } catch { workflowWindow = null; }
    }
  }
  if (log) log.textContent = "تشغيل Workflow: " + wf.name + "\n" + "=".repeat(40) + "\n\n";
  showProgress(0, "بدء: " + wf.name);
  let allCompleted = true;
  try {
    for (let i = 0; i < wf.nodes.length; i++) {
      const node = wf.nodes[i];
      const nt = NODE_TYPES[node.type] || {icon:"🔹",label:node.type || "خطوة"};
      const progress = Math.round(((i) / wf.nodes.length) * 100);
      showProgress(progress, nt.icon + " " + nt.label);
      if (log) log.textContent += "[" + (i + 1) + "/" + wf.nodes.length + "] " + nt.icon + " " + nt.label + "\n";
      const completed = await executeNode(node, log, workflowWindow);
      if (!completed) allCompleted = false;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    if (log) log.textContent += allCompleted
      ? "\n✅ اكتمل تنفيذ الخطوات المدعومة.\n"
      : "\n⚠️ انتهى التنفيذ مع خطوات غير مدعومة أو تحتاج تدخلاً/إعداداً؛ راجع السجل.\n";
    showProgress(100, allCompleted ? "اكتمل التنفيذ" : "انتهى مع تنبيهات");
    toast(allCompleted ? "تم تنفيذ خطوات Workflow المدعومة" : "انتهى Workflow مع تنبيهات");
    return allCompleted;
  } finally {
    workflowRunning = false;
    setTimeout(hideProgress, 2500);
  }
}

async function executeNode(node, log, workflowWindow = null) {
  const appendLog = (msg) => { if (log) log.textContent += "   " + msg + "\n"; };

  try {
    switch (node.type) {
      case "trigger_manual":
        appendLog("▶ Trigger يدوي");
        break;
      case "trigger_daily":
        appendLog("⚠️ لم تُنفّذ: الوقت (" + (node.config.time || "08:00") + ") مرجعي فقط؛ لا توجد خدمة جدولة في هذه النسخة.");
        return false;
      case "generate_prompt": {
        const prompt = node.config.prompt || $("taskInput")?.value || "اكتب طلبك هنا";
        const out = $("promptOutput");
        if (out) out.textContent = prompt;
        lastGeneratedPrompt = prompt;
        appendLog("📝 تم تجهيز نص البرومبت.");
        break;
      }
      case "fetch_github": {
        const query = node.config.query || "AI";
        appendLog("🔍 بحث GitHub عن: " + query);
        const resultCount = Math.max(1, Math.min(30, Number.parseInt(node.config.count, 10) || 10));
        const res = await fetch("https://api.github.com/search/repositories?q=" + encodeURIComponent(query) + "&sort=updated&per_page=" + resultCount);
        if (!res.ok) throw new Error("GitHub HTTP " + res.status);
        const data = await res.json();
        appendLog("✅ تم جلب " + ((data.items && data.items.length) || 0) + " مستودع.");
        break;
      }
      case "find_skill": {
        appendLog("🔎 جاري البحث عن مهارة مناسبة...");
        const found = await findSkillFromGitHub(node.config.prompt || $("taskInput")?.value || "");
        if (!found) return false;
        appendLog("✅ تم العثور/تحديث المهارة.");
        break;
      }
      case "send_to_provider": {
        const providerKey = node.config.provider || selectedProviderKey || 'chatgpt';
        const provider = PROVIDERS[providerKey];
        if (!provider || !SecurityCore.isSafeHttpUrl(provider.url)) throw new Error("المنصة غير معروفة أو رابطها غير آمن؛ اختر منصة معتمدة من القائمة.");
        const promptText = (($("promptOutput") && $("promptOutput").textContent) || "").trim() || buildFullPromptText().text;
        if (!promptText) throw new Error("لا يوجد برومبت للإرسال");

        if (window.moinfoLocalAgent && typeof window.moinfoLocalAgent.fillPrompt === "function") {
          const result = await window.moinfoLocalAgent.fillPrompt(providerKey, promptText);
          appendLog("✅ أدخل الوكيل المحلي النص في " + provider.title + ". راجع المحتوى ثم وافق على الإرسال من لوحة الوكيل.");
          return !!(result && result.prepared);
        }
        const copied = await copyTextToClipboard(promptText);
        appendLog((copied ? "📋 نُسخ البرومت" : "⚠️ تعذّر النسخ") + ". لم يتم تشغيل الوكيل المحلي؛ افتح لوحة الوكيل وشغّل Backend أولاً. لا نعتبر فتح المنصة تنفيذاً للمهمة.");
        return false;
      }
      case "shoutrrr_notify":
        throw new Error("إشعارات Shoutrrr غير متصلة في هذا الإصدار؛ يلزم Backend آمن مع إعداد قناة الإشعار.");
      case "notify":
        appendLog("🔔 " + (node.config.message || "إشعار"));
        toast(node.config.message || "إشعار من Workflow");
        break;
      default:
        throw new Error("نوع عقدة غير مدعوم: " + node.type);
    }
    return true;
  } catch (e) {
    appendLog("❌ خطأ: " + (e && e.message ? e.message : e));
    return false;
  }
}



function showProgress(percent, text) {
  const bar = $("automationProgress");
  const fill = $("progressFill");
  const txt = $("progressText");
  if (bar) bar.style.display = "block";
  if (fill) fill.style.width = Math.max(0, Math.min(100, Number(percent)||0)) + "%";
  if (txt) txt.textContent = text || "";
}
function hideProgress() {
  const bar = $("automationProgress");
  if (bar) bar.style.display = "none";
}
async function autoGenerate() {
  showProgress(10, "جاري تجهيز البرومبت...");
  try {
    const built = await generateAndDispatchPrompt();
    if (!built) { showProgress(100, "لم يتم تجهيز البرومبت"); setTimeout(hideProgress, 1200); return; }
    showProgress(100, "✅ تم تجهيز البرومبت");
  } catch(e) {
    console.error(e);
    showProgress(100, "حدث خطأ");
    toast("تعذر تجهيز البرومبت");
  }
  setTimeout(hideProgress, 1200);
}
async function autoCopy() {
  const text = (($("promptOutput")||{}).textContent || "").trim() || lastGeneratedPrompt || buildFullPromptText().text;
  if (!text || text.includes("سيظهر البرومت")) { toast("جهّز البرومبت أولاً"); return; }
  const ok = await copyTextToClipboard(text);
  showProgress(100, ok ? "✅ تم النسخ" : "❌ تعذر النسخ");
  toast(ok ? "تم نسخ البرومبت" : "تعذر النسخ");
  setTimeout(hideProgress, 1000);
}
async function autoOpen() {
  const provider = PROVIDERS[selectedProviderKey] || PROVIDERS.gemini;
  const text = (($("promptOutput")||{}).textContent || "").trim() || buildFullPromptText().text;
  const opened = provider && SecurityCore.isSafeHttpUrl(provider.url) ? window.open(provider.url, '_blank') : null;
  if (opened) opened.opener = null;
  const copied = text && !text.includes("سيظهر البرومت") ? await copyTextToClipboard(text) : false;
  toast(opened ? (copied ? "تم فتح المنصة ونسخ البرومت" : "تم فتح المنصة؛ انسخ البرومت يدوياً") : "تعذر فتح المنصة تلقائياً؛ تحقق من السماح بالنوافذ المنبثقة.");
}
async function autoFindSkill() {
  showProgress(10, "جاري البحث عن مهارة...");
  try { await findSkillFromGitHub(); showProgress(100, "تم البحث"); }
  catch(e){ console.error(e); showProgress(100, "فشل البحث"); }
  setTimeout(hideProgress, 1200);
}
function loadShoutrrrConfig() { /* Shoutrrr requires a backend; no secrets are stored in the browser. */ }
function saveShoutrrrConfig() { toast("إشعارات Shoutrrr تتطلب Backend آمناً غير مضمّن في هذه النسخة."); }
async function testShoutrrr() { toast("اختبار Shoutrrr غير متاح قبل إعداد Backend آمن."); return false; }
async function sendToShoutrrr() { throw new Error("Shoutrrr غير متصل: يلزم Backend آمن."); }
async function autoRunWorkflow() {
  if (!WORKFLOWS.length) {
    toast("لا توجد Workflows. أنشئ واحدة أولاً");
    return;
  }
  showProgress(0, "▶️ تشغيل أول Workflow...");
  await runWorkflowById(WORKFLOWS[0].id);
}



async function autoClearAll() {
  if (!confirm("هل أنت متأكد من مسح المرفقات والسجل؟")) return;
  showProgress(0, "🗑️ مسح الكل...");
  clearAllAttachments();
  PROMPT_HISTORY = [];
  try { localStorage.removeItem(STORAGE_KEYS.history); } catch {}
  renderHistory();
  showProgress(100, "✅ تم المسح");
  toast("تم مسح المرفقات والسجل");
  setTimeout(hideProgress, 1500);
}

/* ===== المساعد التعليمي ===== */
function initHelperAccordion() {
  document.querySelectorAll("#helperAccordion .acc-head").forEach(head => {
    head.addEventListener("click", () => {
      const item = head.parentElement;
      item.classList.toggle("open");
    });
  });
  document.querySelectorAll(".helper-toc-item").forEach(item => {
    item.addEventListener("click", () => {
      const targetId = item.dataset.scroll;
      const target = document.getElementById(targetId);
      if (target) {
        if (!target.classList.contains("open")) target.classList.add("open");
        setTimeout(() => { target.scrollIntoView({ behavior: "smooth", block: "start" }); }, 100);
        toast(`📖 ${target.querySelector(".acc-title").textContent}`);
      }
    });
  });
}

function switchTab(tabId) {
  const panel = $(tabId);
  if (!panel) { console.warn("switchTab: missing panel", tabId); return; }
  document.querySelectorAll(".tab-panel").forEach(p => { p.classList.remove("active"); if (p.id === tabId) p.style.display = ""; });
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  panel.classList.add("active");
  panel.style.display = "";
  const activeBtn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
  if (activeBtn) activeBtn.classList.add("active");
  try { localStorage.setItem('activeTab', tabId); } catch(e) {}
  if (tabId === "pluginsTab") { try { renderPlugins(); } catch(e){ console.warn("renderPlugins failed", e); } }
  if (tabId === "providersTab") { try { renderProviders(); } catch(e){ console.warn("renderProviders failed", e); } }
  if (tabId === "automationTab") { try { renderWorkflows(); } catch(e){ console.warn("renderWorkflows failed", e); } }
}

/* ===== التهيئة ===== */
async function init() {
  try { const savedTheme = localStorage.getItem(STORAGE_KEYS.theme); if (savedTheme === "light") document.documentElement.setAttribute("data-theme", "light"); } catch {}
  // مفاتيح API لا تُخزّن في Local Storage؛ تبقى في الذاكرة/الجلسة فقط.
  try { localStorage.removeItem("moinfo_ai_key"); } catch {}
  // إزالة بيانات Shoutrrr القديمة التي كانت تحفظ محلياً.
  try { localStorage.removeItem(STORAGE_KEYS.shoutrrr); } catch {}

  try {
    const pr = await window.__moinfoFetch("./data/providers.json");
    if (pr.ok) { const pd = await pr.json(); mergeProviders((pd && pd.providers) || {}); }
  } catch(e) {
    const embedded = (typeof window.getEmbeddedJson === 'function') ? (window.getEmbeddedJson('./data/providers.json') || window.getEmbeddedJson('data/providers.json')) : null;
    if (embedded && embedded.providers) mergeProviders(embedded.providers);
  }
  try { const custom = loadCustomProviders(); delete custom.sora; mergeProviders(custom); } catch(e) { console.warn('custom providers load failed', e); }
  const ps = $("providerSelect");
  if (ps) ps.innerHTML = Object.entries(PROVIDERS).map(([k, v]) => `<option value="${escapeHtml(k)}">${escapeHtml(v.title)}</option>`).join("");

  try {
    const res = await window.__moinfoFetch("./verified_plugins.json");
    if (res.ok) { const loaded = await res.json(); if (Array.isArray(loaded) && loaded.length) { const cleaned = loaded.map(normalizePluginRecord).filter(Boolean); if (cleaned.length) DEFAULT_PLUGINS = [...cleaned, ...DEFAULT_PLUGINS.filter(p => !cleaned.some(c => c.repo === p.repo))]; } }
  } catch {
    const embedded = (typeof window.getEmbeddedJson === 'function') ? (window.getEmbeddedJson('./verified_plugins.json') || window.getEmbeddedJson('verified_plugins.json')) : null;
    if (Array.isArray(embedded) && embedded.length) { const cleaned = embedded.map(normalizePluginRecord).filter(Boolean); if (cleaned.length) DEFAULT_PLUGINS = [...cleaned, ...DEFAULT_PLUGINS.filter(p => !cleaned.some(c => c.repo === p.repo))]; }
  }

  let loadedSaved = [];
  try { const saved = localStorage.getItem(STORAGE_KEYS.plugins); if (saved) { const parsed = JSON.parse(saved); if (Array.isArray(parsed)) loadedSaved = parsed.map(normalizePluginRecord).filter(Boolean); } } catch {}
  PLUGINS = (loadedSaved.length ? loadedSaved : DEFAULT_PLUGINS.map(normalizePluginRecord).filter(Boolean)).filter(p => p && !/google-gemini\/gemini-cli|containrrr\/shoutrrr|aws\.amazon\.com\/q\//.test(p.repo));

  try { selectedSkillRepo = localStorage.getItem(STORAGE_KEYS.linkedSkill) || ""; } catch {}
  try { selectedProviderKey = localStorage.getItem(STORAGE_KEYS.selectedProvider) || "gemini"; } catch {}
  if (!PROVIDERS[selectedProviderKey]) selectedProviderKey = "gemini";

  try { const hist = JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || "[]"); if (Array.isArray(hist)) PROMPT_HISTORY = hist.map(x => String(x || "").trim()).filter(Boolean); } catch { PROMPT_HISTORY = []; }

  try { loadProjects(); } catch(e) { console.warn("loadProjects", e); }
  try { loadWorkflows(); } catch(e) { console.warn("loadWorkflows", e); WORKFLOWS = []; }
  try { loadShoutrrrConfig(); } catch(e) {}
  try { loadAiEngineConfig(); } catch(e) { console.warn('loadAiEngineConfig', e); }

  try { bindEvents(); } catch(e) { console.error("bindEvents failed", e); }
  try { updateLinkedSkillSelector(); } catch(e) { console.warn(e); }
  try { renderHistory(); } catch(e) { console.warn(e); }
  try { renderAttachments(); } catch(e) { console.warn(e); }
  try { renderProjects(); } catch(e) { console.warn(e); }
  try { renderPlugins(); } catch(e) { console.error("renderPlugins failed", e); }
  try { renderProviders(); } catch(e) { console.error("renderProviders failed", e); }
  try { initHelperAccordion(); } catch(e) { console.warn(e); }
  try { renderWorkflows(); } catch(e) { console.error("renderWorkflows failed", e); }

  // لا تُضاف مستودعات GitHub تلقائياً؛ الإضافة بزر التحديث فقط.

  const defaultTab = $("startTab") ? "startTab" : $("chatTab") ? "chatTab" : ($("homeTab") ? "homeTab" : ($("dashboardTab") ? "dashboardTab" : ((document.querySelector(".tab-panel")||{}).id)));
  try { switchTab(defaultTab); } catch (e) {
    console.warn("switchTab failed", e);
    const el = defaultTab ? $(defaultTab) : null;
    if (el) { document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active")); el.classList.add("active"); el.style.display = ""; }
  }
  const defEl = defaultTab ? $(defaultTab) : null;
  if (defEl) { document.querySelectorAll(".tab-panel").forEach(p => { p.classList.toggle("active", p.id === defaultTab); if (p.id === defaultTab) p.style.display = ""; }); }
  const defBtn = document.querySelector('.tab-btn[data-tab="' + defaultTab + '"]');
  if (defBtn) { document.querySelectorAll(".tab-btn").forEach(b=>b.classList.remove("active")); defBtn.classList.add("active"); }
  window.__moinfoReady = true;
  document.dispatchEvent(new Event("moinfo:ready"));
  console.log("Moinfo ready", { providers: Object.keys(PROVIDERS).length, plugins: (PLUGINS||[]).length, workflows: (WORKFLOWS||[]).length, defaultTab });
}

function on(id, ev, fn){ const el=$(id); if(el) el.addEventListener(ev, fn); }

/* ===== AI Engine (WebLLM / External OpenAI-compatible) ===== */
let AI_ENGINE = { mode: "none", webllmModel: "Llama-3.2-1B-Instruct-q4f16_1-MLC", baseUrl: "", model: "", apiKey: "" };
let webllmEngine = null; let webllmEngineModel = "";
function loadAiEngineConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.aiEngine);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && typeof saved === "object") {
        AI_ENGINE = { ...AI_ENGINE, ...saved, apiKey: "" };
      }
      // المفتاح لا يُخزَّن مطلقاً؛ يطلب مجدداً عند كل جلسة.
      localStorage.setItem(STORAGE_KEYS.aiEngine, JSON.stringify({ ...AI_ENGINE, apiKey: undefined }));
    }
  } catch {}
  if (!['none', 'webllm', 'external'].includes(AI_ENGINE.mode)) AI_ENGINE.mode = 'none';
  AI_ENGINE.webllmModel = SecurityCore.normalizeWebllmModel(AI_ENGINE.webllmModel);
  const mode = $("aiEngineMode"); if (mode) mode.value = AI_ENGINE.mode || "none";
  const wm = $("webllmModel"); if (wm) wm.value = AI_ENGINE.webllmModel;
  const base = $("externalApiBase"); if (base) base.value = AI_ENGINE.baseUrl || "";
  const model = $("externalApiModel"); if (model) model.value = AI_ENGINE.model || "";
  const key = $("externalApiKey"); if (key) key.value = "";
}
function saveAiEngineConfig(showToast=true) {
  const mode = ((($("aiEngineMode")||{}).value) || "none");
  const webllmModel = SecurityCore.normalizeWebllmModel((($("webllmModel")||{}).value) || "Llama-3.2-1B-Instruct-q4f16_1-MLC");
  const rawBaseUrl = (((($("externalApiBase")||{}).value)||"").trim());
  const model = (((($("externalApiModel")||{}).value)||"").trim().slice(0, 160));
  const apiKey = (((($("externalApiKey")||{}).value)||"").trim().slice(0, 4096));
  if (!['none', 'webllm', 'external'].includes(mode)) { setAiEngineStatus("اختيار المحرك غير صالح."); return false; }
  const normalized = SecurityCore.normalizeApiBaseUrl(rawBaseUrl);
  if (mode === 'external' && (!normalized.ok || !model)) {
    setAiEngineStatus(!normalized.ok ? normalized.error : "أدخل اسم الموديل.");
    return false;
  }
  AI_ENGINE = { mode, webllmModel, baseUrl: normalized.ok ? normalized.url : rawBaseUrl.replace(/\/$/, ''), model, apiKey };
  try { localStorage.setItem(STORAGE_KEYS.aiEngine, JSON.stringify({ ...AI_ENGINE, apiKey: undefined })); } catch {}
  if (showToast) toast("تم حفظ إعدادات المحرك (دون تخزين مفتاح API)");
  setAiEngineStatus("تم الحفظ. الوضع: " + (AI_ENGINE.mode === "none" ? "نسخ/لصق" : AI_ENGINE.mode));
  return true;
}

function setAiEngineStatus(msg){ const el=$("aiEngineStatus"); if(el) el.textContent = msg; }
async function ensureWebLLM() {
  if (webllmEngine && webllmEngineModel === AI_ENGINE.webllmModel) return webllmEngine;
  setAiEngineStatus("جاري تحميل WebLLM... أول مرة قد يأخذ وقتاً.");
  const mod = await import("https://esm.run/@mlc-ai/web-llm");
  const engine = await mod.CreateMLCEngine(AI_ENGINE.webllmModel, { initProgressCallback: (p) => { try { setAiEngineStatus("تحميل الموديل: " + (p.text || (Math.round((p.progress||0)*100)+"%"))); } catch {} } });
  webllmEngine = engine; webllmEngineModel = AI_ENGINE.webllmModel; return engine;
}
async function runAiEngine(prompt) {
  const mode = AI_ENGINE.mode || ((($("aiEngineMode")||{}).value) || "none");
  if (mode === "none") throw new Error("المحرك غير مفعّل. اختر WebLLM أو مزود خارجي.");
  if (mode === "webllm") {
    const engine = await ensureWebLLM();
    const res = await engine.chat.completions.create({ messages: [{ role: "system", content: "أنت مساعد عربي. حسّن البرومت واجعله واضحاً ومباشراً وقابل للنسخ. أعد البرومت فقط." }, { role: "user", content: prompt }], temperature: 0.4, max_tokens: 900 });
    return (((res||{}).choices||[])[0]?.message?.content || "").trim();
  }
  const rawBaseUrl = AI_ENGINE.baseUrl || (((($("externalApiBase")||{}).value)||"").trim());
  const validated = SecurityCore.normalizeApiBaseUrl(rawBaseUrl);
  const model = AI_ENGINE.model || (((($("externalApiModel")||{}).value)||"").trim());
  const apiKey = AI_ENGINE.apiKey || (((($("externalApiKey")||{}).value)||"").trim());
  if (!validated.ok || !model) throw new Error(!validated.ok ? validated.error : "أدخل Base URL واسم الموديل.");
  const headers = { "Content-Type": "application/json" }; if (apiKey) headers["Authorization"] = "Bearer " + apiKey;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000);
  let resp;
  try {
    resp = await fetch(validated.url + "/chat/completions", {
      method: "POST", headers, signal: controller.signal, mode: "cors", credentials: "omit",
      cache: "no-store", referrerPolicy: "no-referrer",
      body: JSON.stringify({ model, messages: [{ role: "system", content: "أنت مساعد عربي. حسّن البرومت واجعله واضحاً ومباشراً وقابل للنسخ. أعد البرومت فقط." }, { role: "user", content: prompt }], temperature: 0.4 })
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error("انتهت مهلة اتصال مزود الذكاء (60 ثانية).");
    throw error;
  } finally { clearTimeout(timeoutId); }
  const data = await resp.json().catch(()=> ({}));
  if (!resp.ok) throw new Error((data?.error?.message || data?.message) || ("HTTP " + resp.status));
  return String(data?.choices?.[0]?.message?.content || data?.choices?.[0]?.text || "").trim();
}
async function testAiEngine(){ try { if (!saveAiEngineConfig(false)) throw new Error("تحقق من إعدادات المحرك أولاً."); setAiEngineStatus("جاري اختبار المحرك..."); const out = await runAiEngine("اكتب جملة عربية قصيرة تقول: المحرك يعمل بنجاح."); setAiEngineStatus("✅ يعمل.\n\n"+out); toast("المحرك يعمل"); } catch(e){ console.error(e); setAiEngineStatus("❌ فشل الاختبار: "+(e?.message||e)); toast("فشل اختبار المحرك"); } }
async function improvePromptWithAi(){ const current = ((($("promptOutput")||{}).textContent)||"").trim(); const task = ((($("taskInput")||{}).value)||"").trim(); const base = current && !current.includes("سيظهر البرومت") ? current : (buildFullPromptText().text || task); if (!base || base.includes("[اكتب طلبك هنا]")) { toast("اكتب طلبك أولاً"); return; } try { if (!saveAiEngineConfig(false)) throw new Error("تحقق من إعدادات المحرك أولاً."); setAiEngineStatus("جاري تحسين البرومت..."); const improved = await runAiEngine("حسّن هذا البرومت للمبتدئ واجعله أوضح وأقصر بدون فقدان المطلوب:\n\n"+base); if(!improved) throw new Error("لم يرجع نص"); const out=$("promptOutput"); if(out) out.textContent=improved; lastGeneratedPrompt=improved; setAiEngineStatus("✅ تم تحسين البرومت."); toast("تم تحسين البرومت"); } catch(e){ console.error(e); setAiEngineStatus("❌ تعذر التحسين: "+(e?.message||e)+"\n\nWebLLM يحتاج متصفح حديث واتصال أول مرة. المزود الخارجي يحتاج Base URL صحيح."); toast("تعذر تحسين البرومت"); } }

/* ===== Provider auto-discovery ===== */
function loadCustomProviders(){ try { const raw = localStorage.getItem(STORAGE_KEYS.customProviders); const obj = raw?JSON.parse(raw):{}; if(obj && typeof obj==='object') return obj; } catch {} return {}; }
function saveCustomProviders(obj){ try { localStorage.setItem(STORAGE_KEYS.customProviders, JSON.stringify(obj||{})); } catch {} }
function mergeProviders(extra){
  let added = 0;
  if (!window.SecurityCore) return added;
  for (const [rawKey, rawValue] of Object.entries(extra || {})) {
    const clean = SecurityCore.normalizeProvider(rawKey, rawValue);
    if (!clean || PROVIDERS[clean.key]) continue;
    const exists = Object.values(PROVIDERS).some(p => p.url === clean.provider.url);
    if (exists) continue;
    PROVIDERS[clean.key] = clean.provider;
    added++;
  }
  return added;
}
function resetProvidersToDefault(){ if(!confirm('استعادة قائمة المنصات الافتراضية؟ سيتم حذف المنصات المضافة محلياً.')) return; try{localStorage.removeItem(STORAGE_KEYS.customProviders);}catch{} location.reload(); }
async function autoDiscoverProviders(){
  const status=$("providerDiscoverStatus");
  if(status) status.textContent='جارٍ البحث عن منصات جديدة وإضافتها...';
  const btn = $("autoDiscoverProvidersBtn"); if(btn) { btn.disabled=true; btn.textContent='... جاري البحث'; }
  try {
    const custom=loadCustomProviders();
    let added=0;
    // Built-in fallback catalog (works even when opened as file://)
    const builtinCatalog = {
      poe:{title:"Poe (Quora)",url:"https://poe.com/",type:"text",icon:"💬"},
      you:{title:"You.com AI",url:"https://you.com/",type:"text",icon:"🔎"},
      phind:{title:"Phind",url:"https://www.phind.com/",type:"text",icon:"🧑‍💻"},
      blackbox:{title:"Blackbox AI",url:"https://www.blackbox.ai/",type:"text",icon:"⬛"},
      v0:{title:"v0 by Vercel",url:"https://v0.dev/",type:"text",icon:"▲"},
      bolt:{title:"Bolt.new",url:"https://bolt.new/",type:"text",icon:"⚡"},
      lovable:{title:"Lovable",url:"https://lovable.dev/",type:"text",icon:"💜"},
      replit:{title:"Replit AI",url:"https://replit.com/ai",type:"text",icon:"🧩"},
      cursor:{title:"Cursor",url:"https://www.cursor.com/",type:"text",icon:"🖱️"},
      windsurf:{title:"Windsurf",url:"https://windsurf.com/",type:"text",icon:"🌊"},
      gamma:{title:"Gamma",url:"https://gamma.app/",type:"text",icon:"📊"},
      canva:{title:"Canva AI",url:"https://www.canva.com/ai/",type:"image",icon:"🎨"},
      notionai:{title:"Notion AI",url:"https://www.notion.so/product/ai",type:"text",icon:"📝"},
      jasper:{title:"Jasper",url:"https://www.jasper.ai/",type:"text",icon:"✍️"},
      writesonic:{title:"Writesonic",url:"https://writesonic.com/",type:"text",icon:"📝"},
      copyai:{title:"Copy.ai",url:"https://www.copy.ai/",type:"text",icon:"📄"},
      character:{title:"Character.AI",url:"https://character.ai/",type:"text",icon:"🎭"},
      pi:{title:"Pi AI",url:"https://pi.ai/",type:"text",icon:"🥧"},
      cohere:{title:"Cohere",url:"https://coral.cohere.com/",type:"text",icon:"🧠"},
      groq:{title:"Groq",url:"https://groq.com/",type:"text",icon:"🚀"},
      ollama:{title:"Ollama",url:"https://ollama.com/",type:"text",icon:"🦙"},
      lmstudio:{title:"LM Studio",url:"https://lmstudio.ai/",type:"text",icon:"🖥️"},
      jan:{title:"Jan AI",url:"https://jan.ai/",type:"text",icon:"🪟"},
      perplexitylabs:{title:"Perplexity Labs",url:"https://labs.perplexity.ai/",type:"text",icon:"🧪"},
      capcut:{title:"CapCut AI",url:"https://www.capcut.com/",type:"video",icon:"✂️"},
      descript:{title:"Descript",url:"https://www.descript.com/",type:"audio",icon:"🎙️"},
      speechify:{title:"Speechify",url:"https://speechify.com/",type:"audio",icon:"🔊"},
      spline:{title:"Spline AI",url:"https://spline.design/ai",type:"3d",icon:"🧊"},
      masterpiece:{title:"Masterpiece X",url:"https://www.masterpiecex.com/",type:"3d",icon:"🎮"}
    };
    for(const [k,v] of Object.entries(builtinCatalog)){ if(!custom[k]) custom[k]=v; }
    added += mergeProviders(builtinCatalog);
    // optional local catalog file (when served over http)
    try { const pr=await window.__moinfoFetch('./data/providers.json',{cache:'no-store'}); if(pr.ok){ const pd=await pr.json(); added += mergeProviders((pd&&pd.providers)||{}); } } catch(e){ console.warn('providers load failed', e); }
    try { const res=await window.__moinfoFetch('./providers_catalog.json',{cache:'no-store'}); if(res.ok){ const data=await res.json(); const list=(data&&data.providers)||{}; for(const [k,v] of Object.entries(list)){ if(!custom[k]) custom[k]=v; } added += mergeProviders(list); } } catch(e){ console.warn('catalog load failed', e); }
    // optional GitHub discovery (best effort, may fail due to rate limit/CORS)
    try { const q=encodeURIComponent('awesome ai tools directory'); const resp=await fetch('https://api.github.com/search/repositories?q='+q+'&sort=stars&per_page=5'); if(resp.ok){ const data=await resp.json(); const items=Array.isArray(data.items)?data.items:[]; for(const r of items){ const key='gh_'+String(r.id||r.name||Math.random()).toLowerCase(); const v={title:'GitHub: '+(r.full_name||r.name), url:r.html_url, type:'text', icon:'🐙'}; if(!custom[key] && !Object.values(PROVIDERS).some(p=>p.url===v.url)) { custom[key]=v; added += mergeProviders({[key]:v}); } } } } catch(e){ console.warn('github provider discover failed', e); }
    saveCustomProviders(custom);
    try{ renderProviders(); }catch(e){ console.error('renderProviders after discover', e); }
    const ps=$("providerSelect"); if(ps){ const cur=selectedProviderKey; ps.innerHTML = Object.entries(PROVIDERS).map(([k,v])=>'<option value="'+escapeHtml(k)+'">'+escapeHtml(v.title)+'</option>').join(''); ps.value = PROVIDERS[cur]?cur:selectedProviderKey; }
    const msg = added ? ('✅ تمت إضافة '+added+' منصة جديدة إلى القائمة.') : 'لا توجد منصات جديدة لإضافتها الآن (المنصات موجودة بالفعل).';
    if(status) status.textContent = msg;
    toast(added?('تمت إضافة '+added+' منصة'):'كل المنصات مضافة بالفعل');
  } catch(e) {
    console.error('autoDiscoverProviders failed', e);
    const msg = '❌ تعذر الإكمال: ' + (e && e.message ? e.message : e);
    const status=$("providerDiscoverStatus"); if(status) status.textContent = msg;
    toast('حدث خطأ أثناء البحث');
  } finally {
    const btn2 = $("autoDiscoverProvidersBtn"); if(btn2) { btn2.disabled=false; btn2.textContent='🔎 بحث تلقائي وإضافة منصات'; }
  }
}

/* ===== Skill install wizard ===== */
let currentInstallSkill = null;
function getSkillTargetUrl(target){ if(target==='chatgpt') return 'https://chatgpt.com/'; if(target==='claude') return 'https://claude.ai/new'; if(target==='gemini') return 'https://gemini.google.com/app'; return (PROVIDERS[selectedProviderKey]&&PROVIDERS[selectedProviderKey].url)||'https://chatgpt.com/'; }
function buildSkillInstallGuide(skill, target){ const platformName = target==='chatgpt'?'ChatGPT':target==='claude'?'Claude':target==='gemini'?'Gemini':'منصتك'; const steps = ['1) افتح '+platformName+'.', target==='chatgpt'?'2) أنشئ Project/Custom GPT أو محادثة جديدة ثم ضع التعليمات في Instructions.':target==='claude'?'2) أنشئ Project أو محادثة جديدة وضع التعليمات في Project Instructions.':target==='gemini'?'2) أنشئ Gem/تعليمات مخصصة أو الصق التعليمات في بداية المحادثة.':'2) افتح مكان التعليمات المخصصة (System/Instructions) أو ابدأ محادثة جديدة.', '3) انسخ "أمر التثبيت" بالأسفل والصقه هناك.', '4) أرسل الأمر ثم اكتب طلبك. يمكنك أيضاً استخدام البرومت من صفحة "اصنع البرومت".', '', 'اسم المهارة: '+(skill?.name||''), 'المصدر: '+(skill?.repo||''), (skill?.install_cmd?('أمر التثبيت المرجعي: '+skill.install_cmd):'')].filter(Boolean).join('\n'); const command = ['أريدك أن تستخدم هذه المهارة/الإضافة عند مساعدتي.', 'اسم المهارة: '+(skill?.name||''), 'رابط المهارة: '+(skill?.repo||''), (skill?.install_cmd?('أمر التثبيت/الاستخدام (مرجع): '+skill.install_cmd):''), '', 'التعليمات:', '- اقرأ وصف المهارة من الرابط وافهم طريقة استخدامها.', '- إذا احتجت ملف skill أو إعدادات، اطلب مني ما يلزم خطوة واحدة في كل مرة.', '- بعد ذلك أكد أنك جاهز واطلب مني أول مهمة لتنفيذها بهذه المهارة.', '- اجعل الشرح بالعربية وبأسلوب بسيط.'].filter(Boolean).join('\n'); return {steps, command}; }
function openSkillInstallWizard(repo){ const skill = (PLUGINS||[]).find(p=>p.repo===repo) || getLinkedSkill(); if(!skill){ toast('اختر مهارة أولاً'); return; } currentInstallSkill = skill; const modal=$("skillInstallModal"); const title=$("skillInstallTitle"); if(title) title.textContent='تثبيت المهارة: '+(skill.name||''); const desc=$("skillInstallDesc"); if(desc) desc.textContent='انسخ الأمر الجاهز والصقه في منصة الذكاء. لا يمكن للمتصفح تثبيت المهارة داخل حسابك تلقائياً.'; refreshSkillInstallWizard(); if(modal) modal.classList.add('open'); }
function refreshSkillInstallWizard(){ if(!currentInstallSkill) return; const target=((($("skillInstallTarget")||{}).value)||'chatgpt'); const g=buildSkillInstallGuide(currentInstallSkill,target); const stepsEl=$("skillInstallSteps"); if(stepsEl) stepsEl.textContent=g.steps; const cmdEl=$("skillInstallCommand"); if(cmdEl) cmdEl.value=g.command; }
function bindEvents() {
  on("themeToggle","click", () => { const cur = document.documentElement.getAttribute("data-theme"); const next = cur === "light" ? "" : "light"; if (next) document.documentElement.setAttribute("data-theme", "light"); else document.documentElement.removeAttribute("data-theme"); try { localStorage.setItem(STORAGE_KEYS.theme, next || "dark"); } catch {} });
  document.querySelectorAll(".tab-btn[data-tab]").forEach(btn => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
  on("linkedSkillSelect","change", () => { selectedSkillRepo = $("linkedSkillSelect").value; try { localStorage.setItem(STORAGE_KEYS.linkedSkill, selectedSkillRepo); } catch {} renderLinkedSkillMeta(); renderPlugins(); });
    on("copySkillRunCmdBtn","click", async () => { const skill = getLinkedSkill(); if (!skill) { toast("اختر مهارة"); return; } const ok = await copyTextToClipboard(buildSkillExecutionCommand(skill)); toast(ok ? "تم النسخ" : "تعذر النسخ"); });
  on("autoInstallSkillBtn","click", () => openSkillInstallWizard((getLinkedSkill()||{}).repo));
  on("downloadInstallerBtn2","click", () => downloadSkillInstallerBat(getLinkedSkill()));
  // skill install wizard
  on("closeSkillInstallModal","click", () => { const m=$("skillInstallModal"); if(m) m.classList.remove("open"); });
  on("skillInstallModal","click", (e) => { const m=$("skillInstallModal"); if(e.target===m) m.classList.remove("open"); });
  on("skillInstallTarget","change", refreshSkillInstallWizard);
  on("copySkillInstallPromptBtn","click", async () => { const ok = await copyTextToClipboard((($("skillInstallCommand")||{}).value)||""); toast(ok?"تم نسخ أمر التثبيت":"تعذر النسخ"); });
  on("openSkillInstallTargetBtn","click", () => { const t=(($("skillInstallTarget")||{}).value)||'chatgpt'; window.open(getSkillTargetUrl(t), '_blank', 'noopener'); });
  on("copySkillLinkBtn","click", async () => { const url = (currentInstallSkill&&currentInstallSkill.repo)||''; if(!url){toast('لا يوجد رابط');return;} const ok=await copyTextToClipboard(url); toast(ok?'تم نسخ الرابط':'تعذر النسخ'); });
  // AI engine
  on("saveAiEngineBtn","click", () => saveAiEngineConfig(true));
  on("testAiEngineBtn","click", testAiEngine);
  on("aiImprovePromptBtn","click", improvePromptWithAi);
  // provider discovery
  on("autoDiscoverProvidersBtn","click", autoDiscoverProviders);
  on("resetProvidersBtn","click", resetProvidersToDefault);
document.querySelectorAll(".preset-chip").forEach(chip => chip.addEventListener("click", () => { $("taskInput").value = chip.dataset.preset || ""; $("taskInput").focus(); toast("تم التطبيق"); }));
  on("taskInput","keydown", (e) => { if (e.ctrlKey && e.key === "Enter") generateAndDispatchPrompt(); });
  on("imageAttachInput","change", (e) => { handleFilesAdded(e.target.files, true); e.target.value = ""; });
  on("multiAttachInput","change", (e) => { handleFilesAdded(e.target.files, false); e.target.value = ""; });
  on("clearAttachmentsBtn","click", clearAllAttachments);
  on("clearHistoryBtn","click", () => { PROMPT_HISTORY = []; try { localStorage.removeItem(STORAGE_KEYS.history); } catch {} renderHistory(); toast("تم المسح"); });
  const saveProjectBtn = $("saveProjectBtn"); if (saveProjectBtn) saveProjectBtn.addEventListener("click", saveCurrentAsProject);
  const newProjectBtn = $("newProjectBtn"); if (newProjectBtn) newProjectBtn.addEventListener("click", () => { if($("taskInput")) $("taskInput").value=""; if($("extraTextInput")) $("extraTextInput").value=""; if($("promptOutput")) $("promptOutput").textContent=""; clearAllAttachments(); toast("تم تجهيز مساحة مشروع جديدة (لم يتم الحذف من المحفوظات)"); });
  const clearPromptBtn = $("clearPromptBtn"); if (clearPromptBtn) clearPromptBtn.addEventListener("click", () => {
    const out = $("promptOutput");
    if (out) out.textContent = "سيظهر البرومت الجاهز هنا بعد الضغط على «توليد البرومت»...";
    lastGeneratedPrompt = "";
    if ($("taskInput")) $("taskInput").value = "";
    if ($("extraTextInput")) $("extraTextInput").value = "";
    clearAllAttachments();
    const notice = $("dispatchNotice");
    if (notice) notice.textContent = "🗑️ تم حذف البرومت ومسح المدخلات. اكتب مهمة جديدة وابدأ من جديد.";
    toast("تم حذف البرومت — جاهز لبرومت جديد");
    $("taskInput")?.focus();
  });
  const clearProjectsBtn = $("clearProjectsBtn"); if (clearProjectsBtn) clearProjectsBtn.addEventListener("click", () => { if(!PROJECTS.length){toast("لا توجد مشاريع لمسحها");return;} if(!confirm("هل تريد مسح جميع المشاريع المحفوظة محلياً؟")) return; PROJECTS=[]; try{localStorage.removeItem(STORAGE_KEYS.projects);}catch{} renderProjects(); toast("تم مسح المشاريع المحفوظة"); });
  on("domainSelect","change", async () => { updateLinkedSkillSelector(); renderPlugins(); });
  on("searchPlugin","input", renderPlugins);
  on("sortPlugin","change", renderPlugins);
  on("favFilterBtn","click", () => { onlyFavorites = !onlyFavorites; $("favFilterBtn").classList.toggle("active-filter", onlyFavorites); renderPlugins(); });
  on("generateBtn","click", generateAndDispatchPrompt);
  on("copyPromptWithAttachBtn","click", async () => {
    const task = ($("taskInput")?.value || "").trim();
    const extra = ($("extraTextInput")?.value || "").trim();
    if (!task && !extra && !ATTACHMENTS.length && !($("promptOutput")?.textContent || "").trim()) { toast("لا يوجد برومت لنسخه بعد"); $("taskInput")?.focus(); return; }
    const built = buildFullPromptText();
    lastGeneratedPrompt = built.text;
    $("promptOutput").textContent = built.text;
    const ok = await copyTextToClipboard(built.text);
    const notice = $("dispatchNotice");
    if (notice) notice.textContent = ok
      ? `📋 تم نسخ البرومت. افتح ${built.provider.title} ثم الصقه هناك (لا يوجد إرسال تلقائي).`
      : `⚠️ تعذر النسخ تلقائياً. انسخ البرومت يدوياً من صندوق المخرجات ثم افتح ${built.provider.title}.`;
    toast(ok ? "تم نسخ البرومت" : "تعذر النسخ تلقائياً");
  });
  on("openTabBtn","click", async () => {
    const task = ($("taskInput")?.value || "").trim();
    const extra = ($("extraTextInput")?.value || "").trim();
    if (!task && !extra && !ATTACHMENTS.length) { toast("اكتب المهمة أولاً قبل فتح المنصة"); $("taskInput")?.focus(); return; }
    const built = buildFullPromptText();
    lastGeneratedPrompt = built.text;
    $("promptOutput").textContent = built.text;
    const openedTab = window.open(built.provider.url, "_blank");
    if (openedTab) openedTab.opener = null;
    const copied = await copyTextToClipboard(built.text);
    const notice = $("dispatchNotice");
    if (notice) notice.textContent = copied
      ? `🌐 تم فتح ${built.provider.title} ونسخ البرومت. الصق البرومت داخل المنصة يدوياً ثم أرفق الملفات إن وجدت.`
      : `🌐 تم فتح ${built.provider.title} لكن تعذر نسخ البرومت تلقائياً. انسخه يدوياً من صندوق المخرجات.`;
    toast(copied ? `تم فتح ${built.provider.title} ونسخ البرومت` : `تم فتح ${built.provider.title} (انسخ البرومت يدوياً)`);
  });
  on("refreshPluginsBtn","click", () => runAutoPluginUpdate(true));
  on("refreshPluginsBtn2","click", () => runAutoPluginUpdate(true));
  on("openAddModalBtn","click", () => $("addModal").classList.add("open"));
  on("closeModalBtn","click", () => $("addModal").classList.remove("open"));
  on("cancelNewPluginBtn","click", () => $("addModal").classList.remove("open"));
  on("addModal","click", (e) => { if (e.target === $("addModal")) $("addModal").classList.remove("open"); });
  on("saveNewPluginBtn","click", saveNewPlugin);
  on("exportPluginsBtn","click", exportPlugins);
  on("importPluginsInput","change", importPlugins);
  on("resetDefaultsBtn","click", () => { PLUGINS = DEFAULT_PLUGINS.map(normalizePluginRecord).filter(Boolean); persistPlugins(); updateLinkedSkillSelector(); renderPlugins(); toast("تمت الاستعادة"); });

  // 🆕 Find Skill
  on("findSkillBtn","click", findSkillFromGitHub);

  // فلتر المنصات
  on("providerSearch","input", renderProviders);
  document.querySelectorAll("#providerTypeTabs .ptype-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      providerTypeFilter = btn.dataset.ptype;
      document.querySelectorAll("#providerTypeTabs .ptype-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderProviders();
    });
  });
  document.querySelectorAll("#providerPlanTabs .ptype-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      providerPlanFilter = btn.dataset.pplan;
      document.querySelectorAll("#providerPlanTabs .ptype-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderProviders();
    });
  });


  // أحداث الأتمتة
  on("createWorkflowBtn","click", createNewWorkflow);
  on("importWorkflowBtn","click", () => $("importWorkflowInput").click());
  on("importWorkflowInput","change", importWorkflows);
  on("exportWorkflowsBtn","click", exportWorkflows);
  on("addNodeBtn","click", addNode);
  on("saveWorkflowBtn","click", saveCurrentWorkflow);
  on("runWorkflowBtn","click", () => { if (currentEditingWorkflow) runWorkflowById(currentEditingWorkflow.id); });
  on("closeEditorBtn","click", () => { const _we2=$("workflowEditor"); if(_we2) _we2.style.display = "none"; currentEditingWorkflow = null; });
  on("closeNodeModalBtn","click", closeNodeModal);
  on("cancelNodeModalBtn","click", closeNodeModal);
  on("saveNodeConfigBtn","click", saveNodeConfig);
  on("nodeModal","click", (e) => { if (e.target === $("nodeModal")) closeNodeModal(); });

  // 🆕 Shoutrrr

  // 🆕 أزرار الأتمتة السريعة
  on("autoGenerateBtn","click", autoGenerate);
  on("autoCopyBtn","click", autoCopy);
  on("autoOpenBtn","click", autoOpen);
  on("autoFindSkillBtn","click", autoFindSkill);
  const moreBtn = $("autoMoreBtn");
  const moreBox = $("automationMore");
  if (moreBtn && moreBox) {
    moreBtn.addEventListener("click", () => {
      const expanded = moreBtn.getAttribute("aria-expanded") === "true";
      moreBtn.setAttribute("aria-expanded", String(!expanded));
      moreBox.hidden = expanded;
      moreBtn.textContent = expanded ? "⋯ المزيد" : "إخفاء الأدوات";
    });
  }
  on("autoRunWorkflowBtn","click", autoRunWorkflow);
  on("autoClearAllBtn","click", autoClearAll);

  // 🆕 اختصارات لوحة المفاتيح
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey) {
      switch (e.key) {
        case "1": e.preventDefault(); autoGenerate(); break;
        case "2": e.preventDefault(); autoCopy(); break;
        case "3": e.preventDefault(); autoOpen(); break;
        case "4": e.preventDefault(); autoFindSkill(); break;
        case "5": e.preventDefault(); autoRunWorkflow(); break;
        case "7": e.preventDefault(); autoClearAll(); break;
      }
    }
  });
}

// جعل الدوال متاحة عالمياً للأزرار الديناميكية
window.createNewWorkflow = createNewWorkflow;
window.editWorkflow = editWorkflow;
window.runWorkflow = runWorkflowById;
window.duplicateWorkflow = duplicateWorkflow;
window.deleteWorkflow = deleteWorkflow;
window.configureNode = configureNode;
window.removeNode = removeNode;
window.saveNodeConfig = saveNodeConfig;
window.closeNodeModal = closeNodeModal;
window.bindSkillByRepo = bindSkillByRepo;

if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }

/* ===== لغة البرومت (مشتركة بين مولد الأوامر وتبويب التسويق) ===== */
function getPromptLang() {
  try { return localStorage.getItem("moinfo.promptLang") === "en" ? "en" : "ar"; } catch (e) { return "ar"; }
}
function setPromptLang(v) {
  try { localStorage.setItem("moinfo.promptLang", v === "en" ? "en" : "ar"); } catch (e) {}
  ["promptLang", "mkLang"].forEach(id => { const el = document.getElementById(id); if (el) el.value = getPromptLang(); });
}
document.addEventListener("DOMContentLoaded", () => {
  setPromptLang(getPromptLang());
  ["promptLang", "mkLang"].forEach(id => document.getElementById(id)?.addEventListener("change", e => setPromptLang(e.target.value)));
});

function getPromptDialect() { try { return localStorage.getItem("moinfo.promptDialect") || "msa"; } catch (e) { return "msa"; } }
document.addEventListener("DOMContentLoaded", () => {
  ["promptDialect", "mkDialect"].forEach(id => { const el = document.getElementById(id); if (!el) return; el.value = getPromptDialect();
    el.addEventListener("change", e => { try { localStorage.setItem("moinfo.promptDialect", e.target.value); } catch (x) {} ["promptDialect", "mkDialect"].forEach(o => { const z = document.getElementById(o); if (z) z.value = e.target.value; }); }); });
});
