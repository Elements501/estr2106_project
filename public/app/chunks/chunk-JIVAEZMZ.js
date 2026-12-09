/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK (built bundle, source in client/src)
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 */
import{a as f,b as l,y as u}from"./chunk-A43W7IFP.js";import{b as d}from"./chunk-FLNWBNLD.js";var t=d(f()),e=d(l()),m=(0,t.createContext)(null),p=1;function b({children:s}){let[v,r]=(0,t.useState)([]),c=(0,t.useCallback)((o,i="success")=>{let n=p++;r(a=>[...a.slice(-3),{id:n,kind:i,text:o}]),window.setTimeout(()=>r(a=>a.filter(T=>T.id!==n)),i==="error"?6e3:3200)},[]),x=(0,t.useMemo)(()=>c,[c]);return(0,e.jsxs)(m.Provider,{value:x,children:[s,(0,e.jsx)("div",{className:"toasts",role:"status","aria-live":"polite",children:v.map(o=>(0,e.jsxs)("div",{className:`toast toast-${o.kind}`,children:[o.text,(0,e.jsx)("button",{className:"toast-close","aria-label":"Dismiss",onClick:()=>r(i=>i.filter(n=>n.id!==o.id)),children:(0,e.jsx)(u,{name:"x",size:16})})]},o.id))})]})}function k(){let s=(0,t.useContext)(m);if(!s)throw new Error("useToast outside ToastProvider");return s}export{b as a,k as b};
