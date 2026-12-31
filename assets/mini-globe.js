// CBworks: a small, slowly turning globe of carbon black plants for preview cards.
// Needs d3, topojson-client and plants-data.js loaded first.
(function(){
  var el=document.querySelector('[data-mini-globe]');if(!el||!window.d3||!window.PLANTS)return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');el.appendChild(cv);
  var ctx=cv.getContext('2d'),W=0,H=0,DPR=1,land=null,lon=-20,vis=false,last=0;
  var col={};(window.PATHWAYS||[]).forEach(function(p){col[p.id]=p.color});
  var P=window.PLANTS;
  var proj=d3.geoOrthographic().clipAngle(90).precision(.6),path=d3.geoPath(proj,ctx),grat=d3.geoGraticule10();
  var glow={};function sprite(c){if(glow[c])return glow[c];var s=document.createElement('canvas');s.width=s.height=48;var g=s.getContext('2d'),r=g.createRadialGradient(24,24,0,24,24,24);
    r.addColorStop(0,c);r.addColorStop(.3,c+'aa');r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,48,48);return glow[c]=s}
  function size(){var r=el.getBoundingClientRect();W=r.width;H=r.height;if(!W||!H)return;DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';draw()}
  function draw(){if(!W)return;var R=Math.min(W,H)*.40,cx=W/2,cy=H*.54;
    proj.rotate([lon,-22]).scale(R).translate([cx,cy]);
    ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H);
    var at=ctx.createRadialGradient(cx,cy,R*.9,cx,cy,R*1.45);at.addColorStop(0,'rgba(255,122,47,.24)');at.addColorStop(.4,'rgba(255,122,47,.06)');at.addColorStop(1,'rgba(255,122,47,0)');
    ctx.fillStyle=at;ctx.beginPath();ctx.arc(cx,cy,R*1.45,0,7);ctx.fill();
    var sea=ctx.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R);sea.addColorStop(0,'#13110e');sea.addColorStop(.6,'#070606');sea.addColorStop(1,'#020202');
    ctx.fillStyle=sea;ctx.beginPath();path({type:'Sphere'});ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.05)';ctx.lineWidth=.6;ctx.beginPath();path(grat);ctx.stroke();
    if(land){ctx.fillStyle='#38332d';ctx.beginPath();path(land);ctx.fill();ctx.strokeStyle='rgba(255,236,220,.18)';ctx.lineWidth=.5;ctx.beginPath();path(land);ctx.stroke()}
    var rim=ctx.createRadialGradient(cx+R*.25,cy+R*.3,R*.7,cx,cy,R*1.01);rim.addColorStop(0,'rgba(0,0,0,0)');rim.addColorStop(1,'rgba(0,0,0,.45)');
    ctx.fillStyle=rim;ctx.beginPath();path({type:'Sphere'});ctx.fill();
    ctx.strokeStyle='rgba(255,178,127,.28)';ctx.lineWidth=1;ctx.beginPath();path({type:'Sphere'});ctx.stroke();
    var c=[-lon,22],r=Math.max(2.4,R/80),pts=[];
    ctx.globalCompositeOperation='lighter';
    for(var i=0;i<P.length;i++){var d=P[i];if(d3.geoDistance([d.lon,d.lat],c)>Math.PI/2-.04)continue;var xy=proj([d.lon,d.lat]);if(!xy)continue;
      var k=col[d.p]||'#ff7a2f',s=r*6;pts.push([xy,k]);ctx.globalAlpha=.7;ctx.drawImage(sprite(k),xy[0]-s/2,xy[1]-s/2,s,s)}
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    pts.forEach(function(p){ctx.fillStyle=p[1];ctx.beginPath();ctx.arc(p[0][0],p[0][1],r,0,7);ctx.fill()})}
  function loop(now){if(!vis)return;requestAnimationFrame(loop);var dt=Math.min(.05,(now-(last||now))/1000);last=now;if(document.hidden)return;lon+=dt*9;draw()}
  new ResizeObserver(size).observe(el);
  fetch(el.getAttribute('data-mini-globe')).then(function(r){return r.json()}).then(function(t){
    land=topojson.feature(t,t.objects.countries);size();
    if(reduce)return;
    new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!vis){vis=true;last=0;requestAnimationFrame(loop)}else if(!v)vis=false}).observe(el)});
})();
