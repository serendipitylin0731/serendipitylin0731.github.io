// A bandstand at the end of the promenade. Its floor, the approaching
// trestle and the moving instruments also appear in the water reflection.
window.Bay && (window.Bay.bandstand=ctx=>{
  const {scene,group,Batch,rad,tau,polar,add,move,clamp}=ctx;
  const {sin,cos,PI}=Math;
  const heading=238*rad;
  const pier=group(scene,...polar(heading,91),heading);
  const dark=0x182f47,blue=0x275175,teal=0x298888,jade=0x57b7a8,
    brass=0xbd7542,gold=0xffb955,ivory=0xffdf9c,red=0xb2363d,wood=0x804132;
  const base=new Batch(),lace=new Batch();
  // The circular plinth has a short companionway back to the seawall.
  base.box(0,2.02,-9.4,4.6,.53,6,wood);
  for(const s of [-1,1]){
    for(const z of [-10,-8,-6])base.post(s*2.16,-.68,z,.19,4.1,wood,6);
    base.rod([s*2.16,3.4,-11],[s*2.16,3.4,-6],.09,brass);
  }
  const ring=(y,r,h,col,r2=r,lit=0)=>base.post(0,y,0,r,h,col,32,r2,lit);
  ring(1.53,8.44,.39,dark,9.76);
  ring(1.92,9.76,.18,brass,9.8,.46);
  ring(2.1,9.81,.39,wood);
  ring(2.49,9.83,.11,gold,9.83,.65);
  ring(2.6,9.83,.11,wood);
  for(let i=0;i<24;i++){
    const a=i*tau/24,b=a+tau/24;
    base.post(...polar(a,8.45,-1),.31,2.89,wood,8);
    base.rod(polar(a,8.45,.12),polar(b,8.45,1.81),.115,brass);
    base.rod(polar(b,8.45,.12),polar(a,8.45,1.81),.115,brass);
    lace.rod(polar(a,9.74,2.34),polar(a,9.96,2.34),.103,ivory,5,.103,.98);
    lace.glow(polar(a,10.02,2.34),2.31,gold,.73);
  }
  for(let i=0;i<3;i++)ring(2.71+i*.22,8.8-i*.45,.22,i===2?0x99543e:brass);
  base.hoop([0,3.38,0],7.47,.045,ivory,1,56,.79);
  base.hoop([0,3.39,0],7.16,.074,dark,1,56,.61);
  // Enamel panels, tapered copper ribs, an octagonal clerestory and a
  // lantern. Shape the roof as a series of facets with a sweeping eave.
  const profile=[[9.92,12.23],[7.38,13.1],[6.2,14.08],[5.42,15.53],[3.9,16.76],[1.75,17.32]];
  for(let i=0;i<32;i++){
    const a=i*tau/32,b=(i+1)*tau/32;
    for(let j=1;j<profile.length;j++){
      const [r,h]=profile[j-1],[r2,h2]=profile[j];
      const tone=(i%4===0||i%4===3)?teal:blue;
      base.quad(polar(a,r,h),polar(b,r,h),polar(b,r2,h2),polar(a,r2,h2),tone,.28);
      if(i%2===0)lace.rod(polar(a,r,h+.04),polar(a,r2,h2+.04),.069,gold,4,.06,.68);
    }
    base.quad(polar(a,9.92,11.49),polar(b,9.92,11.49),polar(b,9.92,12.23),polar(a,9.92,12.23),dark,.34);
    const q=polar(a,9.98,11.83);
    lace.ball(...q,.113,.113,.113,ivory,5,4,1);
    lace.glow(q,1.28,ivory,.46);
    for(const h of [11.49,12.22])lace.rod(polar(a,9.94,h),polar(b,9.94,h),.08,gold,4,.08,.78);
  }
  for(const [r,y] of profile.slice(1))lace.hoop([0,y,0],r,.052,brass,1,32,.59);
  ring(17.28,2.24,.36,brass,1.95,.41);
  ring(17.64,1.53,1.26,0xffb94b,1.53,.88);
  for(let j=0;j<8;j++)base.post(...polar(j*PI/4,1.55,17.64),.122,1.38,dark,5);
  ring(18.9,2.12,1.65,teal,.26,.39);
  ring(20.47,.11,1.6,gold,.07,.89);
  base.ball(0,20.65,0,.37,.4,.37,ivory,8,4,.94);
  base.glow([0,18.24,1.55],6.1,0xff9a31,.88);
  ctx.pennant(pier,0,21.47,0,2.98,1.01);


  // Leave the front arch wide open. The gilded tracery follows the same
  // scallop on the inside of each bay and on the outer edge of the eaves.
  for(let j=1;j<8;j++){
    const a=j*PI/4,b=(j===7?9:j+1)*PI/4;
    const [x,,z]=polar(a,8.16);
    base.post(x,2.8,z,.46,1.78,blue,8,.4,.22);
    base.post(x,4.49,z,.26,6.89,teal,8,.22,.29);
    for(const y of [3.61,4.48,10.74,11.2])base.post(x,y,z,.39,.19,gold,8,.41,.68);
    base.rod([x,4.52,z+.26],[x,10.8,z+.26],.041,ivory,4,.041,.84);
    for(let k=0;k<14;k++){
      const p=(u,h=0)=>polar(a+(b-a)*u,8.16,8.19+2.97*Math.sqrt(Math.max(0,4*u*(1-u)))+h);
      const v=k/14;
      base.rod(p(v),p(v+1/14),.124,brass,5,.124,.67);
      lace.rod(p(v,-.21),p(v+1/14,-.21),.043,ivory,4,.043,.84);
      if(k%2===1){
        const lamp=p(v,-.53);
        lace.rod(p(v),lamp,.038,dark);
        lace.ball(...lamp,.136,.185,.136,ivory,4,3,1);
        lace.glow(lamp,1.41,0xffbc53,.45);
      }
    }
  }
  // Two ranks of pipes make a curved sound shell behind the percussion.
  for(let j=-13;j<=13;j++){
    const a=PI+j*.104,r=6.28;
    const [x,,z]=polar(a,r);
    const h=3.5+1.71*cos(j*.526)+.78*cos(j*.91);
    base.post(x,3.39,z,.288,h,brass,8,.274,.32);
    base.post(x,3.34+h,z,.312,.15,gold,8,.314,.88);
    base.post(x,3.5+h,z,.218,.05,dark,8);
    lace.rod([x,3.8,z+.286],[x,3.31+h,z+.286],.034,ivory,4,.034,.6);
  }
  // A blue bass drum with a raised compass on its front skin.
  const kick=[0,5.18,3.72],face=(z)=>add(kick,[0,0,z]);
  base.rod(face(-2.39),face(0),1.77,red,28,1.77,.48);
  base.rod(face(-.03),face(.06),1.69,blue,28,1.69,.5);
  for(const z of [-2.39,.08])base.hoop(face(z),1.77,.105,ivory,2,36,.71);
  base.hoop(face(.087),1.47,.04,gold,2,32,.89);
  for(let j=0;j<16;j++){
    const a=j*tau/16;
    const at=(r,z,offset=0)=>add(kick,[r*sin(a+offset),r*cos(a+offset),z]);
    lace.rod(at(1.78,-2.4),at(1.78,.1),.055,gold,4,.055,.72);
    if(j%2)continue;
    const tip=at(j%4?.75:1.21,.11);
    base.tri(tip,at(.36,.11,-PI/8),face(.16),ivory,.93);
    base.tri(tip,at(.36,.11,PI/8),face(.16),gold,.79);
  }
  ctx.mark('drum',pier,...face(.19));
  const cymbals=[],sticks=[];
  for(const s of [-1,1]){
    for(let j=0;j<2;j++){
      const x=s*(j?2.91:1.06),z=j?2.34:1.88;
      const y=(j?4.49:6.9)+.13*s,r=j?1.13:.94;
      base.post(x,3.34,z,.089,y-3.25,brass,5);
      base.post(x,y,z,r,1.18,j?teal:red,16,r,.42);
      for(const h of [0,1.17])base.post(x,y+h,z,r+.06,.083,ivory,16,r+.06,.68);
      for(let i=0;i<9;i++){
        const [u,,v]=polar(i*tau/9,r);
        lace.rod([x+u,y,z+v],[x+u,y+1.2,z+v],.052,gold,4,.052,.73);
      }
    }
    const x=4.31*s,y=8.18+s*.37;
    const cymbal=group(pier,x,y,1.5),disc=new Batch();
    base.post(x,3.34,1.5,.096,y-3.21,ivory,6);
    for(let i=0;i<3;i++)base.rod([x,4.76,1.5],add([x,3.35,1.5],polar(i*tau/3,1.16)),.077,brass);
    disc.post(0,-.21,0,1.36,.21,gold,21,.22,.61);
    disc.ball(0,.022,0,.22,.127,.22,ivory,7,3,.89);
    disc.hoop([0,-.18,0],1.36,.042,ivory,1,24,.94);
    disc.finish(cymbal);
    cymbals.push(cymbal);
    const wand=group(pier,2.76*s,9.62+.13*s,2.74),stick=new Batch();
    stick.rod([0,0,0],[-s*2.21,0,-.67],.091,gold,6,.058,.85);
    stick.ball(-s*2.21,0,-.67,.151,.151,.15,ivory,8,3,.93);
    stick.finish(wand);
    sticks.push(wand);
  }
  ctx.stationary(base.finish(pier),lace.finish(pier,true));


  // A revolving chase light under the eaves and around the apron. The
  // sticks, hanging cymbals and light path pick up speed for an encore.
  const revolve=group(pier),chase=new Batch();
  for(let i=0;i<4;i++)for(let k=0;k<9;k++){
    const a=i*PI/2-k*.08;
    const tone=i%2?jade:ivory;
    for(const [r,y] of [[10.08,11.8],[9.93,2.33]]){
      const p=polar(a,r,y);
      chase.ball(...p,.121-k*.009,.12-k*.009,.116,tone,4,2,1);
      chase.glow(p,1.92-k*.147,tone,.37-k*.038);
    }
  }
  chase.finish(revolve);
  const light=group(pier,...face(.27)),star=new Batch();
  star.glow([0,0,0],3.7,gold,.8);
  star.finish(light);
  const pulse=light.children[0].geometry.attributes.lamp;
  let last=0,since=-10,previousTurn=0,turn=0;
  move(t=>{
    const encore=ctx.visit?.encore||0;
    if(last!==encore){last=encore;since=t;previousTurn=turn;}
    const phase=clamp((t-since)/3.4);
    const energy=sin(PI*phase);
    const lift=phase-sin(phase*tau)/tau;
    const beat=t*2.95+tau*lift;
    turn=previousTurn+lift*(PI+tau*.125);
    revolve.rotation.y=t*2.95*.125+turn;
    for(let i=0;i<2;i++){
      const s=i===0?-1:1;
      const u=beat+(i?PI:0);
      const stroke=((1+cos(u))*.5)**3;
      sticks[i].rotation.z=s*(-.19+.87*stroke);
      cymbals[i].rotation.z=s*.17+(.086+.29*energy)*sin(3*u)*stroke;
    }
    pulse.setXY(0,2.6+energy*3.3,.14+.23*cos(beat)**6+.44*energy);
    pulse.needsUpdate=true;
  });
});
