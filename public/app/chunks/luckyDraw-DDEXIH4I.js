/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK (built bundle, source in client/src)
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 */
import"./chunk-6HUTFCYE.js";import"./chunk-CA67BSLK.js";import"./chunk-V5DNXY3X.js";import{a as Y}from"./chunk-KFBY5O4Q.js";import{c as de,e as ze,h as Ve}from"./chunk-6OMEHQXY.js";import{a as W,b as Pe,c as ae,d as pe}from"./chunk-XQIKVR5C.js";import"./chunk-BV3E33MR.js";import"./chunk-YGKIRJLM.js";import{o as He}from"./chunk-CYZCZRWO.js";import"./chunk-SZYIYYO2.js";import{a as We}from"./chunk-R2HJUT4M.js";import{a as ke,j as Oe,o as J,p as Ue,q as Ce,r as Ie,s as Le,x as we}from"./chunk-M3N5HF7I.js";import"./chunk-BVMECA34.js";import"./chunk-GAJCP573.js";import{F as j,G as _e,J as Ge,L as be,a as _,b as U,d as Me,j as Z,m as I,n as Ee,q as ie,u as ve,x as se,y as De}from"./chunk-UICH4SBD.js";import"./chunk-FLNWBNLD.js";var Ne={extension:{type:_.Environment,name:"browser",priority:-1},test:()=>!0,load:async()=>{await import("./browserAll-AFF3OARV.js")}};var Ke={extension:{type:_.Environment,name:"webworker",priority:0},test:()=>typeof self<"u"&&self.WorkerGlobalScope!==void 0,load:async()=>{await import("./webworkerAll-EGDG3IIZ.js")}};var he;function Xe(s){return he!==void 0||(he=(()=>{let e={stencil:!0,failIfMajorPerformanceCaveat:s??de.defaultOptions.failIfMajorPerformanceCaveat};try{if(!j.get().getWebGLRenderingContext())return!1;let r=j.get().createCanvas().getContext("webgl",e),o=!!r?.getContextAttributes()?.stencil;if(r){let n=r.getExtension("WEBGL_lose_context");n&&n.loseContext()}return r=null,o}catch{return!1}})()),he}var ge;async function je(s={}){return ge!==void 0||(ge=await(async()=>{let e=j.get().getNavigator().gpu;if(!e)return!1;try{return await(await e.requestAdapter(s)).requestDevice(),!0}catch{return!1}})()),ge}var Ye=["webgl","webgpu","canvas"];async function qe(s){let e=[];s.preference?Array.isArray(s.preference)?e=s.preference.slice():(e.push(s.preference),Ye.forEach(n=>{n!==s.preference&&e.push(n)})):e=Ye.slice();let t,r={};for(let n=0;n<e.length;n++){let a=e[n];if(a==="webgpu"&&await je()){let{WebGPURenderer:i}=await import("./WebGPURenderer-E4TQ5GS4.js");t=i,r={...s,...s.webgpu};break}else if(a==="webgl"&&Xe(s.failIfMajorPerformanceCaveat??de.defaultOptions.failIfMajorPerformanceCaveat)){let{WebGLRenderer:i}=await import("./WebGLRenderer-TFH2OUFB.js");t=i,r={...s,...s.webgl};break}else if(a==="canvas"){let{CanvasRenderer:i}=await import("./CanvasRenderer-JF2HQ7X7.js");t=i,r={...s,...s.canvasOptions};break}}if(delete r.webgpu,delete r.webgl,delete r.canvasOptions,!t)throw new Error("No available renderer for the current environment");let o=new t;return await o.init(r),o}var le=class{static init(e){Object.defineProperty(this,"resizeTo",{configurable:!0,set(t){globalThis.removeEventListener("resize",this.queueResize),this._resizeTo=t,t&&(globalThis.addEventListener("resize",this.queueResize),this.resize())},get(){return this._resizeTo}}),this.queueResize=()=>{this._resizeTo&&(this._cancelResize(),this._resizeId=requestAnimationFrame(()=>this.resize()))},this._cancelResize=()=>{this._resizeId&&(cancelAnimationFrame(this._resizeId),this._resizeId=null)},this.resize=()=>{if(!this._resizeTo)return;this._cancelResize();let t,r;if(this._resizeTo===globalThis.window)t=globalThis.innerWidth,r=globalThis.innerHeight;else{let{clientWidth:o,clientHeight:n}=this._resizeTo;t=o,r=n}this.renderer.resize(t,r),this.render()},this._resizeId=null,this._resizeTo=null,this.resizeTo=e.resizeTo||null}static destroy(){globalThis.removeEventListener("resize",this.queueResize),this._cancelResize(),this._cancelResize=null,this.queueResize=null,this.resizeTo=null,this.resize=null}};le.extension=_.Application;var me=class{static init(e){e=Object.assign({autoStart:!0,sharedTicker:!1},e),Object.defineProperty(this,"ticker",{configurable:!0,set(t){this._ticker&&this._ticker.remove(this.render,this),this._ticker=t,t&&t.add(this.render,this,Ue.LOW)},get(){return this._ticker}}),this.stop=()=>{this._ticker.stop()},this.start=()=>{this._ticker.start()},this._ticker=null,this.ticker=e.sharedTicker?Ce.shared:new Ce,e.autoStart&&this.start()}static destroy(){if(this._ticker){let e=this._ticker;this.ticker=null,e.destroy()}}};me.extension=_.Application;U.add(le);U.add(me);var Qe=class Fe{constructor(...e){this.stage=new J,e[0]!==void 0&&I(Z,"Application constructor options are deprecated, please use Application.init() instead.")}async init(e){e={...e},this.stage||(this.stage=new J),this.renderer=await qe(e),Fe._plugins.forEach(t=>{t.init.call(this,e)})}render(){this.renderer.render({container:this.stage})}get canvas(){return this.renderer.canvas}get view(){return I(Z,"Application.view is deprecated, please use Application.canvas instead."),this.renderer.canvas}get screen(){return this.renderer.screen}get domContainerRoot(){return this.renderer.renderPipes.dom?._domElement}destroy(e=!1,t=!1){let r=Fe._plugins.slice(0);r.reverse(),r.forEach(o=>{o.destroy.call(this)}),this.stage.destroy(t),this.stage=null,this.renderer.destroy(e),this.renderer=null}};Qe._plugins=[];var Se=Qe;U.handleByList(_.Application,Se._plugins);U.add(Ve);var Te=class extends Ie{constructor(e,t){let{text:r,resolution:o,style:n,anchor:a,width:i,height:p,roundPixels:m,...l}=e;super({...l}),this.batched=!0,this._resolution=null,this._autoResolution=!0,this._didTextUpdate=!0,this._styleClass=t,this.text=r??"",this.style=n,this.resolution=o??null,this.allowChildren=!1,this._anchor=new ke({_onUpdate:()=>{this.onViewUpdate()}}),a&&(this.anchor=a),this.roundPixels=m??!1,i!==void 0&&(this.width=i),p!==void 0&&(this.height=p)}get anchor(){return this._anchor}set anchor(e){typeof e=="number"?this._anchor.set(e):this._anchor.copyFrom(e)}set text(e){e=e.toString(),this._text!==e&&(this._text=e,this.onViewUpdate())}get text(){return this._text}set resolution(e){this._autoResolution=e===null,this._resolution=e,this.onViewUpdate()}get resolution(){return this._resolution}get style(){return this._style}set style(e){e||(e={}),this._style?.off("update",this.onViewUpdate,this),e instanceof this._styleClass?this._style=e:this._style=new this._styleClass(e),this._style.on("update",this.onViewUpdate,this),this.onViewUpdate()}get width(){return Math.abs(this.scale.x)*this.bounds.width}set width(e){this._setWidth(e,this.bounds.width)}get height(){return Math.abs(this.scale.y)*this.bounds.height}set height(e){this._setHeight(e,this.bounds.height)}getSize(e){return e||(e={}),e.width=Math.abs(this.scale.x)*this.bounds.width,e.height=Math.abs(this.scale.y)*this.bounds.height,e}setSize(e,t){typeof e=="object"?(t=e.height??e.width,e=e.width):t??(t=e),e!==void 0&&this._setWidth(e,this.bounds.width),t!==void 0&&this._setHeight(t,this.bounds.height)}containsPoint(e){let t=this.bounds.width,r=this.bounds.height,o=-t*this.anchor.x,n=0;return e.x>=o&&e.x<=o+t&&(n=-r*this.anchor.y,e.y>=n&&e.y<=n+r)}onViewUpdate(){this.didViewUpdate||(this._didTextUpdate=!0),super.onViewUpdate()}destroy(e=!1){this._style?.off("update",this.onViewUpdate,this),super.destroy(e),this.owner=null,this._bounds=null,this._anchor=null,(typeof e=="boolean"?e:e?.style)&&this._style.destroy(e),this._style=null,this._text=null}get styleKey(){return`${this._text}:${this._style.styleKey}:${this._resolution}`}};function $e(s,e){let t=s[0]??{};return(typeof t=="string"||s[1])&&(I(Z,`use new ${e}({ text: "hi!", style }) instead`),t={text:t,style:s[1]}),t}var q=null,V=null;function ut(s,e){q||(q=j.get().createCanvas(256,128),V=q.getContext("2d",{willReadFrequently:!0}),V.globalCompositeOperation="copy",V.globalAlpha=1),(q.width<s||q.height<e)&&(q.width=ve(s),q.height=ve(e))}function Ze(s,e,t){for(let r=0,o=4*t*e;r<e;++r,o+=4)if(s[o+3]!==0)return!1;return!0}function Je(s,e,t,r,o){let n=4*e;for(let a=r,i=r*n+4*t;a<=o;++a,i+=n)if(s[i+3]!==0)return!1;return!0}function et(...s){let e=s[0];e.canvas||(e={canvas:s[0],resolution:s[1]});let{canvas:t}=e,r=Math.min(e.resolution??1,1),o=e.width??t.width,n=e.height??t.height,a=e.output;if(ut(o,n),!V)throw new TypeError("Failed to get canvas 2D context");V.drawImage(t,0,0,o,n,0,0,o*r,n*r);let p=V.getImageData(0,0,o,n).data,m=0,l=0,x=o-1,f=n-1;for(;l<n&&Ze(p,o,l);)++l;if(l===n)return ie.EMPTY;for(;Ze(p,o,f);)--f;for(;Je(p,o,m,l,f);)++m;for(;Je(p,o,x,l,f);)--x;return++x,++f,V.globalCompositeOperation="source-over",V.strokeRect(m,l,x-m,f-l),V.globalCompositeOperation="copy",a??(a=new ie),a.set(m/r,l/r,(x-m)/r,(f-l)/r),a}var tt=new ie;function ee(s){let e=0;for(let t=0;t<s.length;t++)s.charCodeAt(t)===32&&e++;return e}var Be=class{getCanvasAndContext(e){let{text:t,style:r,resolution:o=1}=e,n=r._getFinalPadding(),a=W.measureText(t||" ",r),i=Math.ceil(Math.ceil(Math.max(1,a.width)+n*2)*o),p=Math.ceil(Math.ceil(Math.max(1,a.height)+n*2)*o),m=_e.getOptimalCanvasAndContext(i,p);this._renderTextToCanvas(r,n,o,m,a);let l=r.trim?et({canvas:m.canvas,width:i,height:p,resolution:1,output:tt}):tt.set(0,0,i,p);return{canvasAndContext:m,frame:l}}returnCanvasAndContext(e){_e.returnCanvasAndContext(e)}_renderTextToCanvas(e,t,r,o,n){if(n.runsByLine&&n.runsByLine.length>0){this._renderTaggedTextToCanvas(n,e,t,r,o);return}let{canvas:a,context:i}=o,p=Pe(e),m=n.lines,l=n.lineHeight,x=n.lineWidths,f=n.maxLineWidth,T=n.fontProperties,w=a.height;if(i.resetTransform(),i.scale(r,r),i.textBaseline=e.textBaseline,e._stroke?.width){let u=e._stroke;i.lineWidth=u.width,i.miterLimit=u.miterLimit,i.lineJoin=u.join,i.lineCap=u.cap}i.font=p;let c,v,G=e.dropShadow?2:1,C=(e._stroke?.width??0)/2,P=(l-T.fontSize)/2;l-T.fontSize<0&&(P=0);for(let u=0;u<G;++u){let k=e.dropShadow&&u===0,R=k?Math.ceil(Math.max(1,w,w/r)+t*2):0,E=R*r;if(k)this._setupDropShadow(i,e,r,E);else{let y=e._gradientBounds,F=e._gradientOffset;if(y){let H={width:y.width,height:y.height,lineHeight:y.height,lines:n.lines};this._setFillAndStrokeStyles(i,e,H,t,C,F?.x??0,F?.y??0)}else F?this._setFillAndStrokeStyles(i,e,n,t,C,F.x,F.y):this._setFillAndStrokeStyles(i,e,n,t,C);i.shadowColor="rgba(0,0,0,0)"}for(let y=0;y<m.length;y++){c=C,v=C+y*l+T.ascent+P,c+=this._getAlignmentOffset(x[y],f,e.align);let F=0;if(e.align==="justify"&&e.wordWrap&&y<m.length-1){let H=ee(m[y]);H>0&&(F=(f-x[y])/H)}e._stroke?.width&&this._drawLetterSpacing(m[y],e,o,c+t,v+t-R,!0,F),e._fill!==void 0&&this._drawLetterSpacing(m[y],e,o,c+t,v+t-R,!1,F)}}}_renderTaggedTextToCanvas(e,t,r,o,n){let{canvas:a,context:i}=n,{runsByLine:p,lineWidths:m,maxLineWidth:l,lineAscents:x,lineHeights:f,hasDropShadow:T}=e,w=a.height;i.resetTransform(),i.scale(o,o),i.textBaseline=t.textBaseline;let c=T?2:1,v=t._stroke?.width??0;for(let C of p)for(let P of C){let u=P.style._stroke?.width??0;u>v&&(v=u)}let G=v/2,b=[];for(let C=0;C<p.length;C++){let P=p[C],u=[];for(let k of P){let R=Pe(k.style);i.font=R,u.push({width:W._measureText(k.text,k.style.letterSpacing,i),font:R})}b.push(u)}for(let C=0;C<c;++C){let P=T&&C===0,u=P?Math.ceil(Math.max(1,w,w/o)+r*2):0,k=u*o;P||(i.shadowColor="rgba(0,0,0,0)");let R=G;for(let E=0;E<p.length;E++){let y=p[E],F=m[E],H=x[E],N=f[E],oe=b[E],ne=G;ne+=this._getAlignmentOffset(F,l,t.align);let A=0;if(t.align==="justify"&&t.wordWrap&&E<p.length-1){let B=0;for(let d of y)B+=ee(d.text);B>0&&(A=(l-F)/B)}let Q=R+H,M=ne+r;for(let B=0;B<y.length;B++){let d=y[B],{width:L,font:h}=oe[B];if(i.font=h,i.textBaseline=d.style.textBaseline,d.style._stroke?.width){let S=d.style._stroke;if(i.lineWidth=S.width,i.miterLimit=S.miterLimit,i.lineJoin=S.join,i.lineCap=S.cap,P)if(d.style.dropShadow)this._setupDropShadow(i,d.style,o,k);else{let D=ee(d.text);M+=L+D*A;continue}else{let D=W.measureFont(h),O=d.style.lineHeight||D.fontSize,z={width:L,height:O,lineHeight:O,lines:[d.text]};i.strokeStyle=pe(S,i,z,r*2,M-r,R)}this._drawLetterSpacing(d.text,d.style,n,M,Q+r-u,!0,A)}let g=ee(d.text);M+=L+g*A}M=ne+r;for(let B=0;B<y.length;B++){let d=y[B],{width:L,font:h}=oe[B];if(i.font=h,i.textBaseline=d.style.textBaseline,d.style._fill!==void 0){if(P)if(d.style.dropShadow)this._setupDropShadow(i,d.style,o,k);else{let S=ee(d.text);M+=L+S*A;continue}else{let S=W.measureFont(h),D=d.style.lineHeight||S.fontSize,O={width:L,height:D,lineHeight:D,lines:[d.text]};i.fillStyle=pe(d.style._fill,i,O,r*2,M-r,R)}this._drawLetterSpacing(d.text,d.style,n,M,Q+r-u,!1,A)}let g=ee(d.text);M+=L+g*A}R+=N}}}_setFillAndStrokeStyles(e,t,r,o,n,a=0,i=0){if(e.fillStyle=t._fill?pe(t._fill,e,r,o*2,a,i):null,t._stroke?.width){let p=n+o*2;e.strokeStyle=pe(t._stroke,e,r,p,a,i)}}_setupDropShadow(e,t,r,o){e.fillStyle="black",e.strokeStyle="black";let n=t.dropShadow,a=n.color,i=n.alpha;e.shadowColor=Me.shared.setValue(a).setAlpha(i).toRgbaString();let p=n.blur*r,m=n.distance*r;e.shadowBlur=p,e.shadowOffsetX=Math.cos(n.angle)*m,e.shadowOffsetY=Math.sin(n.angle)*m+o}_getAlignmentOffset(e,t,r){return r==="right"?t-e:r==="center"?(t-e)/2:0}_drawLetterSpacing(e,t,r,o,n,a=!1,i=0){let{context:p}=r,m=t.letterSpacing,l=!1;if(W.experimentalLetterSpacingSupported&&(W.experimentalLetterSpacing?(p.letterSpacing=`${m}px`,p.textLetterSpacing=`${m}px`,l=!0):(p.letterSpacing="0px",p.textLetterSpacing="0px")),(m===0||l)&&i===0){a?p.strokeText(e,o,n):p.fillText(e,o,n);return}if(i!==0&&(m===0||l)){let c=e.split(" "),v=o,G=p.measureText(" ").width;for(let b=0;b<c.length;b++)a?p.strokeText(c[b],v,n):p.fillText(c[b],v,n),v+=p.measureText(c[b]).width+G+i;return}let x=o,f=W.graphemeSegmenter(e),T=p.measureText(e).width,w=0;for(let c=0;c<f.length;++c){let v=f[c];a?p.strokeText(v,x,n):p.fillText(v,x,n);let G="";for(let b=c+1;b<f.length;++b)G+=f[b];w=p.measureText(G).width,x+=T-w+m,v===" "&&(x+=i),T=w}}},K=new Be;var rt=!1;function ot(s){if(rt)return;let e=new se({scaleMode:s.scaleMode});s._resourceId!==e._resourceId&&(rt=!0,Ee("Text textureStyle: only scaleMode is applied to a text texture, the other fields are ignored"))}function nt(s,e){let{texture:t,bounds:r}=s,o=e._style._getFinalPadding();Le(r,e._anchor,t);let n=e._anchor._x*o*2,a=e._anchor._y*o*2;r.minX-=o-n,r.minY-=o-a,r.maxX-=o-n,r.maxY-=o-a}var ye=class extends ze{};var fe=class{constructor(e){this._renderer=e,e.runners.resolutionChange.add(this),e.runners.contextChange.add(this),this._managedTexts=new He({renderer:e,type:"renderable",onUnload:this.onTextUnload.bind(this),name:"canvasText"})}resolutionChange(){for(let e in this._managedTexts.items){let t=this._managedTexts.items[e];t?._autoResolution&&t.onViewUpdate()}}contextChange(){for(let e in this._managedTexts.items)this._managedTexts.items[e]?.unload()}validateRenderable(e){let t=this._getGpuText(e),r=e.styleKey;return t.currentKey!==r?!0:e._didTextUpdate}addRenderable(e,t){let r=this._getGpuText(e);if(e._didTextUpdate||r.currentKey!==e.styleKey){let o=e._autoResolution?this._renderer.resolution:e.resolution;(r.currentKey!==e.styleKey||e._resolution!==o)&&this._updateGpuText(e),e._didTextUpdate=!1,nt(r,e)}this._renderer.renderPipes.batch.addToBatch(r,t)}updateRenderable(e){let t=this._getGpuText(e);t._batcher.updateElement(t)}_updateGpuText(e){let t=this._getGpuText(e);t.texture&&this._renderer.canvasText.decreaseReferenceCount(t.currentKey),e._resolution=e._autoResolution?this._renderer.resolution:e.resolution,t.texture=this._renderer.canvasText.getManagedTexture(e),t.currentKey=e.styleKey}_getGpuText(e){return e._gpuData[this._renderer.uid]||this.initGpuText(e)}initGpuText(e){let t=new ye;return t.currentKey="--",t.renderable=e,t.transform=e.groupTransform,t.bounds={minX:0,maxX:1,minY:0,maxY:0},t.roundPixels=this._renderer._roundPixels|e._roundPixels,e._gpuData[this._renderer.uid]=t,this._managedTexts.add(e),t}onTextUnload(e){let t=e._gpuData[this._renderer.uid];if(!t)return;let{canvasText:r}=this._renderer;r.getReferenceCount(t.currentKey)>0?r.decreaseReferenceCount(t.currentKey):t.texture&&r.returnTexture(t.texture)}destroy(){this._managedTexts.destroy(),this._renderer=null}};fe.extension={type:[_.WebGLPipes,_.WebGPUPipes,_.CanvasPipes],name:"text"};var te=class{constructor(e,t){this._activeTextures={},this._renderer=e,this._retainCanvasContext=t}getTexture(e,t,r,o){typeof e=="string"&&(I("8.0.0","CanvasTextSystem.getTexture: Use object TextOptions instead of separate arguments"),e={text:e,style:r,resolution:t}),e.style instanceof ae||(e.style=new ae(e.style)),typeof e.text!="string"&&(e.text=e.text.toString());let{text:n,style:a,textureStyle:i,autoGenerateMipmaps:p}=e,m=e.resolution??this._renderer.resolution,{frame:l,canvasAndContext:x}=K.getCanvasAndContext({text:n,style:a,resolution:m}),f=We(x.canvas,l.width,l.height,m,p,i?.scaleMode);if(a.trim&&(l.pad(a.padding),f.frame.copyFrom(l),f.frame.scale(1/m),f.updateUvs()),a.filters){let T=this._applyFilters(f,a.filters);return this.returnTexture(f),K.returnCanvasAndContext(x),T}return this._renderer.texture.initSource(f._source),this._retainCanvasContext||K.returnCanvasAndContext(x),f}returnTexture(e){let t=e.source,r=t.resource;if(this._retainCanvasContext&&r?.getContext){let o=r.getContext("2d");o&&K.returnCanvasAndContext({canvas:r,context:o})}t.resource=null,t.uploadMethodId="unknown",t.alphaMode="no-premultiply-alpha",Oe.returnTexture(e)}renderTextToCanvas(){I("8.10.0","CanvasTextSystem.renderTextToCanvas: no longer supported, use CanvasTextSystem.getTexture instead")}getManagedTexture(e){e._resolution=e._autoResolution?this._renderer.resolution:e.resolution;let t=e.styleKey;if(this._activeTextures[t])return this._increaseReferenceCount(t),this._activeTextures[t].texture;let r=this.getTexture({text:e.text,style:e.style,resolution:e._resolution,textureStyle:e.textureStyle,autoGenerateMipmaps:e.autoGenerateMipmaps});return this._activeTextures[t]={texture:r,usageCount:1},r}decreaseReferenceCount(e){let t=this._activeTextures[e];t&&(t.usageCount--,t.usageCount===0&&(this.returnTexture(t.texture),this._activeTextures[e]=null))}getReferenceCount(e){return this._activeTextures[e]?.usageCount??0}_increaseReferenceCount(e){this._activeTextures[e].usageCount++}_applyFilters(e,t){let r=this._renderer.renderTarget.renderTarget,o=this._renderer.filter.generateFilteredTexture({texture:e,filters:t});return this._renderer.renderTarget.bind({target:r,clear:!1}),o}destroy(){this._renderer=null;for(let e in this._activeTextures)this._activeTextures[e]&&this.returnTexture(this._activeTextures[e].texture);this._activeTextures=null}};var ue=class extends te{constructor(e){super(e,!0)}};ue.extension={type:[_.CanvasSystem],name:"canvasText"};var xe=class extends te{constructor(e){super(e,!1)}};xe.extension={type:[_.WebGLSystem,_.WebGPUSystem],name:"canvasText"};U.add(ue);U.add(xe);U.add(fe);var re=class extends Te{constructor(...e){let t=$e(e,"Text");super(t,ae),this.renderPipeId="text",t.textureStyle&&(this.textureStyle=t.textureStyle instanceof se?t.textureStyle:new se(t.textureStyle),ot(this.textureStyle)),this.autoGenerateMipmaps=t.autoGenerateMipmaps??De.defaultOptions.autoGenerateMipmaps}updateBounds(){let e=this._bounds,t=this._anchor,r=0,o=0;if(this._style.trim){let{frame:n,canvasAndContext:a}=K.getCanvasAndContext({text:this.text,style:this._style,resolution:1});K.returnCanvasAndContext(a),r=n.width,o=n.height}else{let n=W.measureText(this._text,this._style);r=n.width,o=n.height}e.minX=-t._x*r,e.maxX=e.minX+r,e.minY=-t._y*o,e.maxY=e.minY+o}};U.add(Ne,Ke);var it=`in vec2 aPosition;
out vec2 vTextureCoord;

uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;

vec4 filterVertexPosition( void )
{
    vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
    
    position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0*uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;

    return vec4(position, 0.0, 1.0);
}

vec2 filterTextureCoord( void )
{
    return aPosition * (uOutputFrame.zw * uInputSize.zw);
}

void main(void)
{
    gl_Position = filterVertexPosition();
    vTextureCoord = filterTextureCoord();
}
`;var st=`struct GlobalFilterUniforms {
  uInputSize:vec4<f32>,
  uInputPixel:vec4<f32>,
  uInputClamp:vec4<f32>,
  uOutputFrame:vec4<f32>,
  uGlobalFrame:vec4<f32>,
  uOutputTexture:vec4<f32>,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;

struct VSOutput {
    @builtin(position) position: vec4<f32>,
    @location(0) uv : vec2<f32>
  };

fn filterVertexPosition(aPosition:vec2<f32>) -> vec4<f32>
{
    var position = aPosition * gfu.uOutputFrame.zw + gfu.uOutputFrame.xy;

    position.x = position.x * (2.0 / gfu.uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0*gfu.uOutputTexture.z / gfu.uOutputTexture.y) - gfu.uOutputTexture.z;

    return vec4(position, 0.0, 1.0);
}

fn filterTextureCoord( aPosition:vec2<f32> ) -> vec2<f32>
{
    return aPosition * (gfu.uOutputFrame.zw * gfu.uInputSize.zw);
}

fn globalTextureCoord( aPosition:vec2<f32> ) -> vec2<f32>
{
  return  (aPosition.xy / gfu.uGlobalFrame.zw) + (gfu.uGlobalFrame.xy / gfu.uGlobalFrame.zw);  
}

fn getSize() -> vec2<f32>
{
  return gfu.uGlobalFrame.zw;
}
  
@vertex
fn mainVertex(
  @location(0) aPosition : vec2<f32>, 
) -> VSOutput {
  return VSOutput(
   filterVertexPosition(aPosition),
   filterTextureCoord(aPosition)
  );
}`;var at=`
precision highp float;
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec2 uCenter;
uniform float uTime;
uniform float uSpeed;
uniform vec4 uWave;

uniform vec4 uInputSize;
uniform vec4 uInputClamp;

const float PI = 3.14159;

void main()
{
    float uAmplitude = uWave[0];
    float uWavelength = uWave[1];
    float uBrightness = uWave[2];
    float uRadius = uWave[3];

    float halfWavelength = uWavelength * 0.5 / uInputSize.x;
    float maxRadius = uRadius / uInputSize.x;
    float currentRadius = uTime * uSpeed / uInputSize.x;

    float fade = 1.0;

    if (maxRadius > 0.0) {
        if (currentRadius > maxRadius) {
            finalColor = texture(uTexture, vTextureCoord);
            return;
        }
        fade = 1.0 - pow(currentRadius / maxRadius, 2.0);
    }

    vec2 dir = vec2(vTextureCoord - uCenter / uInputSize.xy);
    dir.y *= uInputSize.y / uInputSize.x;
    float dist = length(dir);

    if (dist <= 0.0 || dist < currentRadius - halfWavelength || dist > currentRadius + halfWavelength) {
        finalColor = texture(uTexture, vTextureCoord);
        return;
    }

    vec2 diffUV = normalize(dir);

    float diff = (dist - currentRadius) / halfWavelength;

    float p = 1.0 - pow(abs(diff), 2.0);

    // float powDiff = diff * pow(p, 2.0) * ( amplitude * fade );
    float powDiff = 1.25 * sin(diff * PI) * p * ( uAmplitude * fade );

    vec2 offset = diffUV * powDiff / uInputSize.xy;

    // Do clamp :
    vec2 coord = vTextureCoord + offset;
    vec2 clampedCoord = clamp(coord, uInputClamp.xy, uInputClamp.zw);
    vec4 color = texture(uTexture, clampedCoord);
    if (coord != clampedCoord) {
        color *= max(0.0, 1.0 - length(coord - clampedCoord));
    }

    // No clamp :
    // finalColor = texture(uTexture, vTextureCoord + offset);

    color.rgb *= 1.0 + (uBrightness - 1.0) * p * fade;

    finalColor = color;
}
`;var pt=`
struct ShockWaveUniforms {
    uTime: f32,
    uOffset: vec2<f32>,
    uSpeed: f32,
    uWave: vec4<f32>,
};

struct GlobalFilterUniforms {
    uInputSize:vec4<f32>,
    uInputPixel:vec4<f32>,
    uInputClamp:vec4<f32>,
    uOutputFrame:vec4<f32>,
    uGlobalFrame:vec4<f32>,
    uOutputTexture:vec4<f32>,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;

@group(0) @binding(1) var uTexture: texture_2d<f32>; 
@group(0) @binding(2) var uSampler: sampler;
@group(1) @binding(0) var<uniform> shockwaveUniforms : ShockWaveUniforms;

@fragment
fn mainFragment(
    @builtin(position) position: vec4<f32>,
    @location(0) uv : vec2<f32>
) -> @location(0) vec4<f32> {

    let uTime = shockwaveUniforms.uTime;
    let uOffset = shockwaveUniforms.uOffset;
    let uSpeed = shockwaveUniforms.uSpeed;
    let uAmplitude = shockwaveUniforms.uWave[0];
    let uWavelength = shockwaveUniforms.uWave[1];
    let uBrightness = shockwaveUniforms.uWave[2];
    let uRadius = shockwaveUniforms.uWave[3];
    let halfWavelength: f32 = uWavelength * 0.5 / gfu.uInputSize.x;
    let maxRadius: f32 = uRadius / gfu.uInputSize.x;
    let currentRadius: f32 = uTime * uSpeed / gfu.uInputSize.x;
    var fade: f32 = 1.0;
    var returnColorOnly: bool = false;
    
    if (maxRadius > 0.0) {
        if (currentRadius > maxRadius) {
            returnColorOnly = true;
        }
        fade = 1.0 - pow(currentRadius / maxRadius, 2.0);
    }
    var dir: vec2<f32> = vec2<f32>(uv - uOffset / gfu.uInputSize.xy);
    dir.y *= gfu.uInputSize.y / gfu.uInputSize.x;

    let dist:f32 = length(dir);

    if (dist <= 0.0 || dist < currentRadius - halfWavelength || dist > currentRadius + halfWavelength) {
        returnColorOnly = true;
    }

    let diffUV: vec2<f32> = normalize(dir);
    let diff: f32 = (dist - currentRadius) / halfWavelength;
    let p: f32 = 1.0 - pow(abs(diff), 2.0);
    let powDiff: f32 = 1.25 * sin(diff * PI) * p * ( uAmplitude * fade );
    let offset: vec2<f32> = diffUV * powDiff / gfu.uInputSize.xy;
    // Do clamp :
    let coord: vec2<f32> = uv + offset;
    let clampedCoord: vec2<f32> = clamp(coord, gfu.uInputClamp.xy, gfu.uInputClamp.zw);

    var clampedColor: vec4<f32> = textureSample(uTexture, uSampler, clampedCoord);
    
    if (boolVec2(coord, clampedCoord)) 
    {
        clampedColor *= max(0.0, 1.0 - length(coord - clampedCoord));
    }
    // No clamp :
    var finalColor = clampedColor;

    return select(finalColor, textureSample(uTexture, uSampler, uv), returnColorOnly);
}

fn boolVec2(x: vec2<f32>, y: vec2<f32>) -> bool
{
    if (x.x == y.x && x.y == y.y)
    {
        return true;
    }
    
    return false;
}

const PI: f32 = 3.14159265358979323846264;
`;var xt=Object.defineProperty,ct=(s,e,t)=>e in s?xt(s,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):s[e]=t,Re=(s,e,t)=>(ct(s,typeof e!="symbol"?e+"":e,t),t),lt=class mt extends we{constructor(...e){let t=e[0]??{};(Array.isArray(t)||"x"in t&&"y"in t)&&(I("6.0.0","ShockwaveFilter constructor params are now options object. See params: { center, speed, amplitude, wavelength, brightness, radius, time }"),t={center:t,...e[1]},e[2]!==void 0&&(t.time=e[2])),t={...mt.DEFAULT_OPTIONS,...t};let r=be.from({vertex:{source:st,entryPoint:"mainVertex"},fragment:{source:pt,entryPoint:"mainFragment"}}),o=Ge.from({vertex:it,fragment:at,name:"shockwave-filter"});super({gpuProgram:r,glProgram:o,resources:{shockwaveUniforms:{uTime:{value:t.time,type:"f32"},uCenter:{value:t.center,type:"vec2<f32>"},uSpeed:{value:t.speed,type:"f32"},uWave:{value:new Float32Array(4),type:"vec4<f32>"}}}}),Re(this,"uniforms"),Re(this,"time"),this.time=0,this.uniforms=this.resources.shockwaveUniforms.uniforms,Object.assign(this,t)}apply(e,t,r,o){this.uniforms.uTime=this.time,e.applyFilter(this,t,r,o)}get center(){return this.uniforms.uCenter}set center(e){Array.isArray(e)&&(e={x:e[0],y:e[1]}),this.uniforms.uCenter=e}get centerX(){return this.uniforms.uCenter.x}set centerX(e){this.uniforms.uCenter.x=e}get centerY(){return this.uniforms.uCenter.y}set centerY(e){this.uniforms.uCenter.y=e}get speed(){return this.uniforms.uSpeed}set speed(e){this.uniforms.uSpeed=e}get amplitude(){return this.uniforms.uWave[0]}set amplitude(e){this.uniforms.uWave[0]=e}get wavelength(){return this.uniforms.uWave[1]}set wavelength(e){this.uniforms.uWave[1]=e}get brightness(){return this.uniforms.uWave[2]}set brightness(e){this.uniforms.uWave[2]=e}get radius(){return this.uniforms.uWave[3]}set radius(e){this.uniforms.uWave[3]=e}};Re(lt,"DEFAULT_OPTIONS",{center:{x:0,y:0},speed:500,amplitude:30,wavelength:160,brightness:1,radius:-1});var Ae=lt;var dt=s=>1-(1-s)**3;async function Mo(s,e){let{zones:t,targetId:r,colors:o,onDone:n}=e,a=new Se;await a.init({resizeTo:s,backgroundAlpha:0,antialias:!0,resolution:Math.min(window.devicePixelRatio||1,2),autoDensity:!0}),s.appendChild(a.canvas);try{await document.fonts.load('700 16px "Barlow Condensed"')}catch{}let i=s.clientWidth,p=s.clientHeight,m=Math.ceil(t.length/2),l=Math.min(i-120,980),x=Math.min(p-140,l*.5),f=(i-l)/2,T=(p-x)/2+10,w=l/m,c=x/2,v=new J;a.stage.addChild(v);let G=new Y;G.rect(f-30,T-30,l+60,x+60).fill({color:o.floor}),G.rect(f,T,l,x).stroke({width:3,color:o.line}),G.moveTo(f,T+c).lineTo(f+l,T+c).stroke({width:2,color:o.line});for(let h=1;h<m;h+=1)G.moveTo(f+h*w,T).lineTo(f+h*w,T+x).stroke({width:1.5,color:o.line,alpha:.55});G.circle(f+l/2,T+c,Math.min(c*.45,70)).stroke({width:2,color:o.basketball,alpha:.6}),G.rect(f+l*.18,T+10,l*.64,x-20).stroke({width:2,color:o.volleyball,alpha:.45}),v.addChild(G);let b=[],C=new Map;t.forEach((h,g)=>{let S=g%m,D=Math.floor(g/m),O=f+S*w,z=T+D*c,X=new Y;X.rect(O+2,z+2,w-4,c-4).fill({color:o.teal}),X.alpha=0,v.addChildAt(X,0),b.push(X);let $=new re({text:String(h.num).padStart(2,"0"),style:{fontFamily:"Barlow Condensed",fontWeight:"800",fontSize:Math.min(34,c*.3),fill:o.jersey}});$.position.set(O+12,z+8),$.alpha=.9;let ft=h.name.replace(/ Sports Centre$/i,""),ce=new re({text:ft.toUpperCase(),style:{fontFamily:"Barlow Condensed",fontWeight:"700",fontSize:13,letterSpacing:1,fill:o.text,wordWrap:!0,wordWrapWidth:w-24}});ce.position.set(O+12,z+c-ce.height-10),ce.alpha=.75,v.addChild($,ce),C.set(h.id,{x:O+w/2,y:z+c/2+6})});let P=new Y().ellipse(0,0,15,6).fill({color:0,alpha:.35}),u=new Y;u.circle(0,0,14).fill({color:o.teal}),u.moveTo(-14,0).lineTo(14,0).stroke({width:1.6,color:o.floor,alpha:.8}),u.moveTo(0,-14).lineTo(0,14).stroke({width:1.6,color:o.floor,alpha:.8}),u.arc(-20,0,14,-.8,.8).stroke({width:1.6,color:o.floor,alpha:.8}),u.arc(20,0,14,Math.PI-.8,Math.PI+.8).stroke({width:1.6,color:o.floor,alpha:.8}),a.stage.addChild(P,u);let k=t.filter(h=>h.id!==r),R=()=>C.get(k[Math.floor(Math.random()*k.length)]?.id||r),E=C.get(r)||{x:f+l/2,y:T+c},y=[{x:f-50,y:T+x*.85},R(),R(),R(),E],F=[480,400,340,320],H=[150,110,75,45],N=[],oe=[],ne=h=>{let g=new Ae({center:{x:h.x,y:h.y},amplitude:7,wavelength:80,speed:480,brightness:1.06,radius:190,time:0});N.push(g),v.filters=[...N];let S=new Y;S.position.set(h.x,h.y),a.stage.addChildAt(S,a.stage.getChildIndex(P)),oe.push({g:S,t:0})},A=0,Q=0,M=-1,B=!1,d=()=>{B||(B=!0,n())},L=()=>{let h=a.ticker.deltaMS;for(let g of oe){g.t+=h;let S=Math.min(1,g.t/600);g.g.clear().circle(0,0,10+70*dt(S)).stroke({width:3,color:o.teal,alpha:1-S})}for(let g of N)g.time+=h/1e3;if(N.length&&N.every(g=>g.time>.8)&&(N.length=0,v.filters=[]),A<F.length){Q+=h;let g=Math.min(1,Q/F[A]),S=y[A],D=y[A+1],O=S.x+(D.x-S.x)*g,z=S.y+(D.y-S.y)*g,X=4*H[A]*g*(1-g);P.position.set(O,z+4),P.scale.set(1-X/400),u.position.set(O,z-X),u.rotation+=h*.012;let $=Math.min(g,1-g);u.scale.set($<.06?1.12:1,$<.06?.88:1),g>=1&&(ne(D),A+=1,Q=0,A===F.length&&(M=0))}else if(M>=0){M+=h;let g=t.findIndex(S=>S.id===r);b[g]&&(b[g].alpha=.28*Math.min(1,M/220)),u.scale.set(1),M>650&&d()}};return a.ticker.add(L),{destroy:()=>{a.ticker.remove(L),a.destroy(!0,{children:!0})}}}export{Mo as startLuckyDraw};
