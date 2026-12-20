import { mountPdfPresenter } from './pdfPresenter.js';
import { mountDocPresenter } from './docPresenter.js';
import { openWhiteboardOverlay, closeWhiteboardOverlay, flushWhiteboardOverlay } from './whiteboardOverlay.js';
import { clearPresentationNotes } from './teacherWidgets.js';
import { getAllCourseBooks } from '../lib/books.js';
import { getLang } from '../lib/i18n.js';
import * as pdfjs from 'pdfjs-dist';
const tr = (en, vi) => getLang() === 'vi' ? vi : en;
const uid = () => crypto.randomUUID();
// File objects are recreated on each selection. Compare bytes only for metadata
// collisions: distinct same-name files must never inherit each other's notes.
async function samePickedFile(a,b){
  if(a===b)return true;
  if(!a || a.name!==b.name || a.size!==b.size || a.lastModified!==b.lastModified)return false;
  const [x,y]=await Promise.all([a.arrayBuffer(),b.arrayBuffer()]);
  const aa=new Uint8Array(x),bb=new Uint8Array(y);
  return aa.every((v,i)=>v===bb[i]);
}
const button = (label, fn, cls='dropup-item') => {
  const b=document.createElement('button'); b.type='button'; b.className=cls; b.textContent=label; b.onclick=fn; return b;
};
async function fromFile(file) {
  const ext=file.name.split('.').pop().toLowerCase();
  let blob=file, format='pdf';
  if(ext!=='pdf') {
    if(!['docx','pptx','doc','ppt'].includes(ext)) throw Error('Unsupported file');
    let resp;
    try { resp=await fetch('/@api/documents/convert-temp',{method:'POST',headers:{'Content-Type':file.type||'application/octet-stream','X-Doc-Filename':encodeURIComponent(file.name)},body:file}); } catch {}
    if(resp?.ok && resp.headers.get('content-type')?.includes('application/pdf')) blob=await resp.blob();
    else if(ext==='docx') format='docx';
    else throw Error(tr('Office conversion failed. Try a PDF.','Không chuyển được file Office. Hãy thử bản PDF.'));
  }
  return {id:uid(),title:file.name,format,file,isLocalFile:true,url:format==='pdf'?URL.createObjectURL(blob):undefined};
}
async function validate(book){
  if((book.format||'pdf')==='pdf'){
    const task=pdfjs.getDocument({url:book.url});
    try { const pdf=await task.promise; await pdf.getPage(1); } finally { await task.destroy(); }
  } else if(book.format==='docx'){
    const data=book.file||await fetch(book.url).then(r=>{if(!r.ok)throw Error('Cannot open document');return r.blob();});
    await (await import('docx-preview')).parseAsync(data,{});
  } else throw Error(tr('Choose a PDF or Word document.','Hãy chọn file PDF hoặc Word.'));
}

export function mountDocumentSession(root, first, options) {
  const docs=[], boards=[], sessionId=uid();
  let active, board=null, unmount=null, syncPresenterTheme, disposed=false, busy=false;
  function entry(book,initial=false){
    const e={key:uid(),book,initial,state:{page:initial&&!book.isLocalFile?(Number(location.hash.slice(1))||1):1},ink:new Map()};
    docs.push(e); return e;
  }
  function render(e){
    active=e;
    syncPresenterTheme=undefined;
    const mount=['docx','pptx'].includes(e.book.format)?mountDocPresenter:mountPdfPresenter;
    unmount=mount(root,e.book,{...options,session:api,entry:e});
  }
  async function run(fn){
    if(disposed||busy)return;
    busy=true;try{await fn();}catch(err){if(!disposed)window.alert(err.message||String(err));}finally{busy=false;}
  }
  async function leaveBoard(){
    if(!board)return true;
    if(!(await flushWhiteboardOverlay())||disposed)return false;
    closeWhiteboardOverlay(); board=null; return true;
  }
  async function jump(e){
    if(!(await leaveBoard())||disposed)return;
    if(e===active)return;
    unmount?.(); render(e);
  }
  async function showBoard(b){
    if(board===b||!(await leaveBoard())||disposed)return;
    board=b;
    await openWhiteboardOverlay(b.slug,{title:b.title,onThemeSync:syncPresenterTheme,onClosed:()=>{board=null;},
      mountSessionTools:(host)=>{
        const toolbar=host.querySelector('.wb-topbar-right');
        if(!toolbar)return;
        const back=button('← '+(active.book.format==='docx'?'Doc':'PDF')+' · p. '+page(active),()=>run(()=>jump(active)),'ctrl-btn');
        back.title=active.book.title;
        const wrap=document.createElement('div');toolbar.prepend(back,wrap);
        const control=mountMenu(wrap,{boardMode:true});return ()=>control.destroy();
      }
    });
  }
  function page(e){return e===active?Number(root.querySelector('#pdf-page-input,#doc-page-input')?.value)||e.state.page:e.state.page;}
  async function add(source){
    const lib=!('arrayBuffer' in source);
    let old;
    if(lib)old=docs.find(e=>!e.book.isLocalFile&&e.book.id===source.id);
    else for(const e of docs){if(await samePickedFile(e.book.file,source)){old=e;break;}}
    if(disposed)return;
    if(old){await jump(old);return;}
    const book=lib?source:await fromFile(source);
    let added=false;
    try{
      await validate(book);
      if(disposed||!(await leaveBoard())||disposed)return;
      const e=entry(book);added=true;await jump(e);
    }finally{if(!added&&book.isLocalFile&&book.url)URL.revokeObjectURL(book.url);}
  }
  function mountMenu(wrap,{boardMode=false,onBeforeOpen,onThemeSync}={}){
    if(!boardMode)syncPresenterTheme=onThemeSync;
    wrap.classList.add('dropup-wrap','wb-dropup-wrap');
    const trigger=button(boardMode?tr('Documents ▾','Tài liệu ▾'):'▣ ▴',()=>toggle(!opened),boardMode?'ctrl-btn':'foot-pill wb-footer-trigger');
    if(!boardMode)trigger.innerHTML='<svg class="wb-foot-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg><span class="wb-foot-caret">▴</span>';
    trigger.title=tr('Session documents and whiteboards','Tài liệu và bảng trong phiên');trigger.setAttribute('aria-label',trigger.title);
    trigger.setAttribute('aria-haspopup','menu');trigger.setAttribute('aria-expanded','false');
    const menu=document.createElement('div');menu.className='dropup-menu wb-dropup-menu';menu.setAttribute('role','menu');
    menu.style.maxHeight='min(55vh, 420px)';menu.style.overflowY='auto';menu.style.maxWidth='min(280px, 88vw)';
    if(boardMode){wrap.style.position='relative';Object.assign(menu.style,{top:'100%',bottom:'auto',right:'0',left:'auto'});}
    const pick=document.createElement('input');pick.type='file';pick.hidden=true;pick.accept='.pdf,.docx,.pptx,.doc,.ppt';
    pick.onchange=()=>{const f=pick.files?.[0];pick.value='';if(f)run(()=>add(f));};
    wrap.replaceChildren(trigger,menu,pick);
    let opened=false, pickingDocument=false;
    const actionClass='dropup-item wb-session-action';
    function toggle(value){opened=value;trigger.setAttribute('aria-expanded',String(value));menu.classList.toggle('is-open',value);if(value){onBeforeOpen?.();list();}}
    function backFromDocumentPicker(){
      list();
      menu.children[1]?.focus();
    }
    function openDocumentPicker(){
      pickingDocument=true;
      const back=button(tr('\u2190 Back','\u2190 Quay l\u1ea1i'),backFromDocumentPicker,actionClass);
      menu.replaceChildren(back,button(tr('Open file from computer\u2026','M\u1edf file t\u1eeb m\u00e1y\u2026'),()=>{toggle(false);pick.click();},actionClass));
      for(const bk of getAllCourseBooks())menu.append(button(bk.title,()=>{toggle(false);run(()=>add(bk));},actionClass));
      back.focus();
    }
    function list(){
      pickingDocument=false;
      menu.replaceChildren(button(tr('+ New Whiteboard','+ Bảng trắng mới'),()=>{
        const form=document.createElement('form');form.className='wb-inline-create';
        const input=document.createElement('input');input.className='wb-inline-input';input.maxLength=100;input.required=true;input.placeholder=tr('Board name','Tên bảng');
        const submit=button(tr('Create','Tạo bảng'),null,'wb-inline-submit ctrl-btn');submit.type='submit';
        form.append(input,submit);menu.replaceChildren(form);input.focus();
        form.onsubmit=evt=>{evt.preventDefault();const title=input.value.trim();if(!title)return;run(async()=>{
          if(board&&!(await flushWhiteboardOverlay()))return;
          const r=await fetch('/@api/boards/create',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title,subtitle:''})});
          const data=await r.json();if(!r.ok||!data.ok||!data.slug)throw Error(data.error||'Could not create board');if(disposed)return;
          const b={slug:data.slug,title};boards.push(b);toggle(false);await showBoard(b);
        });};
      },'dropup-item wb-session-action'),button(tr('+ Open Document','+ Mở tài liệu'),openDocumentPicker,actionClass));
      if(docs.length+boards.length<2)return;
      for(const e of docs)menu.append(button((!board&&e===active?'✓ ':'')+e.book.title+' · p. '+page(e),()=>{toggle(false);run(()=>jump(e));}));
      for(const b of boards)menu.append(button((board===b?'✓ ':'')+'▧ '+b.title,()=>{toggle(false);run(()=>showBoard(b));}));
    }
    function outside(ev){if(!wrap.contains(ev.target))toggle(false);}
    function key(ev){if(opened&&ev.key==='Escape'){ev.stopImmediatePropagation();ev.preventDefault();if(pickingDocument){backFromDocumentPicker();return;}toggle(false);trigger.focus();}}
    document.addEventListener('pointerdown',outside);window.addEventListener('keydown',key,true);
    return {close:()=>toggle(false),destroy(){document.removeEventListener('pointerdown',outside);window.removeEventListener('keydown',key,true);}};
  }
  const api={mountMenu,sessionId};
  render(entry(first,true));
  return ()=>{
    disposed=true;unmount?.();if(board)closeWhiteboardOverlay();board=null;
    for(const e of docs){if(e.book.isLocalFile&&e.book.url)URL.revokeObjectURL(e.book.url);e.ink.clear();clearPresentationNotes(e.key);}
    docs.length=boards.length=0;
  };
}
