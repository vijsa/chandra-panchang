'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.ChandraMoonVisual=factory();})(typeof globalThis==='object'?globalThis:this,()=>{
 // Phase angle: 0 new, 90 waxing quarter, 180 full, 270 waning quarter.
 // The disc depicts a north-up geocentric phase, not a local horizon view.
 function geometry(phase,cx=250,cy=250,r=66){
  const deg=((phase%360)+360)%360, cos=Math.cos(deg*Math.PI/180),wax=deg<180;
  const top=cy-r,bottom=cy+r,lit=(1-cos)/2;
  return {lit,wax,path:`M ${cx} ${top} A ${r} ${r} 0 0 ${wax?1:0} ${cx} ${bottom} A ${Math.max(.001,Math.abs(cos)*r)} ${r} 0 0 ${wax?(cos>0?0:1):(cos>0?1:0)} ${cx} ${top} Z`};
 }
 function photo(phase,src){
  if(!src)return '';
  const r=66,cx=250,cy=250,{lit,path}=geometry(phase,cx,cy,r);
  // NASA JPEG 512x497; visible lunar limb is centered at 258,251, radius ~244 px.
  const scale=r/244, x=cx-258*scale,y=cy-251*scale,w=512*scale,h=497*scale;
  const img=`<image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
  const litFace=lit<1e-10?'':lit>1-1e-10?img:`<g clip-path="url(#photoTerminator)">${img}</g>`;
  return `<g class="photographic-moon" aria-label="NASA near-side Moon photograph with calculated phase"><defs><clipPath id="photoDisc"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><clipPath id="photoTerminator"><path d="${path}"/></clipPath></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="#101216"/><g clip-path="url(#photoDisc)"><g opacity=".14">${img}</g>${litFace}</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#777e8d" stroke-width=".65"/></g>`;
 }
 return {geometry,photo};
});
