'use strict';
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else {root.ChandraTheme=api;api.apply(root.document,api.read(api.storage(root)));}
})(typeof globalThis==='object'?globalThis:this,()=>{
 const KEY='chandra.theme';
 // Keep the original night-sky artwork intact in dark mode. In light mode,
 // explicitly substitute the SVG palette (including exported standalone PNGs).
 const lightSvg={
  '#e8c887':'#89581d','#7185a1':'#64748b','#becde5':'#4a617c','#576985':'#8190a2',
  '#ffe5b5':'#73470f','#acbbd2':'#61748e','#edf1fe':'#334e6e','#8a9cb9':'#788da7',
  '#b5c1d9':'#8fa5bc','#41372c':'#f5e4c6','#131823':'#e7edf5','#d6ae74':'#9a642d','#2c3340':'#aebdce',
  '#f5d3a0':'#754612','#a3afc5':'#455c77','#566071':'#77899e',
  '#293952':'#d5e5fa','#111722':'#eef3f9','#94aee6':'#42689f','#293141':'#b6c5d7',
  '#dce7ff':'#234876','#6d778a':'#4d6078','#28324a':'#c6d9ec','#0c1019':'#f4f7fb',
  '#394254':'#9cafc3','#333c4a':'#9cacc0','#0c1018':'#f8fafc','#293342':'#b0bfd0','#27303e':'#c2cdd9',
  '#343c4b':'#6485ab','#485064':'#6e829b','#c5cbd5':'#344d69','#8994a8':'#4e6480',
  '#e4dabd':'#a58b60','#f5f1dd':'#fff5d8','#fff':'#6b583d','#f3655d':'#bf453f','#ffc1a8':'#863c35',
  '#8b99b3':'#536b88','#090b12':'#f6f8fb','#d4aa72':'#865519','#a3a8b5':'#52647b',
  '#f2eee6':'#21344d','#c8d3e4':'#355471','#6d788c':'#52647b'
 };
 function storage(root){try{return root.localStorage;}catch{return null;}}
 function normalize(value){return value==='light'?'light':'dark';}
 function read(storage){try{return normalize(storage.getItem(KEY));}catch{return 'dark';}}
 function save(storage,mode){try{storage.setItem(KEY,normalize(mode));}catch{}}
 function apply(document,mode){
  const value=normalize(mode);
  document.documentElement.dataset.theme=value;
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.setAttribute('content',value==='dark'?'#090b12':'#f6f8fb');
  return value;
 }
 function recolor(svg,mode){return normalize(mode)==='light'?svg.replace(/#[0-9a-f]{3,8}\b/gi,hex=>lightSvg[hex.toLowerCase()]||hex):svg;}
 return {KEY,storage,normalize,read,save,apply,recolor};
});
