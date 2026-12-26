const HEAD = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 mouse, grid;
uniform float time, dark, shift, water, near, scale, height;
uniform vec3 quake;
uniform sampler2D land;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
`

export const VERTEX = `#version 300 es
void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}`

// Pass 1: the height of the land, one texel per 3px. Stored around zero, where half floats are finest.
export const LAND = HEAD + `
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.46;}return s;}
void main(){
  vec2 p=gl_FragCoord.xy*3.,u=(p+vec2(0.,shift))/440.;
  vec2 bend=vec2(fbm(u*.7+time*.012),fbm(u*.7+7.-time*.01));
  float e=fbm(u+bend*1.1)*1.08;
  float d=distance(p,mouse);
  e+=near*exp(-d*d/20000.)*.17;
  float ring=distance(p,quake.xy)-quake.z*520.;
  e+=.05*sin(ring*.045)*exp(-ring*ring/12100.)*exp(-quake.z*1.3)*step(0.,quake.z);
  color=vec4(e-.4,0,0,1);
}`

// Pass 2: sheets of cut paper lit by a low sun (or the cursor), and dot-matrix water below the waterline.
export const LOOK = HEAD + `
const float SHEETS=26.;
float rough(vec2 p){return texture(land,p/3./grid).r+.4;}
// B-spline: the edges are drawn from this one, so the coarse grid never shows.
float smoothLand(vec2 p){
  vec2 c=p/3.-.5,i=floor(c),f=c-i,f2=f*f,f3=f2*f;
  vec2 w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3;
  vec2 g0=w0+w1,g1=w2+w3,a=(i-.5+w1/g0)/grid,b=(i+1.5+w3/g1)/grid;
  return g0.y*(g0.x*texture(land,a).r+g1.x*texture(land,vec2(b.x,a.y)).r)+g1.y*(g0.x*texture(land,vec2(a.x,b.y)).r+g1.x*texture(land,b).r)+.4;
}
vec3 theme(vec3 light,vec3 night){return mix(light,night,dark);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,height-gl_FragCoord.y)/scale;
  float d=distance(p,mouse),e=smoothLand(p),z=e*SHEETS,sheet=floor(z);
  vec2 slope=vec2(dFdx(e),-dFdy(e))*SHEETS*scale;
  float steep=max(length(slope),1e-4),glow=near*exp(-d*d/52000.),under=water-e;
  vec2 sun=normalize(mix(vec2(-.75,-.66),(mouse-p)/(d+60.),near*.85)+1e-4);
  float lit=dot(-slope/steep,sun);
  // The cut edge of a sheet: bright and wide toward the light, thin and dark away from it.
  float wide=mix(.55,1.7,smoothstep(-.3,1.,lit));
  float edge=(1.-smoothstep(wide-.5,wide+.6,(z-sheet)/steep))*smoothstep(.004,.02,steep);
  vec3 col;
  if(under<0.){
    float rise=clamp((sheet/SHEETS-.2)/.55,0.,1.),shade=0.;
    col=theme(mix(vec3(.955,.957,.955),vec3(1.),rise),mix(vec3(.05,.053,.054),vec3(.17,.175,.172),rise));
    for(int i=1;i<=5;i++){float s=float(i);shade+=smoothstep(0.,.35,rough(p+sun*s*2.4)*SHEETS-sheet-1.)*(1.-s/6.5);}
    col*=1.-min(shade*.42,1.)*mix(.24,.78,dark);
    col+=glow*.05*dark*vec3(.55,1.,.75);
    vec3 rim=theme(mix(vec3(.74),vec3(.60,.63,.61),smoothstep(0.,1.,lit)),mix(vec3(.17),vec3(.62,.66,.64),smoothstep(-.1,1.,lit)));
    rim=mix(rim,theme(vec3(.06,.62,.38),vec3(.25,.92,.58)),glow*.9);
    col=mix(col,rim,edge*mix(.75,.95,dark));
  }else{
    // Dots that swell in rings along the shore.
    vec2 w=p+vec2(0.,shift),id=(floor(w/8.)+.5)*8.,q=id-vec2(0.,shift);
    float deep=water-rough(q),wave=.5+.5*sin(deep*105.-time*1.1+.6*sin(q.x*.012+time*.3));
    float r=(.1+.27*wave*wave)*8.*smoothstep(0.,.012,deep)*mix(1.,.55,smoothstep(.03,.18,deep));
    float warm=near*exp(-dot(q-mouse,q-mouse)/30000.);
    r+=warm*.8*step(0.,deep);
    vec3 ink=theme(mix(vec3(.80,.83,.815),vec3(.66,.71,.685),wave),mix(vec3(.10,.125,.115),vec3(.23,.28,.255),wave));
    ink=mix(ink,theme(vec3(.30,.70,.50),vec3(.13,.50,.32)),smoothstep(.04,0.,deep)*.75);
    ink=mix(ink,theme(vec3(.02,.5,.3),vec3(.5,1.,.76)),warm);
    col=theme(mix(vec3(.935,.948,.941),vec3(.915,.932,.924),smoothstep(0.,.2,under)),mix(vec3(.02,.026,.024),vec3(.012,.016,.015),smoothstep(0.,.2,under)));
    col=mix(col,ink,smoothstep(r+.55,r-.55,distance(w,id))*step(.3,r)*mix(.75,.8,dark));
    col+=edge*mix(-.05,.035,dark);
  }
  float shore=abs(under)*SHEETS/steep,line=1.-smoothstep(.35,1.35,shore);
  col=mix(col,theme(vec3(.05,.66,.4),vec3(.30,.95,.62)),line*.7+exp(-shore*.16)*.11*(1.-line));
  color=vec4(col+(hash(gl_FragCoord.xy)-.5)*.008,1.);
}`
