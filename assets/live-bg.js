// CBworks live background: ember soot drifting through a slow flow field.
// Each .art element gets its own canvas. Particles are born hot (ember orange),
// cool to copper and grey ash as they age, and leave fading trails.
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var arts=[].slice.call(document.querySelectorAll('.art'));
  if(!arts.length)return;
  // colour ramp by age: hot ember -> copper -> ash
  var RAMP=[[255,214,170],[255,138,61],[217,120,64],[150,96,66],[110,102,96],[70,68,66]];
  function col(t,a){t=Math.min(.999,Math.max(0,t))*(RAMP.length-1);var i=t|0,f=t-i,p=RAMP[i],q=RAMP[i+1];
    return 'rgba('+(p[0]+(q[0]-p[0])*f|0)+','+(p[1]+(q[1]-p[1])*f|0)+','+(p[2]+(q[2]-p[2])*f|0)+','+a.toFixed(3)+')'}
  function field(x,y,t,s){ // smooth pseudo-noise angle
    return Math.sin(x*.0021*s+t*.11)*1.7+Math.cos(y*.0027*s-t*.08)*1.3+Math.sin((x+y)*.0011+t*.05)*1.1}

  arts.forEach(function(el,k){
    var cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
    cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
    el.classList.add('live');el.appendChild(cv);
    var ctx=cv.getContext('2d'),W=0,H=0,S=1,P=[],vis=false,last=0,t=Math.random()*100,seed=k*1.7+1;
    var dense=el.classList.contains('b')?.55:1;
    var lw=0,lh=0;function size(){var w=el.clientWidth,h=el.clientHeight;if(!w||!h||(w===lw&&h===lh))return;lw=w;lh=h;
      S=Math.min(1.5,devicePixelRatio||1);var px=w*h*S*S;if(px>1.6e6)S*=Math.sqrt(1.6e6/px);
      W=cv.width=Math.round(w*S);H=cv.height=Math.round(h*S);
      var n=Math.round(Math.min(900,(w*h)/1600)*dense*(innerWidth<700?.5:1));P=[];for(var i=0;i<n;i++)P.push(spawn(true));if(!reduce)for(var k2=0;k2<300;k2++)step(1/60)}
    function spawn(any){ // born near the source (lower-centre), or anywhere at start
      var x,y;if(any){x=Math.random()*W;y=Math.random()*H}else{x=W*(.1+Math.random()*.85);y=H*(.35+Math.random()*.7)}
      return{x:x,y:y,age:any?Math.random():0,life:.004+Math.random()*.006,w:(.5+Math.random()*1.3)*S}}
    function step(dt){
      ctx.globalCompositeOperation='destination-out';ctx.fillStyle='rgba(0,0,0,'+(reduce?1:.045)+')';ctx.fillRect(0,0,W,H);
      ctx.globalCompositeOperation='lighter';
      var sp=(reduce?0:1)*60*dt*S;
      for(var i=0;i<P.length;i++){var p=P[i];
        var a=field(p.x/S,p.y/S,t,seed),vx=Math.cos(a)*.55,vy=Math.sin(a)*.4-.55; // drift upward like rising smoke
        var nx=p.x+vx*sp,ny=p.y+vy*sp;
        p.age+=p.life*60*dt;
        var fade=p.age<.08?p.age/.08:1-Math.pow(p.age,3);
        if(fade>0){ctx.strokeStyle=col(p.age,.55*fade);ctx.lineWidth=p.w*(1-p.age*.5);
          ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(nx,ny);ctx.stroke();
          if(p.age<.22){ctx.fillStyle=col(p.age*.5,.35*fade);ctx.beginPath();ctx.arc(nx,ny,p.w*1.6,0,6.283);ctx.fill()}}
        p.x=nx;p.y=ny;
        if(p.age>=1||p.x<-20||p.x>W+20||p.y<-20)P[i]=spawn(false)}
      t+=dt}
    function frame(now){if(!vis)return;requestAnimationFrame(frame);var dt=Math.min(.05,(now-(last||now))/1000);last=now;if(!document.hidden)step(dt)}
    new ResizeObserver(size).observe(el);size();
    if(reduce){for(var i=0;i<1;i++){ // one still frame: draw static wisps
      for(var j=0;j<90;j++){P.forEach(function(p){var a=field(p.x/S,p.y/S,t,seed);var nx=p.x+Math.cos(a)*1.2*S,ny=p.y+(Math.sin(a)*.8-1)*S;ctx.strokeStyle=col(p.age,.05);ctx.lineWidth=p.w;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(nx,ny);ctx.stroke();p.x=nx;p.y=ny})}}
      return}
    new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!vis){vis=true;last=0;requestAnimationFrame(frame)}else if(!v)vis=false}).observe(el);
  });
})();
