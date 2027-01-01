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
    [207,169,10,1.26, 221, 74,18],     // wheel above the funfair
    [228,163,13,1.26, 230, 79,13],
    [238,151,18,1.31, 238, 91,10],     // open-air bandstand
    [256,166,17,1.25, 250, 86,11],
    [271,182,16,1.27, 256, 94,19],    // the outer light
    [313,193,36,1.26, 314, 68,19]
  ];
  // The two layouts deliberately share the horizon while taking different
  // positions on the water. In a portrait frame the pilot can move a little
  // further offshore and face the next landmark earlier.
  const desktop=[
    [.714,.373],null,[.731,.376],null,[.65,.287],null,
    [.714,.338],null,[.242,.505],null,[.5,.55],null,[.267,.473]
  ];
  const mobile=[
    [.511,.254],null,[.737,.267],null,[.627,.269],null,
    [.694,.285],null,[.713,.284],null,[.713,.284],null,[.302,.346]
  ];
  const horizontals=[.54,.52,.532,.459,.438,.482,.54,.523,.49,.312,.50,.427,.539,.501];
  const horizons=[.38,.39,.44,.455,.32,.314,.332,.352,.304,.468,.483,.476,.42,.41];
  const extra=[15,11,27,14,15,5,14,5,30,14,26,13,24,12];
  const N=marks.length;
  const cyc=i=>(i%N+N)%N;
  const point=new T.Vector3();
  const workshop=new T.Vector3(...polar(marks[6][4]*rad,marks[6][5],marks[6][6]));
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
    const width=aspect*height;
    const phoneSide=!stacked&&height<=500;
    for(let i=0;i<N;i++){
      const [bearing,r,h,f,b,r1,y]=marks[i];
      const lens=f*clamp(.418+.46*aspect,.573,1);
      const eye=r+extra[i]*tall+(i===0?tablet*17+tall*short*15+side*34:0);
      const middle=i%2===1;
      const pitch=(i===0?.054:i===13?.156:i===1?.141:.046);
      let u=mix(horizontals[i],.5,tall);
      let horizon=mix(horizons[i],.312,tall);
      let a=bearing;
      if(middle){
        a=mix(bearing,[0,23,0,74,0,126,0,181,0,217,0,240,0,309][i],tall);
      }else{
        let x=mix(.5,mix(desktop[i][0],mobile[i][0],tall),Math.min(1,1.91/aspect));
        let screenY=mix(desktop[i][1],mobile[i][1],tall);
        // A tablet stacks the byline below the hull. A short phone has
        // room beside the greeting, but no empty row above it.
        if(i===0){
          x=stacked?mix(x,.5,tablet):mix(x,.728,side);
          screenY=stacked?mix(screenY,.242,tablet)+.01*short*tall:mix(screenY,.348,side);
        }else if(aspect<1)screenY+=.043*short;
        if(phoneSide&&i===0)screenY=.313;
        if(i===6&&(width<=900||stacked||phoneSide)){
          x=.699;
          screenY=.279+.053*short;
        }
        if(i===8&&width>960&&!stacked&&!phoneSide){
          // The wheel sits under the heading, in the middle of the left
          // column even as browser zoom changes the CSS viewport.
          x=.5-.324*.846;
          u=x-.037*Math.min(1,1.91/aspect);
          screenY=.433;
        }else if(i===8||i===10&&(width<=960||stacked||phoneSide)){
          x=.715;
          screenY=.281+.056*short;
        }
        if(phoneSide&&i===12)screenY=.423;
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
    // Keep the armillary centred as the reader approaches its workshop.
    // Blend back onto the main rail when leaving via chapter navigation.
    const stop=cyc(distance*2)*.5;
    if(options.workshop||options.visit?.shelf){
      const q=clamp(1-Math.abs(stop-3));
      const push=.056*(options.workshop||0)+.095*(options.visit?.shelf||0);
      camera.position.lerp(workshop,push*q*q*(3-2*q));
    }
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
