// Moon road scorebook. All calls are pure, shared by the client and the replay runner.
(()=>{
'use strict';
const unlocks=[0,4,10,16,23,32,48,64,80,96,112,128,144];
const chapters=[
['The Whispering Village','Kamanue','The sun has missed breakfast. A gray head stole the dawn bell.','You cannot possibly ring that bell.','I am, technically, a clapper.'],
['Threads Under the Moon','Rui','A silver trail leads uphill. Every cedar is tied to the next.','My web can hold a mountain.','Can it hold a boar at speed?'],
['Lanterns of the Lost Marsh','Mukago','Lanterns wink over black water. Only the true ward casts a gold ring.','A thousand faces. Which is mine?','The annoyed one. Ah.'],
['The Running Wind','Wakuraba','A gust carries the bell east. The cats appoint themselves weather.','You cannot catch the wind.','We caught a curtain once.'],
['The Stone Below','Rokuro','The wind dies underground. A distant bell rattles every pebble.','This vault is earthquake proof.','Did you test it for cats?'],
['The Midnight Express','Enmu','The bell boards a sleeper train. Nobody bought a ticket.','Tickets, please.','We are the luggage.'],
['Twins of the Lantern District','Daki & Gyutaro','Two pawnbrokers have split the bell into equal, noisy halves.','One cat against the two of us?','Count again after the wall falls.'],
['The Porcelain River','Gyokko','The reunited bell vanishes down a painted jar. A second jar hiccups.','My collection is priceless.','Excellent. We have no money.'],
['The Tempest of Emotions','Hantengu','On the ridge, thunder drowns out the chime. Every echo has a temper.','You have angered the whole sky.','Can we speak to the quiet bit?'],
['The Compass Courtyard','Akaza','All compass needles point to the same smug expression.','I know where you will land.','That makes one of us.'],
['The Frozen Lotus','Doma','One note hangs frozen in the air. It sounds suspiciously like a meow.','Here even time stands still.','Then breakfast is still warm.'],
['The Crimson Moon','Kokushibo','A red moon locks the last gate. Something behind it is purring.','I have seen every possible approach.','Even sideways?'],
['Before the Sunrise','Muzan','A moving castle keeps the sun in a box. The bell needs one final push.','Why fight so hard for the dawn?','We like to sleep in it.']
].map(([name,boss,intro,taunt,retort])=>({name,boss,intro,taunt,retort}));
const tutorial=[
'Drag the head back, aim with the dots and release. Tap in flight to bend the stream.',
'Ignite Bloodflame near a crystal. The fire jumps between neighbors.',
'Tap along the line of the target. Thunder can travel through iron.',
'Spin just before the bridge. Both blades can cut its supports.',
'Cast Still Water before a moving hazard and let the wave carry through.',
'Fire needles through a gap. Poison stops a guard from healing.',
'Start Flame Charge in front of dry timber to keep burning through.',
'Scatter three bombs above the roof. Tap again to detonate.',
'Aim the ribbon at a heavy block to swing it out of place.',
'Enter mist before the wall. Tap again in a clear space to return.',
'Get above the target and dive. The shock runs along the ground.',
'Draw loose blocks into a vortex, then let them fly.',
'Tap successive points to turn around obstacles. Spend up to three bends.'
];
const tactics=[
'Aim for the lower beams. Dropping the roof counts, too.',
'Cut a line or knock the hanging deck sideways.',
'Follow the gold marks. Other heads are distractions.',
'Lead moving targets or destroy their landing pads.',
'Try a high shot over stone or strike the supporting crystal.',
'Strike the links before the carriages slide past.',
'Clear both marks in rapid succession when the chain appears.',
'Ceramic shatters easily. Watch for teleport warnings.',
'Take out the source of a warning before it can fire.',
'Time a second approach after a counter.',
'Fire opens a passage through ice. Watch for new frost.',
'Break the high supports to rain debris on the lower wards.',
'Plan each launch around the movement of the rooms.'
];
const materials={w:'wood',b:'bamboo',r:'reinforced',p:'paper',c:'clay',g:'glass',i:'ice',s:'stone',h:'iron',q:'crystal',x:'barrel',f:'flesh',m:'mirror',l:'seal'};
const enemies=['fear','thread','mirror','wind','magnet','regen','poison','teleport','drum','counter','frost','shield','summon'];
// Column a..k, module, height 0..4, material, optional payload and AI override.
function compose(recipe,c,override,phaseNo=1){
const objects=[], targets=new Set();
let linked=recipe.includes('&');
let command='';
function put(x,y,w,h,mat,options={}){const o={x,y,w,h,mat,...options}; objects.push(o); return o;}
function mark(o,description){o.target=true;targets.add(description);return o}
for(const token of recipe.replaceAll('&','').trim().split(/ +/)){
const [col,shape,num,m,payload,aiCode]=token;
if(!/^[a-k][A-Z][0-4][wbrpcgishqxfml][*!+$%?#^]?[0-9a-d]?$/.test(token))throw Error('Unknown token '+token);
const n=Number(num), x=col==='k'?1204:432+78*(col.charCodeAt(0)-97), base=600, y=base-91*n;
const mat=override||materials[m], box=(dx,dy,w,h,material=mat,o)=>put(x+dx,y+dy,w,h,material,o);
let cap,top=y, floating=false, travel=null;
const plinth=(height=n,material='ground')=>put(x,base-height*45.5,112,height*91,material,{static:true});
const timber=(h,l=0,material=mat,w=124)=>{
 const b=base-h*91;
 for(const d of [-1,1])put(x+l+d*(w/2-17),b-37,19,74,material);
 return put(x+l,b-82.5,w,17,material);
};
switch(shape){
case 'U': // layered bunker. The resident is sheltered inside the upper bay.
 for(let h=0;h<n;h++)cap=timber(h,0,h===n-1?mat:'wood',140);
 top+=91;break;
case 'C': // kiln with breakable shutter, lintel and open firing slit
 for(let h=0;h<n-1;h++)cap=timber(h,0,mat,142);
 box(-60,72,18,38,'glass'); box(60,54,20,74,mat);
 box(-60,27,18,18,'paper',{static:true});
 cap=box(0,8,142,16,mat,{static:true});top+=91;break;
case 'N': // floating canopy over a single raised lantern
 cap=box(0,-73,148,16,mat,{static:true});
 box(60,-35.5,16,59,mat,{static:true});
 box(0,0,139,12,mat,{static:true});top-=6;break;
case 'S': // narrow column with overhanging balance beam
 box(0,(91*n+16)/2,28,91*n-16,mat);cap=box(0,8,146,16,'wood');break;
case 'T':for(let h=0;h<n;h++)cap=timber(h); break;
case 'B':for(let h=0;h<n;h++)cap=timber(h,0,h===0?'glass':mat,145-16*h); break;
case 'A': // open arch with a barrel in the sheltered bay
 for(let h=0;h<n;h++)cap=timber(h,0,h%2?'wood':mat,144);
 put(x,579,39,42,'barrel'); break;
case 'E': // alternating cantilevers
 for(let h=0;h<n;h++){
 const z=base-h*91;
 put(x+(h%2?-15:15),z-37,54,74,mat);
 cap=put(x,z-82.5,136,17,h%2?'wood':mat);
 }break;
case 'L': // steep masonry stairs
 for(let h=0;h<n;h++)cap=put(x+8*h,base-h*91-45.5,142-27*h,91,mat);break;
case 'I':cap=box(0,45.5*n,36,91*n);break;
case 'G':cap=plinth();break;
case 'F':cap=box(0,9,136,18,mat,{static:true});break;
case 'H':cap=box(0,10,143,20,mat,{rope:[x,116]});break;
case 'V': // a swinging counterweight
 cap=box(0,36,72,72,mat,{rope:[x,122],r:36});break;
case 'P':cap=box(0,16,103,32,mat,{move:[0,33,2.9]});floating=true; travel=[0,33,2.9];break;
case 'M':cap=box(0,12,130,24,mat,{move:[42,0,3.2]});floating=true; travel=[42,0,3.2];break;
case 'W':cap=box(0,0,131,17,mat,{motor:(c%2?1:-1)*1.6});break;
case 'D':for(let d=-1;d<=1;d++)cap=box(56*d,n*45.5,15,n*91,mat);break;
case 'J': // stored energy along a low-friction ramp
 cap=box(0,12,139,16,'ground',{static:true,angle:.205});
 box(-36,-36,62,62,mat,{r:31,rope:[x-101,y-36]});break;
case 'R': // stacked explosive workshop
 for(let h=0;h<n;h++)for(let d=-1;d<=1;d++)cap=put(x+d*45,base-45*h-22.5,44,45,h===0&&d===0?'barrel':mat);
 top=base-n*45;break;
case 'O':cap=box(0,0,60,60,'portal',{r:30});break;
case 'Q':floating=true;break;
default:throw Error('Unknown module '+shape)
}
const mount=(r,material,extra={})=>put(x,top-r,r*2,r*2,material,{r,...(travel?{move:travel}:floating?{static:true}:{}),...extra});
const ai=aiCode?enemies[parseInt(aiCode,16)]||'bomb':enemies[c-1];
switch(payload){
case '!':mark(mount(32,'enemy',{boss:true,ai}),'boss');break;
case '*':mark(mount(22,'enemy',{ai}),'guards');break;
case '%':mount(22,'enemy',{ai});break;
case '$':mark(mount(24,'seal'),'seals');break;
case '+':mark(mount(24,'crystal'),'crystals');break;
case '^':mark(mount(24,'barrel'),'barrels');break;
case '?':mount(23,'seal',{protect:true});break;
case '#':mark(cap,'beams');break;
}
}
if(!targets.size)throw Error('No win condition: '+recipe);
command=[...targets].map(t=>({boss:'Defeat the boss',guards:'Clear the guards',seals:'Break the seals',crystals:'Shatter crystals',beams:'Break marked supports',barrels:'Ignite the barrels'})[t]).join(' + ');
if(objects.some(o=>o.protect))command+=' · Spare the ward';
if(linked)command+=' · Linked';
return {objects,linked,objective:command};
}
// One encounter per line. A slash rebuilds the next phase. A leading > raises the cradle.
const book=[
`First Flight|eT1b hA2w* jR2c
Loose Rafters|cD1b gB3w* iE1b
Bell Practice|dI1p gT2w$ jT1b%
Two Tollkeepers|dA1w* iT2b*
Pink Kindling|dR2p fQ2q+ hT2w+ jR2x
Ember Lane|cT1b fA2q* hR3x jB3w%
Eavesdropper|dF3w? hU2b* jT3b
A Short Fuse|cR2x fR3w^ hA2b^ jT2w*
Rice Mill|>bW2b eT1c$ hB3b$ jR1x
The Roof Inspector|cW2b fU2w* hI1p jB3b*
Live Wire|dI1h fF2h* hQ2h* jT1w
Copper Kettle|dT2b gC2h$ iI1h kQ1w*
Steep Rent|>cG1s fL2c* iT3w* kI1h
Evening Delivery|bR1b eB3w# hA1b^ jE3w%
Last Windmill|cW2w fT2w* iA3q+ kQ1w*
The Bell Thief|eT2g hA2g!0 jT2g/eM2w!0 iT2b% kI1b/dD1b gH3b$ jB2w!0`,
`The First Cut|dH2b# hH2w# jT1b%
Loose Ends|eV3s hH2b* jR2x
String Theory|>bH3b# eH2g# hH3w# jI2w
Quiet Clearing|cT2b% fP2w* iB2w*
Moon Knot|bV2h eF3w? hT1b$ jH4w$
Canopy|>dG2s fH3b* iH2w* kV3h
Cross Stitch|dA2w* gV2s jN3b*1
A Still Pool|cW2b gV3h jT2w*
Waterline|bP2g eH3w# hE2b* jW3b
Silk Trap|cT2r% eV2h hH3b$ jR3x^
Thread Tax|>cG1s fM3w+ iT2q+ kQ4b?
Low Branches|bD2b eF1w* gF4w* jA2b
Knotted Guard|bH3b% eT2w*1 hU2b*0 jH3q+
Widow’s Ladder|>bW2h dH3w# gH2r# jT4b$
Last Spindle|cP3w* fA1b^ hV2h jH3g*
The Weaver|dH3w+ hH2w+ jT1b%/cW2r fM3w!1 jW2r/dH2w# gH3b!1 jH2w#`,
`Needle Rain|dI1w gF2g*4 jT2f*
A Little Venom|bG1s eF3b% hC1f*4 jH3q+
False Lights|cQ2w% eQ3w% gQ1w* iQ3w% kQ2w%
The Long Jetty|>bT1w# eT1w% hT1b# jI2r
Still Reflection|cF3m fN1g$ hH3g? jV2m
Lily Pads|bP1b* eP2g* hP3w* kQ2b%
Tilted Shrine|bP1m+ dE3c* gI1m gQ4g% jB2w*
Night Ferry|>bM2w% fA1c$ iM3w$
Flood Gates|bD2b dR3g^ fR2x hT2w# jE3w*
The Other Shore|bV3s eI2m hM1g* jQ3w*3
Reed Flutes|bD1b dD2b fI1p hQ3b$ jR3w^
The Hollow Lamp|>cH3g% eA2f* hH2g% jB4w+
Fog Patrol|dP2m*2 gT3q+ jP2m*4
Sunken Bridge|cG2s eH3w# gV2h iH3g# kQ1b*
A Real Shadow|bQ2g% dH1w* fQ3g% hP2m+ jN4g*
The Winking Light|cQ2g% eP3g!2 hQ2g% jQ3g%/bP1g+ fP3m+ iM2g+/cI2m eV3m hB2m!2 jH3g#`,
`Wildfire|dD2b fT2p# hA2w* jR2x
Brush Clearing|bI2p dT2b# gU3w* jA1w^
Crosswind|>bW2b fM2b* jP3w*
The Lookout|cG2s eS3b*3 hN1w$ jI2r
Thread the Gale|bF3b? eW2r hT1w$ jP3b%
Hanging Hamlet|>bV1s dH2w# gM3b* jH2b#
Twin Peaks|bL1s dL2c* gV3h# jB4w*
Sparks in Flight|cW3b fM2x^ iR4p^ kQ3w%
Wind Chimes|bH3b* dV2m fH2g# iP1g$
Cutting Air|>bW3r eQ2g* hW2h jE3w*3
The East Anchor|dL2r+ gM3w% jH2h+
A Narrow Pass|cG2s eP3w* hI1r jF1g*
Ridge Duel|>cM2r*3 fI3w iM3g*2 kQ1w$
Split Rudder|bV3h eH1b# gP2h+ jW3r#
Storm Front|bW2h eA2g*3 hM3b* jI1w+
The Running Wind|cM2w+ gE3w+ jQ2w%3/bW3h eM2w!3 iW2h/cP2w%3 fW3r# iM2b!3`,
`Three Little Bombs|dT2s# gA2r* jR4c^
A Delayed Reply|bG1s eL2s+ hI1r jT3q+
Ore Cart|>cJ3s fD2w hR3x^ jB2r*
The Lodestone|cV2h fT1h*4 iH3r*4
One Loose Stone|bF3s? eI2s hC2g$ jV3h
Weight and See|>cV3s eH1g# hV2h jT3s* kQ4w+
Iron Choir|bT1s* eI1h gH3h+ jP2r*
A Hot Seam|cR2c^ eR4x gE3s* jR3r^
Chain Lift|bP2h# eH3s+ hI2r jP1s$
Pickaxe Alley|>bG2s eW3h hU3s* jQ4w+
Stone Soup|cJ3h fR2c^ hT1s? jH3q+
Crush Depth|>bD2r dI3s fM3h* iB2s*
The Foreman|bV3s eA2r*4 gH2h+ jE3q*2
A Calculated Fall|>bJ4s dI2h fR4q^ iB3s# kQ4q+
The Last Vault|bG2s eH3h# gL2r+ jT4s*4
Bloodstone Dominion|cT1q+ fL2s+ jB3q+/cV2s fM3s!4 jV3h/bJ3s eA2s# hT3q!4 jI1h`,
`Hook and Swing|dV2h gB2w* jP2w$
Coupling Trouble|bH3h# eV2s hM2r# kQ3w%
Platform Nine|>bT2r% eM1w* iM3h*
The Sleeper|cI2f eC1f*5 gP2w+ jT3f*
Mind the Gap|bF3w? eM2r$ hQ1g$ kV3h
Boxcar Shuffle|>bM3x^ eR3w hM1r* kQ2g%
Night Shift|bP2f*5 eV3s hP1h* jB3f+
All Aboard|cW2h fM3r# iM2w# kQ3g*
Broken Signals|>bH3w+ eH1h# hI2f jP3q+
Dream Tunnel|bG2h eW3r hC1f*5 jF4g$
Spare the Mail|bP3w? eT1f* hM2g+ kP3h%
Loose Cargo|>bV3h dR4x^ fI2w hI3f jM2h*
The Conductor|bM1h*4 eU3f+ hP2r*5 jV3m
Shunting Yard|bJ3h eT1w# gM2x^ jA3r*
Last Call|>bP1h$ eM3f*5 hV2s jH2h#
The Dream Engine|cM2r+ gT1h+ jP3r+/cM3f!5 fI2f hR4f# jH3q+/bW2h eH3h# hA2r!5 jV3s`,
`In Plain Mist|cI3w fQ2g$ hI2r jN1w*
Silk Screen|bI3r dI3b fT2p* hI2g jA1f$
Double Bill|&dT1g* hS2b*
The Red Balcony|>bT1b% dF3r*6 gM2p* jA2w+
A Thread Apart|bF4w? dI1p gH2b# jP1q$
Night Market|bR3p^ dA2w%d fR2c^ fM4p$ hR4x jB3w*
Pair of Aces|&bW3r eP2g* hH2w* jW1b
Canal Crossing|>bG2s eH3p# hM2b*6 kQ4q$
Spinning Sashes|bW1b dF3p$ gW2r jP3w*6
Venom Alley|>bI3f dU2r%6 fH1w+ hV3m jT3w*
No Refunds|bQ4w? dM2x^ gT1x^ jA3p*
One Breath|&bD1w eE2p*6 hB2w*6 jQ4b%
Neon Guard|bP2r*3 eV2h gT3f+ jM2w*6
Firework Tax|>bR4x^ eH2x# gI2r iR3x^ kQ4q+
Duel at Dusk|&bW2r eM3w*6 hT2q*6 kV3s
The Broken Bell|bW2p eH3p# hM2b!6 kW3p/cW3f fU2f!6 iP3r!6/&cT2w!6 fW2r iT2b!6`,
`A Hard Landing|dA1s# gL1s# jR2c*
Paving Stones|>bP3h% dI1s fR2s# hR2c# jA1r*
Clay Post|bO2w cP4c+ eI3s gO3w hV1c# jC2c*
The Wandering Jar|dP2c*7 gV2m jS3c*7
Potter’s Window|bF3w? dO1b gI4c iO2b kQ2w$
Mill Race|>bW2w eR3c^ gW3h jH2c#
Wet Glaze|bT2c+ dI1m gM1c*7 jU3g*
Kiln Disaster|bR3x^ dT1p fR4c# hR2x^ jE2w*
Bridge of Bowls|>bH2c# eH3w*7 hV3s jP1c$ kQ4c%7
The Wrong Door|bO3w dW2r gQ1c$ iO1w kQ3g*
Safe Parcel|cV2h fT1c? hM3r+ kQ2c$
Glass River|bG2s dF3m%2 fR2g# hI2s jT3g*7
Pottery Lesson|>bM3c*7 eT1f+ hW2c jQ4m*2
Wheel Within|bO2w dW3r fT1c# hO1w jP3c*7
Water Clock|>bM2c+ eV2s hA1s# jH3g*7
The Priceless Collection|bP1c+ eO2w gT3c+ iO3w kR4c+/bO2w dI2c fM3c!7 iO3w kQ1c%6/bW2c eP3c# hA2c!7 jH3c#`,
`Leaf Storm|cD1p eR3b# gT1g*8 jT2p*
Take a Spin|bD2b dR4p# fD1p hB2b* jQ2q+
Thunderheads|>bQ3b*3 dP1w*8 gV2h jM3r*6
The Drummer|bG2s eH3h# hT2r*8 jV3h#
Interval|bP3m? eI2q gH1h$ jQ4h*3
Rain Catchers|cH3h# fV2s hP3h+ jV1m
Thunder Road|bT1q+ dM3h*3 gP2w*8 jU3g+
A Loud Mistake|>bD2p dR3x^ fI1h hR4x^ jM3h*
Crossing Sparks|bO3b dL2s# fW3h hO2b jF2r*8
Weather Vane|bW3h eP1h*3 gW2b jF4w*8
Save the Chime|>bQ4s? dV2s fH3h# iM2g+ kQ3q$
Sound Barrier|cI3r eM2m*8 hI1h jC3r*9
Bad Mood|bP2q*3 eH3m*8 hW1h jP3q*6
The Loudest Tile|>bJ4s eD2b gR3x^ iB2h# kQ3g*
Three Bad Omens|bT2r*8 dQ4q+ gM2h*3 jV3m#
The Real Storm|bP2q*3 eT3h*8 iM2r*6/cW3h fP2h!8 hQ4b%3 jT2q+6/bQ2w%3 dM3r%8 gU2r!9 jQ3w%6`,
`A Crooked Line|bI2s eF4s hI2r jQ2q$
Serpent Gate|>bI3h dF4s fI3r hQ2b$ jF1r*
Compass Rose|cW2h fQ3s+ hQ1r+ jW3h
Second Thoughts|bD2r eP2s*9 hV3s jU2r*9
A Blind Corner|>bG2s dF4r? gI2h iQ3q$ kN1w*
Stone Circle|bJ3s eW2r hP1s# jM3h*
Three Points|bF3s$ dN1q*9 gH2g# jF4s$
Counterweight|>bV3h dT1r# gV2s jT3h*9
A Distant Knock|bO1w dU3s*9 gI4r# iO3w kQ2q+
Reverse Course|cM3h*9 fI2m hW3r jQ1w*3
The Quiet Tile|bP1s? dW3h gP2q+ jM3r$
Last Ration|>bG3s dH2m# gC2r*9 jS3s*
Echo Chamber|bW2m dH3r*9 gQ1q+ jP3m*2
Falling North|bJ4h eH2s# hL1r# jH3h*9
The Way In|>bI3s dM3q+ gV2h iT2r*9 kQ3g$
True North|cW2m fP2r!9 jW2h/bP3h+ eF1s+ hM3h+ kQ2g%9/bV3h eT2r# gE3s!9 iV2h kQ1w$`,
`First Frost|bI1i dB2i# gR4i# jT2i*a
Thin Ice|>bH3i# eH2i# hU2i* jP3q+
A Hot Bath|cR2x^ eD1i gU2i*a jC3f+
The Ice Sculptor|bF3i% dP1i*a gM3i*a jI2q+
Winter Window|bF4i? dI2i gW2i jE3i$ fQ4i*a hQ1i+
A Long Slide|>bJ4s eD2i gR2i# jB3i*a
Cold Snap|bH3i*a eH1m# hP2i+ kQ4w*
Palace Pond|bP1i# eM2i* hV2m jP3i$
Fogged Glass|bO2w dS3i# gI1m iO3w kF2g*a
Snow Mill|>bW3i dI2q+ fW2r hM3i*3 kQ1i$
Frozen Bell|cH2i? eR3x^ gT2i*a jQ3i$
Snow Blind|bI3i dI2m fP2i*2 iL3i#
Black Ice|>bM3m*2 eA2i*a gQ4q+ jW2i
The Ice Dam|bJ3h eH1i# gT3i+ iT2i# kQ3i*
The Slow Thaw|bV3i# eU2f+ gR4x^ jP3i*a
Lotus Heart|cH3i# fT2i# iH3i#/bP2i# eW3i hM2i!a kQ3i%/bA2i# eI3i hU4i!5 jH2q+`,
`Silver Grass|bD2r dH3w*6 gV3m jQ2r*b
A Fine Cut|>bW3r eH2h# gW3m jP2r*6
Crescent Gate|bF4r+ dI2h fV3s hI1r jF3r+
The Moon Guard|cT3q+ fM2r*b iH3r*b
An Open Eye|bF3w? dQ1g$ fI3m# hO2w jO4w kQ3g$
Moving Stair|>bL2s# eP3h# hM2r*9 kQ4g+
Night Patrol|bP3r*6 eW2m hP1q*b jQ4r*3
Sparking Blades|bW3h dA1x^ gM2x^ jC3r*b
The Long Fall|>bG3s dH4h# fV2s hA1r* jH3w#
Parry|&bO3b dW2m fI3h hO1b jM2h*9 hQ4r*6
An Untouched Moon|bV2m dQ4w? gN1q+ iT3r*6 kQ2w$
The Final Edge|>bI3s dM3m*2 gW2r jU2h*b
Spiral Watch|bP1q*b dW3h gM2h*6 jP3r*9
Tumbling Spires|>bJ4s dT2r# gB3q+ iH2h# kQ3q*
A Narrow Eclipse|bV3h# dH2m# gT3q+ jM3r*b
Crescent Siege|bW3m eM2r!6 hW3r jQ1r%6/bH2h+ eH3r+ hH2h+ jQ4w%1/bP2m# eT3r# hM3r!b kQ1g$`,
`Unwelcome Mat|bW2r dF4q+ gU1f*5 jM3h*6
Moving Walls|>bP3r# eM2h# hW3s jP1q+
Detour|bO1b dG3s fM3h*9 iO3w kF2q$
Mirror Room|bV3m# eN2m*2 hP3m*b jQ1q+
An Open Door|>bF4g? dI3s fP2q$ iW3h kQ2q$
Ballroom|cW2h# fW3r# iW2m# kQ4r*c
Night Shift Ends|&bQ3q%6 dP2f*5 gW2m jM3r*6
Falling Rooms|>bJ3h eH2h# hH3r# jR3x^
Missing Floor|bG2s dM3g# gO1w iO4w kC2w*b
Such Bad Manners|bP2r*9 dV3m gM2f*5 jP3q*6
Last Keepsake|>bF3m? dW2h gH3q+ iU1x^ kQ4w$
East Window|bI3s dF4r+ fI1m hW2h jP3r*b
Revolving Door|bO3w dW2r# fO1w hC3q+ jP2h*9
Break for Dawn|>bV2s dH3h# gR3x^ iB3r# kQ4q+
The Final Toll|bP3q+ eM2r*6 hV3h# jH2w$
First Light|bT2f+ eM3q+ hU2f+ kQ3w%5/bW3h# eP2r# hM3h# kQ2r%8/bH2r%6 eW3m hP2r!9 jT3q+/bV3h# eH3r$ hC3f!5 jP2q+`
];
const trialRows=[
'Bend the Brook|bG2s eT1w# hF2w$ jI1b',
'Unholy Bonfire|dA1f+ fI1q+ hR2x^ jQ2q+',
'A Line of Sparks|cI2h eF2h$ gF2h$ iF2h$',
'Shear Delight|bV2h eH3b# gH3w# iH2r#',
'The Quiet Tide|cW2h fP2r*3 iV3s kQ1g$',
'Through the Keyhole|cI1h eF3s hT2f*5 jT1f*5',
'Smoldering Screens|bI2p dT2b# fA1w# hT2p# jT3g*',
'A Perfect Cadence|cR2x^ eR3w# gA1r# jR4x^',
'Grapple Yard|bH3r# eV2h hH2w# jV3s#',
'The Other Side|bI3s dQ1b$ gI4r iQ2b$',
'Bedrock|cL1s# fT1s# iA1s#',
'Loose Leaves|cD1b eR3p# gT2b*3 jR3g#',
'Three Switchbacks|bF3s eI2h gF4s iQ2w$ kQ3w*'
];
function stage(row,chapter,number,hero=-1,material){
 const [name,s]=row.split('|'),boss=number===16,index=(chapter-1)*16+number-1, elevated=s.startsWith('>');
 const phases=s.replace('>','').split('/').map((r,i)=>compose(r,chapter,material,i+1));
 const id=hero>=0?'trial-'+hero:String(chapter).padStart(2,'0')+'-'+String(number).padStart(2,'0');
 const targets=phases.reduce((n,p)=>n+p.objects.filter(o=>o.target).length,0);
 const count=hero>=0?targets+1:boss?targets+3:targets+(chapter<3?2:chapter<9?2:1)+(phases[0].linked?1:0);
 const available=hero>=0?1:unlocks.filter(v=>v<=index).length;
 const teach=unlocks.indexOf(index);
 const seed=173*chapter+317*number+71;
 const fixed=hero>=0||teach>=0||index<3;
 const choices=[...Array(available).keys()];
 let rand=seed;
 const random=()=>((rand=rand*16807%2147483647)/2147483647);
 for(let n=choices.length-1;n>0;n--){let j=Math.floor(random()*(n+1)); [choices[j],choices[n]]=[choices[n],choices[j]]}
 const signature=[0,3,5,6,7,8,9,10,11,12,6,2,1][chapter-1];
 const head=teach>=0?teach:unlocks.includes(index-1)?unlocks.indexOf(index-1):boss||number%3===0?signature:choices[0];
 const order=[head,...choices.filter(v=>v!==head)];
 const squad=Array.from({length:count},(_,n)=>hero>=0?hero:order[n%order.length]);
 const focus={
 '03-07':'The lift carries the crystal. The high lantern has no gold mark.',
 '04-07':'Strike the marked iron weight or cut the rope and send it tumbling.',
 '05-06':'Go over the tower to reach the crystal. Use the weight to crack stone.',
 '07-06':'One fuse can level the stalls. Save a high shot for the moving seal.',
 '08-03':'The portal bypasses the tall wall. Watch where the exit points.',
 '11-05':'Clear the frost guard before it raises a wall. Spare the shield on the left.',
 '12-10':'The guards revive after six seconds of flight. Plan both throws before the first hit.'
 };
 const hint=focus[id]||(hero>=0?tutorial[hero]:teach>=0?tutorial[teach]:phases[0].linked?'Finish both marks within six seconds of live flight.':tactics[chapter-1]);
 const medals=globalThis.ratings?.[id]||[1000,1000*phases.length+targets*100+200,1000*phases.length+targets*400+1000];
 return {id,chapter,stage:number,name,boss,phases,squad,fixed,seed,hint,medals,sling:[190,elevated?350:455]};
}
const levels=book.flatMap((s,c)=>s.split('\n').map((row,i)=>stage(row,c+1,i+1)));
const trials=trialRows.map((r,i)=>stage(r,1,1,i));
const extras=['Lightning Debt|>bW2h eM3h*8 hT1h$ jP2r*9','Room Service|bO2w dW3h gI3s*8 iO1w kQ2q$'].map((r,i)=>({...stage(r,11+i,13),id:'extra-'+i,medals:globalThis.ratings?.['extra-'+i]||[1000,1200,1300]}));
function practice(hero,material,preset){
 const layouts=['eT3w# hA1w* jI2w','bV2w eH2w# hH3w* jV1w','bD1w dD1w fD1w hD1w jT1w*','cW2w fM2w*3 jP3w*4'];
 const l=stage('Practice|'+layouts[preset],1,1,hero,material);
 return {...l,id:'practice',squad:Array(10).fill(hero)};
}
Object.assign(globalThis,{levels,chapters,unlocks,practice,trials,extras});
})();
