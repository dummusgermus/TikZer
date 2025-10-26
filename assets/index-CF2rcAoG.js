(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))i(o);new MutationObserver(o=>{for(const n of o)if(n.type==="childList")for(const s of n.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&i(s)}).observe(document,{childList:!0,subtree:!0});function e(o){const n={};return o.integrity&&(n.integrity=o.integrity),o.referrerPolicy&&(n.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?n.credentials="include":o.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function i(o){if(o.ep)return;o.ep=!0;const n=e(o);fetch(o.href,n)}})();const R="modulepreload",I=function(f){return"/"+f},D={},O=function(t,e,i){let o=Promise.resolve();if(e&&e.length>0){let u=function(g){return Promise.all(g.map(d=>Promise.resolve(d).then(p=>({status:"fulfilled",value:p}),p=>({status:"rejected",reason:p}))))};var s=u;document.getElementsByTagName("link");const a=document.querySelector("meta[property=csp-nonce]"),c=a?.nonce||a?.getAttribute("nonce");o=u(e.map(g=>{if(g=I(g),g in D)return;D[g]=!0;const d=g.endsWith(".css"),p=d?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${g}"]${p}`))return;const l=document.createElement("link");if(l.rel=d?"stylesheet":R,d||(l.as="script"),l.crossOrigin="",l.href=g,c&&l.setAttribute("nonce",c),document.head.appendChild(l),d)return new Promise((r,v)=>{l.addEventListener("load",r),l.addEventListener("error",()=>v(new Error(`Unable to preload CSS for ${g}`)))})}))}function n(a){const c=new Event("vite:preloadError",{cancelable:!0});if(c.payload=a,window.dispatchEvent(c),!c.defaultPrevented)throw a}return o.then(a=>{for(const c of a||[])c.status==="rejected"&&n(c.reason);return t().catch(n)})};function F(){try{const f=localStorage.getItem("tikzer.theme");if(f==="light"||f==="dark")return f}catch{}return"light"}function X(f){try{localStorage.setItem("tikzer.theme",f)}catch{}}function W(f){document.documentElement.setAttribute("data-theme",f)}function Y(){const f=document.createElement("button");f.className="theme-toggle",f.setAttribute("id","theme-toggle"),f.setAttribute("title","Toggle light & dark"),f.setAttribute("aria-label","Toggle theme");const t=`moon-mask-${Math.random().toString(36).substr(2,9)}`;f.innerHTML=`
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
    </svg>`;const e=F();return W(e),console.log("ThemeToggle initialized with theme:",e),f.addEventListener("click",i=>{i.preventDefault(),i.stopPropagation(),console.log("Theme toggle clicked");const o=document.documentElement.getAttribute("data-theme"),n=o==="dark"?"light":"dark";console.log("Switching theme from",o,"to",n),X(n),W(n)}),f}class Z{state={isActive:!1,currentTool:null,step:0,points:[],tempElement:null};onStateChange;onElementCreated;onTempElementUpdate;constructor(t,e,i){this.onStateChange=t,this.onElementCreated=e,this.onTempElementUpdate=i}startSpawning(t){this.state={isActive:!0,currentTool:t,step:0,points:[],tempElement:null},this.onStateChange(this.state)}handleClick(t,e){return!this.state.isActive||this.state.currentTool!=="line"?!1:this.state.step===0?(this.state.points.push({x:t,y:e}),this.state.step=1,this.onStateChange(this.state),!0):(this.completeCurrentSegment(t,e),!0)}handleMouseMove(t,e){if(!this.state.isActive||this.state.currentTool!=="line"||this.state.step===0)return!1;if(this.state.points.length>0){const i=[...this.state.points,{x:t,y:e}];if(i.length===2){const o={id:`temp_element_${Date.now()}`,name:"temp",type:"line",x:i[0].x,y:i[0].y,properties:{toX:i[1].x,toY:i[1].y,stroke:"#000000",strokeWidth:.4}};this.state.tempElement=o,this.onTempElementUpdate(o)}else{const o={id:`temp_element_${Date.now()}`,name:"temp",type:"polyline",x:i[0].x,y:i[0].y,properties:{points:i,stroke:"#000000",strokeWidth:.4}};this.state.tempElement=o,this.onTempElementUpdate(o)}}return!0}handleKeyDown(t){return!this.state.isActive||this.state.currentTool!=="line"?!1:t==="Enter"&&this.state.step>0?(this.completeLine(),!0):t==="Escape"?(this.cancelSpawning(),!0):!1}completeCurrentSegment(t,e){this.state.points.push({x:t,y:e}),this.updateTempPolyline(),this.onStateChange(this.state)}updateTempPolyline(){if(this.state.points.length<2){this.state.tempElement=null,this.onTempElementUpdate(null);return}const t=this.createTempPolyline();this.state.tempElement=t,this.onTempElementUpdate(t)}createTempPolyline(){return this.state.points.length===2?{id:`temp_element_${Date.now()}`,name:"temp",type:"line",x:this.state.points[0].x,y:this.state.points[0].y,properties:{toX:this.state.points[1].x,toY:this.state.points[1].y,stroke:"#000000",strokeWidth:.4}}:{id:`temp_element_${Date.now()}`,name:"temp",type:"polyline",x:this.state.points[0].x,y:this.state.points[0].y,properties:{points:this.state.points,stroke:"#000000",strokeWidth:.4}}}createPolylineElement(){return this.state.points.length===2?{id:`element_${Date.now()}`,name:"line 1",type:"line",x:this.state.points[0].x,y:this.state.points[0].y,properties:{toX:this.state.points[1].x,toY:this.state.points[1].y,stroke:"#000000",strokeWidth:.4}}:{id:`element_${Date.now()}`,name:"polyline 1",type:"polyline",x:this.state.points[0].x,y:this.state.points[0].y,properties:{points:[...this.state.points],stroke:"#000000",strokeWidth:.4}}}completeLine(){if(this.state.points.length>=2){const t=this.createPolylineElement();this.onElementCreated(t)}this.onTempElementUpdate(null),this.state={isActive:!1,currentTool:null,step:0,points:[],tempElement:null},this.onStateChange(this.state)}getGuidanceText(){if(!this.state.isActive||this.state.currentTool!=="line")return"";switch(this.state.step){case 0:return"Click to start the line";case 1:return"Click to add point, Enter to finish";default:return"Click to add point, Enter to finish"}}isActive(){return this.state.isActive}cancelSpawning(){this.onTempElementUpdate(null),this.state={isActive:!1,currentTool:null,step:0,points:[],tempElement:null},this.onStateChange(this.state)}}class j{lineSpawning;guidanceElement=null;onSpawningComplete=null;constructor(t,e,i){this.onSpawningComplete=i||null,this.lineSpawning=new Z(o=>this.handleStateChange(o),t,e),this.setupGuidanceWindow()}setupGuidanceWindow(){this.guidanceElement=document.createElement("div"),this.guidanceElement.id="spawning-guidance",this.guidanceElement.style.cssText=`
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
    `;const t=document.getElementById("tikz-canvas");t&&t.appendChild(this.guidanceElement)}startSpawning(t){switch(t){case"line":this.lineSpawning.startSpawning(t);break;default:return console.warn(`Spawning not implemented for tool: ${t}`),!1}return!0}handleClick(t,e){return this.lineSpawning.isActive()?this.lineSpawning.handleClick(t,e):!1}handleMouseMove(t,e){return this.lineSpawning.isActive()?this.lineSpawning.handleMouseMove(t,e):!1}handleKeyDown(t){return this.lineSpawning.isActive()?this.lineSpawning.handleKeyDown(t):!1}handleStateChange(t){this.guidanceElement&&(t.isActive?(this.guidanceElement.style.display="block",this.guidanceElement.textContent=this.getGuidanceText(t)):(this.guidanceElement.style.display="none",this.onSpawningComplete&&this.onSpawningComplete()))}getGuidanceText(t){if(!t.isActive)return"";switch(t.currentTool){case"line":switch(t.step){case 0:return"Click to start the line";case 1:return"Click to add point, Enter to finish";default:return"Click to add point, Enter to finish"}default:return""}}isActive(){return this.lineSpawning.isActive()}stopSpawning(){this.lineSpawning.cancelSpawning()}}let x;class N{stage;gridLayer;zeroLinesLayer;layer;selectedTool="select";elements=[];selectedElement=null;spawningManager;tempElement=null;elementCounters={};constructor(t){const e=document.getElementById(t);if(!e)throw console.error("Container not found:",t),new Error("Container not found");const i=e.offsetWidth||window.innerWidth,o=e.offsetHeight||window.innerHeight;if(console.log("Initializing stage with dimensions:",i,"x",o),!x)throw new Error("Konva not loaded");this.stage=new x.Stage({container:t,width:i,height:o}),this.gridLayer=new x.Layer,this.stage.add(this.gridLayer),this.zeroLinesLayer=new x.Layer,this.stage.add(this.zeroLinesLayer),this.createGrid(),this.layer=new x.Layer,this.stage.add(this.layer);const n=5.1;this.stage.scale({x:n,y:-n});const s=i/2,a=o/2;this.stage.position({x:s,y:a});let c=1.1,u=0;const g=()=>{const l=this.stage,r=l.scaleX(),v=l.width(),h=l.height(),y=l.x(),m=l.y(),w=10,k=500,L=-500,b=k*w,C=L*w,E=-y/r,T=-m/r,M=Math.max(C,Math.min(b-v/r,E)),P=Math.max(C,Math.min(b-h/r,T)),$=-M*r,B=-P*r;l.position({x:$,y:B})};this.stage.on("wheel",l=>{l.evt.preventDefault();const r=this.stage.scaleX(),v=this.stage.getPointerPosition();if(!v)return;const h={x:(v.x-this.stage.x())/r,y:(v.y-this.stage.y())/r};let y=l.evt.deltaY>0?-1:1;l.evt.ctrlKey&&(y=-y);const m=y>0?r*c:r/c,w=Math.max(1,Math.min(50,m));this.stage.scale({x:w,y:-w});const k={x:v.x-h.x*w,y:v.y-h.y*w};this.stage.position(k),g()}),this.stage.on("touchstart",l=>{if(l.evt.touches.length===2){l.evt.preventDefault();const r=l.evt.touches[0],v=l.evt.touches[1];u=Math.hypot(v.clientX-r.clientX,v.clientY-r.clientY)}}),this.stage.on("touchmove",l=>{if(l.evt.touches.length===2){l.evt.preventDefault();const r=l.evt.touches[0],v=l.evt.touches[1],h=Math.hypot(v.clientX-r.clientX,v.clientY-r.clientY);if(u>0){const y=h/u,m=this.stage.scaleX(),w=Math.max(.4,Math.min(50,m*y));this.stage.scale({x:w,y:-w}),u=h}}});let d=!1,p={x:0,y:0};this.stage.on("mousedown",l=>{const r=l.evt.button;(r===0||r===1)&&(l.evt.preventDefault(),d=!0,p=this.stage.getPointerPosition())}),this.stage.on("mousemove",()=>{if(!d)return;const l=this.stage.getPointerPosition();if(!l)return;const r=l.x-p.x,v=l.y-p.y,h={x:this.stage.x()+r,y:this.stage.y()+v};this.stage.position(h),g(),p=l}),this.stage.on("mouseup",()=>{d=!1}),this.stage.container().addEventListener("contextmenu",l=>{l.preventDefault()}),window.addEventListener("resize",()=>{const l=e.offsetWidth||window.innerWidth,r=e.offsetHeight||window.innerHeight;this.stage.width(l),this.stage.height(r),this.layer.draw()}),this.spawningManager=new j(l=>this.addElement(l),l=>this.setTempElement(l),()=>this.onSpawningComplete()),this.setupEventListeners(),this.render()}createGrid(){const e=document.documentElement.getAttribute("data-theme")==="dark"?"rgba(255, 255, 255, 0.08)":"rgba(0, 0, 0, 0.08)",i=10,o=5,n=500,s=-500,a=n*i,c=s*i;for(let u=c;u<=a;u+=o){const g=new x.Line({points:[u+.5,c,u+.5,a],stroke:e,strokeWidth:1,listening:!1,perfectDrawEnabled:!1,strokeScaleEnabled:!1});this.gridLayer.add(g)}for(let u=c;u<=a;u+=o){const g=new x.Line({points:[c,u+.5,a,u+.5],stroke:e,strokeWidth:1,listening:!1,perfectDrawEnabled:!1,strokeScaleEnabled:!1});this.gridLayer.add(g)}this.gridLayer.draw(),this.createZeroLines()}createZeroLines(){const e=document.documentElement.getAttribute("data-theme")==="dark"?"rgba(0, 0, 0, 0.2)":"rgba(0, 0, 0, 0.15)",i=10,o=500,n=-500,s=o*i,a=n*i,c=new x.Line({points:[.5,a,.5,s],stroke:e,strokeWidth:1,listening:!1,perfectDrawEnabled:!1,strokeScaleEnabled:!1});this.zeroLinesLayer.add(c);const u=new x.Line({points:[a,.5,s,.5],stroke:e,strokeWidth:1,listening:!1,perfectDrawEnabled:!1,strokeScaleEnabled:!1});this.zeroLinesLayer.add(u),this.zeroLinesLayer.draw()}setupEventListeners(){this.setupToolSelection(),this.stage.on("click",t=>{const e=this.stage.getPointerPosition();if(!e)return;const i=this.stage.scaleX(),o=(e.x-this.stage.x())/i,n=-(e.y-this.stage.y())/i;this.spawningManager.handleClick(o,n)||(this.selectedTool==="select"?this.handleSelect(t):this.handleCreate())}),this.stage.on("mousemove",()=>{this.updateCursorCoords();const t=document.getElementById("cursor-coords");t&&(t.style.display="block");const e=this.stage.getPointerPosition();if(e){const i=this.stage.scaleX(),o=(e.x-this.stage.x())/i,n=-(e.y-this.stage.y())/i;this.spawningManager.handleMouseMove(o,n)}}),this.stage.on("mouseleave",()=>{const t=document.getElementById("cursor-coords");t&&(t.style.display="none")}),document.addEventListener("keydown",t=>{this.spawningManager.handleKeyDown(t.key)&&t.preventDefault()}),document.getElementById("compile-btn")?.addEventListener("click",()=>{this.compileToTikZ()})}resetView(){const e=this.stage.width(),i=this.stage.height(),o=e/2,n=i/2;this.stage.scale({x:5.1,y:-5.1}),this.stage.position({x:o,y:n}),this.gridLayer.draw(),this.layer.draw()}toggleGrid(){const t=this.gridLayer.visible();this.gridLayer.visible(!t),this.gridLayer.draw();const e=document.getElementById("toggle-grid-option");e&&(e.textContent=t?"Turn grid on":"Turn grid off")}toggleZeroLines(){const t=this.zeroLinesLayer.visible();this.zeroLinesLayer.visible(!t),this.zeroLinesLayer.draw();const e=document.getElementById("toggle-zero-lines-option");e&&(e.textContent=t?"Turn 0-lines on":"Turn 0-lines off")}updateCursorCoords(){const t=this.stage.getPointerPosition();if(!t)return;const e=this.stage.scaleX(),i=(t.x-this.stage.x())/e,o=-(t.y-this.stage.y())/e,n=10,s=i/n,a=o/n,c=document.getElementById("cursor-coords");c&&(c.textContent=`(${s.toFixed(1)}, ${a.toFixed(1)}) cm`)}generateElementName(t){return this.elementCounters[t]||(this.elementCounters[t]=0),this.elementCounters[t]++,`${t} ${this.elementCounters[t]}`}addElement(t){t.name=this.generateElementName(t.type),this.elements.push(t),this.render()}setTempElement(t){this.tempElement=t,this.render()}onSpawningComplete(){this.selectedTool="select",document.querySelectorAll(".tool-button").forEach(e=>e.classList.remove("active"));const t=document.querySelector('.tool-button[data-tool="select"]');t&&t.classList.add("active")}handleSelect(t){const e=t.target;if(e===this.stage||e===this.layer){this.selectedElement=null,this.updateSidebar();return}this.selectedElement=this.elements.find(i=>i.id===e.id())||null,this.updateSidebar()}handleCreate(){const t=this.stage.getPointerPosition();if(!t)return;const e=this.stage.scaleX(),i=(t.x-this.stage.x())/e,o=-(t.y-this.stage.y())/e,n=this.createElement(i,o);n&&(this.elements.push(n),this.render())}createElement(t,e){const i=`element_${Date.now()}`,o=this.generateElementName(this.selectedTool);switch(this.selectedTool){case"line":return{id:i,name:o,type:"line",x:t,y:e,properties:{toX:t+50,toY:e+50,stroke:"#d4d4d4",strokeWidth:.4}};case"rect":return{id:i,name:o,type:"rect",x:t,y:e,properties:{width:80,height:50,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"square":return{id:i,name:o,type:"rect",x:t,y:e,properties:{width:60,height:60,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"circle":return{id:i,name:o,type:"circle",x:t,y:e,properties:{radius:30,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"ellipse":return{id:i,name:o,type:"ellipse",x:t,y:e,properties:{radiusX:40,radiusY:25,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"polygon":return{id:i,name:o,type:"polygon",x:t,y:e,properties:{sides:6,radius:30,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"text":return{id:i,name:o,type:"text",x:t,y:e,properties:{text:"Text",fontSize:20,fill:"#d4d4d4"}};case"node":return{id:i,name:o,type:"node",x:t,y:e,properties:{text:"Node",radius:20,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"edge":return{id:i,name:o,type:"edge",x:t,y:e,properties:{toX:t+60,toY:e+40,stroke:"#d4d4d4",strokeWidth:2,arrow:!0}};case"tree":return{id:i,name:o,type:"tree",x:t,y:e,properties:{levels:3,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"matrix":return{id:i,name:o,type:"matrix",x:t,y:e,properties:{rows:3,cols:3,fill:"#098842",stroke:"#065b2d",strokeWidth:2}};case"selfloop":return{id:i,name:o,type:"selfloop",x:t,y:e,properties:{radius:25,stroke:"#d4d4d4",strokeWidth:2}};case"axis2d":return{id:i,name:o,type:"axis2d",x:t,y:e,properties:{width:100,height:80,stroke:"#d4d4d4",strokeWidth:1}};case"axis3d":return{id:i,name:o,type:"axis3d",x:t,y:e,properties:{width:100,height:80,stroke:"#d4d4d4",strokeWidth:1}};case"grid":return{id:i,name:o,type:"grid",x:t,y:e,properties:{width:100,height:80,stroke:"#d4d4d4",strokeWidth:1}};case"brace":return{id:i,name:o,type:"brace",x:t,y:e,properties:{width:60,height:40,stroke:"#d4d4d4",strokeWidth:2}};default:return null}}render(){if(this.layer.destroyChildren(),this.elements.forEach(t=>{const e=this.createShapeFromElement(t);e&&this.layer.add(e)}),this.tempElement){const t=this.createShapeFromElement(this.tempElement);t&&this.layer.add(t)}this.layer.draw(),this.updateTikZCode()}createShapeFromElement(t){let e;switch(t.type){case"circle":e=new x.Circle({id:t.id,x:t.x,y:t.y,radius:t.properties.radius,fill:t.properties.fill,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"rect":e=new x.Rect({id:t.id,x:t.x,y:t.y,width:t.properties.width,height:t.properties.height,fill:t.properties.fill,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"line":const i=this.getLinePoints(t.properties,t);e=new x.Line({id:t.id,points:i,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,opacity:t.properties.opacity||1,dash:this.getDashPattern(t.properties),draggable:!0,lineJoin:t.properties.roundedCorners>0?"round":"miter",lineCap:"butt"}),this.addArrowTips(e,t.properties),t.properties.textLabel&&this.addTextLabel(e,t.properties),e.on("dragmove",()=>{const c=e.x()-t.x,u=e.y()-t.y;t.x=e.x(),t.y=e.y(),t.properties.toX+=c,t.properties.toY+=u,e.points([t.x,t.y,t.properties.toX,t.properties.toY]),this.updateTikZCode()});break;case"polyline":let o=[];t.properties.points.forEach(c=>{o.push(c.x,c.y)}),t.properties.roundedCorners>0&&(o=this.applyRoundedCornersToPolyline(o,t.properties.roundedCorners)),e=new x.Line({id:t.id,points:o,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,opacity:t.properties.opacity||1,dash:this.getDashPattern(t.properties),draggable:!0,lineJoin:"butt",lineCap:"butt"}),this.addArrowTips(e,t.properties),e.on("dragmove",()=>{const c=e.x()-t.x,u=e.y()-t.y;t.x=e.x(),t.y=e.y(),t.properties.points.forEach(d=>{d.x+=c,d.y+=u});const g=[];t.properties.points.forEach(d=>{g.push(d.x,d.y)}),e.points(g),this.updateTikZCode()});break;case"text":e=new x.Text({id:t.id,x:t.x,y:t.y,text:t.properties.text,fontSize:t.properties.fontSize,fill:t.properties.fill,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"ellipse":e=new x.Ellipse({id:t.id,x:t.x,y:t.y,radiusX:t.properties.radiusX,radiusY:t.properties.radiusY,fill:t.properties.fill,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"polygon":const n=t.properties.sides||6,s=t.properties.radius||30,a=[];for(let c=0;c<n;c++){const u=c*2*Math.PI/n;a.push(Math.cos(u)*s),a.push(Math.sin(u)*s)}e=new x.Line({id:t.id,x:t.x,y:t.y,points:a,closed:!0,fill:t.properties.fill,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"node":e=new x.Circle({id:t.id,x:t.x,y:t.y,radius:t.properties.radius,fill:t.properties.fill,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"edge":e=new x.Line({id:t.id,points:[t.x,t.y,t.properties.toX,t.properties.toY],stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{const c=e.x()-t.x,u=e.y()-t.y;t.x=e.x(),t.y=e.y(),t.properties.toX+=c,t.properties.toY+=u,e.points([t.x,t.y,t.properties.toX,t.properties.toY]),this.updateTikZCode()});break;case"tree":e=new x.Rect({id:t.id,x:t.x,y:t.y,width:40,height:60,fill:t.properties.fill,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"matrix":e=new x.Rect({id:t.id,x:t.x,y:t.y,width:80,height:60,fill:t.properties.fill,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"selfloop":e=new x.Circle({id:t.id,x:t.x,y:t.y,radius:t.properties.radius,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,fill:"transparent",draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"axis2d":case"axis3d":case"grid":e=new x.Rect({id:t.id,x:t.x,y:t.y,width:t.properties.width,height:t.properties.height,stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,fill:"transparent",draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break;case"brace":e=new x.Line({id:t.id,x:t.x,y:t.y,points:[0,0,0,t.properties.height,10,t.properties.height-10,20,t.properties.height],stroke:t.properties.stroke,strokeWidth:t.properties.strokeWidth,draggable:!0}),e.on("dragmove",()=>{t.x=e.x(),t.y=e.y(),this.updateTikZCode()});break}return e}updateSidebar(){document.querySelector(".sidebar")&&(this.selectedElement?this.showEditMenu():this.showCreateMenu())}showCreateMenu(){const t=document.querySelector(".sidebar");t&&(t.innerHTML=`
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
    `,this.setupToolSelection())}setupToolSelection(){document.querySelectorAll(".tool-button").forEach(t=>{t.addEventListener("click",()=>{document.querySelectorAll(".tool-button").forEach(e=>e.classList.remove("active")),t.classList.add("active"),this.selectedTool=t.getAttribute("data-tool")||"select",this.selectedTool==="line"&&this.spawningManager.startSpawning("line")})})}showEditMenu(){const t=document.querySelector(".sidebar");!t||!this.selectedElement||(t.innerHTML=this.generateEditMenu(this.selectedElement),this.setupEditMenuEventListeners())}generateEditMenu(t){const e=t.type;let i=`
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
    `;return e==="line"||e==="polyline"?i+=this.generateLineEditMenu(t):i+=this.generateGenericEditMenu(t),i}generateLineEditMenu(t){const e=t.properties,i=t.type==="line";return`
      <!-- Line Properties -->
      <div class="sidebar-section">
        <!-- Line Width and Color Row -->
        <div class="property-row">
          <div class="property-group" style="flex: 2.5;">
            <label class="property-label">Line Width</label>
            <div style="display: flex; gap: 4px;">
              <div class="custom-dropdown" id="stroke-width-dropdown" style="flex: 2;">
                <button type="button" class="custom-dropdown-button" id="stroke-width-button">
                  <span id="stroke-width-display">${this.getStrokeWidthDisplayText(e.strokeWidth)}</span>
                  <svg class="custom-dropdown-arrow" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6,9 12,15 18,9"></polyline>
                  </svg>
                </button>
                <div class="custom-dropdown-menu">
                  <div class="custom-dropdown-option" data-value="0.1" ${e.strokeWidth===.1?'class="custom-dropdown-option selected"':""}>Very thin</div>
                  <div class="custom-dropdown-option" data-value="0.2" ${e.strokeWidth===.2?'class="custom-dropdown-option selected"':""}>Thin</div>
                  <div class="custom-dropdown-option" data-value="0.4" ${e.strokeWidth===.4?'class="custom-dropdown-option selected"':""}>Default</div>
                  <div class="custom-dropdown-option" data-value="0.6" ${e.strokeWidth===.6?'class="custom-dropdown-option selected"':""}>Semi-thick</div>
                  <div class="custom-dropdown-option" data-value="0.8" ${e.strokeWidth===.8?'class="custom-dropdown-option selected"':""}>Thick</div>
                  <div class="custom-dropdown-option" data-value="1.2" ${e.strokeWidth===1.2?'class="custom-dropdown-option selected"':""}>Very thick</div>
                  <div class="custom-dropdown-option" data-value="1.6" ${e.strokeWidth===1.6?'class="custom-dropdown-option selected"':""}>Ultra thick</div>
                </div>
              </div>
              <input type="number" class="property-input" data-property="strokeWidth" value="${(e.strokeWidth||.4).toString().replace(",",".")}" min="0.1" max="20" step="0.1" style="flex: 1;">
            </div>
          </div>
          <div class="property-group" style="flex: 1;">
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
            <div class="custom-dropdown" id="line-style-dropdown">
              <button type="button" class="custom-dropdown-button" id="line-style-button">
                <span id="line-style-display">${this.getLineStyleDisplayText(e.lineStyle)}</span>
                <svg class="custom-dropdown-arrow" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6,9 12,15 18,9"></polyline>
                </svg>
              </button>
              <div class="custom-dropdown-menu">
                <div class="custom-dropdown-option" data-value="solid" ${e.lineStyle==="solid"?'class="custom-dropdown-option selected"':""}>Solid</div>
                <div class="custom-dropdown-option" data-value="dashed" ${e.lineStyle==="dashed"?'class="custom-dropdown-option selected"':""}>Dashed</div>
                <div class="custom-dropdown-option" data-value="dotted" ${e.lineStyle==="dotted"?'class="custom-dropdown-option selected"':""}>Dotted</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Dash Pattern (shown when dashed/dotted) -->
        <div class="property-group" id="dash-pattern-group" style="display: ${e.lineStyle==="dashed"||e.lineStyle==="dotted"?"block":"none"};">
          <div class="property-row">
            <div class="property-group">
              <label class="property-label">Dash On</label>
              <input type="number" class="property-input" data-property="dashOn" value="${(e.dashOn||(e.lineStyle==="dashed"?1:e.strokeWidth||.4)).toString().replace(",",".")}" min="1" step="1" ${e.lineStyle==="dotted"?"readonly":""}>
            </div>
            <div class="property-group">
              <label class="property-label">Dash Off</label>
              <input type="number" class="property-input" data-property="dashOff" value="${(e.dashOff||(e.lineStyle==="dashed"?1:e.strokeWidth||.4)).toString().replace(",",".")}" min="1" step="1" ${e.lineStyle==="dotted"?"readonly":""}>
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
                <div class="custom-dropdown" id="arrow-left-type-dropdown">
                  <button type="button" class="custom-dropdown-button" id="arrow-left-type-button">
                    <span id="arrow-left-type-display">${this.getArrowTypeDisplayText(e.arrowLeftType)}</span>
                    <svg class="custom-dropdown-arrow" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="6,9 12,15 18,9"></polyline>
                    </svg>
                  </button>
                  <div class="custom-dropdown-menu">
                    <div class="custom-dropdown-option" data-value="stealth" ${e.arrowLeftType==="stealth"?'class="custom-dropdown-option selected"':""}>Stealth</div>
                    <div class="custom-dropdown-option" data-value="latex" ${e.arrowLeftType==="latex"?'class="custom-dropdown-option selected"':""}>Latex</div>
                    <div class="custom-dropdown-option" data-value="to" ${e.arrowLeftType==="to"?'class="custom-dropdown-option selected"':""}>To</div>
                    <div class="custom-dropdown-option" data-value="triangle" ${e.arrowLeftType==="triangle"?'class="custom-dropdown-option selected"':""}>Triangle</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="arrow-button-group">
              <button class="arrow-button ${e.arrowRight?"active":""}" data-arrow="right" id="arrow-right-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
              <div class="arrow-dropdown" id="arrow-right-dropdown" style="display: ${e.arrowRight?"block":"none"};">
                <div class="custom-dropdown" id="arrow-right-type-dropdown">
                  <button type="button" class="custom-dropdown-button" id="arrow-right-type-button">
                    <span id="arrow-right-type-display">${this.getArrowTypeDisplayText(e.arrowRightType)}</span>
                    <svg class="custom-dropdown-arrow" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="6,9 12,15 18,9"></polyline>
                    </svg>
                  </button>
                  <div class="custom-dropdown-menu">
                    <div class="custom-dropdown-option" data-value="stealth" ${e.arrowRightType==="stealth"?'class="custom-dropdown-option selected"':""}>Stealth</div>
                    <div class="custom-dropdown-option" data-value="latex" ${e.arrowRightType==="latex"?'class="custom-dropdown-option selected"':""}>Latex</div>
                    <div class="custom-dropdown-option" data-value="to" ${e.arrowRightType==="to"?'class="custom-dropdown-option selected"':""}>To</div>
                    <div class="custom-dropdown-option" data-value="triangle" ${e.arrowRightType==="triangle"?'class="custom-dropdown-option selected"':""}>Triangle</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Bend/Rounded Corners and Decorations Row -->
        <div class="property-row">
          <div class="property-group">
            ${i?`
            <label class="property-label">Bend</label>
            <div style="display: flex; gap: 4px;">
              <div class="custom-dropdown" id="bend-direction-dropdown" style="flex: 1;">
                <button type="button" class="custom-dropdown-button" id="bend-direction-button">
                  <span id="bend-direction-display">${this.getBendDirectionDisplayText(e.bendDirection)}</span>
                  <svg class="custom-dropdown-arrow" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6,9 12,15 18,9"></polyline>
                  </svg>
                </button>
                <div class="custom-dropdown-menu">
                  <div class="custom-dropdown-option" data-value="left" ${e.bendDirection==="left"?'class="custom-dropdown-option selected"':""}>Left</div>
                  <div class="custom-dropdown-option" data-value="right" ${e.bendDirection==="right"?'class="custom-dropdown-option selected"':""}>Right</div>
                </div>
              </div>
              <input type="number" class="property-input" data-property="bendAmount" value="${(e.bendAmount||0).toString().replace(",",".")}" min="0" max="50" step="0.1" style="flex: 1;">
            </div>
            `:`
            <label class="property-label">Rounded Corners</label>
            <input type="number" class="property-input" data-property="roundedCorners" value="${(e.roundedCorners||0).toString().replace(",",".")}" min="0" max="10" step="0.1">
            `}
          </div>
          <div class="property-group">
            <label class="property-label">Decorations</label>
            <div class="custom-dropdown" id="decorations-dropdown">
              <button type="button" class="custom-dropdown-button" id="decorations-button">
                <span id="decorations-display">${this.getDecorationsDisplayText(e.decorations)}</span>
                <svg class="custom-dropdown-arrow" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6,9 12,15 18,9"></polyline>
                </svg>
              </button>
              <div class="custom-dropdown-menu">
                <div class="custom-dropdown-option" data-value="none" ${e.decorations==="none"?'class="custom-dropdown-option selected"':""}>None</div>
                <div class="custom-dropdown-option" data-value="snake" ${e.decorations==="snake"?'class="custom-dropdown-option selected"':""}>Snake</div>
              </div>
            </div>
          </div>
        </div>

        ${i?`
        <!-- Text Label (only for line elements) -->
        <div class="property-group">
          <label class="property-label">Text Label</label>
          <input type="text" class="property-input" data-property="textLabel" value="${e.textLabel||""}" placeholder="Enter label text" id="text-label-input">
        </div>

        <!-- Text Options (shown when text is entered) -->
        <div class="property-group" id="text-options-group" style="display: ${e.textLabel?"block":"none"};">
          <div class="property-row">
            <div class="property-group">
              <label class="property-label">Font Size</label>
              <input type="number" class="property-input" data-property="textFontSize" value="${(e.textFontSize||1).toString().replace(",",".")}" min="0.1" max="5" step="0.1">
            </div>
            <div class="property-group">
              <label class="property-label">Rotation</label>
              <input type="number" class="property-input" data-property="textRotation" value="${(e.textRotation||0).toFixed(2).replace(",",".")}" min="-180" max="180" step="0.01">
            </div>
          </div>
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
            <div class="custom-dropdown" id="text-position-dropdown">
              <button type="button" class="custom-dropdown-button" id="text-position-button">
                <span id="text-position-display">${this.getTextPositionDisplayText(e.textPosition)}</span>
                <svg class="custom-dropdown-arrow" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6,9 12,15 18,9"></polyline>
                </svg>
              </button>
              <div class="custom-dropdown-menu">
                <div class="custom-dropdown-option" data-value="center" ${e.textPosition==="center"?'class="custom-dropdown-option selected"':""}>Center</div>
                <div class="custom-dropdown-option" data-value="above" ${e.textPosition==="above"?'class="custom-dropdown-option selected"':""}>Above</div>
                <div class="custom-dropdown-option" data-value="below" ${e.textPosition==="below"?'class="custom-dropdown-option selected"':""}>Below</div>
                <div class="custom-dropdown-option" data-value="left" ${e.textPosition==="left"?'class="custom-dropdown-option selected"':""}>Left</div>
                <div class="custom-dropdown-option" data-value="right" ${e.textPosition==="right"?'class="custom-dropdown-option selected"':""}>Right</div>
              </div>
            </div>
          </div>
          <div class="property-group">
            <label class="property-label">Text Style</label>
            <div class="style-buttons-container">
              <button type="button" class="style-button ${e.textBold?"active":""}" data-property="textBold" data-toggle="checkbox">
                <strong>B</strong>
              </button>
              <button type="button" class="style-button ${e.textItalic?"active":""}" data-property="textItalic" data-toggle="checkbox">
                <em>I</em>
              </button>
              <button type="button" class="style-button ${e.textSansSerif?"active":""}" data-property="textSansSerif" data-toggle="checkbox">
                <span style="font-family: Arial, sans-serif;">S</span>
              </button>
            </div>
          </div>
        </div>
        `:""}
      </div>
    `}generateGenericEditMenu(t){const e=t.properties;let i='<div class="sidebar-section"><div class="sidebar-section-title">Properties</div>';return Object.keys(e).forEach(o=>{const n=o.charAt(0).toUpperCase()+o.slice(1),s=e[o];o==="fill"||o==="stroke"?i+=`
          <div class="property-group">
            <label class="property-label">${n}</label>
            <input type="color" class="property-input" data-property="${o}" value="${s}">
          </div>
        `:i+=`
          <div class="property-group">
            <label class="property-label">${n}</label>
            <input type="${typeof s=="number"?"number":"text"}" class="property-input" data-property="${o}" value="${s}">
          </div>
        `}),i+="</div>",i}setupEditMenuEventListeners(){if(!this.selectedElement)return;this.setupElementNameEditing(),document.querySelectorAll(".property-input").forEach(d=>{d.addEventListener("input",p=>{const l=p.target.getAttribute("data-property");let r;if(p.target.type==="checkbox")r=p.target.checked;else if(p.target.type==="number"){const v=p.target.value.replace(",",".");r=parseFloat(v)}else r=p.target.value;this.selectedElement&&(this.selectedElement.properties[l]=r,this.render())})}),this.setupCustomDropdown("stroke-width-dropdown","strokeWidth");const t=document.getElementById("line-style-dropdown");if(t){const d=t.querySelector(".custom-dropdown-button"),p=t.querySelector("span"),l=t.querySelectorAll(".custom-dropdown-option");d.addEventListener("click",r=>{r.stopPropagation(),t.classList.toggle("open")}),document.addEventListener("click",r=>{t.contains(r.target)||t.classList.remove("open")}),l.forEach(r=>{r.addEventListener("click",v=>{v.stopPropagation();const h=r.getAttribute("data-value");if(this.selectedElement&&h){this.selectedElement.properties.lineStyle=h,p.textContent=this.getLineStyleDisplayText(h);const y=document.getElementById("dash-pattern-group");if(y&&(y.style.display=h==="dashed"||h==="dotted"?"block":"none"),h==="dashed")this.selectedElement.properties.dashOn=1,this.selectedElement.properties.dashOff=1;else if(h==="dotted"){const m=this.selectedElement.properties.strokeWidth||.4;this.selectedElement.properties.dashOn=m,this.selectedElement.properties.dashOff=m}l.forEach(m=>m.classList.remove("selected")),r.classList.add("selected"),t.classList.remove("open"),this.render()}})})}const e=document.getElementById("bend-direction-dropdown");if(e){const d=e.querySelector(".custom-dropdown-button"),p=e.querySelector("span"),l=e.querySelectorAll(".custom-dropdown-option");d.addEventListener("click",r=>{r.stopPropagation(),e.classList.toggle("open")}),document.addEventListener("click",r=>{e.contains(r.target)||e.classList.remove("open")}),l.forEach(r=>{r.addEventListener("click",v=>{v.stopPropagation();const h=r.getAttribute("data-value");this.selectedElement&&h&&(this.selectedElement.properties.bendDirection=h,p.textContent=this.getBendDirectionDisplayText(h),l.forEach(y=>y.classList.remove("selected")),r.classList.add("selected"),e.classList.remove("open"),this.render())})})}const i=document.getElementById("decorations-dropdown");if(i){const d=i.querySelector(".custom-dropdown-button"),p=i.querySelector("span"),l=i.querySelectorAll(".custom-dropdown-option");d.addEventListener("click",r=>{r.stopPropagation(),i.classList.toggle("open")}),document.addEventListener("click",r=>{i.contains(r.target)||i.classList.remove("open")}),l.forEach(r=>{r.addEventListener("click",v=>{v.stopPropagation();const h=r.getAttribute("data-value");this.selectedElement&&h&&(this.selectedElement.properties.decorations=h,p.textContent=this.getDecorationsDisplayText(h),l.forEach(y=>y.classList.remove("selected")),r.classList.add("selected"),i.classList.remove("open"),this.render())})})}const o=document.getElementById("text-position-dropdown");if(o){const d=o.querySelector(".custom-dropdown-button"),p=o.querySelector("span"),l=o.querySelectorAll(".custom-dropdown-option");d.addEventListener("click",r=>{r.stopPropagation(),o.classList.toggle("open")}),document.addEventListener("click",r=>{o.contains(r.target)||o.classList.remove("open")}),l.forEach(r=>{r.addEventListener("click",v=>{v.stopPropagation();const h=r.getAttribute("data-value");this.selectedElement&&h&&(this.selectedElement.properties.textPosition=h,p.textContent=this.getTextPositionDisplayText(h),l.forEach(y=>y.classList.remove("selected")),r.classList.add("selected"),o.classList.remove("open"),this.render())})})}const n=document.getElementById("arrow-left-type-dropdown");if(n){const d=n.querySelector(".custom-dropdown-button"),p=n.querySelector("span"),l=n.querySelectorAll(".custom-dropdown-option");d.addEventListener("click",r=>{r.stopPropagation(),n.classList.toggle("open")}),document.addEventListener("click",r=>{n.contains(r.target)||n.classList.remove("open")}),l.forEach(r=>{r.addEventListener("click",v=>{v.stopPropagation();const h=r.getAttribute("data-value");this.selectedElement&&h&&(this.selectedElement.properties.arrowLeftType=h,p.textContent=this.getArrowTypeDisplayText(h),l.forEach(y=>y.classList.remove("selected")),r.classList.add("selected"),n.classList.remove("open"),this.render())})})}const s=document.getElementById("arrow-right-type-dropdown");if(s){const d=s.querySelector(".custom-dropdown-button"),p=s.querySelector("span"),l=s.querySelectorAll(".custom-dropdown-option");d.addEventListener("click",r=>{r.stopPropagation(),s.classList.toggle("open")}),document.addEventListener("click",r=>{s.contains(r.target)||s.classList.remove("open")}),l.forEach(r=>{r.addEventListener("click",v=>{v.stopPropagation();const h=r.getAttribute("data-value");this.selectedElement&&h&&(this.selectedElement.properties.arrowRightType=h,p.textContent=this.getArrowTypeDisplayText(h),l.forEach(y=>y.classList.remove("selected")),r.classList.add("selected"),s.classList.remove("open"),this.render())})})}const a=document.querySelector('input[data-property="strokeWidth"]');a&&a.addEventListener("input",d=>{if(this.selectedElement){const p=parseFloat(d.target.value.replace(",","."));this.selectedElement.properties.strokeWidth=p;const l=document.getElementById("stroke-width-dropdown");if(l){const r=l.querySelector("span"),v=l.querySelectorAll(".custom-dropdown-option");if(r.textContent=this.getStrokeWidthDisplayText(p),v.forEach(y=>y.classList.remove("selected")),["0.1","0.2","0.4","0.6","0.8","1.2","1.6"].includes(p.toString())){const y=l.querySelector(`[data-value="${p}"]`);y&&y.classList.add("selected")}}this.selectedElement.properties.lineStyle==="dotted"&&(this.selectedElement.properties.dashOn=p,this.selectedElement.properties.dashOff=p),this.render()}});const c=document.getElementById("arrow-left-btn"),u=document.getElementById("arrow-right-btn");c&&c.addEventListener("click",()=>{const d=c.classList.contains("active"),p=document.getElementById("arrow-left-dropdown");d?(c.classList.remove("active"),p&&(p.style.display="none"),this.selectedElement&&(this.selectedElement.properties.arrowLeft=!1)):(c.classList.add("active"),p&&(p.style.display="block"),this.selectedElement&&(this.selectedElement.properties.arrowLeft=!0)),this.render()}),u&&u.addEventListener("click",()=>{const d=u.classList.contains("active"),p=document.getElementById("arrow-right-dropdown");d?(u.classList.remove("active"),p&&(p.style.display="none"),this.selectedElement&&(this.selectedElement.properties.arrowRight=!1)):(u.classList.add("active"),p&&(p.style.display="block"),this.selectedElement&&(this.selectedElement.properties.arrowRight=!0)),this.render()});const g=document.getElementById("text-label-input");g&&g.addEventListener("input",d=>{const p=document.getElementById("text-options-group");if(p&&(p.style.display=d.target.value.trim()?"block":"none"),this.selectedElement&&d.target.value.trim()&&!this.selectedElement.properties.textRotation){const l=this.selectedElement.properties;if(l.toX!==void 0&&l.toY!==void 0){const r=l.toX-this.selectedElement.x,v=l.toY-this.selectedElement.y,h=Math.atan2(v,r)*(180/Math.PI);l.textRotation=h,l.textFontSize=l.textFontSize||1;const y=document.querySelector('input[data-property="textRotation"]');y&&(y.value=h.toFixed(1));const m=document.querySelector('input[data-property="textFontSize"]');m&&(m.value="1")}}}),document.querySelectorAll('.style-button[data-toggle="checkbox"]').forEach(d=>{d.addEventListener("click",p=>{p.preventDefault();const l=d.getAttribute("data-property"),r=d.classList.contains("active");this.selectedElement&&l&&(this.selectedElement.properties[l]=!r,r?d.classList.remove("active"):d.classList.add("active"),this.render())})})}setupElementNameEditing(){const t=document.getElementById("element-name-display"),e=document.getElementById("edit-name-btn"),i=document.getElementById("element-name-input");if(!t||!e||!i)return;function o(){t.style.display="none",e.style.display="none",i.style.display="block",i.value=t.textContent||"",i.focus(),i.select()}const n=()=>{const s=i.value.trim()||this.selectedElement?.type+" 1";t.textContent=s,t.style.display="inline",e.style.display="block",i.style.display="none",this.selectedElement&&(this.selectedElement.name=s)};t.addEventListener("click",o.bind(this)),e.addEventListener("click",s=>{s.stopPropagation(),o.bind(this)()}),i.addEventListener("blur",n),i.addEventListener("keydown",s=>{s.key==="Enter"?(s.preventDefault(),i.blur()):s.key==="Escape"&&i.blur()})}getArrowTypeDisplayText(t){return{stealth:"Stealth",latex:"Latex",to:"To",triangle:"Triangle"}[t]||"Stealth"}getBendDirectionDisplayText(t){return{left:"Left",right:"Right"}[t]||"Left"}getDecorationsDisplayText(t){return{none:"None",snake:"Snake"}[t]||"None"}getTextPositionDisplayText(t){return{center:"Center",above:"Above",below:"Below",left:"Left",right:"Right"}[t]||"Center"}getLineStyleDisplayText(t){return{solid:"Solid",dashed:"Dashed",dotted:"Dotted"}[t]||"Solid"}getStrokeWidthDisplayText(t){return{.1:"Very thin",.2:"Thin",.4:"Default",.6:"Semi-thick",.8:"Thick",1.2:"Very thick",1.6:"Ultra thick"}[t]||"Custom"}setupCustomDropdown(t,e){const i=document.getElementById(t);if(!i)return;const o=i.querySelector(".custom-dropdown-button"),n=i.querySelector("span"),s=i.querySelectorAll(".custom-dropdown-option");o.addEventListener("click",a=>{a.stopPropagation(),i.classList.toggle("open")}),document.addEventListener("click",a=>{i.contains(a.target)||i.classList.remove("open")}),s.forEach(a=>{a.addEventListener("click",c=>{c.stopPropagation();const u=parseFloat(a.getAttribute("data-value")||"0");if(this.selectedElement){this.selectedElement.properties[e]=u,n.textContent=this.getStrokeWidthDisplayText(u);const g=document.querySelector(`input[data-property="${e}"]`);g&&(g.value=u.toString()),s.forEach(d=>d.classList.remove("selected")),a.classList.add("selected"),this.selectedElement.properties.lineStyle==="dotted"&&(this.selectedElement.properties.dashOn=u,this.selectedElement.properties.dashOff=u),i.classList.remove("open"),this.render()}})})}getTikZLineWidth(t){return{.1:"very thin",.2:"thin",.4:"default",.6:"semi-thick",.8:"thick",1.2:"very thick",1.6:"ultra thick"}[t]||`${t}pt`}updateTikZCode(){let e=`\\begin{tikzpicture}
`;this.elements.forEach(o=>{const n=o.x/10,s=o.y/10;switch(o.type){case"circle":const a=o.properties.radius/10;e+=`\\filldraw[fill=${o.properties.fill}, draw=${o.properties.stroke}, line width=${this.getTikZLineWidth(o.properties.strokeWidth)}] `,e+=`(${n.toFixed(2)},${s.toFixed(2)}) circle [radius=${a.toFixed(2)}];
`;break;case"rect":const c=o.properties.width/10,u=o.properties.height/10;e+=`\\filldraw[fill=${o.properties.fill}, draw=${o.properties.stroke}, line width=${this.getTikZLineWidth(o.properties.strokeWidth)}] `,e+=`(${n.toFixed(2)},${s.toFixed(2)}) rectangle `,e+=`(${(n+c).toFixed(2)},${(s+u).toFixed(2)});
`;break;case"line":const g=o.properties.toX/10,d=o.properties.toY/10;if(o.properties.bendAmount>0){const l=o.properties.bendDirection||"left",r=o.properties.bendAmount/10;e+=`\\draw[${o.properties.stroke}, line width=${this.getTikZLineWidth(o.properties.strokeWidth)}] `,e+=`(${n.toFixed(2)},${s.toFixed(2)}) to[bend ${l}=${r.toFixed(2)}] `,e+=`(${g.toFixed(2)},${d.toFixed(2)});
`}else e+=`\\draw[${o.properties.stroke}, line width=${this.getTikZLineWidth(o.properties.strokeWidth)}] `,e+=`(${n.toFixed(2)},${s.toFixed(2)}) -- `,e+=`(${g.toFixed(2)},${d.toFixed(2)});
`;if(o.properties.textLabel){const l=(n+g)/2,r=(s+d)/2;let v=l,h=r;const y=g-n,m=d-s,w=Math.sqrt(y*y+m*m),k=-m/w,L=y/w,b=.5;switch(o.properties.textPosition||"center"){case"center":v=l,h=r;break;case"above":v=l+k*b,h=r+L*b;break;case"below":v=l-k*b,h=r-L*b;break;case"left":v=n+k*b,h=s+L*b;break;case"right":v=g+k*b,h=d+L*b;break}v+=(o.properties.textXOffset||0)/10,h+=(o.properties.textYOffset||0)/10;const C=[],E=[];o.properties.textFontSize&&o.properties.textFontSize!==1&&E.push(`\\fontsize{${(o.properties.textFontSize*10).toFixed(0)}}{${(o.properties.textFontSize*12).toFixed(0)}}\\selectfont`),o.properties.textBold&&E.push("\\bfseries"),o.properties.textItalic&&E.push("\\itshape"),o.properties.textSansSerif&&E.push("\\sffamily"),E.length>0&&C.push(`font={${E.join("")}}`),o.properties.textRotation&&o.properties.textRotation!==0&&C.push(`rotate=${o.properties.textRotation.toFixed(1)}`);const T=C.length>0?`[${C.join(", ")}]`:"";e+=`\\node${T} at (${v.toFixed(2)},${h.toFixed(2)}) {${o.properties.textLabel}};
`}break;case"polyline":e+=`\\draw[${o.properties.stroke}, line width=${this.getTikZLineWidth(o.properties.strokeWidth)}] `;const p=o.properties.points.map(l=>{const r=l.x/10,v=l.y/10;return`(${r.toFixed(2)},${v.toFixed(2)})`});e+=p.join(" -- ")+`;
`;break;case"text":e+=`\\node at (${n.toFixed(2)},${s.toFixed(2)}) `,e+=`{${o.properties.text}};
`;break}}),e+="\\end{tikzpicture}";const i=document.getElementById("tikz-output");i&&(i.textContent=e)}getDashPattern(t){if(t.lineStyle==="dashed")return[t.dashOn||1,t.dashOff||1];if(t.lineStyle==="dotted"){const e=t.strokeWidth||.4;return[t.dashOn||e,t.dashOff||e]}}getLinePoints(t,e){const i=e.x,o=e.y,n=t.toX||i+50,s=t.toY||o+50;return t.decorations==="snake"?this.createSnakePath(i,o,n,s):e.type==="line"&&t.bendAmount>0?this.createBentLinePath(i,o,n,s,t.bendAmount,t.bendDirection||"left"):e.type==="polyline"&&t.roundedCorners>0?this.createRoundedLinePath(i,o,n,s,t.roundedCorners):[i,o,n,s]}createSnakePath(t,e,i,o){const n=i-t,s=o-e,a=Math.sqrt(n*n+s*s),c=Math.max(3,Math.floor(a/20)),u=Math.min(10,a/10),g=[];for(let d=0;d<=c;d++){const p=d/c,l=t+n*p,r=e+s*p,v=Math.sin(p*Math.PI*2)*u,h=-s/a,y=n/a;g.push(l+h*v,r+y*v)}return g}createBentLinePath(t,e,i,o,n,s){const a=i-t,c=o-e,u=Math.sqrt(a*a+c*c);if(u<n*2)return[t,e,i,o];const g=(t+i)/2,d=(e+o)/2,p=-c/u,l=a/u,r=s==="right"?1:-1,v=g+p*n*r,h=d+l*n*r,y=Math.max(8,Math.floor(u/10)),m=[];for(let w=0;w<=y;w++){const k=w/y,L=this.quadraticBezier(t,v,i,k),b=this.quadraticBezier(e,h,o,k);m.push(L,b)}return m}createRoundedLinePath(t,e,i,o,n){const s=i-t,a=o-e,c=Math.sqrt(s*s+a*a);if(c<n*2)return[t,e,i,o];const u=s/c,g=a/c,d=Math.min(n,c/4),p=t+u*d,l=e+g*d,r=i-u*d,v=o-g*d,h=(p+r)/2,y=(l+v)/2,m=Math.max(8,Math.floor(c/10)),w=[];for(let k=0;k<=m;k++){const L=k/m,b=this.quadraticBezier(p,h,r,L),C=this.quadraticBezier(l,y,v,L);w.push(b,C)}return w}quadraticBezier(t,e,i,o){return(1-o)*(1-o)*t+2*(1-o)*o*e+o*o*i}applyRoundedCornersToPolyline(t,e){if(t.length<6)return t;const i=[],o=t.length/2;for(let n=0;n<o;n++){const s=t[n*2],a=t[n*2+1];if(n===0)i.push(s,a);else if(n===o-1)i.push(s,a);else{const c=t[(n-1)*2],u=t[(n-1)*2+1],g=t[(n+1)*2],d=t[(n+1)*2+1],p=this.createCornerRounding(c,u,s,a,g,d,e);i.push(...p)}}return i}createCornerRounding(t,e,i,o,n,s,a){const c=i-t,u=o-e,g=n-i,d=s-o,p=Math.sqrt(c*c+u*u),l=Math.sqrt(g*g+d*d);if(p===0||l===0)return[i,o];const r=c/p,v=u/p,h=g/l,y=d/l,m=Math.min(a,p/2,l/2),w=i-r*m,k=o-v*m,L=i+h*m,b=o+y*m,C=i,E=o,T=Math.max(4,Math.floor(m/2)),M=[];for(let P=0;P<=T;P++){const $=P/T,B=this.quadraticBezier(w,C,L,$),q=this.quadraticBezier(k,E,b,$);M.push(B,q)}return M}addArrowTips(t,e){if(!e.arrowLeft&&!e.arrowRight)return;const i=t.points();if(i.length<4)return;const o=i[0],n=i[1],s=i[i.length-2],a=i[i.length-1],c=Math.max(8,e.strokeWidth*3);if(e.arrowLeft){const u=this.createArrowShape(o,n,s,a,c,e.arrowLeftType||"stealth",e);u.id(t.id()+"_left_arrow"),this.layer.add(u)}if(e.arrowRight){const u=this.createArrowShape(s,a,o,n,c,e.arrowRightType||"stealth",e);u.id(t.id()+"_right_arrow"),this.layer.add(u)}}addTextLabel(t,e){if(!e.textLabel)return;const i=t.points();if(i.length<4)return;const o=i[0],n=i[1],s=i[i.length-2],a=i[i.length-1],c=(o+s)/2,u=(n+a)/2,g=s-o,d=a-n,p=Math.sqrt(g*g+d*d),l=-d/p,r=g/p,v=Math.atan2(d,g)*(180/Math.PI),h=e.textRotation!==void 0?e.textRotation:v;let y=c,m=u;const w=10;switch(e.textPosition||"center"){case"center":y=c,m=u;break;case"above":y=c+l*w,m=u+r*w;break;case"below":y=c-l*w,m=u-r*w;break;case"left":y=o+l*w,m=n+r*w;break;case"right":y=s+l*w,m=a+r*w;break}y+=e.textXOffset||0,m+=e.textYOffset||0;const k=(e.textFontSize||1)*10;let L="Times New Roman, serif";e.textSansSerif&&(L="Arial, Helvetica, sans-serif");let b="normal";e.textItalic&&(b="italic");let C="normal";e.textBold&&(C="bold");const E=new x.Text({text:e.textLabel,x:y,y:m,fontSize:k,fontFamily:L,fontStyle:b,fontWeight:C,fill:e.stroke||"#000000",align:"center",verticalAlign:"middle",listening:!1,scaleY:-1,rotation:h});E.offsetX(E.width()/2),E.offsetY(E.height()/2),E.id(t.id()+"_text_label"),this.layer.add(E)}createArrowShape(t,e,i,o,n,s,a){const c=Math.atan2(e-o,t-i),u=this.getArrowPoints(t,e,c,n,s);return new x.Line({points:u,stroke:a.stroke||"#000000",strokeWidth:a.strokeWidth||.4,opacity:a.opacity||1,lineCap:"round",lineJoin:"round",closed:s==="triangle"||s==="latex"})}getArrowPoints(t,e,i,o,n){const s=Math.cos(i),a=Math.sin(i);switch(n){case"stealth":return[t,e,t-o*s+o*.3*a,e-o*a-o*.3*s,t-o*.7*s,e-o*.7*a,t-o*s-o*.3*a,e-o*a+o*.3*s,t,e];case"latex":return[t,e,t-o*s+o*.4*a,e-o*a-o*.4*s,t-o*.8*s,e-o*.8*a,t-o*s-o*.4*a,e-o*a+o*.4*s,t,e];case"triangle":return[t,e,t-o*s+o*.5*a,e-o*a-o*.5*s,t-o*s-o*.5*a,e-o*a+o*.5*s,t,e];case"to":return[t,e,t-o*s+o*.2*a,e-o*a-o*.2*s,t-o*.6*s,e-o*.6*a,t-o*s-o*.2*a,e-o*a+o*.2*s,t,e];default:return[t,e,t-o*s,e-o*a]}}compileToTikZ(){this.updateTikZCode(),alert("TikZ code generated! Check the code panel.")}}let S=null;function z(){const f=document.getElementById("document-title"),t=document.getElementById("edit-title-btn"),e=document.getElementById("filename-input-edit"),i=document.getElementById("title-container");if(!f||!t||!e||!i){console.error("Title editing elements not found");return}function o(){f.style.display="none",t.style.display="none",e.style.display="block",e.value=f.textContent||"",e.focus(),e.select()}function n(){const s=e.value.trim()||"Untitled";f.textContent=s,f.style.display="inline",t.style.display="block",e.style.display="none"}f.addEventListener("click",o),t.addEventListener("click",s=>{s.stopPropagation(),o()}),e.addEventListener("blur",n),e.addEventListener("keydown",s=>{s.key==="Enter"?(s.preventDefault(),e.blur()):s.key==="Escape"&&e.blur()})}function A(){console.log("initEditor called");const f=document.querySelector("#app");if(!f){console.error("App container not found"),document.body.innerHTML='<div style="padding: 20px; color: red;">Error: App container not found</div>';return}console.log("Container found, setting innerHTML"),f.innerHTML=`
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
`;const t=Y(),e=f.querySelector(".top-bar");e?(e.appendChild(t),console.log("Theme toggle added to top bar")):console.error("Top bar not found"),z(),setTimeout(async()=>{try{console.log("Loading Konva..."),x=(await O(()=>import("./index-BWwTrlWT.js"),[])).default,console.log("Konva loaded, creating TikZEditor instance"),S=new N("tikz-canvas"),console.log("Editor initialized successfully");const o=document.getElementById("reset-view-option");o&&o.addEventListener("click",a=>{a.preventDefault(),S&&S.resetView()});const n=document.getElementById("toggle-grid-option");n&&n.addEventListener("click",a=>{a.preventDefault(),S&&S.toggleGrid()});const s=document.getElementById("toggle-zero-lines-option");s&&s.addEventListener("click",a=>{a.preventDefault(),S&&S.toggleZeroLines()})}catch(i){console.error("Error initializing editor:",i)}},100)}console.log("Script loading, readyState:",document.readyState);document.readyState==="loading"?(console.log("Document still loading, waiting for DOMContentLoaded"),document.addEventListener("DOMContentLoaded",()=>{console.log("DOMContentLoaded event fired"),A()})):(console.log("Document already ready, initializing immediately"),A());
