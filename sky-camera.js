// The dolly follows one closed rail outside the island. Angles stay unwrapped
// across north. The in-between knots place the camera, not a second image.
window.Bay && (window.Bay.camera = ({camera,rad,polar,clamp,mix,T}) => {
  // azimuth, radius, altitude, equivalent focal length in viewport heights,
  // followed by the bearing, radius and elevation of each sight line.
  const marks=[
    [-10,202,51,1.31,   2,109,53],    // the moored airship
    [ 12,173,33,1.28,  14, 76,18],
    [ 37,135,20,1.35,  52, 63,21],    // college clock
    [ 64,126,13,1.31,  70, 70,12],
    [ 94,128,8.6,1.31, 106, 74,13],    // high tram crossing
    [123,137,9.8,1.26, 128, 67,13],
    [147,162,18,1.27, 162, 68,25.8],    // the instrument workshop
    [178,158,15,1.28, 181, 58,12],
    [207,188,10,1.225, 221, 74,18],    // wheel above the funfair
    [237,176,11,1.24, 241, 76,12],
    [271,182,16,1.27, 256, 94,19],    // the outer light
    [313,193,36,1.26, 314, 68,19]
  ];
  // The two layouts deliberately share the horizon while taking different
  // positions on the water. In a portrait frame the pilot can move a little
  // further offshore and face the next landmark earlier.
  const desktop=[
    [.712,.358],null,[.733,.426],null,[.65,.207],null,
    [.722,.234],null,[.579,.226],null,[.296,.382]
  ];
  const mobile=[
    [.511,.244],null,[.737,.246],null,[.627,.221],null,
    [.754,.219],null,[.758,.211],null,[.438,.251]
  ];
  const horizontals=[.54,.52,.532,.459,.438,.482,.54,.523,.49,.49,.539,.501];
  const horizons=[.38,.39,.44,.455,.32,.314,.332,.352,.304,.427,.42,.41];
  const extra=[15,11,27,14,15,5,7,5,6,10,24,12];
  const N=marks.length;
  const cyc=i=>(i%N+N)%N;
  const point=new T.Vector3();
  function cubic(a,b,c,d,t) {
    // Monotone tangent averages suppress nods when the crane changes direction.
    const tangent=(x,y)=>x*y<=0?0:2*x*y/(x+y);
    const s=t*(1-t);
    return mix(b,c,t*t*(3-2*t))+s*((1-t)*tangent(b-a,c-b)-t*tangent(c-b,d-c));
  }
  let lastAspect,lastHeight,lastStacked;
  const frames=[];
  function prepare(aspect,height,stacked) {
    lastAspect=aspect;
    lastHeight=height;
    lastStacked=stacked;
    const tall=clamp((1.22-aspect)/.55);
    // Follow the actual byline layout, including small landscape windows.
    const tablet=stacked?clamp((aspect-.65)/.14):0;
    const side=stacked?0:clamp((1.58-aspect)/.47);
    const short=aspect<1?clamp((745-height)/55):clamp((541-height)/56);
    for(let i=0;i<N;i++){
      const [bearing,r,h,f,b,r1,y]=marks[i];
      const lens=f*clamp(.418+.46*aspect,.573,1);
      const eye=r+extra[i]*tall+(i===0?tablet*17+tall*short*15+side*34:0);
      const middle=i%2===1;
      const pitch=(i===0?.054:i===11?.156:i===1?.141:.046);
      let u=mix(horizontals[i],.5,tall);
      let horizon=mix(horizons[i],.312,tall);
      let a=bearing;
      if(middle){
        a=mix(bearing,[0,23,0,74,0,126,0,181,0,236,0,309][i],tall);
      }else{
        let x=mix(.5,mix(desktop[i][0],mobile[i][0],tall),Math.min(1,1.91/aspect));
        let screenY=mix(desktop[i][1],mobile[i][1],tall);
        // A tablet stacks the byline below the hull. A short phone has
        // room beside the greeting, but no empty row above it.
        if(i===0){
          x=stacked?mix(x,.5,tablet):mix(x,.728,side);
          screenY=stacked?mix(screenY,.242,tablet)+.01*short*tall:mix(screenY,.348,side);
        }else if(i===10){
          x=mix(x,aspect<1?.787:.423,short);
          screenY=mix(screenY,aspect<1?.26:.35,short);
        }
        // Solve for the bearing from the desired image coordinate. Changing
        // the field of view now keeps the town still instead of panning it.
        const slope=(x-u)*aspect/lens;
        const alpha=Math.atan(slope);
        const delta=Math.asin(clamp(eye*Math.sin(alpha)/r1,-.85,.85))-alpha;
        a=b-delta/rad;
        const z=eye-r1*Math.cos(delta),shift=h-y;
        const depth=z*Math.cos(pitch)+shift*Math.sin(pitch);
        u=x-lens*r1*Math.sin(delta)/depth/aspect;
        horizon=screenY+lens*(z*Math.sin(pitch)-shift*Math.cos(pitch))/depth-lens*Math.tan(pitch);
      }
      frames[i]=[a,eye,h,lens,pitch,u,horizon+lens*Math.tan(pitch)];
    }
  }
  function place(distance,aspect,pointer,t,options={}){
    const height=options.viewportHeight||900;
    const stacked=options.stacked??(aspect<=1.1);
    if(aspect!==lastAspect||height!==lastHeight||stacked!==lastStacked)prepare(aspect,height,stacked);
    const get=(j,n)=>frames[cyc(j)][n]+(n===0?360*Math.floor(j/N):0);
    function sample(at,n){
      const s=at*2,i=Math.floor(s),k=s-i;
      return cubic(get(i-1,n),get(i,n),get(i+1,n),get(i+2,n),k);
    }
    // Short cuts use a single crane move. Flying the low coastal spline at
    // triple speed would dip to water level and pull up at every station.
    // Both ends use the exact composition of the regular tracking shot.
    const {start,span}=options;
    const fly=Math.abs(span)>=1.5;
    const q=fly?clamp((distance-start)/span):0;
    const high=16*q*q*(1-q)*(1-q);
    const overview=[0,221,55,1.123*clamp(.418+.46*aspect,.615,1),.19,.5,.554];
    function value(n){
      if(!fly)return sample(distance,n);
      const a=sample(start,n),b=sample(start+span,n);
      return n===0?mix(a,b,q):mix(mix(a,b,q),overview[n],high);
    }
    const bearing=(value(0)+pointer[0]*.33+.12*Math.sin(.16*t))*rad;
    const radius=value(1), altitude=value(2)+pointer[1]*.27+.18*Math.sin(.29*t);
    const lens=value(3);
    camera.position.set(...polar(bearing,radius,altitude));
    camera.rotation.set(-value(4),bearing,0,'YXZ');
    camera.aspect=aspect;
    camera.fov=2*Math.atan(.5/lens)/rad;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8]=1-2*value(5);
    camera.projectionMatrix.elements[9]=2*value(6)-1;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    if(options.frame)options.frame(camera,aspect,t);
  }
  // Measure the projected motion of a landmark. Typography can follow
  // the masonry it belongs to without measuring or shifting the DOM.
  place.project=(index,distance,aspect,options)=>{
    const m=marks[cyc(index*2)];
    place(distance,aspect,[0,0],0,options);
    point.set(...polar(m[4]*rad,m[5],m[6]));
    const depth=-point.applyMatrix4(camera.matrixWorldInverse).z;
    point.applyMatrix4(camera.projectionMatrix);
    return {x:point.x*.5,y:-point.y*.5,depth};
  };
  return place;
});
