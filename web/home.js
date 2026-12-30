(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const key = "cleanhome.web.v1";
  const paths = {
    home: "M3 10 12 3 21 10V21H15V14H9V21H3Z",
    user: "M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21a8 7 0 0 1 16 0",
    search: "M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M15 15l6 6",
    settings: "M4 4H20A3 3 0 0 1 20 10H4A3 3 0 0 1 4 4ZM4 14H20A3 3 0 0 1 20 20H4A3 3 0 0 1 4 14ZM6 7h.1M18 17h.1",
    back: "M15 5l-7 7 7 7", plus: "M12 4v16M4 12h16",
    edit: "M3 21l1-6L17 2l5 5L9 20ZM14 5l5 5",
    window: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
    clock: "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 6v6l4 2",
    design: "M2 5h20v14H2zM2 16l6-6 5 5 3-3 6 6M16 8h.1",
    help: "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.1"
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
  }
  // Only built-in marks are HTML. User labels are always plain text.
  const marks = {
    youtube:'<svg viewBox="0 0 40 28"><rect width="40" height="28" rx="7" fill="#f03"/><path d="M16 7v14l12-7" fill="white"/></svg>YouTube',
    netflix:'NETFLIX',
    prime:'prime video<svg viewBox="0 0 90 18"><path d="M4 2Q41 20 79 4M73 2L85 1 81 11" stroke="white" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>',
    spotify:'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="#101210"/><path d="M8 13Q21 9 33 15M9 20q11-3 21 2M10 26q11-2 18 2" fill="none" stroke="#1ed760" stroke-width="3.1" stroke-linecap="round"/></svg>Spotify',
    plex:'ple<b>x</b>',twitch:'twitch',ted:'TED',vimeo:'vimeo',wiki:'W',
    clock:'<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="29" fill="#f9fafc"/><g stroke="#19212b" stroke-width="2.8" stroke-linecap="round"><path d="M30 30V16" id="hh"/><path d="M30 30V9" id="mm"/></g><circle cx="30" cy="30" r="2.4" fill="#ff9336"/></svg>',
    panel:icon("settings"),add:icon("plus")
  };
  const services = [
    ["youtube","YouTube","www.youtube.com"],["netflix","Netflix","www.netflix.com"],
    ["prime","Prime Video","www.primevideo.com"],["spotify","Spotify","open.spotify.com"],
    ["plex","Plex","app.plex.tv"],["twitch","Twitch","www.twitch.tv"],
    ["vimeo","Vimeo","vimeo.com"],["ted","TED","www.ted.com"],["wiki","Wikipedia","www.wikipedia.org"],
    ["clock","Clock"],["panel","Control Centre"]
  ];
  const presets = services.map(a=>({id:a[0],name:a[1],url:a[2]?"https://"+a[2]:""}));
  const profiles = ["Home","Family","Guest"];
  const colors = ["#4054ad","#33536b","#236d69","#95435c","#723da3","#8a5022"];
  function fresh(i){
    return {items:presets.slice(0,i===1?3:11),wall:i===1?"Aurora":"Summit",cols:i===1?4:6,
      motion:true,contrast:i===1,labels:i===1,format:"24 h",low:false,idle:0,tips:true};
  }
  function urlOf(raw) {
    raw=raw.trim();
    if(!raw||raw.length>1024||/[\s\\]/.test(raw))return "";
    if(!/^[a-z]+:/i.test(raw)) raw="https://"+raw;
    try {
      const u=new URL(raw);
      return u.protocol==="https:" && !u.username && !u.password && u.hostname.indexOf(".")>0 ? u.href : "";
    }catch(_){return "";}
  }
  let state={active:0,sets:[fresh(0),fresh(1)]},storage=true;
  try{
    const v=JSON.parse(localStorage.getItem(key));
    if(v && Array.isArray(v.sets) && v.sets.length===2){
      state.sets=v.sets.map((p,i)=>{
        const base=fresh(i);
        if(!p||!Array.isArray(p.items))return base;
        const items=p.items.slice(0,36).map(t=>{
          if(t && t.id==="custom" && urlOf(t.url||"") && typeof t.name==="string") return {id:"custom",name:t.name.slice(0,32),url:urlOf(t.url),color:colors.indexOf(t.color)<0?colors[0]:t.color};
          return presets.find(x=>t && x.id===t.id);
        }).filter(Boolean);
        return Object.assign(base,p,{items,cols:[4,5,6].includes(p.cols)?p.cols:6});
      });
      if(v.active===1)state.active=1;
    }
  }catch(_){storage=false;}
  state.sets.push(fresh(2));
  let p=state.sets[state.active], selected=0, back=null, toastTimer, idleTimer, clockTimer, holdTimer, held=false;
  function save(){
    if(state.active===2)return;
    try{localStorage.setItem(key,JSON.stringify({active:state.active,sets:state.sets.slice(0,2)}));}
    catch(_){storage=false;note("Storage unavailable. Changes last until this page closes.");}
  }
  function note(t){clearTimeout(toastTimer);$("toast").textContent=t;$("toast").hidden=false;toastTimer=setTimeout(()=>$("toast").hidden=true,3300);}
  function elem(tag,cls,str){
    const el=document.createElement(tag);el.className=cls||"";if(str!=null)el.textContent=str;return el;
  }
  function updateClock(){
    clearTimeout(clockTimer);
    if(document.hidden)return;
    const d=new Date(),h=d.getHours(),m=d.getMinutes();
    const val=(p.format==="12 h"?(h%12||12):("0"+h).slice(-2))+":"+("0"+m).slice(-2)+(p.format==="12 h"?(h>=12?" PM":" AM"):"");
    $("time").textContent=$("large").textContent=val;
    $("day").textContent=d.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"});
    $("saver").firstElementChild.style.transform="translate("+(m%3-1)*7+"vw,"+(m%5-2)*3+"vh)";
    if($("hh"))$("hh").setAttribute("transform","rotate("+(30*h+m/2)+" 30 30)");
    if($("mm"))$("mm").setAttribute("transform","rotate("+6*m+" 30 30)");
    clockTimer=setTimeout(updateClock,60030-Date.now()%60000);
  }
  function resetIdle(){
    clearTimeout(idleTimer);
    if(p.idle && !document.hidden && $("overlay").hidden && $("saver").hidden)idleTimer=setTimeout(saver,p.idle*60000);
  }
  function saver(){
    hidePanel();$("saver").hidden=false;$("home").hidden=true;clearTimeout(idleTimer);updateClock();
  }
  function wake(){if($("saver").hidden)return false;$("saver").hidden=true;$("home").hidden=false;focusTile();resetIdle();return true;}
  function appearance(){
    document.body.dataset.wall=p.low?"Midnight":p.wall;
    document.body.className=[p.low||!p.motion?"quiet":"",p.labels?"labels":"",p.contrast?"contrast":""].join(" ");
    document.documentElement.style.setProperty("--n",String(p.cols));
    $("profile").innerHTML=icon(state.active?"user":"home")+profiles[state.active];
    $("hint").textContent=p.tips?"OK to open   ·   Hold OK to edit   ·   ↑ for controls":"";
    updateClock();resetIdle();
  }
  function cols(){return matchMedia("(max-aspect-ratio:13/10)").matches?3:p.cols;}
  function focusTile(i){
    if(typeof i==="number")selected=Math.max(0,Math.min(i,p.items.length));
    const t=$("deck").querySelectorAll("button")[selected];
    if(t){moveShelf(selected);t.focus();}
  }
  function moveShelf(i){
    selected=i;
    const r=Math.floor(i/cols()), rows=$("deck").children;
    if(!rows[r])return;
    const max=innerHeight*.862, bottom=innerHeight*(cols() === 3 ? .30 : .50)+rows[r].offsetTop+rows[r].offsetHeight;
    const shift=Math.max(0,bottom-max);
    $("deck").style.transform="translateY("+(-shift)+"px)";
    for(let j=0;j<rows.length;j++){
      const top=innerHeight*(cols() === 3 ? .30 : .50)+rows[j].offsetTop-shift;
      rows[j].style.visibility=top<innerHeight*.14||top>max?"hidden":"visible";
    }
  }
  function draw(){
    appearance();
    document.body.dataset.columns=p.cols;
    const deck=$("deck");deck.textContent="";
    p.items.concat({id:"add",name:"Add shortcut"}).forEach((it,i)=>{
      if(i%cols()===0)deck.appendChild(elem("div","tileRow"));
      const el=elem("button","tile "+it.id),mark=elem("span","mark");
      el.setAttribute("aria-label",it.name);el.dataset.index=i;
      if(it.id==="custom"){mark.textContent=it.name;el.style.backgroundColor=it.color;}
      else mark.innerHTML=marks[it.id];
      el.appendChild(mark);el.appendChild(elem("span","label",it.name));
      el.onfocus=()=>{if(i!==selected)moveShelf(i);};
      el.onclick=()=>{if(held){held=false;return;}selected=i;openItem(it);};
      el.oncontextmenu=e=>{e.preventDefault();if(i<p.items.length)edit(i);};
      el.onpointerdown=e=>{held=false;if(e.button===0&&i<p.items.length)hold(i);};
      el.onpointerup=el.onpointercancel=el.onpointerleave=cancelHold;
      deck.lastElementChild.appendChild(el);
    });
    updateClock();selected=Math.min(selected,p.items.length);moveShelf(selected);
    if($("overlay").hidden)focusTile();
  }
  function openItem(it){
    if(!it || it.id==="add")return add();
    if(it.id==="panel")return settings();
    if(it.id==="clock")return saver();
    const url=urlOf(it.url);if(url)location.assign(url);
  }
  function hold(i){
    cancelHold();if(i<p.items.length)holdTimer=setTimeout(()=>{held=true;edit(i);},600);
  }
  function cancelHold(){clearTimeout(holdTimer);holdTimer=null;}
  function hidePanel(){
    cancelHold();$("overlay").hidden=true;$("home").removeAttribute("inert");$("contents").textContent="";back=null;
    focusTile();resetIdle();
  }
  function panel(title,parent){
    cancelHold();clearTimeout(idleTimer);$("overlay").hidden=false;$("home").setAttribute("inert","");
    $("title").textContent=title;$("contents").textContent="";back=parent||hidePanel;
  }
  function msg(str){$("contents").appendChild(elem("p","",str));}
  function row(name,fn,detail,symbol){
    const b=elem("button","row"),label=elem("span","sub");
    if(symbol)label.innerHTML=icon(symbol);
    label.appendChild(elem("span","",name));b.appendChild(label);
    if(detail)b.appendChild(elem("span","detail",detail));
    b.onclick=fn;$("contents").appendChild(b);return b;
  }
  function choices(){return Array.from($("overlay").querySelectorAll("button,input"));}
  function first(n){const list=choices();(list[(n||0)+1]||list[0]).focus();}
  function input(name,value,limit){
    const lab=elem("label","",name),x=elem("input");
    x.maxLength=limit;x.value=value;x.autocomplete="off";x.spellcheck=false;
    lab.appendChild(x);$("contents").appendChild(lab);return x;
  }
  function settings(index){
    panel("Control Centre");
    row("Layout",switcher,profiles[state.active],"user");
    row("Appearance",design,p.low?"Lite":p.wall,"design");
    row("Manage shortcuts",manage,String(p.items.length),"edit");
    row("Add shortcut",()=>add(settings),"","plus");
    row("Clock & idle",clocks,p.format,"clock");
    if(document.fullscreenEnabled)row(document.fullscreenElement?"Exit full screen":"Full screen",()=>{
      const result=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
      if(result&&result.catch)result.catch(()=>note("Full screen isn't available in this browser."));hidePanel();
    },"","window");
    row("Setup & privacy",help,"","help");first(typeof index==="number"?index:0);
  }
  function switcher(){
    panel("Layouts",settings);
    profiles.forEach((name,i)=>row(name,()=>{
      if(state.active===2)state.sets[2]=fresh(2);
      p=state.sets[i];state.active=i;selected=0;save();draw();hidePanel();
    },i===state.active?"Selected":i===2?"Temporary":i===1?"Larger tiles":"",i?"user":"home"));
    msg("Home and Family each keep their own shortcuts and settings. Guest resets when you leave it. Website sign-ins are shared by this browser.");
    first(state.active);
  }
  function choice(label,prop,values,refresh,i,fmt){
    row(label,()=>{p[prop]=values[(values.indexOf(p[prop])+1)%values.length];save();draw();refresh(i);},
      fmt?fmt(p[prop]):typeof p[prop]==="boolean"?(p[prop]?"On":"Off"):String(p[prop]));
  }
  function design(index){
    panel("Appearance",settings);
    let i=0;
    choice("Lite mode","low",[false,true],design,i++);
    if(!p.low)choice("Wallpaper","wall",["Summit","Aurora","Sunset","Midnight"],design,i++);
    choice("Tiles per row","cols",[6,5,4],design,i++);
    choice("Always show names","labels",[false,true],design,i++);
    choice("High contrast","contrast",[false,true],design,i++);
    if(!p.low)choice("Motion","motion",[true,false],design,i++);
    choice("Control hints","tips",[true,false],design,i++);
    msg(p.low?"Lite uses a plain background and disables animations.":"Lite mode skips wallpaper loading and animations.");
    first(typeof index==="number"?index:0);
  }
  function clocks(index){
    panel("Clock & idle",settings);
    choice("Time format","format",["24 h","12 h"],clocks,0);
    choice("Idle clock","idle",[0,2,5,10,15],clocks,1,n=>n?n+" min":"Off");
    row("Show clock now",saver);msg("Press any key to return. The clock uses the TV’s local time.");first(typeof index==="number"?index:0);
  }
  function help(){
    panel("Setup & privacy",settings);
    msg("In the TV browser menu, choose Add to Home or Bookmark. Open that shortcut whenever you want this screen.");
    msg("Use arrows and OK. Hold OK to edit a tile, or use Manage shortcuts. Back closes menus.");
    msg("This edition opens websites. Your TV controls native apps, HDMI and the Home button. Playback and sign-in depend on each service and browser.");
    msg(storage?"Settings and shortcuts are stored in this browser. Clearing site data removes them.":"Local storage is unavailable. Changes may be lost when you close this page.");
    row("Reset this layout",()=>confirmAction("Reset "+profiles[state.active]+"?","Your shortcuts and preferences in this layout will be replaced.",()=>{p=state.sets[state.active]=fresh(state.active);selected=0;finish();},help));first();
  }
  function finish(){save();draw();hidePanel();}
  function confirmAction(title,detail,ok,cancel){
    panel(title,cancel);msg(detail);row("Cancel",cancel);row("Confirm",ok);first();
  }
  function manage(){
    panel("Manage shortcuts",settings);row("Add shortcut",()=>add(manage),"","plus");
    p.items.forEach((t,i)=>row(t.name,()=>{selected=i;edit(i,manage);},String(i+1)));
    first();
  }
  function edit(i,parent){
    const t=p.items[i];if(!t)return;
    selected=i;panel(t.name,parent);
    row("Move",()=>{panel("Move to position",()=>edit(i,parent));
      p.items.forEach((other,j)=>row((j+1)+"   "+other.name,()=>{
        p.items.splice(i,1);p.items.splice(j,0,t);selected=j;finish();
      },j===i?"Current":""));first(i);
    });
    if(t.id==="custom")row("Edit website",()=>custom(i,()=>edit(i,parent)));
    row("Remove",()=>confirmAction("Remove shortcut?",t.name+" will be removed from this layout.",()=>{p.items.splice(i,1);finish();},()=>edit(i,parent)));
    if(t.url)msg(new URL(t.url).hostname);
    first();
  }
  function add(parent){
    panel("Add shortcut",parent);
    if(p.items.length>=36){msg("Remove a shortcut to make space. This layout holds up to 36.");first();return;}
    row("Website address",()=>custom(-1,()=>add(parent)),"","plus");
    presets.filter(a=>!p.items.some(t=>t.id===a.id)).forEach(t=>row(t.name,()=>{
      selected=p.items.push(t)-1;finish();
    }));
    msg("Streaming services open in the browser. Some require a supported TV app.");first();
  }
  function custom(i,parent){
    const old=p.items[i]||{name:"",url:"",color:colors[p.items.length%colors.length]};
    panel("Website shortcut",parent);
    const name=input("Name",old.name,32),url=input("HTTPS address",old.url,1024);url.type="url";
    let c=colors.indexOf(old.color);const options=["Blue","Slate","Teal","Rose","Violet","Copper"];
    const tint=row("Tile colour",()=>{c=(c+1)%colors.length;tint.lastElementChild.textContent=options[c];},options[c]);
    row("Save shortcut",()=>{
      const u=urlOf(url.value);
      if(!u){note("Enter a valid HTTPS website without a username or password.");url.focus();return;}
      const t={name:name.value.trim()||new URL(u).hostname.slice(0,32),url:u,color:colors[c],id:"custom"};
      if(i<0)selected=p.items.push(t)-1;else p.items[i]=t;
      finish();
    });
    msg("Only save trusted sites. Anyone using this browser can see saved links.");first();
  }
  function find(){
    panel("Find a shortcut");
    const q=input("Search this layout","",32),results=elem("div");$("contents").appendChild(results);
    function filter(){
      results.textContent="";
      p.items.forEach((t,i)=>{if(t.name.toLowerCase().includes(q.value.trim().toLowerCase()))results.appendChild(row(t.name,()=>{selected=i;hidePanel();openItem(t);}));});
      if(!results.childElementCount)results.appendChild(elem("p","","No matching shortcuts."));
    }
    q.oninput=filter;filter();q.focus();
  }
  $("profile").onclick=switcher;$("search").innerHTML=icon("search");$("search").onclick=find;
  $("settings").innerHTML=icon("settings");$("settings").onclick=settings;
  $("close").innerHTML=icon("back");$("close").onclick=()=>back&&back();
  $("overlay").onclick=e=>{if(e.target===$("overlay"))hidePanel();};
  $("saver").onclick=wake;
  const controls=[$("profile"),$("search"),$("settings")];
  let enterDown=false;
  function which(e){return ({13:"Enter",8:"Backspace",27:"Escape",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",461:"Escape",10009:"Escape"})[e.keyCode]||e.key;}
  document.addEventListener("keydown",e=>{
    if(which(e)==="Enter"){
      if(enterDown || e.repeat){e.preventDefault();return;}
      enterDown=true;
    }
    if(wake()){e.preventDefault();held=true;return;}
    resetIdle();
    const k=which(e),a=document.activeElement,typing=a.tagName==="INPUT";
    const left=k==="ArrowLeft",right=k==="ArrowRight",up=k==="ArrowUp",down=k==="ArrowDown";
    if(typing&&(left||right||k==="Backspace"))return;
    if(!e.repeat && k==="Enter")held=false;
    if(k==="Escape"||k==="BrowserBack"||k==="Backspace"||k==="GoBack"){
      if(back){e.preventDefault();back();}return;
    }
    if(!$("overlay").hidden){
      const items=choices(),j=items.indexOf(a);
      if(up||down||left||right||k==="Tab"){
        e.preventDefault();items[(j+(up||left||e.shiftKey?-1:1)+items.length)%items.length].focus();
      }else if(k==="Enter"&&!typing){e.preventDefault();if(!e.repeat&&!held&&j>=0)a.click();}
      else if(k==="Enter"&&typing){e.preventDefault();if(items[j+1])items[j+1].focus();}
      return;
    }
    const top=controls.indexOf(a);
    if(k==="Enter"){
      e.preventDefault();if(e.repeat)return;
      if(top>=0){a.click();return;}
      hold(selected);return;
    }
    if(k==="ContextMenu"||k==="e"){e.preventDefault();edit(selected);return;}
    if(k==="s"){settings();return;}
    if(!left&&!right&&!up&&!down)return;
    e.preventDefault();cancelHold();
    if(top>=0){
      if(down)focusTile();
      if(left||right)controls[Math.min(2,Math.max(0,top+(left?-1:1)))].focus();
      return;
    }
    const n=cols(),j=selected%n;
    if(up&&selected<n){controls[j<n/2?0:2].focus();return;}
    if((left&&!j)||(right&&j===n-1)||(down&&Math.floor(selected/n)===Math.floor(p.items.length/n)))return;
    focusTile(selected+(up?-n:down?n:left?-1:1));
  });
  document.addEventListener("keyup",e=>{
    if(which(e)!=="Enter")return;
    enterDown=false;
    if(holdTimer!==null&&!held&&$("overlay").hidden){e.preventDefault();cancelHold();openItem(p.items[selected]);}
    held=false;cancelHold();
  });
  window.addEventListener("blur",()=>{cancelHold();held=false;enterDown=false;});
  window.addEventListener("resize",draw);
  document.addEventListener("visibilitychange",()=>{cancelHold();enterDown=false;updateClock();resetIdle();});
  document.addEventListener("pointerdown",resetIdle);
  // Pointers and touch screens often cannot generate a D-pad event.
  let touchY=null;
  document.addEventListener("touchstart",e=>{touchY=e.touches[0].clientY;},{passive:true});
  document.addEventListener("touchmove",e=>{
    if(touchY==null || !$("overlay").hidden || !$("saver").hidden)return;
    const dy=e.touches[0].clientY-touchY;
    if(Math.abs(dy)<36)return;
    cancelHold();touchY=null;held=true;
    focusTile(selected+(dy<0?cols():-cols()));
  },{passive:true});
  document.addEventListener("wheel",e=>{
    if(!$("overlay").hidden || !$("saver").hidden || !e.deltaY)return;
    focusTile(selected+(e.deltaY>0?cols():-cols()));
  },{passive:true});
  // Bookmark-only browsers need no service worker or installation permission.
  if(location.protocol==="https:" && "serviceWorker" in navigator) {
    navigator.serviceWorker.register("./offline.js",{scope:"./"}).catch(()=>{});
  }
  draw();if(!storage)note("This browser may not remember changes.");
})();
