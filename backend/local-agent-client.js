/* Client bridge: GitHub Pages -> explicitly paired localhost agent. */
(() => {
 'use strict';
 const BASE='http://127.0.0.1:4179';
 const $=id=>document.getElementById(id);
 let pairedToken='';
 const token=()=>pairedToken||($('localAgentToken')?.value||'').trim();
 async function pair(){const r=await fetch(BASE+'/v1/pair',{cache:'no-store'});const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok||!d.token)throw new Error(d.error||'تعذر اقتران الوكيل');pairedToken=d.token;if($('localAgentToken'))$('localAgentToken').value=d.token;return d;}
 const status=(message,ok=false)=>{const el=$('localAgentStatus');if(el){el.textContent=message;el.style.color=ok?'#16834a':'#b45309';}};
 async function call(path,body){if(!token())throw new Error('لم يكتمل اقتران الوكيل بعد. شغّل ملف الإعداد ثم اضغط تحقق من اكتمال الإعداد.');const response=await fetch(BASE+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json','X-Agent-Token':token()},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(path=== '/v1/browser/submit' ? 190000 : 50000)});const data=await response.json().catch(()=>({}));if(!response.ok||!data.ok)throw new Error(data.error||`HTTP ${response.status}`);return data;}
 function prompt(){const value=($('promptOutput')?.textContent||'').trim();return value||($('taskInput')?.value||'').trim();}
 function provider(){const key=$('providerSelect')?.value||'chatgpt';const map={chatgpt:['ChatGPT','https://chatgpt.com/'],gemini:['Gemini','https://gemini.google.com/app'],claude:['Claude','https://claude.ai/new'],perplexity:['Perplexity','https://www.perplexity.ai/'],deepseek:['DeepSeek','https://chat.deepseek.com/'],qwen:['Qwen','https://chat.qwen.ai/'],grok:['Grok','https://grok.com/'],mistral:['Mistral','https://chat.mistral.ai/'],copilot:['Copilot','https://copilot.microsoft.com/']};if(!map[key])throw new Error('المنصة المحددة غير مدعومة بعد في الوكيل المحلي');return map[key];}
 async function run(fn,success){try{const r=await fn();status(success(r),true);return r;}catch(e){status('تعذر التنفيذ: '+e.message);return null;}}
 window.moinfoLocalAgent={fillPrompt:async(providerKey,text)=>{const map={chatgpt:['ChatGPT','https://chatgpt.com/'],gemini:['Gemini','https://gemini.google.com/app'],claude:['Claude','https://claude.ai/new'],perplexity:['Perplexity','https://www.perplexity.ai/'],deepseek:['DeepSeek','https://chat.deepseek.com/'],qwen:['Qwen','https://chat.qwen.ai/'],grok:['Grok','https://grok.com/'],mistral:['Mistral','https://chat.mistral.ai/'],copilot:['Copilot','https://copilot.microsoft.com/']};const selected=map[providerKey];if(!selected)throw new Error('هذه المنصة غير مدعومة بعد في الوكيل المحلي. اختر ChatGPT أو Gemini أو Claude أو إحدى المنصات المدعومة.');const [name,url]=selected;return call('/v1/browser/fill',{provider:name,url,prompt:text});}};
 document.addEventListener('DOMContentLoaded',()=>{
  const marker='moinfo_agent_setup_v1';
  const done=localStorage.getItem(marker)==='complete';
  const notice=$('agentSetupNotice');
  if(notice && !done) notice.hidden=false;
  $('agentSetupDownloadBtn')?.addEventListener('click',()=>{const L=["@echo off", "setlocal", "set \"PSFILE=%TEMP%\\Moinfo-AI-Pro-Setup.ps1\"", "powershell.exe -NoProfile -ExecutionPolicy Bypass -Command \"$u='https://raw.githubusercontent.com/moinfo444/eltawfer-ai-pro/main/backend/setup-windows.ps1'; Invoke-WebRequest -UseBasicParsing -Uri $u -OutFile '%PSFILE%'; & powershell.exe -NoProfile -ExecutionPolicy Bypass -File '%PSFILE%'\"", "if errorlevel 1 echo Setup did not complete. Review the error above.", "pause"];const blob=new Blob([L.join('\r\n')+'\r\n'],{type:'application/octet-stream'});const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download='Moinfo-AI-Pro-Setup.cmd';a.style.display='none';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},1500);status('تم تنزيل ملف الإعداد. شغّله من Windows PowerShell لإكمال تثبيت المتطلبات.');});
  $('agentSetupCheckBtn')?.addEventListener('click',()=>run(async()=>{await pair();const r=await call('/v1/status');localStorage.setItem(marker,'complete');if(notice)notice.hidden=true;return r;},()=> 'اكتمل الإعداد والاقتران بنجاح. لن تظهر رسالة الإعداد مرة أخرى على هذا المتصفح.'));
  if(done){if(notice)notice.hidden=true;pair().then(()=>call('/v1/status')).catch(()=>status('الإعداد محفوظ. شغّل خدمة الوكيل المحلي على جهازك للاتصال بالأتمتة.'));}
  $('agentCheckBtn')?.addEventListener('click',()=>run(()=>call('/v1/status'),r=>`الخادم والرمز صحيحان. حالة المتصفح: ${r.browser.running?'يعمل':'متوقف'}.`));
  $('agentLaunchBtn')?.addEventListener('click',()=>run(()=>call('/v1/browser/launch',{browser:$('localAgentBrowser')?.value||'auto'}),r=>`المتصفح يعمل: ${r.channel||'جاهز'}.`));
  $('agentFillBtn')?.addEventListener('click',()=>run(()=>{const [name,url]=provider();const p=prompt();if(!p)throw new Error('أنشئ البرومت أولاً');return call('/v1/browser/fill',{provider:name,url,prompt:p});},r=>r.message||'تم إدخال البرومت. راجعه قبل الإرسال.'));
  $('agentSubmitBtn')?.addEventListener('click',()=>{if(!confirm('هل راجعت النص والوجهة وتوافق على الضغط على زر الإرسال داخل المنصة؟'))return;run(()=>call('/v1/browser/submit',{confirmed:true}),r=>{const output=$('localAgentResult');if(output)output.value=r.text||'';return r.received?('تم التقاط الرد بعد '+Math.round(r.waitedMs/1000)+' ثانية.'):('تم الإرسال لكن لم يتم التقاط رد مكتمل. '+(r.warning||''));});});
  $('agentCloseBtn')?.addEventListener('click',()=>run(()=>call('/v1/browser/close',{}),()=> 'تم إغلاق المتصفح المحلي.'));
 });
})();
