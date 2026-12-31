// YES/NO optional sticker pack · four original procedural animations (MIT).
// Each animation is a single sticker in local units. Its phase runs from 0 to 1.
window.YESNO_EXTRAS = (() => {
 const tau=2*Math.PI, ink='#152038'
 function dot(c,x,y,r,fill){
   c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()
 }
 function stroke(c,color,width){
   c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';c.stroke()
 }
 function curve(c,x,y,cx,cy,u,v,color=ink,width=.045){
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx,cy,u,v);stroke(c,color,width)
 }
 function base(c,a,b){
   const g=c.createRadialGradient(-.2,-.33,.18,.05,-.08,1.08)
   g.addColorStop(0,a);g.addColorStop(1,b)
   dot(c,0,0,.94,g);stroke(c,ink,.042)
   curve(c,-.61,-.55,-.48,-.7,-.26,-.74,'#ffffffb5',.065)
 }
 function eyes(c,h=.25){
   for(const x of [-.32,.32]){
     c.beginPath();c.ellipse(x,-.09,.115,h,0,0,tau);c.fillStyle=ink;c.fill()
     if(h>.1)dot(c,x-.027,-.09-h*.44,.035,'white')
   }
 }
 function sticker(id,cn,en,paint){return {id,cn,en,period:2,radius:1.09,paint}}
 return [
   sticker(1,'眨眼','Blink',(c,p)=>{
     c.rotate(.1*Math.sin(tau*p));base(c,'#bfffe9','#26c792')
     eyes(c,.24-.224*Math.pow(Math.sin(tau*p),30))
     for(const x of [-.57,.57])dot(c,x,.18,.115,'#ff9981')
     curve(c,-.22,.26,0,.56,.22,.26,ink,.065)
   }),
   sticker(2,'发呆','Daze',(c,p)=>{
     c.translate(0,.07*Math.sin(tau*p));base(c,'#ddd5ff','#8564ed')
     for(const x of [-.36,.36]){
       c.beginPath()
       for(let i=0;i<=100;i++){
         const t=tau*(i/51-p),r=.025+.0024*i
         c.lineTo(x+r*Math.cos(t),-.08+r*Math.sin(t))
       }
       stroke(c,ink,.052)
     }
     dot(c,0,.44,.10+.045*Math.cos(2*tau*p),ink)
   }),
   sticker(3,'冒泡','Bubble',(c,p)=>{
     base(c,'#b7f4ff','#339dea');eyes(c,.16)
     curve(c,-.18,.41,0,.2,.18,.41)
     for(const x of [-.32,.32]){
       const q=(p*2+(x<0?0:.5))%1
       dot(c,x,.15+.57*q,.085*Math.sin(q*Math.PI),'#f4fbff')
     }
   }),
   sticker(4,'闪耀','Spark',(c,p)=>{
     base(c,'#ffeab9','#ff8255')
     for(const x of [-.35,.35]){
       c.save();c.translate(x,-.09);c.rotate(.25*Math.sin(tau*p))
       c.beginPath()
       for(let i=0;i<8;i++){
         const t=tau*i/8,r=i%2?.105:.28+.045*Math.cos(2*tau*p)
         c.lineTo(r*Math.cos(t),r*Math.sin(t)*1.22)
       }
       c.closePath();c.fillStyle='#fffacc';c.fill();stroke(c,ink,.045);c.restore()
     }
     c.beginPath();c.arc(0,.33,.235,0,Math.PI);c.closePath()
     c.fillStyle='#ae3e47';c.fill();stroke(c,ink,.052)
   })
 ]
})()
