import{V as $e,M as Be,N as qe,O as pt,P as Pe,t as me,R as ss,U as Se,W as _e,X as as,Y as is,Z as ls,$ as ns,a0 as rs,a1 as Ge,c as os,a2 as ht,a3 as ze,a4 as ds,a5 as cs,a6 as vs,a7 as us,a8 as Ke}from"./index-DyEvoS_L.js";function ps(e,t){if(e.match(/^[a-z]+:\/\//i))return e;if(e.match(/^\/\//))return window.location.protocol+e;if(e.match(/^[a-z]+:/i))return e;const l=document.implementation.createHTMLDocument(),s=l.createElement("base"),r=l.createElement("a");return l.head.appendChild(s),l.body.appendChild(r),t&&(s.href=t),r.href=e,r.href}const hs=(()=>{let e=0;const t=()=>`0000${(Math.random()*36**4<<0).toString(36)}`.slice(-4);return()=>(e+=1,`u${t()}${e}`)})();function ye(e){const t=[];for(let l=0,s=e.length;l<s;l++)t.push(e[l]);return t}let Ce=null;function Mt(e={}){return Ce||(e.includeStyleProperties?(Ce=e.includeStyleProperties,Ce):(Ce=ye(window.getComputedStyle(document.documentElement)),Ce))}function He(e,t){const s=(e.ownerDocument.defaultView||window).getComputedStyle(e).getPropertyValue(t);return s?parseFloat(s.replace("px","")):0}function bs(e){const t=He(e,"border-left-width"),l=He(e,"border-right-width");return e.clientWidth+t+l}function fs(e){const t=He(e,"border-top-width"),l=He(e,"border-bottom-width");return e.clientHeight+t+l}function It(e,t={}){const l=t.width||bs(e),s=t.height||fs(e);return{width:l,height:s}}function gs(){let e,t;try{t=process}catch{}const l=t&&t.env?t.env.devicePixelRatio:null;return l&&(e=parseInt(l,10),Number.isNaN(e)&&(e=1)),e||window.devicePixelRatio||1}const ve=16384;function ms(e){(e.width>ve||e.height>ve)&&(e.width>ve&&e.height>ve?e.width>e.height?(e.height*=ve/e.width,e.width=ve):(e.width*=ve/e.height,e.height=ve):e.width>ve?(e.height*=ve/e.width,e.width=ve):(e.width*=ve/e.height,e.height=ve))}function $s(e,t={}){return e.toBlob?new Promise(l=>{e.toBlob(l,t.type?t.type:"image/png",t.quality?t.quality:1)}):new Promise(l=>{const s=window.atob(e.toDataURL(t.type?t.type:void 0,t.quality?t.quality:void 0).split(",")[1]),r=s.length,i=new Uint8Array(r);for(let o=0;o<r;o+=1)i[o]=s.charCodeAt(o);l(new Blob([i],{type:t.type?t.type:"image/png"}))})}function De(e){return new Promise((t,l)=>{const s=new Image;s.onload=()=>{s.decode().then(()=>{requestAnimationFrame(()=>t(s))})},s.onerror=l,s.crossOrigin="anonymous",s.decoding="async",s.src=e})}async function ys(e){return Promise.resolve().then(()=>new XMLSerializer().serializeToString(e)).then(encodeURIComponent).then(t=>`data:image/svg+xml;charset=utf-8,${t}`)}async function ws(e,t,l){const s="http://www.w3.org/2000/svg",r=document.createElementNS(s,"svg"),i=document.createElementNS(s,"foreignObject");return r.setAttribute("width",`${t}`),r.setAttribute("height",`${l}`),r.setAttribute("viewBox",`0 0 ${t} ${l}`),i.setAttribute("width","100%"),i.setAttribute("height","100%"),i.setAttribute("x","0"),i.setAttribute("y","0"),i.setAttribute("externalResourcesRequired","true"),r.appendChild(i),i.appendChild(e),ys(r)}const re=(e,t)=>{if(e instanceof t)return!0;const l=Object.getPrototypeOf(e);return l===null?!1:l.constructor.name===t.name||re(l,t)};function ks(e){const t=e.getPropertyValue("content");return`${e.cssText} content: '${t.replace(/'|"/g,"")}';`}function xs(e,t){return Mt(t).map(l=>{const s=e.getPropertyValue(l),r=e.getPropertyPriority(l);return`${l}: ${s}${r?" !important":""};`}).join(" ")}function Ss(e,t,l,s){const r=`.${e}:${t}`,i=l.cssText?ks(l):xs(l,s);return document.createTextNode(`${r}{${i}}`)}function bt(e,t,l,s){const r=window.getComputedStyle(e,l),i=r.getPropertyValue("content");if(i===""||i==="none")return;const o=hs();try{t.className=`${t.className} ${o}`}catch{return}const b=document.createElement("style");b.appendChild(Ss(o,l,r,s)),t.appendChild(b)}function Cs(e,t,l){bt(e,t,":before",l),bt(e,t,":after",l)}const ft="application/font-woff",gt="image/jpeg",Ls={woff:ft,woff2:ft,ttf:"application/font-truetype",eot:"application/vnd.ms-fontobject",png:"image/png",jpg:gt,jpeg:gt,gif:"image/gif",tiff:"image/tiff",svg:"image/svg+xml",webp:"image/webp"};function As(e){const t=/\.([^./]*?)$/g.exec(e);return t?t[1]:""}function Ye(e){const t=As(e).toLowerCase();return Ls[t]||""}function Ts(e){return e.split(/,/)[1]}function Qe(e){return e.search(/^(data:)/)!==-1}function Bs(e,t){return`data:${t};base64,${e}`}async function Rt(e,t,l){const s=await fetch(e,t);if(s.status===404)throw new Error(`Resource "${s.url}" not found`);const r=await s.blob();return new Promise((i,o)=>{const b=new FileReader;b.onerror=o,b.onloadend=()=>{try{i(l({res:s,result:b.result}))}catch(m){o(m)}},b.readAsDataURL(r)})}const Ze={};function Es(e,t,l){let s=e.replace(/\?.*/,"");return l&&(s=e),/ttf|otf|eot|woff2?/i.test(s)&&(s=s.replace(/.*\//,"")),t?`[${t}]${s}`:s}async function Je(e,t,l){const s=Es(e,t,l.includeQueryParams);if(Ze[s]!=null)return Ze[s];l.cacheBust&&(e+=(/\?/.test(e)?"&":"?")+new Date().getTime());let r;try{const i=await Rt(e,l.fetchRequestInit,({res:o,result:b})=>(t||(t=o.headers.get("Content-Type")||""),Ts(b)));r=Bs(i,t)}catch(i){r=l.imagePlaceholder||"";let o=`Failed to fetch resource: ${e}`;i&&(o=typeof i=="string"?i:i.message),o&&console.warn(o)}return Ze[s]=r,r}async function Ms(e){const t=e.toDataURL();return t==="data:,"?e.cloneNode(!1):De(t)}async function Is(e,t){if(e.currentSrc){const i=document.createElement("canvas"),o=i.getContext("2d");i.width=e.clientWidth,i.height=e.clientHeight,o==null||o.drawImage(e,0,0,i.width,i.height);const b=i.toDataURL();return De(b)}const l=e.poster,s=Ye(l),r=await Je(l,s,t);return De(r)}async function Rs(e,t){var l;try{if(!((l=e==null?void 0:e.contentDocument)===null||l===void 0)&&l.body)return await Ne(e.contentDocument.body,t,!0)}catch{}return e.cloneNode(!1)}async function Fs(e,t){return re(e,HTMLCanvasElement)?Ms(e):re(e,HTMLVideoElement)?Is(e,t):re(e,HTMLIFrameElement)?Rs(e,t):e.cloneNode(Ft(e))}const qs=e=>e.tagName!=null&&e.tagName.toUpperCase()==="SLOT",Ft=e=>e.tagName!=null&&e.tagName.toUpperCase()==="SVG";async function Ps(e,t,l){var s,r;if(Ft(t))return t;let i=[];return qs(e)&&e.assignedNodes?i=ye(e.assignedNodes()):re(e,HTMLIFrameElement)&&(!((s=e.contentDocument)===null||s===void 0)&&s.body)?i=ye(e.contentDocument.body.childNodes):i=ye(((r=e.shadowRoot)!==null&&r!==void 0?r:e).childNodes),i.length===0||re(e,HTMLVideoElement)||await i.reduce((o,b)=>o.then(()=>Ne(b,l)).then(m=>{m&&t.appendChild(m)}),Promise.resolve()),t}function Hs(e,t,l){const s=t.style;if(!s)return;const r=window.getComputedStyle(e);r.cssText?(s.cssText=r.cssText,s.transformOrigin=r.transformOrigin):Mt(l).forEach(i=>{let o=r.getPropertyValue(i);i==="font-size"&&o.endsWith("px")&&(o=`${Math.floor(parseFloat(o.substring(0,o.length-2)))-.1}px`),re(e,HTMLIFrameElement)&&i==="display"&&o==="inline"&&(o="block"),i==="d"&&t.getAttribute("d")&&(o=`path(${t.getAttribute("d")})`),s.setProperty(i,o,r.getPropertyPriority(i))})}function Ds(e,t){re(e,HTMLTextAreaElement)&&(t.innerHTML=e.value),re(e,HTMLInputElement)&&t.setAttribute("value",e.value)}function Ns(e,t){if(re(e,HTMLSelectElement)){const s=Array.from(t.children).find(r=>e.value===r.getAttribute("value"));s&&s.setAttribute("selected","")}}function Os(e,t,l){return re(t,Element)&&(Hs(e,t,l),Cs(e,t,l),Ds(e,t),Ns(e,t)),t}async function Vs(e,t){const l=e.querySelectorAll?e.querySelectorAll("use"):[];if(l.length===0)return e;const s={};for(let i=0;i<l.length;i++){const b=l[i].getAttribute("xlink:href");if(b){const m=e.querySelector(b),E=document.querySelector(b);!m&&E&&!s[b]&&(s[b]=await Ne(E,t,!0))}}const r=Object.values(s);if(r.length){const i="http://www.w3.org/1999/xhtml",o=document.createElementNS(i,"svg");o.setAttribute("xmlns",i),o.style.position="absolute",o.style.width="0",o.style.height="0",o.style.overflow="hidden",o.style.display="none";const b=document.createElementNS(i,"defs");o.appendChild(b);for(let m=0;m<r.length;m++)b.appendChild(r[m]);e.appendChild(o)}return e}async function Ne(e,t,l){return!l&&t.filter&&!t.filter(e)?null:Promise.resolve(e).then(s=>Fs(s,t)).then(s=>Ps(e,s,t)).then(s=>Os(e,s,t)).then(s=>Vs(s,t))}const qt=/url\((['"]?)([^'"]+?)\1\)/g,js=/url\([^)]+\)\s*format\((["']?)([^"']+)\1\)/g,Us=/src:\s*(?:url\([^)]+\)\s*format\([^)]+\)[,;]\s*)+/g;function Ws(e){const t=e.replace(/([.*+?^${}()|\[\]\/\\])/g,"\\$1");return new RegExp(`(url\\(['"]?)(${t})(['"]?\\))`,"g")}function _s(e){const t=[];return e.replace(qt,(l,s,r)=>(t.push(r),l)),t.filter(l=>!Qe(l))}async function Gs(e,t,l,s,r){try{const i=l?ps(t,l):t,o=Ye(t);let b;return r||(b=await Je(i,o,s)),e.replace(Ws(t),`$1${b}$3`)}catch{}return e}function zs(e,{preferredFontFormat:t}){return t?e.replace(Us,l=>{for(;;){const[s,,r]=js.exec(l)||[];if(!r)return"";if(r===t)return`src: ${s};`}}):e}function Pt(e){return e.search(qt)!==-1}async function Ht(e,t,l){if(!Pt(e))return e;const s=zs(e,l);return _s(s).reduce((i,o)=>i.then(b=>Gs(b,o,t,l)),Promise.resolve(s))}async function Le(e,t,l){var s;const r=(s=t.style)===null||s===void 0?void 0:s.getPropertyValue(e);if(r){const i=await Ht(r,null,l);return t.style.setProperty(e,i,t.style.getPropertyPriority(e)),!0}return!1}async function Ks(e,t){await Le("background",e,t)||await Le("background-image",e,t),await Le("mask",e,t)||await Le("-webkit-mask",e,t)||await Le("mask-image",e,t)||await Le("-webkit-mask-image",e,t)}async function Zs(e,t){const l=re(e,HTMLImageElement);if(!(l&&!Qe(e.src))&&!(re(e,SVGImageElement)&&!Qe(e.href.baseVal)))return;const s=l?e.src:e.href.baseVal,r=await Je(s,Ye(s),t);await new Promise((i,o)=>{e.onload=i,e.onerror=t.onImageErrorHandler?(...m)=>{try{i(t.onImageErrorHandler(...m))}catch(E){o(E)}}:o;const b=e;b.decode&&(b.decode=i),b.loading==="lazy"&&(b.loading="eager"),l?(e.srcset="",e.src=r):e.href.baseVal=r})}async function Xs(e,t){const s=ye(e.childNodes).map(r=>Dt(r,t));await Promise.all(s).then(()=>e)}async function Dt(e,t){re(e,Element)&&(await Ks(e,t),await Zs(e,t),await Xs(e,t))}function Qs(e,t){const{style:l}=e;t.backgroundColor&&(l.backgroundColor=t.backgroundColor),t.width&&(l.width=`${t.width}px`),t.height&&(l.height=`${t.height}px`);const s=t.style;return s!=null&&Object.keys(s).forEach(r=>{l[r]=s[r]}),e}const mt={};async function $t(e){let t=mt[e];if(t!=null)return t;const s=await(await fetch(e)).text();return t={url:e,cssText:s},mt[e]=t,t}async function yt(e,t){let l=e.cssText;const s=/url\(["']?([^"')]+)["']?\)/g,i=(l.match(/url\([^)]+\)/g)||[]).map(async o=>{let b=o.replace(s,"$1");return b.startsWith("https://")||(b=new URL(b,e.url).href),Rt(b,t.fetchRequestInit,({result:m})=>(l=l.replace(o,`url(${m})`),[o,m]))});return Promise.all(i).then(()=>l)}function wt(e){if(e==null)return[];const t=[],l=/(\/\*[\s\S]*?\*\/)/gi;let s=e.replace(l,"");const r=new RegExp("((@.*?keyframes [\\s\\S]*?){([\\s\\S]*?}\\s*?)})","gi");for(;;){const m=r.exec(s);if(m===null)break;t.push(m[0])}s=s.replace(r,"");const i=/@import[\s\S]*?url\([^)]*\)[\s\S]*?;/gi,o="((\\s*?(?:\\/\\*[\\s\\S]*?\\*\\/)?\\s*?@media[\\s\\S]*?){([\\s\\S]*?)}\\s*?})|(([\\s\\S]*?){([\\s\\S]*?)})",b=new RegExp(o,"gi");for(;;){let m=i.exec(s);if(m===null){if(m=b.exec(s),m===null)break;i.lastIndex=b.lastIndex}else b.lastIndex=i.lastIndex;t.push(m[0])}return t}async function Ys(e,t){const l=[],s=[];return e.forEach(r=>{if("cssRules"in r)try{ye(r.cssRules||[]).forEach((i,o)=>{if(i.type===CSSRule.IMPORT_RULE){let b=o+1;const m=i.href,E=$t(m).then(k=>yt(k,t)).then(k=>wt(k).forEach(M=>{try{r.insertRule(M,M.startsWith("@import")?b+=1:r.cssRules.length)}catch(C){console.error("Error inserting rule from remote css",{rule:M,error:C})}})).catch(k=>{console.error("Error loading remote css",k.toString())});s.push(E)}})}catch(i){const o=e.find(b=>b.href==null)||document.styleSheets[0];r.href!=null&&s.push($t(r.href).then(b=>yt(b,t)).then(b=>wt(b).forEach(m=>{o.insertRule(m,o.cssRules.length)})).catch(b=>{console.error("Error loading remote stylesheet",b)})),console.error("Error inlining remote css file",i)}}),Promise.all(s).then(()=>(e.forEach(r=>{if("cssRules"in r)try{ye(r.cssRules||[]).forEach(i=>{l.push(i)})}catch(i){console.error(`Error while reading CSS rules from ${r.href}`,i)}}),l))}function Js(e){return e.filter(t=>t.type===CSSRule.FONT_FACE_RULE).filter(t=>Pt(t.style.getPropertyValue("src")))}async function ea(e,t){if(e.ownerDocument==null)throw new Error("Provided element is not within a Document");const l=ye(e.ownerDocument.styleSheets),s=await Ys(l,t);return Js(s)}function Nt(e){return e.trim().replace(/["']/g,"")}function ta(e){const t=new Set;function l(s){(s.style.fontFamily||getComputedStyle(s).fontFamily).split(",").forEach(i=>{t.add(Nt(i))}),Array.from(s.children).forEach(i=>{i instanceof HTMLElement&&l(i)})}return l(e),t}async function sa(e,t){const l=await ea(e,t),s=ta(e);return(await Promise.all(l.filter(i=>s.has(Nt(i.style.fontFamily))).map(i=>{const o=i.parentStyleSheet?i.parentStyleSheet.href:null;return Ht(i.cssText,o,t)}))).join(`
`)}async function aa(e,t){const l=t.fontEmbedCSS!=null?t.fontEmbedCSS:t.skipFonts?null:await sa(e,t);if(l){const s=document.createElement("style"),r=document.createTextNode(l);s.appendChild(r),e.firstChild?e.insertBefore(s,e.firstChild):e.appendChild(s)}}async function ia(e,t={}){const{width:l,height:s}=It(e,t),r=await Ne(e,t,!0);return await aa(r,t),await Dt(r,t),Qs(r,t),await ws(r,l,s)}async function la(e,t={}){const{width:l,height:s}=It(e,t),r=await ia(e,t),i=await De(r),o=document.createElement("canvas"),b=o.getContext("2d"),m=t.pixelRatio||gs(),E=t.canvasWidth||l,k=t.canvasHeight||s;return o.width=E*m,o.height=k*m,t.skipAutoScale||ms(o),o.style.width=`${E}`,o.style.height=`${k}`,t.backgroundColor&&(b.fillStyle=t.backgroundColor,b.fillRect(0,0,o.width,o.height)),b.drawImage(i,0,0,o.width,o.height),o}async function na(e,t={}){const l=await la(e,t);return await $s(l)}function H(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function f(e,t={}){const{multiline:l=!0,bullets:s=!0,italicClass:r=""}=t,i=String(e??"").replace(/\r\n/g,`
`);if(!i)return"";const o=[],b=E=>{const k=`VSCODE_${o.length}`;return o.push(E),k};let m=H(i);return m=m.replace(/`([^`\n]+)`/g,(E,k)=>b(`<code class="vs-inline-code">${k}</code>`)),m=m.replace(/&lt;br(?:\s(?:(?!&gt;|&lt;).)*?)?\s*\/?&gt;/gi,l?"<br/>":" "),m=m.replace(/&lt;(\/?)(b|strong|i|em|u|s|del|mark|sup|sub|code)(?:\s(?:(?!&gt;|&lt;).)*?)?&gt;/gi,(E,k,M)=>{const C=M.toLowerCase();return k?`</${C}>`:C==="code"?'<code class="vs-inline-code">':`<${C}>`}),m=m.replace(/<code class="vs-inline-code">[\s\S]*?<\/code>/gi,E=>b(E)),s&&(m=m.replace(/^([ \t]*)[*-][ \t]+/gm,'$1<span class="vs-rt-bullet">&bull;</span> ')),m=m.replace(/\*\*\*([^\s*](?:[^*\n]*?[^\s*])?)\*\*\*/g,"<strong><em>$1</em></strong>"),m=m.replace(new RegExp("(?<!\\*)\\*\\*([^\\s*](?:[^*\\n]*?[^\\s*])?)\\*\\*(?!\\*)","g"),"<strong>$1</strong>"),m=m.replace(new RegExp("(?<!\\*)\\*([^\\s*](?:[^*\\n]*?[^\\s*])?)\\*(?!\\*)","g"),(E,k)=>r?`<span class="${r}"><em>${k}</em></span>`:`<em>${k}</em>`),m=m.replace(new RegExp("(?<!_)__([^\\s_](?:[^_\\n]*?[^\\s_])?)__(?!_)","g"),"<u>$1</u>"),m=m.replace(/\uE000VSCODE_(\d+)\uE001/g,(E,k)=>o[Number(k)]??""),l?m.replace(/\n/g,"<br/>"):m.replace(/\n/g," ")}function Ot(e="orange"){const t={orange:{top:"#FF8A50",body:"#E8531E",rim:"#B8360A",shadow:"rgba(232, 83, 30, 0.38)"},blue:{top:"#7AA6FF",body:"#2B62F6",rim:"#163EB5",shadow:"rgba(43, 98, 246, 0.36)"},purple:{top:"#AC7DFF",body:"#6D28D9",rim:"#4C1D95",shadow:"rgba(109, 40, 217, 0.36)"}}[e]||{top:"#FF8A50",body:"#E8531E",rim:"#B8360A",shadow:"rgba(232, 83, 30, 0.38)"};return`
    <svg class="vs-pin-svg" viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" style="filter:drop-shadow(0 8px 10px ${t.shadow});">
      <ellipse cx="24" cy="36" rx="14" ry="8" fill="${t.rim}"/>
      <rect x="17" y="18" width="14" height="17" rx="4" fill="${t.body}"/>
      <ellipse cx="24" cy="17" rx="13" ry="8" fill="${t.top}"/>
      <ellipse cx="20" cy="14" rx="5.5" ry="2.6" fill="rgba(255,255,255,0.45)"/>
    </svg>
  `}function Vt(){return`
    <svg class="vs-hand-cursor" viewBox="0 0 36 36" width="38" height="38" aria-hidden="true">
      <path d="M13 6v13l-2.8-2.6a2.3 2.3 0 0 0-3.3.2 2.3 2.3 0 0 0 .2 3.2l7.4 7.5A5 5 0 0 0 18 29h6.5a5 5 0 0 0 5-5v-7.5a2.2 2.2 0 0 0-2.2-2.2c-.6 0-1.1.2-1.5.6v-1.2a2.2 2.2 0 0 0-2.2-2.2c-.6 0-1.2.3-1.6.7v-1.1a2.2 2.2 0 0 0-2.2-2.2c-.7 0-1.3.3-1.7.8V6a2.3 2.3 0 0 0-4.6 0z"
        fill="#FFFFFF" stroke="#18181B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
      <line x1="18.2" y1="16" x2="18.2" y2="23" stroke="#18181B" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="22.1" y1="16.5" x2="22.1" y2="23" stroke="#18181B" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="25.8" y1="17.5" x2="25.8" y2="23" stroke="#18181B" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `}function ra(e){return f(e,{multiline:!0,bullets:!1,italicClass:"vs-ec-accent"}).replace(/\[box\]([\s\S]*?)\[\/box\]/g,'<span class="vs-ec-box"><em>$1</em></span>')}function oa(e){const t=["blue","sky","cyan"];let l=0;return f(e,{multiline:!0,bullets:!1}).replace(/\[pill\]([\s\S]*?)\[\/pill\]/g,(s,r)=>`<span class="vs-ud-lead-pill is-${t[l++%t.length]}">${r}</span>`)}function kt(e){return`
    <div class="vs-tmpl vs-tmpl-editorial-cover">
      <div class="vs-ec-handle">${f(e.handle||"@teacherspace",{multiline:!1,bullets:!1})}</div>
      <div class="vs-ec-headline">${ra(e.headline||"")}</div>
      ${e.cta?`<div class="vs-ec-cta">${f(e.cta,{multiline:!1,bullets:!1})}</div>`:""}
    </div>
  `}function da(e){const t=Array.isArray(e.rows)?e.rows:[],l=Array.isArray(e.footerLinks)?e.footerLinks:[];return`
    <div class="vs-tmpl vs-tmpl-ui-digest">
      <div class="vs-ud-window">
        <div class="vs-ud-titlebar">
          <div class="vs-ud-tb-left">
            <span class="vs-ud-coffee">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 8h1a4 4 0 1 1 0 8h-1"/>
                <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/>
                <line x1="6" y1="2" x2="6" y2="4"/>
                <line x1="10" y1="2" x2="10" y2="4"/>
                <line x1="14" y1="2" x2="14" y2="4"/>
              </svg>
            </span>
            <strong class="vs-ud-tb-title">${f(e.headerTitle||"Morning digest",{multiline:!1,bullets:!1})}</strong>
            ${e.headerMeta?`<span class="vs-ud-tb-meta">&middot; ${f(e.headerMeta,{multiline:!1,bullets:!1})}</span>`:""}
          </div>
          <span class="vs-ud-tb-close">&times;</span>
        </div>

        <div class="vs-ud-body">
          <div class="vs-ud-top-meta">
            <span>${f(e.greeting||"",{multiline:!1,bullets:!1})}</span>
            <span>${f(e.topRight||"",{multiline:!1,bullets:!1})}</span>
          </div>

          <div class="vs-ud-lead">${oa(e.lead||"")}</div>

          <div class="vs-ud-divider"></div>

          <div class="vs-ud-section-head">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m4 6 4 4 4-4"/></svg>
            <span>${f(e.sectionTitle||"What needs fixing",{multiline:!1,bullets:!1})}</span>
          </div>

          <div class="vs-ud-rows">
            ${t.map(s=>`
              <div class="vs-ud-row">
                <span class="vs-ud-row-text">${f(s.title,{multiline:!1,bullets:!1})}</span>
                <span class="vs-ud-pill is-${H(s.tone||"blue")}">${f(s.badge,{multiline:!1,bullets:!1})}</span>
              </div>
            `).join("")}
          </div>

          <div class="vs-ud-divider"></div>

          <div class="vs-ud-footer-links">
            ${l.map((s,r)=>`
              <div class="vs-ud-flink">
                <span class="vs-ud-flink-left">
                  <span class="vs-ud-ficon">
                    ${r===0?'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>':r===1?'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'}
                  </span>
                  <span>${f(s.text,{multiline:!1,bullets:!1})}</span>
                </span>
                <span class="vs-ud-farrow">${f(s.action||"->",{multiline:!1,bullets:!1})}</span>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
      ${e.watermark?`<div class="vs-ud-watermark">${f(e.watermark,{multiline:!1,bullets:!1})}</div>`:""}
    </div>
  `}function ca(e){const t=Array.isArray(e.items)?e.items:[],l=Number(e.featuredIndex);return`
    <div class="vs-tmpl vs-tmpl-ticket-stack">
      <div class="vs-ts-stack">
        ${t.map((s,r)=>{const i=r===l;return`
              <div class="vs-ts-card is-tone-${H(s.tone||"peach")} ${i?"is-featured":""}">
                ${i?Vt():""}
                <div class="vs-ts-head">
                  <span class="vs-ts-topleft">${f(s.topLeft,{multiline:!1,bullets:!1})}</span>
                  <span class="vs-ts-topright">${f(s.topRight,{multiline:!1,bullets:!1})}</span>
                </div>
                <div class="vs-ts-perforation"></div>
                <div class="vs-ts-panel">
                  <div class="vs-ts-bar"></div>
                  <div class="vs-ts-main">
                    <div class="vs-ts-title">${f(s.title,{multiline:!0,bullets:!1})}</div>
                    <div class="vs-ts-sub">${f(s.subtitle,{multiline:!0,bullets:!0})}</div>
                  </div>
                  ${s.duration?`<span class="vs-ts-dur">${H(s.duration)}</span>`:""}
                </div>
              </div>
            `}).join("")}
      </div>
    </div>
  `}function va(e,t){const l=Array.isArray(e.steps)?e.steps.slice(0,6):[],s=t==="16:9";return`
    <div class="vs-tmpl vs-tmpl-pinned-roadmap ${s?"is-wide":""}">
      ${s?"":`<svg class="vs-pr-curves" viewBox="0 0 1000 1320" preserveAspectRatio="none" aria-hidden="true">
              <path d="M 320 140 Q 520 180 680 260" />
              <path d="M 650 320 Q 450 400 280 510" />
              <path d="M 320 560 Q 520 640 700 720" />
              <path d="M 660 770 Q 460 850 280 960" />
              <path d="M 320 1010 Q 520 1080 680 1160" />
            </svg>`}
      <div class="vs-pr-grid">
        ${l.map((r,i)=>`
              <div class="vs-pr-card-wrap ${i%2===0?"is-left":"is-right"}">
                <div class="vs-pr-card is-tone-${H(r.tone||"peach")}">
                  <div class="vs-pr-pin-slot">${Ot(r.pin||"orange")}</div>
                  <div class="vs-pr-inner">
                    <div class="vs-pr-num">${H(r.num)}</div>
                    <div class="vs-pr-title">${f(r.title,{multiline:!0,bullets:!1})}</div>
                    <div class="vs-pr-body">${f(r.body,{multiline:!0,bullets:!0})}</div>
                  </div>
                </div>
              </div>
            `).join("")}
      </div>
    </div>
  `}function ua(e){const t=Array.isArray(e.paragraphs)?e.paragraphs:[];return`
    <div class="vs-tmpl vs-tmpl-social-bento">
      <div class="vs-sb-frame">
        <div class="vs-sb-card">
          <div class="vs-sb-author">
            <div class="vs-sb-avatar">${H(e.initials||"TS")}</div>
            <div class="vs-sb-meta">
              <div class="vs-sb-name-row">
                <span class="vs-sb-name">${f(e.authorName||"Teacher-Space",{multiline:!1,bullets:!1})}</span>
                ${e.verified!==!1?`<svg class="vs-sb-verified" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" fill="#1D9BF0"/>
                        <path d="M8.5 12.2l2.3 2.3 4.8-4.9" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>`:""}
              </div>
              <div class="vs-sb-handle">${f(e.authorHandle||"",{multiline:!1,bullets:!1})}</div>
            </div>
          </div>

          <div class="vs-sb-content">
            ${t.map(l=>`<p>${f(l,{multiline:!0,bullets:!0})}</p>`).join("")}
          </div>

          <div class="vs-sb-actions" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          </div>
        </div>
      </div>

      ${e.footerLeft||e.footerRight?`<div class="vs-sb-credit">
              <strong>${f(e.footerLeft||"",{multiline:!1,bullets:!1})}</strong>
              ${e.footerLeft&&e.footerRight?'<span class="vs-sb-sep">/</span>':""}
              <span>${f(e.footerRight||"",{multiline:!1,bullets:!1})}</span>
            </div>`:""}
    </div>
  `}function pa(e){const t=Array.isArray(e.groups)?e.groups:[];return`
    <div class="vs-tmpl vs-tmpl-activity-feed">
      <div class="vs-af-card">
        <div class="vs-af-header">
          <div class="vs-af-title-wrap">
            <span class="vs-af-title">${f(e.title||"Activity",{multiline:!1,bullets:!1})}</span>
            ${e.count?`<span class="vs-af-count">${H(e.count)}</span>`:""}
          </div>
          <div class="vs-af-filter-wrap">
            <div class="vs-af-filter">
              <span>${f(e.filterLabel||"All",{multiline:!1,bullets:!1})}</span>
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m4 6 4 4 4-4"/></svg>
            </div>
            ${Vt()}
          </div>
        </div>

        <div class="vs-af-groups">
          ${t.map(l=>`
            <div class="vs-af-group">
              <div class="vs-af-group-label">${f(l.label,{multiline:!1,bullets:!1})}</div>
              <div class="vs-af-items">
                ${(Array.isArray(l.items)?l.items:[]).map(s=>`
                  <div class="vs-af-item">
                    <span class="vs-af-dot is-${H(s.dot||"blue")}"></span>
                    <div class="vs-af-item-main">
                      <div class="vs-af-item-top">
                        <strong>${f(s.title,{multiline:!1,bullets:!1})}</strong>
                        <span class="vs-af-status is-${H(s.dot||"blue")}">${f(s.status,{multiline:!1,bullets:!1})}</span>
                      </div>
                      <div class="vs-af-desc">${f(s.desc,{multiline:!0,bullets:!0})}</div>
                    </div>
                    <span class="vs-af-time">${H(s.time)}</span>
                  </div>
                `).join("")}
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `}function ha(e){const t=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],l=[{label:"30",muted:!0},{label:"1"},{label:"2"},{label:"3"},{label:"4"},{label:"5"},{label:"6"},{label:"7"},{label:"8"},{label:"9"},{label:"10"},{label:"11"},{label:"12"},{label:"13"},{label:"14"},{label:"15"},{label:"16"},{label:"17"},{label:"18"},{label:"19"},{label:"20"},{label:"21"},{label:"22"},{label:"23"},{label:"24"},{label:"25"},{label:"26"},{label:"27"},{label:"28"},{label:"29"},{label:"30"},{label:"31"},{label:"1",muted:!0},{label:"2",muted:!0},{label:"3",muted:!0}],s=String(e.highlightDay||15),r=Array.isArray(e.notes)?e.notes:[];return`
    <div class="vs-tmpl vs-tmpl-calendar-pins">
      <div class="vs-cp-hook">
        <div class="vs-cp-hook1">${f(e.hookLine1||"",{multiline:!0,bullets:!1})}</div>
        <div class="vs-cp-hook2">${f(e.hookLine2||"",{multiline:!0,bullets:!1})}</div>
      </div>

      <div class="vs-cp-window">
        <div class="vs-cp-toolbar">
          <div class="vs-cp-dots">
            <span class="is-red"></span>
            <span class="is-amber"></span>
            <span class="is-green"></span>
          </div>
          <div class="vs-cp-tools">
            <span class="vs-cp-tbtn"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></span>
            <span class="vs-cp-tbtn"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg></span>
            <span class="vs-cp-tbtn">+</span>
          </div>
          <div class="vs-cp-toggle">
            <span class="${e.viewMode==="Day"?"is-active":""}">Day</span>
            <span class="${e.viewMode!=="Day"?"is-active":""}">Week</span>
          </div>
        </div>

        <div class="vs-cp-weekdays">
          ${t.map(i=>`<div>${i}</div>`).join("")}
        </div>

        <div class="vs-cp-board">
          <div class="vs-cp-cal-grid">
            ${l.map(i=>{const o=!i.muted&&i.label===s;return`
                  <div class="vs-cp-cell ${i.muted?"is-muted":""}">
                    ${o?`<div class="vs-cp-hi-wrap">
                            <svg class="vs-cp-sketch-circle" viewBox="0 0 120 76" aria-hidden="true">
                              <ellipse cx="60" cy="38" rx="52" ry="30" fill="none" stroke="#18181B" stroke-width="3" stroke-dasharray="280 12"/>
                            </svg>
                            <span class="vs-cp-hi-pill">${i.label}</span>
                          </div>`:`<span class="vs-cp-daynum">${i.label}</span>`}
                  </div>
                `}).join("")}
          </div>

          <div class="vs-cp-notes-layer">
            ${r.map(i=>`
              <div class="vs-cp-sticky" style="left:${i.x}%; top:${i.y}%; transform:rotate(${i.rotate}deg);">
                <div class="vs-cp-pin">${Ot(i.pin||"purple")}</div>
                <div class="vs-cp-sticky-text">${f(i.text,{multiline:!0,bullets:!0})}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </div>
  `}function ba(e){const t=Array.isArray(e.events)?e.events:[],l=Array.isArray(e.dropdownItems)?e.dropdownItems:[];return`
    <div class="vs-tmpl vs-tmpl-event-list">
      <div class="vs-el-topuser">
        <div class="vs-el-user-icons" aria-hidden="true">
          <span class="vs-el-circle-btn"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></span>
          <span class="vs-el-circle-btn"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></span>
        </div>
        <div class="vs-el-profile-pill">
          <span class="vs-el-avatar">${H(e.initials||"AN")}</span>
          <div class="vs-el-pmeta">
            <strong>${f(e.userName||"Alex Nguyen",{multiline:!1,bullets:!1})}</strong>
            <span>${f(e.userRole||"Study Mentor",{multiline:!1,bullets:!1})}</span>
          </div>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m5 6 3-3 3 3M5 10l3 3 3-3"/></svg>
        </div>
      </div>

      <div class="vs-el-card">
        <div class="vs-el-card-head">
          <h2>${f(e.headerTitle||"Upcoming Sessions",{multiline:!1,bullets:!1})}</h2>
          <div class="vs-el-head-actions">
            <div class="vs-el-filter-wrap">
              <span class="vs-el-filter-btn">${f(e.filterLabel||"All",{multiline:!1,bullets:!1})} <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m4 6 4 4 4-4"/></svg></span>
              ${e.showDropdown&&l.length>0?`<div class="vs-el-dropdown">
                      ${l.map((s,r)=>`
                        <div class="vs-el-drop-item ${r===0?"is-selected":""}">
                          <span>${f(s,{multiline:!1,bullets:!1})}</span>
                          ${r===0?"<span>&#10003;</span>":""}
                        </div>
                      `).join("")}
                    </div>`:""}
            </div>
            ${e.ctaLabel?`<span class="vs-el-cta-btn">${f(e.ctaLabel,{multiline:!1,bullets:!1})}</span>`:""}
          </div>
        </div>

        <div class="vs-el-rows">
          ${t.map(s=>`
            <div class="vs-el-row">
              <div class="vs-el-date">
                <strong>${H(s.dayNum)}</strong>
                <span>${H(s.dayName)}</span>
              </div>
              <div class="vs-el-row-main">
                <div class="vs-el-row-title">${f(s.title,{multiline:!1,bullets:!1})}</div>
                <div class="vs-el-row-meta">
                  <span class="vs-el-badge is-${H(s.tone||"blue")}">${f(s.badge,{multiline:!1,bullets:!1})}</span>
                  ${s.dateText?`<span class="vs-el-meta-item"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> ${f(s.dateText,{multiline:!1,bullets:!1})}</span>`:""}
                  ${s.location?`<span class="vs-el-meta-item"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg> ${f(s.location,{multiline:!1,bullets:!1})}</span>`:""}
                </div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `}function fa(e){return f(e,{multiline:!0,bullets:!1}).replace(/\[pill\]([\s\S]*?)\[\/pill\]/g,'<span class="vs-nc-pill">$1</span>')}function ga(e){const t=String(e??"").replace(/\r\n/g,`
`).split(/\n\s*\n/).map(l=>l.trim()).filter(Boolean);return t.length===0?"<p></p>":t.map(l=>`<p>${f(l,{multiline:!0,bullets:!0})}</p>`).join("")}function jt(){return`
    <div class="vs-note-pill-actions" aria-hidden="true">
      <span class="vs-note-act-btn">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3v12"/>
          <path d="m7.5 7.5 4.5-4.5 4.5 4.5"/>
          <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>
        </svg>
      </span>
      <span class="vs-note-act-btn">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
          <circle cx="5" cy="12" r="2"/>
          <circle cx="12" cy="12" r="2"/>
          <circle cx="19" cy="12" r="2"/>
        </svg>
      </span>
    </div>
  `}function Ut(){return`
    <div class="vs-note-foot" aria-hidden="true">
      <div class="vs-note-pill-bar">
        <span class="vs-note-tool-btn">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="6.5" cy="7.5" r="2.5"/>
            <path d="m5.4 7.6.8.8 1.5-1.6"/>
            <circle cx="6.5" cy="16.5" r="2.5"/>
            <line x1="12.5" y1="7.5" x2="20" y2="7.5"/>
            <line x1="12.5" y1="16.5" x2="20" y2="16.5"/>
          </svg>
        </span>
        <span class="vs-note-tool-btn">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
          </svg>
        </span>
        <span class="vs-note-tool-btn">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9"/>
            <path d="M9 17.5V14l3-6.5L15 14v3.5"/>
            <path d="M9.5 14h5"/>
          </svg>
        </span>
      </div>
      <div class="vs-note-circle-btn">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
          <path d="M18.375 2.625a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z"/>
        </svg>
      </div>
    </div>
  `}function ma(e){return`
    <div class="vs-tmpl vs-tmpl-note-cover">
      <div class="vs-note-card is-cover">
        <div class="vs-note-head">
          <div class="vs-note-head-left">
            <span class="vs-note-circle-btn" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </span>
            ${e.folderLabel?`<span class="vs-note-folder">${f(e.folderLabel,{multiline:!1,bullets:!1})}</span>`:""}
          </div>
          ${e.handle?`<div class="vs-nc-handle">${f(e.handle,{multiline:!1,bullets:!1})}</div>`:""}
          ${jt()}
        </div>

        <div class="vs-nc-center">
          <div class="vs-nc-headline">${fa(e.headline||"")}</div>
          ${e.subtitle?`<div class="vs-nc-subtitle">${f(e.subtitle,{multiline:!0,bullets:!1})}</div>`:""}
        </div>

        ${Ut()}
      </div>
    </div>
  `}function $a(e){return`
    <div class="vs-tmpl vs-tmpl-note-body">
      <div class="vs-note-card is-body">
        <div class="vs-note-head">
          <span class="vs-note-circle-btn" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </span>
          ${e.pageBadge?`<span class="vs-nb-page-pill">${f(e.pageBadge,{multiline:!1,bullets:!1})}</span>`:"<span></span>"}
          ${jt()}
        </div>

        <div class="vs-nb-content">
          ${ga(e.body||"")}
        </div>

        ${Ut()}
      </div>
    </div>
  `}function ya(e){const t=Array.isArray(e.leftItems)?e.leftItems:[],l=Array.isArray(e.rightItems)?e.rightItems:[];return`
    <div class="vs-tmpl vs-tmpl-compare-dodont">
      <div class="vs-cd-title">${f(e.title||"",{multiline:!0,bullets:!1})}</div>
      <div class="vs-cd-cols">
        <div class="vs-cd-col is-do">
          <div class="vs-cd-pill">${f(e.leftLabel||"Do",{multiline:!1,bullets:!1})}</div>
          <div class="vs-cd-card">
            <ul class="vs-cd-list">
              ${t.map(s=>`
                <li class="vs-cd-item">
                  <span class="vs-cd-dot" aria-hidden="true"></span>
                  <span>${f(s,{multiline:!0,bullets:!0})}</span>
                </li>
              `).join("")}
            </ul>
          </div>
        </div>

        <div class="vs-cd-col is-dont">
          <div class="vs-cd-pill">${f(e.rightLabel||"Don't",{multiline:!1,bullets:!1})}</div>
          <div class="vs-cd-card">
            <ul class="vs-cd-list">
              ${l.map(s=>`
                <li class="vs-cd-item">
                  <span class="vs-cd-dot" aria-hidden="true"></span>
                  <span>${f(s,{multiline:!0,bullets:!0})}</span>
                </li>
              `).join("")}
            </ul>
          </div>
        </div>
      </div>
      ${e.footer?`<div class="vs-cd-footer">${f(e.footer,{multiline:!0,bullets:!1})}</div>`:""}
    </div>
  `}function wa(e){const t=Array.isArray(e.topItems)?e.topItems:[],l=Array.isArray(e.bottomItems)?e.bottomItems:[];return`
    <div class="vs-tmpl vs-tmpl-compare-split">
      <div class="vs-cs-meta is-top">
        <span>${f(e.topLeft||"",{multiline:!1,bullets:!1})}</span>
        <span>${f(e.topRight||"",{multiline:!1,bullets:!1})}</span>
      </div>

      <div class="vs-cs-half is-top">
        <div class="vs-cs-box is-tilt-left">
          <span>${f(e.topBoxTitle||"",{multiline:!0,bullets:!1})}</span>
        </div>
        <ul class="vs-cs-list">
          ${t.map(s=>`
            <li class="vs-cs-item">
              <span class="vs-cs-circle" aria-hidden="true"></span>
              <span>${f(s,{multiline:!0,bullets:!0})}</span>
            </li>
          `).join("")}
        </ul>
      </div>

      <div class="vs-cs-divider" aria-hidden="true"></div>

      <div class="vs-cs-half is-bottom">
        <div class="vs-cs-box is-tilt-right">
          <span>${f(e.bottomBoxTitle||"",{multiline:!0,bullets:!1})}</span>
        </div>
        <ul class="vs-cs-list">
          ${l.map(s=>`
            <li class="vs-cs-item">
              <span class="vs-cs-circle is-marked" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 8.5 2.5 2.5 4.8-5.2"/></svg>
              </span>
              <span>${f(s,{multiline:!0,bullets:!0})}</span>
            </li>
          `).join("")}
        </ul>
      </div>

      <div class="vs-cs-meta is-bottom">
        <span>${f(e.bottomLeft||"",{multiline:!1,bullets:!1})}</span>
        <span>${f(e.bottomRight||"",{multiline:!1,bullets:!1})}</span>
      </div>
    </div>
  `}function xt(e){const t=e==="check",l=t?"#6D8D1C":"#C96B63",s=[];for(let i=0;i<32;i++){const o=i%2===0?45:36,b=i*Math.PI/16;s.push(`${(50+o*Math.cos(b)).toFixed(1)},${(50+o*Math.sin(b)).toFixed(1)}`)}const r=t?'<path d="M33 51.5 44.5 63 67 38" fill="none" stroke="#FFFFFF" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>':'<path d="M37 37 63 63M63 37 37 63" fill="none" stroke="#6B1410" stroke-width="8.5" stroke-linecap="round"/>';return`
    <svg class="vs-cm-badge-svg" viewBox="0 0 100 100" width="96" height="96" aria-hidden="true">
      <polygon points="${s.join(" ")}" fill="${l}"/>
      ${r}
    </svg>
  `}function ka(e){return`
    <div class="vs-tmpl vs-tmpl-compare-myth">
      <div class="vs-cm-title">${f(e.title||"",{multiline:!0,bullets:!1})}</div>

      <div class="vs-cm-stack">
        <div class="vs-cm-card is-myth">
          <div class="vs-cm-badge-slot">${xt("x")}</div>
          <div class="vs-cm-label">${f(e.mythLabel||"MYTH",{multiline:!1,bullets:!1})}</div>
          <div class="vs-cm-text">${f(e.mythText||"",{multiline:!0,bullets:!0})}</div>
        </div>

        <div class="vs-cm-card is-truth">
          <div class="vs-cm-badge-slot">${xt("check")}</div>
          <div class="vs-cm-label">${f(e.truthLabel||"TRUTH",{multiline:!1,bullets:!1})}</div>
          <div class="vs-cm-text">${f(e.truthText||"",{multiline:!0,bullets:!0})}</div>
        </div>

        <div class="vs-cm-icons" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="38" height="38" fill="#18181B"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg>
          <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="#18181B" stroke-width="2" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/></svg>
        </div>
      </div>

      ${e.handle?`<div class="vs-cm-handle">${f(e.handle,{multiline:!1,bullets:!1})}</div>`:""}
    </div>
  `}function et(e=5,t=24){const l=Math.max(1,Math.min(5,Math.round(Number(e)||5))),s=[];for(let r=0;r<5;r++){const i=r<l?"#FACC15":"#D4D4D8";s.push(`<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="${i}" aria-hidden="true"><path d="M12 2.4l2.92 6.08 6.68.93-4.86 4.68 1.18 6.64L12 17.54l-5.92 3.19 1.18-6.64L2.4 9.41l6.68-.93L12 2.4z"/></svg>`)}return`<div class="vs-stars-row">${s.join("")}</div>`}function xa(e){return`
    <div class="vs-tmpl vs-tmpl-testimonial-stack">
      <div class="vs-tst-header">
        ${e.headingTop?`<div class="vs-tst-top">${f(e.headingTop,{multiline:!1,bullets:!1})}</div>`:""}
        ${e.headingScript?`<div class="vs-tst-script">${f(e.headingScript,{multiline:!1,bullets:!1})}</div>`:""}
      </div>

      <div class="vs-tst-stack-wrap">
        <div class="vs-tst-layer is-back-2" aria-hidden="true"></div>
        <div class="vs-tst-layer is-back-1" aria-hidden="true"></div>
        <div class="vs-tst-card">
          <div class="vs-tst-author-row">
            <div class="vs-tst-avatar" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>
            </div>
            <div class="vs-tst-author">
              <strong>${f(e.authorName||"Minh Anh",{multiline:!1,bullets:!1})}</strong>
              ${e.authorMeta?`<span>${f(e.authorMeta,{multiline:!1,bullets:!1})}</span>`:""}
            </div>
          </div>

          <div class="vs-tst-quote">${f(e.quote||"",{multiline:!0,bullets:!0})}</div>

          <div class="vs-tst-foot">
            ${et(e.rating,24)}
            <div class="vs-tst-actions" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="rgba(255,255,255,0.45)"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg>
              <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/></svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  `}function Sa(e){return`
    <div class="vs-tmpl vs-tmpl-testimonial-card">
      ${e.brandLabel?`<div class="vs-tgc-brand">${f(e.brandLabel,{multiline:!1,bullets:!1})}</div>`:""}

      <div class="vs-tgc-hero">
        <div class="vs-tgc-heading">${f(e.heading||"Student Testimonial",{multiline:!1,bullets:!1})}</div>
        ${e.subPill?`<div class="vs-tgc-subpill">${f(e.subPill,{multiline:!1,bullets:!1})}</div>`:""}
      </div>

      <div class="vs-tgc-stack-wrap">
        <div class="vs-tgc-layer is-back-2" aria-hidden="true"></div>
        <div class="vs-tgc-layer is-back-1" aria-hidden="true"></div>
        <div class="vs-tgc-card">
          <div class="vs-tgc-head">
            <div class="vs-tgc-author-wrap">
              <div class="vs-tgc-avatar">${H(e.initials||"LN")}</div>
              <div class="vs-tgc-meta">
                <div class="vs-tgc-name-row">
                  <strong>${f(e.authorName||"Linh Nguyen",{multiline:!1,bullets:!1})}</strong>
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#1D9BF0"/><path d="M8.5 12.2l2.3 2.3 4.8-4.9" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </div>
                ${e.authorRole?`<span>${f(e.authorRole,{multiline:!1,bullets:!1})}</span>`:""}
              </div>
            </div>
            ${et(e.rating,24)}
          </div>
          <div class="vs-tgc-quote">${f(e.quote||"",{multiline:!0,bullets:!0})}</div>
        </div>
        <div class="vs-tgc-shadow" aria-hidden="true"></div>
      </div>

      ${e.footerUrl?`<div class="vs-tgc-footer">${f(e.footerUrl,{multiline:!1,bullets:!1})}</div>`:""}
    </div>
  `}function Ca(e){const t=H(e.echoText||e.cardTitle||"Band 8.0");return`
    <div class="vs-tmpl vs-tmpl-testimonial-echo">
      <div class="vs-te-bg-stack" aria-hidden="true">
        <span>${t}</span>
        <span>${t}</span>
        <span>${t}</span>
        <span>${t}</span>
      </div>

      <div class="vs-te-card-wrap">
        <div class="vs-te-layer is-back-2" aria-hidden="true"></div>
        <div class="vs-te-layer is-back-1" aria-hidden="true"></div>
        <div class="vs-te-card">
          <div class="vs-te-head">
            <strong class="vs-te-title">${f(e.cardTitle||"Band 8.0",{multiline:!1,bullets:!1})}</strong>
            ${et(e.rating,24)}
          </div>
          <div class="vs-te-msg">${f(e.message||"",{multiline:!0,bullets:!0})}</div>
          <div class="vs-te-actions" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/></svg>
          </div>
        </div>
      </div>
    </div>
  `}function La(){return`
    <svg class="vs-cb-checks" viewBox="0 0 20 12" width="24" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M1.5 6.5 4.8 9.8 11.2 2.4"/>
      <path d="M7.5 6.5 10.8 9.8 17.2 2.4"/>
    </svg>
  `}function Aa(e){const t=Array.isArray(e.messages)?e.messages:[];return`
    <div class="vs-tmpl vs-tmpl-chat-bubbles">
      ${e.title?`<div class="vs-cb-title">${f(e.title,{multiline:!0,bullets:!1})}</div>`:""}
      <div class="vs-cb-thread">
        ${t.map(l=>{const s=l.side==="right";return`
              <div class="vs-cb-row ${s?"is-right":"is-left"}">
                <div class="vs-cb-bubble ${s?"is-right":"is-left"}">
                  <div class="vs-cb-body">${f(l.text||"",{multiline:!0,bullets:!0})}</div>
                  <div class="vs-cb-meta">
                    ${l.time?`<span class="vs-cb-time">${H(l.time)}</span>`:""}
                    ${s?La():""}
                  </div>
                  ${l.reaction?`<span class="vs-cb-react" aria-hidden="true">
                          <svg viewBox="0 0 24 24" width="22" height="22" fill="#EF4444">
                            <path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/>
                          </svg>
                        </span>`:""}
                </div>
              </div>
            `}).join("")}
      </div>
    </div>
  `}function Ta(e){return`
    <div class="vs-tmpl vs-tmpl-notif-cover">
      <div class="vs-nfc-fluted" aria-hidden="true"></div>
      ${e.bgNumber?`<div class="vs-nfc-bgnum" aria-hidden="true">${H(e.bgNumber)}</div>`:""}

      <header class="vs-nfc-brand">
        <div class="vs-nfc-brand-txt">
          <strong>${f(e.brandTop||"Teacher",{multiline:!1,bullets:!1})}</strong>
          <span>${f(e.brandSub||"Space",{multiline:!1,bullets:!1})}</span>
        </div>
      </header>

      <section class="vs-nfc-mid" aria-label="Calendar Notification">
        <div class="vs-nfc-stack">
          <div class="vs-nfc-card">
            <div class="vs-nfc-card-head">
              <div class="vs-nfc-app">
                ${e.badgeNum?`<span class="vs-nfc-numbadge">${H(e.badgeNum)}</span>`:""}
                <span class="vs-nfc-appname">${f(e.appName||"Calendar",{multiline:!1,bullets:!1})}</span>
              </div>
              ${e.timeLabel?`<span class="vs-nfc-time">${f(e.timeLabel,{multiline:!1,bullets:!1})}</span>`:""}
            </div>
            <div class="vs-nfc-card-title">${f(e.notifTitle||"",{multiline:!0,bullets:!1})}</div>
          </div>
          <div class="vs-nfc-back is-1" aria-hidden="true"></div>
          <div class="vs-nfc-back is-2" aria-hidden="true"></div>
        </div>
      </section>

      <section class="vs-nfc-hero">
        <div class="vs-nfc-hero-box">
          ${e.kicker?`<div class="vs-nfc-kicker">${f(e.kicker,{multiline:!0,bullets:!1})}</div>`:""}
          <div class="vs-nfc-headline"><span>${f(e.headline||"Writing",{multiline:!0,bullets:!1})}</span><span class="vs-nfc-dot" aria-hidden="true"></span></div>
        </div>
      </section>

      <footer class="vs-nfc-footer">
        <div class="vs-nfc-foot-left">${f(e.footerLeft||"",{multiline:!0,bullets:!1})}</div>
        <div class="vs-nfc-foot-right">
          <span class="vs-nfc-socials" aria-hidden="true">
            <span class="vs-nfc-sico" title="Facebook">
              <svg viewBox="0 0 20 20" width="32" height="32" fill="none">
                <circle cx="10" cy="10" r="8.8" stroke="currentColor" stroke-width="1.3" />
                <path d="M11.3 14.5V10.4H12.7L12.9 8.8H11.3V7.8C11.3 7.3 11.45 7 12.1 7H13V5.55C12.8 5.52 12.2 5.47 11.5 5.47C10.05 5.47 9.1 6.35 9.1 7.95V8.8H7.7V10.4H9.1V14.5H11.3Z" fill="currentColor" />
              </svg>
            </span>
            <span class="vs-nfc-sico" title="Threads">
              <svg viewBox="0 0 20 20" width="32" height="32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="10" cy="10" r="8.8" stroke-width="1.3" />
                <path d="M12.3 9.5c-.17-1.67-1.17-2.5-2.58-2.5-1.17 0-2.08.58-2.33 1.5m4.91 1c.08 1.5-.75 3-2.41 3-1.08 0-1.92-.58-1.92-1.5 0-1 .92-1.58 2.17-1.58.92 0 1.67.25 2.17.75-.08 1.83.92 2.67 1.83 2.42.83-.25 1.17-1.25 1.17-2.33 0-2.5-1.75-4.25-4.33-4.25-2.5 0-4.25 1.75-4.25 4.25s1.75 4.25 4.25 4.25c1 0 1.92-.25 2.67-.75" stroke-width="1.25" />
              </svg>
            </span>
            <span class="vs-nfc-sico" title="TikTok">
              <svg viewBox="0 0 20 20" width="32" height="32" fill="none">
                <circle cx="10" cy="10" r="8.8" stroke="currentColor" stroke-width="1.3" />
                <path d="M11.25 5.7v5.9a2.15 2.15 0 1 1-1.65-2.08v1.4a.82.82 0 1 0 .35.68V5.7h1.3a2.85 2.85 0 0 0 2.55 2v1.32a4 4 0 0 1-2.55-1Z" fill="currentColor" />
              </svg>
            </span>
          </span>
          ${e.handle?`<span class="vs-nfc-handle">${f(e.handle,{multiline:!1,bullets:!1})}</span>`:""}
        </div>
      </footer>
    </div>
  `}function St(e="#FFFFFF"){return`
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 4C34.2 21.5 42.5 29.8 60 32C42.5 34.2 34.2 42.5 32 60C29.8 42.5 21.5 34.2 4 32C21.5 29.8 29.8 21.5 32 4Z" fill="${e}" stroke="#141414" stroke-width="2.4" stroke-linejoin="round"/>
    </svg>
  `}function Ba(e){const t=String(e||"TS").trim().split(/\s+/).filter(Boolean);return t.length?t.length===1?t[0].slice(0,2).toUpperCase():`${t[0][0]||""}${t[t.length-1][0]||""}`.toUpperCase():"TS"}function Ea(e){const t=String(e.authorAvatar||"").trim(),l=!!(String(e.authorName||"").trim()||t);return`
    <div class="vs-tmpl vs-tmpl-qa-sticky">
      <div class="vs-qa-stage">
        <div class="vs-qa-q-card">
          ${e.badgeNum?`<span class="vs-qa-num">${H(e.badgeNum)}</span>`:""}
          <span class="vs-qa-star is-top" aria-hidden="true">${St("#FFFFFF")}</span>
          ${e.questionTitle?`<div class="vs-qa-q-title">${f(e.questionTitle,{multiline:!0,bullets:!1})}</div>`:""}
          <div class="vs-qa-q-body">${f(e.questionBody||"",{multiline:!0,bullets:!0})}</div>
        </div>

        <div class="vs-qa-a-card">
          ${e.answerTitle?`<div class="vs-qa-a-title">${f(e.answerTitle,{multiline:!0,bullets:!1})}</div>`:""}
          <div class="vs-qa-a-body">${f(e.answerBody||"",{multiline:!0,bullets:!0})}</div>
          ${l?`<div class="vs-qa-divider" aria-hidden="true"></div>
                 <div class="vs-qa-author">
                   <span class="vs-qa-avatar">
                     ${t?`<img src="${H(t)}" alt="${H(e.authorName||"Author")}" />`:`<span>${H(Ba(e.authorName))}</span>`}
                   </span>
                   ${e.authorName?`<div class="vs-qa-author-name">${f(e.authorName,{multiline:!0,bullets:!1})}</div>`:""}
                 </div>`:""}
          <span class="vs-qa-star is-right" aria-hidden="true">${St("#D9F962")}</span>
        </div>
      </div>
    </div>
  `}function Ct(e="currentColor"){return`
    <svg viewBox="0 0 40 48" width="40" height="48" aria-hidden="true">
      <path d="M4 8 A8 8 0 0 1 12 0 H28 A8 8 0 0 1 36 8 V43 C36 46.5 32 48 29 45.8 L20 39.2 L11 45.8 C8 48 4 46.5 4 43 Z" fill="${e}"/>
    </svg>
  `}function Ma(e){return`
    <div class="vs-tmpl vs-tmpl-closing-outro">
      <div class="vs-co-top">
        <div class="vs-co-topbar">
          <div class="vs-co-meta-cols">
            <div class="vs-co-meta-col">
              <strong>${f(e.metaCol1Top||"",{multiline:!1,bullets:!1})}</strong>
              <span>${f(e.metaCol1Sub||"",{multiline:!1,bullets:!1})}</span>
            </div>
            <div class="vs-co-meta-col">
              <strong>${f(e.metaCol2Top||"",{multiline:!1,bullets:!1})}</strong>
              <span>${f(e.metaCol2Sub||"",{multiline:!1,bullets:!1})}</span>
            </div>
          </div>
          <div class="vs-co-top-right">
            ${e.handle?`<span class="vs-co-handle">${f(e.handle,{multiline:!1,bullets:!1})}</span>`:""}
            <span class="vs-co-top-bm">${Ct("rgba(255, 255, 255, 0.56)")}</span>
          </div>
        </div>
        <div class="vs-co-divider"></div>
      </div>

      <div class="vs-co-bottom">
        <div class="vs-co-hero-row">
          <div class="vs-co-headline">${f(e.headline||"",{multiline:!0,bullets:!1})}</div>
          <div class="vs-co-pointer-wrap">
            <svg class="vs-co-cursor" viewBox="0 0 48 48" width="54" height="54" aria-hidden="true">
              <path d="M8 6 L42 20 L26 26 L20 42 Z" fill="var(--vs-accent, #F6FA6B)" stroke="var(--vs-accent, #F6FA6B)" stroke-width="3" stroke-linejoin="round"/>
            </svg>
            <div class="vs-co-pill">${f(e.pillHandle||e.handle||"@teacherspace",{multiline:!1,bullets:!1})}</div>
          </div>
        </div>

        <div class="vs-co-save-row">
          <span class="vs-co-save-bm">${Ct("var(--vs-accent, #F6FA6B)")}</span>
          <div class="vs-co-save-text">${f(e.saveText||"",{multiline:!0,bullets:!1})}</div>
        </div>
      </div>
    </div>
  `}function Ia(e){return`
    <div class="vs-tmpl vs-tmpl-fanned-bookmark">
      <div class="vs-fb-spacer" aria-hidden="true"></div>

      <div class="vs-fb-deck">
        <div class="vs-fb-back is-3" aria-hidden="true"></div>
        <div class="vs-fb-back is-2" aria-hidden="true"></div>
        <div class="vs-fb-back is-1" aria-hidden="true"></div>

        <div class="vs-fb-card">
          <div class="vs-fb-top-row">
            <div class="vs-fb-topnote">${f(e.topNote||"",{multiline:!0,bullets:!0})}</div>
            <div class="vs-fb-bookmark" aria-hidden="true">
              <svg viewBox="0 0 110 86" width="110" height="86">
                <path d="M40 0 H102 V68 C102 72 97 74 93 71 L71 57 L49 71 C45 74 40 72 40 68 Z" fill="#FFFFFF"/>
                <path d="M8 10 H68 A8 8 0 0 1 76 18 V78 C76 82 71 84 67 81 L42 66 L17 81 C13 84 8 82 8 78 Z" fill="color-mix(in srgb, #FFFFFF 45%, var(--vs-accent, #2563EB))"/>
              </svg>
            </div>
          </div>

          <div class="vs-fb-center">
            ${e.kicker?`<div class="vs-fb-kicker">${f(e.kicker,{multiline:!0,bullets:!1})}</div>`:""}
            <div class="vs-fb-title">${f(e.title||"",{multiline:!0,bullets:!1})}</div>
            ${e.description?`<div class="vs-fb-desc">${f(e.description,{multiline:!0,bullets:!0})}</div>`:""}
          </div>
        </div>
      </div>

      ${e.footerLeft||e.footerCenter||e.footerRight?`<div class="vs-fb-footer">
              <span>${f(e.footerLeft||"",{multiline:!0,bullets:!1})}</span>
              <span>${f(e.footerCenter||"",{multiline:!0,bullets:!1})}</span>
              <span>${f(e.footerRight||"",{multiline:!0,bullets:!1})}</span>
            </div>`:'<div class="vs-fb-spacer" aria-hidden="true"></div>'}
    </div>
  `}function Lt(e){switch(e){case"editorial-cover":return`
        <div class="vs-wf vs-wf-cover">
          <div class="vs-wf-line is-xs"></div>
          <div class="vs-wf-bar is-lg"></div>
          <div class="vs-wf-pill is-accent"></div>
          <div class="vs-wf-cta"></div>
        </div>
      `;case"calendar-pins":return`
        <div class="vs-wf vs-wf-cal">
          <div class="vs-wf-bar is-md"></div>
          <div class="vs-wf-cal-box">
            <div class="vs-wf-sticky is-a"></div>
            <div class="vs-wf-sticky is-b"></div>
            <div class="vs-wf-sticky is-c"></div>
          </div>
        </div>
      `;case"note-cover":return`
        <div class="vs-wf vs-wf-notecover">
          <div class="vs-wf-nc-top"><span></span><span></span></div>
          <div class="vs-wf-nc-hero">
            <div class="vs-wf-bar is-lg"></div>
            <div class="vs-wf-pill is-accent"></div>
          </div>
          <div class="vs-wf-nc-bot"><span></span><span></span></div>
        </div>
      `;case"notif-cover":return`
        <div class="vs-wf vs-wf-notif">
          <div class="vs-wf-line is-xs"></div>
          <div class="vs-wf-notif-card"><span></span></div>
          <div class="vs-wf-notif-title"><b></b><i></i></div>
          <div class="vs-wf-nc-bot"><span></span><span></span></div>
        </div>
      `;case"ui-digest":return`
        <div class="vs-wf vs-wf-digest">
          <div class="vs-wf-card">
            <div class="vs-wf-line is-sm"></div>
            <div class="vs-wf-row"><span></span><em></em></div>
            <div class="vs-wf-row"><span></span><em></em></div>
            <div class="vs-wf-row"><span></span><em></em></div>
          </div>
        </div>
      `;case"ticket-stack":return`
        <div class="vs-wf vs-wf-tickets">
          <div class="vs-wf-tkt"></div>
          <div class="vs-wf-tkt is-tilt"></div>
          <div class="vs-wf-tkt"></div>
        </div>
      `;case"qa-sticky":return`
        <div class="vs-wf vs-wf-qa">
          <div class="vs-wf-qa-q"></div>
          <div class="vs-wf-qa-a"></div>
        </div>
      `;case"pinned-roadmap":return`
        <div class="vs-wf vs-wf-roadmap">
          <div class="vs-wf-rm-node is-l"></div>
          <div class="vs-wf-rm-node is-r"></div>
          <div class="vs-wf-rm-node is-l"></div>
          <div class="vs-wf-rm-node is-r"></div>
        </div>
      `;case"activity-feed":return`
        <div class="vs-wf vs-wf-feed">
          <div class="vs-wf-card">
            <div class="vs-wf-dotrow"><i></i><span></span></div>
            <div class="vs-wf-dotrow"><i></i><span></span></div>
            <div class="vs-wf-dotrow"><i></i><span></span></div>
          </div>
        </div>
      `;case"note-body":return`
        <div class="vs-wf vs-wf-notebody">
          <div class="vs-wf-card">
            <div class="vs-wf-pill is-accent is-sm"></div>
            <div class="vs-wf-line is-full"></div>
            <div class="vs-wf-line is-lg"></div>
            <div class="vs-wf-line is-full"></div>
            <div class="vs-wf-line is-md"></div>
          </div>
        </div>
      `;case"compare-dodont":return`
        <div class="vs-wf vs-wf-dodont">
          <div class="vs-wf-line is-md"></div>
          <div class="vs-wf-cols">
            <div class="vs-wf-col-card is-a"><span></span><span></span></div>
            <div class="vs-wf-col-card is-b"><span></span><span></span></div>
          </div>
        </div>
      `;case"compare-split":return`
        <div class="vs-wf vs-wf-split">
          <div class="vs-wf-split-half">
            <div class="vs-wf-box"></div>
            <div class="vs-wf-bullets"><span></span><span></span></div>
          </div>
          <div class="vs-wf-hline"></div>
          <div class="vs-wf-split-half">
            <div class="vs-wf-box"></div>
            <div class="vs-wf-bullets"><span></span><span></span></div>
          </div>
        </div>
      `;case"compare-myth":return`
        <div class="vs-wf vs-wf-myth">
          <div class="vs-wf-line is-md"></div>
          <div class="vs-wf-myth-card is-w"><i></i><span></span></div>
          <div class="vs-wf-myth-card is-g"><i></i><span></span></div>
        </div>
      `;case"chat-bubbles":return`
        <div class="vs-wf vs-wf-chat">
          <div class="vs-wf-line is-xs"></div>
          <div class="vs-wf-cb is-l"></div>
          <div class="vs-wf-cb is-r is-wide"></div>
          <div class="vs-wf-cb is-r"></div>
          <div class="vs-wf-cb is-l is-med"></div>
        </div>
      `;case"fanned-bookmark":return`
        <div class="vs-wf vs-wf-fanned">
          <div class="vs-wf-fan-wrap">
            <div class="vs-wf-fan-back"></div>
            <div class="vs-wf-fan-card">
              <div class="vs-wf-line is-lg"></div>
              <div class="vs-wf-line is-sm"></div>
            </div>
          </div>
        </div>
      `;case"social-bento":return`
        <div class="vs-wf vs-wf-social">
          <div class="vs-wf-card">
            <div class="vs-wf-avline"><i></i><span></span></div>
            <div class="vs-wf-line is-full"></div>
            <div class="vs-wf-line is-md"></div>
          </div>
        </div>
      `;case"event-list":return`
        <div class="vs-wf vs-wf-events">
          <div class="vs-wf-card">
            <div class="vs-wf-ev"><b></b><span></span></div>
            <div class="vs-wf-ev"><b></b><span></span></div>
            <div class="vs-wf-ev"><b></b><span></span></div>
          </div>
        </div>
      `;case"testimonial-stack":return`
        <div class="vs-wf vs-wf-tstack">
          <div class="vs-wf-line is-md"></div>
          <div class="vs-wf-tstack-box">
            <div class="vs-wf-tstack-back"></div>
            <div class="vs-wf-tstack-front">
              <div class="vs-wf-line is-full"></div>
              <div class="vs-wf-stars">*****</div>
            </div>
          </div>
        </div>
      `;case"testimonial-card":return`
        <div class="vs-wf vs-wf-tcard">
          <div class="vs-wf-bar is-md"></div>
          <div class="vs-wf-pill is-dark"></div>
          <div class="vs-wf-card is-shadow">
            <div class="vs-wf-avline"><i></i><span></span></div>
            <div class="vs-wf-line is-full"></div>
          </div>
        </div>
      `;case"testimonial-echo":return`
        <div class="vs-wf vs-wf-techo">
          <div class="vs-wf-echo-bg"><span></span><span></span><span></span></div>
          <div class="vs-wf-card is-shadow">
            <div class="vs-wf-line is-md"></div>
            <div class="vs-wf-line is-full"></div>
          </div>
        </div>
      `;case"closing-outro":return`
        <div class="vs-wf vs-wf-outro">
          <div class="vs-wf-outro-top"><span></span><em></em></div>
          <div class="vs-wf-outro-bot">
            <div class="vs-wf-outro-title">
              <span></span>
              <span></span>
            </div>
            <div class="vs-wf-outro-pill"></div>
          </div>
        </div>
      `;default:return'<div class="vs-wf"></div>'}}function Xe(e,t){const l=$e[t==null?void 0:t.ratio]||$e["3:4"],s=Be[e==null?void 0:e.template],r=!!(s!=null&&s.fullCanvas),i=(e==null?void 0:e.surfaceOverride)||(t==null?void 0:t.surface)||"ivory",o=i==="soft-bento"||i==="pastel-tint"?"ivory":i,b=String((e==null?void 0:e.bgImage)||"").trim(),m=qe(b),E=!r&&!!m,k=!!String((e==null?void 0:e.bgColor)||"").trim(),M=k?pt(e.bgColor):s!=null&&s.defaultBg?{css:s.defaultBg,isDark:!!s.defaultBgDark}:pt("#F6F5F1"),C=!r&&!E&&M.isDark,D=!!String((e==null?void 0:e.accentOverride)||(s==null?void 0:s.defaultAccent)||"").trim(),q=(e==null?void 0:e.accentOverride)||(s==null?void 0:s.defaultAccent)||(t==null?void 0:t.accent)||"#2563EB",X=String((e==null?void 0:e.textColor)||"").trim(),ee=!!X,Q=!!(E&&(e!=null&&e.bgOverlayEnabled)),ae=String((e==null?void 0:e.bgOverlayColor)||"#0F172A").trim()||"#0F172A",ue=Number(e==null?void 0:e.bgOverlayOpacity),pe=Number.isFinite(ue)?Math.max(0,Math.min(85,Math.round(ue))):38,oe=Pe[t==null?void 0:t.fontPair]||Pe["editorial-classic"],F=(e==null?void 0:e.data)||{};let T="";switch(e==null?void 0:e.template){case"editorial-cover":T=kt(F);break;case"note-cover":T=ma(F);break;case"notif-cover":T=Ta(F);break;case"ui-digest":T=da(F);break;case"ticket-stack":T=ca(F);break;case"qa-sticky":T=Ea(F);break;case"pinned-roadmap":T=va(F,l.id);break;case"note-body":T=$a(F);break;case"compare-dodont":T=ya(F);break;case"compare-split":T=wa(F);break;case"compare-myth":T=ka(F);break;case"chat-bubbles":T=Aa(F);break;case"fanned-bookmark":T=Ia(F);break;case"social-bento":T=ua(F);break;case"testimonial-stack":T=xa(F);break;case"testimonial-card":T=Sa(F);break;case"testimonial-echo":T=Ca(F);break;case"activity-feed":T=pa(F);break;case"calendar-pins":T=ha(F);break;case"event-list":T=ba(F);break;case"closing-outro":T=Ma(F);break;default:T=kt(F);break}const we=l.width>l.height?"is-landscape":l.width===l.height?"is-square":"is-portrait";return`
    <div
      class="vs-artboard vs-surface-${H(o)} ${we} ${r?"is-full-canvas":""} ${C?"is-dark-canvas":""} ${E?"has-bg-image":""} ${Q?"has-bg-overlay":""} ${k?"has-custom-bg":""} ${D?"has-custom-accent":""} ${ee?"has-custom-text":""}"
      style="width:${l.width}px; height:${l.height}px; --vs-canvas-bg:${H(M.css)}; ${E?`--vs-bg-image:url('${H(m)}');`:""} ${Q?`--vs-bg-overlay-color:${H(ae)}; --vs-bg-overlay-opacity:${(pe/100).toFixed(2)};`:""} --vs-accent:${H(q)}; ${ee?`--vs-text-override:${H(X)};`:""} --vs-font-display:${H(oe.displayCss)}; --vs-font-body:${H(oe.bodyCss)};"
    >
      ${T}
    </div>
  `}const At={red:"#DC2626",amber:"#D97706",purple:"#7C3AED",blue:"#2563EB",green:"#059669",peach:"#EA580C",pink:"#DB2777"},se={back:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5 5.5 8l4.5 4.5"/></svg>',chevronDown:'<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m3 4.5 3 3 3-3"/></svg>',fontPair:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 13 8 3l4.8 10"/><path d="M4.8 9.8h6.4"/></svg>',tabEdit:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11.5 2.5a1.4 1.4 0 0 1 2 2L5.8 12.2l-3 .7.7-3 8-7.4Z"/></svg>',tabTemplates:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="2.2" width="4.8" height="4.8" rx="1"/><rect x="9" y="2.2" width="4.8" height="4.8" rx="1"/><rect x="2.2" y="9" width="4.8" height="4.8" rx="1"/><rect x="9" y="9" width="4.8" height="4.8" rx="1"/></svg>',moveLeft:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 8H3.5m0 0 3.5-3.5M3.5 8 7 11.5"/></svg>',moveRight:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8h9m0 0L9 4.5M12.5 8 9 11.5"/></svg>',duplicate:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6"/><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"/></svg>',trash:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5h10M6 4.5V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M11.8 4.5l-.6 8.1a1.2 1.2 0 0 1-1.2 1.1H6a1.2 1.2 0 0 1-1.2-1.1l-.6-8.1"/></svg>',plus:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>',sidebar:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2.5" width="12" height="11" rx="2"/><path d="M10 2.5v11"/></svg>',save:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 13.5h-9a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1H10l3.5 3.5v6.5a1 1 0 0 1-1 1Z"/><path d="M5.2 2.5v3.2h4.6V2.5M5.2 13.5V9.2h5.6v4.3"/></svg>',download:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v7.8m0 0-2.8-2.8M8 10.3l2.8-2.8M2.8 12.8h10.4"/></svg>',exportAll:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="4.2" width="8.6" height="8.6" rx="1.6"/><path d="M5.2 2.2h7a1.6 1.6 0 0 1 1.6 1.6v7"/></svg>',overlay:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2.2 5.6 3.1L8 8.4 2.4 5.3 8 2.2Z"/><path d="m2.4 8.3 5.6 3.1 5.6-3.1"/><path d="m2.4 11.1 5.6 3.1 5.6-3.1"/></svg>'};function n(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ra(e,t=!1){const s=new DOMParser().parseFromString(String(e||""),"text/html"),r=m=>(m.match(/^\*+/)||[""])[0].length,i=m=>(m.match(/\*+$/)||[""])[0].length;function o(m,E=!1){if(!m)return"";if(m.nodeType===3){const T=m.nodeValue||"";return E?T:T.replace(/[\t\r\n ]+/g," ")}if(m.nodeType!==1)return"";const k=m.tagName.toLowerCase();if(k==="style"||k==="script"||k==="meta"||k==="link"||k==="title")return"";if(k==="br")return t?" ":`
`;const M=E||k==="pre";let C="";for(const T of m.childNodes)C+=o(T,M);if(k==="li"){const T=C.replace(/[ \t]*\n[ \t]*/g," ").trim();return T?t?`${T}; `:`* ${T}
`:""}if(k==="ul"||k==="ol"){const T=C.trim();return T?t?T.replace(/;\s*$/,"")+" ":`${T}

`:""}if(k==="pre"){const T=C.trim();return T?t?`\`${T.replace(/\s+/g," ")}\``:`${T}

`:""}const D=k==="p"||k==="div"||k==="blockquote"||k==="section"||k==="article"||k==="tr"||/^h[1-6]$/.test(k),q=m.style,X=String((q==null?void 0:q.fontWeight)||"").toLowerCase().trim(),ee=String((q==null?void 0:q.fontStyle)||"").toLowerCase().trim(),Q=String((q==null?void 0:q.textDecorationLine)||(q==null?void 0:q.textDecoration)||"").toLowerCase(),ae=X==="normal"||X!==""&&!Number.isNaN(Number(X))&&Number(X)<600,ue=(k==="b"||k==="strong")&&!ae||X==="bold"||X==="bolder"||X!==""&&Number(X)>=600,pe=(k==="i"||k==="em")&&ee!=="normal"||ee==="italic"||ee==="oblique",oe=k==="u"&&!Q.includes("none")||Q.includes("underline"),F=k==="code"||k==="kbd";if(F||oe||pe||ue){const T=(C.match(/^\s*/)||[""])[0],we=(C.match(/\s*$/)||[""])[0];let W=C.slice(T.length,C.length-we.length);W&&(F&&!W.startsWith("`")&&(W=`\`${W.replace(/`/g,"")}\``),oe&&!(W.startsWith("<u>")&&W.endsWith("</u>"))&&(W=`<u>${W}</u>`),pe&&!(r(W)%2===1&&i(W)%2===1)&&(W=`*${W}*`),ue&&!(r(W)>=2&&i(W)>=2)&&(W=`**${W}**`),C=`${T}${W}${we}`)}if(D){const T=C.trim();return T?t?`${T} `:`${T}

`:""}return C}let b=o(s.body,!1).replace(/[\u2013\u2014]/g,"-");return t?b=b.replace(/[\r\n\t ]+/g," ").replace(/;\s*$/,"").trim():b=b.replace(/[ \t]+\n/g,`
`).replace(/\n[ \t]+/g,`
`).replace(/\n{3,}/g,`

`).trim(),b}function Fa(e){const t=String(e||"");return t?!!(/<(strong|i|em|u|code|kbd|li)\b/i.test(t)||/<b\b(?![^>]*font-weight\s*:\s*normal)/i.test(t)||/font-weight\s*:\s*(bold|bolder|[6-9]\d\d)|font-style\s*:\s*(italic|oblique)|text-decoration[^;"]*underline/i.test(t)):!1}function qa(e){const t={bold:!1,italic:!1,underline:!1};if(!e||typeof e.selectionStart!="number")return t;const l=String(e.value||""),s=e.selectionStart,r=e.selectionEnd,i=l.slice(0,s),o=l.slice(s,r),b=l.slice(r),m=pe=>(pe.match(/\*+$/)||[""])[0].length,E=pe=>(pe.match(/^\*+/)||[""])[0].length,k=m(i),M=E(b),C=E(o),D=m(o),q=k>=2&&M>=2,X=o.length>=4&&C>=2&&D>=2&&!o.slice(2,-2).includes("**"),ee=k%2===1&&M%2===1,Q=o.length>=2&&C%2===1&&D%2===1&&!o.slice(1,-1).includes(`
`),ae=i.endsWith("<u>")&&b.startsWith("</u>"),ue=o.startsWith("<u>")&&o.endsWith("</u>")&&o.length>=7&&!o.slice(3,-4).includes("</u>");return{bold:q||X,italic:ee||Q,underline:ae||ue}}function Tt(e,t){if(!e||typeof e.selectionStart!="number")return;const l=String(e.value||""),s=e.scrollTop,r=e.selectionStart,i=e.selectionEnd,o=l.slice(0,r),b=l.slice(r,i),m=l.slice(i),E=q=>(q.match(/\*+$/)||[""])[0].length,k=q=>(q.match(/^\*+/)||[""])[0].length;let M=l,C=r,D=i;if(t==="underline")if(o.endsWith("<u>")&&m.startsWith("</u>"))M=o.slice(0,-3)+b+m.slice(4),C=r-3,D=i-3;else if(b.startsWith("<u>")&&b.endsWith("</u>")&&b.length>=7&&!b.slice(3,-4).includes("</u>")){const q=b.slice(3,-4);M=o+q+m,C=r,D=r+q.length}else M=`${o}<u>${b}</u>${m}`,C=r===i?r+3:r,D=r===i?r+3:i+7;else if(t==="bold"){const q=E(o),X=k(m),ee=k(b),Q=E(b);if(q>=2&&X>=2)M=o.slice(0,-2)+b+m.slice(2),C=r-2,D=i-2;else if(b.length>=4&&ee>=2&&Q>=2&&!b.slice(2,-2).includes("**")){const ae=b.slice(2,-2);M=o+ae+m,C=r,D=r+ae.length}else M=`${o}**${b}**${m}`,C=r===i?r+2:r,D=r===i?r+2:i+4}else if(t==="italic"){const q=E(o),X=k(m),ee=k(b),Q=E(b);if(q%2===1&&X%2===1)M=o.slice(0,-1)+b+m.slice(1),C=r-1,D=i-1;else if(b.length>=2&&ee%2===1&&Q%2===1&&!b.slice(1,-1).includes(`
`)){const ae=b.slice(1,-1);M=o+ae+m,C=r,D=r+ae.length}else M=`${o}*${b}*${m}`,C=r===i?r+1:r,D=r===i?r+1:i+2}e.value=M,e.scrollTop=s,e.focus(),e.setSelectionRange(C,D),e.dispatchEvent(new Event("input",{bubbles:!0}))}function Bt(e){const t=String(e||"#2563EB").trim().replace(/^#/,"");if(!/^[0-9a-fA-F]{6}$/.test(t))return{h:220,s:80,v:90};const l=parseInt(t.slice(0,2),16)/255,s=parseInt(t.slice(2,4),16)/255,r=parseInt(t.slice(4,6),16)/255,i=Math.max(l,s,r),o=Math.min(l,s,r),b=i-o;let m=0;b!==0&&(i===l?m=((s-r)/b+(s<r?6:0))*60:i===s?m=((r-l)/b+2)*60:m=((l-s)/b+4)*60);const E=i===0?0:b/i*100,k=i*100;return{h:m,s:E,v:k}}function Pa(e,t,l){const s=(e%360+360)%360,r=Math.max(0,Math.min(100,t))/100,i=Math.max(0,Math.min(100,l))/100,o=i*r,b=o*(1-Math.abs(s/60%2-1)),m=i-o;let E=0,k=0,M=0;s<60?[E,k,M]=[o,b,0]:s<120?[E,k,M]=[b,o,0]:s<180?[E,k,M]=[0,o,b]:s<240?[E,k,M]=[0,b,o]:s<300?[E,k,M]=[b,0,o]:[E,k,M]=[o,0,b];const C=D=>Math.round((D+m)*255).toString(16).padStart(2,"0").toUpperCase();return`#${C(E)}${C(k)}${C(M)}`}function Et(e){var l,s,r,i,o,b,m;const t=(e==null?void 0:e.data)||{};switch(e==null?void 0:e.template){case"editorial-cover":return String(t.headline||"Editorial Cover").replace(/\[\/?box\]|\*/g,"");case"note-cover":return String(t.headline||"Notes Cover").replace(/\[\/?pill\]/g,"");case"notif-cover":return t.headline||t.notifTitle||"Notification Cover";case"ui-digest":return t.headerTitle||t.greeting||"UI Digest";case"ticket-stack":return((s=(l=t.items)==null?void 0:l[0])==null?void 0:s.title)||"Ticket Stack";case"qa-sticky":return t.questionTitle||t.answerTitle||"Q&A Sticky Card";case"pinned-roadmap":return((i=(r=t.steps)==null?void 0:r[0])==null?void 0:i.title)||"Pinned Roadmap";case"note-body":return String(t.body||"Notes Story").split(`
`)[0].replace(/\*\*/g,"");case"compare-dodont":return String(t.title||"Do's & Don'ts").split(`
`)[0];case"compare-split":return String(t.topBoxTitle||"Split Contrast").replace(/\n/g," ");case"compare-myth":return String(t.title||"Myth or Truth?").split(`
`)[0];case"chat-bubbles":return((b=(o=t.messages)==null?void 0:o[0])==null?void 0:b.text)||t.title||"Chat Dialogue";case"fanned-bookmark":return String(t.title||"Bookmark Card").replace(/\n/g," ");case"social-bento":return((m=t.paragraphs)==null?void 0:m[0])||t.authorName||"Social Bento";case"testimonial-stack":return t.authorName||t.headingTop||"Client Testimonial";case"testimonial-card":return t.authorName||t.heading||"Guest Testimonial";case"testimonial-echo":return t.cardTitle||t.echoText||"Echo Quote";case"activity-feed":return t.title||"Activity Feed";case"calendar-pins":return`${t.hookLine1||""} ${t.hookLine2||""}`.trim()||"Calendar Pins";case"event-list":return t.headerTitle||"Event List";case"closing-outro":return String(t.headline||"Sky Outro CTA").replace(/\n/g," ");default:return"Canvas"}}function Da(e,t,{onBackToLauncher:l}={}){const s=os();let r=!1,i=null,o=0,b=!0,m="edit",E=!1,k=null,M=null,C=null,D=!1,q=!1,X=!1,ee=!1,Q=!1,ae="",ue=null,pe=null,oe=null,F=null,T=null;function we(){if(F&&document.body.contains(F))return F;const c=document.createElement("div");return c.className="vs-fmt-bar",c.setAttribute("role","toolbar"),c.setAttribute("aria-label",s==="vi"?"Định dạng văn bản":"Text formatting"),c.innerHTML=`
      <button type="button" class="vs-fmt-btn" data-fmt="bold" title="${s==="vi"?"In đậm (Ctrl+B)":"Bold (Ctrl+B)"}" aria-label="Bold"><strong>B</strong></button>
      <button type="button" class="vs-fmt-btn" data-fmt="italic" title="${s==="vi"?"In nghiêng (Ctrl+I)":"Italic (Ctrl+I)"}" aria-label="Italic"><em>I</em></button>
      <button type="button" class="vs-fmt-btn" data-fmt="underline" title="${s==="vi"?"Gạch chân (Ctrl+U)":"Underline (Ctrl+U)"}" aria-label="Underline"><u>U</u></button>
    `,c.addEventListener("mousedown",a=>{a.preventDefault()}),c.addEventListener("click",a=>{var v,u;const d=(u=(v=a.target)==null?void 0:v.closest)==null?void 0:u.call(v,"[data-fmt]");!d||!T||(Tt(T,d.dataset.fmt),ke(T))}),document.body.appendChild(c),F=c,c}function W(){T=null,F&&F.classList.remove("is-visible")}function ke(c){var B,w,_;if(!c||r||!document.body.contains(c)){W();return}if(Math.abs((c.selectionEnd??0)-(c.selectionStart??0))===0){W();return}const d=we();T=c;const v=qa(c);(B=d.querySelector('[data-fmt="bold"]'))==null||B.classList.toggle("is-active",v.bold),(w=d.querySelector('[data-fmt="italic"]'))==null||w.classList.toggle("is-active",v.italic),(_=d.querySelector('[data-fmt="underline"]'))==null||_.classList.toggle("is-active",v.underline),d.classList.add("is-visible");const u=c.getBoundingClientRect(),h=d.offsetWidth||104,g=d.offsetHeight||34;let y=u.top-g-8;y<10&&(y=u.bottom+8);const S=Math.max(8,Math.min(window.innerWidth-h-8,u.left+Math.max(0,(u.width-h)/2)));d.style.top=`${Math.round(y)}px`,d.style.left=`${Math.round(S)}px`}function tt(c){var d;if(!c||((d=c.dataset)==null?void 0:d.path)==="authorAvatar")return!1;const a=(c.tagName||"").toLowerCase();if(a==="textarea")return!0;if(a==="input"){const v=(c.type||"text").toLowerCase();return v==="text"||v==="search"}return!1}const st="dk_visual_custom_bgs_v1",Ee=new Set,Me=new Map;function Oe(c){let a=String(c||"").trim();return(a.startsWith('"')&&a.endsWith('"')||a.startsWith("'")&&a.endsWith("'"))&&(a=a.slice(1,-1).trim()),a}function Ie(c){const a=String(c||"").trim().split("?")[0].split("#")[0],d=a.split(/[\\/]/).filter(Boolean);return d.length?d[d.length-1]:a}function xe(){try{const c=localStorage.getItem(st);if(!c)return[];const a=JSON.parse(c);return Array.isArray(a)?a.map(d=>{if(typeof d=="string"){const v=Oe(d);return v?{value:v,label:Ie(v)}:null}if(d&&typeof d.value=="string"){const v=Oe(d.value);return v?{value:v,label:String(d.label||"").trim()||Ie(v)}:null}return null}).filter(Boolean):[]}catch{return[]}}function at(c){try{localStorage.setItem(st,JSON.stringify((c||[]).slice(0,24)))}catch{}}function Wt(c){const a=String(c||"").trim();if(!a)return s==="vi"?"Không":"None";const d=Ge[a];if(d)return s==="vi"?d.labelVi:d.labelEn;const v=xe().find(u=>u.value===a);return v!=null&&v.label?v.label:Ie(a)||(s==="vi"?"Ảnh tùy chỉnh":"Custom background")}function Ve(c,{force:a=!1}={}){if(!c||r)return;const d=String(c.bgImage||"").trim();if(!d||Ge[d])return;const v=qe(d);if(!v){c.bgImage="",V(),I(),fe(s==="vi"?"Đường dẫn ảnh không hợp lệ, đã chuyển Background về Không.":"Invalid background path; reset to None.");return}const u=Me.get(d);if(!a&&u&&Date.now()-u<2500||Ee.has(d)&&!a)return;Ee.add(d);const h=c.id,g=new Image;g.onload=()=>{Ee.delete(d),Me.set(d,Date.now())},g.onerror=()=>{var y;Ee.delete(d),Me.delete(d),!r&&String(c.bgImage||"").trim()===d&&(c.bgImage="",V(),((y=N())==null?void 0:y.id)===h&&I(),fe(s==="vi"?"Không tìm thấy ảnh theo đường dẫn, Background tự động về Không.":"Background image missing at path; auto-reset to None."))},g.src=v}document.body.className="paper-grid mode-presenter mode-visual",e.innerHTML=`<div class="vs-shell paper-grid"><div style="margin:auto;font-size:15px;color:var(--ink-secondary);">${n(me("visualLoading"))}</div></div>`;function fe(c){let a=e.querySelector("#vs-toast");a||(a=document.createElement("div"),a.id="vs-toast",a.className="vs-toast",e.appendChild(a)),a.textContent=c,a.style.display="block",clearTimeout(pe),pe=setTimeout(()=>{a&&(a.style.display="none")},3200)}function je(){const c=e.querySelector("#vs-save-pill");c&&(ee?(c.textContent=s==="vi"?"Đang lưu...":"Saving...",c.className="vs-save-pill is-saving"):X?(c.textContent=s==="vi"?"Chưa lưu":"Unsaved",c.className="vs-save-pill is-dirty"):(c.textContent=s==="vi"?"Đã lưu":"Saved",c.className="vs-save-pill"))}async function Re({silent:c=!1}={}){if(!(!i||ee)){clearTimeout(ue),ee=!0,je();try{const a=await rs(t,i);if(r)return;a!=null&&a.visual&&(i=a.visual),X=!1,c||fe(s==="vi"?"Đã lưu bộ Visual Studio.":"Visual set saved.")}catch(a){c||fe((a==null?void 0:a.message)||"Save failed.")}finally{ee=!1,r||je()}}}function V(){X=!0,je(),clearTimeout(ue),ue=setTimeout(()=>{Re({silent:!0})},1200)}function N(){return!i||!Array.isArray(i.canvases)||i.canvases.length===0?null:(o<0&&(o=0),o>=i.canvases.length&&(o=i.canvases.length-1),i.canvases[o])}function Ue(){const c=e.querySelector("#vs-stage"),a=e.querySelector("#vs-stage-viewport"),d=e.querySelector("#vs-stage-scaler");if(!c||!a||!d||!i)return;const v=$e[i.ratio]||$e["3:4"],u=Math.max(220,c.clientWidth-136),h=Math.max(220,c.clientHeight-104),g=Math.min(u/v.width,h/v.height,1);a.style.width=`${Math.round(v.width*g)}px`,a.style.height=`${Math.round(v.height*g)}px`,d.style.width=`${v.width}px`,d.style.height=`${v.height}px`,d.style.transform=`scale(${g})`}function ge(){const c=e.querySelector("#vs-stage-scaler"),a=N();if(!c||!a||!i)return;c.innerHTML=Xe(a,i),Ue();const d=e.querySelector(`.vs-prog-step[data-idx="${o}"]`);if(d){const v=String(o+1).padStart(2,"0");d.setAttribute("data-tooltip",`${v} · ${Et(a)}`)}}function he({id:c="",kind:a,path:d="",dtype:v="",label:u,dotColor:h="",iconHtml:g="",block:y=!1,title:S="",disabled:B=!1}){const w=!B&&!!(M&&M.kind===a&&M.path===d);return`
      <button
        type="button"
        ${c?`id="${n(c)}"`:""}
        class="vs-dd-btn ${y?"is-block":""} ${w?"is-open":""} ${B?"is-locked":""}"
        data-dd-kind="${n(a)}"
        ${d?`data-dd-path="${n(d)}"`:""}
        ${v?`data-dd-type="${n(v)}"`:""}
        ${S?`title="${n(S)}"`:""}
        ${B?'disabled aria-disabled="true"':""}
        aria-haspopup="listbox"
        aria-expanded="${w?"true":"false"}"
      >
        <span class="vs-dd-val">
          ${g?`<span class="vs-dd-ico">${g}</span>`:""}
          ${h?`<span class="vs-dd-dot" style="background:${n(h)};"></span>`:""}
          <span class="vs-dd-lbl">${n(u)}</span>
        </span>
        <span class="vs-dd-chev">${se.chevronDown}</span>
      </button>
    `}function We(c,a){if(!a)return;const d=a.split(".");let v=c;for(const u of d){if(v==null)return;v=v[u]}return v}function it(c,a,d){const v=a.split(".");let u=c;for(let h=0;h<v.length-1;h++){const g=v[h];if(u[g]==null)return;u=u[g]}u[v[v.length-1]]=d}function _t(c){var h,g,y;const a=c.dataset.ddKind,d=c.dataset.ddPath||"",v=c.dataset.ddType||"",u=N();if(a==="set-ratio")return{kind:a,path:d,dtype:v,minWidth:230,currentValue:(i==null?void 0:i.ratio)||"3:4",options:vs.map(S=>({value:S.id,label:S.label,sub:`${S.width}x${S.height}`}))};if(a==="set-font-pair")return{kind:a,path:d,dtype:v,minWidth:276,currentValue:(i==null?void 0:i.fontPair)||"editorial-classic",options:us.map(S=>({value:S.id,label:S.label,displayLabel:S.displayLabel,bodyLabel:S.bodyLabel,displayCss:S.displayCss,bodyCss:S.bodyCss,vnSupported:S.vnSupported,isFontPair:!0}))};if(a==="canvas-template")return{kind:a,path:d,dtype:v,minWidth:274,currentValue:(u==null?void 0:u.template)||"editorial-cover",groups:Ke.map(S=>({id:S.id,label:s==="vi"?S.labelVi:S.labelEn,options:Se.filter(B=>B.group===S.id).map(B=>({value:B.id,label:s==="vi"?B.nameVi:B.nameEn,badge:B.badge}))}))};if(a==="canvas-surface"){const S=(u==null?void 0:u.surfaceOverride)||(i==null?void 0:i.surface)||"ivory";return{kind:a,path:d,dtype:v,minWidth:210,currentValue:S==="soft-bento"||S==="pastel-tint"?"ivory":S,options:_e.map(w=>({value:w.id,label:s==="vi"?w.labelVi:w.labelEn,dot:w.previewBg}))}}if(a==="chat-side"){const S=We(u==null?void 0:u.data,d)==="right"?"right":"left";return{kind:a,path:d,dtype:"",minWidth:164,currentValue:S,options:[{value:"left",label:"Left (Incoming)"},{value:"right",label:"Right (Outgoing)"}]}}if(a==="featured-index"){const S=Array.isArray((h=u==null?void 0:u.data)==null?void 0:h.items)?u.data.items:[];return{kind:a,path:d,dtype:"number",minWidth:156,currentValue:String(Number(((g=u==null?void 0:u.data)==null?void 0:g.featuredIndex)??-1)),options:[{value:"-1",label:"None"},...S.map((B,w)=>({value:String(w),label:`Card ${w+1}`}))]}}if(a==="view-mode")return{kind:a,path:d,dtype:v,minWidth:132,currentValue:((y=u==null?void 0:u.data)==null?void 0:y.viewMode)==="Day"?"Day":"Week",options:[{value:"Week",label:"Week"},{value:"Day",label:"Day"}]};if(a==="rating-select"){const S=String(Math.max(1,Math.min(5,Math.round(Number(We(u==null?void 0:u.data,d)??5)))));return{kind:a,path:d,dtype:"number",minWidth:140,currentValue:S,options:[5,4,3,2,1].map(B=>({value:String(B),label:`${B} ${B===1?"Star":"Stars"}`}))}}if(a==="tone-select"){const S=String(c.dataset.ddTones||"blue,red,amber,green,purple").split(",").map(w=>w.trim()).filter(Boolean),B=String(We(u==null?void 0:u.data,d)||S[0]||"blue");return{kind:a,path:d,dtype:v,minWidth:146,currentValue:B,options:S.map(w=>({value:w,label:w,dot:At[w]||"#64748B"}))}}return null}function ie(){if(!M)return;M=null,e.querySelectorAll(".vs-dd-btn.is-open").forEach(a=>{a.classList.remove("is-open"),a.setAttribute("aria-expanded","false")});const c=e.querySelector("#vs-dd-popover-host");c&&(c.innerHTML="")}function de(){if(!C)return;C=null,e.querySelectorAll(".vs-color-add-btn.is-open").forEach(a=>a.classList.remove("is-open"));const c=e.querySelector("#vs-dd-popover-host");c&&(c.innerHTML="")}function ne(){if(!D)return;D=!1,e.querySelectorAll(".vs-bg-add-btn.is-open").forEach(a=>a.classList.remove("is-open"));const c=e.querySelector("#vs-dd-popover-host");c&&(c.innerHTML="")}function ce(){if(!q)return;q=!1,e.querySelectorAll(".vs-bg-overlay-btn.is-open").forEach(a=>a.classList.remove("is-open"));const c=e.querySelector("#vs-dd-popover-host");c&&(c.innerHTML="")}function Gt(c){if(D){ne();return}ie(),de(),ce(),ne();const a=e.querySelector("#vs-dd-popover-host");if(!a||!c)return;D=!0,c.classList.add("is-open");const d=()=>{var Y,te;const v=xe(),u=N(),h=String((u==null?void 0:u.bgImage)||"").trim();a.innerHTML=`
        <div class="vs-color-popover vs-bg-path-popover" role="dialog" aria-label="Custom Background Path" style="visibility:hidden;">
          <form class="vs-bg-path-form" id="vs-bg-path-form">
            <label class="vs-label" for="vs-bg-path-input">${s==="vi"?"Đường dẫn ảnh hoặc URL":"Image Path or URL"}</label>
            <input
              type="text"
              class="vs-input"
              id="vs-bg-path-input"
              placeholder="${s==="vi"?"D:\\folder\\anh.jpg hoặc https://...":"D:\\folder\\bg.jpg or https://..."}"
              autocomplete="off"
            />
            <input
              type="text"
              class="vs-input"
              id="vs-bg-label-input"
              placeholder="${s==="vi"?"Tên hiển thị (tùy chọn)":"Display name (optional)"}"
              autocomplete="off"
            />
            <div class="vs-hint" id="vs-bg-path-msg">${s==="vi"?"Ảnh đọc trực tiếp theo đường dẫn, không copy vào project. Mất ảnh sẽ tự về Không.":"Linked by path without copying into project. Missing files auto-reset to None."}</div>
            <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:2px;">
              <button type="button" class="vs-mini-btn" id="vs-bg-path-cancel">${s==="vi"?"Đóng":"Close"}</button>
              <button type="submit" class="vs-mini-btn is-primary" id="vs-bg-path-apply">${s==="vi"?"Áp dụng":"Apply"}</button>
            </div>
          </form>
          ${v.length?`
            <div class="vs-bg-path-saved">
              ${v.map((U,L)=>`
                <div class="vs-bg-path-item">
                  <button type="button" class="vs-bg-path-pick ${h===U.value?"is-active":""}" data-bg-saved-pick="${L}" title="${n(U.value)}">${n(U.label||U.value)}</button>
                  <button type="button" class="vs-mini-btn" data-bg-saved-del="${L}" title="${s==="vi"?"Xóa khỏi danh sách":"Remove"}" aria-label="Remove">x</button>
                </div>
              `).join("")}
            </div>
          `:""}
        </div>
      `;const g=a.firstElementChild;if(!g)return;const y=c.getBoundingClientRect(),S=g.offsetWidth||272,B=g.offsetHeight||220;let w=y.bottom+8;w+B>window.innerHeight-10&&y.top-8-B>10?w=y.top-B-8:w+B>window.innerHeight-10&&(w=Math.max(10,window.innerHeight-B-10));const _=Math.max(8,Math.min(window.innerWidth-S-8,y.right-S));g.style.top=`${Math.round(w)}px`,g.style.left=`${Math.round(_)}px`,g.style.visibility="visible";const z=g.querySelector("#vs-bg-path-input"),j=g.querySelector("#vs-bg-label-input"),K=g.querySelector("#vs-bg-path-msg"),G=g.querySelector("#vs-bg-path-apply");z==null||z.focus(),(Y=g.querySelector("#vs-bg-path-cancel"))==null||Y.addEventListener("click",()=>ne()),(te=g.querySelector("#vs-bg-path-form"))==null||te.addEventListener("submit",U=>{U.preventDefault();const L=Oe(z==null?void 0:z.value),R=String((j==null?void 0:j.value)||"").trim(),Z=qe(L);if(!L||!Z){K&&(K.textContent=s==="vi"?"Đường dẫn không hợp lệ. Nhập đường dẫn tuyệt đối (D:\\...) hoặc URL http(s)://...":"Invalid path. Enter an absolute local file path or http(s):// image URL.",K.style.color="#DC2626");return}G&&(G.disabled=!0),K&&(K.textContent=s==="vi"?"Đang kiểm tra ảnh...":"Checking image...",K.style.color="");const P=new Image;P.onload=()=>{if(r)return;Me.set(L,Date.now());const p=[{value:L,label:R||Ie(L)},...xe().filter(A=>A.value!==L)].slice(0,24);at(p);const $=N();$&&($.bgImage=L),ne(),V(),I()},P.onerror=()=>{if(r)return;G&&(G.disabled=!1);const x=N();x&&String(x.bgImage||"").trim()===L&&(x.bgImage="",V(),I()),K&&(K.textContent=s==="vi"?"Không tìm thấy ảnh tại đường dẫn này. Background giữ ở Không.":"Image not found at this path. Background stays on None.",K.style.color="#DC2626"),fe(s==="vi"?"Không tìm thấy ảnh từ đường dẫn đã nhập.":"Image not found at entered path.")},P.src=Z}),g.querySelectorAll("[data-bg-saved-pick]").forEach(U=>{U.addEventListener("click",()=>{const L=Number(U.dataset.bgSavedPick),R=xe()[L],Z=N();!R||!Z||(Z.bgImage=R.value,ne(),V(),I(),Ve(Z,{force:!0}))})}),g.querySelectorAll("[data-bg-saved-del]").forEach(U=>{U.addEventListener("click",()=>{const L=Number(U.dataset.bgSavedDel),R=xe(),Z=R[L],P=R.filter((p,$)=>$!==L);at(P);const x=N();if(Z&&x&&String(x.bgImage||"").trim()===Z.value){x.bgImage="",ne(),V(),I();return}d(),ge()})})};d()}function zt(c){if(q){ce();return}ie(),de(),ne(),ce();const a=e.querySelector("#vs-dd-popover-host"),d=N();if(!a||!c||!d)return;q=!0,c.classList.add("is-open");const v=!!d.bgOverlayEnabled,u=/^#[0-9a-fA-F]{6}$/.test(String(d.bgOverlayColor||"").trim())?String(d.bgOverlayColor).trim().toUpperCase():"#0F172A",h=Number(d.bgOverlayOpacity),g=Number.isFinite(h)?Math.max(0,Math.min(85,Math.round(h))):38;a.innerHTML=`
      <div class="vs-color-popover vs-bg-overlay-popover" role="dialog" aria-label="Background Color Overlay" style="visibility:hidden;">
        <div class="vs-bg-ov-head">
          <label class="vs-bg-ov-toggle">
            <input type="checkbox" id="vs-bg-ov-enable" ${v?"checked":""} />
            <span>${s==="vi"?"Bật lớp phủ màu nền":"Enable Background Tint"}</span>
          </label>
        </div>
        <div class="vs-color-grid">
          ${cs.map(L=>`
            <button
              type="button"
              class="vs-color-swatch ${u===L.color.toUpperCase()?"is-active":""}"
              data-bg-ov-color="${L.color}"
              style="background:${L.color};"
              title="${n(L.label)}"
              aria-label="${n(L.label)}"
            ></button>
          `).join("")}
        </div>
        <div class="vs-cp-hex-row">
          <span class="vs-cp-preview" id="vs-bg-ov-preview" style="background:${n(u)};"></span>
          <span class="vs-cp-hex-lbl">HEX</span>
          <input type="text" class="vs-input vs-cp-hex-input" id="vs-bg-ov-hex" value="${n(u)}" maxlength="7" aria-label="Overlay Hex Color" />
        </div>
        <div class="vs-bg-ov-range-row">
          <div class="vs-bg-ov-range-head">
            <span>${s==="vi"?"Độ đậm lớp phủ":"Overlay Opacity"}</span>
            <span id="vs-bg-ov-pct">${g}%</span>
          </div>
          <input type="range" class="vs-bg-ov-range" id="vs-bg-ov-range" min="0" max="85" step="1" value="${g}" aria-label="Overlay Opacity" />
        </div>
      </div>
    `;const y=a.firstElementChild;if(!y)return;const S=c.getBoundingClientRect(),B=y.offsetWidth||248,w=y.offsetHeight||195;let _=S.bottom+8;_+w>window.innerHeight-10&&S.top-8-w>10?_=S.top-w-8:_+w>window.innerHeight-10&&(_=Math.max(10,window.innerHeight-w-10));const z=Math.max(8,Math.min(window.innerWidth-B-8,S.right-B));y.style.top=`${Math.round(_)}px`,y.style.left=`${Math.round(z)}px`,y.style.visibility="visible";const j=y.querySelector("#vs-bg-ov-enable"),K=y.querySelector("#vs-bg-ov-preview"),G=y.querySelector("#vs-bg-ov-hex"),Y=y.querySelector("#vs-bg-ov-range"),te=y.querySelector("#vs-bg-ov-pct"),U=({syncHex:L=!0}={})=>{const R=N();if(!R)return;const Z=e.querySelector("#vs-bg-overlay-btn");Z&&Z.classList.toggle("is-on",!!R.bgOverlayEnabled);const P=String(R.bgOverlayColor||"#0F172A").toUpperCase();K&&(K.style.background=P),L&&G&&(G.value=P),y.querySelectorAll("[data-bg-ov-color]").forEach(x=>{x.classList.toggle("is-active",(x.dataset.bgOvColor||"").toUpperCase()===P)}),V(),ge()};j==null||j.addEventListener("change",()=>{const L=N();L&&(L.bgOverlayEnabled=!!j.checked,L.bgOverlayEnabled&&!L.bgOverlayColor&&(L.bgOverlayColor="#0F172A"),L.bgOverlayEnabled&&!Number.isFinite(Number(L.bgOverlayOpacity))&&(L.bgOverlayOpacity=38),U())}),y.querySelectorAll("[data-bg-ov-color]").forEach(L=>{L.addEventListener("click",()=>{const R=N();R&&(R.bgOverlayColor=String(L.dataset.bgOvColor||"#0F172A").toUpperCase(),R.bgOverlayEnabled=!0,j&&(j.checked=!0),U())})}),G==null||G.addEventListener("input",L=>{let R=String(L.target.value||"").trim();if(R&&!R.startsWith("#")&&(R=`#${R}`),/^#[0-9a-fA-F]{6}$/.test(R)){const Z=N();if(!Z)return;Z.bgOverlayColor=R.toUpperCase(),Z.bgOverlayEnabled=!0,j&&(j.checked=!0),U({syncHex:!1})}}),Y==null||Y.addEventListener("input",()=>{const L=N();if(!L)return;const R=Math.max(0,Math.min(85,Math.round(Number(Y.value)||0)));L.bgOverlayOpacity=R,te&&(te.textContent=`${R}%`),!L.bgOverlayEnabled&&R>0&&(L.bgOverlayEnabled=!0,j&&(j.checked=!0)),U({syncHex:!1})})}function Fe(c,a,{syncHexInput:d=!0}={}){const v=N();if(!v)return;const u=String(a||"").trim(),h=u.startsWith("#")?u.toUpperCase():u;c==="bg"?(v.bgColor=h,e.querySelectorAll("[data-canvas-bg]").forEach(y=>{const S=String(y.dataset.canvasBg||""),B=S.startsWith("#")?S.toUpperCase():S;y.classList.toggle("is-active",B===h)})):c==="text"?(v.textColor=h,e.querySelectorAll("[data-canvas-text]").forEach(y=>{y.classList.toggle("is-active",(y.dataset.canvasText||"").toUpperCase()===h)})):(v.accentOverride=h,e.querySelectorAll("[data-canvas-accent]").forEach(y=>{y.classList.toggle("is-active",(y.dataset.canvasAccent||"").toUpperCase()===h)}));const g=e.querySelector("#vs-cp-preview");if(g&&h.startsWith("#")&&(g.style.background=h),d){const y=e.querySelector("#vs-cp-hex-input");y&&h.startsWith("#")&&(y.value=h)}V(),ge()}function Kt(c,a){if(C&&C.kind===c){de();return}ie(),de(),ne(),ce();const d=N(),v=Be[d==null?void 0:d.template],u=String((d==null?void 0:d.bgColor)||"").trim(),h=/^#[0-9a-fA-F]{6}$/.test(u)?u.toUpperCase():u.startsWith("grad-")?"#2563EB":v!=null&&v.defaultBg?"#4E96EA":"#F6F5F1",g=(c==="bg"?h:c==="text"?(d==null?void 0:d.textColor)||"#18181B":(d==null?void 0:d.accentOverride)||(v==null?void 0:v.defaultAccent)||(i==null?void 0:i.accent)||"#2563EB").toUpperCase(),y=Bt(g);C={kind:c,triggerEl:a,...y},a.classList.add("is-open");const S=e.querySelector("#vs-dd-popover-host");if(!S)return;const B=a.getBoundingClientRect();S.innerHTML=`
      <div class="vs-color-popover" role="dialog" aria-label="Hex Color Picker" style="visibility:hidden;">
        <div class="vs-cp-sv" id="vs-cp-sv" style="background-color:hsl(${Math.round(y.h)}, 100%, 50%);">
          <div class="vs-cp-sv-dot" id="vs-cp-sv-dot" style="left:${y.s}%;top:${100-y.v}%;"></div>
        </div>
        <div class="vs-cp-hue" id="vs-cp-hue">
          <div class="vs-cp-hue-thumb" id="vs-cp-hue-thumb" style="left:${y.h/360*100}%;"></div>
        </div>
        <div class="vs-cp-hex-row">
          <span class="vs-cp-preview" id="vs-cp-preview" style="background:${n(g)};"></span>
          <span class="vs-cp-hex-lbl">HEX</span>
          <input type="text" class="vs-input vs-cp-hex-input" id="vs-cp-hex-input" value="${n(g)}" maxlength="7" aria-label="Hex Color Code" />
        </div>
      </div>
    `;const w=S.firstElementChild;if(!w)return;const _=w.offsetWidth||224,z=w.offsetHeight||220;let j=B.bottom+8;j+z>window.innerHeight-10&&B.top-8-z>10?j=B.top-z-8:j+z>window.innerHeight-10&&(j=Math.max(10,window.innerHeight-z-10));const K=Math.max(8,Math.min(window.innerWidth-_-8,B.right-_));w.style.top=`${Math.round(j)}px`,w.style.left=`${Math.round(K)}px`,w.style.visibility="visible";const G=w.querySelector("#vs-cp-sv"),Y=w.querySelector("#vs-cp-sv-dot"),te=w.querySelector("#vs-cp-hue"),U=w.querySelector("#vs-cp-hue-thumb"),L=w.querySelector("#vs-cp-hex-input"),R=({syncHex:P=!0}={})=>{if(!C)return;const x=Pa(C.h,C.s,C.v);G&&(G.style.backgroundColor=`hsl(${Math.round(C.h)}, 100%, 50%)`),Y&&(Y.style.left=`${C.s}%`,Y.style.top=`${100-C.v}%`),U&&(U.style.left=`${C.h/360*100}%`),Fe(c,x,{syncHexInput:P})},Z=(P,x)=>{if(!P)return;const p=$=>{const A=P.getBoundingClientRect(),O=Math.max(0,Math.min(1,($.clientX-A.left)/Math.max(1,A.width))),J=Math.max(0,Math.min(1,($.clientY-A.top)/Math.max(1,A.height)));x(O,J)};P.addEventListener("pointerdown",$=>{var J;$.preventDefault(),(J=P.setPointerCapture)==null||J.call(P,$.pointerId),p($);const A=be=>p(be),O=()=>{P.removeEventListener("pointermove",A),P.removeEventListener("pointerup",O),P.removeEventListener("pointercancel",O)};P.addEventListener("pointermove",A),P.addEventListener("pointerup",O),P.addEventListener("pointercancel",O)})};Z(G,(P,x)=>{C&&(C.s=P*100,C.v=(1-x)*100,R())}),Z(te,P=>{C&&(C.h=P*360,R())}),L==null||L.addEventListener("input",P=>{let x=String(P.target.value||"").trim();if(x&&!x.startsWith("#")&&(x=`#${x}`),/^#[0-9a-fA-F]{6}$/.test(x)){const p=Bt(x);C&&(C.h=p.h,C.s=p.s,C.v=p.v),R({syncHex:!1})}})}function Zt(c,a,d,v){const u=N();if(c.kind==="set-ratio"){i&&i.ratio!==a&&(i.ratio=a,V()),ie(),I();return}if(c.kind==="set-font-pair"){i&&(i.fontPair=a,V()),ie();const h=e.querySelector("#vs-set-font-pair");if(h){const g=h.querySelector(".vs-dd-lbl");g&&(g.textContent=d)}ge();return}if(c.kind==="canvas-template"){if(ie(),!u||a===u.template)return;if(ht(u)){k={fromId:u.template,toId:a},I();return}u.template=a,u.data=ze(a),V(),I();return}if(c.kind==="canvas-surface"){if(!u)return;u.surfaceOverride=a,V(),ie();const h=e.querySelector("#vs-canvas-surface");if(h){const g=h.querySelector(".vs-dd-lbl"),y=h.querySelector(".vs-dd-val");if(g&&(g.textContent=d),y){let S=y.querySelector(".vs-dd-dot");v?(S||(S=document.createElement("span"),S.className="vs-dd-dot",y.insertBefore(S,g)),S.style.background=v):S&&S.remove()}}ge();return}if(c.kind==="set-font-pair"){i&&(i.fontPair=a,V()),ie();const h=e.querySelector("#vs-set-font-pair");if(h){const g=h.querySelector(".vs-dd-lbl");g&&(g.textContent=d)}ge();return}if(c.path&&u){const h=c.dtype==="number"?Number(a):a;it(u.data,c.path,h),V();const g=c.triggerEl;if(ie(),g){const y=g.querySelector(".vs-dd-lbl"),S=g.querySelector(".vs-dd-dot");y&&(y.textContent=d),S&&v&&(S.style.background=v)}ge()}}function Xt(c){const a=c.dataset.ddKind,d=c.dataset.ddPath||"";if(M&&M.kind===a&&M.path===d){ie();return}if(a==="canvas-surface"){const w=N();if(String((w==null?void 0:w.bgImage)||"").trim())return}const v=_t(c);if(!v)return;de(),ie();const u=e.querySelector("#vs-dd-popover-host");if(!u)return;const h=c.getBoundingClientRect(),g=Math.max(h.width,v.minWidth||160);M={...v,triggerEl:c,minWidth:g},c.classList.add("is-open"),c.setAttribute("aria-expanded","true");const y=w=>w.isFontPair?`
          <button
            type="button"
            class="vs-dd-pop-item vs-dd-font-item ${String(v.currentValue)===String(w.value)?"is-active":""}"
            data-dd-opt="${n(w.value)}"
          >
            <span class="vs-dd-font-meta">
              <span class="vs-dd-font-title-row">
                <span class="vs-dd-font-title" style="font-family:${n(w.displayCss)};">${n(w.label)}</span>
                ${w.vnSupported?"":'<span class="vs-dd-novn-tag">(no VN)</span>'}
              </span>
              <span class="vs-dd-font-sub" style="font-family:${n(w.bodyCss)};">${n(w.displayLabel)} + ${n(w.bodyLabel)}</span>
            </span>
            ${String(v.currentValue)===String(w.value)?'<span class="vs-dd-pop-chk">&#10003;</span>':""}
          </button>
        `:`
        <button
          type="button"
          class="vs-dd-pop-item ${String(v.currentValue)===String(w.value)?"is-active":""}"
          data-dd-opt="${n(w.value)}"
        >
          <span class="vs-dd-pop-main">
            ${w.dot?`<span class="vs-dd-dot" style="background:${n(w.dot)};"></span>`:""}
            <span class="vs-dd-pop-label">${n(w.label)}</span>
            ${w.sub?`<span class="vs-dd-pop-sub">${n(w.sub)}</span>`:""}
            ${w.badge?`<span class="vs-dd-pop-badge">${n(w.badge)}</span>`:""}
          </span>
          ${String(v.currentValue)===String(w.value)?'<span class="vs-dd-pop-chk">&#10003;</span>':""}
        </button>
      `,S=Array.isArray(v.groups)?v.groups.map(w=>`
          <div class="vs-dd-group">
            <div class="vs-dd-group-lbl">${n(w.label)}</div>
            ${w.options.map(y).join("")}
          </div>
        `).join(""):(v.options||[]).map(y).join("");u.innerHTML=`
      <div
        class="vs-dd-popover"
        role="listbox"
        style="top:${Math.round(h.bottom+6)}px;left:${Math.round(h.left)}px;min-width:${Math.round(g)}px;visibility:hidden;"
      >
        ${S}
      </div>
    `;const B=u.firstElementChild;if(B){const w=B.offsetHeight,_=B.offsetWidth;let z=h.bottom+6;z+w>window.innerHeight-10&&h.top-6-w>10?z=h.top-w-6:z+w>window.innerHeight-10&&(z=Math.max(10,window.innerHeight-w-10));const j=Math.max(8,Math.min(window.innerWidth-_-8,h.left));B.style.top=`${Math.round(z)}px`,B.style.left=`${Math.round(j)}px`,B.style.visibility="visible",B.addEventListener("mousedown",G=>G.preventDefault());const K=Array.isArray(v.groups)?v.groups.flatMap(G=>G.options):v.options||[];B.querySelectorAll("[data-dd-opt]").forEach(G=>{G.addEventListener("click",()=>{const Y=G.dataset.ddOpt,te=K.find(U=>String(U.value)===String(Y));Zt(M||v,Y,(te==null?void 0:te.label)||Y,(te==null?void 0:te.dot)||"")})})}}function Ae(c,a,d){const v=a||d[0]||"blue";return he({kind:"tone-select",path:c,label:v,dotColor:At[v]||"#64748B",block:!0}).replace('data-dd-kind="tone-select"',`data-dd-kind="tone-select" data-dd-tones="${n(d.join(","))}"`)}function Qt(c){const a=c.data||{},d=c.template;if(d==="editorial-cover")return`
        <div class="vs-field-group">
          <label class="vs-label">@Handle</label>
          <input class="vs-input" data-path="handle" value="${n(a.handle||"")}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Tiêu đề chính":"Headline"}</label>
          <textarea class="vs-textarea" rows="4" data-path="headline">${n(a.headline||"")}</textarea>
          <div class="vs-hint">${s==="vi"?"Dùng [box]chữ[/box] để đóng khung màu, *chữ* để in nghiêng màu nhấn.":"Use [box]text[/box] for solid highlight block and *text* for accent italic."}</div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">CTA</label>
          <input class="vs-input" data-path="cta" value="${n(a.cta||"")}" />
        </div>
      `;if(d==="note-cover")return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">@Handle</label>
            <input class="vs-input" data-path="handle" value="${n(a.handle||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">${s==="vi"?"Nhãn thư mục":"Folder Label"}</label>
            <input class="vs-input" data-path="folderLabel" value="${n(a.folderLabel||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Tiêu đề chính":"Headline"}</label>
          <textarea class="vs-textarea" rows="3" data-path="headline">${n(a.headline||"")}</textarea>
          <div class="vs-hint">${s==="vi"?"Dùng [pill]từ nhấn[/pill] để bọc khung oval màu nhấn.":"Wrap a word in [pill]word[/pill] for an accent oval pill."}</div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Phụ đề nghiêng":"Subtitle"}</label>
          <input class="vs-input" data-path="subtitle" value="${n(a.subtitle||"")}" />
        </div>
      `;if(d==="notif-cover")return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Brand Top</label>
            <input class="vs-input" data-path="brandTop" value="${n(a.brandTop||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Brand Sub</label>
            <input class="vs-input" data-path="brandSub" value="${n(a.brandSub||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Badge Num</label>
            <input class="vs-input" data-path="badgeNum" value="${n(a.badgeNum||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">App Name</label>
            <input class="vs-input" data-path="appName" value="${n(a.appName||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Time Label</label>
            <input class="vs-input" data-path="timeLabel" value="${n(a.timeLabel||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Background Number</label>
            <input class="vs-input" data-path="bgNumber" value="${n(a.bgNumber||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Notification Title</label>
          <input class="vs-input" data-path="notifTitle" value="${n(a.notifTitle||"")}" />
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Kicker</label>
            <input class="vs-input" data-path="kicker" value="${n(a.kicker||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Main Headline</label>
            <input class="vs-input" data-path="headline" value="${n(a.headline||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Footer Left</label>
          <textarea class="vs-textarea" rows="2" data-path="footerLeft">${n(a.footerLeft||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Social Handle</label>
          <input class="vs-input" data-path="handle" value="${n(a.handle||"")}" />
        </div>
      `;if(d==="note-body")return`
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Số trang (Pill trên cùng)":"Page Counter Pill"}</label>
          <input class="vs-input" data-path="pageBadge" value="${n(a.pageBadge||"")}" placeholder="2/4" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Nội dung câu chuyện":"Story Body"}</label>
          <textarea class="vs-textarea" rows="8" data-path="body">${n(a.body||"")}</textarea>
          <div class="vs-hint">${s==="vi"?"Xuống 2 dòng để tách đoạn. Dùng **chữ** để in đậm.":"Use a blank line for a new paragraph and **text** for bold."}</div>
        </div>
      `;if(d==="compare-dodont"){const v=Array.isArray(a.leftItems)?a.leftItems:[],u=Array.isArray(a.rightItems)?a.rightItems:[];return`
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Tiêu đề chính":"Title"}</label>
          <textarea class="vs-textarea" rows="2" data-path="title">${n(a.title||"")}</textarea>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Left Pill</label>
            <input class="vs-input" data-path="leftLabel" value="${n(a.leftLabel||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Right Pill</label>
            <input class="vs-input" data-path="rightLabel" value="${n(a.rightLabel||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Left Items (${v.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="leftItems">+ Add</button>
          </div>
          ${v.map((h,g)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Item ${g+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="leftItems:${g}">Delete</button>
              </div>
              <input class="vs-input" data-path="leftItems.${g}" value="${n(h||"")}" />
            </div>
          `).join("")}
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Right Items (${u.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="rightItems">+ Add</button>
          </div>
          ${u.map((h,g)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Item ${g+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="rightItems:${g}">Delete</button>
              </div>
              <input class="vs-input" data-path="rightItems.${g}" value="${n(h||"")}" />
            </div>
          `).join("")}
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Footer</label>
          <input class="vs-input" data-path="footer" value="${n(a.footer||"")}" />
        </div>
      `}if(d==="compare-split"){const v=Array.isArray(a.topItems)?a.topItems:[],u=Array.isArray(a.bottomItems)?a.bottomItems:[];return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Top Left</label>
            <input class="vs-input" data-path="topLeft" value="${n(a.topLeft||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Top Right</label>
            <input class="vs-input" data-path="topRight" value="${n(a.topRight||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Top Box Title</label>
          <textarea class="vs-textarea" rows="2" data-path="topBoxTitle">${n(a.topBoxTitle||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Top Items (${v.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="topItems">+ Add</button>
          </div>
          ${v.map((h,g)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Row ${g+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="topItems:${g}">Delete</button>
              </div>
              <input class="vs-input" data-path="topItems.${g}" value="${n(h||"")}" />
            </div>
          `).join("")}
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Bottom Box Title</label>
          <textarea class="vs-textarea" rows="2" data-path="bottomBoxTitle">${n(a.bottomBoxTitle||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Bottom Items (${u.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="bottomItems">+ Add</button>
          </div>
          ${u.map((h,g)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Row ${g+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="bottomItems:${g}">Delete</button>
              </div>
              <input class="vs-input" data-path="bottomItems.${g}" value="${n(h||"")}" />
            </div>
          `).join("")}
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Bottom Left</label>
            <input class="vs-input" data-path="bottomLeft" value="${n(a.bottomLeft||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Bottom Right</label>
            <input class="vs-input" data-path="bottomRight" value="${n(a.bottomRight||"")}" />
          </div>
        </div>
      `}if(d==="compare-myth")return`
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Tiêu đề chính":"Title"}</label>
          <textarea class="vs-textarea" rows="2" data-path="title">${n(a.title||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Top Card Label</label>
          <input class="vs-input" data-path="mythLabel" value="${n(a.mythLabel||"")}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Top Card Text</label>
          <textarea class="vs-textarea" rows="3" data-path="mythText">${n(a.mythText||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Bottom Card Label</label>
          <input class="vs-input" data-path="truthLabel" value="${n(a.truthLabel||"")}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Bottom Card Text</label>
          <textarea class="vs-textarea" rows="3" data-path="truthText">${n(a.truthText||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">@Handle</label>
          <input class="vs-input" data-path="handle" value="${n(a.handle||"")}" />
        </div>
      `;if(d==="chat-bubbles"){const v=Array.isArray(a.messages)?a.messages:[];return`
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Tên thương hiệu (trên cùng)":"Header Brand Title"}</label>
          <input class="vs-input" data-path="title" value="${n(a.title||"")}" placeholder="Teacher Space" />
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Messages (${v.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="messages">+ Add</button>
          </div>
          ${v.map((u,h)=>{const g=u.side==="right"?"right":"left";return`
                <div class="vs-subcard">
                  <div class="vs-subcard-head">
                    <span>Bubble ${h+1}</span>
                    <button type="button" class="vs-mini-btn is-danger" data-arr-del="messages:${h}">Delete</button>
                  </div>
                  <div class="vs-field-row">
                    ${he({kind:"chat-side",path:`messages.${h}.side`,label:g==="right"?"Right (Outgoing)":"Left (Incoming)",block:!0})}
                    <input class="vs-input" data-path="messages.${h}.time" value="${n(u.time||"")}" placeholder="11:47" />
                  </div>
                  <textarea class="vs-textarea" rows="2" data-path="messages.${h}.text">${n(u.text||"")}</textarea>
                  <label style="display:flex;align-items:center;gap:7px;font-size:12px;cursor:pointer;">
                    <input type="checkbox" data-path="messages.${h}.reaction" data-type="bool" ${u.reaction?"checked":""} />
                    <span>${s==="vi"?"Hiện biểu tượng tim nổi":"Show floating heart reaction"}</span>
                  </label>
                </div>
              `}).join("")}
        </div>
      `}if(d==="fanned-bookmark")return`
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Ghi chú góc trái trên":"Top Left Note"}</label>
          <textarea class="vs-textarea" rows="2" data-path="topNote">${n(a.topNote||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Kicker</label>
          <input class="vs-input" data-path="kicker" value="${n(a.kicker||"")}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Tiêu đề chính":"Main Title"}</label>
          <textarea class="vs-textarea" rows="2" data-path="title">${n(a.title||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Mô tả ngắn":"Description"}</label>
          <textarea class="vs-textarea" rows="3" data-path="description">${n(a.description||"")}</textarea>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Footer Left</label>
            <input class="vs-input" data-path="footerLeft" value="${n(a.footerLeft||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Footer Center</label>
            <input class="vs-input" data-path="footerCenter" value="${n(a.footerCenter||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Footer Right</label>
          <input class="vs-input" data-path="footerRight" value="${n(a.footerRight||"")}" />
        </div>
      `;if(d==="ui-digest"){const v=Array.isArray(a.rows)?a.rows:[],u=Array.isArray(a.footerLinks)?a.footerLinks:[];return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Header Title</label>
            <input class="vs-input" data-path="headerTitle" value="${n(a.headerTitle||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Header Meta</label>
            <input class="vs-input" data-path="headerMeta" value="${n(a.headerMeta||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Greeting</label>
            <input class="vs-input" data-path="greeting" value="${n(a.greeting||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Top Right</label>
            <input class="vs-input" data-path="topRight" value="${n(a.topRight||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Lead Text</label>
          <textarea class="vs-textarea" rows="3" data-path="lead">${n(a.lead||"")}</textarea>
          <div class="vs-hint">${s==="vi"?"Dùng [pill]cụm từ[/pill] để tạo highlight xanh pastel.":"Wrap words in [pill]...[/pill] for inline pastel pills."}</div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Section Label</label>
          <input class="vs-input" data-path="sectionTitle" value="${n(a.sectionTitle||"")}" />
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Rows (${v.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="rows">+ Add</button>
          </div>
          ${v.map((h,g)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Row ${g+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="rows:${g}">Delete</button>
              </div>
              <input class="vs-input" data-path="rows.${g}.title" value="${n(h.title||"")}" placeholder="Row title" />
              <div class="vs-field-row">
                <input class="vs-input" data-path="rows.${g}.badge" value="${n(h.badge||"")}" placeholder="Pill" />
                ${Ae(`rows.${g}.tone`,h.tone||"blue",["red","amber","purple","blue","green"])}
              </div>
            </div>
          `).join("")}
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Footer Links (${u.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="footerLinks">+ Add</button>
          </div>
          ${u.map((h,g)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Link ${g+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="footerLinks:${g}">Delete</button>
              </div>
              <input class="vs-input" data-path="footerLinks.${g}.text" value="${n(h.text||"")}" />
            </div>
          `).join("")}
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Bottom Watermark</label>
          <input class="vs-input" data-path="watermark" value="${n(a.watermark||"")}" />
        </div>
      `}if(d==="ticket-stack"){const v=Array.isArray(a.items)?a.items:[],u=Number(a.featuredIndex??-1),h=u>=0&&u<v.length?`Card ${u+1}`:"None";return`
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Thẻ nghiêng nổi bật":"Tilted Highlight Card"}</label>
          ${he({kind:"featured-index",path:"featuredIndex",dtype:"number",label:h,block:!0})}
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Tickets (${v.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="items">+ Add</button>
          </div>
          ${v.map((g,y)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Card ${y+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="items:${y}">Delete</button>
              </div>
              <div class="vs-field-row">
                <input class="vs-input" data-path="items.${y}.topLeft" value="${n(g.topLeft||"")}" placeholder="Top Left" />
                <input class="vs-input" data-path="items.${y}.topRight" value="${n(g.topRight||"")}" placeholder="Top Right" />
              </div>
              <input class="vs-input" data-path="items.${y}.title" value="${n(g.title||"")}" placeholder="Title" />
              <input class="vs-input" data-path="items.${y}.subtitle" value="${n(g.subtitle||"")}" placeholder="Subtitle" />
              <div class="vs-field-row">
                <input class="vs-input" data-path="items.${y}.duration" value="${n(g.duration||"")}" placeholder="Tag" />
                ${Ae(`items.${y}.tone`,g.tone||"peach",["peach","pink","blue","green","purple"])}
              </div>
            </div>
          `).join("")}
        </div>
      `}if(d==="pinned-roadmap"){const v=Array.isArray(a.steps)?a.steps:[];return`
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Steps (${v.length}/6)</span>
            <button type="button" class="vs-mini-btn" data-arr-add="steps" ${v.length>=6?"disabled":""}>+ Add</button>
          </div>
          ${v.map((u,h)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Step ${u.num||h+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="steps:${h}">Delete</button>
              </div>
              <div class="vs-field-row">
                <input class="vs-input" data-path="steps.${h}.num" value="${n(u.num||"")}" placeholder="01" />
                ${Ae(`steps.${h}.tone`,u.tone||"peach",["peach","blue","purple","green"])}
              </div>
              <input class="vs-input" data-path="steps.${h}.title" value="${n(u.title||"")}" placeholder="Step Title" />
              <textarea class="vs-textarea" rows="2" data-path="steps.${h}.body">${n(u.body||"")}</textarea>
            </div>
          `).join("")}
        </div>
      `}if(d==="social-bento"){const v=Array.isArray(a.paragraphs)?a.paragraphs:[];return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Author Name</label>
            <input class="vs-input" data-path="authorName" value="${n(a.authorName||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Initials</label>
            <input class="vs-input" data-path="initials" value="${n(a.initials||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Role / Subtitle</label>
          <input class="vs-input" data-path="authorHandle" value="${n(a.authorHandle||"")}" />
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Paragraphs (${v.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="paragraphs">+ Add</button>
          </div>
          ${v.map((u,h)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Block ${h+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="paragraphs:${h}">Delete</button>
              </div>
              <textarea class="vs-textarea" rows="3" data-path="paragraphs.${h}">${n(u||"")}</textarea>
            </div>
          `).join("")}
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Footer Left</label>
            <input class="vs-input" data-path="footerLeft" value="${n(a.footerLeft||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Footer Right</label>
            <input class="vs-input" data-path="footerRight" value="${n(a.footerRight||"")}" />
          </div>
        </div>
      `}if(d==="testimonial-stack"){const v=Math.max(1,Math.min(5,Math.round(Number(a.rating??5))));return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Heading Top</label>
            <input class="vs-input" data-path="headingTop" value="${n(a.headingTop||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Heading Script</label>
            <input class="vs-input" data-path="headingScript" value="${n(a.headingScript||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Author Name</label>
            <input class="vs-input" data-path="authorName" value="${n(a.authorName||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Rating</label>
            ${he({kind:"rating-select",path:"rating",dtype:"number",label:`${v} ${v===1?"Star":"Stars"}`,block:!0})}
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Author Meta / Score</label>
          <input class="vs-input" data-path="authorMeta" value="${n(a.authorMeta||"")}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Testimonial Quote</label>
          <textarea class="vs-textarea" rows="5" data-path="quote">${n(a.quote||"")}</textarea>
        </div>
      `}if(d==="testimonial-card"){const v=Math.max(1,Math.min(5,Math.round(Number(a.rating??5))));return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Brand Label</label>
            <input class="vs-input" data-path="brandLabel" value="${n(a.brandLabel||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Initials</label>
            <input class="vs-input" data-path="initials" value="${n(a.initials||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Heading</label>
            <input class="vs-input" data-path="heading" value="${n(a.heading||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Sub Pill</label>
            <input class="vs-input" data-path="subPill" value="${n(a.subPill||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Author Name</label>
            <input class="vs-input" data-path="authorName" value="${n(a.authorName||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Author Role</label>
            <input class="vs-input" data-path="authorRole" value="${n(a.authorRole||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Rating</label>
            ${he({kind:"rating-select",path:"rating",dtype:"number",label:`${v} ${v===1?"Star":"Stars"}`,block:!0})}
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Footer Link</label>
            <input class="vs-input" data-path="footerUrl" value="${n(a.footerUrl||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Testimonial Quote</label>
          <textarea class="vs-textarea" rows="5" data-path="quote">${n(a.quote||"")}</textarea>
        </div>
      `}if(d==="testimonial-echo"){const v=Math.max(1,Math.min(5,Math.round(Number(a.rating??5))));return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Background Echo Text</label>
            <input class="vs-input" data-path="echoText" value="${n(a.echoText||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Card Title</label>
            <input class="vs-input" data-path="cardTitle" value="${n(a.cardTitle||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Rating</label>
          ${he({kind:"rating-select",path:"rating",dtype:"number",label:`${v} ${v===1?"Star":"Stars"}`,block:!0})}
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Message</label>
          <textarea class="vs-textarea" rows="4" data-path="message">${n(a.message||"")}</textarea>
        </div>
      `}if(d==="activity-feed"){const v=Array.isArray(a.groups)?a.groups:[];return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Card Title</label>
            <input class="vs-input" data-path="title" value="${n(a.title||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Count / Filter</label>
            <div class="vs-field-row">
              <input class="vs-input" data-path="count" value="${n(a.count||"")}" />
              <input class="vs-input" data-path="filterLabel" value="${n(a.filterLabel||"")}" />
            </div>
          </div>
        </div>
        ${v.map((u,h)=>`
          <div class="vs-subcard">
            <div class="vs-subcard-head">
              <span>Group ${h+1}</span>
              <button type="button" class="vs-mini-btn" data-arr-add="groups.${h}.items">+ Row</button>
            </div>
            <input class="vs-input" data-path="groups.${h}.label" value="${n(u.label||"")}" placeholder="TODAY" />
            ${(Array.isArray(u.items)?u.items:[]).map((g,y)=>`
              <div style="border-top:1px dashed var(--paper-border);padding-top:8px;display:flex;flex-direction:column;gap:6px;">
                <div class="vs-subcard-head">
                  <span>Item ${y+1}</span>
                  <button type="button" class="vs-mini-btn is-danger" data-arr-del="groups.${h}.items:${y}">Delete</button>
                </div>
                <div class="vs-field-row">
                  <input class="vs-input" data-path="groups.${h}.items.${y}.title" value="${n(g.title||"")}" placeholder="Title" />
                  <input class="vs-input" data-path="groups.${h}.items.${y}.status" value="${n(g.status||"")}" placeholder="Status" />
                </div>
                <input class="vs-input" data-path="groups.${h}.items.${y}.desc" value="${n(g.desc||"")}" placeholder="Description" />
                <div class="vs-field-row">
                  <input class="vs-input" data-path="groups.${h}.items.${y}.time" value="${n(g.time||"")}" placeholder="2m" />
                  ${Ae(`groups.${h}.items.${y}.dot`,g.dot||"amber",["amber","red","blue","green","purple"])}
                </div>
              </div>
            `).join("")}
          </div>
        `).join("")}
      `}if(d==="calendar-pins"){const v=Array.isArray(a.notes)?a.notes:[];return`
        <div class="vs-field-group">
          <label class="vs-label">Hook Line 1</label>
          <input class="vs-input" data-path="hookLine1" value="${n(a.hookLine1||"")}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Hook Line 2 (Bold)</label>
          <input class="vs-input" data-path="hookLine2" value="${n(a.hookLine2||"")}" />
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Highlight Day (1-31)</label>
            <input class="vs-input" type="number" min="1" max="31" data-path="highlightDay" data-type="number" value="${n(a.highlightDay||15)}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">View Mode</label>
            ${he({kind:"view-mode",path:"viewMode",label:a.viewMode==="Day"?"Day":"Week",block:!0})}
          </div>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Sticky Notes (${v.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="notes">+ Note</button>
          </div>
          ${v.map((u,h)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Note ${h+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="notes:${h}">Delete</button>
              </div>
              <textarea class="vs-textarea" rows="2" data-path="notes.${h}.text">${n(u.text||"")}</textarea>
            </div>
          `).join("")}
        </div>
      `}if(d==="event-list"){const v=Array.isArray(a.events)?a.events:[];return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Profile Name</label>
            <input class="vs-input" data-path="userName" value="${n(a.userName||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Profile Role</label>
            <input class="vs-input" data-path="userRole" value="${n(a.userRole||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Header Title</label>
            <input class="vs-input" data-path="headerTitle" value="${n(a.headerTitle||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">CTA Label</label>
            <input class="vs-input" data-path="ctaLabel" value="${n(a.ctaLabel||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer;">
            <input type="checkbox" data-path="showDropdown" data-type="bool" ${a.showDropdown!==!1?"checked":""} />
            <span>${s==="vi"?"Hiển thị menu thả xuống nổi":"Show floating filter dropdown"}</span>
          </label>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Events (${v.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="events">+ Event</button>
          </div>
          ${v.map((u,h)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Row ${h+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="events:${h}">Delete</button>
              </div>
              <div class="vs-field-row">
                <input class="vs-input" data-path="events.${h}.dayNum" value="${n(u.dayNum||"")}" placeholder="20" />
                <input class="vs-input" data-path="events.${h}.dayName" value="${n(u.dayName||"")}" placeholder="FRI" />
              </div>
              <input class="vs-input" data-path="events.${h}.title" value="${n(u.title||"")}" placeholder="Event title" />
              <div class="vs-field-row">
                <input class="vs-input" data-path="events.${h}.badge" value="${n(u.badge||"")}" placeholder="Upcoming" />
                ${Ae(`events.${h}.tone`,u.tone||"blue",["blue","red","amber","green","purple"])}
              </div>
              <div class="vs-field-row">
                <input class="vs-input" data-path="events.${h}.dateText" value="${n(u.dateText||"")}" placeholder="Dec 20 at 7pm" />
                <input class="vs-input" data-path="events.${h}.location" value="${n(u.location||"")}" placeholder="Room 204" />
              </div>
            </div>
          `).join("")}
        </div>
      `}return d==="closing-outro"?`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Top Col 1 (Bold)</label>
            <input class="vs-input" data-path="metaCol1Top" value="${n(a.metaCol1Top||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Top Col 1 (Sub)</label>
            <input class="vs-input" data-path="metaCol1Sub" value="${n(a.metaCol1Sub||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Top Col 2 (Bold)</label>
            <input class="vs-input" data-path="metaCol2Top" value="${n(a.metaCol2Top||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Top Col 2 (Sub)</label>
            <input class="vs-input" data-path="metaCol2Sub" value="${n(a.metaCol2Sub||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Top Right @Handle</label>
            <input class="vs-input" data-path="handle" value="${n(a.handle||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Cursor Pill @Handle</label>
            <input class="vs-input" data-path="pillHandle" value="${n(a.pillHandle||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Tiêu đề chính":"Main Headline"}</label>
          <textarea class="vs-textarea" rows="3" data-path="headline">${n(a.headline||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Lời nhắc lưu bài":"Bottom Save CTA"}</label>
          <textarea class="vs-textarea" rows="2" data-path="saveText">${n(a.saveText||"")}</textarea>
        </div>
      `:d==="qa-sticky"?`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">${s==="vi"?"Số thứ tự tròn":"Circle Number"}</label>
            <input class="vs-input" data-path="badgeNum" value="${n(a.badgeNum||"")}" placeholder="3" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">${s==="vi"?"Tiêu đề thẻ trên":"Question Heading"}</label>
            <input class="vs-input" data-path="questionTitle" value="${n(a.questionTitle||"")}" placeholder="Question" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Nội dung câu hỏi":"Question Body"}</label>
          <textarea class="vs-textarea" rows="4" data-path="questionBody">${n(a.questionBody||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Tiêu đề thẻ dưới":"Answer Heading"}</label>
          <input class="vs-input" data-path="answerTitle" value="${n(a.answerTitle||"")}" placeholder="Answer" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Nội dung trả lời":"Answer Body"}</label>
          <textarea class="vs-textarea" rows="4" data-path="answerBody">${n(a.answerBody||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${s==="vi"?"Tên tác giả (hỗ trợ xuống dòng)":"Author Name"}</label>
          <textarea class="vs-textarea" rows="2" data-path="authorName">${n(a.authorName||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <label class="vs-label">${s==="vi"?"Ảnh đại diện tác giả":"Author Avatar"}</label>
            <span style="display:inline-flex;gap:6px;">
              <label class="vs-mini-btn" style="cursor:pointer;">
                ${s==="vi"?"Tải ảnh":"Upload"}
                <input type="file" accept="image/*" data-qa-avatar-upload hidden />
              </label>
              ${a.authorAvatar?`<button type="button" class="vs-mini-btn is-danger" data-qa-avatar-clear>${s==="vi"?"Xóa":"Clear"}</button>`:""}
            </span>
          </div>
          <input class="vs-input" data-path="authorAvatar" value="${n(a.authorAvatar||"")}" placeholder="https://..." />
        </div>
      `:""}async function lt(c){const a=$e[i.ratio]||$e["3:4"],d=document.createElement("div");d.style.position="fixed",d.style.left="-99999px",d.style.top="0",d.style.width=`${a.width}px`,d.style.height=`${a.height}px`,d.style.pointerEvents="none",d.style.zIndex="-1",d.innerHTML=Xe(c,i),document.body.appendChild(d);try{document.fonts&&document.fonts.ready&&await document.fonts.ready;const v=d.firstElementChild,u=await na(v,{width:a.width,height:a.height,pixelRatio:2,cacheBust:!1});if(!u)throw new Error("PNG render returned empty output.");return u}finally{d.remove()}}function nt(c,a){const d=URL.createObjectURL(c),v=document.createElement("a");v.href=d,v.download=a,document.body.appendChild(v),v.click(),v.remove(),setTimeout(()=>URL.revokeObjectURL(d),4e3)}async function Yt(){if(Q||!i)return;const c=N();if(c){Q=!0,ae=s==="vi"?"Đang xuất PNG...":"Exporting PNG...",I();try{const a=await lt(c),d=String(o+1).padStart(2,"0");nt(a,`${t}-${d}.png`),fe(s==="vi"?`Đã xuất ${t}-${d}.png`:`Exported ${t}-${d}.png`)}catch(a){fe((a==null?void 0:a.message)||"Export failed.")}finally{Q=!1,ae="",I()}}}async function Jt(){if(Q||!i||!i.canvases.length)return;const c=i.canvases.length;let a=null;if(typeof window.showDirectoryPicker=="function")try{a=await window.showDirectoryPicker({mode:"readwrite"})}catch(d){if(d&&d.name==="AbortError")return;a=null}Q=!0;try{for(let d=0;d<c;d++){ae=s==="vi"?`Đang xuất ${d+1}/${c}...`:`Exporting ${d+1}/${c}...`,I();const v=await lt(i.canvases[d]),u=`${t}-${String(d+1).padStart(2,"0")}.png`;if(a){const g=await(await a.getFileHandle(u,{create:!0})).createWritable();await g.write(v),await g.close()}else nt(v,u),await new Promise(h=>setTimeout(h,320))}fe(a?s==="vi"?`Đã lưu ${c} ảnh PNG vào thư mục đã chọn.`:`Saved ${c} PNG files to chosen folder.`:s==="vi"?`Đã tải xuống ${c} ảnh PNG rời.`:`Downloaded ${c} PNG files.`)}catch(d){fe((d==null?void 0:d.message)||"Export All failed.")}finally{Q=!1,ae="",I()}}function I(){var P;if(r||!i)return;const c=((P=e.querySelector("#vs-editor-scroll"))==null?void 0:P.scrollTop)||0;M=null,C=null,D=!1,q=!1;const a=N(),d=$e[i.ratio]||$e["3:4"],v=i.canvases.length,u=Be[a==null?void 0:a.template]||Se[0],h=!!(u!=null&&u.fullCanvas),g=Pe[i.fontPair]||Pe["editorial-classic"],y=(a==null?void 0:a.surfaceOverride)||i.surface||"ivory",S=y==="soft-bento"||y==="pastel-tint"?"ivory":y,B=_e.find(x=>x.id===S)||_e[0],w=String((a==null?void 0:a.bgImage)||"").trim(),_=!h&&!!w,z=Wt(w),j=xe(),K=String((a==null?void 0:a.bgColor)||"").trim(),G=K?K.startsWith("#")?K.toUpperCase():K:"",Y=((a==null?void 0:a.accentOverride)||"").toUpperCase(),te=((a==null?void 0:a.textColor)||"").toUpperCase(),U=!!(_&&(a!=null&&a.bgOverlayEnabled)),L=k?Be[k.fromId]||Se[0]:null,R=k?Be[k.toId]||Se[0]:null;e.innerHTML=`
      <div class="vs-shell paper-grid">
        <header class="vs-topbar" aria-label="Visual Studio Bar">
          <div class="vs-tb-left">
            <button type="button" class="vs-top-ico" id="vs-back-btn" title="${n(me("backToLibrary"))}" aria-label="${n(me("backToLibrary"))}">
              ${se.back}
            </button>
            <input type="text" class="vs-title-input" id="vs-set-title" value="${n(i.title||"")}" aria-label="Visual Set Title" />
            <span class="vs-top-meta">${v} ${s==="vi"?"trang":v===1?"page":"pages"}</span>
            <span class="vs-save-pill ${ee?"is-saving":X?"is-dirty":""}" id="vs-save-pill">${ee?s==="vi"?"Đang lưu...":"Saving...":X?s==="vi"?"Chưa lưu":"Unsaved":s==="vi"?"Đã lưu":"Saved"}</span>
          </div>

          <div class="vs-tb-center">
            <div class="vs-toolbar-pill" role="toolbar" aria-label="Canvas Format Controls">
              ${he({id:"vs-set-ratio",kind:"set-ratio",label:d.label,title:me("visualRatioLabel")})}
              <span class="vs-tb-sep" aria-hidden="true"></span>
              ${he({id:"vs-set-font-pair",kind:"set-font-pair",label:g.label,iconHtml:se.fontPair,title:s==="vi"?"Cặp font chữ (Heading + Body)":"Font Pairs (Heading + Body)"})}
            </div>
          </div>

          <div class="vs-tb-right">
            <button type="button" class="vs-top-btn ${b?"is-active":""}" id="vs-toggle-editor" title="${b?s==="vi"?"Ẩn Editor":"Hide Editor":s==="vi"?"Hiện Editor":"Show Editor"}">
              ${se.sidebar}
              <span>Editor</span>
            </button>
            <button type="button" class="vs-top-btn" id="vs-save-btn" ${ee?"disabled":""}>
              ${se.save}
              <span>${s==="vi"?"Lưu":"Save"}</span>
            </button>
            <button type="button" class="vs-top-btn" id="vs-export-one" ${Q?"disabled":""}>
              ${se.download}
              <span>${n(me("visualExportOne"))}</span>
            </button>
            <button type="button" class="vs-export-cta" id="vs-export-all" ${Q?"disabled":""}>
              ${se.exportAll}
              <span>${n(Q&&ae?ae:me("visualExportAll",{n:v}))}</span>
            </button>
          </div>
        </header>

        <div class="vs-workspace">
          <div class="vs-main-col">
            <div class="vs-stage" id="vs-stage">
              <div class="vs-counter-badge">${o+1} / ${v} &middot; ${d.width}&times;${d.height} &middot; ${n(s==="vi"?u.nameVi:u.nameEn)}</div>
              <button type="button" class="vs-nav-arrow is-prev" id="vs-prev-btn" ${o<=0?"disabled":""} aria-label="Previous canvas">&lsaquo;</button>
              <div class="vs-stage-viewport" id="vs-stage-viewport">
                <div class="vs-stage-scaler" id="vs-stage-scaler">
                  ${a?Xe(a,i):""}
                </div>
              </div>
              <button type="button" class="vs-nav-arrow is-next" id="vs-next-btn" ${o>=v-1?"disabled":""} aria-label="Next canvas">&rsaquo;</button>

              <nav class="vs-prog-dock" id="vs-prog-dock" aria-label="Canvas pages">
                <div class="vs-prog-steps">
                  ${i.canvases.map((x,p)=>{const $=p===o?"is-active":p<o?"is-done":"",A=`${String(p+1).padStart(2,"0")} · ${Et(x)}`;return`<button type="button" class="vs-prog-step ${$}" data-idx="${p}" data-tooltip="${n(A)}" aria-label="Page ${p+1}"></button>`}).join("")}
                </div>
                <button type="button" class="vs-prog-add-btn" id="vs-add-canvas-btn" data-tooltip="${n(me("visualAddCanvas"))}" aria-label="${n(me("visualAddCanvas"))}">
                  ${se.plus}
                </button>
              </nav>
            </div>
          </div>

          <aside class="vs-editor ${b?"":"is-hidden"}">
            <div class="vs-editor-head">
              <strong>${s==="vi"?`Trang #${o+1}`:`Page #${o+1}`}</strong>
              <div class="vs-editor-actions">
                <button type="button" class="vs-ed-ico" id="vs-move-left" ${o<=0?"disabled":""} title="${s==="vi"?"Đưa lên trước":"Move Left"}" aria-label="Move Left">${se.moveLeft}</button>
                <button type="button" class="vs-ed-ico" id="vs-move-right" ${o>=v-1?"disabled":""} title="${s==="vi"?"Đưa ra sau":"Move Right"}" aria-label="Move Right">${se.moveRight}</button>
                <button type="button" class="vs-ed-ico" id="vs-dup-canvas" title="${s==="vi"?"Nhân bản trang":"Duplicate Page"}" aria-label="Duplicate">${se.duplicate}</button>
                <button type="button" class="vs-ed-ico is-danger" id="vs-del-canvas" ${v<=1?"disabled":""} title="${s==="vi"?"Xóa trang":"Delete Page"}" aria-label="Delete">${se.trash}</button>
              </div>
            </div>

            <div class="vs-editor-tabs-wrap">
              <div class="vs-seg-tabs" role="tablist" aria-label="Right Panel Mode">
                <button
                  type="button"
                  role="tab"
                  class="vs-seg-tab ${m==="edit"?"is-active":""}"
                  data-right-tab="edit"
                  aria-selected="${m==="edit"?"true":"false"}"
                >
                  <span class="vs-seg-ico">${se.tabEdit}</span>
                  <span>${s==="vi"?"Chỉnh sửa":"Edit"}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  class="vs-seg-tab ${m==="templates"?"is-active":""}"
                  data-right-tab="templates"
                  aria-selected="${m==="templates"?"true":"false"}"
                >
                  <span class="vs-seg-ico">${se.tabTemplates}</span>
                  <span>Template</span>
                </button>
              </div>
            </div>

            ${a?m==="edit"?`
              <div class="vs-editor-scroll" id="vs-editor-scroll">
                ${h?`<div class="vs-hint">${s==="vi"?"Template hiển thị toàn khung (không dùng nền ngoài).":"Full-canvas template (no outer canvas background)."}</div>`:`
                  <div class="vs-field-group">
                    <div class="vs-subcard-head">
                      <label class="vs-label">Background</label>
                      <div class="vs-bg-head-right">
                        <span class="vs-bg-status-txt">${n(z)}</span>
                        ${_?`<button type="button" class="vs-bg-overlay-btn ${U?"is-on":""}" id="vs-bg-overlay-btn" data-bg-overlay-btn title="${s==="vi"?"Lớp phủ màu & độ mờ nền":"Background Color Overlay"}" aria-label="Background Color Overlay">${se.overlay}</button>`:""}
                      </div>
                    </div>
                    <div class="vs-bg-img-grid" role="group" aria-label="Background">
                      <button
                        type="button"
                        class="vs-bg-img-tile is-none ${w===""?"is-active":""}"
                        data-canvas-bg-img=""
                        title="${s==="vi"?"Không":"None"}"
                        aria-label="${s==="vi"?"Không":"None"}"
                      ></button>
                      <button
                        type="button"
                        class="vs-bg-add-btn"
                        id="vs-bg-add-btn"
                        data-bg-img-add
                        title="${s==="vi"?"Thêm ảnh nền từ đường dẫn hoặc URL":"Add background from path or URL"}"
                        aria-label="Add custom background"
                      >${se.plus}</button>
                      ${j.map(x=>{const p=qe(x.value);return p?`
                            <button
                              type="button"
                              class="vs-bg-img-tile ${w===x.value?"is-active":""}"
                              data-canvas-bg-img="${n(x.value)}"
                              style="background-image:url('${n(p)}');"
                              title="${n(x.label||x.value)}"
                              aria-label="${n(x.label||x.value)}"
                            ></button>
                          `:""}).join("")}
                      ${as.filter(x=>!!x.url).map(x=>{const p=w===x.id,$=s==="vi"?x.labelVi:x.labelEn;return`
                            <button
                              type="button"
                              class="vs-bg-img-tile ${p?"is-active":""}"
                              data-canvas-bg-img="${n(x.id)}"
                              style="background-image:url('${n(x.url)}');"
                              title="${n($)}"
                              aria-label="${n($)}"
                            ></button>
                          `}).join("")}
                    </div>
                  </div>

                  <div class="vs-field-group">
                    <div class="vs-subcard-head">
                      <label class="vs-label">Canvas Pattern</label>
                      ${_?`<span class="vs-locked-badge">${s==="vi"?"Đã khóa":"Locked"}</span>`:""}
                    </div>
                    ${he({id:"vs-canvas-surface",kind:"canvas-surface",label:s==="vi"?B.labelVi:B.labelEn,dotColor:B.previewBg,block:!0,disabled:_,title:_?s==="vi"?"Tự động khóa khi đang bật ảnh Background":"Auto-locked while a Background image is active":""})}
                    ${_?`<div class="vs-hint">${s==="vi"?'Canvas Pattern tự khóa để không đè lên ảnh Background. Chọn "Không" ở Background để mở lại.':'Canvas Pattern is locked while Background is active. Select "None" above to unlock.'}</div>`:""}
                  </div>

                  <div class="vs-field-group">
                    <div class="vs-subcard-head">
                      <label class="vs-label">Canvas Color</label>
                    </div>
                    <div class="vs-color-grid">
                      <button
                        type="button"
                        class="vs-color-swatch is-none ${K?"":"is-active"}"
                        data-canvas-bg=""
                        title="${s==="vi"?"Mặc định":"Default"}"
                        aria-label="Default Canvas Color"
                      ></button>
                      ${is.map(x=>{const p=x.value.startsWith("#")?x.value.toUpperCase():x.value,$=x.css||x.value;return`<button type="button" class="vs-color-swatch ${x.isGradient?"is-gradient":""} ${G===p?"is-active":""}" data-canvas-bg="${n(x.value)}" style="background:${n($)};" title="${n(x.label)}" aria-label="${n(x.label)}"></button>`}).join("")}
                      <button type="button" class="vs-color-add-btn" data-color-picker="bg" title="${s==="vi"?"Chọn màu HEX tùy chỉnh":"Custom HEX color"}" aria-label="Custom Canvas Color">${se.plus}</button>
                    </div>
                  </div>
                `}

                <div class="vs-field-group">
                  <div class="vs-subcard-head">
                    <label class="vs-label">Accent Color</label>
                  </div>
                  <div class="vs-color-grid">
                    <button
                      type="button"
                      class="vs-color-swatch is-none ${Y?"":"is-active"}"
                      data-canvas-accent=""
                      title="${s==="vi"?"Mặc định":"Default"}"
                      aria-label="Default Accent Color"
                    ></button>
                    ${ls.map(x=>`<button type="button" class="vs-color-swatch ${Y===x.color.toUpperCase()?"is-active":""}" data-canvas-accent="${x.color}" style="background:${x.color};" title="${n(x.label)}" aria-label="${n(x.label)}"></button>`).join("")}
                    <button type="button" class="vs-color-add-btn" data-color-picker="accent" title="${s==="vi"?"Chọn màu nhấn HEX tùy chỉnh":"Custom Accent HEX color"}" aria-label="Custom Accent Color">${se.plus}</button>
                  </div>
                </div>

                <div class="vs-field-group">
                  <div class="vs-subcard-head">
                    <label class="vs-label">Text Color</label>
                  </div>
                  <div class="vs-color-grid">
                    <button
                      type="button"
                      class="vs-color-swatch is-none ${te?"":"is-active"}"
                      data-canvas-text=""
                      title="${s==="vi"?"Mặc định":"Default"}"
                      aria-label="Default Text Color"
                    ></button>
                    ${ns.map(x=>`<button type="button" class="vs-color-swatch ${te===x.color.toUpperCase()?"is-active":""}" data-canvas-text="${x.color}" style="background:${x.color};" title="${n(x.label)}" aria-label="${n(x.label)}"></button>`).join("")}
                    <button type="button" class="vs-color-add-btn" data-color-picker="text" title="${s==="vi"?"Chọn màu chữ HEX tùy chỉnh":"Custom Text HEX color"}" aria-label="Custom Text Color">${se.plus}</button>
                  </div>
                </div>

                <div style="height:1px;background:var(--paper-border);"></div>

                ${Qt(a)}
              </div>
            `:`
              <div class="vs-editor-scroll" id="vs-editor-scroll">
                <div class="vs-tpl-groups">
                  ${Ke.map(x=>{const p=Se.filter($=>$.group===x.id);return`
                      <section class="vs-tpl-group">
                        <div class="vs-tpl-group-head">
                          <span>${n(s==="vi"?x.labelVi:x.labelEn)}</span>
                          <span class="vs-tpl-group-count">${p.length}</span>
                        </div>
                        <div class="vs-tpl-grid">
                          ${p.map($=>`
                            <button
                              type="button"
                              class="vs-tpl-card ${a.template===$.id?"is-active":""}"
                              data-switch-template="${$.id}"
                              title="${n(s==="vi"?$.descVi:$.descEn)}"
                            >
                              <div class="vs-tpl-thumb" aria-hidden="true">${Lt($.id)}</div>
                              <div class="vs-tpl-meta">
                                <span class="vs-tpl-name">${n(s==="vi"?$.nameVi:$.nameEn)}</span>
                                <span class="vs-tpl-badge">${n($.badge)}</span>
                              </div>
                            </button>
                          `).join("")}
                        </div>
                      </section>
                    `}).join("")}
                </div>
              </div>
            `:""}
          </aside>
        </div>

        <div id="vs-dd-popover-host"></div>

        ${E?`
          <div class="vs-modal-backdrop" id="vs-picker-backdrop">
            <div class="vs-modal">
              <div class="vs-modal-head">
                <h3>${s==="vi"?"Chọn Template để thêm ảnh mới":"Choose a Template"}</h3>
                <button type="button" class="vs-mini-btn" id="vs-picker-close">Esc</button>
              </div>
              <div class="vs-picker-groups">
                ${Ke.map(x=>{const p=Se.filter($=>$.group===x.id);return`
                    <section class="vs-picker-group">
                      <div class="vs-picker-group-head">
                        <span>${n(s==="vi"?x.labelVi:x.labelEn)}</span>
                        <span class="vs-picker-group-count">${p.length}</span>
                      </div>
                      <div class="vs-tmpl-picker-grid">
                        ${p.map($=>`
                          <button type="button" class="vs-tmpl-pick-card" data-pick-template="${$.id}">
                            <div class="vs-tpl-thumb" aria-hidden="true">${Lt($.id)}</div>
                            <span class="vs-tmpl-pick-badge">${n($.badge)}</span>
                            <strong>${n(s==="vi"?$.nameVi:$.nameEn)}</strong>
                            <span>${n(s==="vi"?$.descVi:$.descEn)}</span>
                          </button>
                        `).join("")}
                      </div>
                    </section>
                  `}).join("")}
              </div>
            </div>
          </div>
        `:""}

        ${k?`
          <div class="vs-modal-backdrop" id="vs-confirm-backdrop">
            <div class="vs-modal is-confirm" role="dialog" aria-modal="true" aria-labelledby="vs-confirm-title">
              <div class="vs-modal-head">
                <h3 id="vs-confirm-title">${s==="vi"?"Thay thế nội dung trang hiện tại?":"Replace current page content?"}</h3>
                <button type="button" class="vs-mini-btn" id="vs-confirm-cancel-x">Esc</button>
              </div>
              <p class="vs-confirm-body">
                ${s==="vi"?`Trang #${o+1} (${n((L==null?void 0:L.nameVi)||"")}) đã có chỉnh sửa. Khi chuyển sang <strong>${n((R==null?void 0:R.nameVi)||"")}</strong>, nội dung hiện tại của trang này sẽ bị thay thế bằng dữ liệu mẫu mới.`:`Page #${o+1} (${n((L==null?void 0:L.nameEn)||"")}) has been edited. Switching to <strong>${n((R==null?void 0:R.nameEn)||"")}</strong> will replace its current content with the new template defaults.`}
              </p>
              <div class="vs-confirm-actions">
                <button type="button" class="vs-btn" id="vs-confirm-cancel">${s==="vi"?"Hủy":"Cancel"}</button>
                <button type="button" class="vs-btn is-danger-solid" id="vs-confirm-ok">${s==="vi"?"Thay thế trang":"Replace Page"}</button>
              </div>
            </div>
          </div>
        `:""}
      </div>
    `;const Z=e.querySelector("#vs-editor-scroll");Z&&c>0&&(Z.scrollTop=c),es(),Ue(),_&&Ve(a)}function es(){var v,u,h,g,y,S,B,w,_,z,j,K,G,Y,te,U,L,R,Z,P,x;(v=e.querySelector("#vs-back-btn"))==null||v.addEventListener("click",async()=>{X&&await Re({silent:!0}),l==null||l()}),(u=e.querySelector("#vs-set-title"))==null||u.addEventListener("input",p=>{i.title=p.target.value,V()}),e.querySelectorAll("[data-right-tab]").forEach(p=>{p.addEventListener("click",()=>{const $=p.dataset.rightTab;if($&&$!==m){ie(),m=$,I();const A=e.querySelector("#vs-editor-scroll");A&&(A.scrollTop=0)}})}),e.querySelectorAll("[data-switch-template]").forEach(p=>{p.addEventListener("click",()=>{const $=N(),A=p.dataset.switchTemplate;if(!(!$||!A||A===$.template)){if(ht($)){k={fromId:$.template,toId:A},I();return}$.template=A,$.data=ze(A),V(),I()}})}),e.querySelectorAll(".vs-dd-btn[data-dd-kind]").forEach(p=>{p.addEventListener("click",$=>{$.stopPropagation(),ne(),ce(),Xt(p)})}),(h=e.querySelector("#vs-toggle-editor"))==null||h.addEventListener("click",()=>{b=!b,I()}),(g=e.querySelector("#vs-save-btn"))==null||g.addEventListener("click",()=>Re()),(y=e.querySelector("#vs-export-one"))==null||y.addEventListener("click",()=>Yt()),(S=e.querySelector("#vs-export-all"))==null||S.addEventListener("click",()=>Jt()),(B=e.querySelector("#vs-prev-btn"))==null||B.addEventListener("click",()=>{o>0&&(o--,I())}),(w=e.querySelector("#vs-next-btn"))==null||w.addEventListener("click",()=>{o<i.canvases.length-1&&(o++,I())}),e.querySelectorAll(".vs-prog-step[data-idx]").forEach(p=>{p.addEventListener("click",()=>{const $=Number(p.dataset.idx);Number.isInteger($)&&$!==o&&(o=$,I())})}),(_=e.querySelector("#vs-add-canvas-btn"))==null||_.addEventListener("click",()=>{ie(),de(),E=!0,I()}),(z=e.querySelector("#vs-picker-close"))==null||z.addEventListener("click",()=>{E=!1,I()}),(j=e.querySelector("#vs-picker-backdrop"))==null||j.addEventListener("click",p=>{p.target.id==="vs-picker-backdrop"&&(E=!1,I())}),e.querySelectorAll("[data-pick-template]").forEach(p=>{p.addEventListener("click",()=>{const $=ds(p.dataset.pickTemplate);i.canvases.splice(o+1,0,$),o=o+1,E=!1,V(),I()})});const c=()=>{k=null,I()};(K=e.querySelector("#vs-confirm-cancel"))==null||K.addEventListener("click",c),(G=e.querySelector("#vs-confirm-cancel-x"))==null||G.addEventListener("click",c),(Y=e.querySelector("#vs-confirm-backdrop"))==null||Y.addEventListener("click",p=>{p.target.id==="vs-confirm-backdrop"&&c()}),(te=e.querySelector("#vs-confirm-ok"))==null||te.addEventListener("click",()=>{const p=N(),$=k==null?void 0:k.toId;k=null,p&&$&&(p.template=$,p.data=ze($),V()),I()}),(U=e.querySelector("#vs-move-left"))==null||U.addEventListener("click",()=>{if(o<=0)return;const p=i.canvases;[p[o-1],p[o]]=[p[o],p[o-1]],o--,V(),I()}),(L=e.querySelector("#vs-move-right"))==null||L.addEventListener("click",()=>{const p=i.canvases;o>=p.length-1||([p[o+1],p[o]]=[p[o],p[o+1]],o++,V(),I())}),(R=e.querySelector("#vs-dup-canvas"))==null||R.addEventListener("click",()=>{const p=N();if(!p)return;const $=JSON.parse(JSON.stringify(p));$.id=`c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,5)}`,i.canvases.splice(o+1,0,$),o++,V(),I()}),(Z=e.querySelector("#vs-del-canvas"))==null||Z.addEventListener("click",()=>{i.canvases.length<=1||(i.canvases.splice(o,1),o>=i.canvases.length&&(o=i.canvases.length-1),V(),I())}),e.querySelectorAll("[data-canvas-accent]").forEach(p=>{p.addEventListener("click",()=>{de(),ce(),Fe("accent",p.dataset.canvasAccent,{syncHexInput:!1})})}),e.querySelectorAll("[data-canvas-text]").forEach(p=>{p.addEventListener("click",()=>{de(),ce(),Fe("text",p.dataset.canvasText,{syncHexInput:!1})})}),e.querySelectorAll("[data-canvas-bg-img]").forEach(p=>{p.addEventListener("click",()=>{const $=N();if(!$)return;const A=String(p.dataset.canvasBgImg||"").trim();$.bgImage=A,(M==null?void 0:M.kind)==="canvas-surface"&&ie(),ne(),ce(),V(),I(),A&&!Ge[A]&&Ve($,{force:!0})})}),e.querySelectorAll("[data-bg-img-add]").forEach(p=>{p.addEventListener("click",$=>{$.stopPropagation(),Gt(p)})}),e.querySelectorAll("[data-bg-overlay-btn]").forEach(p=>{p.addEventListener("click",$=>{$.stopPropagation(),zt(p)})}),e.querySelectorAll("[data-canvas-bg]").forEach(p=>{p.addEventListener("click",()=>{de(),ce(),Fe("bg",p.dataset.canvasBg,{syncHexInput:!1})})}),e.querySelectorAll("[data-color-picker]").forEach(p=>{p.addEventListener("click",$=>{$.stopPropagation(),Kt(p.dataset.colorPicker,p)})}),W();const a=e.querySelector("#vs-editor-scroll");a&&(a.addEventListener("scroll",()=>{W(),M&&ie(),C&&de(),D&&ne(),q&&ce()}),a.querySelectorAll("[data-path]").forEach(p=>{const $=()=>{const A=N();if(!A)return;const O=p.dataset.type;let J;O==="bool"?J=!!p.checked:O==="number"?J=Number(p.value):J=String(p.value||"").replace(/[\u2013\u2014]/g,"-"),it(A.data,p.dataset.path,J),V(),ge()};p.addEventListener(p.type==="checkbox"?"change":"input",$),tt(p)&&(p.addEventListener("keydown",A=>{if((A.ctrlKey||A.metaKey)&&!A.altKey){const O=A.key.toLowerCase();(O==="b"||O==="i"||O==="u")&&(A.preventDefault(),Tt(p,O==="b"?"bold":O==="i"?"italic":"underline"),ke(p))}}),p.addEventListener("paste",A=>{var ut;const O=(ut=A.clipboardData)==null?void 0:ut.getData("text/html");if(!O||!Fa(O))return;const J=p.tagName.toLowerCase()==="input",be=Ra(O,J);if(!be)return;A.preventDefault();const le=String(p.value||""),Te=p.selectionStart??le.length,ts=p.selectionEnd??Te;p.value=le.slice(0,Te)+be+le.slice(ts);const vt=Te+be.length;p.setSelectionRange(vt,vt),p.dispatchEvent(new Event("input",{bubbles:!0})),W()}),p.addEventListener("mouseup",()=>ke(p)),p.addEventListener("keyup",()=>ke(p)),p.addEventListener("select",()=>ke(p)),p.addEventListener("blur",()=>W()))}),a.querySelectorAll("[data-arr-add]").forEach(p=>{p.addEventListener("click",()=>{var O,J,be;const $=N();if(!$)return;const A=p.dataset.arrAdd;if(A==="rows")$.data.rows.push({title:"New checklist row",badge:"Check",tone:"blue"});else if(A==="footerLinks")$.data.footerLinks.push({text:"Additional takeaway",action:"->"});else if(A==="items")$.data.items.push({topLeft:"STEP",topRight:"NOTE",title:"New ticket card",subtitle:"Short takeaway here",duration:"1m",tone:"blue"});else if(A==="steps"){const le=String((((O=$.data.steps)==null?void 0:O.length)||0)+1).padStart(2,"0");$.data.steps.push({num:le,title:"New Step",body:"Describe this step briefly.",tone:"peach",pin:"orange"})}else if(A==="paragraphs")$.data.paragraphs.push("New punchy line.");else if(A.startsWith("groups.")&&A.endsWith(".items")){const le=Number(A.split(".")[1]);(be=(J=$.data.groups[le])==null?void 0:J.items)==null||be.push({dot:"blue",title:"New Task",status:"Completed",desc:"Short summary",time:"now"})}else A==="notes"?$.data.notes.push({text:"New sticky note reminder",x:32,y:36,rotate:-4,pin:"purple"}):A==="events"?$.data.events.push({dayNum:"28",dayName:"SAT",title:"New Workshop",badge:"Upcoming",tone:"blue",dateText:"Dec 28 at 7:00 pm",location:"Room 101"}):A==="leftItems"?$.data.leftItems.push("New Do point"):A==="rightItems"?$.data.rightItems.push("Don't skip this check"):A==="topItems"?$.data.topItems.push("New contrast point"):A==="bottomItems"?$.data.bottomItems.push("New positive point"):A==="messages"&&$.data.messages.push({side:"left",text:"New message...",time:"11:49",reaction:!1});V(),I()})}),a.querySelectorAll("[data-arr-del]").forEach(p=>{p.addEventListener("click",()=>{const $=N();if(!$)return;const[A,O]=p.dataset.arrDel.split(":"),J=Number(O),be=A.split(".");let le=$.data;for(const Te of be)le=le==null?void 0:le[Te];Array.isArray(le)&&J>=0&&J<le.length&&(le.splice(J,1),V(),I())})}),(P=a.querySelector("[data-qa-avatar-upload]"))==null||P.addEventListener("change",p=>{var J;const $=(J=p.target.files)==null?void 0:J[0],A=N();if(!$||!A)return;const O=new FileReader;O.onload=()=>{typeof O.result=="string"&&(A.data.authorAvatar=O.result,V(),I())},O.readAsDataURL($)}),(x=a.querySelector("[data-qa-avatar-clear]"))==null||x.addEventListener("click",()=>{const p=N();p&&(p.data.authorAvatar="",V(),I())}));const d=e.querySelector("#vs-stage");d&&typeof ResizeObserver=="function"&&(oe&&oe.disconnect(),oe=new ResizeObserver(()=>Ue()),oe.observe(d))}function rt(c){var a,d,v,u,h,g,y,S;M&&!((d=(a=c.target)==null?void 0:a.closest)!=null&&d.call(a,".vs-dd-popover, .vs-dd-btn"))&&ie(),C&&!((u=(v=c.target)==null?void 0:v.closest)!=null&&u.call(v,".vs-color-popover, .vs-color-add-btn"))&&de(),D&&!((g=(h=c.target)==null?void 0:h.closest)!=null&&g.call(h,".vs-bg-path-popover, .vs-bg-add-btn"))&&ne(),q&&!((S=(y=c.target)==null?void 0:y.closest)!=null&&S.call(y,".vs-bg-overlay-popover, .vs-bg-overlay-btn"))&&ce()}function ot(){W(),M&&ie(),C&&de(),D&&ne(),q&&ce()}function dt(){var a;const c=document.activeElement;c&&e.contains(c)&&((a=c.matches)!=null&&a.call(c,"#vs-editor-scroll [data-path]"))&&tt(c)&&ke(c)}function ct(c){var d;if((c.ctrlKey||c.metaKey)&&c.key.toLowerCase()==="s"){c.preventDefault(),Re();return}if(c.key==="Escape"){if(F!=null&&F.classList.contains("is-visible")){W();return}if(q){ce();return}if(D){ne();return}if(C){de();return}if(M){ie();return}if(k){k=null,I();return}if(E){E=!1,I();return}}const a=(((d=document.activeElement)==null?void 0:d.tagName)||"").toLowerCase();a==="input"||a==="textarea"||a==="select"||k||E||(c.key==="ArrowLeft"&&o>0?(o--,I()):c.key==="ArrowRight"&&i&&o<i.canvases.length-1&&(o++,I()))}return window.addEventListener("keydown",ct),window.addEventListener("mousedown",rt),window.addEventListener("mouseup",dt),window.addEventListener("resize",ot),ss(t).then(c=>{if(!r){if(!c||!c.visual){l==null||l();return}i=c.visual,I()}}).catch(()=>{r||l==null||l()}),()=>{r=!0,clearTimeout(ue),clearTimeout(pe),window.removeEventListener("keydown",ct),window.removeEventListener("mousedown",rt),window.removeEventListener("mouseup",dt),window.removeEventListener("resize",ot),F&&(F.remove(),F=null),oe&&(oe.disconnect(),oe=null)}}export{Da as mountVisualPresenter};
