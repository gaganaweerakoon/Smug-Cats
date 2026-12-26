// Deterministic simulation. SI units inside Planck and pixels at the public boundary.
(function(P) {
'use strict';
const S=40, vec=(x,y)=>P.Vec2(x/S,y/S), distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(x,a,b)=>Math.min(b,Math.max(x,a));
const vel=(o,vx,vy)=>{ o.vx=vx; o.vy=vy; o.body.setLinearVelocity(vec(vx,vy)); };
const push=(o,x,y)=>{ if(o.body.isDynamic())vel(o,o.vx+x,o.vy+y) };
const weak=['bamboo','wood','paper','glass','ice','barrel','clay'];
const fuel=['bamboo','wood','paper','flesh','reinforced','barrel'];
const magic=['seal','crystal','flesh','mirror'];
const metal=['steel','iron','crystal','seal','mirror'];
// density, friction, restitution, durability
const mats={
  wood:[.75,.56,.11,53], bamboo:[.36,.48,.17,32], reinforced:[1.3,.62,.05,96],
  paper:[.16,.32,.01,11], clay:[1.35,.65,.08,45], glass:[.96,.34,.13,23],
  ice:[1,.04,.12,29], stone:[2.7,.72,.05,140], iron:[4,.4,.1,220],
  glacier:[2.1,.79,.03,245], granite:[3.6,.91,.02,385], steel:[4.7,.84,.02,475],
  crystal:[1.5,.52,.15,62], barrel:[.68,.53,.11,26], flesh:[1.2,.77,.3,75],
  mirror:[2,.2,1,120], seal:[1,.57,.09,54], ground:[1,.78,.09,Infinity],
  enemy:[1.45,.7,.14,55],hero:[2.1,.41,.2,Infinity],
  needle:[.45,.1,0,1], charge:[1,.6,.05,1],shot:[.5,.2,.05,1],portal:[0,0,0,Infinity]
};
// Armor campaign only. Multipliers follow the ability, including secondary
// projectiles. Light weapons lose effectiveness against dense footings.
const resistance={bamboo:.86,glass:1,wood:.54,reinforced:.35,ice:.78,glacier:.18,stone:.28,granite:.10,iron:.20,steel:.08,barrel:.63};
const specialty=[
  {bamboo:2,wood:1.7,ice:2,stone:.58}, {glacier:1.7,ice:2,iron:.55},
  {iron:1.65,steel:1.35,granite:.6}, {wood:2,reinforced:2.2,steel:.42},
  {glass:3,ice:2,stone:.6}, {glass:2,iron:.2}, {wood:2,reinforced:2,glacier:1.45},
  {stone:1.8,granite:1.7,steel:1.5}, {reinforced:1.7,wood:2},
  {glass:2,ice:2}, {stone:2,granite:1.65,steel:.65}, {glass:2,wood:1.8},
  {reinforced:1.7,iron:1.35}
];
const densities=[2.15,1.92,1.73,2.4,2.55,1.65,2.25,2.05,1.86,1.88,3.2,2,2.24];
function velocity(angle,power){
  const rad=clamp(angle,-55,89)*Math.PI/180, speed=clamp(power,0,1)*1000;
  return [speed*Math.cos(rad),-speed*Math.sin(rad)];
}
function sync(o){
  const b=o.body,p=b.getPosition(),v=b.getLinearVelocity();
  o.x=p.x*S; o.y=p.y*S; o.vx=v.x*S; o.vy=v.y*S; o.angle=b.getAngle();
}
function gap(o,p){
  if(o.r)return distance(o,p)-o.r;
  const c=Math.cos(o.angle),s=Math.sin(o.angle),dx=p.x-o.x,dy=p.y-o.y;
  return Math.hypot(Math.max(0,Math.abs(dx*c+dy*s)-o.w/2),Math.max(0,Math.abs(dy*c-dx*s)-o.h/2));
}
function along(x,y){
  const l=Math.hypot(x,y)||1;
  return [x/l,y/l];
}
globalThis.Sim=class Sim{
  static materials=mats;
  constructor(level){
    this.level=level; this.sling=level.sling||[190,455]; this.squad=[...level.squad];
    this.turn=0;this.events=[]; this.phase=1; this.time=0; this.score=0; this.serial=0; this.reason='';
    this.load();
  }
  load(){
    const phase=this.level.phases[this.phase-1];
    this.status='ready'; this.tick=0; this.clock=0; this.linkedTimer=0; this.hero=null;
    this.items=[]; this.contacts=[]; this.linked=!!phase.linked; this.revive=[];
    const world=this.world=new P.World(vec(0,680));
    const base=this.base=world.createBody();
    base.createFixture(P.Box(80,4,vec(640,760),0),{friction:.78,restitution:.09});
    base.setUserData({mat:'ground',hp:Infinity,body:base});
    const explicit=phase.objects.some(o=>o.target);
    for(const o of phase.objects)this.add({...o,target:!!o.target||(!explicit&&o.mat==='enemy')});
    // Pin reinforced joints at their bearing surfaces. Destroying either
    // body releases the hinge automatically, so a severed floor can tip.
    for(const o of this.items)for(const k of o.pins||[]){
      const support=this.items[k];
      const x=o.w>o.h?support.x:o.x;
      // Mortise the feet into the deck, but allow the lintel to tip when
      // either post is cut. No joint crosses an expansion gap between bays.
      const Joint=o.w>o.h?P.RevoluteJoint:P.WeldJoint;
      world.createJoint(new Joint({},support.body,o.body,vec(x,o.y+o.h/2)));
    }
    this.portals=this.items.filter(o=>o.mat==='portal');
    world.on('pre-solve',c=>this.before(c));
    world.on('post-solve',(c,j)=>{
      if(c.strike) this.contacts.push([...c.strike,j.normalImpulses.reduce((s,v)=>s+v,0)]);
    });
  }
  add(data){
    const {mat,x,y,ai,boss,index}=data, en=mat==='enemy';
    const r=data.r||(en?(boss?32:22):0), w=data.w||2*r,h=data.h||2*r;
    const [density,friction,restitution,life]=mats[mat];
    const type=data.motor||data.move?'kinematic':data.static||mat==='ground'||mat==='portal'?'static':'dynamic';
    const b=this.world.createBody({type,position:vec(x,y),angle:data.angle||0,angularVelocity:data.motor||0,bullet:!!data.shot,angularDamping:this.level.armor&&!data.shot?1.25:.12});
    const hp=data.invincible?Infinity:data.hp||(boss?91:life);
    const o={...data,id:++this.serial,kind:en?(boss?'boss':'enemy'):data.shot?mat:'block',
      x,y,w,h,r,vx:0,vy:0,spawnX:x,spawnY:y,angle:data.angle||0,body:b,hp,maxHp:hp,
      state:'idle',timer:0,burn:0,poison:0,cd:0,shield:false};
    if(o.tier){b.setAngularDamping(4);b.setLinearDamping(1.35)}
    b.setUserData(o);
    b.createFixture(r?P.Circle(r/S):P.Box(w/(S*2),h/(S*2)),{
      density:mat==='hero'?densities[index]:density,friction,restitution:mat==='hero'&&index===3?.46:restitution,
      isSensor:mat==='portal',filterGroupIndex:data.shot&&mat!=='shot'?-1:0});
    if(data.rope)this.attach(o,this.base,vec(...data.rope));
    this.items.push(o);
    return o;
  }
  attach(o,b,pt){
    const d=P.Vec2.distance(o.body.getPosition(),pt);
    o.tiedAt=this.clock; o.tiedAngle=o.angle;
    o.joint=this.world.createJoint(new P.RopeJoint({localAnchorA:b.getLocalPoint(pt),localAnchorB:vec(0,0),maxLength:d},b,o.body));
  }
  cut(o){
    if(o.joint&&!o.dead)this.world.destroyJoint(o.joint);
    o.rope=o.link=o.joint=null; this.emit('cut',o);
  }
  emit(type,o,extra){
    this.events.push({type,x:o.x,y:o.y,mat:o.mat,index:o.index,ai:o.ai,...extra});
  }
  preview(index,a,p){
    const [vx,vy]=velocity(a,p),[x,y]=this.sling,dots=[];
    for(let t=4;t<=120;t+=4){
      const py=y+t*vy/60+680*t*(t+1)/7200;
      if(py>578||x+vx*t/60>1310)break;
      dots.push({x:x+vx*t/60,y:py});
    }
    return dots;
  }
  launch(index,a,p){
    const slot=this.squad.indexOf(index);
    if(this.status!=='ready'||slot<0||this.level.fixed&&slot!==0||!Number.isFinite(a)||!Number.isFinite(p)||p<=0)return false;
    this.caster=index;this.turn++;this.rest=0;this.squad.splice(slot,1); this.status='flight'; this.tick=0; this.quiet=0;
    // Never resume a half-finished warning on the next throw. A wounded
    // guard can respond once per launch, even if its old cooldown was long.
    if(this.level.armor)for(const o of this.items)if(o.tier&&o.hp<o.maxHp){
      this.dropGuard(o);o.state='idle';o.timer=0;
    }
    const [x,y]=this.sling;
    const hero=this.hero=this.add({mat:'hero',shot:true,x,y,r:22,index,active:0,uses:index===12?3:1,radiusFX:0});
    vel(hero,...velocity(a,p)); this.emit('launch',hero); return true;
  }
  before(c){
    c.strike=null;
    const a=c.getFixtureA().getBody().getUserData(),b=c.getFixtureB().getBody().getUserData();
    const hero=a.mat==='hero'?a:b.mat==='hero'?b:null,other=hero===a?b:a;
    if(hero&&(hero.ghost&&!['ground','enemy','seal','crystal'].includes(other.mat)
        ||hero.active&&[0,2,6].includes(hero.index)&&weak.includes(other.mat))){
      c.setEnabled(false);
      if(!hero.ghost)this.contacts.push([hero,other,850,26]);
      return;
    }
    if(a.mat==='needle'||b.mat==='needle'){
      const needle=a.mat==='needle'?a:b,object=a===needle?b:a;
      if(!['enemy','stone','iron','ground','granite','glacier','steel'].includes(object.mat)){ c.setEnabled(false);return; }
    }
    if(!a.shot&&!b.shot&&Math.abs(a.vx-b.vx)+Math.abs(a.vy-b.vy)<55)return;
    const m=c.getWorldManifold(null);if(!m||!m.points[0])return;
    const va=a.body.getLinearVelocityFromWorldPoint(m.points[0]),vb=b.body.getLinearVelocityFromWorldPoint(m.points[0]);
    const speed=((va.x-vb.x)*m.normal.x+(va.y-vb.y)*m.normal.y)*S;
    if(speed>65||a.shot||b.shot)c.strike=[a,b,speed];
  }
  award(o,points){
    if(points<=0)return;
    this.score+=points;
    this.emit('points',o,{points,object:o.id});
  }
  dropGuard(o){
    o.shield=false;
    if(o.thread?.link===o&&!o.thread.dead)this.cut(o.thread);
    o.thread=null;
  }
  // A throw can upgrade a glancing debris hit to a direct or ultimate hit.
  // Repeated contacts, burn ticks and ricochets cannot stack past the strongest one.
  hitArmor(o,kind){
    const t=o.tier;
    const amount=t===1?100:kind==='ultimate'?[0,100,100,66,50][t]:
      kind==='direct'?[0,100,50,34,25][t]:25;
    if(o.turnHit!==this.turn){o.turnHit=this.turn;o.taken=0}
    const extra=Math.min(o.hp,amount-o.taken);
    if(extra<=0)return;
    // A raised ward catches the first piece of rubble. A strike always
    // lands, breaks the ward and interrupts the counter. No health refill.
    if(o.shield&&kind==='debris'&&o.hp<o.maxHp){
      o.shield=false;this.emit('pulse',o,{radius:o.r+16});return;
    }
    this.dropGuard(o);
    o.hp-=extra;o.taken+=extra;o.flash=24;
    if(t===2&&kind==='debris')o.blueEye=true;
    o.state='stagger';o.timer=30;
    const armorBreak=!!o.helmet&&o.hp<=50&&o.hp+extra>50;
    if(armorBreak)o.helmet=false;
    this.emit('wound',o,{object:o.id,hurt:extra,kind,hp:o.hp,armorBreak,tier:t,r:o.r});
  }
  damage(o,n,kind='debris'){
    if(o.dead||o.hp<=0||o.maxHp===Infinity||n<=0)return;
    if(o.tier){this.hitArmor(o,kind);return}
    if(o.shield&&!o.burn&&!o.poison)n*=.44;
    if(o.poison)n*=1.55;
    // Flying splinters lose energy against heavy masonry and packed ice.
    if(this.level.armor&&o.kind==='block'){
      if(kind==='debris')n*=resistance[o.mat]??.5;
      else if(kind==='direct')n*=o.static?.76:.88;
      else if(kind==='ultimate')n*=specialty[this.caster]?.[o.mat]??1;
    }
    o.hp-=n;
    if(o.ai&&n>17&&!o.shield){o.state='stagger';o.timer=30;}
  }
  collide(a,b,speed,impulse){
    if(a.dead||b.dead||a.hp<=0||b.hp<=0)return;
    if(b.shot&&b.mat!=='hero')return;
    if(a.mat==='needle'){ b.poison=(b.poison||0)+136;this.damage(b,24,'ultimate');a.hp=0;return; }
    if(a.mat==='shot'){ if(b.mat==='hero')push(b,-125,72);a.hp=0;return; }
    if(a.mat==='charge'){
      if(!a.stuck){
        a.stuck=b;a.offset=b.body.getLocalPoint(a.body.getPosition());
        a.body.setType('kinematic');a.body.getFixtureList().setSensor(true);vel(a,0,0);
      }return;
    }
    if(speed<85||impulse<.6){
      if(b.tier&&a.mat==='hero'&&speed>30&&impulse>.18)this.damage(b,1,a.active?'ultimate':'direct');
      return;
    }
    const hit=a.mat==='hero';
    const ultimate=hit&&a.active>0;
    // Planck's solved impulse incorporates relative normal speed, lever arm and effective mass.
    let power= Math.sqrt(impulse*speed)*.74;
    if(hit){
      if(a.active&&a.index===10){
        this.wave(a); a.active=0;
      }
      if(a.active&&a.index===6){ this.blast(a,150,85);a.active=0; }
      if(a.index===1&&magic.includes(b.mat)){b.burn=90;power*=1.7;}
      if(a.active&&a.index===2&&metal.includes(b.mat))this.arc(b,metal,70);
      power*=a.active?1.45:1;
      if(a.index===12&&a.uses===0)power*=1.6;
      if(b.rope&&speed>180)this.cut(b);
    }
    if(b.mat==='ground'&&!b.kind){if(hit&&power>18)this.emit('impact',a,{mat:'ground',power:Math.min(1,power/130)});return;}
    if(b.tier&&!hit&&(speed<118||power<12))return;
    if(b.mat==='enemy'&&!hit)power*=1.32;
    this.damage(b,power,hit?(ultimate?'ultimate':'direct'):'debris');
    if(power>18&&(hit||!a.shot&&a.id<b.id))this.emit('impact',b,{power:Math.min(1,power/130),index:hit?a.index:undefined});
  }
  blast(src,radius,power,filter=()=>true){
    this.emit('blast',src,{radius});
    for(const o of this.items)if(o!==src&&!o.dead&&filter(o)){
      const k=clamp(1-gap(o,src)/radius,0,1);
      if(k<=0)continue;
      const [dx,dy]=along(o.x-src.x,o.y-src.y);
      const kick=this.level.armor?Math.min(210,k*power*2.6)/Math.max(1,Math.sqrt(o.body.getMass())):k*power*4;
      push(o,dx*kick,(dy-.25)*kick);
      this.damage(o,power*k,src.shot?'ultimate':'debris');
    }
  }
  arc(src,allow,power){
    let from=src;
    const seen=new Set([src]);
    for(let step=0;step<(this.level.armor?(allow===magic?2:3):5);step++){
      const to=this.items.filter(o=>!seen.has(o)&&!o.dead&&o.hp>0&&(allow.includes(o.mat)||o.mat==='enemy')&&distance(o,from)<(this.level.armor&&allow===magic?117:165)).sort((a,b)=>distance(from,a)-distance(from,b))[0];
      if(!to)break;
      this.emit('chain',from,{tx:to.x,ty:to.y});seen.add(to);
      if(allow===magic)to.burn=84;
      this.damage(to,power,'ultimate');from=to;power*=.88;
    }
  }
  wave(h){
    const reach=this.level.armor?172:285;this.emit('pulse',h,{radius:reach});
    for(const o of this.items)if(!o.shot&&Math.abs(o.x-h.x)<reach&&o.y>=h.y-100){
      const scale=this.level.armor?.48:1;
      push(o,Math.sign(o.x-h.x)*240*scale,-320*scale);this.damage(o,['stone','iron','glacier','granite','steel'].includes(o.mat)?245:67,'ultimate');
    }
  }
  solid(h){
    if(h.ghost){
      h.ghost=false;h.active=h.uses=0;
      const valid=(x,y)=>!this.items.some(o=>o.kind==='block'&&o.mat!=='portal'&&gap(o,{x,y})<21.9);
      if(!valid(h.x,h.y)){
        const [x,y]=h.safe&&valid(...h.safe)?h.safe:this.sling;
        h.body.setPosition(vec(x,y));sync(h);
      }
      this.blast(h,94,46);
    }
  }
  activate(x,y){
    const h=this.hero;
    if(this.status!=='flight'||!h||h.dead||!h.uses)return false;
    if(h.ghost){this.solid(h);return true;}
    if(h.index===7&&h.active){
      for(const b of this.items)if(b.mat==='charge')b.fuse=Math.min(b.fuse,1+5*b.order);
      h.uses=0;return true;
    }
    if(h.cd)return false;
    const [dx,dy]=Number.isFinite(x)&&Number.isFinite(y)&&Math.hypot(x-h.x,y-h.y)>4?
      along(x-h.x,y-h.y):along(h.vx||1,h.vy);
    h.dx=dx;h.dy=dy;h.uses--;this.emit('ability',h);
    const shoot=(mat,i,r,velocity,spread)=>{
      const a=Math.atan2(dy,dx)+i*spread;
      const b=this.add({mat,x:h.x,y:h.y,r,shot:true,order:i+1,fuse:36+i*9});
      vel(b,Math.cos(a)*velocity,Math.sin(a)*velocity);
      b.body.setGravityScale(mat==='needle'?.15:1);return b;
    };
    switch(h.index){
      case 0:h.active=20; h.radiusFX=58;break;
      case 1:h.active=40; h.radiusFX=this.level.armor?88:132; this.arc(h,magic,94);break;
      case 2:h.active=14;vel(h,dx*1820,dy*1820);break;
      case 3:h.active=this.level.armor?34:52;h.radiusFX=this.level.armor?74:84;break;
      case 4:h.active=36;h.radiusFX=182;vel(h,h.vx*.47,h.vy*.47);break;
      case 5:h.active=15; for(let i=-3;i<=3;i++)shoot('needle',i,3,1450,.065);break;
      case 6:h.active=34;h.radiusFX=88;vel(h,dx*1310,dy*1310);break;
      case 7:h.active=47;h.uses=1;for(let i=-1;i<=1;i++)shoot('charge',i,8,670,.28);break;
      case 8:{
        const aim=Number.isFinite(x)&&Number.isFinite(y)?{x,y}:{x:h.x+dx*210,y:h.y+dy*210};
        const t=this.items.filter(o=>!o.shot&&o.mat!=='portal'&&distance(h,o)<410).sort((a,b)=>distance(a,aim)-distance(b,aim))[0];
        if(!t){h.uses++;this.events.pop();return false;}
        h.link=t;h.active=43;if(t.tier)this.damage(t,1,'ultimate');else if(this.level.armor)this.damage(t,46,'ultimate');
        h.joint=this.world.createJoint(new P.DistanceJoint({length:1.4,frequencyHz:2.6,dampingRatio:.47},h.body,t.body,h.body.getPosition(),t.body.getPosition()));
        break;
      }
      case 9:h.active=29;h.uses=1;h.ghost=true;h.safe=[h.x,h.y];break;
      case 10:h.active=100;h.body.getFixtureList().setDensity(9);h.body.resetMassData();vel(h,h.vx*.17,1350);break;
      case 11:h.active=47;h.radiusFX=this.level.armor?152:210;break;
      case 12:h.active=12;h.cd=4;vel(h,dx*1010,dy*1010);break;
    }
    return true;
  }
  updateHero(h){
    if(h.cd)h.cd--;
    if(!h.active)return;
    const i=h.index,end=!--h.active;
    if(i===0){
      const t=(h.active/19-.5)*.76;
      vel(h,1150*(h.dx*Math.cos(t)+h.dy*Math.sin(t)),1150*(h.dy*Math.cos(t)-h.dx*Math.sin(t)));
    }
    if(i===4&&end){ vel(h,h.dx*1220,h.dy*1220);this.emit('pulse',h,{radius:182}); }
    if(i===7&&end)h.uses=0;
    if(i===8&&end&&h.link)this.cut(h);
    if(i===9){
      if(!this.items.some(o=>o!==h&&o.kind==='block'&&o.mat!=='portal'&&gap(o,h)<21.9))h.safe=[h.x,h.y];
      if(end)this.solid(h);
    }
    if(i===6&&end)this.blast(h,135,68);
    for(const o of this.items){
      if(o===h||o.dead||gap(o,h)>h.radiusFX)continue;
      const dx=o.x-h.x,dy=o.y-h.y;
      // Contact with an active attack, including a swept blade or wave.
      if(o.tier&&([0,1,3,6].includes(i)||end&&[4,11].includes(i)))this.damage(o,1,'ultimate');
      switch(i){
        case 0:
          o.burn=0;
          if(weak.includes(o.mat))this.damage(o,14,'ultimate');
          if(o.mat!=='enemy')push(o,h.dx*25,h.dy*25);
          break;
        case 1:
          if(o.mat==='glacier'&&o.thawTurn!==this.turn){o.thawTurn=this.turn;this.damage(o,130,'ultimate')}
          if(magic.includes(o.mat)||o.mat==='enemy'||o.mat==='barrel'){
            o.burn=96;o.shield=false;this.damage(o,5);
          }break;
        case 3:
          if(o.rope)this.cut(o);
          if(weak.includes(o.mat)||o.mat==='reinforced')this.damage(o,65,'ultimate');
          else if(o.mat==='enemy')this.damage(o,12);break;
        case 4:
          if(end){push(o,h.dx*480,h.dy*480);if(this.level.armor)this.damage(o,18,'ultimate')}
          else push(o,-.32*o.vx,-.32*o.vy);
          break;
        case 6:if(o.mat==='glacier')this.damage(o,39,'ultimate');else if(fuel.includes(o.mat)||o.mat==='ice'){o.burn=90;this.damage(o,14);}break;
        case 11:{
          const m=Math.max(1,o.body.getMass());
          if(end){push(o,dx*8/m,dy*8/m);this.damage(o,57/m,this.level.armor?'ultimate':'debris');}
          else push(o,(-dx*.57-dy*.23)/m,(-dy*.57+dx*.23-25)/m);
          break;
        }
      }
    }
  }
  bolt(o,h,offset=0){
    const a=Math.atan2(h.y-o.y,h.x-o.x)+offset,dx=Math.cos(a),dy=Math.sin(a);
    const b=this.add({x:o.x+dx*(o.r+10),y:o.y+dy*(o.r+10),r:8,mat:'shot',shot:true,life:90});
    b.body.setGravityScale(0);vel(b,dx*430,dy*430);
  }
  // Shared with the warning renderer. No duplicate center bolt when a
  // surviving boss also has a spread attack.
  volley(o){
    const c=this.level.chapter;
    if(o.boss&&(c===12||c===13&&this.phase===3))return [-.42,0,.42];
    if(o.boss&&c===7&&this.phase>=2)return [0,.23];
    if(['poison','frost','summon'].includes(o.ai)||o.hp<o.maxHp)return [0];
    return [];
  }
  brain(o,h){
    if(!h||o.poison)return;
    const d=distance(o,h),ai=o.ai||'fear';
    if(o.timer)o.timer--;
    if(o.timer===0){
      if(o.state==='alert'){
        o.state='active';o.timer=29;this.emit('cast',o);
        switch(ai){
          case 'shield': case 'mirror': case 'counter':o.shield=true;break;
          case 'thread':{
            const t=this.items.find(a=>a.kind==='block'&&a.body.isDynamic()&&!a.rope&&!a.joint&&distance(o,a)<240);
            if(t){ t.link=o;this.attach(t,o.body,o.body.getPosition());o.thread=t; }
            break;
          }
          case 'teleport':if(o.destination){o.body.setPosition(vec(...o.destination));o.destination=null;}break;
          case 'drum':
            this.emit('pulse',o,{radius:280});
            for(const a of this.items)if(a.kind==='block'&&distance(a,o)<220&&a.body.isDynamic())a.body.setAngularVelocity(a.x<o.x?-1.4:1.4);
            break;
          case 'frost':case 'summon':
            if(!o.spawned&&!o.tier){
              this.add({x:o.x-82,y:o.y-22,w:18,h:86,mat:ai==='frost'?'ice':'crystal',static:true,life:96});
              o.spawned=true;
            }break;
          case 'poison':if(!o.tier)this.bolt(o,h);break;
          case 'fear':this.emit('pulse',o,{radius:360});if(d<360)push(h,-72,-39);break;
        }
        // An exposed survivor can still disrupt the next throw. Reuse the
        // alert window and projectile so the player has a chance to respond.
        if(o.tier)for(const angle of this.volley(o))this.bolt(o,h,angle);
        if(o.boss)this.bossAction(o,h);
      }else if(o.state==='active'){
        this.dropGuard(o);
        o.state='recover';o.timer=90;
      }else if(o.state==='idle'){
        if(d<520&&(!o.tier||o.hp===o.maxHp||o.warnedTurn!==this.turn)){
          if(o.tier)o.warnedTurn=this.turn;
          o.state='alert';o.timer=22;this.emit('alert',o);
          if(ai==='teleport')o.destination=[o.spawnX+(o.x<o.spawnX+10?55:-36),o.spawnY-12];
        }
      }else o.state='idle';
    }
    if(o.state!=='active')return;
    if(ai==='wind'&&d<410)push(h,1.5,-5);
    if(ai==='magnet')for(const b of this.items)if(b.mat==='iron'&&distance(o,b)<310)push(b,(o.x-b.x)*.065,(o.y-b.y)*.065);
    if((ai==='counter'||ai==='mirror')&&d<130&&h.x<o.x&&h.vx>0&&o.timer>9){
      push(h,-182,-100);o.timer=9;this.emit('pulse',o,{radius:130});
    }
    if(!o.tier&&ai==='regen'&&!o.burn&&this.items.some(a=>a.mat==='crystal'||a.mat==='flesh'))o.hp=Math.min(o.maxHp,o.hp+.42);
  }
  // The arena and simulation read the same moving hazards. Windup uses live
  // physics ticks, so a player can inspect a corridor for as long as needed.
  fields(){
    if(!this.level.boss&&!this.level.armor)return [];
    const c=this.level.chapter,p=this.phase,t=this.clock,fields=[];
    const field=(type,x,y,w,h,dx,dy,period=126,phase=0)=>{
      const tick=(t+phase)%period;
      fields.push({type,x,y,w,h,dx,dy,warning:tick<30,active:tick>=30&&tick<68,tick});
    };
    const alive=m=>this.items.some(o=>o.mat===m&&!o.dead);
    if(this.level.armor){
      const stage=this.level.stage
      if(c===2&&stage>=3&&this.items.some(o=>o.rope))field('silk',710,368+80*Math.sin(t/43),28,202,-5,1,124)
      if(c===4||c===9){
        field('updraft',536,385,96,340,0,-6,152)
        if(stage>=3)field('downdraft',805,385,90,340,0,6,152,78)
      }
      if(c===6&&alive('crystal'))field('dream',690,375,165,346,-3,1,144)
      if(c===7&&alive('paper'))field('sash',670+65*Math.sin(t/27),360,30,352,-6,-3)
      if(c===7&&p===2&&this.items.some(o=>o.boss))field('venom',925+105*Math.cos(t/24),358+95*Math.sin(t/24),74,74,-9,6)
      if(c===11&&stage>=2&&alive('glacier'))field('frost',790,400,120+72*Math.sin(t/30),240,-4,1,150)
      if(c===13&&alive('seal'))field('eclipse',685+88*Math.sin(t/46),356,46,416,-6,4,120)
      return fields
    }
    if(c===2&&p===2){
      for(const o of this.items)if(o.motor)field('silk',o.x,350+110*Math.sin(t/43),18,206,-4,1,124);
    }
    if(c===4&&p===2){
      field('updraft',540,362,112,376,0,-6,152);
      field('downdraft',912,362,112,376,0,6,152,84);
    }
    if(c===6&&p===2&&alive('crystal'))field('dream',842,356,205,370,-3,1,144);
    if(c===7&&p===1&&this.items.some(o=>o.target&&o.mat==='paper'))field('sash',690+65*Math.sin(t/27),360,30,352,-6,-3);
    if(c===7&&p===2){
      const o=this.items.find(a=>a.boss&&a.spawnX>900);
      if(o)field('venom',o.x+108*Math.cos(t/24),o.y+108*Math.sin(t/24),74,74,-9,6);
    }
    if(c===11&&p===2&&this.items.some(o=>o.boss)){
      const w=80+Math.min(168,Math.max(0,(t%150)-15)*3);
      field('frost',868,379,w,w,-4,1,150);
    }
    if(c===13&&p===4&&alive('seal'))field('eclipse',812+100*Math.sin(t/46),356,46,416,-6,4,120);
    return fields;
  }
  crossFields(h){
    if(!h||h.ghost||h.active&&[2,4,6].includes(h.index))return;
    for(const f of this.fields()){
      if(!f.active||Math.abs(h.x-f.x)>f.w/2||Math.abs(h.y-f.y)>f.h/2)continue;
      if(f.type==='silk'&&h.index===3&&h.active)continue;
      if(f.type==='frost'||f.type==='dream')vel(h,h.vx*.983,h.vy*.983);
      push(h,f.dx,f.dy);
    }
  }
  bossAction(o,h){
    const c=this.level.chapter,p=this.phase,d=distance(o,h);
    if(c===1&&p===1)for(const a of this.items)if(a.mat==='glass')a.shield=true;
    if(c===2&&p===3)for(const b of this.items)if(b.mat==='wood'&&!b.joint&&b.body.isDynamic()&&b.y<410){b.rope=[b.x,60];this.attach(b,this.base,vec(...b.rope));}
    if(c===3&&p===3&&this.items.some(a=>a.mat==='mirror'))o.shield=true;
    if(c===4&&p>=2)push(h,-63,p===2?-75:82);
    if(c===5&&p===2)for(const b of this.items)if(b.mat==='stone')push(b,-170,26);
    if(c===6&&p===2)for(const b of this.items)if(b.mat==='flesh'&&!b.burn)b.hp=Math.min(b.maxHp,b.hp+18);
    if(!o.tier&&c===7&&p>=2)this.bolt(o,h,.23);
    if(c===8&&p===2&&this.portals.length)this.bolt(o,this.portals[0]);
    if(c===9&&p===2){this.emit('chain',o,{tx:h.x,ty:h.y}); push(h,-85,60);}
    if(c===10&&p===3)for(const b of this.items)if(!b.shot&&b!==o&&distance(o,b)<180)push(b,-150,-120);
    if(c===11&&p===2&&d<380)push(h,-.13*h.vx,-.12*h.vy);
    if(!o.tier&&(c===12||c===13&&p===3))for(const a of [-.42,0,.42])this.bolt(o,h,a);
    if(!o.tier&&c===13&&p===4&&!o.burn)o.hp=Math.min(o.hp+20,o.maxHp);
  }
  upkeep(o,h){
    if(o.move){
      const [dx,dy,period]=o.move;
      const f=Math.sin(this.clock/(60*period)*2*Math.PI);
      vel(o,(o.spawnX+dx*f-o.x)*60,(o.spawnY+dy*f-o.y)*60);
    }
    if(o.life&&!--o.life)o.hp=0;
    if(o.flash)o.flash--;
    if(o.burn){o.burn--;if(!o.tier)this.damage(o,.82);}
    if(o.poison){o.poison--;if(!o.tier)this.damage(o,.41);}
    if(o.mat==='flesh'&&!o.burn&&o.hp>0&&o.hp<o.maxHp&&this.items.some(b=>b.mat==='crystal'))o.hp=Math.min(o.hp+.24,o.maxHp);
    if(o.mat==='enemy'&&o.hp>0)this.brain(o,h);
    if(o.mat==='charge'){
      if(o.stuck&&!o.stuck.dead)o.body.setPosition(o.stuck.body.getWorldPoint(o.offset));
      if(!--o.fuse){this.blast(o,this.level.armor?110:152,112);o.hp=0;}
    }
    if(o.rope){
      // Torsion of the bridle keeps a balanced suspended deck from capsizing
      // under round cargo. Both the spring and damping disappear on a cut.
      if(!o.r&&o.w>o.h&&o.body.isAwake()){
        const error=o.angle-o.tiedAngle,omega=o.body.getAngularVelocity();
        o.body.applyTorque(o.body.getInertia()*(-138*error-16*omega),false);
      }
      const [x,y]=o.rope,dx=o.x-x,dy=o.y-y;
      const t=h?clamp(((h.x-x)*dx+(h.y-y)*dy)/(dx*dx+dy*dy||1),0,1):0;
      if(h&&Math.hypot(x+t*dx-h.x,y+t*dy-h.y)<(h.active&&h.index===3?87:20)
          ||this.clock>o.tiedAt&&o.joint.m_u&&o.joint.getReactionForce(60).length()>15000)this.cut(o);
    }
    if(o.shot&&this.portals.length){
      if(o.portalCD){o.portalCD--;return;}
      const i=this.portals.findIndex(b=>distance(o,b)<b.r);
      if(i>=0){
        const b=this.portals[i^1];if(!b)return;
        this.emit('chain',o,{tx:b.x,ty:b.y});o.body.setPosition(vec(b.x,b.y));o.portalCD=18;
      }
    }
  }
  remove(o,broken){
    if(o.dead)return;
    o.dead=true;
    if(o.thread?.link===o)o.thread.link=o.thread.joint=null;
    for(const a of this.items)if(a.link===o){a.link=a.joint=null;}
    this.world.destroyBody(o.body);
    if(o===this.hero)this.hero=null;
    if(!broken||o.shot)return;
    this.emit('break',o,{tier:o.tier,boss:o.boss,r:o.r});
    if(o.mat==='enemy')this.award(o,o.reward||(o.boss?1000:600));
    else if(!this.level.armor)this.score+=100;
    if(o.mat==='barrel'&&this.level.armor)this.blast(o,89,84);
    else if(o.mat==='barrel'||o.ai==='bomb')this.blast(o,166,145);
    if(o.mat==='glass'&&!this.level.armor)for(const b of this.items)if(b.mat==='glass'&&gap(b,o)<58)this.damage(b,24);
    if(o.mat==='crystal')for(const b of this.items)if(b.shield)b.shield=false;
    if(o.protect)this.finish(false,'The protected relic broke');
    if(this.linked&&o.target){
      if(!this.linkedTimer)this.linkedTimer=360;
      this.revive.push({x:o.spawnX,y:o.spawnY,mat:o.mat,boss:o.boss,ai:o.ai,target:true,static:true,r:o.r,w:o.w,h:o.h});
    }
  }
  finish(win,reason=''){
    this.status=win?'won':'lost';this.reason=reason;
    this.emit(this.status,{x:640,y:315});
  }
  // Lesson-only follow-through. Advance bodies without processing hits,
  // timers, rewards or transitions after the demonstration has ended.
  settleDebris(){
    if(this.status!=='won'||this.level.id!=='lesson')return;
    this.world.step(1/60,8,4);
    for(const o of this.items)sync(o);
    this.contacts.length=0;
  }
  step(){
    if(this.status!=='flight')return;
    this.tick++;this.clock++;this.time++;
    if(this.hero)this.updateHero(this.hero);
    for(const o of this.items)this.upkeep(o,this.hero);
    if(this.level.boss||this.level.armor&&this.level.chapter>1)this.crossFields(this.hero);
    this.world.step(1/60,8,4);
    for(const o of this.items)sync(o);
    // Keep armored survivors within reach, including after barrel explosions.
    for(const o of this.items)if(o.tier&&o.hp>0){
      if(o.x<655||o.x>1254){
        o.body.setPosition(vec(clamp(o.x,655,1254),o.y));
        vel(o,-o.vx*.21,o.vy);sync(o);
      }
      if(Math.abs(o.vx)>310||o.vy< -460)vel(o,clamp(o.vx,-310,310),Math.max(-460,o.vy));
      if(o.y<115){o.body.setPosition(vec(o.x,115));vel(o,o.vx,Math.abs(o.vy)*.24);sync(o)}
    }
    for(const [a,b,s,j] of this.contacts){this.collide(a,b,s,j);this.collide(b,a,s,j);}
    this.contacts.length=0;
    for(const o of this.items)if(o.hp<=0||o.x>1390||o.x< -110||o.y>735||o.y< -780)this.remove(o,true);
    this.items=this.items.filter(o=>!o.dead);
    if(this.status==='lost')return;
    if(!this.items.some(o=>o.target)){
      if(!this.level.armor)this.score+=1000;
      if(this.phase===this.level.phases.length){this.score+=(this.level.spare||1000)*this.squad.length;this.finish(true);return;}
      if(!this.squad.length){this.finish(false,'No heads left for the next phase');return;}
      this.phase++;this.load();this.emit('phase',{x:640,y:320});return;
    }
    if(this.linkedTimer&&!--this.linkedTimer){
      for(const r of this.revive)this.add(r);
      this.revive=[];
    }
    const moving=this.items.some(o=>o.mat==='charge'||o.mat==='needle'||o.body.isDynamic()&&Math.hypot(o.vx,o.vy)>48);
    if(moving)this.quiet=0;else this.quiet++;
    if(this.level.armor&&!this.items.some(o=>o.tier&&Math.hypot(o.vx,o.vy)>45)&&(!this.hero||Math.hypot(this.hero.vx,this.hero.vy)<60)&&!this.items.some(o=>['charge','needle'].includes(o.mat)||o.kind==='block'&&o.body.isDynamic()&&Math.hypot(o.vx,o.vy)>55))this.rest=(this.rest||0)+1;else this.rest=0;
    if(this.tick>=224||this.quiet>=22||this.rest>=28){
      for(const o of this.items)if(o.shot)this.remove(o,false);
      this.items=this.items.filter(o=>!o.dead);
      if(this.squad.length)this.status='ready';else this.finish(false,'Out of heads');
    }
  }
};
})(globalThis.planck);
