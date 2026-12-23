import base64,json,os
src='src/'
js=["const esc=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));"]
for f in ['fig.js','ex_lower.js','ex_upper.js','ex_core.js','ex_new.js','strength.js','content.js','motion.js','app.js']: js.append(open(src+f).read())
icon=base64.b64encode(open(src+'icon180.png','rb').read()).decode()
css=open(src+'style.css').read()
html=f'''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>body sculpting</title>
<meta name="color-scheme" content="dark light">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="body">
<meta name="theme-color" content="#08080a">
<link rel="apple-touch-icon" href="data:image/png;base64,{icon}">
<link rel="icon" href="data:image/png;base64,{icon}">
<link rel="manifest" href="manifest.json">
<style>{css}</style></head><body>
<main class="wrap" id="view"><p class="mu">불러오는 중…</p></main>
<div class="tbar" id="tbar" aria-live="polite"></div>
<nav class="tabs" id="tabs" aria-label="탭"></nav>
<div class="sheet" id="sheet" aria-hidden="true"></div>
<div class="motw" id="mot" role="dialog" aria-label="motivation"></div>
<div class="dlg" id="dlg"></div>
<div class="toast" id="toast" role="status"></div>
<script>{{
{chr(10).join(js)}
}}
try{{if('serviceWorker' in navigator&&window.top===window&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{{}})}}catch(e){{}}
</script></body></html>'''
os.makedirs('dist',exist_ok=True)
open('dist/index.html','w').write(html)
open('dist/manifest.json','w').write(json.dumps({"name":"body sculpting handbook","short_name":"body","start_url":"./","display":"standalone","background_color":"#08080a","theme_color":"#08080a","icons":[{"src":"icon512.png","sizes":"512x512","type":"image/png"},{"src":"icon180.png","sizes":"180x180","type":"image/png"}]},ensure_ascii=False,indent=1))
ekf=sorted(os.listdir('ek'));open('dist/sw.js','w').write('const EK='+json.dumps(['ek/'+f for f in ekf if f.endswith('.png')])+';'+"""const C='bsh-v5';self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.json','icon180.png','icon512.png'].concat(EK))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)))});""")
import shutil
for f in ['icon180.png','icon512.png']: shutil.copy(src+f,'dist/'+f)
shutil.rmtree('dist/ek',ignore_errors=True);shutil.copytree('ek','dist/ek')
print(len(html)//1024,'KB')
