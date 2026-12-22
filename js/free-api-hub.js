(function(){
  const pEl = document.getElementById('faProvider');
  if(!pEl) return;
  const mEl = document.getElementById('faModel');
  const kEl = document.getElementById('faKey');
  const prEl = document.getElementById('faPrompt');
  const outEl = document.getElementById('faOutput');

  const SESSION_KEYS = 'aicos_session_api_keys_v4';
  const LOCAL_KEYS = 'aicos_local_api_keys_v4';
  const STORAGE_PREF = 'aicos_key_storage_mode_v4';
  const META_KEY = 'aicos_api_meta_v4';

  const CFG = {
    gemini: {
      name: 'Gemini (Google AI Studio)',
      model: 'gemini-2.5-flash',
      keyField: 'g',
      getKeyUrl: 'https://aistudio.google.com/apikey',
      stepsHtml: 'الخطوات: سجّل الدخول بحساب Google ← اضغط Create API Key ← انسخ المفتاح.',
      models: [
        { value: 'gemini-2.5-flash', label: 'gemini-2.5-flash (موصى به — سريع ومتوازن)' },
        { value: 'gemini-2.5-pro', label: 'gemini-2.5-pro (أعلى دقة للتحليل)' },
        { value: 'gemini-2.0-flash', label: 'gemini-2.0-flash (بديل مستقر)' }
      ],
      url: m => 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent'
    },
    groq: {
      name: 'Groq Cloud (Llama / Qwen)',
      model: 'llama-3.3-70b-versatile',
      keyField: 'q',
      getKeyUrl: 'https://console.groq.com/keys',
      stepsHtml: 'الخطوات: سجّل الدخول ← افتح API Keys ← اضغط Create API Key ← انسخ المفتاح.',
      models: [
        { value: 'llama-3.3-70b-versatile', label: 'llama-3.3-70b-versatile (موصى به — قوي وسريع)' },
        { value: 'llama-3.1-8b-instant', label: 'llama-3.1-8b-instant (فائق السرعة)' },
        { value: 'qwen-qwq-32b', label: 'qwen-qwq-32b (ممتاز للمحاسبة والمنطق)' }
      ],
      url: () => 'https://api.groq.com/openai/v1/chat/completions'
    },
    openrouter: { name: 'OpenRouter (:free)', model: 'meta-llama/llama-3.3-70b-instruct:free', keyField: 'o', url: () => 'https://openrouter.ai/api/v1/chat/completions' },
    deepseek: { name: 'DeepSeek', model: 'deepseek-chat', keyField: 'd', url: () => 'https://api.deepseek.com/chat/completions' },
    openai: { name: 'OpenAI Compatible', model: 'gpt-4o-mini', keyField: 'a', url: () => 'https://api.openai.com/v1/chat/completions' },
    ollama: { name: 'Ollama محلي', model: 'llama3.2', keyField: '', url: () => 'http://localhost:11434/api/chat' }
  };

  function safeModel(raw, fallback){
    const cleaned = String(raw || '').trim();
    if(/^[A-Za-z0-9._:/-]{1,100}$/.test(cleaned)) return cleaned;
    return fallback;
  }

  function shQuote(str){
    return "'" + String(str).replace(/'/g, "'\\''") + "'";
  }

  function pyStr(str){
    return JSON.stringify(String(str)).replace(/[\u2028\u2029]/g, ch => ch === '\u2028' ? '\\u2028' : '\\u2029');
  }

  function friendlyHttpHint(st, prov){
    const alt = prov === 'gemini' ? 'Groq' : 'Gemini';
    if(st === 503) return 'ضغط مؤقت على الخادم — أعد المحاولة أو بدّل النموذج.';
    if(st === 429) return `تم تجاوز حد الطلبات المجانية — انتظر دقيقة أو جرّب ${alt}.`;
    if(st === 401 || st === 403) return 'المفتاح غير صحيح أو منتهي — تأكد من نسخه كاملاً بدون مسافات إضافية.';
    if(st === 404) return 'اسم النموذج غير موجود لهذا المفتاح — اختر نموذجاً آخر من القائمة.';
    return 'خطأ في الاستجابة من المزوّد.';
  }

  function readStoredKeys(){
    try {
      const localRaw = localStorage.getItem(LOCAL_KEYS);
      if(localRaw){
        const parsed = JSON.parse(localRaw);
        if(parsed && Object.values(parsed).some(v => String(v || '').trim().length > 0)){
          return { store: 'local', keys: parsed };
        }
      }
      const sessRaw = sessionStorage.getItem(SESSION_KEYS);
      if(sessRaw){
        const parsed = JSON.parse(sessRaw);
        if(parsed && Object.values(parsed).some(v => String(v || '').trim().length > 0)){
          return { store: 'session', keys: parsed };
        }
      }
    } catch {}
    return { store: 'none', keys: {} };
  }

  function saveKeyForVc(prov, key, model, remember){
    const cfg = CFG[prov];
    if(!cfg || !cfg.keyField) return { ok: false, msg: 'Ollama محلي ولا يحتاج إلى مفتاح API في الشركات الافتراضية.' };
    const cleanKey = String(key || '').trim();
    if(!cleanKey) return { ok: false, msg: 'أدخل مفتاح API أولاً قبل التفعيل.' };

    try {
      const existing = readStoredKeys().keys || {};
      const next = Object.assign({ g:'', q:'', o:'', a:'', d:'', webhookToken:'' }, existing);
      next[cfg.keyField] = cleanKey;

      const meta = {
        provider: prov,
        model: safeModel(model, cfg.model),
        remembered: !!remember,
        verifiedAt: new Date().toISOString()
      };

      if(remember){
        sessionStorage.removeItem(SESSION_KEYS);
        localStorage.setItem(LOCAL_KEYS, JSON.stringify(next));
        localStorage.setItem(STORAGE_PREF, 'local');
        localStorage.setItem(META_KEY, JSON.stringify(meta));
      } else {
        localStorage.removeItem(LOCAL_KEYS);
        sessionStorage.setItem(SESSION_KEYS, JSON.stringify(next));
        localStorage.setItem(STORAGE_PREF, 'session');
        sessionStorage.setItem(META_KEY, JSON.stringify(meta));
      }
      return { ok: true, mode: remember ? 'local' : 'session', meta };
    } catch {
      return { ok: false, msg: 'تعذر الحفظ في تخزين المتصفح (تحقق من إعدادات الخصوصية).' };
    }
  }

  function wipeAllKeys(){
    if(kEl) kEl.value = '';
    const bKey = document.getElementById('faBeginKey');
    if(bKey) bKey.value = '';
    const wiped = [];
    try { sessionStorage.removeItem('aicos_session_api_keys_v4'); wiped.push('sessionStorage'); } catch {}
    try { localStorage.removeItem('aicos_local_api_keys_v4'); wiped.push('localStorage'); } catch {}
    try { sessionStorage.removeItem(META_KEY); localStorage.removeItem(META_KEY); } catch {}
    setStatusBar('idle', '⚪ غير مربوط حالياً — الشركات الافتراضية تعمل بالوضع التجريبي', 'تم مسح المفتاح من جهازك بنجاح.');
    const fb = document.getElementById('faBeginFeedback');
    if(fb) fb.textContent = '';
    return wiped;
  }

  /* ===== Status Bar ===== */
  const statusBar = document.getElementById('faStatusBar');
  const statusTitle = document.getElementById('faStatusTitle');
  const statusSub = document.getElementById('faStatusSub');
  const goVcBtn = document.getElementById('faGoVcBtn');
  const quickClearBtn = document.getElementById('faQuickClearBtn');

  function setStatusBar(state, title, sub){
    if(!statusBar) return;
    if(statusTitle) statusTitle.textContent = title;
    if(statusSub) statusSub.textContent = sub;
    if(state === 'connected'){
      statusBar.style.borderColor = 'rgba(34,197,94,.55)';
      if(goVcBtn) goVcBtn.style.display = 'inline-flex';
      if(quickClearBtn) quickClearBtn.style.display = 'inline-flex';
    } else if(state === 'error'){
      statusBar.style.borderColor = 'rgba(239,68,68,.55)';
      if(goVcBtn) goVcBtn.style.display = 'none';
      if(quickClearBtn) quickClearBtn.style.display = 'none';
    } else if(state === 'testing'){
      statusBar.style.borderColor = 'rgba(139,92,246,.6)';
      if(goVcBtn) goVcBtn.style.display = 'none';
      if(quickClearBtn) quickClearBtn.style.display = 'none';
    } else {
      statusBar.style.borderColor = 'rgba(245,158,11,.4)';
      if(goVcBtn) goVcBtn.style.display = 'none';
      if(quickClearBtn) quickClearBtn.style.display = 'none';
    }
  }

  function hydrateSavedStatus(){
    const saved = readStoredKeys();
    if(saved.store === 'none') return;
    let meta = null;
    try {
      meta = JSON.parse(localStorage.getItem(META_KEY) || sessionStorage.getItem(META_KEY) || 'null');
    } catch {}
    let prov = meta?.provider;
    if(!prov){
      for(const [k, v] of Object.entries(CFG)){
        if(v.keyField && saved.keys[v.keyField]) { prov = k; break; }
      }
    }
    const cfg = CFG[prov] || CFG.gemini;
    const model = meta?.model || cfg.model;
    const where = saved.store === 'local'
      ? 'محفوظ دائماً في هذا المتصفح (يبقى بعد إغلاق الصفحة — دون رفعه على GitHub).'
      : 'محفوظ للجلسة الحالية فقط.';
    setStatusBar('connected', `✅ تم الربط بنجاح مع ${cfg.name}`, `${model} — ${where}`);

    const bKey = document.getElementById('faBeginKey');
    const bRem = document.getElementById('faRememberKey');
    if(bKey && cfg.keyField && saved.keys[cfg.keyField]) bKey.value = saved.keys[cfg.keyField];
    if(bRem) bRem.checked = saved.store === 'local';
    if(kEl && cfg.keyField && saved.keys[cfg.keyField]) kEl.value = saved.keys[cfg.keyField];
    if(prov === 'gemini' || prov === 'groq') selectBeginnerProvider(prov, model);
  }

  /* ===== Dual Mode Switcher (Beginner / Developer) ===== */
  const bPanel = document.getElementById('faBeginnerPanel');
  const dPanel = document.getElementById('faDeveloperPanel');

  function setHubMode(mode){
    const isDev = mode === 'developer';
    if(bPanel) bPanel.style.display = isDev ? 'none' : 'block';
    if(dPanel) dPanel.style.display = isDev ? 'block' : 'none';
    document.querySelectorAll('.fa-mode-tab').forEach(btn => {
      const active = btn.dataset.faMode === mode;
      btn.classList.toggle('is-active', active);
      btn.style.fontWeight = active ? '700' : '500';
      btn.style.borderColor = active ? 'rgba(139,92,246,.7)' : '';
    });
  }

  document.querySelectorAll('.fa-mode-tab').forEach(btn => {
    btn.addEventListener('click', () => setHubMode(btn.dataset.faMode || 'beginner'));
  });
  document.getElementById('faJumpDevBtn')?.addEventListener('click', () => setHubMode('developer'));
  quickClearBtn?.addEventListener('click', () => {
    wipeAllKeys();
    outEl.textContent = '🗑️ تم مسح المفتاح من جميع نسخ التخزين المحلية بنجاح.';
  });

  /* ===== Beginner 3-Step Wizard ===== */
  let beginnerProv = 'gemini';
  const bModelSel = document.getElementById('faBeginModel');
  const bKeyInp = document.getElementById('faBeginKey');
  const bSteps = document.getElementById('faBeginSteps');
  const bLink = document.getElementById('faBeginGetKeyLink');
  const bRemChk = document.getElementById('faRememberKey');
  const bFeedback = document.getElementById('faBeginFeedback');

  function selectBeginnerProvider(prov, preferredModel){
    beginnerProv = (prov === 'groq') ? 'groq' : 'gemini';
    const cfg = CFG[beginnerProv];
    document.querySelectorAll('.fa-b-prov').forEach(btn => {
      const on = btn.dataset.bprov === beginnerProv;
      btn.style.borderColor = on ? 'rgba(139,92,246,.75)' : '';
    });
    if(bSteps) bSteps.textContent = cfg.stepsHtml;
    if(bLink) bLink.href = cfg.getKeyUrl;
    if(bModelSel && cfg.models){
      bModelSel.textContent = '';
      cfg.models.forEach(m => {
        const opt = document.createElement('option');
        opt.value = String(m.value || '');
        opt.textContent = String(m.label || m.value || '');
        bModelSel.appendChild(opt);
      });
      if(preferredModel && cfg.models.some(m => m.value === preferredModel)){
        bModelSel.value = preferredModel;
      }
    }
  }

  document.querySelectorAll('.fa-b-prov').forEach(btn => {
    btn.addEventListener('click', () => selectBeginnerProvider(btn.dataset.bprov));
  });

  document.getElementById('faPasteKeyBtn')?.addEventListener('click', async () => {
    try {
      const txt = await navigator.clipboard.readText();
      if(txt && bKeyInp){ bKeyInp.value = txt.trim(); }
    } catch {
      if(bFeedback) bFeedback.textContent = 'المتصفح منع اللصق التلقائي — استخدم Ctrl+V داخل حقل المفتاح.';
      bKeyInp?.focus();
    }
  });

  document.getElementById('faToggleKeyBtn')?.addEventListener('click', () => {
    if(!bKeyInp) return;
    bKeyInp.type = bKeyInp.type === 'password' ? 'text' : 'password';
  });

  async function callProvider(prov, model, key, prompt){
    const cfg = CFG[prov] || CFG.gemini;
    const m = safeModel(model, cfg.model);
    const url = cfg.url(m);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30000);
    try {
      let res;
      if(prov === 'gemini'){
        res = await fetch(url, {
          method: 'POST', signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
      } else if(prov === 'ollama'){
        res = await fetch(url, {
          method: 'POST', signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: m, stream: false, messages: [{ role: 'user', content: prompt }] })
        });
      } else {
        res = await fetch(url, {
          method: 'POST', signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
          body: JSON.stringify({ model: m, messages: [{ role: 'user', content: prompt }] })
        });
      }
      if(!res.ok){
        return { ok: false, status: res.status, hint: friendlyHttpHint(res.status, prov) };
      }
      const data = await res.json();
      const text = prov === 'gemini' ? (data?.candidates?.[0]?.content?.parts?.[0]?.text || JSON.stringify(data, null, 2))
        : prov === 'ollama' ? (data?.message?.content || JSON.stringify(data, null, 2))
        : (data?.choices?.[0]?.message?.content || JSON.stringify(data, null, 2));
      return { ok: true, text };
    } catch(err) {
      return {
        ok: false,
        hint: err && err.name === 'AbortError'
          ? 'انتهت مهلة الاتصال (30 ثانية) — حاول مرة أخرى.'
          : 'تعذّر الاتصال بالمزوّد حالياً — تأكد من اتصال الإنترنت (أو جرّب مزوّداً آخر).'
      };
    } finally {
      clearTimeout(timer);
    }
  }

  document.getElementById('faVerifyAndActivateBtn')?.addEventListener('click', async () => {
    const key = (bKeyInp?.value || '').trim();
    const model = (bModelSel?.value || CFG[beginnerProv].model);
    const remember = !!(bRemChk?.checked);
    const cfg = CFG[beginnerProv];

    if(!key || key.length < 10){
      setStatusBar('error', '⚠️ المفتاح غير صالح', 'يرجى لصق مفتاح API صحيح قبل الضغط على التفعيل.');
      if(bFeedback) bFeedback.textContent = '❌ الحقل فارغ أو قصير جداً — انسخ المفتاح كاملاً من البوابة في الخطوة 1.';
      return;
    }

    setStatusBar('testing', '⏳ جاري فحص الاتصال وتفعيل المفتاح...', 'يتم التحقق من صلاحية المفتاح مباشرة من متصفحك.');
    if(bFeedback) bFeedback.textContent = '⏳ جاري اختبار الاتصال مع ' + cfg.name + '...';

    const result = await callProvider(beginnerProv, model, key, 'أجب بكلمة واحدة فقط: جاهز');
    if(!result.ok){
      const msg = result.status ? `HTTP ${result.status}: ${result.hint}` : result.hint;
      setStatusBar('error', '❌ تعذّر ربط المفتاح', result.hint);
      if(bFeedback) bFeedback.textContent = '❌ ' + msg;
      return;
    }

    const saved = saveKeyForVc(beginnerProv, key, model, remember);
    if(!saved.ok){
      setStatusBar('error', '⚠️ تعذر حفظ المفتاح', saved.msg);
      if(bFeedback) bFeedback.textContent = '⚠️ ' + saved.msg;
      return;
    }

    const where = remember
      ? 'محفوظ دائماً في هذا المتصفح (يبقى حتى بعد إغلاق الصفحة — دون رفعه على GitHub).'
      : 'محفوظ للجلسة الحالية فقط.';
    setStatusBar('connected', `✅ تم الربط بنجاح مع ${cfg.name}`, `${model} — ${where}`);
    if(bFeedback) bFeedback.textContent = '✅ نجح الفحص وتم التفعيل في الشركات الافتراضية! يمكنك الضغط على «الانتقال إلى الشركات الافتراضية» في الأعلى.';
  });

  /* ===== Developer Mode Tools (Preserved 100%) ===== */
  pEl.addEventListener('change', () => {
    const c = CFG[pEl.value] || CFG.gemini;
    mEl.value = c.model;
  });

  function buildSnippet(kind){
    const prov = pEl.value;
    const cfg = CFG[prov] || CFG.gemini;
    const model = safeModel(mEl.value, cfg.model);
    const prompt = (prEl.value || 'مرحباً').trim();
    const url = cfg.url(model);

    if(prov === 'gemini'){
      const payload = { contents: [{ parts: [{ text: prompt }] }] };
      const jsonBody = JSON.stringify(payload);
      if(kind === 'curl'){
        return `curl -sS -X POST ${shQuote(url)} \\\n  -H 'Content-Type: application/json' \\\n  -H 'x-goog-api-key: YOUR_API_KEY' \\\n  -d ${shQuote(jsonBody)}`;
      }
      if(kind === 'python'){
        return `import os, requests\nurl = ${pyStr(url)}\nheaders = {"Content-Type": "application/json", "x-goog-api-key": os.environ["GEMINI_API_KEY"]}\npayload = {"contents": [{"parts": [{"text": ${pyStr(prompt)}}]}]}\nr = requests.post(url, headers=headers, json=payload, timeout=30)\nr.raise_for_status()\nprint(r.json())`;
      }
      return `const res = await fetch(${JSON.stringify(url)}, {\n  method: "POST",\n  headers: { "Content-Type": "application/json", "x-goog-api-key": "YOUR_API_KEY" },\n  body: JSON.stringify({ contents: [{ parts: [{ text: ${JSON.stringify(prompt)} }] }] })\n});\nconsole.log(await res.json());`;
    }

    if(prov === 'ollama'){
      const payload = { model, stream: false, messages: [{ role: 'user', content: prompt }] };
      const jsonBody = JSON.stringify(payload);
      if(kind === 'curl'){
        return `curl -sS -X POST ${shQuote(url)} \\\n  -H 'Content-Type: application/json' \\\n  -d ${shQuote(jsonBody)}`;
      }
      if(kind === 'python'){
        return `import requests\nr = requests.post(${pyStr(url)}, json={"model": ${pyStr(model)}, "stream": False, "messages": [{"role": "user", "content": ${pyStr(prompt)}}]}, timeout=60)\nr.raise_for_status()\nprint(r.json()["message"]["content"])`;
      }
      return `const res = await fetch(${JSON.stringify(url)}, {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(${jsonBody})\n});\nconsole.log(await res.json());`;
    }

    const payload = { model, messages: [{ role: 'user', content: prompt }] };
    const jsonBody = JSON.stringify(payload);
    if(kind === 'curl'){
      return `curl -sS -X POST ${shQuote(url)} \\\n  -H 'Content-Type: application/json' \\\n  -H 'Authorization: Bearer YOUR_API_KEY' \\\n  -d ${shQuote(jsonBody)}`;
    }
    if(kind === 'python'){
      return `import os, requests\nr = requests.post(${pyStr(url)}, headers={"Authorization": f"Bearer {os.environ['API_KEY']}"}, json={"model": ${pyStr(model)}, "messages": [{"role": "user", "content": ${pyStr(prompt)}}]}, timeout=30)\nr.raise_for_status()\nprint(r.json()["choices"][0]["message"]["content"])`;
    }
    return `const res = await fetch(${JSON.stringify(url)}, {\n  method: "POST",\n  headers: { "Content-Type": "application/json", "Authorization": "Bearer YOUR_API_KEY" },\n  body: JSON.stringify(${jsonBody})\n});\nconsole.log(await res.json());`;
  }

  document.getElementById('faGenFetchBtn').onclick = () => { outEl.textContent = buildSnippet('fetch'); };
  document.getElementById('faGenPythonBtn').onclick = () => { outEl.textContent = buildSnippet('python'); };
  document.getElementById('faGenCurlBtn').onclick = () => { outEl.textContent = buildSnippet('curl'); };
  document.getElementById('faCopyOutBtn').onclick = () => {
    navigator.clipboard?.writeText(outEl.textContent).then(() => { outEl.textContent += '\n\n✅ تم نسخ النص إلى الحافظة.'; }).catch(() => {});
  };

  document.getElementById('faClearKeyBtn').onclick = () => {
    const wiped = wipeAllKeys();
    outEl.textContent = '🗑️ تم مسح المفتاح من الحقل ومن جميع نسخ التخزين المحلية (' + (wiped.join(' + ') || 'RAM') + ') بنجاح.';
  };

  document.getElementById('faApplyVcBtn').onclick = () => {
    const prov = pEl.value, cfg = CFG[prov], key = kEl.value.trim();
    const remember = !!(document.getElementById('faDevRememberKey')?.checked);
    const saved = saveKeyForVc(prov, key, mEl.value, remember);
    if(!saved.ok){ outEl.textContent = '⚠️ ' + saved.msg; return; }
    const msg = remember
      ? '✅ تم حفظ المفتاح دائماً في هذا المتصفح (localStorage) للشركات الافتراضية دون رفعه على GitHub.'
      : '✅ تم حفظ المفتاح محلياً في جلسة المتصفح فقط (Session Storage) للشركات الافتراضية.';
    outEl.textContent = msg;
    setStatusBar('connected', `✅ تم الربط بنجاح مع ${cfg.name}`, `${saved.meta.model} — ${remember ? 'محفوظ دائماً على جهازك' : 'محفوظ لهذه الجلسة فقط'}`);
  };

  document.getElementById('faTestBtn').onclick = async () => {
    const prov = pEl.value, cfg = CFG[prov] || CFG.gemini;
    const model = safeModel(mEl.value, cfg.model);
    const prompt = (prEl.value || 'مرحباً').trim();
    const key = kEl.value.trim();
    if(prov !== 'ollama' && !key){ outEl.textContent = '⚠️ أدخل مفتاح API الخاص بك أولاً لتجربة الاستدعاء الحي، أو اختر Ollama محلي.'; return; }
    outEl.textContent = '⏳ جاري اختبار الاستدعاء...';
    const result = await callProviderWithFallback(prov, model, key, prompt);
    if(!result.ok){
      outEl.textContent = result.status ? `❌ HTTP ${result.status}: ${result.hint}` : `⚠️ ${result.hint}`;
      return;
    }
    outEl.textContent = '✅ نجح الاتصال!' + (result.fallbackNote ? '\n🔄 ' + result.fallbackNote : '') + '\n\n' + result.text;
  };

  // Search & category filter across freeApiHubTab links
  const hub = document.getElementById('freeApiHubTab');
  const sInput = document.getElementById('faSearchInput');
  let activeCat = 'all';
  function applyHubFilter(){
    if(!hub) return;
    const q = (sInput?.value || '').trim().toLowerCase();
    hub.querySelectorAll('#faDeveloperPanel a.btn-soft, #faDeveloperPanel li').forEach(el => {
      const href = (el.getAttribute('href') || el.querySelector('a')?.getAttribute('href') || '').toLowerCase();
      const text = (el.textContent || '').toLowerCase();
      const isGh = href.includes('github.com');
      const isLoc = href.includes('ollama.com') || href.includes('lmstudio.ai') || href.includes('jan.ai') || href.includes('koboldcpp');
      const catOk = activeCat === 'all' || (activeCat === 'github' && isGh) || (activeCat === 'local' && isLoc) || (activeCat === 'official' && !isGh && !isLoc);
      const qOk = !q || text.includes(q) || href.includes(q);
      el.style.display = (catOk && qOk) ? '' : 'none';
    });
  }
  sInput?.addEventListener('input', applyHubFilter);
  hub?.querySelectorAll('.fa-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.faCat || 'all';
      applyHubFilter();
    });
  });


  /* ===== Load free_api_hub config centrally from data/providers.json ===== */
  async function loadCentralProviders(){
    try {
      const res = await fetch('./data/providers.json', { cache: 'no-store' });
      if(!res.ok) return;
      const data = await res.json();
      const bp = data?.free_api_hub?.beginner_providers;
      if(!bp) return;
      Object.entries(bp).forEach(([k, info]) => {
        if(CFG[k]){
          if(info.defaultModel) CFG[k].model = info.defaultModel;
          if(info.getKeyUrl) CFG[k].getKeyUrl = info.getKeyUrl;
          if(Array.isArray(info.models) && info.models.length) CFG[k].models = info.models;
        }
      });
      selectBeginnerProvider(beginnerProv, bModelSel?.value);
    } catch {}
  }

  /* ===== Automatic Fallback on HTTP 429 (Gemini <-> Groq) ===== */
  async function callProviderWithFallback(prov, model, key, prompt){
    const primary = await callProvider(prov, model, key, prompt);
    if(primary.ok || primary.status !== 429) return primary;
    const altProv = prov === 'gemini' ? 'groq' : (prov === 'groq' ? 'gemini' : null);
    if(!altProv) return primary;
    const altField = CFG[altProv]?.keyField;
    const saved = readStoredKeys().keys || {};
    const altKey = altField ? String(saved[altField] || '').trim() : '';
    if(!altKey) return primary;
    const altRes = await callProvider(altProv, CFG[altProv].model, altKey, prompt);
    if(altRes.ok){
      altRes.usedFallback = altProv;
      altRes.fallbackNote = `تم التحويل تلقائياً إلى ${CFG[altProv].name} بسبب تجاوز الحد المجاني (429) في ${CFG[prov].name}.`;
    }
    return altRes;
  }

  /* ===== Arabic Voice Input via Web Speech API (Zero Cost) ===== */
  function attachArabicVoice(btnId, targetEl){
    const btn = document.getElementById(btnId);
    if(!btn || !targetEl) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!SR){
      btn.title = 'متصفحك لا يدعم الإملاء الصوتي (استخدم Chrome أو Edge)';
      btn.style.opacity = '0.55';
      btn.addEventListener('click', () => {
        if(outEl) outEl.textContent = 'ℹ️ متصفحك لا يدعم Web Speech API — جرّب Chrome أو Edge للإملاء الصوتي بالعربية.';
      });
      return;
    }
    let rec = null, listening = false;
    btn.addEventListener('click', () => {
      if(listening && rec){ rec.stop(); return; }
      rec = new SR();
      rec.lang = 'ar-SA';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      listening = true;
      const orig = btn.textContent;
      btn.textContent = '🔴 جارٍ الاستماع...';
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || '';
        if(transcript){
          targetEl.value = (targetEl.value ? targetEl.value.trim() + ' ' : '') + transcript;
          targetEl.dispatchEvent(new Event('input', { bubbles: true }));
        }
      };
      rec.onerror = () => { listening = false; btn.textContent = orig; };
      rec.onend = () => { listening = false; btn.textContent = orig; };
      try { rec.start(); } catch { listening = false; btn.textContent = orig; }
    });
  }

  attachArabicVoice('faVoicePromptBtn', prEl);
  loadCentralProviders();
  window.moinfoCallWithFallback = callProviderWithFallback;

  // Init
  selectBeginnerProvider('gemini');
  hydrateSavedStatus();
})();
