/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK (built bundle, source in client/src)
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 */
import{b as d,c as m,n as l}from"./chunk-VVMDSGES.js";var t=d(m()),s=d(l()),u=(0,t.createContext)(null),f=1;function p({children:o}){let[v,r]=(0,t.useState)([]),c=(0,t.useCallback)((e,i="success")=>{let n=f++;r(a=>[...a.slice(-3),{id:n,kind:i,text:e}]),window.setTimeout(()=>r(a=>a.filter(T=>T.id!==n)),i==="error"?6e3:3200)},[]),x=(0,t.useMemo)(()=>c,[c]);return(0,s.jsxs)(u.Provider,{value:x,children:[o,(0,s.jsx)("div",{className:"toasts",role:"status","aria-live":"polite",children:v.map(e=>(0,s.jsxs)("div",{className:`toast toast-${e.kind}`,children:[e.text,(0,s.jsx)("button",{className:"toast-close","aria-label":"Dismiss",onClick:()=>r(i=>i.filter(n=>n.id!==e.id)),children:"\xD7"})]},e.id))})]})}function C(){let o=(0,t.useContext)(u);if(!o)throw new Error("useToast outside ToastProvider");return o}export{p as a,C as b};
