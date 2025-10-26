(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))o(i);new MutationObserver(i=>{for(const n of i)if(n.type==="childList")for(const s of n.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&o(s)}).observe(document,{childList:!0,subtree:!0});function e(i){const n={};return i.integrity&&(n.integrity=i.integrity),i.referrerPolicy&&(n.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?n.credentials="include":i.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function o(i){if(i.ep)return;i.ep=!0;const n=e(i);fetch(i.href,n)}})();const O="modulepreload",I=function(h){return"/"+h},W={},X=function(t,e,o){let i=Promise.resolve();if(e&&e.length>0){let d=function(p){return Promise.all(p.map(u=>Promise.resolve(u).then(g=>({status:"fulfilled",value:g}),g=>({status:"rejected",reason:g}))))};var s=d;document.getElementsByTagName("link");const r=document.querySelector("meta[property=csp-nonce]"),l=r?.nonce||r?.getAttribute("nonce");i=d(e.map(p=>{if(p=I(p),p in W)return;W[p]=!0;const u=p.endsWith(".css"),g=u?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${p}"]${g}`))return;const a=document.createElement("link");if(a.rel=u?"stylesheet":O,u||(a.as="script"),a.crossOrigin="",a.href=p,l&&a.setAttribute("nonce",l),document.head.appendChild(a),u)return new Promise((c,v)=>{a.addEventListener("load",c),a.addEventListener("error",()=>v(new Error(`Unable to preload CSS for ${p}`)))})}))}function n(r){const l=new Event("vite:preloadError",{cancelable:!0});if(l.payload=r,window.dispatchEvent(l),!l.defaultPrevented)throw r}return i.then(r=>{for(const l of r||[])l.status==="rejected"&&n(l.reason);return t().catch(n)})};function Y(){try{const h=localStorage.getItem("tikzer.theme");if(h==="light"||h==="dark")return h}catch{}return"light"}function q(h){try{localStorage.setItem("tikzer.theme",h)}catch{}}function D(h){document.documentElement.setAttribute("data-theme",h)}function Z(){const h=document.createElement("button");h.className="theme-toggle",h.setAttribute("id","theme-toggle"),h.setAttribute("title","Toggle light & dark"),h.setAttribute("aria-label","Toggle theme");const t=`moon-mask-${Math.random().toString(36).substr(2,9)}`;h.innerHTML=`
    <svg class="sun-and-moon" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
      <mask class="moon" id="${t}">
        <rect x="0" y="0" width="100%" height="100%" fill="white" />
        <circle cx="24" cy="10" r="6" fill="black" />
      </mask>
      <circle class="sun" cx="12" cy="12" r="6" mask="url(#${t})" fill="currentColor" />
      <g class="sun-beams" stroke="currentColor" stroke-linecap="round">
        <line x1="12" y1="1" x2="12" y2="3" />
        <line x1="12" y1="21" x2="12" y2="23" />
        <line x1="1" y1="12" x2="3" y2="12" />
        <line x1="21" y1="12" x2="23" y2="12" />
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
       </g>
    </svg>`;const e=Y();return D(e),console.log("ThemeToggle initialized with theme:",e),h.addEventListener("click",o=>{o.preventDefault(),o.stopPropagation(),console.log("Theme toggle clicked");const i=document.documentElement.getAttribute("data-theme"),n=i==="dark"?"light":"dark";console.log("Switching theme from",i,"to",n),q(n),D(n)}),h}class N{state={isActive:!1,currentTool:null,step:0,points:[],tempElement:null};onStateChange;onElementCreated;onTempElementUpdate;constructor(t,e,o){this.onStateChange=t,this.onElementCreated=e,this.onTempElementUpdate=o}startSpawning(t){this.state={isActive:!0,currentTool:t,step:0,points:[],tempElement:null},this.onStateChange(this.state)}handleClick(t,e){return!this.state.isActive||this.state.currentTool!=="line"?!1:this.state.step===0?(this.state.points.push({x:t,y:e}),this.state.step=1,this.onStateChange(this.state),!0):(this.completeCurrentSegment(t,e),!0)}handleMouseMove(t,e){if(!this.state.isActive||this.state.currentTool!=="line"||this.state.step===0)return!1;if(this.state.points.length>0){const o=[...this.state.points,{x:t,y:e}],i={id:`temp_element_${Date.now()}`,name:"temp",type:"polyline",x:o[0].x,y:o[0].y,properties:{points:o,stroke:"#000000",strokeWidth:.4}};this.state.tempElement=i,this.onTempElementUpdate(i)}return!0}handleKeyDown(t){return!this.state.isActive||this.state.currentTool!=="line"?!1:t==="Enter"&&this.state.step>0?(this.completeLine(),!0):t==="Escape"?(this.cancelSpawning(),!0):!1}completeCurrentSegment(t,e){this.state.points.push({x:t,y:e}),this.updateTempPolyline(),this.onStateChange(this.state)}updateTempPolyline(){if(this.state.points.length<2){this.state.tempElement=null,this.onTempElementUpdate(null);return}const t=this.createTempPolyline();this.state.tempElement=t,this.onTempElementUpdate(t)}createTempPolyline(){return{id:`temp_element_${Date.now()}`,name:"temp",type:"polyline",x:this.state.points[0].x,y:this.state.points[0].y,properties:{points:this.state.points,stroke:"#000000",strokeWidth:.4}}}createPolylineElement(){return{id:`element_${Date.now()}`,name:"polyline 1",type:"polyline",x:this.state.points[0].x,y:this.state.points[0].y,properties:{points:[...this.state.points],stroke:"#000000",strokeWidth:.4}}}completeLine(){if(this.state.points.length>=2){const t=this.createPolylineElement();this.onElementCreated(t)}this.onTempElementUpdate(null),this.state={isActive:!1,currentTool:null,step:0,points:[],tempElement:null},this.onStateChange(this.state)}getGuidanceText(){if(!this.state.isActive||this.state.currentTool!=="line")return"";switch(this.state.step){case 0:return"Click to start the line";case 1:return"Click to add point, Enter to finish";default:return"Click to add point, Enter to finish"}}isActive(){return this.state.isActive}cancelSpawning(){this.onTempElementUpdate(null),this.state={isActive:!1,currentTool:null,step:0,points:[],tempElement:null},this.onStateChange(this.state)}}class F{lineSpawning;guidanceElement=null;onSpawningComplete=null;constructor(t,e,o){this.onSpawningComplete=o||null,this.lineSpawning=new N(i=>this.handleStateChange(i),t,e),this.setupGuidanceWindow()}setupGuidanceWindow(){this.guidanceElement=document.createElement("div"),this.guidanceElement.id="spawning-guidance",this.guidanceElement.style.cssText=`
      position: absolute;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 14px;
      pointer-events: none;
      z-index: 1000;
      display: none;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `;const t=document.getElementById("tikz-canvas");t&&t.appendChild(this.guidanceElement)}startSpawning(t){switch(t){case"line":this.lineSpawning.startSpawning(t);break;default:return console.warn(`Spawning not implemented for tool: ${t}`),!1}return!0}handleClick(t,e){return this.lineSpawning.isActive()?this.lineSpawning.handleClick(t,e):!1}handleMouseMove(t,e){return this.lineSpawning.isActive()?this.lineSpawning.handleMouseMove(t,e):!1}handleKeyDown(t){return this.lineSpawning.isActive()?this.lineSpawning.handleKeyDown(t):!1}handleStateChange(t){this.guidanceElement&&(t.isActive?(this.guidanceElement.style.display="block",this.guidanceElement.textContent=this.getGuidanceText(t)):(this.guidanceElement.style.display="none",this.onSpawningComplete&&this.onSpawningComplete()))}getGuidanceText(t){if(!t.isActive)return"";switch(t.currentTool){case"line":switch(t.step){case 0:return"Click to start the line";case 1:return"Click to add point, Enter to finish";default:return"Click to add point, Enter to finish"}default:return""}}isActive(){return this.lineSpawning.isActive()}stopSpawning(){this.lineSpawning.cancelSpawning()}}let y;class G{stage;gridLayer;zeroLinesLayer;layer;selectedTool="select";elements=[];selectedElement=null;spawningManager;tempElement=null;elementCounters={};constructor(t){const e=document.getElementById(t);if(!e)throw console.error("Container not found:",t),new Error("Container not found");const o=e.offsetWidth||window.innerWidth,i=e.offsetHeight||window.innerHeight;if(console.log("Initializing stage with dimensions:",o,"x",i),!y)throw new Error("Konva not loaded");this.stage=new y.Stage({container:t,width:o,height:i}),this.gridLayer=new y.Layer,this.stage.add(this.gridLayer),this.zeroLinesLayer=new y.Layer,this.stage.add(this.zeroLinesLayer),this.createGrid(),this.layer=new y.Layer,this.stage.add(this.layer);const n=5.1;this.stage.scale({x:n,y:n});const s=o/2,r=i/2;this.stage.position({x:s,y:r});let l=1.1,d=0;const p=()=>{const a=this.stage,c=a.scaleX(),v=a.width(),m=a.height(),w=a.x(),x=a.y(),f=10,k=500,E=-500,C=k*f,L=E*f,B=-w/c,T=-x/c,P=Math.max(L,Math.min(C-v/c,B)),S=Math.max(L,Math.min(C-m/c,T)),M=-P*c,$=-S*c;a.position({x:M,y:$})};this.stage.on("wheel",a=>{a.evt.preventDefault();const c=this.stage.scaleX(),v=this.stage.getPointerPosition();if(!v)return;const m={x:(v.x-this.stage.x())/c,y:(v.y-this.stage.y())/c};let w=a.evt.deltaY>0?-1:1;a.evt.ctrlKey&&(w=-w);const x=w>0?c*l:c/l,f=Math.max(1,Math.min(50,x));this.stage.scale({x:f,y:f});const k={x:v.x-m.x*f,y:v.y-m.y*f};this.stage.position(k),p()}),this.stage.on("touchstart",a=>{if(a.evt.touches.length===2){a.evt.preventDefault();const c=a.evt.touches[0],v=a.evt.touches[1];d=Math.hypot(v.clientX-c.clientX,v.clientY-c.clientY)}}),this.stage.on("touchmove",a=>{if(a.evt.touches.length===2){a.evt.preventDefault();const c=a.evt.touches[0],v=a.evt.touches[1],m=Math.hypot(v.clientX-c.clientX,v.clientY-c.clientY);if(d>0){const w=m/d,x=this.stage.scaleX(),f=Math.max(.4,Math.min(50,x*w));this.stage.scale({x:f,y:f}),d=m}}});let u=!1,g={x:0,y:0};this.stage.on("mousedown",a=>{const c=a.evt.button;(c===0||c===1)&&(a.evt.preventDefault(),u=!0,g=this.stage.getPointerPosition())}),this.stage.on("mousemove",()=>{if(!u)return;const a=this.stage.getPointerPosition();if(!a)return;const c=a.x-g.x,v=a.y-g.y,m={x:this.stage.x()+c,y:this.stage.y()+v};this.stage.position(m),p(),g=a}),this.stage.on("mouseup",()=>{u=!1}),this.stage.container().addEventListener("contextmenu",a=>{a.preventDefault()}),window.addEventListener("resize",()=>{const a=e.offsetWidth||window.innerWidth,c=e.offsetHeight||window.innerHeight;this.stage.width(a),this.stage.height(c),this.layer.draw()}),this.spawningManager=new F(a=>this.addElement(a),a=>this.setTempElement(a),()=>this.onSpawningComplete()),this.setupEventListeners(),this.render()}createGrid(){const e=document.documentElement.getAttribute("data-theme")==="dark"?"rgba(255, 255, 255, 0.08)":"rgba(0, 0, 0, 0.08)",o=10,i=5,n=500,s=-500,r=n*o,l=s*o;for(let d=l;d<=r;d+=i){const p=new y.Line({points:[d+.5,l,d+.5,r],stroke:e,strokeWidth:1,listening:!1,perfectDrawEnabled:!1,strokeScaleEnabled:!1});this.gridLayer.add(p)}for(let d=l;d<=r;d+=i){const p=new y.Line({points:[l,d+.5,r,d+.5],stroke:e,strokeWidth:1,listening:!1,perfectDrawEnabled:!1,strokeScaleEnabled:!1});this.gridLayer.add(p)}this.gridLayer.draw(),this.createZeroLines()}createZeroLines(){const e=document.documentElement.getAttribute("data-theme")==="dark"?"rgba(0, 0, 0, 0.2)":"rgba(0, 0, 0, 0.15)",o=10,i=500,n=-500,s=i*o,r=n*o,l=new y.Line({points:[.5,r,.5,s],stroke:e,strokeWidth:1,listening:!1,perfectDrawEnabled:!1,strokeScaleEnabled:!1});this.zeroLinesLayer.add(l);const d=new y.Line({points:[r,.5,s,.5],stroke:e,strokeWidth:1,listening:!1,perfectDrawEnabled:!1,strokeScaleEnabled:!1});this.zeroLinesLayer.add(d),this.zeroLinesLayer.draw()}setupEventListeners(){this.setupToolSelection(),this.stage.on("click",t=>{const e=this.stage.getPointerPosition();if(!e)return;const o=this.stage.scaleX(),i=(e.x-this.stage.x())/o,n=(e.y-this.stage.y())/o;this.spawningManager.handleClick(i,n)||(this.selectedTool==="select"?this.handleSelect(t):this.handleCreate())}),this.stage.on("mousemove",()=>{this.updateCursorCoords();const t=document.getElementById("cursor-coords");t&&(t.style.display="block");const e=this.stage.getPointerPosition();if(e){const o=this.stage.scaleX(),i=(e.x-this.stage.x())/o,n=(e.y-this.stage.y())/o;this.spawningManager.handleMouseMove(i,n)}}),this.stage.on("mouseleave",()=>{const t=document.getElementById("cursor-coords");t&&(t.style.display="none")}),document.addEventListener("keydown",t=>{this.spawningManager.handleKeyDown(t.key)&&t.preventDefault()}),document.getElementById("compile-btn")?.addEventListener("click",()=>{this.compileToTikZ()})}resetView(){const e=this.stage.width(),o=this.stage.height(),i=e/2,n=o/2;this.stage.scale({x:5.1,y:5.1}),this.stage.position({x:i,y:n}),this.gridLayer.draw(),this.layer.draw()}toggleGrid(){const t=this.gridLayer.visible();this.gridLayer.visible(!t),this.gridLayer.draw();const e=document.getElementById("toggle-grid-option");e&&(e.textContent=t?"Turn grid on":"Turn grid off")}toggleZeroLines(){const t=this.zeroLinesLayer.visible();this.zeroLinesLayer.visible(!t),this.zeroLinesLayer.draw();const e=document.getElementById("toggle-zero-lines-option");e&&(e.textContent=t?"Turn 0-lines on":"Turn 0-lines off")}updateCursorCoords(){const t=this.stage.getPointerPosition();if(!t)return;const e=this.stage.scaleX(),o=(t.x-this.stage.x())/e,i=(t.y-this.stage.y())/e,n=10,s=o/n,r=i/n,l=document.getElementById("cursor-coords");l&&(l.textContent=`(${s.toFixed(1)}, ${r.toFixed(1)}) cm`)}generateElementName(t){return this.elementCounters[t]||(this.elementCounters[t]=0),this.elementCounters[t]++,`${t} ${this.elementCounters[t]}`}addElement(t){t.name=this.generateElementName(t.type),this.elements.push(t),this.render()}setTempElement(t){this.tempElement=t,this.render()}onSpawningComplete(){this.selectedTool="select",document.querySelectorAll(".tool-button").forEach(e=>e.classList.remove("active"));const t=document.querySelector('.tool-button[data-tool="select"]');t&&t.classList.add("active")}handleSelect(t){const e=t.target;if(e===this.stage||e===this.layer){this.selectedElement=null,this.updateSidebar();return}this.selectedElement=this.elements.find(o=>o.id===e.id())||null,this.updateSidebar()}handleCreate(){const t=this.stage.getPointerPosition();if(!t)return;const e=this.createElement(t.x,t.y);e&&(this.elements.push(e),this.render())}createElement(t,e){const o=`element_${Date.now()}`,i=this.generateElementName(this.selectedTool);switch(this.selectedTool){case"line":return{id:o,name:i,type:"line",x:t,y:e,properties:{toX:t+50,toY:e+50,stroke:"#d4d4d4",strokeWidth:.4}};case"rect":return{id:o,name:i,type:"rect",x:t,y:e,properties:{width:80,height:50,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"square":return{id:o,name:i,type:"rect",x:t,y:e,properties:{width:60,height:60,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"circle":return{id:o,name:i,type:"circle",x:t,y:e,properties:{radius:30,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"ellipse":return{id:o,name:i,type:"ellipse",x:t,y:e,properties:{radiusX:40,radiusY:25,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"polygon":return{id:o,name:i,type:"polygon",x:t,y:e,properties:{sides:6,radius:30,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"text":return{id:o,name:i,type:"text",x:t,y:e,properties:{text:"Text",fontSize:20,fill:"#d4d4d4"}};case"node":return{id:o,name:i,type:"node",x:t,y:e,properties:{text:"Node",radius:20,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"edge":return{id:o,name:i,type:"edge",x:t,y:e,properties:{toX:t+60,toY:e+40,stroke:"#d4d4d4",strokeWidth:2,arrow:!0}};case"tree":return{id:o,name:i,type:"tree",x:t,y:e,properties:{levels:3,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"matrix":return{id:o,name:i,type:"matrix",x:t,y:e,properties:{rows:3,cols:3,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"selfloop":return{id:o,name:i,type:"selfloop",x:t,y:e,properties:{radius:25,stroke:"#d4d4d4",strokeWidth:2}};case"axis2d":return{id:o,name:i,type:"axis2d",x:t,y:e,properties:{width:100,height:80,stroke:"#d4d4d4",strokeWidth:1}};case"axis3d":return{id:o,name:i,type:"axis3d",x:t,y:e,properties:{width:100,height:80,stroke:"#d4d4d4",strokeWidth:1}};case"grid":return{id:o,name:i,type:"grid",x:t,y:e,properties:{width:100,height:80,stroke:"#d4d4d4",strokeWidth:1}};case"brace":return{id:o,name:i,type:"brace",x:t,y:e,properties:{width:60,height:40,stroke:"#d4d4d4",strokeWidth:2}};default:return null}}render(){if(this.layer.destroyChildren(),this.elements.forEach(t=>{const e=this.createShapeFromElement(t);e&&this.layer.add(e)}),this.tempElement){const t=this.createShapeFromElement(this.tempElement);t&&this.layer.add(t)}this.layer.draw(),this.updateTikZCode()}createShapeFromElement(t){let e;switch(t.type){case"circle":e=new y.Circle({id:t.id,x:t.x,y:t.y,radius:t.properties.radius,fill:t.properties.fill,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"rect":e=new y.Rect({id:t.id,x:t.x,y:t.y,width:t.properties.width,height:t.properties.height,fill:t.properties.fill,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"line":const o=this.getLinePoints(t.properties,t);e=new y.Line({id:t.id,points:o,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,opacity:t.properties.opacity||1,dash:this.getDashPattern(t.properties),draggable:!0,lineJoin:t.properties.roundedCorners>0?"round":"miter",lineCap:"butt"}),this.addArrowTips(e,t.properties),e.on("dragmove",()=>{const l=e.x()-t.x,d=e.y()-t.y;t.x=e.x(),t.y=e.y(),t.properties.toX+=l,t.properties.toY+=d,e.points([t.x,t.y,t.properties.toX,t.properties.toY]),this.updateTikZCode()});break;case"polyline":let i=[];t.properties.points.forEach(l=>{i.push(l.x,l.y)}),t.properties.roundedCorners>0&&(i=this.applyRoundedCornersToPolyline(i,t.properties.roundedCorners)),e=new y.Line({id:t.id,points:i,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,opacity:t.properties.opacity||1,dash:this.getDashPattern(t.properties),draggable:!0,lineJoin:"butt",lineCap:"butt"}),this.addArrowTips(e,t.properties),e.on("dragmove",()=>{const l=e.x()-t.x,d=e.y()-t.y;t.x=e.x(),t.y=e.y(),t.properties.points.forEach(u=>{u.x+=l,u.y+=d});const p=[];t.properties.points.forEach(u=>{p.push(u.x,u.y)}),e.points(p),this.updateTikZCode()});break;case"text":e=new y.Text({id:t.id,x:t.x,y:t.y,text:t.properties.text,fontSize:t.properties.fontSize,fill:t.properties.fill,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"ellipse":e=new y.Ellipse({id:t.id,x:t.x,y:t.y,radiusX:t.properties.radiusX,radiusY:t.properties.radiusY,fill:t.properties.fill,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"polygon":const n=t.properties.sides||6,s=t.properties.radius||30,r=[];for(let l=0;l<n;l++){const d=l*2*Math.PI/n;r.push(Math.cos(d)*s),r.push(Math.sin(d)*s)}e=new y.Line({id:t.id,x:t.x,y:t.y,points:r,closed:!0,fill:t.properties.fill,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"node":e=new y.Circle({id:t.id,x:t.x,y:t.y,radius:t.properties.radius,fill:t.properties.fill,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"edge":e=new y.Line({id:t.id,points:[t.x,t.y,t.properties.toX,t.properties.toY],stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{const l=e.x()-t.x,d=e.y()-t.y;t.x=e.x(),t.y=e.y(),t.properties.toX+=l,t.properties.toY+=d,e.points([t.x,t.y,t.properties.toX,t.properties.toY]),this.updateTikZCode()});break;case"tree":e=new y.Rect({id:t.id,x:t.x,y:t.y,width:40,height:60,fill:t.properties.fill,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"matrix":e=new y.Rect({id:t.id,x:t.x,y:t.y,width:80,height:60,fill:t.properties.fill,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"selfloop":e=new y.Circle({id:t.id,x:t.x,y:t.y,radius:t.properties.radius,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,fill:"transparent",draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"axis2d":case"axis3d":case"grid":e=new y.Rect({id:t.id,x:t.x,y:t.y,width:t.properties.width,height:t.properties.height,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,fill:"transparent",draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"brace":e=new y.Line({id:t.id,x:t.x,y:t.y,points:[0,0,0,t.properties.height,10,t.properties.height-10,20,t.properties.height],stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break}return e}updateSidebar(){document.querySelector(".sidebar")&&(this.selectedElement?this.showEditMenu():this.showCreateMenu())}showCreateMenu(){const t=document.querySelector(".sidebar");t&&(t.innerHTML=`
      <div class="sidebar-header">Create</div>
      
      <!-- Basics -->
      <div class="sidebar-section">
        <div class="sidebar-section-title">Basics</div>
        <div class="tool-category">
          <div class="tool-button" data-tool="line" title="Line">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </div>
            <div class="tool-label">Line</div>
          </div>
          <div class="tool-button" data-tool="rect" title="Rectangle">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              </svg>
            </div>
            <div class="tool-label">Rectangle</div>
          </div>
          <div class="tool-button" data-tool="square" title="Square">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              </svg>
            </div>
            <div class="tool-label">Square</div>
          </div>
          <div class="tool-button" data-tool="circle" title="Circle">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="9"/>
              </svg>
            </div>
            <div class="tool-label">Circle</div>
          </div>
          <div class="tool-button" data-tool="ellipse" title="Ellipse">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <ellipse cx="12" cy="12" rx="9" ry="6"/>
              </svg>
            </div>
            <div class="tool-label">Ellipse</div>
          </div>
          <div class="tool-button" data-tool="polygon" title="Polygon">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5"/>
              </svg>
            </div>
            <div class="tool-label">Polygon</div>
          </div>
          <div class="tool-button" data-tool="text" title="Text">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="4,7 4,4 20,4 20,7"/>
                <line x1="9" y1="20" x2="15" y2="20"/>
                <line x1="12" y1="4" x2="12" y2="20"/>
              </svg>
            </div>
            <div class="tool-label">Text</div>
          </div>
        </div>
      </div>

      <!-- Graphs -->
      <div class="sidebar-section">
        <div class="sidebar-section-title">Graphs</div>
        <div class="tool-category">
          <div class="tool-button" data-tool="node" title="Node">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="8"/>
                <circle cx="12" cy="12" r="3" fill="currentColor"/>
              </svg>
            </div>
            <div class="tool-label">Node</div>
          </div>
          <div class="tool-button" data-tool="edge" title="Edge">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="15,8 19,12 15,16"/>
              </svg>
            </div>
            <div class="tool-label">Edge</div>
          </div>
          <div class="tool-button" data-tool="tree" title="Tree">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="6" r="2"/>
                <line x1="12" y1="8" x2="8" y2="14"/>
                <line x1="12" y1="8" x2="16" y2="14"/>
                <circle cx="8" cy="16" r="2"/>
                <circle cx="16" cy="16" r="2"/>
              </svg>
            </div>
            <div class="tool-label">Tree</div>
          </div>
          <div class="tool-button" data-tool="matrix" title="Matrix">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <line x1="9" y1="3" x2="9" y2="21"/>
                <line x1="15" y1="3" x2="15" y2="21"/>
                <line x1="3" y1="9" x2="21" y2="9"/>
                <line x1="3" y1="15" x2="21" y2="15"/>
              </svg>
            </div>
            <div class="tool-label">Matrix</div>
          </div>
          <div class="tool-button" data-tool="selfloop" title="Self-loop">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2a10 10 0 1 0 10 10"/>
                <path d="M12 2a10 10 0 0 1 10 10"/>
                <polyline points="8,12 12,8 16,12"/>
              </svg>
            </div>
            <div class="tool-label">Self-loop</div>
          </div>
        </div>
      </div>

      <!-- Math & Plots -->
      <div class="sidebar-section">
        <div class="sidebar-section-title">Math & Plots</div>
        <div class="tool-category">
          <div class="tool-button" data-tool="axis2d" title="2D Axis">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="12" x2="12" y2="1"/>
                <line x1="12" y1="12" x2="23" y2="12"/>
                <polyline points="10,3 12,1 14,3"/>
                <polyline points="21,10 23,12 21,14"/>
              </svg>
            </div>
            <div class="tool-label">2D Axis</div>
          </div>
          <div class="tool-button" data-tool="axis3d" title="3D Axis">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="3" y1="3" x2="3" y2="21"/>
                <line x1="3" y1="21" x2="21" y2="21"/>
                <line x1="3" y1="21" x2="12" y2="12"/>
                <polyline points="6,18 9,15 12,12"/>
              </svg>
            </div>
            <div class="tool-label">3D Axis</div>
          </div>
          <div class="tool-button" data-tool="grid" title="Grid">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <line x1="9" y1="3" x2="9" y2="21"/>
                <line x1="15" y1="3" x2="15" y2="21"/>
                <line x1="3" y1="9" x2="21" y2="9"/>
                <line x1="3" y1="15" x2="21" y2="15"/>
              </svg>
            </div>
            <div class="tool-label">Grid</div>
          </div>
          <div class="tool-button" data-tool="brace" title="Brace">
            <div class="tool-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1"/>
                <path d="M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1"/>
              </svg>
            </div>
            <div class="tool-label">Brace</div>
          </div>
        </div>
      </div>
    `,this.setupToolSelection())}setupToolSelection(){document.querySelectorAll(".tool-button").forEach(t=>{t.addEventListener("click",()=>{document.querySelectorAll(".tool-button").forEach(e=>e.classList.remove("active")),t.classList.add("active"),this.selectedTool=t.getAttribute("data-tool")||"select",this.selectedTool==="line"&&this.spawningManager.startSpawning("line")})})}showEditMenu(){const t=document.querySelector(".sidebar");!t||!this.selectedElement||(t.innerHTML=this.generateEditMenu(this.selectedElement),this.setupEditMenuEventListeners())}generateEditMenu(t){const e=t.type;let o=`
      <div class="sidebar-header">
        <span class="element-name-display" id="element-name-display">${t.name}</span>
        <button class="edit-name-btn" id="edit-name-btn" aria-label="Edit name">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </button>
        <input type="text" class="element-name-input" id="element-name-input" value="${t.name}" style="display: none;">
      </div>
    `;return e==="line"||e==="polyline"?o+=this.generateLineEditMenu(t):o+=this.generateGenericEditMenu(t),o}generateLineEditMenu(t){const e=t.properties;return`
      <!-- Line Properties -->
      <div class="sidebar-section">
        <!-- Line Width and Color Row -->
        <div class="property-row">
          <div class="property-group">
            <label class="property-label">Line Width</label>
            <input type="number" class="property-input" data-property="strokeWidth" value="${(e.strokeWidth||.4).toString().replace(",",".")}" min="0.1" max="20" step="0.1">
          </div>
          <div class="property-group">
            <label class="property-label">Color</label>
            <input type="color" class="property-input" data-property="stroke" value="${e.stroke||"#000000"}">
          </div>
        </div>

        <!-- Opacity and Line Style Row -->
        <div class="property-row">
          <div class="property-group">
            <label class="property-label">Opacity</label>
            <input type="number" class="property-input" data-property="opacity" value="${(e.opacity||1).toString().replace(",",".")}" min="0" max="1" step="0.1">
          </div>
          <div class="property-group">
            <label class="property-label">Line Style</label>
            <select class="property-input" data-property="lineStyle" id="line-style-select">
              <option value="solid" ${e.lineStyle==="solid"?"selected":""}>Solid</option>
              <option value="dashed" ${e.lineStyle==="dashed"?"selected":""}>Dashed</option>
              <option value="dotted" ${e.lineStyle==="dotted"?"selected":""}>Dotted</option>
            </select>
          </div>
        </div>

        <!-- Dash Pattern (shown when dashed/dotted) -->
        <div class="property-group" id="dash-pattern-group" style="display: ${e.lineStyle==="dashed"||e.lineStyle==="dotted"?"block":"none"};">
          <div class="property-row">
            <div class="property-group">
              <label class="property-label">Dash On</label>
              <input type="number" class="property-input" data-property="dashOn" value="${(e.dashOn||5).toString().replace(",",".")}" min="1" step="1">
            </div>
            <div class="property-group">
              <label class="property-label">Dash Off</label>
              <input type="number" class="property-input" data-property="dashOff" value="${(e.dashOff||5).toString().replace(",",".")}" min="1" step="1">
            </div>
          </div>
        </div>

        <!-- Arrow Options -->
        <div class="property-group">
          <label class="property-label">Arrow Tips</label>
          <div class="arrow-buttons-container">
            <div class="arrow-button-group">
              <button class="arrow-button ${e.arrowLeft?"active":""}" data-arrow="left" id="arrow-left-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M19 12H5M12 19l-7-7 7-7"/>
                </svg>
              </button>
              <div class="arrow-dropdown" id="arrow-left-dropdown" style="display: ${e.arrowLeft?"block":"none"};">
                <select class="property-input" data-property="arrowLeftType">
                  <option value="stealth" ${e.arrowLeftType==="stealth"?"selected":""}>Stealth</option>
                  <option value="latex" ${e.arrowLeftType==="latex"?"selected":""}>Latex</option>
                  <option value="to" ${e.arrowLeftType==="to"?"selected":""}>To</option>
                  <option value="triangle" ${e.arrowLeftType==="triangle"?"selected":""}>Triangle</option>
                </select>
              </div>
            </div>
            <div class="arrow-button-group">
              <button class="arrow-button ${e.arrowRight?"active":""}" data-arrow="right" id="arrow-right-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
              <div class="arrow-dropdown" id="arrow-right-dropdown" style="display: ${e.arrowRight?"block":"none"};">
                <select class="property-input" data-property="arrowRightType">
                  <option value="stealth" ${e.arrowRightType==="stealth"?"selected":""}>Stealth</option>
                  <option value="latex" ${e.arrowRightType==="latex"?"selected":""}>Latex</option>
                  <option value="to" ${e.arrowRightType==="to"?"selected":""}>To</option>
                  <option value="triangle" ${e.arrowRightType==="triangle"?"selected":""}>Triangle</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <!-- Rounded Corners and Decorations Row -->
        <div class="property-row">
          <div class="property-group">
            <label class="property-label">Rounded Corners</label>
            <input type="number" class="property-input" data-property="roundedCorners" value="${(e.roundedCorners||0).toString().replace(",",".")}" min="0" max="10" step="0.1">
          </div>
          <div class="property-group">
            <label class="property-label">Decorations</label>
            <select class="property-input" data-property="decorations" id="decorations-select">
              <option value="none" ${e.decorations==="none"?"selected":""}>None</option>
              <option value="snake" ${e.decorations==="snake"?"selected":""}>Snake</option>
            </select>
          </div>
        </div>

        <!-- Text Label -->
        <div class="property-group">
          <label class="property-label">Text Label</label>
          <input type="text" class="property-input" data-property="textLabel" value="${e.textLabel||""}" placeholder="Enter label text" id="text-label-input">
        </div>

        <!-- Text Options (shown when text is entered) -->
        <div class="property-group" id="text-options-group" style="display: ${e.textLabel?"block":"none"};">
          <div class="property-row">
            <div class="property-group">
              <label class="property-label">X Offset</label>
              <input type="number" class="property-input" data-property="textXOffset" value="${(e.textXOffset||0).toString().replace(",",".")}" step="0.1">
            </div>
            <div class="property-group">
              <label class="property-label">Y Offset</label>
              <input type="number" class="property-input" data-property="textYOffset" value="${(e.textYOffset||0).toString().replace(",",".")}" step="0.1">
            </div>
          </div>
          <div class="property-group">
            <label class="property-label">Text Position</label>
            <select class="property-input" data-property="textPosition">
              <option value="center" ${e.textPosition==="center"?"selected":""}>Center</option>
              <option value="above" ${e.textPosition==="above"?"selected":""}>Above</option>
              <option value="below" ${e.textPosition==="below"?"selected":""}>Below</option>
              <option value="left" ${e.textPosition==="left"?"selected":""}>Left</option>
              <option value="right" ${e.textPosition==="right"?"selected":""}>Right</option>
            </select>
          </div>
        </div>
      </div>
    `}generateGenericEditMenu(t){const e=t.properties;let o='<div class="sidebar-section"><div class="sidebar-section-title">Properties</div>';return Object.keys(e).forEach(i=>{const n=i.charAt(0).toUpperCase()+i.slice(1),s=e[i];i==="fill"||i==="stroke"?o+=`
          <div class="property-group">
            <label class="property-label">${n}</label>
            <input type="color" class="property-input" data-property="${i}" value="${s}">
          </div>
        `:o+=`
          <div class="property-group">
            <label class="property-label">${n}</label>
            <input type="${typeof s=="number"?"number":"text"}" class="property-input" data-property="${i}" value="${s}">
          </div>
        `}),o+="</div>",o}setupEditMenuEventListeners(){if(!this.selectedElement)return;this.setupElementNameEditing(),document.querySelectorAll(".property-input").forEach(n=>{n.addEventListener("input",s=>{const r=s.target.getAttribute("data-property");let l;if(s.target.type==="checkbox")l=s.target.checked;else if(s.target.type==="number"){const d=s.target.value.replace(",",".");l=parseFloat(d)}else l=s.target.value;this.selectedElement&&(this.selectedElement.properties[r]=l,this.render())})});const t=document.getElementById("line-style-select");t&&t.addEventListener("change",n=>{const s=document.getElementById("dash-pattern-group");s&&(s.style.display=n.target.value==="dashed"||n.target.value==="dotted"?"block":"none")});const e=document.getElementById("arrow-left-btn"),o=document.getElementById("arrow-right-btn");e&&e.addEventListener("click",()=>{const n=e.classList.contains("active"),s=document.getElementById("arrow-left-dropdown");n?(e.classList.remove("active"),s&&(s.style.display="none"),this.selectedElement&&(this.selectedElement.properties.arrowLeft=!1)):(e.classList.add("active"),s&&(s.style.display="block"),this.selectedElement&&(this.selectedElement.properties.arrowLeft=!0)),this.render()}),o&&o.addEventListener("click",()=>{const n=o.classList.contains("active"),s=document.getElementById("arrow-right-dropdown");n?(o.classList.remove("active"),s&&(s.style.display="none"),this.selectedElement&&(this.selectedElement.properties.arrowRight=!1)):(o.classList.add("active"),s&&(s.style.display="block"),this.selectedElement&&(this.selectedElement.properties.arrowRight=!0)),this.render()});const i=document.getElementById("text-label-input");i&&i.addEventListener("input",n=>{const s=document.getElementById("text-options-group");s&&(s.style.display=n.target.value.trim()?"block":"none")})}setupElementNameEditing(){const t=document.getElementById("element-name-display"),e=document.getElementById("edit-name-btn"),o=document.getElementById("element-name-input");if(!t||!e||!o)return;function i(){t.style.display="none",e.style.display="none",o.style.display="block",o.value=t.textContent||"",o.focus(),o.select()}const n=()=>{const s=o.value.trim()||this.selectedElement?.type+" 1";t.textContent=s,t.style.display="inline",e.style.display="block",o.style.display="none",this.selectedElement&&(this.selectedElement.name=s)};t.addEventListener("click",i.bind(this)),e.addEventListener("click",s=>{s.stopPropagation(),i.bind(this)()}),o.addEventListener("blur",n),o.addEventListener("keydown",s=>{s.key==="Enter"?(s.preventDefault(),o.blur()):s.key==="Escape"&&o.blur()})}updateTikZCode(){let e=`\\begin{tikzpicture}
`;this.elements.forEach(i=>{const n=i.x/10,s=i.y/10;switch(i.type){case"circle":const r=i.properties.radius/10;e+=`\\filldraw[fill=${i.properties.fill}, draw=${i.properties.stroke}, line width=${i.properties.strokeWidth}pt] `,e+=`(${n.toFixed(2)},${-s.toFixed(2)}) circle [radius=${r.toFixed(2)}];
`;break;case"rect":const l=i.properties.width/10,d=i.properties.height/10;e+=`\\filldraw[fill=${i.properties.fill}, draw=${i.properties.stroke}, line width=${i.properties.strokeWidth}pt] `,e+=`(${n.toFixed(2)},${-s.toFixed(2)}) rectangle `,e+=`(${(n+l).toFixed(2)},${(-s+d).toFixed(2)});
`;break;case"line":const p=i.properties.toX/10,u=i.properties.toY/10;e+=`\\draw[${i.properties.stroke}, line width=${i.properties.strokeWidth}pt] `,e+=`(${n.toFixed(2)},${-s.toFixed(2)}) -- `,e+=`(${p.toFixed(2)},${-u.toFixed(2)});
`;break;case"polyline":e+=`\\draw[${i.properties.stroke}, line width=${i.properties.strokeWidth}pt] `;const g=i.properties.points.map(a=>{const c=a.x/10,v=a.y/10;return`(${c.toFixed(2)},${-v.toFixed(2)})`});e+=g.join(" -- ")+`;
`;break;case"text":e+=`\\node at (${n.toFixed(2)},${-s.toFixed(2)}) `,e+=`{${i.properties.text}};
`;break}}),e+="\\end{tikzpicture}";const o=document.getElementById("tikz-output");o&&(o.textContent=e)}getDashPattern(t){if(t.lineStyle==="dashed")return[t.dashOn||5,t.dashOff||5];if(t.lineStyle==="dotted")return[1,t.dashOff||3]}getLinePoints(t,e){const o=e.x,i=e.y,n=t.toX||o+50,s=t.toY||i+50;return t.decorations==="snake"?this.createSnakePath(o,i,n,s):t.roundedCorners>0?this.createRoundedLinePath(o,i,n,s,t.roundedCorners):[o,i,n,s]}createSnakePath(t,e,o,i){const n=o-t,s=i-e,r=Math.sqrt(n*n+s*s),l=Math.max(3,Math.floor(r/20)),d=Math.min(10,r/10),p=[];for(let u=0;u<=l;u++){const g=u/l,a=t+n*g,c=e+s*g,v=Math.sin(g*Math.PI*2)*d,m=-s/r,w=n/r;p.push(a+m*v,c+w*v)}return p}createRoundedLinePath(t,e,o,i,n){const s=o-t,r=i-e,l=Math.sqrt(s*s+r*r);if(l<n*2)return[t,e,o,i];const d=s/l,p=r/l,u=Math.min(n,l/4),g=t+d*u,a=e+p*u,c=o-d*u,v=i-p*u,m=(g+c)/2,w=(a+v)/2,x=Math.max(8,Math.floor(l/10)),f=[];for(let k=0;k<=x;k++){const E=k/x,C=this.quadraticBezier(g,m,c,E),L=this.quadraticBezier(a,w,v,E);f.push(C,L)}return f}quadraticBezier(t,e,o,i){return(1-i)*(1-i)*t+2*(1-i)*i*e+i*i*o}applyRoundedCornersToPolyline(t,e){if(t.length<6)return t;const o=[],i=t.length/2;for(let n=0;n<i;n++){const s=t[n*2],r=t[n*2+1];if(n===0)o.push(s,r);else if(n===i-1)o.push(s,r);else{const l=t[(n-1)*2],d=t[(n-1)*2+1],p=t[(n+1)*2],u=t[(n+1)*2+1],g=this.createCornerRounding(l,d,s,r,p,u,e);o.push(...g)}}return o}createCornerRounding(t,e,o,i,n,s,r){const l=o-t,d=i-e,p=n-o,u=s-i,g=Math.sqrt(l*l+d*d),a=Math.sqrt(p*p+u*u);if(g===0||a===0)return[o,i];const c=l/g,v=d/g,m=p/a,w=u/a,x=Math.min(r,g/2,a/2),f=o-c*x,k=i-v*x,E=o+m*x,C=i+w*x,L=o,B=i,T=Math.max(4,Math.floor(x/2)),P=[];for(let S=0;S<=T;S++){const M=S/T,$=this.quadraticBezier(f,L,E,M),R=this.quadraticBezier(k,B,C,M);P.push($,R)}return P}addArrowTips(t,e){if(!e.arrowLeft&&!e.arrowRight)return;const o=t.points();if(o.length<4)return;const i=o[0],n=o[1],s=o[o.length-2],r=o[o.length-1],l=Math.max(8,e.strokeWidth*3);if(e.arrowLeft){const d=this.createArrowShape(i,n,s,r,l,e.arrowLeftType||"stealth",e);d.id(t.id()+"_left_arrow"),this.layer.add(d)}if(e.arrowRight){const d=this.createArrowShape(s,r,i,n,l,e.arrowRightType||"stealth",e);d.id(t.id()+"_right_arrow"),this.layer.add(d)}}createArrowShape(t,e,o,i,n,s,r){const l=Math.atan2(e-i,t-o),d=this.getArrowPoints(t,e,l,n,s);return new y.Line({points:d,stroke:r.stroke||"#000000",strokeWidth:r.strokeWidth||.4,opacity:r.opacity||1,lineCap:"round",lineJoin:"round",closed:s==="triangle"||s==="latex"})}getArrowPoints(t,e,o,i,n){const s=Math.cos(o),r=Math.sin(o);switch(n){case"stealth":return[t,e,t-i*s+i*.3*r,e-i*r-i*.3*s,t-i*.7*s,e-i*.7*r,t-i*s-i*.3*r,e-i*r+i*.3*s,t,e];case"latex":return[t,e,t-i*s+i*.4*r,e-i*r-i*.4*s,t-i*.8*s,e-i*.8*r,t-i*s-i*.4*r,e-i*r+i*.4*s,t,e];case"triangle":return[t,e,t-i*s+i*.5*r,e-i*r-i*.5*s,t-i*s-i*.5*r,e-i*r+i*.5*s,t,e];case"to":return[t,e,t-i*s+i*.2*r,e-i*r-i*.2*s,t-i*.6*s,e-i*.6*r,t-i*s-i*.2*r,e-i*r+i*.2*s,t,e];default:return[t,e,t-i*s,e-i*r]}}compileToTikZ(){this.updateTikZCode(),alert("TikZ code generated! Check the code panel.")}}let b=null;function j(){const h=document.getElementById("document-title"),t=document.getElementById("edit-title-btn"),e=document.getElementById("filename-input-edit"),o=document.getElementById("title-container");if(!h||!t||!e||!o){console.error("Title editing elements not found");return}function i(){h.style.display="none",t.style.display="none",e.style.display="block",e.value=h.textContent||"",e.focus(),e.select()}function n(){const s=e.value.trim()||"Untitled";h.textContent=s,h.style.display="inline",t.style.display="block",e.style.display="none"}h.addEventListener("click",i),t.addEventListener("click",s=>{s.stopPropagation(),i()}),e.addEventListener("blur",n),e.addEventListener("keydown",s=>{s.key==="Enter"?(s.preventDefault(),e.blur()):s.key==="Escape"&&e.blur()})}function A(){console.log("initEditor called");const h=document.querySelector("#app");if(!h){console.error("App container not found"),document.body.innerHTML='<div style="padding: 20px; color: red;">Error: App container not found</div>';return}console.log("Container found, setting innerHTML"),h.innerHTML=`
    <div class="top-bar">
      <div class="menu-items">
        <div class="menu-item">
          <button class="menu-btn">File</button>
          <div class="menu-dropdown">
            <a href="#" class="menu-option">New</a>
            <a href="#" class="menu-option">Open</a>
            <a href="#" class="menu-option">Save</a>
            <a href="#" class="menu-option">Save As...</a>
            <hr>
            <a href="#" class="menu-option">Export PDF</a>
            <a href="#" class="menu-option">Export PNG</a>
          </div>
        </div>
        <div class="menu-item">
          <button class="menu-btn">Edit</button>
          <div class="menu-dropdown">
            <a href="#" class="menu-option">Undo</a>
            <a href="#" class="menu-option">Redo</a>
            <hr>
            <a href="#" class="menu-option">Cut</a>
            <a href="#" class="menu-option">Copy</a>
            <a href="#" class="menu-option">Paste</a>
            <hr>
            <a href="#" class="menu-option">Delete</a>
          </div>
        </div>
        <div class="menu-item">
          <button class="menu-btn">View</button>
          <div class="menu-dropdown">
            <a href="#" class="menu-option" id="reset-view-option">Reset view to origin</a>
            <div class="menu-option-has-submenu" style="position: relative;">
              <a href="#" class="menu-option" id="configure-grid-option">Configure grid ▸</a>
              <div class="menu-submenu" id="grid-submenu">
                <a href="#" class="menu-option" id="toggle-grid-option">Turn grid off</a>
                <a href="#" class="menu-option" id="toggle-zero-lines-option">Turn 0-lines off</a>
              </div>
            </div>
          </div>
        </div>
        <div class="menu-item">
          <button class="menu-btn">Help</button>
          <div class="menu-dropdown">
            <a href="#" class="menu-option">Documentation</a>
            <a href="#" class="menu-option">Keyboard Shortcuts</a>
            <a href="#" class="menu-option">About</a>
          </div>
        </div>
      </div>
      <div class="title-container" id="title-container">
        <span class="document-title" id="document-title">Untitled</span>
        <button class="edit-icon-btn" id="edit-title-btn" aria-label="Edit title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </button>
        <input type="text" class="filename-input-edit" id="filename-input-edit" value="Untitled" style="display: none;">
      </div>
    </div>
          <div class="main-content">
      <div class="canvas-container">
        <div id="tikz-canvas"></div>
        <button class="btn btn-primary floating-export-btn" id="compile-btn">Export</button>
        <div id="cursor-coords" style="position: absolute; bottom: 16px; left: 16px; padding: 6px 12px; font-family: monospace; font-size: 13px; pointer-events: none; display: none;">(0, 0)</div>
      </div>
      <div class="sidebar">
        <div class="sidebar-header">Create</div>
        
        <!-- Basics -->
        <div class="sidebar-section">
          <div class="sidebar-section-title">Basics</div>
          <div class="tool-category">
            <div class="tool-button" data-tool="line" title="Line">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
              </div>
              <div class="tool-label">Line</div>
            </div>
            <div class="tool-button" data-tool="rect" title="Rectangle">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                </svg>
              </div>
              <div class="tool-label">Rectangle</div>
            </div>
            <div class="tool-button" data-tool="square" title="Square">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                </svg>
              </div>
              <div class="tool-label">Square</div>
            </div>
            <div class="tool-button" data-tool="circle" title="Circle">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="9"/>
                </svg>
              </div>
              <div class="tool-label">Circle</div>
            </div>
            <div class="tool-button" data-tool="ellipse" title="Ellipse">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <ellipse cx="12" cy="12" rx="9" ry="6"/>
                </svg>
              </div>
              <div class="tool-label">Ellipse</div>
            </div>
            <div class="tool-button" data-tool="polygon" title="Polygon">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5"/>
                </svg>
              </div>
              <div class="tool-label">Polygon</div>
            </div>
            <div class="tool-button" data-tool="text" title="Text">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="4,7 4,4 20,4 20,7"/>
                  <line x1="9" y1="20" x2="15" y2="20"/>
                  <line x1="12" y1="4" x2="12" y2="20"/>
                </svg>
              </div>
              <div class="tool-label">Text</div>
            </div>
          </div>
        </div>

        <!-- Graphs -->
        <div class="sidebar-section">
          <div class="sidebar-section-title">Graphs</div>
          <div class="tool-category">
            <div class="tool-button" data-tool="node" title="Node">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="8"/>
                  <circle cx="12" cy="12" r="3" fill="currentColor"/>
                </svg>
              </div>
              <div class="tool-label">Node</div>
            </div>
            <div class="tool-button" data-tool="edge" title="Edge">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"/>
                  <polyline points="15,8 19,12 15,16"/>
                </svg>
              </div>
              <div class="tool-label">Edge</div>
            </div>
            <div class="tool-button" data-tool="tree" title="Tree">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="6" r="2"/>
                  <line x1="12" y1="8" x2="8" y2="14"/>
                  <line x1="12" y1="8" x2="16" y2="14"/>
                  <circle cx="8" cy="16" r="2"/>
                  <circle cx="16" cy="16" r="2"/>
                </svg>
              </div>
              <div class="tool-label">Tree</div>
            </div>
            <div class="tool-button" data-tool="matrix" title="Matrix">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <line x1="9" y1="3" x2="9" y2="21"/>
                  <line x1="15" y1="3" x2="15" y2="21"/>
                  <line x1="3" y1="9" x2="21" y2="9"/>
                  <line x1="3" y1="15" x2="21" y2="15"/>
                </svg>
              </div>
              <div class="tool-label">Matrix</div>
            </div>
            <div class="tool-button" data-tool="selfloop" title="Self-loop">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 2a10 10 0 1 0 10 10"/>
                  <path d="M12 2a10 10 0 0 1 10 10"/>
                  <polyline points="8,12 12,8 16,12"/>
                </svg>
              </div>
              <div class="tool-label">Self-loop</div>
            </div>
          </div>
        </div>

        <!-- Math & Plots -->
        <div class="sidebar-section">
          <div class="sidebar-section-title">Math & Plots</div>
          <div class="tool-category">
            <div class="tool-button" data-tool="axis2d" title="2D Axis">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="12" y1="12" x2="12" y2="1"/>
                  <line x1="12" y1="12" x2="23" y2="12"/>
                  <polyline points="10,3 12,1 14,3"/>
                  <polyline points="21,10 23,12 21,14"/>
                </svg>
              </div>
              <div class="tool-label">2D Axis</div>
            </div>
            <div class="tool-button" data-tool="axis3d" title="3D Axis">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="3" y1="3" x2="3" y2="21"/>
                  <line x1="3" y1="21" x2="21" y2="21"/>
                  <line x1="3" y1="21" x2="12" y2="12"/>
                  <polyline points="6,18 9,15 12,12"/>
                </svg>
              </div>
              <div class="tool-label">3D Axis</div>
            </div>
            <div class="tool-button" data-tool="grid" title="Grid">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <line x1="9" y1="3" x2="9" y2="21"/>
                  <line x1="15" y1="3" x2="15" y2="21"/>
                  <line x1="3" y1="9" x2="21" y2="9"/>
                  <line x1="3" y1="15" x2="21" y2="15"/>
                </svg>
              </div>
              <div class="tool-label">Grid</div>
            </div>
            <div class="tool-button" data-tool="brace" title="Brace">
              <div class="tool-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1"/>
                  <path d="M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1"/>
                </svg>
              </div>
              <div class="tool-label">Brace</div>
            </div>
          </div>
        </div>

        <div class="sidebar-section" id="properties-section" style="display: none;">
          <div class="sidebar-section-title">Properties</div>
          <div id="property-panel">
            <p style="padding: 16px; color: #858585;">Select an element to edit properties</p>
          </div>
        </div>
      </div>
  </div>
`;const t=Z(),e=h.querySelector(".top-bar");e?(e.appendChild(t),console.log("Theme toggle added to top bar")):console.error("Top bar not found"),j(),setTimeout(async()=>{try{console.log("Loading Konva..."),y=(await X(()=>import("./index-BWwTrlWT.js"),[])).default,console.log("Konva loaded, creating TikZEditor instance"),b=new G("tikz-canvas"),console.log("Editor initialized successfully");const i=document.getElementById("reset-view-option");i&&i.addEventListener("click",r=>{r.preventDefault(),b&&b.resetView()});const n=document.getElementById("toggle-grid-option");n&&n.addEventListener("click",r=>{r.preventDefault(),b&&b.toggleGrid()});const s=document.getElementById("toggle-zero-lines-option");s&&s.addEventListener("click",r=>{r.preventDefault(),b&&b.toggleZeroLines()})}catch(o){console.error("Error initializing editor:",o)}},100)}console.log("Script loading, readyState:",document.readyState);document.readyState==="loading"?(console.log("Document still loading, waiting for DOMContentLoaded"),document.addEventListener("DOMContentLoaded",()=>{console.log("DOMContentLoaded event fired"),A()})):(console.log("Document already ready, initializing immediately"),A());
