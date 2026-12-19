const paths={mic:'M8 6a4 4 0 1 1 8 0v6a4 4 0 0 1-8 0ZM5 11a7 7 0 0 0 14 0M12 18v4M9 22h6',down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',star:'m12 2 3 6.6 7 .9-5.2 5 1.5 7L12 18l-6.3 3.5 1.5-7L2 9.5l7-.9Z',like:'M6 10h-4v11h4zm0 0q4-3 5-8 4 0 3 7h6q3 0 1 6l-2 6H6',play:'M6 3 21 12 6 21Z',pause:'M8 5v14M16 5v14',pin:'M7 3h10m-9 0v7l-4 5h16l-4-5V3m-4 12v7'};
export const ic=(i,fill=false)=>'<svg viewBox="0 0 24 24"><path d="'+paths[i]+'" style="fill:'+(fill?'currentColor':'none')+'"/></svg>';
export const themes=[
['화이트','#fff','#282426','#736f70','#b23840','#f8f6f5','#eae6e4','#1466a1'],
['블랙','#202023','#f3f2f2','#b4b2bb','#ff777d','#2e2e32','#414146','#83c9ff'],
['버터옐로우','#fffbed','#4a3921','#79623f','#97600b','#fff3c9','#ecdfb2','#3d6484'],
['양피지','#f6ebd4','#382818','#776048','#85481f','#eee0c4','#d8c29d','#305c76'],
['와인','#39242d','#fbeef0','#dbbfc7','#ff98a6','#482f39','#63434e','#a8d8ff'],
['그린','#f9fcf7','#233423','#576955','#41724b','#eaf2e7','#d3e1d0','#215e8a'],
['블루','#f4f8fd','#23364a','#57697d','#386695','#e7eff9','#d5e2f1','#1459a0']];
paths.max='M3 8V3h5m8 0h5v5m0 8v5h-5M8 21H3v-5';paths.close='M5 5l14 14M5 19 19 5';paths.dice='M4 4H20V20H4ZM8 8h.3M12 12h.3M16 16h.3M8 16h.3M16 8h.3';paths.grid='M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z';paths.setup='M3 7h9m4 0h5M3 17h4m4 0h10M12 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0';paths.wave='M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4';paths.book='M6 3h12v18l-6-5-6 5Z';
import { byMode } from './catalog.js?v=3.1.0';
import { isTale, prose, taleParts, taleText } from './prose.js?v=3.1.0';
paths.refresh='M4 11a8 8 0 1 1 2 7M4 4v7h7';
paths.memory='M3 6a9 3 0 1 0 18 0a9 3 0 1 0-18 0M3 6v12c0 4 18 4 18 0V6M3 12c0 4 18 4 18 0';
paths.stop='M6 6h12v12H6Z';
export const themeNames=['light','dark','butter','parchment','wine','forest','blue'];
export const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
export const button=(act,label,args='',cls='btn')=>`<button class="${cls}" data-act="${act}" data-arg="${esc(args)}">${label}</button>`;
const tool=(act,title,icon=act)=>`<button class="square tool" data-act="${act}" aria-label="${title}" title="${title}">${ic(icon)}</button>`;
const spool=`<g class="spool">
<circle r="29" fill="var(--box)" stroke="var(--line)" stroke-width="1.5"/>
<circle r="24" stroke="currentColor" stroke-width="1" opacity=".42"/>
<circle r="16" stroke="currentColor" stroke-width="10" stroke-dasharray="14 11.133" stroke-linecap="round" opacity=".82"/>
<circle r="5" fill="var(--bg)" stroke="currentColor" stroke-width="2"/>
<circle r="1.6" fill="currentColor"/></g>`;
const reels=`<svg class="reels" viewBox="0 0 156 90" aria-hidden="true">
<path d="M11 44 29 76Q31 80 36 80H120Q125 80 127 76L145 44" stroke-width="1.5"/>
<rect x="62" y="71" width="32" height="8" rx="3" fill="var(--box)" stroke-width="1.5"/>
<circle cx="35" cy="74" r="3.5"/><circle cx="121" cy="74" r="3.5"/>
<g transform="translate(39 35)">${spool}</g><g transform="translate(117 35)">${spool}</g></svg>`;
export const shellHTML=`
<div id="shell" class="mini">
<main>
<header>
<button class="handle" data-act="fold" aria-label="접기"></button>
<div class="flex"><b class="logo">HOT MIC</b>
<button id="rec" class="flex" data-act="rec" aria-label="자동 녹음 일시정지 또는 재개"><i class="dot"></i><b id="state">REC</b></button>
<div class="tools">${tool('max','전체 펼치기')}${tool('fold','자막바로','down')}${tool('close','최소화')}</div></div>
<div class="flex transport"><div id="trace">${Array.from({length:54},(_,i)=>
    '<i style="height:'+(15+Math.abs(Math.sin(i*.76)*Math.cos(.19*i))*85)+'%;--speed:'+(.46+(i%9)*.13)+'s;animation-delay:-'+i*.17+'s"></i>').join('')}</div>
<button data-act="clock" title="이 채팅방의 누적 REC 시간" aria-label="이 방의 누적 REC 시간 안내"><time id="clock">00:00:00</time></button></div>
<div id="choices">
<button data-act="modes" title="모드 선택"><span id="mode"></span>${ic('down')}</button>
<button data-act="styles" title="세부 스타일"><span id="sub"></span>${ic('down')}</button>
${tool('dice','무작위 스타일 선택')}${tool('refresh','한 번 생성 또는 중단')}${tool('star','보관함에 저장')}
</div></header>
<div id="loading" hidden>
<div class="loadingContent">
${reels}
<div role="status" aria-atomic="true"><b id="loadingTitle"></b><div id="loadingStyle"></div></div>
<button type="button" data-act="stop">${ic('stop',true)}생성 중단</button>
</div></div>
<nav id="nav"></nav><article id="body"></article><div id="drawer" hidden></div>
<div id="dock">${[['live','wave','해설'],['modes','grid','모드'],['memory','memory','기억'],['saved','book','보관함'],['settings','setup','설정']]
    .map(([a,i,t])=>button(a,ic(i)+t,'','')).join('')}</div>
</main>
<div class="ticker flex">
<button class="live red" data-act="rec"><i class="dot"></i><span id="tinyClock">LIVE</span></button>
<button id="line" data-act="line"><span></span></button>
${tool('refresh','생성 또는 중단')}${tool('expand','펼치기','up')}${tool('close','최소화')}
</div>
<button id="micro" class="micro" data-act="fold" aria-label="Hot Mic 열기">${ic('mic')}<i class="dot"></i></button>
</div><div role="status" class="toast" hidden></div>`;

export const stamp=n=>[Math.floor(n/3600), Math.floor(n/60)%60, Math.floor(n)%60].map(v=>String(v).padStart(2,'0')).join(':');
export const mmss=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
export function threads(video, recent=false) {
    const list=video.comments.map((r,i)=>({...r,i}));
    if(recent) list.splice(1,list.length-1,...list.slice(1).reverse());
    return list.map(({author,text,at,likes,replies,i})=>`<div class="comment">
<span class="avatar">${esc(Array.from(author)[0])}</span><div>
${i?'':'<div class="pin">'+ic('pin')+' 채널 고정</div>'}
<div class="small"><b>@${esc(author)}</b></div>
${at===null?'':button('seek',mmss(at),at,'stamp')} ${esc(text)}
<div class="flex actions">${button('like',ic('like')+likes.toLocaleString(),i,'muted')}</div>
${replies.length?'<details class="answer"><summary>답글 '+replies.length+'개</summary>'+replies.map(r=>'<p><b class="small">@'+esc(r.author)+'</b><br>'+esc(r.text)+'</p>').join('')+'</details>':''}
</div></div>`).join('');
}
function youtube(t) {
    const v=t.video, len=(v.cuts[v.cuts.length-1]?.sec||0)+5;
    const player=v.cuts.length?`<div id="video"><div class="tag"><em>PLAY</em> HOT MIC　/　가상 자막</div>
<div id="subtitle">${esc(v.cuts[0].caption)}</div>
<div id="bar"><button data-act="play" aria-label="자막 재생 또는 정지">${ic('play',true)}</button>
<input type="range" id="seek" min="0" max="${len}" value="0" aria-label="장면 시간"><span id="time">0:00 / ${mmss(len)}</span></div></div>`:'';
    return `${player}<h2 class="ytTitle">${esc(v.title||t.preview)}</h2>
<div class="small">${esc(v.views)} · 가상 영상</div>
<div class="flex channel"><span class="avatar">H</span><b>${esc(v.channel)}</b></div>
<div class="text">${esc(t.director)}</div>
${v.cuts.length?'<details><summary>장면 자막</summary>'+v.cuts.map(c=>'<p>'+button('seek',mmss(c.sec),c.sec,'stamp')+' '+esc(c.caption)+'</p>').join('')+'</details>':''}
<div class="comments"><div class="flex"><b>댓글 ${v.comments.length}개</b><select id="sort" aria-label="댓글 순서"><option>추천순</option><option>역순</option></select></div>
<div id="threads">${threads(v)}</div></div>`;
}

const formatLabels={
    'variety/육아 예능':'육아 관찰실','dating/개인 인터뷰실':'인터뷰실',
    'fiction/동화':'그림동화','fiction/전래동화':'옛이야기',
    'horror/아날로그 호러':'녹화본','horror/복원된 녹취록':'복원 기록',
    'horror/목격자 증언':'증언','horror/인수인계 매뉴얼':'인수인계',
    'horror/도시전설':'전해진 말','horror/규칙 괴담':'규칙',
};
export function feature(t) {
    if(t.video) return youtube(t);
    const m=byMode(t.mode);
    if(isTale(t)) {
        const {title,paragraphs}=taleParts(t.director);
        const content=paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('');
        return '<div class="artifact book tale"><div class="slug">'+m.code+'</div>'+
            (title?'<h2>'+esc(title)+'</h2>':'')+content+'</div>';
    }
    const tape=t.style==='horror/아날로그 호러';
    const family=t.style==='variety/육아 예능';
    const lines=String(t.director||'').split(/\n+/).map(s=>s.trim()).filter(Boolean);
    const heading=lines.length>1 && lines[0].length<=72 && !/^\[?\d+:\d+/.test(lines[0]) ? lines.shift() : '';
    let head='', tail='';
    if(m.id==='horror') {
        head='<span class="seal">'+(tape?'VHS':esc(Object.hasOwn(formatLabels,t.style)?formatLabels[t.style]:'회람용'))+'</span>';
        tail='<footer>HOT MIC　/　가상 기록</footer>';
    }
    if(m.id==='scp') head='<div class="strip"></div>';
    if(m.id==='radio') head='<div class="big">FM 88.8</div>';
    if(m.id==='movie') head='<div class="shot"><i>Take '+esc(t.clock)+'</i></div>';
    if(m.id==='market') tail='<div class="barcode"></div>';
    if(m.id==='academic') head='<div class="byline">Hot Mic　/　가상 연구 자료</div>';
    if(m.id==='offrec') tail='<footer>END OF TAPE　 /　가상 녹취 재구성</footer>';
    const body=lines.map((line,i)=>{
        const ts=line.match(/^\[?((?:\d+:)?\d+:\d+)\]?\s*(.*)/);
        if(tape && ts) return '<p class="frame"><time>'+esc(ts[1])+'</time>'+esc(ts[2])+'</p>';
        if(tape && /^\[(음향|Audio)\]/.test(line)) return '<p class="audio">'+esc(line)+'</p>';
        if(family && /^\[(자막|Caption|오늘의 제안|Try this)\]/.test(line))
            return '<p class="cue">'+esc(line)+'</p>';
        if(m.id==='offrec') return '<p class="'+(ts?.[2]?.startsWith('[')?'sound':'')+'"><time>'+esc(ts?.[1])+'</time><span>'+esc(ts?.[2]||line)+'</span></p>';
        const pair=line.match(/^(.{1,22}?)(?:　|[:：]\s+|\s+[-—]\s+)(.+)$/);
        if(pair && ['sports','guide','court','scp','backstage'].includes(m.id))
            return '<div class="row"><b>'+esc(pair[1])+'</b><div>'+esc(pair[2])+'</div></div>';
        if(pair && ['office','community'].includes(m.id))return '<p><b>'+esc(pair[1])+'</b> '+esc(pair[2])+'</p>';
        return '<p class="'+(i===lines.length-1?'last':'')+'">'+esc(line)+'</p>';
    }).join('');
    return `<div class="artifact ${m.skin}${family?' family':tape?' tape':''}">${head}<div class="slug">${m.code}</div>${heading?'<h2>'+esc(heading)+'</h2>':''}${body}${tail}</div>`;
}
export function sections(t) {
    const m=byMode(t.mode);
    const labels = m.id==='backstage' ? ['카메라 밖','제작 노트','한마디'] :
        m.id==='radio' ? ['사연 너머','신청곡','청취자 문자'] : ['속마음 유출','팩트체크','마이크에 잡힘'];
    const fields=[['inner',labels[0]],['director',Object.hasOwn(formatLabels,t.style)?formatLabels[t.style]:m.label],['fact',labels[1]],['interview',labels[2]]];
    return fields.filter(([k])=>t[k] || (k==='director'&&t.video)).map(([k,label])=>{
        const body=k==='director'?feature(t):'<div class="text '+(k==='interview'?'quote':'')+'">'+esc(prose(t[k]))+'</div>';
        return {label, html:'<section><div class="kicker">[ '+label+' ]</div>'+body+'</section>'};
    });
}
export function plain(t) {
    const video=t.video;
    const extra=video?[video.title,video.channel,...video.cuts.map(c=>mmss(c.sec)+' '+c.caption),
        ...video.comments.flatMap(c=>[c,...c.replies].map(r=>r.author+' '+r.text))]:[];
    return [t.preview,prose(t.inner),isTale(t)?taleText(t.director):t.director,...extra,prose(t.fact),prose(t.interview)].filter(Boolean).join('\n\n');
}
