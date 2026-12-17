/* Orthographic ink renderer for the network lab.
   X points right, Y up, Z toward the front of each device. */
class InkScene {
  constructor(ctx, dark=false) {
    this.g=ctx
    const palette=dark ?
      ['#9bbaff','#141924','#222f49','#324976','#162747','#c5e2ff','#ffd08e','#607397'] :
      ['#2549a7','#fbfbf8','#e3eaf8','#bdcdef','#183e9f','#f9fbff','#f47743','#8fa8da']
    ;[this.ink,this.paper,this.tint,this.shade,this.screen,this.phosphor,this.spark,this.dots]=palette
    this.dark=dark
    ctx.lineJoin='round'
    ctx.lineCap='round'
    this.view(0,0,0,0,1)
  }
  view(yaw,pitch,u,v,scale,center=[0,0,0]){
    const a=yaw*Math.PI/180, b=pitch*Math.PI/180
    this.yaw=yaw
    this.pitch=pitch
    this.sa=Math.sin(a)
    this.ca=Math.cos(a)
    this.sb=Math.sin(b)
    this.cb=Math.cos(b)
    this.z=scale
    this.origin=center
    this.u=u
    this.v=v
    this.sign=yaw<0?-1:1
  }
  at(x,y,z){
    const a=x-this.origin[0], b=y-this.origin[1], c=z-this.origin[2]
    return [this.u+this.z*(a*this.ca-c*this.sa),this.v+this.z*((a*this.sa+c*this.ca)*this.sb-b*this.cb)]
  }
  // Project a local drawing plane, so details remain attached at every angle.
  face(plane,x,y,z,draw) {
    const g=this.g, [u,v]=this.at(x,y,z)
    const x1=plane==='side'?this.sa:this.ca
    const y1=plane==='side'?-this.ca*this.sb:this.sa*this.sb
    const x2=plane==='top'?-this.sa:0, y2=plane==='top'?this.ca*this.sb:this.cb
    g.save()
    g.transform(this.z*x1,this.z*y1,this.z*x2,this.z*y2,u,v)
    draw(g)
    g.restore()
  }
  style(fill,w,stroke=this.ink){
    const g=this.g
    if (fill) {g.fillStyle=fill;g.fill()}
    if (w) {g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
  }
  rect(x,y,w,h,r=0,fill=null,line=1.7,stroke){
    const g=this.g
    g.beginPath()
    if (r) g.roundRect(x,y,w,h,r)
    else g.rect(x,y,w,h)
    this.style(fill,line,stroke)
  }
  ellipse(x,y,rx,ry,fill,w=1.65,stroke){
    this.g.beginPath()
    this.g.ellipse(x,y,rx,ry,0,0,Math.PI*2)
    this.style(fill,w,stroke)
  }
  line(points,w=1.9,stroke=this.ink,fill=null,close=false){
    const g=this.g
    g.beginPath()
    g.moveTo(points[0],points[1])
    for (let i=2;i<points.length;i+=2) g.lineTo(points[i],points[i+1])
    if(close)g.closePath()
    this.style(fill,w,stroke)
  }
  path3(points,w=2.2,stroke=this.ink,fill=null,close=false){
    this.line(points.flatMap(p=>this.at(...p)),w*this.z,stroke,fill,close)
  }
  hatch(x,y,w,h,pitch=4,opacity=.52,reverse=false){
    const g=this.g
    g.save()
    g.beginPath();g.rect(x,y,w,h);g.clip()
    g.beginPath()
    for(let i=-h;i<w;i+=pitch){
      g.moveTo(x+i,y+(reverse?h:0))
      g.lineTo(x+i+h*.6,y+(reverse?0:h))
    }
    g.globalAlpha*=opacity
    this.style(null,1.12)
    g.restore()
  }
  wire(points,width=5){
    const g=this.g
    g.beginPath()
    g.moveTo(...this.at(...points[0]))
    for(let i=1;i<points.length;i+=3)
      g.bezierCurveTo(...this.at(...points[i]),...this.at(...points[i+1]),...this.at(...points[i+2]))
    this.style(null,width*this.z)
    this.style(null,width*.4*this.z,this.paper)
  }
  // A box with rounded front and rear profiles, a top, side and recessed seams.
  box(x,y,z,w,h,d,r=3,options={}){
    const I=this.ink,P=options.face||this.paper,T=options.side||this.tint
    const zf=z+d/2, zb=z-d/2, s=this.sign
    const l=x-w/2, t=y+h, edge=x+s*w/2
    const outline=options.outline||2.35
    const path=[ [l+r,t,zb],[l+w-r,t,zb] ]
    const arc=(cx,cy,start,end,z0,arr)=>{
      for(let n=0;n<=7;n++){
        const a=start+(end-start)*n/7
        arr.push([cx+r*Math.cos(a),cy+r*Math.sin(a),z0])
      }
    }
    arc(l+w-r,t-r,Math.PI/2,0,zb,path)
    arc(l+w-r,y+r,0,-Math.PI/2,zb,path)
    arc(l+r,y+r,-Math.PI/2,-Math.PI,zb,path)
    arc(l+r,t-r,Math.PI,Math.PI/2,zb,path)
    this.path3(path,outline,I,T,true)
    const sidePath=[[edge-s*r,t,zb],[edge,t-r,zb],[edge,y+r,zb]]
    arc(edge-s*r,y+r,s===1?0:-Math.PI,-Math.PI/2,zb,sidePath)
    sidePath.push([edge-s*r,y,zf],[edge,y+r,zf],[edge,t-r,zf],[edge-s*r,t,zf])
    this.path3(sidePath,outline,I,T,true)
    this.path3([[l+r,t,zf],[l+r,t,zb],[l+w-r,t,zb],[l+w-r,t,zf]],outline,I,options.top||P,true)
    const rim=[]
    arc(edge-s*r,t-r,Math.PI/2,s===1?0:Math.PI,zb,rim)
    arc(edge-s*r,t-r,s===1?0:Math.PI,Math.PI/2,zf,rim)
    this.path3(rim,1.1,I,T,true)
    this.face('top',l,t,zb,()=>{
      if(options.topDetail) options.topDetail()
    })
    this.face('side',edge,t,zf,()=>{
      if(options.hatch!==false) this.hatch(0,r,d,h-r*2,options.interval||4,.51,true)
      if(options.sideDetail) options.sideDetail()
    })
    this.face('front',l,t,zf,()=>{
      this.rect(0,0,w,h,r,P,outline)
      if(options.front)options.front()
    })
  }
  shadow(x,z,w,d,r=8,opacity=.75){
    this.face('top',x-w/2,.1,z-d/2,g=>{
      g.save();g.globalAlpha*=opacity
      this.rect(-8,0,w+18,d+13,r,this.tint,0)
      g.clip()
      this.hatch(-9,-1,w+21,d+18,4,.6)
      this.rect(-1,0,w+1,d+5,r,this.shade,0)
      g.restore()
    })
  }
  vents(x,y,count,len,space=5,wide=2.45) {
    this.g.beginPath()
    for(let i=0;i<count;i++){
      this.g.moveTo(x+space*i,y);this.g.lineTo(x+space*i,y+len)
    }
    this.style(null,wide)
  }
  globe(cx,cy,r,time,fg=this.phosphor,bg=this.screen) {
    const g=this.g,tau=Math.PI*2, tilt=-.31
    g.save()
    g.translate(cx,cy)
    g.rotate(tilt)
    this.ellipse(0,0,r,r,bg,2.4,fg)
    g.save()
    g.clip()
    g.globalAlpha=.92
    const spin=time*.6
    for(let i=0;i<9;i++){
      const phase=((spin+Math.PI*i/9)%Math.PI)-Math.PI/2
      const path=[]
      for(let j=0;j<=36;j++){
        const lat=(j/36-.5)*Math.PI
        path.push(Math.sin(phase)*r*Math.cos(lat),Math.sin(lat)*r)
      }
      this.line(path,1.32,fg)
    }
    for(let i=-3;i<=3;i++){
      const lat=i*Math.PI/8
      this.line([-r*Math.cos(lat),r*Math.sin(lat),r*Math.cos(lat),r*Math.sin(lat)],1.32,fg)
    }
    g.restore()
    this.ellipse(0,0,r,r,null,2.3,fg)
    g.rotate(-.19)
    const orbit=[]
    for(let j=0;j<=96;j++){
      const a=tau*j/96
      if(j===48) {this.line(orbit,1.8,fg);orbit.length=0}
      const x=1.65*r*Math.cos(a),y=.41*r*Math.sin(a)
      if(y<0 && x*x+y*y<r*r){
        if(orbit.length)this.line(orbit,1.8,fg)
        orbit.length=0
      }else orbit.push(x,y)
    }
    if(orbit.length)this.line(orbit,1.8,fg)
    const a=time*1.55
    const x=1.65*r*Math.cos(a),y=.41*r*Math.sin(a)
    if(y>=0 || x*x+y*y>r*r)this.ellipse(x,y,r*.096,r*.096,fg,1,bg)
    g.restore()
  }
  glass(time,mode){
    const g=this.g
    this.rect(11,10,221,142,13,this.shade,2.1)
    this.hatch(15,14,213,132,3.4,.52,true)
    this.line([13,145,26,134,217,134,229,144],1,this.ink,this.tint,true)
    g.save()
    g.beginPath()
    g.moveTo(38,22)
    g.bezierCurveTo(73,18,174,18,205,22)
    g.bezierCurveTo(219,24,221,30,222,43)
    g.bezierCurveTo(225,68,224,106,221,121)
    g.bezierCurveTo(219,134,213,139,203,140)
    g.bezierCurveTo(159,144,72,143,41,140)
    g.bezierCurveTo(25,139,22,131,21,118)
    g.bezierCurveTo(18,94,19,62,21,40)
    g.bezierCurveTo(22,29,28,23,38,22)
    this.style(this.screen,2.5)
    g.clip()
    const glow=g.createRadialGradient(115,74,10,115,74,111)
    glow.addColorStop(0,this.dark?'#294883':'#315cca')
    glow.addColorStop(1,this.dark?'#0f1937':'#16377f')
    this.rect(16,16,210,134,0,glow,0)
    g.save();g.globalAlpha=.24
    for(let i=18;i<145;i+=3.25)this.line([18,i,226,i],.76,this.phosphor)
    g.restore()
    if(mode==='globe') {
      this.globe(121,81,43,time)
      for(const [x,y,d] of [[53,54,3.6],[182,43,3.2],[192,104,4.5],[70,118,2.2]]){
        this.line([x-d,y,x+d,y],1.7,this.phosphor);this.line([x,y-d,x,y+d],1.7,this.phosphor)
      }
    } else if(mode==='packet'){
      this.rect(93,60,57,41,3,this.phosphor,2.6,this.phosphor)
      this.line([94,61,121,84,149,61],3.5,this.screen)
      this.line([78,74,50,74,48,78],2.8,this.phosphor)
      this.line([80,88,63,88],2.8,this.phosphor)
    } else {
      this.line([85,62,109,81,85,100],7,this.phosphor)
      this.line([127,100,157,100],7,this.phosphor)
    }
    g.globalAlpha=.66
    this.line([31,57,33,40,35,35,44,31,74,29],2.6,this.phosphor)
    this.line([190,130,204,128,209,124,211,116],2,this.phosphor)
    g.restore()
  }
  monitor(time,mode='globe'){
    const I=this.ink, P=this.paper
    this.box(0,63,0,165,15,124,4,{face:this.tint,side:this.shade})
    this.box(0,78,-1,132,12,109,3,{face:this.ink,side:this.ink})
    this.box(0,90,-9,214,162,172,10,{
      sideDetail:()=>{
        this.vents(69,24,19,43,4.4,2.9)
        this.vents(69,118,19,20,4.4,2.9)
        this.line([39,8,39,151],1.5)
      },
      topDetail:()=>this.vents(24,13,35,34,4.85,2.6)
    })
    this.box(0,86,42,243,178,78,11,{
      topDetail:()=>{
        this.vents(29,9,40,33,4.75,2.5)
        this.line([11,54,232,54],1.5)
        this.line([11,58,232,58],1.2)
      },
      sideDetail:()=>{
        this.line([20,11,20,168],1.2)
        this.line([24,11,24,168],1.2)
        this.vents(36,28,8,34,4.35,2.4)
      },
      front:()=>{
        this.rect(4.4,4.4,234,169,8,null,1.25)
        this.glass(time,mode)
        this.line([13,158,229,158],1.4)
        this.line([18,166,54,166],3.2)
        this.rect(175,163,10,5,1,this.tint,1.25)
        this.rect(193,163,10,5,1,this.tint,1.25)
        this.ellipse(219,166,3.3,3.3,mode==='packet'?this.spark:I,1.55)
      }
    })
  }
  base(){
    const I=this.ink,P=this.paper,T=this.tint
    this.box(0,0,-2,269,6,188,2,{face:I,side:I,hatch:false})
    this.box(0,5,0,298,58,214,4,{
      topDetail:()=>{
        this.line([4,196,294,196],1.45)
        this.line([4,201,294,201],1.2)
        this.rect(54,46,187,131,6,T,0)
        this.hatch(53,48,188,129,3.5,.62)
      },
      sideDetail:()=>{
        this.line([16,4,16,54],1.7)
        this.line([20,4,20,54],1.4)
        this.vents(48,12,26,32,4.65,2.5)
        this.ellipse(192,11,1.8,2,I,0);this.ellipse(192,44,1.8,2,I,0)
      },
      front:()=>{
        this.rect(10,10,44,21,1,P,1.7)
        this.line([15,25,15,15,22,15,25,18,23,20,15,20,23,20,26,23,23,25,15,25],1.9)
        this.line([31,25,31,15,38,15,41,18,38,20,31,20,36,20,42,25],1.9)
        this.line([46,15,46,25],2.3)
        this.vents(67,12,16,31,4.4)
        this.rect(151,8,111,40,2,T)
        for(const y of [11,30]){
          this.rect(155,y,103,15,1,P,1.4)
          this.rect(164,y+5,79,4,1,I,0)
          this.rect(188,y+9,25,4,1,I,0)
          this.ellipse(251,y+7,1.6,1.6,I,0)
        }
        this.rect(272,13,16,26,1,this.shade,2)
        this.rect(274,15,12,15,1,I,0)
        this.line([280,17,280,22],1.65,P)
        for(let i=0;i<3;i++)this.ellipse(18+13*i,42,2,2,I,0)
        this.line([6,53,292,53],1.3)
      }
    })
  }


  keyboard(){
    const I=this.ink,P=this.paper,T=this.tint
    this.box(-17,0,190,295,12,93,2.5,{
      side:this.shade,
      front:()=>this.line([4,8.5,291,8.5],1.35),
      topDetail:()=>{
        const rep=n=>Array(n).fill(12)
        const rows=[
          [12,-5,...rep(4),-4,...rep(4),-4,...rep(4),-11,...rep(3),-8,...rep(4)],
          [...rep(13),24,-8,...rep(3),-8,...rep(4)],
          [18,...rep(12),18,-8,...rep(3),-8,...rep(4)],
          [21,...rep(11),27,-52,...rep(4)],
          [26,...rep(10),34,-20,12,-20,...rep(4)],
          [17,13,15,76,15,14,13,17,-8,...rep(3),-8,24,12,12]
        ]
        for (let row=0;row<rows.length;row++){
          const y=5+row*13.6+(row?3:0)
          let x=6
          for(const n of rows[row]){
            if(n<0){x-=n;continue}
            this.rect(x,y+2,n-1.2,11.7,1.2,I,.98)
            this.rect(x,y,n-1.8,10.6,1.1,row===0||n>12?T:P,1.22)
            if(row!==0&&n<65)this.line([x+3,y+4,x+4.5,y+4],1)
            x+=n
          }
        }
      }
    })
  }
  mouse(){
    this.face('top',177,0,186,()=>{
      this.ellipse(1,1,25,34,this.shade,1.7)
    })
    const curves=[]
    for(let j=0;j<=14;j++){
      const a=j/14*Math.PI
      const p=[]
      for(let i=0;i<=40;i++){
        const t=2*Math.PI*i/40
        p.push([177+24*Math.sin(t)*Math.cos(a/2),4+21*Math.sin(a/2),181+34*Math.cos(t)*Math.cos(a/2)])
      }
      curves.push(p)
    }
    const hull=[]
    const projected=curves.flat().map(v=>this.at(...v)).sort((a,b)=>a[0]-b[0])
    const half=points=>{
      const edge=[]
      for(const p of points){
        while(edge.length>=2){
          const b=edge[edge.length-1],a=edge[edge.length-2]
          if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break
          edge.pop()
        }
        edge.push(p)
      }
      return edge.slice(0,-1)
    }
    hull.push(...half(projected),...half(projected.reverse()))
    this.line(hull.flat(),2*this.z,this.ink,this.paper,true)
    this.g.save();this.g.clip()

    const seam=[]
    for(let i=0;i<=24;i++){
      const t=i/24*Math.PI-this.yaw/180*Math.PI*.9-Math.PI/2
      seam.push([177+23.2*Math.sin(t),10,181+33*Math.cos(t)])
    }
    this.path3(seam,1.6)
    const top=[]
    for(let i=0;i<=24;i++){
      const a=i/24*Math.PI
      top.push([177+23*Math.cos(a),6+17*Math.sin(a),169])
    }
    this.path3(top,1.6)
    this.path3([[177,24,169],[177,21,161],[177,15,151],[177,6,147]],1.75)
    this.g.restore()
  }
  computer(time,mode='globe'){
    this.shadow(3,0,302,214)
    this.shadow(-17,190,295,93,3)
    this.shadow(178,181,44,60,15)
    this.wire([[177,5,154],[179,4,119],[243,3,96],[244,3,44],
      [247,4,-49],[166,3,-22],[192,3,19],[216,4,49],[273,5,-103],[128,13,-92]],5.4)
    this.wire([[-135,5,162],[-220,4,135],[-216,4,23],[-92,14,0]],4.9)
    for(let i=0;i<12;i++){
      const p=i/12
      const x=-171-14*p+12*p*p,z=127-47*p
      this.face('top',x,5,z,()=>this.ellipse(0,0,8,4.2,this.paper,2))
    }
    this.base()
    this.monitor(time,mode)
    this.keyboard()
    this.mouse()
  }
  firewall(){
    this.shadow(2,0,249,81)
    for(let j=0;j<5;j++){
      const n=j%2?5:4
      let x=-123
      for(let i=0;i<n;i++){
        const w=n===5&&(i===0||i===4)?30:61
        this.box(x+w/2,j*36,0,w-1,35,74,2.3,{
          top:this.tint,face:j===2&&i===2?this.tint:this.paper,
          front:()=>{this.line([4,30,w-6,30],1.4,this.dots)}
        })
        x+=w+1
      }
    }
    this.box(0,58,43,58,56,9,5,{face:this.screen,hatch:false,front:()=>{
      this.line([14,15,29,10,44,15,44,28,39,39,29,46,19,39,14,28,14,15],2.6,this.phosphor)
      this.line([23,27,28,32,37,21],3,this.phosphor)
    }})
  }
  router(){
    this.shadow(0,0,212,142)
    for(const x of [-84,84]){
      this.box(x,27,-55,9,124,10,3,{side:this.ink})
      this.box(x,25,-55,14,24,17,4,{face:this.tint,hatch:false})
    }
    this.box(0,0,0,194,19,132,6,{face:this.shade})
    this.box(0,13,0,212,48,146,7,{
      front:()=>{
        this.rect(9,10,194,26,3,this.screen,1.6)
        for(let i=0;i<8;i++){
          this.rect(18+i*18,15,13,13,1,this.phosphor,1.3)
          this.rect(20+i*18,18,9,5,0,this.screen,0)
        }
        for(let i=0;i<3;i++)this.ellipse(173+i*10,23,2.4,2.4,this.phosphor,0)
      },
      topDetail:()=>{
        this.vents(18,27,35,21,5)
        this.line([69,77,143,77,143,108,69,108,69,77],2.4)
        this.vents(78,85,8,14,8.1,3.6)
      },
      sideDetail:()=>this.vents(21,13,19,19,5)
    })
  }
  rack(){
    this.shadow(0,0,156,145)
    this.box(0,0,0,141,16,136,3,{face:this.ink})
    for(let n=0;n<5;n++){
      this.box(0,12+n*42,0,159,40,156,3,{
        sideDetail:()=>this.vents(28,8,22,23,5),
        topDetail:()=>this.vents(19,16,25,25,5),
        front:()=>{
          this.rect(8,7,142,26,3,this.screen,1.6)
          this.vents(17,13,19,14,4,1.85)
          for(let i=0;i<18;i++)this.line([17+i*4,13,17+i*4,26],1.6,this.phosphor)
          this.line([97,12,97,28],1.2,this.phosphor)
          for(let i=0;i<3;i++)this.ellipse(111+i*13,20,2.65,2.65,i===2?this.spark:this.phosphor,0)
        }
      })
    }
  }
  cloud(time=0){
    this.shadow(0,0,185,110,40,.56)
    // Two translated cloud contours and their connecting profile form a solid.
    const outline=(z,fill,hatch=false)=>{
      this.face('front',-126,192,z,g=>{
        g.beginPath()
        g.moveTo(46,146)
        g.bezierCurveTo(-9,143,-10,64,41,59)
        g.bezierCurveTo(49,-12,158,-17,170,53)
        g.bezierCurveTo(208,40,243,60,246,93)
        g.bezierCurveTo(249,123,229,146,199,146)
        g.closePath()
        this.style(fill,2.8)
        if(hatch){g.save();g.clip();this.hatch(-4,-5,261,168,4,.72,true);g.restore()}
      })
    }
    outline(-30,this.shade,true)
    for(let i=-27;i<=26;i+=3)outline(i,this.shade,false)
    outline(30,this.paper)
    this.face('front',-126,192,30,()=>this.globe(122,83,40,time,this.ink,this.paper))
  }
}
if (typeof module!=='undefined' && module.exports) module.exports=InkScene
