// The rack railway is one closed line. Every car and bogie samples the
// same arclength table, including when the reader reverses the camera.
window.Bay && (window.Bay.rail = ctx=>{
  const {T,group,scene,rad,tau,polar,add,norm,sub,Batch,move,clamp,mix}=ctx;
  const {cos,sin,PI,atan2,hypot}=Math;
  const steel=0x39455c,stone=0x937c82,trim=0xf0cf9c,gold=0xe69e54,dusk=0x444175;
  // Return to the hillside on both sides. The bay is crossed on the
  // longest part of the line. The west loop continues behind the funfair.
  function track(a) {
    const u=(a/rad%360+360)%360;
    const s=clamp((u-3)/38)*clamp((151-u)/35);
    const bend=s*s*(3-2*s);
    return polar(a,mix(51+1.69*sin(4*a),75+2.04*cos(a*6.4+.42),bend),10.6+2.4*(1-bend));
  }
  ctx.radius=a=>{const [x,,z]=track(a);return hypot(x,z);};
  const points=[],lengths=[0],steps=480;
  for(let i=0;i<=steps;i++) {
    const p=track(tau*i/steps);
    points.push(new T.Vector3(...p));
    if(i)lengths.push(lengths[i-1]+points[i].distanceTo(points[i-1]));
  }
  const L=lengths[steps];
  function along(s) {
    const d=(s%L+L)%L;
    let a=0,b=steps;
    while(b-a>1) {
      const k=(a+b)>>1;
      if(lengths[k]>d)b=k;
      else a=k;
    }
    return points[a].clone().lerp(points[b],(d-lengths[a])/(lengths[b]-lengths[a]));
  }
  function pos(a,side=0,height=0){
    const p=track(a);
    const t=norm(sub(track(a+.002),track(a-.002)));
    return add(p,[-t[2]*side,height,t[0]*side]);
  }
  const bed=new Batch(),details=new Batch();
  // Three lamps on the seaside parapet. Their real position, including
  // the curve of the line, determines where the landing links start.
  for(const [i,angle] of [-34,7,29].entries()){
    const f=angle*rad;
    const post=pos(f,2.35,0);
    const head=add(post,[0,3.18,0]);
    const finial=add(head,[0,1.36,0]);
    bed.rod(post,head,.15,steel,6,.086);
    bed.rod(head,finial,.44,trim,7,.25,.93);
    bed.rod(finial,add(finial,[0,.63,0]),.56,gold,7,.036,.69);
    const lamp=group(scene,...add(head,[0,.72,0]));
    ctx.mark('pier'+i,lamp);
    const halo=new Batch();
    halo.glow([0,0,.34],7.5,0xffc268,.95);
    halo.finish(lamp);
    const power=lamp.children[0].geometry.attributes.lamp;
    let lit=0;
    move(t=>{
      if(ctx.visit?.mooring!==i&&!lit)return;
      lit=clamp(lit+(ctx.visit?.mooring===i?1:-1)*ctx.delta*4);
      const a=lit*lit*(3-2*lit);
      power.setXY(0,7.5+a*(5+1.2*sin(5*t)),.95+a*.75);
      power.needsUpdate=true;
    });
  }
  const A=66,B=140,arches=7;
  // The keystones and soffits share a curved centre line with the rails.
  for(let j=0;j<arches;j++) {
    const a=mix(A,B,j/arches)*rad,b=mix(A,B,(j+1)/arches)*rad;
    const cut=.021;
    const c=a+cut,h=b-cut;
    const u0=pos(a);
    for(const [r,k,y,w,col] of [[2.73,-1.1,1.71,2.63,0x585976],[2.55,.61,.41,2.47,trim],[2.32,1.02,1.87,2.06,stone],[2.5,2.89,.36,2.55,trim]]) {
      bed.post(u0[0],k,u0[2],r,y,col,8,w);
    }
    for(let i=0;i<18;i++) {
      const f=PI*i/18,g=PI*(i+1)/18;
      const point=(t,side,k=0,top=false)=>{
        const theta=(h+c)*.5-cos(t)*((h-c)*.5+k/75);
        return pos(theta,side,top?-1.08:-7.48+(5.56+k)*sin(t));
      };
      for(const sign of [-1,1]) {
        const p=sign*1.95;
        bed.quad(point(f,p),point(g,p),point(g,p,0,true),point(f,p,0,true),0x555577,0,0x655d74,0xab8d86,0xaa908e);
        const q=p*1.018;
        const clave=trim;
        details.quad(point(f,q),point(g,q),point(g,q,.53),point(f,q,.53),i%2?0xba9a87:clave);
        if(sign>0) {
          details.quad(point(f,q+.03,.55),point(g,q+.03,.55),point(g,q+.03,.65),point(f,q+.03,.65),gold,.59);
        }
      }
      bed.quad(point(f,1.95),point(g,1.95),point(g,-1.95),point(f,-1.95),dusk);
    }
    for(const sign of [-1,1]) {
      const q=sign*1.96;
      bed.quad(pos(c,q,-7.48),pos(c,q,-1.06),pos(a-cut,q,-1.06),pos(a-cut,q,-7.48),0x88757a);
    }
    const light=pos(a,2.17,-3.52);
    details.post(...light,.23,.76,0xffc375,6,.32,.96);
    details.glow(add(light,[0,.4,0]),4.76,0xff9852,.86);
    details.glow(pos((a+b)/2,1.8,-2.5),5.38,0xff9e47,.49);
  }
  const n=180;
  for(let i=0;i<n;i++) {
    const a=tau*i/n,b=tau*(i+1)/n,deg=a/rad;
    const open=deg>20&&deg<180;
    for(const s of [-1,1]) {
      const side=2.06*s;
      bed.quad(pos(a,side,-1.26),pos(b,side,-1.26),pos(b,side,-.12),pos(a,side,-.12),steel,0,steel,stone,trim);
      if(open) {
        for(const h of [-1.09,-.38,.46,.85]){
          details.rod(pos(a,side,h),pos(b,side,h),h<0?.105:.047,h<0?trim:steel,4,h<0?.105:.047,h===-1.09?.33:0,false);
        }
        details.rod(pos(a,side,-.2),pos(a,side,.98),.071,steel,4);
        details.rod(pos(a,s*.815,.019),pos(b,s*.815,.019),.085,0x938e90,4,.085,0,false);
      }
    }
    bed.quad(pos(a,2.06,-.1),pos(b,2.06,-.1),pos(b,-2.06,-.1),pos(a,-2.06,-.1),steel);
    bed.quad(pos(a,2.06,-1.26),pos(b,2.06,-1.26),pos(b,-2.06,-1.26),pos(a,-2.06,-1.26),dusk);
    if((deg<A-1||deg>B-1)&&i%3===0) {
      const q=track(a);
      bed.post(q[0],0,q[2],1.9,q[1]-1.19,stone,7,1.32);
      bed.post(q[0],q[1]-2,q[2],1.32,.91,trim,7,2.09);
    }
    if(open && i%4===0) {
      const a1=a+tau*4/n;
      details.rod(pos(a,-1.87),pos(a,-1.87,5.3),.083,steel,5,.069);
      details.rod(pos(a,-1.87,4.91),pos(a,.56,4.91),.071,steel,4);
      details.rod(pos(a,-1.87,4.06),pos(a,-.79,4.91),.064,steel,4);
      details.rod(pos(a,0,4.81),pos(a1,0,4.81),.027,0x5e6170,3,.027,0,false);
      details.glow(pos(a,-1.78,4.52),1.4,0xffaa62,.64);
    }
  }
  ctx.stationary(bed.finish(scene),details.finish(scene,true));

  // Five related trains share a loading gauge, brass fittings and warm
  // cabin lighting. Each has a cab profile, glazing and roof of its own.
  const ruby=0,jade=1,midnight=2,post=3,tide=4;
  // Enamel, window surround, roof, stripe, rake of the windscreen.
  const fleet=[
    [0xb12e3e,0xffdda5,0x35405a,0xffbc5c,.12],
    [0x1e8079,0x274956,0x246167,0xffcf81,.36],
    [0x244577,0x18294d,0x536881,0xffcd77,.84],
    [0xc76834,0xeec080,0x254f52,0xffe6a8,.045],
    [0xe0d2b5,0x583450,0x604361,0x89dae1,.28]
  ];
  const oxford=0x20243c,leather=0x573440,cream=0xffe4ae,amber=0xffb75e;
  function carriage(line,car) {
    const g=new Batch(),fine=new Batch();
    const [body,frame,roof,accent,rake]=fleet[line];
    const cab=car===0?1:car===3?-1:0;
    const salon=car===2;
    const express=line===midnight,observation=line===jade,mail=line===post;
    const breakAt=express?2.52:line===ruby?3.22:2.98;
    // The inner roof corners need clearance on the tight descending bend
    // by the workshop. Keep the bogie centres and the train timing fixed.
    const half=3.86;
    const left=cab<0?-breakAt:-half,right=cab>0?breakAt:half;
    const width=right-left,center=(left+right)*.5;
    const side=(s,z=1.234)=>(x,y)=>[x,y,z*s];
    const panel=(b,p,l,r,y,h,c,v=0,top=c)=>{
      b.quad(p(l,y),p(r,y),p(r,y+h),p(l,y+h),c,v,c,top,top);
    };
    // Bevelled end platform. The outer windshield follows the rake, so the
    // leading and trailing cars read differently even at grazing angles.
    if(cab) {
      const end=(i,y)=>{
        const u=Math.abs(i);
        const inset=rake*clamp((y-1.48)/1.42);
        const corner=mail?.12:express?.61:.34;
        const x=[4.17-inset,4.17-inset,4.17-inset-corner*.41,breakAt][u];
        return [cab*x,y,Math.sign(i)*[0,.72,1.115,1.206][u]];
      };
      const glass=express?0x9acdda:observation?0x9cd4c5:0xffdb94;
      for(let i=-3;i<3;i++){
        const band=(bottom,top,c,v,upper=c)=>g.quad(end(i,bottom),end(i+1,bottom),end(i+1,top),end(i,top),c,v,c,upper,upper);
        band(.55,.73,oxford,.02);
        band(.73,1.42,body,.24);
        band(1.42,1.55,accent,.71);
        band(1.55,1.71,frame,.19);
        band(1.71,2.62,glass,.79,0x6b8399);
        band(2.62,2.86,frame,.23);
        band(2.86,3.04,roof,.14);
        g.tri(end(i,3.04),end(i+1,3.04),[cab*breakAt,3.04,0],roof,.12);
        if(i!==-3)fine.rod(end(i,1.68),end(i,2.7),i===0?.071:.087,oxford);
      }
      for(const s of [-1,1]){
        const light=cab===1?0xffeca9:0xff422f;
        const p=[cab*4.277,1.058,s*.54];
        g.rod([cab*4.148,p[1],p[2]],p,.221,gold,8,.194,.26);
        g.rod(p,[cab*4.321,p[1],p[2]],.183,light,8,.183,1);
        g.glow([4.44*cab,p[1],p[2]],cab===1?2.94:1.64,light,cab===1?.8:.94);
        fine.rod([breakAt*cab,1.56,1.209*s],[breakAt*cab,2.86,1.209*s],.085,frame);
      }
      g.box(4.148*cab,.598,0,.38,.181,1.97,steel);
      if(!express)g.box((4.13-rake)*cab,2.773,0,.38,.101,2.058,accent,0,.31);
      if(observation||mail){
        g.box(3.23*cab,3.16,0,.4,.412,.83,roof);
        g.box(3.44*cab,3.16,0,.053,.221,.56,cream,0,.8);
      }
    }
    g.box(0,.439,0,7.95,.295,2.19,oxford);
    g.box(center,1.02,0,width,.98,2.426,body,0,line===tide?.36:.22);
    g.box(center,2.186,0,width,1.394,2.4,frame,0,express?.13:.22);
    g.box(center,2.962,0,width+.114,.18,2.535,roof,0,.09);
    // Each gangway half follows its own carriage around the bend.
    for(const end of [-1,1])if(end!==cab){
      g.box(end*(half+.366),1.55,0,.78,1.9,1.63,oxford);
      for(const s of [-1,1])for(const fold of [.097,.283]){
        const x=end*(half+fold);
        panel(fine,side(s,.844),x-.035,x+.035,.647,1.81,0x777084,.18);
      }
    }

    // Stock-specific cast badges, kept large enough to read on the bridge.
    function badge(p,x,y){
      if(mail){
        panel(g,p,x-.37,x+.37,y-.193,.386,accent,.74);
        fine.line([p(x-.35,y+.172),p(x,y-.063),p(x+.35,y+.172)],.034,leather);
      }else if(observation){
        for(const s of [-1,1])g.tri(p(x,y-.11),p(x+s*.15,y+.122),p(x+s*.52,y+.176),accent,.7);
        g.tri(p(x-.08,y+.085),p(x+.08,y+.085),p(x,y+.266),accent,.9);
      }else if(express){
        for(const side of [-1,1]){
          g.tri(p(x,y-.246),p(x,y+.246),p(x+side*.131,y),accent,.96);
          g.tri(p(x,y-.112),p(x,y+.112),p(x+side*.543,y),accent,.78);
        }
      }else{
        for(const s of [-1,1]){
          g.quad(p(x,y+.24),p(x+s*.123,y+.067),p(x+s*.394,y),p(x,y-.247),accent,.87);
          g.quad(p(x+s*.36,y-.049),p(x+s*1.4,y+.063),
            p(x+s*1.54,y+.131),p(x+s*.44,y+.06),accent,.65);
        }
      }
    }
    function porthole(s,x,y,r){
      const p=side(s,1.256);
      const arc=(i,k)=>p(x+r*k*cos(tau*i/10),y+r*k*sin(tau*i/10));
      for(let j=0;j<10;j++){
        g.quad(arc(j,1.21),arc(j+1,1.21),arc(j+1,1),arc(j,1),gold,.48);
        g.tri(p(x,y),arc(j,1),arc(j+1,1),cream,.91);
      }
      panel(fine,side(s,1.277),x-r,x+r,y+.018,.047,frame);
    }
    function windowPane(s,l,r,index){
      const p=side(s,1.219),front=side(s,1.237);
      const x=(l+r)*.5,broad=observation||(salon&&express);
      const lo=express?1.726:line===tide?1.63:1.59;
      const hi=express?2.536:2.704;
      const sun=(index+car*2+line)%4;
      const light=[0xffb75e,0xffde96,0xffc679,0xffd890][sun];
      const glass=observation?0x91cec5:express?0x9eb7de:line===tide?0xe09caa:0xffe5aa;
      if(line===ruby||line===tide||mail&&salon){
        const arch=line===tide?.378:.239;
        panel(g,p,l,r,lo,hi-arch-lo,light,.91,0xffdb94);
        const crown=a=>p(x+.5*(r-l)*cos(a),hi-arch+arch*sin(a));
        for(let k=0;k<5;k++){
          const a=k*PI/5,b=(k+1)*PI/5;
          g.tri(p(x,hi-arch),crown(a),crown(b),glass,.84);
        }
        panel(fine,front,l,r,hi-arch-.04,.061,leather);
      }else{
        panel(g,p,l,r,lo,hi-lo,light,.96,glass);
        if(!broad)panel(fine,front,l,r,hi-.25,.058,oxford);
      }
      if(observation||express&&salon){
        panel(fine,front,x-.03,x+.03,lo,hi-lo,frame);
        fine.tri(front(r-.37,hi),front(r-.22,hi),front(r-.58,lo+.05),cream,.53);
      }
      if(line===ruby&&salon){
        for(const edge of [l,r]){
          fine.tri(front(edge,hi-.21),front(mix(edge,x,.46),hi-.21),front(edge,lo),body,.39);
        }
      }
      // Silhouettes at the windows, interspersed with little table lamps.
      const fg=side(s,1.246);
      if((index+car)%3===1){
        fine.tri(fg(x-.156,lo+.158),fg(x+.168,lo+.158),fg(x,lo+.357),0xffefd3,.98);
        panel(fine,fg,x-.023,x+.023,lo,.169,leather);
      }else if((index+line+car)%4!==0){
        const u=x+(index%2?-.118:.105);
        fine.quad(fg(u-.166,lo),fg(u+.155,lo),fg(u+.11,lo+.161),fg(u-.116,lo+.161),oxford);
        fine.tri(fg(u-.116,lo+.161),fg(u+.11,lo+.161),fg(u,lo+.246),oxford);
        const head=(a,h)=>fg(u+a,lo+h);
        fine.quad(head(-.067,.193),head(.072,.193),head(.107,.31),head(-.1,.31),leather);
        fine.quad(head(-.1,.31),head(.107,.31),head(.047,.386),head(-.058,.386),oxford);
      }
    }
    for(const s of [-1,1]){
      const sidewall=side(s),decal=side(s,1.251);
      panel(g,sidewall,left,right,.688,.073,accent,.58);
      panel(g,sidewall,left,right,1.416,.108,accent,.72);
      panel(g,sidewall,left,right,2.803,.066,accent,.49);
      const doorLeft=car!==3;
      const outer=doorLeft?left:right,sign=doorLeft?1:-1;
      const door=outer+sign*.738;
      panel(g,sidewall,door-.565,door+.565,.64,2.16,express?frame:body,.24);
      if(line===tide)porthole(s,door,2.105,.345);
      else panel(g,decal,door-.345,door+.345,1.588,.947,cream,.72,observation?0x85bfba:amber);
      panel(fine,decal,door-.28,door+.28,.836,.466,frame,.23);
      panel(fine,decal,door-.59,door+.59,.589,.07,trim,.47);
      for(const dx of [-.51,.51])panel(fine,decal,door+dx-.026,door+dx+.026,.67,2.07,accent,.57);

      // A separate, ribbed parcel van runs directly behind the post cab.
      const van=mail&&car===1;
      const L=left+(doorLeft?1.444:.215),U=right-(doorLeft?.215:1.444);
      const x=(L+U)/2;
      if(van){
        panel(g,sidewall,L,U,1.53,1.24,body,.2);
        for(const k of [-1,1]){
          const a=x+2.254*k;
          porthole(s,a,2.107,.435);
          panel(g,sidewall,x+1.33*k-.034,x+1.33*k+.034,.72,1.96,cream,.44);
        }
        for(let k=-3;k<=3;k++)panel(fine,decal,x-1.27,x+1.27,1.74+.241*k,.067,leather,.1);
        badge(side(s,1.283),x,1.746);
      }else{
        const count=observation?3:salon?4:cab?5:6;
        const gap=observation?.129:express?.21:.167;
        for(let j=0;j<count;j++){
          const a=mix(L,U,j/count),b=mix(L,U,(j+1)/count);
          windowPane(s,a+gap*.5,b-gap*.5,j);
        }
        if(line===tide){
          // Two narrow inlaid waves, offset between neighbouring coaches.
          for(let i=0;i<10;i++){
            const point=(j,h)=>decal(mix(L,U,j/10),1.048+.141*sin(.941*j+car*2.1)+h);
            g.quad(point(i,0),point(i+1,0),point(i+1,.11),point(i,.11),frame,.44);
            fine.quad(point(i,-.122),point(i+1,-.122),point(i+1,-.071),point(i,-.071),accent,.74);
          }
        }else{
          badge(decal,x,1.055);
          if(express||mail){
            for(let k=-1;k<=1;k++){
              const y=1.044+.119*k;
              panel(fine,decal,L+.21*Math.abs(k),x-.58,y,.055,accent,.67);
              panel(fine,decal,x+.58,U-.21*Math.abs(k),y,.055,accent,.67);
            }
          }
          if(observation)for(const i of [L,U])panel(fine,decal,i-.032,i+.032,.73,2.037,accent,.61);
        }
      }
      g.glow([x,2.096,s*1.45],3.07,0xff9d44,van?.18:.37);
      for(const x of [-2.54,2.54]){
        fine.rod([x,.378,s*.63],[x,.378,s*1.079],.383,0x272835,9);
        fine.rod([x,.378,s*1.086],[x,.378,s*1.143],.182,gold,8,.185,.18);
      }
    }
    // Different cross sections for the clerestory, panorama saloon and
    // streamliner. All roof details sit below the contact wire.
    function canopy(l,r,base,profile,c,lit=0){
      for(let j=1;j<profile.length;j++){
        const [u,y]=profile[j-1],[v,h]=profile[j];
        g.quad([l,y,u],[r,y,u],[r,h,v],[l,h,v],c,lit);
        for(const x of [l,r])g.tri([x,y,u],[x,h,v],[x,base,0],roof,.11);
      }
    }
    const l=left+.095,r=right-.095;
    if(observation){
      const height=salon?.886:car===1?.334:.588;
      const vault=[[-1.19,3.027],[-.97,3.03+height*.61],[-.54,3.03+height],[.54,3.03+height],[.97,3.03+height*.61],[1.19,3.027]];
      canopy(l,r,3.025,vault,car===1?roof:0x82c5bd,car===1?.12:.48);
      if(car!==1){
        for(let k=0;k<=6;k++)fine.line(vault.map(([z,y])=>[mix(l,r,k/6),y+.022,z]),.062,roof);
        for(const s of [-1,1])fine.rod([l,3.051+height,s*.541],[r,3.051+height,s*.541],.064,accent,4,undefined,.6);
      }
    }else if(express){
      const X=car===0?.51:0,Z=car===3?.51:0;
      canopy(l-Z,r+X,3.02,[[-1.23,3.02],[-.85,3.211],[.85,3.211],[1.23,3.02]],roof,.13);
      fine.box(center,3.24,0,width-.27,.133,.96,frame);
    }else if(mail){
      g.box(center,3.119,0,width-.3,.174,2.06,roof,0,.11);
      if(car!==1)for(const k of [-1,0,1]){
        const x=center+k*1.95;
        fine.box(x,3.347,0,.82,.248,.79,oxford);
        fine.box(x,3.48,0,.939,.076,1.078,accent,0,.24);
      }
    }else if(line===tide){
      canopy(l,r,3.02,[[-1.231,3.02],[-1.12,3.245],[-.756,3.48],[0,3.559],
        [.756,3.48],[1.12,3.245],[1.231,3.02]],roof,.14);
      for(const s of [-1,1])fine.rod([l,3.49,s*.754],[r,3.49,s*.754],.043,accent,4,undefined,.56);
      for(const x of [l+.65,r-.65]){
        fine.post(x,3.464,0,.317,.26,steel,8,.256);
        fine.post(x,3.721,0,.391,.142,gold,8,.121,.51);
      }
    }else{
      const h=.338;
      canopy(l,r,3.02,[[-1.24,3.027],[-.82,3.216],[.82,3.216],[1.24,3.027]],roof);
      const u=salon?left+.69:left+1.31,v=salon?right-.69:right-1.31;
      g.box((u+v)/2,3.193+.5*h,0,v-u,h,1.347,frame,0,.17);
      g.box((u+v)/2,3.217+h,0,v-u+.31,.115,1.642,roof);
      for(let j=0;j<6;j++)for(const s of [-1,1]){
        const x=mix(u,v,(j+.5)/6),w=(v-u)*.057;
        panel(fine,side(s,.697),x-w,x+w,3.227,h-.123,amber,.67);
      }
    }
    if(car===1){
      for(const z of [-.32,.32]){
        fine.line([[-1,3.32,z],[.15,4.05,z],[-.95,4.776,z],[-1.99,4.06,z],[-1,3.32,z]],.071,steel);
      }
      fine.rod([-.95,4.779,-.77],[-.95,4.779,.77],.075,steel,4);
      fine.box(-1,3.3,0,.737,.32,.96,steel);
    }
    const node=group(scene);
    g.finish(node);ctx.detail(fine.finish(node,true),106);
    return node;
  }
  const cars=[];
  for(let k=0;k<5;k++)for(let j=0;j<4;j++) {
    const car=carriage(k,j);
    if(!j)ctx.mark('train'+k,car,0,3,0);
    cars.push({car,offset:lengths[Math.floor(112*steps/360)]+L*k/5-j*8.65});
  }
  // Reuse the very same survey points and lead car on the small route
  // chart in the chronology, so reversing the reader reverses both.
  ctx.plan={
    path:points.filter((_,i)=>i%4===0).map((p,i)=>(i?'L':'M')+p.x.toFixed(2)+' '+(p.z*.51).toFixed(2)).join('')+'Z',
    train:cars[0].car
  };
  move(t=>{
    for(const {car,offset} of cars) {
      const distance=offset+5.21*t+(ctx.visit?.line||0)*46;
      const a=along(distance-2.54),b=along(distance+2.54);
      car.position.copy(a).lerp(b,.5);
      const v=b.sub(a);
      car.rotation.set(0,atan2(-v.z,v.x),atan2(v.y,hypot(v.x,v.z)),'YXZ');
    }
  });
});
