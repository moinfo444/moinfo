'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const ALLOWED_HOSTS = new Set(['chatgpt.com','www.chatgpt.com','gemini.google.com','claude.ai','www.perplexity.ai','chat.deepseek.com','chat.qwen.ai','grok.com','chat.mistral.ai','copilot.microsoft.com']);
const EDITORS = {
 'chatgpt.com': ['#prompt-textarea','div[contenteditable="true"][data-testid="prompt-textarea"]','[contenteditable="true"]'],
 'gemini.google.com': ['rich-textarea [contenteditable="true"]','[contenteditable="true"]','textarea'],
 'claude.ai': ['div[contenteditable="true"]','[contenteditable="true"]','textarea'],
 'www.perplexity.ai': ['textarea','[contenteditable="true"]'],
 'chat.deepseek.com': ['textarea','[contenteditable="true"]'],
 'chat.qwen.ai': ['textarea','[contenteditable="true"]'],
 'grok.com': ['textarea','[contenteditable="true"]'],
 'chat.mistral.ai': ['textarea','[contenteditable="true"]'],
 'copilot.microsoft.com': ['textarea','[contenteditable="true"]']
};
const SENDERS = ['button[data-testid="send-button"]','button[data-testid*="send"]','button[aria-label*="Send"]','button[aria-label*="إرسال"]'];
class BrowserController {
 constructor(playwright){this.pw=playwright;this.browser=null;this.context=null;this.page=null;this.channel=null;this.pending=false;}
 status(){return {running:!!this.browser,channel:this.channel,pageUrl:this.page?.url()||null,promptPrepared:this.pending};}
 async launch(preferred='auto'){
  if(this.browser) return {running:true,channel:this.channel,reused:true};
  const choices=preferred==='auto'?['msedge','chrome','firefox','chromium']:[preferred];
  let last;
  for(const channel of choices){try{
   const profileDir=path.join(os.homedir(),'.moinfo-ai-pro','browser-profile',channel); fs.mkdirSync(profileDir,{recursive:true});
   const opts={headless:false,acceptDownloads:false};
   const engine=channel==='firefox'?this.pw.firefox:this.pw.chromium;
   if(channel==='msedge'||channel==='chrome') opts.channel=channel;
   this.context=await engine.launchPersistentContext(profileDir,opts); this.browser=this.context.browser(); this.channel=channel;
   this.page=this.context.pages()[0]||await this.context.newPage();
   this.page.setDefaultTimeout(12000); this.browser?.on('disconnected',()=>{this.browser=null;this.context=null;this.page=null;this.channel=null;this.pending=false;});
   return {running:true,channel};
  }catch(e){last=e;this.browser=null;}}
  throw new Error(`تعذر تشغيل المتصفح (${choices.join(' / ')}). ثبّت Chromium عبر npm run install-browser أو ثبّت Chrome/Edge. ${last?.message||''}`);
 }
 validateUrl(raw){let u;try{u=new URL(raw);}catch{throw new Error('رابط المنصة غير صالح');} if(u.protocol!=='https:'||!ALLOWED_HOSTS.has(u.hostname)) throw new Error('النطاق غير مسموح به في الوكيل المحلي');return u;}
 async fill({provider,url,prompt}){
  if(typeof prompt!=='string'||!prompt.trim()||prompt.length>30000) throw new Error('النص فارغ أو يتجاوز 30 ألف حرف');
  const u=this.validateUrl(url); if(!this.page) await this.launch('auto');
  await this.page.goto(u.href,{waitUntil:'domcontentloaded',timeout:45000});
  const candidates=EDITORS[u.hostname]||[]; let editor=null;
  for(const selector of candidates){const loc=this.page.locator(selector).first();try{await loc.waitFor({state:'visible',timeout:4500});editor=loc;break;}catch{}}
  if(!editor) throw new Error('لم يتم العثور على محرر النص في هذه المنصة. قد يكون تصميم الموقع تغيّر أو يتطلب تسجيل الدخول.');
  await editor.fill(prompt).catch(async()=>{await editor.click();await this.page.keyboard.insertText(prompt);});
  this.pending=true; return {prepared:true,provider:provider||u.hostname,url:u.href,submitted:false,message:'تم إدخال النص فقط. راجع محتواه داخل المنصة ثم اضغط إرسال من واجهة التطبيق عند الموافقة.'};
 }
 async submit(){if(!this.page||!this.pending) throw new Error('لا يوجد نص جاهز للإرسال'); const u=new URL(this.page.url()); if(!ALLOWED_HOSTS.has(u.hostname)) throw new Error('النطاق الحالي غير معتمد'); const beforeText=await this.extractResponseText(); let button=null;
  for(const selector of SENDERS){const loc=this.page.locator(selector).last();try{if(await loc.isVisible()&&await loc.isEnabled()){button=loc;break;}}catch{}}
  if(!button) throw new Error('لم يتم العثور على زر الإرسال؛ أرسل يدوياً من صفحة المنصة');
  await button.click(); this.pending=false; return {submitted:true,url:this.page.url(),beforeText,message:'تم الضغط على زر الإرسال. جارٍ انتظار الرد.'};
 }
 async extractResponseText(){
  const selectors=['[data-message-author-role="assistant"]','[data-testid*="assistant"]','.markdown','.prose'];
  for(const selector of selectors){try{const loc=this.page.locator(selector).last();if(await loc.count()){const value=(await loc.innerText().catch(()=>'' )).trim();if(value.length>25)return value.slice(0,20000);}}catch{}}return '';
 }
 async waitForResponse(timeoutMs=180000,beforeText=''){
  const start=Date.now();let previous='';let stable=0;while(Date.now()-start<timeoutMs){const current=await this.extractResponseText();if(current&&current!==beforeText){if(current===previous)stable++;else stable=0;previous=current;if(stable>=3)return {received:true,text:current,waitedMs:Date.now()-start};}await this.page.waitForTimeout(1200);}return {received:false,text:previous,waitedMs:Date.now()-start,warning:'انتهت مهلة انتظار الرد أو لم يمكن التقاطه؛ راجع المتصفح.'};
 }
 async close(){if(this.browser) await this.browser.close().catch(()=>{});this.browser=null;this.context=null;this.page=null;this.channel=null;this.pending=false;}
}
module.exports={BrowserController,ALLOWED_HOSTS};
