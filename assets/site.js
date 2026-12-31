// Menu toggle for small screens
(function(){
  var b=document.querySelector('.menu-btn'),n=document.querySelector('.nav');
  if(b&&n){b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
    n.addEventListener('click',function(e){if(e.target.tagName==='A'){n.classList.remove('open');b.setAttribute('aria-expanded','false')}})}
})();
// Number formatting shared by the tools
window.CB={
  usd:function(n,d){d=d||0;var s=Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});return (n<0?'−$':'$')+s},
  fmt:function(n,d){d=d||0;return (n<0?'−':'')+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})},
  // links a range input and a number input to one value; calls cb on change
  bind:function(id,cb){var r=document.getElementById(id),t=document.getElementById(id+'-n');
    function set(v,src){if(src!==r)r.value=v;if(src!==t)t.value=v;cb()}
    r.addEventListener('input',function(){set(r.value,r)});
    t.addEventListener('input',function(){if(t.value!==''&&!isNaN(+t.value))set(t.value,t)});
    t.addEventListener('blur',function(){var v=Math.min(+r.max,Math.max(+r.min,+t.value||+r.min));set(v,null)});
    return function(){return +t.value}}
};
