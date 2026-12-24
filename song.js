// 새찬송가 115장 「기쁘다 구주 오셨네」(라장조). 벽돌 한 장에 한 글자, 한 글자에 그 자리의 음.
export const VERSES=[
['기쁘다 구주 오셨네','만백성 맞으라','온 교회여 다 일어나','다 찬양하여라','다 찬양하여라','다 찬양 찬양하여라'],
['구세주 탄생했으니','다 찬양하여라','이 세상의 만물들아','다 화답하여라','다 화답하여라','다 화답 화답하여라'],
['온 세상 죄를 사하려','주 예수 오셨네','죄와 슬픔 몰아내고','다 구원하시네','다 구원하시네','다 구원 구원하시네'],
['은혜와 진리 되신 주','다 주관하시니','만국 백성 구주 앞에','다 경배하여라','다 경배하여라','다 경배 경배하여라']];
// 같은 곡의 영어 가사. 미국 연합감리교 찬송가 246장(Isaac Watts 1719, 저작권 없음). 우리말 가사와 음절 수가 줄마다 같아서
// 어느 말로 쌓아도 장수와 음이 그대로 맞는다. ·는 한 낱말을 음절로 나눈 자리
export const ENGLISH=[
['Joy to the world, the Lord is come!','Let earth re·ceive her King;','Let ev·ery heart pre·pare him room,','And heaven and na·ture sing,','And heaven and na·ture sing,','And heaven, and heaven, and na·ture sing.'],
['Joy to the world, the Sav·ior reigns!','Let all their songs em·ploy;','While fields and floods, rocks, hills, and plains','Re·peat the sound·ing joy,','Re·peat the sound·ing joy,','Re·peat, re·peat the sound·ing joy.'],
['No more let sins and sor·rows grow,','Nor thorns in·fest the ground;','He comes to make his bless·ings flow','Far as the curse is found,','Far as the curse is found,','Far as, far as the curse is found.'],
['He rules the world with truth and grace,','And makes the na·tions prove','The glo·ries of his right·eous·ness,','And won·ders of his love,','And won·ders of his love,','And won·ders, won·ders of his love.']];
// 한 글자가 두세 음에 걸치는 자리는 음을 이어서 낸다
export const NOTES=[[74],[73],[71],[69],[67],[66],[64],[62],
[69],[71],[71],[73],[73],[74],
[74],[74,73],[71,69],[69,67,66],[74],[74,73],[71,69],[69,67,66],
[66],[66],[66],[66],[66,67],[69],
[67,66],[64],[64],[64],[64,66],[67],
[66,64],[62,74],[71],[69,67,66],[67],[66],[64],[62]];
// 딱 맞았을 때 곁들이는 화음(같은 조 안에서 아래 음)
export const HARM={74:66,73:69,71:67,69:66,67:62,66:62,64:61,62:57};
// P: 그 줄의 조각들. t 화면에 보일 글자, g 앞 조각에 붙는지(띄어쓰기 없음)
const build=(V,en)=>{const F=[];V.forEach((L,v)=>L.forEach((s,l)=>{s=s.replace(/[.,;!]+$/,'');const P=[];s.split(' ').forEach(w=>(en?w.split('·'):[...w]).forEach((t,j)=>P.push({t,g:j>0})));const all=s.replaceAll('·','');P.forEach((p,i)=>F.push({c:p.t.replace(/[.,;!]/g,''),v,l,i,of:P.length,s:all,P}))}));return F};
const SONG={ko:build(VERSES,0),en:build(ENGLISH,1)};
export const LEN=SONG.ko.length,VERSE=42;
export const at=(n,lang)=>(SONG[lang]||SONG.ko)[(n-1)%LEN];           // n번째 벽돌(1부터)
export const notes=n=>NOTES[(n-1)%VERSE];
export const ends=n=>{const a=at(n);return a.i===a.of-1};
