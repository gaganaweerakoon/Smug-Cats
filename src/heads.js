/* Crown workshop. Every costume lives above or behind the same clipped JPEG.
   Coordinates are in hundredths of a collision radius, positive y down.
   The masks stay in source pixel coordinates so the originals never need edits. */
(() => {
'use strict'
const black='#211726', white='#fff8de', red='#ed3542', gold='#ffcf4a', pink='#ff88bf', teal='#4ce0cf'
const masks = {
  hero: {
    x:295,y:292,scale:.337,
    outline:'M 25 144 Q 20 94 10 52 Q 1 9 30 5 L 99 4 Q 141 8 178 41 L 189 34 L 194 42 L 228 34 L 238 39 Q 321 29 404 63 L 426 49 Q 525 -14 548 4 Q 564 14 546 68 L 551 63 L 530 123 L 523 139 Q 539 160 556 173 L 552 176 Q 582 210 581 262 Q 594 298 579 331 L 586 327 L 565 360 Q 566 402 538 440 L 533 456 L 529 450 Q 514 474 479 487 Q 428 577 315 580 Q 209 593 110 542 Q 39 497 19 397 Q 10 308 15 226 L 9 232 Z',
    hairs:'M 545 376 Q 602 377 634 389 L 634 384 Q 593 372 545 370 Z M 548 395 Q 618 414 634 447 L 634 437 Q 610 407 548 389 Z M 535 425 Q 609 471 613 556 Q 604 463 535 418 Z M 555 352 Q 590 343 633 343 L 633 340 Q 583 339 555 349 Z M 546 404 Q 628 455 633 488 Q 625 440 546 395 Z M 520 440 Q 549 487 552 520 Q 548 476 520 432 Z'
  },
  demon: {
    x:199,y:186,scale:.526,
    outline:'M 49 135 Q 26 91 10 28 Q 1 0 17 1 L 46 1 Q 65 19 113 49 L 133 44 L 138 48 L 154 42 L 159 47 L 180 41 L 182 45 Q 260 42 306 51 L 378 4 Q 385 29 380 72 L 370 132 Q 388 184 379 252 L 383 247 Q 383 281 347 317 L 352 316 Q 294 365 207 360 L 202 363 L 188 360 Q 84 355 47 296 L 47 301 Q 28 271 27 239 L 24 241 Q 20 178 49 135 Z',
    hairs:'M 115 271 Q 59 279 18 319 Q 57 282 115 273 Z M 137 248 Q 60 252 1 278 Q 63 254 137 250 Z M 110 283 Q 48 305 36 330 Q 47 309 110 285 Z M 271 263 Q 356 276 383 311 Q 345 277 271 261 Z'
  }
}
const paths=new Map()
function path(d) {
  let p=paths.get(d)
  if(!p) paths.set(d,p=new Path2D(d))
  return p
}
function cut(c,k,im) {
  const m=masks[k]
  c.save()
  c.clip(path(m.outline))
  c.drawImage(im,0,0)
  c.restore()
  c.save(); c.clip(path(m.hairs)); c.drawImage(im,0,0); c.restore()
}
function photograph(c,k) {
  const m=masks[k]
  c.save()
  c.scale(m.scale,m.scale); c.translate(-m.x,-m.y)
  c.lineWidth=11/m.scale; c.strokeStyle=white; c.stroke(path(m.outline))
  c.lineWidth=7/m.scale; c.strokeStyle=black; c.stroke(path(m.outline))
  cut(c,k,globalThis.art[k])
  c.restore()
}
const faces=new Map()
function costume(c,kind,i,motion,t=0) {
  const s=Math.sin, u=3*t+i, bob=4*s(u)
  function paint(p,f,k,w) {
    if(f){c.fillStyle=f;c.fill(p)}
    if(k){c.lineWidth=w;c.strokeStyle=k;c.stroke(p)}
  }
  const shape=(d,f,k=black,w=5)=>paint(path(d),f,k,w)
  const line=(d,k=black,w=4)=>shape(d,null,k,w)
  function oval(x,y,a,b,f,k=black,w=4,tilt=0) {
    const p=new Path2D();p.ellipse(x,y,a,b,tilt,0,Math.PI*2);paint(p,f,k,w)
  }
  function at(x,y,a,draw,sx=1,sy=sx) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(sx,sy);draw();c.restore()
  }
  const pair=(draw)=>{draw();at(0,0,0,draw,-1,1)}
  function sparkle(x,y,r,color) {
    at(x,y,0,()=>shape('M 0 -18 L 5 -4 14 0 4 4 0 18 -5 5 -14 1 -5 -4 Z',color,black,2.6),r)
  }
  function bead(x,y,a,f,r) {
    oval(x,y,r,r,f,black,3); oval(x-r*.32,y-r*.4,r*.31,r*.23,white,null)
  }
  function heart(x,y,r) {
    at(x,y,-.24,()=>shape('M 0 -4 C 6 -26 32 -11 10 6 L -2 18 Q -33 0 -18 -12 Q -7 -19 0 -4 Z',pink,black,3),r)
  }
  function blade(side) {
    const theta=side*t*2.65+(side>0?0:Math.PI)
    at(Math.cos(theta)*113,Math.sin(theta)*101,theta+side*(.52+.7*s(t*5)),()=>{
      shape('M -6 22 L -10 -53 -16 -71 Q -5 -69 9 -52 L 9 -40 1 -37 10 -32 10 -22 3 -18 10 -14 10 -3 2 1 9 4 9 21 Z','#cfe7fa',black,4)
      line('M -5 -51 L -2 15','#6588ab',3)
      shape('M -7 22 L 8 22 7 60 -6 60 Z',white,black,4)
      line('M -6 31 L 6 28 M -7 42 L 6 38 M -6 52 L 5 48',black,3)
    },.93)
  }
  const wave=(x,y,r)=>at(x,y,.2*s(u),()=>{shape('M -20 14 C 11 10 -3 -23 18 -14 Q 31 -6 19 0 Q 24 -12 15 -6 Q 16 17 -20 14 Z','#3188fa',white,3)},r)
  if(kind==='hero') {
    if(motion) {
      switch(i) {
        case 0:
          pair(()=>at(93,0,.16*s(u),()=>{
            bead(0,0,0,gold,6)
            shape('M -9 7 L 10 6 10 48 -10 47 Z',white,black,3)
            oval(0,18,5,5,red,null)
            line('M -5 42 L -2 27 M 5 42 L 2 27 M -9 33 L -5 25 M 9 33 L 5 25',black,1.8)
            shape('M -8 44 L -6 39 5 39 9 45 Z','#1fac8c',black,2)
          })); break
        case 1:
          at(76,-68,-.25+.11*s(u),()=>{
            shape('M 0 0 Q -30 -28 -28 -4 L -26 10 Q -22 17 -2 5 Q 25 21 28 11 L 30 -11 Q 26 -20 0 0 Z',pink)
            shape('M -5 -5 L 6 -6 8 6 -5 9 Z','#ffbfd8',black,3)
          })
          break
        case 2:
          at(105,bob-7,-.07,()=>shape('M 9 -42 L -12 1 -2 -1 -11 38 20 -8 7 -5 24 -38 Z',gold,black,4))
          at(-101,-15-bob,.14,()=>shape('M -7 -24 L 13 3 5 2 8 26 -14 -5 -4 -4 -21 -21 Z',white,black,3));break
        case 3: blade(1);blade(-1);break
        case 4:wave(-86,42+bob,1.1); wave(88,23-bob,.8);break
        case 5:
          at(-70,-77,.2*s(u),()=>{
            pair(()=>{
              shape('M 0 2 C -49 -4 -42 -58 -20 -35 Q -3 -21 0 2 Z','#91f2ff')
              shape('M 0 2 Q -35 -8 -21 18 Q -10 27 0 2 Z','#c883fc',black,4)
              line('M 0 0 L -24 -25 M -9 -11 L -26 -12 M -14 -14 L -17 -27', '#852fa8',2)
            })
            line('M -2 -12 L 0 10',black,6)
          },.96+.12*s(u*2),1);break
        case 6:
          pair(()=>at(104,26+bob,.2*s(u),()=>shape('M 0 28 Q 20 10 6 -7 L 5 3 Q -4 -7 0 -24 Q -27 4 0 28 Z',gold,red,4)))
          break
        case 7:
          pair(()=>at(94,-36,.15*s(u),()=>{
            for(let n=0;n<5;n++)bead(1,12*n,0,white,5)
            sparkle(1,65,1,'#ff7199')
          }))
          sparkle(88,-90,1+.26*s(u*2),white);break
        case 8:heart(90,-60+bob,.83);heart(-101,-16-bob,.61);break
        case 9:
          at(8*s(u),0,0,()=>line('M -120 9 Q -105 14 -104 2 Q -98 -11 -90 5 L -73 8 M 72 46 Q 90 46 97 34 Q 106 28 111 41 L 120 42','#befefe',5));break
        case 10:
          for(let n=-3;n<=3;n++){
            const a=n*.34+.05*s(u)
            bead(Math.sin(a)*109,Math.cos(a)*101+.5*bob,0,'#aa283a',11)
          }
          break
        case 11: at(0,bob,0,()=>line('M -112 38 Q -114 0 -87 -30 Q -97 -13 -91 -13 M 110 -13 Q 110 24 79 54 L 86 40','#45faae',6));break
        case 12:
          at(91,0,.12*s(u),()=>{
            const d='M -4 44 C 40 4 -9 -24 18 -53 Q 27 -63 29 -52'
            line(d,black,19);line(d,white,12)
            oval(31,-48,12,8,white,black,3,.4)
            oval(33,-50,2,2,red,null)
            line('M 42 -45 L 50 -43 54 -47 M 50 -43 L 54 -40',red,2)
          });break
      }
      return
    }
    if(i===3) {
      // Round boar mask, with its own facial art. No cat or neck beneath.
      pair(()=>{
        shape('M 35 -70 L 87 -98 Q 92 -74 78 -32 Z','#d4c9b8')
        shape('M 47 -63 L 81 -87 72 -49 Z','#ff96a7',black,3)
      })
      shape('M -90 -11 L -83 -9 Q -82 -56 -47 -72 L -57 -79 -23 -77 -31 -91 -3 -84 -5 -95 19 -84 35 -91 33 -80 Q 84 -69 88 -9 L 101 -12 89 9 99 15 85 29 97 37 71 42 75 56 57 57 Q 0 105 -56 63 L -57 74 -71 52 -87 57 -83 39 -102 34 -89 23 -100 17 -87 6 Z','#d7c7ae',black,6)
      pair(()=>{
        shape('M 21 -28 Q 68 -59 68 -13 Q 53 21 21 -4 Z',white)
        oval(42,-15,13,19,'#57c3eb'); oval(41,-13,7,14,black,null)
        oval(36,-20,4,5,white,null)
        line('M 17 -37 L 48 -57 M 64 14 L 74 6 M 61 22 L 70 18 M 29 -60 L 34 -66','#987865',4)
        shape('M 36 47 Q 61 51 54 19 Q 48 36 32 33 Z',white,black,4)
      })
      shape('M -35 30 Q -36 0 -6 -5 Q 19 -14 31 9 Q 47 45 12 49 Q -37 53 -35 30 Z','#ff90a8')
      pair(()=>oval(13,23,6,14,'#852c42',black,3,-.24))
      line('M -10 61 Q 2 55 11 60',black,4)
      return
    }
    // Rear locks and colour tails.
    const back=['#85213d','#2a1f24','#ec961e',null,'#25283c','#65348f','#e13d25','#e5dfdd',pink,'#272438','#211c21',white,'#343042'][i]
    if([1,4,5,6,8,9,12].includes(i)){
      pair(()=>shape('M 44 -75 Q 120 -65 108 -8 Q 108 23 124 38 L 105 36 118 60 96 53 87 79 73 53 51 66 57 12 Z',back))
      if(i===9||i===1) pair(()=>shape('M 85 9 Q 100 38 124 37 L 105 35 118 59 96 50 87 78 77 49 Z',i===9?teal:'#ff6622',black,3))
      if(i===8) pair(()=>{for(let k=0;k<5;k++)oval(97+k*2,-26+k*22,17,22,k>2?'#b5f065':pink,black,4,(k%2?.45:-.45))})
    }
    photograph(c,'hero')
    switch(i) {
      case 0:
        shape('M -92 0 L -102 -32 -111 -24 -102 -54 -117 -57 Q -96 -65 -92 -82 L -104 -94 Q -69 -82 -64 -104 L -76 -111 -38 -109 -49 -125 Q -12 -110 8 -117 Q 26 -121 12 -130 Q 43 -129 51 -110 Q 76 -124 79 -120 L 76 -103 100 -96 93 -83 Q 112 -75 112 -55 L 91 -61 91 -28 76 -40 Q 74 -58 47 -69 L 37 -59 31 -81 16 -66 6 -78 Q -28 -78 -56 -62 L -49 -71 Q -77 -50 -66 -26 L -81 -38 Q -89 -20 -82 9 Z','#651f3a',black,6)
        line('M -94 -56 Q -72 -86 -49 -85 L -55 -93 -26 -87 M -18 -104 Q 8 -96 6 -84 M 45 -101 L 62 -87 58 -98 80 -82','#cd435a',6)
        shape('M 18 -67 L 27 -64 33 -51 39 -61 44 -47 40 -37 30 -43 19 -42 23 -52 14 -56 Z','#ab3035','#611b27',2.6)
        at(-85,-27,-.19,()=>{
          shape('M -13 -13 L 14 -12 14 13 -13 12 Z','#42d7a1',black,3)
          shape('M -13 -13 H 0 V 0 H -13 Z M 0 0 H 13 V 12 H 0 Z',black,null)
        })
        break
      case 1:
        shape('M -96 23 Q -116 -115 -17 -105 Q 38 -117 82 -88 Q 103 -73 92 -23 L 77 -55 Q 59 -68 37 -69 L 19 -64 Q 4 -73 -39 -70 Q -76 -70 -77 -22 L -84 -35 Z',back)
        line('M -81 -58 Q -61 -95 -31 -90 M -48 -79 Q -32 -90 3 -87 M 30 -94 L 61 -86','#70474c',4)
        line('M -69 60 Q -54 66 -34 68 M 60 65 L 78 50','#cc4760',6)
        at(11,66,.03,()=>{
          shape('M -49 -9 L 46 -9 Q 54 -2 48 11 L -48 11 Z','#89c850',black,4)
          pair(()=>{shape('M 28 -12 L 35 -11 35 12 27 11 Z','#5c943a',black,3)})
          line('M -19 -4 L 19 -4','#ccf596',3)
        })
        break
      case 2:
        shape('M -94 6 L -111 2 -99 -24 -117 -29 -97 -53 -102 -59 -73 -78 -78 -85 -37 -105 -38 -114 5 -110 13 -114 55 -100 59 -105 87 -82 108 -56 101 -53 111 -31 94 -34 90 -30 71 -45 60 -61 55 -40 43 -58 31 -42 22 -73 13 -47 -1 -67 -12 -61 -23 -76 -35 -65 -46 -76 -67 -42 -69 -23 -84 -32 Z','#ffcb32',black,5)
        line('M -81 -49 L -62 -73 M -48 -81 L -32 -95 M 15 -88 L 24 -66 M 65 -79 L 82 -57','#f98720',7)
        shape('M -37 -78 L -28 -92 -19 -78 Z M 33 -82 L 43 -96 54 -85 Z M -91 -42 L -90 -57 -76 -52 Z',white,'#ce8027',2)
        break
      case 4:
        shape('M -95 -15 L -119 -22 -97 -40 -114 -41 -91 -72 -110 -79 -77 -85 -75 -99 -44 -97 -23 -113 -4 -102 17 -112 24 -104 48 -111 74 -85 93 -89 91 -69 112 -46 92 -46 103 -22 98 -25 91 -5 84 -48 61 -61 51 -32 45 -64 16 -24 19 -67 -3 -48 0 -72 -37 -65 -26 -82 -63 -61 -79 -25 -79 4 Z',back)
        line('M -87 -65 L -51 -84 -58 -75 -23 -93 M 20 -87 L 11 -72 34 -84 M 62 -88 L 83 -60','#51607c',5)
        shape('M -99 -13 L -76 -21 -79 15 -100 18 Z','#af2751')
        shape('M 83 -7 L 103 0 100 22 83 14 Z','#18ba96',black,3)
        line('M 88 -3 L 99 18 M 100 2 L 86 12',gold,3)
        break
      case 5:
        shape('M -94 3 Q -110 -103 -22 -96 Q 4 -110 25 -99 Q 96 -100 99 -9 L 84 -38 59 -49 52 -37 32 -66 18 -36 13 -65 -5 -53 -28 -73 -55 -63 -75 -16 -73 -42 Z','#272435')
        line('M -84 -18 L -87 -43 M 30 -75 L 51 -57 M -61 -64 L -34 -80 M 86 -53 L 95 -23','#ab73fa',7)
        pair(()=>{for(let n=0;n<3;n++)oval(91-n,6+n*13,3.5,4,white,null)})
        break
      case 6:
        pair(()=>{
          shape('M -2 -82 Q 39 -76 72 -52 L 98 -15 86 11 93 50 94 24 113 44 104 0 121 6 102 -29 123 -43 108 -48 126 -81 98 -74 103 -110 77 -93 65 -118 57 -101 18 -122 24 -104 -9 -114', '#fa4828',black,5)
          shape('M -3 -73 L 26 -80 58 -68 93 -44 99 -14 92 6 99 24 95 -17 104 -10 92 -37 105 -43 90 -53 111 -72 86 -61 89 -91 73 -78 67 -100 56 -87 26 -106 31 -94 -4 -103',gold,'#bc3425',3)
        })
        shape('M -25 -81 L -7 -64 15 -76 30 -99 -5 -103 Z',gold,null)
        shape('M -56 -72 L -32 -70 -4 -51 -31 -59 Z M 46 -46 L 69 -61 65 -50 47 -40 Z',black,black,2)
        break
      case 7:
        shape('M -93 -13 Q -124 -90 -40 -98 L -20 -107 29 -102 Q 83 -107 94 -33 L 76 -45 Q 12 -80 -68 -51 Z','#fff9eb')
        line('M -90 -65 Q -42 -105 25 -92 M -48 -70 Q -9 -94 58 -89','#b4aec6',5)
        at(0,-74,.07,()=>{
          shape('M -96 -11 Q 6 -35 94 -10 L 91 23 Q 19 5 -90 18 Z','#dcdae4')
          for(let n=-2;n<=2;n++){
            at(n*34,n*n*1.6,0,()=>{
              shape('M -15 -7 L -5 -16 10 -13 16 -2 9 11 -8 13 -15 3 Z','#d674c5',black,3)
              line('M -9 -3 L -3 -10 5 -9',white,4)
            })
          }
        })
        break
      case 8:
        shape('M -93 -22 Q -104 -94 -52 -93 Q -25 -112 1 -97 Q 29 -113 61 -88 Q 95 -86 97 -30 L 79 -47 73 -32 58 -48 50 -38 40 -61 33 -36 14 -61 3 -50 -17 -68 -43 -62 -43 -73 -66 -49 -78 -23 -77 -47 Z',pink)
        line('M -70 -55 L -78 -34 M 40 -59 L 34 -41 24 -51 M 68 -53 L 73 -40','#bee750',7)
        line('M -46 -75 Q -30 -89 -16 -86 M 8 -85 Q 19 -93 32 -83','#ffdaed',5)
        break
      case 9:
        shape('M -97 16 Q -115 -117 -18 -97 Q 22 -120 63 -91 Q 112 -79 106 18 L 95 -11 89 -45 66 -55 61 -38 47 -58 33 -27 30 -67 12 -50 5 -69 -11 -59 -18 -72 -46 -68 -48 -79 -69 -49 -74 15 -85 -1 Z','#242233')
        line('M -87 -19 L -88 7 M 99 -19 L 100 8 M 22 -83 L 31 -59 M -66 -66 Q -60 -78 -39 -82','#487e8b',5)
        break
      case 10:
        shape('M -87 -32 L -110 -39 -97 -54 -109 -72 -94 -73 -89 -95 -67 -90 -63 -113 -43 -99 -18 -116 4 -109 23 -125 32 -110 64 -113 62 -98 90 -99 89 -80 112 -77 94 -59 104 -41 82 -42 70 -59 49 -60 30 -72 3 -70 -25 -78 -41 -70 -62 -68 Z',back)
        line('M -73 -89 L -48 -88 -51 -95 -35 -86 M 44 -94 L 69 -79 56 -83','#62504a',5)
        line('M 2 -54 L 18 -60 23 -53 43 -55 M 11 -59 L 13 -49 M 32 -59 L 36 -51','#843331',4)
        break
      case 11:
        shape('M -87 -8 L -110 -11 -96 -27 -118 -32 -98 -51 -120 -71 -88 -68 -97 -102 -62 -86 -53 -112 -26 -96 -28 -128 5 -107 21 -124 30 -103 62 -120 60 -100 95 -107 87 -83 112 -76 96 -61 112 -37 93 -38 103 -12 95 -23 79 -57 58 -39 44 -76 29 -29 18 -70 3 -61 -24 -76 -52 -65 -66 -45 -76 -51 Z','#fffcee')
        line('M -81 -57 L -49 -79 -59 -80 -29 -91 M 9 -96 L 21 -78 M 71 -81 L 82 -66','#b4b7cc',5)
        line('M -54 22 L -35 5 -30 10 -2 -6 M -42 7 L -35 15 M 4 -43 L -3 -53 -19 -58','#974d44',4)
        break
      case 12:
        shape('M -99 13 L -94 -46 Q -76 -105 -29 -100 Q 45 -114 75 -78 Q 106 -51 93 18 L 92 -4 81 -50 59 -63 47 -32 46 -53 23 -17 22 -61 8 -52 -16 -69 -24 -64 -43 -75 -74 -42 -79 15 -88 6 Z','#2b2634')
        line('M -84 -42 Q -73 -70 -50 -77 M -8 -73 L 12 -87 M 39 -86 L 34 -54 M 84 -47 L 89 -16','#574965',6)
        shape('M -77 34 L -57 55 -11 66 43 62 59 56 46 76 6 91 -43 75 -71 57 Z',white,black,4)
        line('M -56 62 L -13 74 31 70 M -41 70 L -9 81 15 80','#9e95aa',3)
    }
    return
  }
  const purple='#eddbf5', dark='#342438', blue='#254893', coral='#ec4b78', lime='#9ad441'
  if(motion) {
    switch(i){
      case 0: at(-91,-24+bob,-.4,()=>{shape('M 0 -14 C -26 9 4 19 4 3 Z','#8fdaff',black,3)});break
      case 1:pair(()=>at(94,8,.09*s(u),()=>{
        line('M -3 -28 Q 8 28 -12 56 M 19 -33 Q 17 11 9 53 M -5 -8 Q 7 2 18 -5 M 0 17 Q 6 26 15 20 M -6 37 Q -1 48 13 40',white,2.8)
        bead(-9,52,0,red,5)
      }));break
      case 2:pair(()=>sparkle(106,27+bob,.75,red));break
      case 3:pair(()=>at(105,6+bob,.39,()=>line('M -7 -35 Q 4 0 -17 27 M 5 -11 L -6 20','#d5f288',5)));break
      case 4:at(-91,39+bob,.25,()=>{for(let a=0;a<5;a++)at(0,0,a*1.26,()=>oval(0,11,6,10,'#c994e5',black,3));bead(0,0,0,gold,6)});break
      case 5:pair(()=>at(90,21,.11*s(u),()=>{shape('M -7 0 L 18 5 31 -5 23 12 8 18 15 24 -9 13 Z','#5cc6ee',black,3)}));break
      case 6:pair(()=>at(97,-23,.17*s(u),()=>{line('M 1 -4 L 6 31',gold,4);bead(1,0,0,gold,8);bead(4,13,0,'#ec7489',6);bead(6,30,0,gold,9)}));break
      case 7:for(let a=0;a<3;a++)oval(-86-a*10,10-a*26+bob,10-a*2,10-a*2,'#b2fcff66','#83f6ef',3);break
      case 8:at(91,-42+bob,.15*s(u),()=>{line('M -10 -17 L -8 -6 -22 -6 M -10 18 L -8 6 -20 7 M 6 -17 L 5 -6 17 -7 M 6 18 L 5 6 19 7',red,6)});break
      case 9:pair(()=>sparkle(96,24+bob,.83,'#76dbfc'));break
      case 10:
        at(-82,49,.48+.25*s(u),()=>{
          shape('M 0 12 L -42 -33 Q -8 -72 43 -41 Z','#ffe585',black,4)
          for(let a=-3;a<=3;a++)at(0,12,a*.23,()=>line('M 0 0 L 0 -59','#a56c2d',2.6))
          line('M -32 -24 Q -8 -47 36 -33','#de532b',4)
        });break
      case 11:at(97,18+bob,.18*s(u),()=>shape('M -12 -30 Q 21 -1 -17 28 Q 42 4 -12 -30 Z',gold,'#802331',4));break
      case 12:sparkle(-91,-45+bob,.83,white);break
      case 13:pair(()=>at(87,32+bob,.25*s(u),()=>shape('M 0 -6 C 27 17 5 39 -5 24 Q -10 17 0 -6 Z','#93e252',black,3)));break
      case 14:pair(()=>at(90,9,.17*s(u),()=>shape('M 12 -24 L -8 -2 2 0 -7 29 20 -5 7 -6 24 -25 Z','#4179da',black,3)));break
      case 15:at(102,bob-4,.21,()=>{line('M -10 19 L -10 -9 13 -18 13 9',gold,5);oval(-17,20,9,6,gold,black,2);oval(6,11,9,6,gold,black,2)});break
    }
    return
  }
  if([0,1,2,5,6,10,11,13,14,15].includes(i)){
    const lock=({0:'#39343f',1:purple,2:'#fffcf8',5:'#221e2c',6:white,10:'#ffd378',11:'#9b263b',13:lime,14:'#263049',15:'#412c2b'})[i]
    pair(()=>{
      shape('M 42 -72 Q 105 -83 102 -24 Q 121 18 108 51 L 99 36 96 68 65 42 46 56 Z',lock)
      if(i===5||i===6)shape('M 86 9 L 120 47 105 45 115 65 80 46 Z',i===5?coral:lime,black,4)
      if(i===11)shape('M 81 -9 Q 96 13 127 4 L 106 27 121 44 94 41 101 77 72 58 58 32 Z',dark)
      if(i===1)shape('M 66 -78 L 105 -55 99 -32 116 -6 100 12 113 31 88 58 73 39 84 5 67 -9 Z',purple,black,4)
      if(i===6)for(let n=0;n<3;n++)at(55,-54,.35+n*.48,()=>{
        line('M 0 0 L 0 -61',black,9);line('M 0 0 L 0 -61',gold,4)
        shape('M 0 -51 L -13 -67 0 -78 14 -68 Z','#f4649a',black,4)
        bead(0,-67,0,gold,4)
      },.90)
    })
  }
  photograph(c,'demon')
  switch(i) {
    case 0:
      shape('M -85 -30 Q -51 -96 -3 -84 Q 64 -96 88 -25 L 61 -36 79 -7 62 -30 45 -53 29 -41 35 -54 13 -31 9 -43 -8 -31 -23 -52 -20 -28 -42 -49 -65 -56 Z','#39343f')
      line('M -47 -69 L -14 -69 5 -50 M 30 -73 L 47 -63','#868084',5)
      pair(()=>{line('M 52 1 L 64 -2 72 -7 M 45 10 L 63 11 76 5 M 45 18 L 56 23 71 21','#352630',5)})
      line('M -1 -47 L -6 -28 M -23 -35 L -14 -23 M 16 -37 L 8 -22','#40232c',4)
      break
    case 1:
      pair(()=>{
        shape('M 0 -62 Q 36 -34 59 -39 L 83 -9 76 -29 104 -11 89 -47 100 -67 73 -92 49 -86 26 -103 0 -72 Z',purple)
        line('M 5 -64 Q 34 -67 47 -49 L 68 -49 83 -39 M 14 -76 L 31 -88 60 -62 82 -61 91 -49','#ad8aba',4)
        for(let n=0;n<3;n++)oval(24+n*13,-31,4.5,5,'#bd1436',null)
        for(let n=0;n<3;n++)oval(31+n*9,8+n*10,4,5,'#bd1436',null)
        line('M 57 47 L 80 29 77 9 92 1 M 86 37 L 70 36 74 42',purple,4)
      })
      oval(0,-41,5,6,'#bd1436',null);break
    case 2:
      shape('M -92 -24 Q -77 -90 -19 -91 Q 15 -107 65 -75 L 96 -20 67 -44 55 -29 44 -51 24 -43 14 -65 8 -32 -2 -18 -16 -57 -23 -37 -40 -54 -58 -42 -63 -51 Z','#fffdfd')
      pair(()=>{
        shape('M 43 -44 Q 61 -79 50 -100 Q 88 -70 65 -39 Z','#d6273c',black,4)
        shape('M 27 -32 L 63 -37 51 -27 Z M 29 3 Q 53 13 71 -4 Q 60 17 30 10 Z M 36 17 Q 63 25 73 11 Q 62 37 39 23 Z','#b81d36','#812537',2)
      })
      break
    case 3: case 4:
      shape(i===3?'M -94 -26 L -79 -60 -93 -73 -65 -74 -54 -94 -34 -83 -17 -101 1 -88 31 -98 35 -84 78 -87 67 -70 91 -63 78 -55 88 -28 57 -43 53 -32 36 -52 26 -34 3 -54 -7 -29 -28 -54 -27 -39 -50 -56 -65 -32 -74 -41 Z':'M -98 -17 L -95 -54 -69 -81 -51 -85 -45 -92 -22 -85 3 -96 18 -84 52 -93 58 -78 81 -72 91 -56 87 -11 72 -32 65 -24 57 -50 44 -36 41 -55 29 -44 16 -63 8 -35 -11 -55 -19 -31 -29 -47 -47 -36 -41 -56 -77 -32 -75 -13 Z',i===3?'#513032':'#3e3331')
      line('M -48 -72 L -27 -76 -6 -64 M 21 -69 L 47 -76','#906853',4)
      if(i===3){
        line('M -73 5 L -42 36 M -42 3 L -70 34 M 64 10 L 47 35','#602d26',9)
        line('M -73 5 L -42 36 M -42 3 L -70 34 M 64 10 L 47 35','#ffda93',4)
      }else pair(()=>line('M 67 -9 L 66 6 52 10 56 19 34 30 M 57 19 L 77 26 M 67 -8 L 70 -18 71 -29 M 51 20 L 38 12','#311a2e',4))
      break
    case 5:
      shape('M -78 -39 Q -74 -78 -30 -83 Q 69 -98 81 -23 L 87 6 Q 68 -39 15 -41 Q -15 -47 -35 -74 L -27 -51 Z','#23212c')
      line('M -10 -71 Q 15 -55 37 -55 L 69 -42','#4f475d',5)
      pair(()=>{oval(46,12,18,8,'#fd86ae',null);line('M 34 13 L 39 8 M 43 15 L 49 10 M 53 14 L 58 9','#ffd8e0',2)})
      break
    case 6:
      shape('M -83 20 Q -112 -63 -36 -91 Q 46 -121 91 -47 L 86 -23 69 -43 73 -29 Q 55 -40 48 -69 Q 20 -37 -28 -47 Q -70 -56 -83 20 Z','#fffaf3')
      line('M -78 -38 Q -58 -69 -8 -61 Q 16 -56 33 -78 M -52 -75 Q -21 -91 -7 -79 Q 28 -55 47 -68','#bbadbf',5)
      for(let a=0;a<5;a++)at(-43,-46,a*1.257,()=>oval(0,10,6,9,'#e5478b','#8f2f66',2))
      pair(()=>line('M 33 21 Q 60 34 66 12 Q 66 2 55 6 Q 48 12 59 14',teal,5))
      break
    case 7:
      pair(()=>{
        for(const [x,y] of [[36,-42],[52,20]])at(x,y,0,()=>{
          oval(0,0,18,17,'#1198aa','#225561',3)
          line('M 12 5 C 18 -11 -6 -18 -11 -4 C -14 11 7 15 6 2 Q 5 -4 -1 -2','#97fff5',4)
        })
      })
      break
    case 8:
      shape('M -75 -40 Q -54 -82 -2 -75 Q 61 -78 76 -44 Q 26 -24 -75 -40 Z','#e5af92',null)
      pair(()=>{
        shape('M 39 -49 Q 61 -71 54 -108 Q 94 -68 66 -45 Q 54 -35 39 -49 Z','#f7d1a3')
        line('M 49 -51 Q 61 -52 66 -69 M 55 -68 L 66 -63','#a96d54',3)
        line('M 13 -18 L 20 -26 46 -31 M 15 -6 L 11 3','#421e2d',4)
      })
      line('M -32 -57 Q 3 -44 28 -57 M -39 -46 Q -4 -33 37 -46 M -18 -31 Q 1 -24 17 -31','#6e4338',3.7)
      break
    case 9:
      shape('M -97 -28 L -86 -57 -99 -63 -69 -66 -84 -90 -52 -85 -38 -110 -17 -96 -6 -114 13 -97 31 -109 47 -86 74 -94 70 -76 98 -70 82 -58 91 -35 69 -47 64 -33 45 -59 21 -56 0 -65 -17 -56 -39 -62 -65 -45 -62 -56 Z','#ff5b85')
      line('M -61 -77 L -26 -68 -36 -84 -9 -75 M 14 -83 L 34 -70 38 -79 61 -68','#ffacc5',5)
      pair(()=>line('M 5 -61 L 5 -17 M 21 -55 L 17 -37 21 -27 M 37 -55 L 30 -31 M 58 -44 L 51 -28 M 34 3 Q 53 8 77 -10 M 28 14 Q 56 26 83 -1 M 28 29 Q 56 42 81 18',blue,7))
      break
    case 10:
      shape('M -95 -17 L -117 -24 -86 -45 -107 -55 -80 -64 -85 -85 Q -47 -65 -23 -90 Q 27 -106 56 -72 L 92 -82 82 -57 110 -61 89 -37 109 -28 87 -21 66 -29 57 -51 28 -24 34 -47 10 -35 -13 -22 3 -55 -39 -35 -29 -52 -64 -40 -56 -53 Z','#ffce72')
      shape('M -56 -70 Q -42 -106 -13 -102 Q 35 -119 64 -78 Q 50 -62 32 -75 Q 24 -80 19 -61 Q 14 -46 1 -57 Q -4 -73 -22 -66 Z','#a72931')
      line('M -80 -34 L -56 -47 M 46 -46 L 53 -57 M 73 -54 L 84 -43','#fff4aa',4)
      break
    case 11:
      shape('M -118 8 Q -91 -23 -105 -64 L -86 -60 -96 -94 -68 -83 Q -52 -119 -14 -99 L -24 -111 Q 35 -113 44 -88 Q 84 -98 93 -65 L 110 -74 97 -49 119 -22 91 -25 85 38 65 8 70 -41 45 -69 19 -59 11 -37 -8 -62 -28 -68 -58 -49 -80 17 -87 -12 Z','#42223b')
      pair(()=>{
        line('M 15 -78 L 35 -84 63 -72 82 -48 M 80 -38 L 87 -22 M 86 39 L 97 54','#c83442',6)
        for(let y of [-37,16])at(42,y,y<0?-.34:.34,()=>{
          shape('M -23 0 Q -2 -24 23 0 Q -3 21 -23 0 Z',gold,'#891f2a',4)
          oval(0,0,4.4,9,'#9c1931',black,2)
        })
      })
      break
    case 12:
      shape('M -78 -45 L -66 -106 Q -57 -120 -33 -112 Q 1 -104 51 -113 Q 63 -116 67 -94 L 78 -46 Z','#fffdf8')
      shape('M -74 -77 Q 9 -64 71 -79 L 76 -49 -78 -52 Z',black)
      shape('M -111 -47 Q -109 -55 -76 -56 Q 0 -42 81 -57 Q 116 -53 110 -44 Q 92 -27 0 -27 Q -84 -26 -111 -47 Z','#fffdfa')
      line('M -41 -103 Q -7 -88 34 -101','#bfb7bf',5)
      oval(-47,12,18,8,pink,null,-.15)
      line('M -56 15 L -53 9 M -49 15 L -46 9 M -42 14 L -39 9',white,2)
      break
    case 13:
      shape('M -89 33 Q -121 -28 -85 -65 Q -63 -101 -21 -80 Q -9 -93 -32 -101 L -21 -104 -32 -120 Q -8 -120 2 -103 L 0 -118 Q 32 -120 32 -87 Q 80 -91 89 -41 Q 115 -8 82 31 Q 96 -25 63 -41 Q 74 -18 65 -23 Q 51 -52 29 -42 L 20 -27 7 -48 -5 -24 -16 -43 Q -31 -49 -37 -25 Q -48 -30 -44 -50 Q -72 -40 -67 -19 L -78 -25 Z','#354029')
      pair(()=>{
        line('M 75 -48 Q 98 -29 88 2 M 33 -65 Q 61 -62 60 -41 M 21 -51 L 20 -37',lime,7)
        for(let [x,y,r] of [[17,-22,5],[65,1,9],[55,18,5],[34,10,6],[44,2,3],[71,24,4],[26,19,4]])oval(x,y,r,r*.85,black,null)
      })
      break
    case 14:
      shape('M -85 13 L -101 -3 -88 -29 -113 -33 -91 -53 -108 -60 -72 -75 -78 -91 -40 -84 -29 -103 -12 -91 17 -105 34 -89 56 -91 66 -75 99 -75 88 -51 109 -41 89 -31 98 2 80 -10 76 17 60 -35 42 -58 48 -28 16 -48 25 -23 -5 -46 -12 -28 -30 -52 -41 -33 -54 -56 -71 -32 Z','#272b41')
      line('M -70 -66 L -39 -74 -51 -65 -25 -71 M 32 -75 L 57 -63 M 76 -29 L 83 -15','#52637b',5)
      for(let n=-2;n<=2;n++)bead(n*27,87-3.8*n*n,0,gold,10)
      break
    case 15:
      shape('M -94 39 Q -119 -66 -60 -82 Q 13 -110 65 -74 Q 109 -48 90 30 L 67 -31 29 -58 25 -26 4 -3 9 -47 -24 -25 -44 -33 Q -75 -14 -76 12 L -78 -9 Z','#4b302d')
      line('M -79 -34 Q -66 -72 -22 -73 M -35 -48 L -5 -67 M 17 -78 L 16 -46 M 36 -72 Q 74 -65 82 -35','#80584a',5)
      pair(()=>{line('M 87 -9 L 96 47',black,10);line('M 87 -9 L 96 47','#67403d',5)})
      break
  }
}
globalThis.drawHead=function drawHead(c,kind,index,x,y,radius,time=0,angle=0) {
  if(!(radius>0))return
  const key=kind+index
  let stamp=faces.get(key)
  if(!stamp) {
    const im=globalThis.art[kind==='hero'?'hero':'demon']
    if(!im||!im.naturalWidth)return
    stamp=document.createElement('canvas')
    stamp.width=stamp.height=800
    const b=stamp.getContext('2d')
    b.translate(400,400);b.scale(2.8,2.8)
    b.lineJoin=b.lineCap='round'
    costume(b,kind,index,false)
    faces.set(key,stamp)
  }
  c.save()
  c.translate(x,y);c.rotate(angle)
  c.scale(radius/100,radius/100)
  c.lineJoin=c.lineCap='round'
  c.imageSmoothingEnabled=true
  c.imageSmoothingQuality=radius>60?'high':'medium'
  const extent=400/2.8
  c.drawImage(stamp,-extent,-extent,extent*2,extent*2)
  costume(c,kind,index,true,time)
  c.restore()
}
globalThis.cutFaceMaster=(c,kind)=>cut(c,kind,globalThis.art[kind])
})()
