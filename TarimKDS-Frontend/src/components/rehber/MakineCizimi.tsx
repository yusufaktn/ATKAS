import { Fragment, useId, type ReactNode } from 'react';
import type { Makine, MakineId } from '../../data/makineler.ts';

// Her çizim 320 × 180 koordinat sisteminde. Turuncu, çalışan parçayı veya ürün yolunu izler.
const ink='#183936', jade='#217660', mint='#9fcd9e', metal='#b6cbc6', orange='#f49240',
  gold='#f7c452', blue='#3086b6', sky='#c1e6ee', cream='#fffdf3', rubber='#253639', red='#d65335';
const n=(count:number,fn:(i:number)=>ReactNode)=>Array.from({length:count},(_,i)=><Fragment key={i}>{fn(i)}</Fragment>);
const path=(d:string,fill='none',w=2,c=ink)=><path d={d} fill={fill} stroke={c} strokeWidth={w}/>;
const box=(x:number,y:number,w:number,h:number,fill=jade,r=3)=><rect x={x} y={y} width={w} height={h} fill={fill} rx={r}/>;
const dot=(cx:number,cy:number,r:number,fill=metal)=><circle cx={cx} cy={cy} r={r} fill={fill}/>;
const at=(x:number,y:number,k:number,content:ReactNode,a=0)=><g transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`}>{content}</g>;
const wheel=(x:number,y:number,r:number)=><>
  {dot(x,y,r,rubber)}<circle cx={x} cy={y} r={r*.88} strokeWidth={r*.15} stroke="#51605a" strokeDasharray="3 4"/>
  {dot(x,y,r*.6,metal)}{dot(x,y,r*.41,cream)}{dot(x,y,r*.19,orange)}
</>;
const rotor=(x:number,y:number,r:number,count=8,c=orange)=><g>
  {n(count,i=>at(x,y,1,<>{box(-3,-r,6,r,c,1)}{path(`M0 -${r}l6 -4`)}</>,i*360/count))}
  {dot(x,y,r*.3,c)}{dot(x,y,3)}
</g>;
const arrow=(x:number,y:number,angle=0,len=28,c=red)=>at(x,y,1,<>{path('M0 0H'+len,'none',2.8,c)}
  {path(`M${len-7} -5L${len} 0l-7 5`,'none',2.8,c)}</>,angle);
const crop=(x:number,y=142,k=1)=>at(x,y,k,<>{path('M0 0V-33M0 -9Q-20 -12 -17 -25Q0 -23 0 -9M0 -18Q4 -35 17 -32Q18 -22 0 -18',mint)}</>);
const tree=(x:number,y=142,k=1)=>at(x,y,k,<>{path('M0 0v-68M0 -27L-25 -58M0 -32L22 -61','none',7,'#795838')}
  {path('M0 -40C-36 -24 -51 -62 -28 -78C-29 -117 19 -119 23 -86C52 -73 40 -30 0 -40Z',mint)}
  {dot(-18,-59,5,orange)}{dot(5,-85,5,red)}{dot(18,-62,5,red)}</>);
const spray=(x:number,y:number,a=0)=>at(x,y,1,<>{box(-5,-4,10,8,orange)}
  {path('M0 4L-21 40H21Z','#6dc9df66',0)}{n(3,i=><path d={`M0 6l${(i-1)*18} 33`} strokeDasharray="2 5" stroke={blue}/>)}</>,a);
const seed=(x:number,y:number,c=gold)=><ellipse cx={x} cy={y} rx="4" ry="3" fill={c} strokeWidth="1.2"/>;
const hopper=(x:number,y:number,k=1)=>at(x,y,k,<>{path('M-45 0H45L19 44H-19Z',jade)}
  {path('M-36 6L-15 38H-6L-16 6Z','#459780',0)}{box(-49,-6,98,10,orange)}{box(-13,44,26,9,metal)}</>);
const tow=<>{path('M15 103H78L108 72H244','none',8)}{dot(17,103,5,orange)}</>;
const tractor=<>{box(0,52,133,22,jade)}{box(1,37,60,29,jade,6)}{path('M53 41L62 3H105L111 48Z',sky)}
  {path('M78 6V43M10 42V17H16V38','none',4)}{box(55,0,57,7,jade)}{box(4,42,9,7,gold)}
  {path('M19 46h24m-24 6h24M68 57Q95 20 133 49','none',4)}
  {wheel(103,75,34)}{wheel(28,86,23)}</>;
const tank=<>{tow}{box(68,48,177,67,cream,31)}{box(132,40,43,10,jade)}
  {path('M82 78Q117 70 150 78T233 78V92Q229 106 213 106H100Q84 104 82 89Z',sky,0)}
  {box(100,48,10,67,jade)}{box(200,48,10,67,jade)}{box(60,111,197,9,jade)}{wheel(155,123,21)}</>;
const frame=<>{tow}{box(64,65,215,12,jade)}{path('M75 64L110 30L146 64Z',jade)}{dot(110,39,4,cream)}</>;
const disk=(x:number,y:number,r:number)=><g transform={`translate(${x},${y}) rotate(21)`}>
  <ellipse rx={r*.63} ry={r} fill={metal}/><ellipse rx={r*.41} ry={r*.8} fill="#76938f"/>{dot(0,0,5,orange)}
</g>;
const bulb=(x:number,y:number)=><>{path(`M${x} ${y-10}c-2 7 -11 7 -9 15q9 9 18 0c2 -8 -7 -8 -9 -15`,gold)}
  {path(`M${x} ${y-12}l-3 -9m3 9l5 -11`,'none',2,jade)}</>;
const bale=<>{box(0,0,61,38,gold)}{path('M12 0V38M49 0V38M2 12H9M18 7H37M29 27H44M13 21H23','none',2,'#956225')}</>;
const drum=(x:number,y:number,r:number)=><>{dot(x,y,r,gold)}{dot(x,y,r*.7,orange)}{dot(x,y,r*.42,gold)}{dot(x,y,4,orange)}</>;
const cab=<>{path('M86 85L92 34H137L144 85Z',sky)}{box(86,29,56,8,jade)}
  {path('M118 38V79M100 47L95 65','none',3)}{box(129,21,9,8,orange)}</>;
const header=<>{path('M19 119L115 87L104 127H19Z',jade)}{rotor(54,94,29,6,gold)}
  {path('M54 94L105 82','none',5)}{dot(54,94,5,orange)}</>;
const comb=<>{path('M113 66H154L146 29H230L220 55H271L254 112H104Z',jade)}
  {box(144,24,90,9,gold)}{box(241,60,26,16,mint)}{cab}{box(87,81,175,24,cream)}
  {wheel(121,117,28)}{wheel(237,126,19)}</>;
const cutter=<>{path('M155 65Q160 8 237 13L274 30L268 42L233 26Q181 20 176 68Z',gold)}
  {n(5,i=>seed(278+i*6,38+i*i*2,mint))}</>;
const belt=<>{box(0,0,126,22,metal,11)}{n(11,i=>path(`M${9+i*11} 3v16`))}
  {dot(10,11,6,orange)}{dot(116,11,6,orange)}</>;
const blade=<>{path('M0 0L9 38L5 52','none',7)}{path('M-19 51Q-2 48 2 28H40Q37 51 13 56Z',orange)}
  {path('M-19 51L5 45L33 44L13 56Z',metal)}</>;
const pump=<>{box(0,48,102,8,metal)}{box(3,14,65,31,jade)}{box(70,-8,26,25,metal)}
  {dot(74,27,24,sky)}{rotor(74,27,16,5,blue)}</>;
const camera=<>{box(-13,-9,26,18,ink)}{dot(0,0,7,sky)}{dot(0,0,3,blue)}</>;
const signal=(x:number,y:number,k=1)=>at(x,y,k,<>{n(3,i=>path(`M${-7-i*7} ${-5-i*6}q${7+i*7} ${-8-i*5} ${14+i*14} 0`,'none',2,blue))}{dot(0,0,3,blue)}</>);
const screen=<>{box(0,0,83,61,ink,7)}{box(6,6,71,45,cream)}{dot(42,56,2,mint)}
  {path('M16 40L31 26L43 34L61 13','none',3,jade)}{dot(61,13,4,orange)}</>;
const smartLink=<>{arrow(92,86,0,25,blue)}{arrow(202,86,0,25,blue)}</>;
const furrow=<>{n(5,i=>path(`M${35+12*i} 56L${8+25*i} 134`,'none',6,i===2?orange:mint))}</>;
const bed=<>{path('M0 142H320V180H0Z','#dbc49a',0)}
  {path('M0 157Q72 149 148 158T320 154V180H0Z','#c5a679',0)}
  {n(18,i=>path(`M${i*18} ${147+i%3*7}l6 2`,'none',1.6,'#ae8957'))}</>;
const pipe=(d:string)=><>{path(d,'none',10)}{path(d,'none',6,blue)}</>;
const keyline=<>{path('M18 142H302','none',1.6,'#739687')}</>;

function ciz(id: MakineId): ReactNode {
  switch(id) {
    case 'plow':return <>{frame}{n(3,i=>at(104+i*61,77,1.28,blade))}{arrow(265,115,-55,33)}</>;
    case 'reverse':return <>{box(32,80,251,12,jade)}{dot(61,86,19,orange)}{dot(61,86,9)}
      {n(3,i=><>{at(98+i*64,91,1,blade)}<g transform={`translate(${98+i*64} 81) scale(1 -1)`}>{blade}</g></>)}
      {path('M34 51Q4 86 34 121','none',3,red)}{arrow(25,109,54,15)}</>;
    case 'discplow':return <>{frame}{n(3,i=><>{box(106+64*i,76,10,36)}{disk(112+64*i,116,34)}</>)}</>;
    case 'harrow':return <>{frame}{n(9,i=>disk(79+i*24,119,27))}{box(72,111,210,8,orange)}{box(96,76,9,39)}{box(230,76,9,39)}</>;
    case 'ripper':return <>{frame}{path('M159 77Q151 128 183 165H150L125 78Z',metal)}{path('M101 170L148 157L184 165Z',orange)}
      {path('M58 157l24 4 -10 8 23 -4M191 161l15 -9 12 10 21 -5','none',2,'#855a42')}{wheel(254,123,20)}</>;
    case 'cult':case 'chisel':case 'tooth':return <>{frame}{n(id==='cult'?5:id==='chisel'?4:11,i=>{
      const x=78+i*(id==='cult'?43:id==='chisel'?56:19);
      return at(x,77,1,id==='tooth'?path('M0 0L12 67','none',5,orange):<>
        {path(id==='cult'?'M0 0c45 5 -17 38 8 46l5 15':'M0 0Q39 29 8 68','none',id==='cult'?5:10)}
        {path(id==='cult'?'M-12 67L11 54L29 66Z':'M-3 75L12 55L18 67Z',orange)}</>)
    })}</>;
    case 'tiller':return <>{tow}{rotor(161,110,42,8)}{path('M85 111L103 55H214L253 128L236 137L201 78H117L104 111Z',jade)}
      {box(132,36,48,26,metal)}{path('M15 75L134 49','none',8,gold)}{arrow(202,131,12,22)}</>;
    case 'roller':return <>{tow}{n(14,i=><ellipse cx={86+i*13} cy={112} rx="15" ry="34" fill={i%2?metal:'#718e86'}/>)}
      {box(74,107,192,10,orange)}{path('M46 104L86 113M105 73H251L266 112','none',7,jade)}</>;
    case 'drill':return <>{tow}{path('M54 45H268L255 86H69Z',jade)}{box(51,39,220,9,orange)}
      {n(8,i=>at(78+i*24,86,1,<>{path('M0 0L10 49','none',5)}{disk(12,49,13)}{seed(0,60)}</>))}
      {wheel(46,121,23)}{wheel(277,121,23)}</>;
    case 'vacuum':case 'plate':return <>{hopper(99,34,.92)}{dot(104,105,35,metal)}
      {n(10,i=>at(104,105,1,seed(0,-26,i<7?gold:ink),36*i))}
      {id==='vacuum'?<>{pipe('M105 105H176V60H204')}{rotor(232,60,27,6,blue)}{arrow(130,90,0,28,blue)}</>:<>{wheel(236,114,29)}{path('M104 96L236 100M104 113L236 125','none',3)}</>}
      {n(5,i=>seed(97+i*38,150))}{arrow(145,112,90,24)}</>;
    case 'notill':return <>{tow}{hopper(166,29,1.05)}{disk(80,115,39)}{disk(166,121,31)}{wheel(247,116,29)}
      {box(70,78,190,10)}{path('M161 86L198 143','none',5)}{seed(201,149)}
      {n(5,i=>path(`M${12+i*10} 140l7 -17`,'none',3,'#a16d26'))}</>;
    case 'potatoplant':case 'bulb':return <>{tow}{hopper(118,42,1.23)}
      {box(164,24,38,92,metal,18)}{dot(183,41,11)}{dot(183,99,11)}
      {n(4,i=><>{path(`M197 ${38+i*23}h20`,'none',4)}{id==='bulb'?at(207,30+i*23,.65,bulb(0,0)):dot(207,28+i*23,8,gold)}</>)}
      {arrow(232,50,90,63)}{disk(255,127,22)}{n(4,i=>dot(88+i*45,153,id==='bulb'?5:9,gold))}</>;
    case 'seedling':return <>{tow}{box(80,58,170,12)}{n(4,i=><>{crop(110+i*38,54,.8)}{box(98+i*38,51,24,28,orange)}</>)}
      {path('M126 79L152 130H172L181 79Z',metal)}{wheel(207,122,22)}{wheel(108,122,22)}{crop(264)}{arrow(165,93,90,39)}</>;
    case 'mulch':return <>{tow}{dot(96,99,37,rubber)}{dot(96,99,16,metal)}{path('M96 136H295','none',8)}
      {rotor(176,108,30,6)}{crop(231,139)}{crop(275,139)}{arrow(179,55,90,19)}</>;
    case 'tray':return <>{box(27,113,267,17,metal)}{n(8,i=><>{path(`M${39+i*31} 107h28l-6 22h-16Z`,jade)}{seed(53+i*31,102)}
      {box(50+i*31,57,6,27,orange)}</>)}{box(38,39,246,22,jade)}{pipe('M162 37V18H220')}{arrow(23,69,90,28)}</>;
    case 'single':case 'double':return <>{hopper(160,32,1.45)}
      {n(id==='single'?1:2,i=>at(id==='single'?160:123+i*74,114,1,<>{box(-31,-4,62,8,orange)}{path('M-23 -4v-9M22 -4v-9')}{dot(0,0,6)}</>))}
      {n(13,i=>seed(22+i*23,119+Math.abs(i-6)*4,orange))}{arrow(87,107,163,54)}{arrow(233,107,17,54)}</>;
    case 'band':return <>{n(3,i=><>{hopper(86+i*74,38,.77)}{box(82+i*74,78,9,59,metal)}{crop(56+i*74)}{seed(86+i*74,151)}{arrow(100+i*74,99,90)}</>)}{box(52,75,219,9)}{crop(274)}</>;
    case 'manure':return <>{tow}{path('M52 56H231V111H66Z',jade)}{box(60,103,176,9,metal)}
      {n(7,i=>dot(78+i*22,58-(i%3)*7,12,'#a87748'))}{rotor(239,76,27)}{rotor(239,118,16)}
      {wheel(133,122,24)}{arrow(92,85,0,99,gold)}{n(8,i=>dot(266+i*6,70+i*i*1.4,3,'#935731'))}</>;
    case 'slurry':case 'inject':return <>{at(5,24,.83,tank)}{box(195,78,100,10)}
      {n(5,i=><>{path(`M201 85 Q${205+i*21} 84 ${205+i*21} 135`,'none',4)}
        {id==='inject'?disk(205+i*21,136,16):dot(205+i*21,141,4,'#976437')}</>)}</>;
    case 'fertigate':return <>{box(122,86,76,61,cream,10)}{box(128,108,64,33,sky)}
      {pipe('M160 134V53')}{path('M24 29H112L157 44H173L213 29H297V72H213L173 57H157L112 72H24Z',sky)}
      {arrow(45,50,0,46,blue)}{arrow(236,50,0,39,blue)}{arrow(181,123,-90,47)}{dot(160,86,8,orange)}</>;
    case 'boom':case 'selfspray':return <>
      {id==='boom'?<>{box(107,38,106,62,sky,21)}{box(140,30,39,10,orange)}{wheel(121,124,20)}{wheel(199,124,20)}</>:
        <>{box(112,36,96,42,jade)}{at(48,-8,1,cab)}{box(100,60,120,12)}
          {n(2,i=><>{box(102+i*100,68,14,65,metal)}{box(98+i*100,96,22,48,rubber,9)}</>)}{crop(158,141,.88)}</>}
      {box(12,86,296,8,jade)}
      {n(8,i=>spray(22+i*39,100))}{path('M12 86L110 61L113 86M207 86L210 61L308 86')}</>;
    case 'mist':case 'tower':return <>{tree(38,142,.95)}{tree(282,142,.95)}
      {wheel(136,124,21)}{wheel(184,124,21)}
      {id==='mist'?<>{dot(160,88,46,jade)}{dot(160,88,39,cream)}{rotor(160,88,32,7,blue)}
        {[-86,-52,52,86].map(a=><g key={a} transform={`rotate(${a} 160 88)`}>{spray(160,41,180)}</g>)}</>:
        <>{box(118,25,84,93)}{n(3,i=><>{spray(114,42+29*i,90)}{spray(206,42+29*i,-90)}</>)}{rotor(160,86,25)}</>}</>;
    case 'back':return <>{box(78,41,77,103,sky,15)}{box(93,32,41,13,orange)}{box(85,118,64,14,jade)}
      {path('M79 56Q39 54 64 130M155 107C204 193 159 41 197 58','none',5)}
      {path('M194 56L249 99','none',6)}{spray(252,101,-27)}{crop(263,142,.8)}{path('M155 59L188 28','none',5)}</>;
    case 'hoe':return <>{box(36,54,249,14)}
      {n(4,i=><>{crop(40+i*80,142,1.3)}{i<3&&<>{path(`M${80+i*80} 68v59`,'none',6)}{path(`M${80+i*80} 124l-27 22h54Z`,orange)}</>}</>)}</>;
    case 'trap':return <>{path('M23 24H275M155 24V49','none',5)}{path('M85 130L155 47L236 47L286 130Z',gold)}
      {path('M85 130L155 47L219 130Z',cream)}{box(91,120,121,10,orange)}{dot(155,99,8,red)}
      {n(3,i=>at(37+i*22,86-i%2*19,.93,<>{dot(-3,-6,6,sky)}{dot(6,-6,5,sky)}{box(-8,-3,17,7,rubber)}</>))}{arrow(81,99,5,34)}</>;
    case 'walker':case 'axial':case 'hybrid':return <>{comb}{header}
      {id!=='axial'&&rotor(155,88,18,6)}
      {id==='walker'?path('M177 93h16V86h16V79h16V72h16','none',5,orange):
      n(id==='hybrid'?2:1,i=>at(id==='hybrid'?180:146,80+i*13,1,<>{box(0,0,77,11,orange,5)}
        {n(6,j=>path(`M${6+j*11} 1l6 9`))}</>))}
      {n(6,i=>seed(155+i*11,113+i%2*10))}{arrow(240,43,0,42)}</>;
    case 'cornhead':case 'sunhead':return <>{at(13,7,.84,comb)}{box(41,97,213,16,jade)}
      {n(7,i=>at(55+i*31,110,1,id==='cornhead'?path('M-12 0H13L-3 49Z',orange):
        path('M-12 0H13V37L5 45H-12Z',gold)))}
      {id==='sunhead'?<>{rotor(283,86,16,9,gold)}{dot(283,86,10,'#805432')}{path('M283 103v40','none',5,jade)}</>:crop(280,143,1.8)}</>;
    case 'potatodig':case 'onion':return <>{tow}{wheel(173,119,25)}{at(81,133,1.3,belt,-22)}
      {path('M46 158L93 129L105 148Z',orange)}
      {n(5,i=>at(99+i*29,116-i*12,.9,id==='onion'?bulb(0,0):dot(0,0,9,gold)))}
      {n(4,i=>dot(119+i*9,153-i%2*6,3,'#805432'))}
      {id==='onion'?<>{bulb(258,132)}{bulb(282,132)}</>:<>{box(237,98,61,42,jade)}{dot(264,93,9,gold)}</>}{arrow(125,62,-22,47)}</>;
    case 'bean':case 'tomato':return <>{comb}{at(45,115,.79,belt,-24)}
      {id==='bean'?<>{crop(22)}{rotor(57,109,28,12)}{rotor(181,59,21,6,blue)}
        {n(5,i=>path(`M${151+i*19} 93q5 -11 10 0`,'none',5,jade))}</>:
        <>{at(192,58,.96,camera)}{path('M192 68L171 94H215Z','#f7ca5966',0)}
        {n(7,i=>dot(145+i*15,92,6,i===5?mint:red))}{arrow(209,107,91,23)}</>}</>;
    case 'silage':return <>{box(120,62,130,51,jade)}{cab}{cutter}{wheel(137,116,29)}{wheel(226,125,20)}
      {path('M13 136L103 93L114 127Z',gold)}{rotor(90,112,20)}{crop(38,131,1.95)}</>;
    case 'beet':return <>{comb}{path('M18 112L103 82L107 120H42Z',gold)}
      {rotor(61,118,19)}{rotor(92,104,16)}{bulb(37,147)}{bulb(19,147)}{box(10,126,38,6,metal)}</>;
    case 'cotton':return <>{comb}{box(160,23,104,55,cream,7)}{box(46,73,41,69,jade)}
      {n(6,i=>path(`M46 ${83+i*10}H21`,'none',4,orange))}{n(4,i=>dot(25,86+i*14,7,cream))}
      {path('M62 71Q83 5 160 43','none',10,metal)}</>;
    case 'binder':return <>{tow}{header}{wheel(155,121,22)}{box(127,73,85,30,metal)}
      {n(6,i=>path(`M208 ${94+i*6}l70 ${i*3-5}`,'none',4,gold))}{box(232,89,8,45,red)}</>;
    case 'mower':return <>{frame}{n(6,i=><>{box(81+i*34,77,7,52,metal)}{box(63+i*34,133,42,6,orange)}
      <ellipse cx={84+i*34} cy={129} rx="17" ry="9" fill={jade}/></>)}{crop(41)}</>;
    case 'tedder':case 'rake':return <>{tow}{box(57,71,210,9)}
      {id==='tedder'?n(4,i=>rotor(67+58*i,112,28,6)): <>{rotor(150,93,49,11)}{box(235,86,11,56,red)}</>}
      {n(9,i=>path(`M${id==='tedder'?32+i*30:191+i*6} 140l15 -8`,'none',3,'#819635'))}
      {id==='tedder'?<>{arrow(117,53,200,40)}{arrow(200,53,-20,40)}</>:arrow(198,54,0,40)}</>;
    case 'square':case 'round':return <>{tow}{rotor(81,122,19)}{box(98,51,121,66,jade,11)}
      {wheel(136,124,22)}
      {id==='round'?<>{dot(177,82,54,jade)}{drum(177,82,44)}{drum(268,115,29)}</>:
        <>{box(137,71,99,32,metal)}{arrow(149,87,0,56)}{at(230,67,1,bale)}</>}</>;
    case 'wrap':return <>{tow}{box(91,108,155,12,jade)}{wheel(121,130,15)}{drum(169,67,46)}
      {path('M114 43L221 78L215 99L104 65Z','#e5f4efda')}{box(92,27,22,61,cream)}{path('M235 97Q275 33 204 21','none',4,red)}{arrow(225,25,-170,22)}</>;
    case 'mixer':return <>{tow}{path('M64 38H246L219 114H88Z',mint)}
      {path('M143 39L110 110H195L162 39Z',jade)}{path('M137 46L173 54L128 72L187 84L114 98','none',8,orange)}
      {wheel(129,125,21)}{at(200,103,.8,belt,12)}{arrow(104,90,-90,32)}</>;
    case 'chopper':return <>{at(3,77,.6,tractor)}{path('M79 121H128','none',6)}{at(109,15,.66,cutter)}{box(125,81,110,43,jade)}{rotor(192,95,23)}
      {wheel(155,126,18)}{path('M222 100L292 133L216 127Z',gold)}{crop(274,134,2.3)}</>;
    case 'milk':return <>{box(112,56,81,81,metal,20)}{box(123,48,58,14,cream)}
      {box(142,30,22,19,orange)}{box(78,130,149,8)}{wheel(190,136,13)}{wheel(110,136,13)}
      {n(4,i=><>{path(`M156 48Q${202+i*7} 10 ${220+i*21} 109`)}{box(214+i*21,83,13,38,rubber,6)}</>)}
      {at(30,78,.9,pump)}{path('M68 80Q43 16 141 38','none',5)}</>;
    case 'prune':return <>{path('M38 130L205 44L267 13','none',13,'#906445')}{path('M185 58L210 104','none',7,'#906445')}{crop(244,25,.62)}
      {path('M177 83Q115 75 107 25Q135 58 174 49Z',metal)}{path('M177 76Q216 60 209 19Q192 46 166 49Z',cream)}
      {at(168,57,1,<>{box(-19,0,38,89,jade,11)}{box(-30,72,60,24,rubber)}{box(-30,84,60,7,orange)}{dot(0,5,8,gold)}</>,-37)}</>;
    case 'hedge':case 'leaf':case 'intervine':return <>{tree(217,143,1.06)}{tree(278,143,.91)}{box(60,44,16,83)}
      {wheel(68,123,22)}
      {id==='hedge'?<>{path('M69 65H150V19H288M150 62V134','none',9)}{n(10,i=>path(`M${155+i*13} 22l6 10 6 -10Z`,orange))}
        {n(7,i=>path(`M154 ${38+i*13}l13 6 -13 6Z`,orange))}</>:
        id==='leaf'?<>{box(73,67,80,16,jade)}{box(105,39,62,79,metal,13)}{rotor(136,77,24,6,blue)}
        {arrow(216,77,180,42)}{dot(205,89,6,'#72497b')}{dot(218,89,6,'#72497b')}{dot(212,99,6,'#72497b')}</>:
        <>{box(74,95,98,10)}{path('M163 101L211 121L252 111')}{dot(163,101,6,orange)}{path('M157 108L203 143H122Z',orange)}{arrow(126,117,175,26)}</>}</>;
    case 'shred':return <>{tow}{path('M63 113Q65 36 148 45H201L240 122H202L176 69H97L86 121Z',jade)}
      {rotor(139,105,35)}{path('M16 136L98 117M38 131L56 109','none',6,'#865538')}
      {n(10,i=>path(`M${190+i*10} ${133-i%3*5}l6 4`,'none',4,'#956b35'))}</>;
    case 'shake':return <>{tree(182,144,1.17)}{path('M64 72L164 137H197L300 72L192 115H166Z',orange)}
      {at(3,84,.55,tractor)}{path('M64 115H145L163 98H191','none',7)}{box(166,94,30,10,metal)}{arrow(132,56,180)}{arrow(228,56)}</>;
    case 'platform':return <>{tree(259,139,1.14)}{box(43,107,153,14)}{wheel(69,130,15)}{wheel(172,130,15)}
      {path('M76 106L162 81L76 54H162L76 81L162 106','none',7,orange)}{box(38,45,166,10)}
      {path('M40 46V20H203V46M96 20V45M147 20V45')}{arrow(22,90,-90,41)}{box(159,26,37,18,gold)}</>;
    case 'grape':return <>{tree(160,142,.83)}{path('M60 120V34H259V120H215V63H105V120Z',jade)}
      {box(67,14,60,39,sky)}{box(50,105,44,39,rubber,7)}{box(225,105,44,39,rubber,7)}
      {n(4,i=>path(`M91 ${71+i*13}l46 8m92 -8l-46 8`,'none',5,orange))}
      {n(4,i=>dot(141+i*13,126+i%2*7,5,'#6b477d'))}</>;
    case 'auger':return <>{at(16,62,.74,tractor)}{path('M102 117L143 40H239','none',10,jade)}{box(194,27,33,28,orange)}
      {path('M210 51V165','none',7)}{n(5,i=>path(`M186 ${53+i*20}l48 12 -48 9Z`,metal))}</>;
    case 'wagon':case 'tipper':case 'grain':return <>{tow}{box(60,106,212,10)}{wheel(119,124,21)}{wheel(215,124,21)}
      {id==='tipper'&&<>{path('M115 105L148 76','none',12,metal)}{path('M112 108L131 81','none',18,orange)}</>}
      {at(265,106,1,<>{box(-200,-50,200,50,jade)}{box(-204,-56,208,8,orange)}
        {n(6,i=>box(-190+34*i,-47,7,43,mint,1))}{dot(0,0,5,metal)}</>,id==='tipper'?12:0)}
      {id==='grain'&&<>{path('M190 91L249 22H291V35','none',15,ink)}{path('M190 91L249 22H291V35','none',10,gold)}
      {n(7,i=>seed(286+i%2*7,47+i*9))}</>}</>;
    case 'scoop':case 'fork':return <>{at(15,43,.93,tractor)}{path('M131 110L184 81V126L130 118','none',7,metal)}
      {id==='scoop'?<>{path('M175 59L221 65L286 128H172Z',orange)}{path('M188 76L219 79L262 118H185Z',metal)}</>:
        <>{box(176,46,10,86,jade)}{drum(233,86,48)}{path('M184 87H264M184 116H231','none',5,red)}</>}</>;
    case 'loader':case 'tele':return <>{at(12,45,.90,tractor)}
      {path(id==='loader'?'M120 107L171 44':'M120 107L178 66','none',9,metal)}
      {id==='loader'?<>{path('M109 112L159 38L226 66','none',15,jade)}{path('M215 46L242 42L291 92H231Z',orange)}</>:
        <>{path('M107 107L214 49','none',21,orange)}{path('M204 54L256 26','none',11,metal)}
        {path('M251 22V81H307','none',6)}{box(256,48,44,28,gold)}{arrow(159,45,-28,44)}</>}</>;
    case 'pump':return <>{at(5,37,.96,tractor)}{path('M131 116L199 116','none',10,gold)}
      {at(180,82,1,pump)}{pipe('M263 75V46H303')}{arrow(273,28,0,29,blue)}{pipe('M254 109H302')}</>;
    case 'water':return <>{tank}{pipe('M239 94H279V108')}{box(247,82,13,24,orange)}
      {n(4,i=>dot(279+i%2*5,117+i*7,2,blue))}</>;
    case 'ditch':return <>{at(11,47,.87,tractor)}{path('M111 114L188 100','none',10,jade)}
      {dot(195,110,53,metal)}{rotor(195,110,47,11)}{path('M137 141L165 176H234L253 140','#fff5da')}
      {n(9,i=>dot(230+i*9,37+(i-3)**2*2,4,'#926434'))}{arrow(206,57,-42)}</>;
    case 'reel':return <>{box(39,110,134,12)}{wheel(68,131,15)}{wheel(144,131,15)}
      {dot(107,69,54,jade)}{n(6,i=><circle cx="107" cy="69" r={11+i*7} fill="none" stroke={sky} strokeWidth={4}/>)}
      {dot(107,69,8,orange)}{pipe('M159 80Q172 140 250 129V83')}{wheel(250,133,11)}
      {path('M238 90L268 70','none',7,orange)}{path('M268 70Q293 40 314 65','none',3,blue)}{arrow(221,107,180,35)}</>;
    case 'drip':return <>{n(3,i=><ellipse cx={72+i*89} cy="150" rx="27" ry="19" fill="#478ca580" stroke="none"/>)}{n(3,i=>crop(69+i*89,137,.97))}
      {pipe('M19 82H302')}{n(3,i=><>{box(75+i*89,75,28,15,orange)}{n(3,j=>dot(89+i*89,100+j*15,3,blue))}</>)}
      {box(110,22,98,38,cream)}{path('M116 42h10V32h12v19h12V32h12v19h12V32h12v10h15','none',4,blue)}{path('M174 60l5 15')}</>;
    case 'sprinkler':return <>{pipe('M107 138H160V82')}{box(144,70,32,19,orange)}
      {path('M133 53L168 66L191 49M159 71L201 46','none',6)}{n(4,i=><path d={`M197 46Q${245+i*10} ${-8+i*8} ${253+i*20} 131`} fill="none" stroke={blue} strokeDasharray="5 4"/>)}
      {n(5,i=>crop(21+i*52,142,.68))}{arrow(85,38,15,37)}</>;
    case 'pivot':return <>{n(3,i=>at(i*98,0,1,<>{path('M15 55Q65 34 115 55L61 76Z',cream)}
      {path('M15 55L48 67L67 46L87 66L115 55')}{spray(40,79)}{spray(93,79)}</>))}
      {n(3,i=>at(i*99,0,1,<>{path('M11 131L28 55L49 131','none',5,jade)}{wheel(12,135,10)}{wheel(48,135,10)}</>))}</>;
    case 'gps':return <>{furrow}{at(27,72,.43,tractor)}{signal(60,70,.8)}{smartLink}
      {box(126,40,67,90,cream)}{path('M160 46V124','none',4,jade)}{arrow(184,86,180,21)}
      {dot(160,50,5,orange)}{dot(160,120,5,orange)}{at(241,60,.83,screen)}</>;
    case 'rtk':return <>{signal(51,52)}{path('M20 131L51 53L82 131M51 53V131M33 96H70','none',4)}
      {box(34,51,34,10,orange)}{smartLink}{signal(162,66,1.3)}{dot(161,86,20,cream)}
      {path('M161 57V114M133 86H189','none',3,jade)}{dot(161,86,6,orange)}{at(233,65,.59,tractor)}{signal(279,65,.72)}</>;
    case 'smartseed':return <>{at(18,60,.55,screen)}{smartLink}{hopper(160,46,.70)}
      {dot(160,102,23,metal)}{n(7,i=>at(160,102,1,seed(0,-15),360*i/7))}
      {box(243,44,51,19,ink)}{path('M244 66L295 91H244Z','#f7cc7877',0)}
      {n(3,i=>seed(250+i*21,113))}{arrow(265,65,90,32)}</>;
    case 'spot':return <>{at(46,46,1.2,camera)}{path('M44 59L11 133H85Z','#f8c95755',0)}{crop(49,133)}
      {smartLink}{box(127,51,66,72,cream)}{crop(160,109,1.24)}{path('M139 74V62H152M180 97V110H169','none',3,red)}
      {box(227,48,82,8)}{spray(268,65)}{crop(268,139)}{dot(239,64,4,metal)}{dot(295,64,4,metal)}</>;
    case 'isobus':return <>{at(12,52,.9,screen)}{path('M87 80H139M178 80H265V53','none',7,blue)}
      {box(135,56,46,53,rubber)}{n(9,i=>dot(146+i%3*12,69+Math.floor(i/3)*13,3,gold))}
      {hopper(268,51,.8)}{wheel(248,110,15)}{wheel(282,110,15)}{arrow(94,65)}{arrow(226,104,180,30,blue)}</>;
    case 'vra':case 'yield':return <>
      {id==='yield'?at(1,56,.33,<>{comb}{header}</>):n(9,i=>box(14+i%3*23,52+Math.floor(i/3)*23,23,23,[mint,jade,gold][(i+Math.floor(i/3))%3],1))}
      {smartLink}{at(125,56,.83,screen)}
      {id==='vra'?<>{hopper(268,49,.67)}{box(245,90,46,6,orange)}{n(8,i=>seed(238+i*9,114+(i%3)*6))}</>:
        n(12,i=>box(238+i%4*18,53+Math.floor(i/4)*22,17,21,[jade,gold,orange,mint][(i+Math.floor(i/3))%4],1))}</>;
    case 'section':return <>{box(13,43,78,88,mint)}{path('M14 129V90L91 52V129Z',jade)}{smartLink}
      {path('M124 119L194 51','none',4,jade)}{box(125,77,69,11,metal)}{box(163,77,31,11,red)}
      {box(232,59,79,9,jade)}{spray(242,76)}{spray(273,76)}{path('M293 73l14 14m-14 0l14 -14','none',4,red)}</>;
    case 'soil':return <>{crop(29,104,1.4)}{box(12,106,71,40,'#d6b287')}{box(50,66,12,71,metal)}
      {dot(56,117,4,blue)}{dot(56,135,4,blue)}{signal(56,65)}{smartLink}{at(124,58,.86,screen)}
      {pipe('M235 84H290V108')}{box(248,67,23,26,orange)}{box(244,61,31,9,jade)}
      {n(3,i=>dot(290,117+i*9,3,blue))}</>;
    case 'drone':return <>{box(32,51,42,17,jade)}{path('M21 44L48 62L86 44','none',4)}
      {box(5,38,37,6,rubber)}{box(66,38,37,6,rubber)}{at(54,73,.82,camera)}{path('M52 80L14 132H92Z','#8bc79099',0)}
      {smartLink}{n(3,i=>box(128+i*9,54+i*11,47,47,[blue,red,mint][i]))}
      {box(236,51,69,72,mint)}{path('M246 59l40 58m-23 -60l36 42m-61 -20l28 39','none',6,jade)}
      {dot(274,78,11,orange)}{arrow(296,46,126,27)}</>;
  }
}

export default function MakineCizimi({makine}:{makine:Makine}) {
  const uid=useId();
  const toprak=['plow','reverse','discplow','harrow','ripper','cult','chisel','tooth','tiller','roller','drill','vacuum','plate','notill','potatoplant','bulb','seedling','potatodig','onion','beet','auger','ditch','drip','band','inject'].includes(makine.id);
  return <svg viewBox="0 0 320 180" role="img" aria-label={makine.ad+' çalışma şeması · '+makine.parca}
    stroke={ink} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" fill="none">
    <title>{makine.ad} · {makine.parca}</title>
    <desc>{makine.kullanim}</desc>
    <defs><pattern id={uid} width="16" height="16" patternUnits="userSpaceOnUse">
      <path d="M0 16V0H16" stroke="#527664" opacity=".12" strokeWidth="1"/>
    </pattern></defs>
    <rect width="320" height="180" fill={makine.akis?'#ecf5fa':'#eef4e9'} stroke="none"/>
    <rect width="320" height="180" fill={'url(#'+uid+')'} stroke="none"/>
    {!makine.akis&&<>{toprak?bed:keyline}<ellipse cx="160" cy="144" rx="133" ry="7" fill="#1c3c3221" stroke="none"/></>}
    {ciz(makine.id)}
    {makine.akis&&[49,160,270].map((x,i)=><g key={x}>{dot(x,159,10,ink)}
      <text x={x} y="163" fill="white" fontSize="11" textAnchor="middle" fontWeight="700" stroke="none">{i+1}</text></g>)}
  </svg>;
}
