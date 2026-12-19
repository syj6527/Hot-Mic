import { allStyles, modes, byMode } from './catalog.js';
import { profiles } from './engine.js';
import { esc, shellHTML, sections, threads, themes, themeNames, ic, mmss, plain, button } from './view.js';
import { trimText } from './context.js';

export function mount(session, opts, context, save) {
    const host=document.createElement('div');
    host.id='hotmic-recorder';
    const root=host.attachShadow({mode:'open'});
    root.innerHTML=shellHTML;
    const sheet=document.createElement('link');
    sheet.rel='stylesheet';
    sheet.href=new URL('./panel.css',import.meta.url).href;
    root.prepend(sheet);
    document.body.appendChild(host);
    const $=id=>root.getElementById(id);
    const shell=$('shell'), drawer=$('drawer'), body=$('body'), nav=$('nav');
    let page='live', notice, playTimer, archiveTake, player, marquee, drag, suppress=false;
    const all=(selector)=>[...root.querySelectorAll(selector)];
    const notify=message=>{
        const el=root.querySelector('.toast');
        el.textContent=message;
        el.hidden=false;
        clearTimeout(notice);
        notice=setTimeout(()=>el.hidden=true,3200);
    };
    function fit() {
        const v=window.visualViewport;
        const bottom=(v?.offsetTop||0)+(v?.height||window.innerHeight);
        const form=document.getElementById('send_form')?.getBoundingClientRect();
        const hasForm=form?.height>0 && form.top>bottom*.5 && form.top<=bottom;
        const base=hasForm ? bottom-form.top+5 : 60;
        host.style.setProperty('--gap',Math.ceil(base+Math.max(0,window.innerHeight-bottom))+'px');
        host.style.setProperty('--available',(window.innerHeight-(v?.offsetTop||0))+'px');
        const pos=opts.iconPos;
        if(pos) {
            $('micro').classList.add('pinned');
            $('micro').style.left=Math.max(3,Math.min(window.innerWidth-54,pos.x))+'px';
            $('micro').style.top=Math.max(3,Math.min(bottom-54,pos.y))+'px';
        }
    }
    function applyTheme() {
        const t=themes[themeNames.indexOf(opts.theme)] || themes[4];
        ['bg','ink','sub','accent','box','line','link'].forEach((k,i)=>shell.style.setProperty('--'+k,t[i+1]));
        shell.style.setProperty('--alpha',Math.max(30,Math.min(100,Number(opts.opacity)))+'%');
    }
    function tick() {
        const paused=session.data.state.paused;
        const clock=session.stamp();
        $('clock').textContent=clock;
        $('tinyClock').textContent=paused?'Ⅱ':clock.startsWith('00:')?clock.slice(3):clock;
        $('state').textContent=paused?'PAUSE':'REC';
        shell.classList.toggle('hold',!!paused || !session.data.ready);
    }
    function changeState(view) {
        opts.state=view;
        if(view!=='panel') stopPlayer();
        save();
        update('state');
        fit();
    }
    function refreshPreview() {
        const {generating,error,current,state}=session.data;
        const text=generating?'녹음 중… 탭하면 중단':error || (current?
            [current.emoji,current.sub?'['+current.sub+']':'',current.preview].filter(Boolean).join(' '):
            state.paused?'일시정지 · REC로 재개':'Hot Mic · ↻ 지금 해설 만들기');
        const span=$('line').querySelector('span');
        span.textContent=text;
        marquee?.cancel();
        if(!opts.autoscroll || generating || opts.state!=='ticker' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
        requestAnimationFrame(()=>{
            const overflow=span.scrollWidth-$('line').clientWidth;
            if(overflow>0 && span.animate) {
                marquee?.cancel();
                marquee=span.animate([{transform:'translateX(0)',offset:0},{transform:'translateX(0)',offset:.1},
                    {transform:'translateX(-'+overflow+'px)',offset:.88},{transform:'translateX(-'+overflow+'px)',offset:1}],
                    {duration:Math.max(4800,overflow*1000/(opts.scrollSpeed||40)+2400),iterations:Infinity});
            }
        });
    }
    function update(reason) {
        const {state,current,generating}=session.data;
        if(['room','revision','clear'].includes(reason)){page='live';archiveTake=null;}
        host.hidden=!opts.enabled;
        if(host.hidden) stopPlayer();
        shell.classList.toggle('mini',opts.state!=='panel');
        shell.classList.toggle('iconic',opts.state==='icon');
        shell.classList.toggle('wide',opts.state==='panel'&&!!opts.fullscreen);
        shell.classList.toggle('busy',generating);
        const mode=byMode(opts.mode), sub=mode.styles.find(s=>s.id===opts.sub);
        $('mode').textContent=opts.sub==='*'?'전체 랜덤':mode.name;
        $('sub').textContent=sub?.name || mode.styles.find(s=>s.group===opts.sub)?.groupName || '랜덤';
        for(const el of all('[data-act=refresh]'))el.innerHTML=ic(generating?'stop':'refresh',generating);
        const marked=current && state.saved.some(t=>t.ts===current.ts);
        const star=root.querySelector('[data-act=star]');
        star.innerHTML=ic('star',marked);
        star.classList.toggle('red',!!marked);
        for(const el of document.querySelectorAll('[data-hotmic-switch]'))el.checked=opts.enabled;
        const wand=document.getElementById('hotmic-wand-item');
        if(wand) wand.textContent='🎙 Hot Mic · '+(opts.enabled?'켜짐':'꺼짐');
        applyTheme();tick();refreshPreview();
        if(reason==='state') return;
        if(page==='live') show('live');
        else if(reason==='loaded' || reason==='clear')show(page);
    }

    function show(p) {
        stopPlayer();
        page=p;
        const live=p==='live';
        body.hidden=nav.hidden=!live;
        drawer.hidden=live;
        root.querySelector('[data-act=star]').disabled=!live;
        for(const b of all('#dock button'))b.classList.toggle('active',b.dataset.act===(p==='styles'?'modes':p==='read'?'saved':p));
        if(live){drawer.replaceChildren();renderLive();return;}
        body.replaceChildren();
        const title={settings:'스튜디오 설정',modes:'방송 모드',styles:byMode(opts.mode).name+' · 세부 스타일',
            saved:'보관함',memory:'관찰 기록',read:'다시보기'}[p];
        drawer.scrollTop=0;
        drawer.innerHTML='<div class="drawerTop"><b>'+esc(title)+'</b>'+button(p==='read'?'saved':'live',p==='read'?'목록':'해설로 돌아가기','','red')+'</div>';
        if(p==='settings') drawer.insertAdjacentHTML('beforeend',settingsPanel());
        else if(p==='read' && archiveTake) {
            player=archiveTake.video;
            drawer.insertAdjacentHTML('beforeend','<div class="small">'+esc(archiveTake.clock)+' · '+esc(archiveTake.sub)+'</div>'+button('copy','전문 복사')+sections(archiveTake).map(s=>s.html).join(''));
        } else {
            const texts={modes:'21개 모드 · 176개 스타일 검색',styles:'현재 모드에서 검색',saved:'보관한 해설과 이전 녹음 검색',memory:'원문과 인물 검색'};
            drawer.insertAdjacentHTML('beforeend','<input type="search" class="filter" id="find" aria-label="검색" placeholder="'+esc(texts[p])+'"><div id="results"></div>');
            list();
        }
    }
    function renderLive() {
        const {state,current:t,error,generating,ready}=session.data;
        const blocks=t?sections(t):[];
        nav.hidden=!blocks.length;
        nav.innerHTML=blocks.map((s,i)=>button('jump',s.label,i,i===0?'active':'')).join('');
        const notice=error || (generating?'해설 생성 중…':state.paused?'일시정지 · REC를 눌러 재개':!ready?'채팅을 열어 주세요.':'');
        const heading=t?[byMode(t.mode).name,t.sub,t.mood,t.clock].filter(Boolean).map(esc).join(' · '):'';
        const action=button('refresh',generating?'중단':'↻ 생성');
        body.innerHTML=(notice?'<div class="box">'+esc(notice)+' '+(generating?action:'')+'</div>':'')+
            (t?'<div class="statusbar"><span>'+heading+'</span>'+button('copy','복사')+'</div>':
                '<div class="box"><b>HOT MIC</b><p>모드와 스타일을 고르고 ↻을 누르세요. 생성할 때 선택한 연결을 사용합니다.</p>'+action+'</div>')+
            blocks.map(s=>s.html).join('')+
            (t && opts.memory?button('memory','참고한 원문 보기','','btn refs'):'');
        player=t?.video;
        body.scrollTop=0;
    }
    function list() {
        const {state,rows,current}=session.data;
        const q=$('find').value.toLowerCase().replace(/\s/g,'');
        const hit=(...values)=>!q||values.join('').toLowerCase().replace(/\s/g,'').includes(q);
        const result=$('results');
        let html='';
        result.className='';
        if(page==='modes'&&!q) {
            result.className='grid';
            html=button('choose','전체 랜덤<small>모든 방송에서 선택</small>','*','')+
             modes.map((m,i)=>button('mode','<small>'+String(i+1).padStart(2,'0')+(i>=12?'　<em>NEW</em>':'')+'</small>'+m.name+'<small>스타일 '+m.styles.length+'개</small>',m.id,m.id===opts.mode?'sel':'')).join('');
        } else if(page==='styles'||page==='modes'){
            if(page==='styles'&&!q){
                html=button('choose','모드 안에서 랜덤','random','item');
                const groups=new Map();
                for(const s of byMode(opts.mode).styles)if(s.group)groups.set(s.group,s.groupName);
                for(const [key,label] of groups) {
                    if(byMode(opts.mode).styles.filter(s=>s.group===key).length>1)
                        html+=button('choose',label+' 묶음 · 랜덤',key,'item');
                }
            }
            html+=allStyles.filter(s=>(page==='modes'||s.mode===opts.mode)&&hit(s.name,s.groupName,byMode(s.mode).name))
                .map(s=>button('choose','<small>'+byMode(s.mode).name+(s.group?' · '+s.groupName:' · NEW')+'</small>'+s.name,s.id,'item '+(s.id===opts.sub?'sel':''))).join('');
        } else if(page==='memory') {
            const refs=current?.refs || [];
            html='<p class="small">이 방의 실제 원문만 표시해요. 고정은 스마트·전체에서 과거 장면에 우선순위를 줍니다. 가상 해설은 사실로 저장하지 않아요.</p>';
            if(!opts.memory) html+='<p>관찰 기억 꺼짐</p>';
            else {
                html+=button('forget','관찰 기록 지우기')+'<p class="small">최근 해설 '+state.takes.length+'개 · 고정 '+state.pins.length+'개</p>';
                const priority=r=>Number(refs.includes(r.i+1))*2+Number(state.pins.includes(r.rev));
                html+=rows.filter(r=>hit(r.who,r.text)).sort((a,b)=>priority(b)-priority(a)||b.i-a.i).slice(0,50).map(r=>
                    '<div class="item"><small>#'+(r.i+1)+' · '+esc(r.who)+(refs.includes(r.i+1)?'　참고':'')+'</small>'+
                    (r.text.length>400?'<details><summary>'+esc(trimText(r.text,150))+' · 원문 펼치기</summary><div class="text">'+esc(r.text)+'</div></details>':esc(r.text))+
                    button('pin',state.pins.includes(r.rev)?'★ 고정 해제':'☆ 고정',r.rev,'btn')+'</div>').join('');
            }
        } else if(page==='saved') {
            html=button('export','보관함 파일로 내보내기');
            for(const [kind,title,collection] of [['saved','이 방의 별표',state.saved],['takes','최근 해설',opts.memory?state.takes:[]],['legacy','2.x 보관함 · 전체',opts.bookmarks]]) {
                if(!collection.length)continue;
                html+='<div class="kicker">'+title+'</div>';
                html+=collection.map((t,i)=>{
                    const v=kind==='legacy'?t.data:t;
                    if(!v||!hit(t.sub,t.modeLabel,t.clock,plain(v)))return '';
                    const head=[t.clock||t.time, t.modeLabel||byMode(t.mode).name,t.sub||t.subLabel].filter(Boolean).map(esc).join(' · ');
                    const id=kind+':'+i;
                    return '<div class="flex">'+button('read','<small>'+head+'</small>'+esc(v.preview||plain(v).slice(0,90)),id,'item')+
                        button('delete','삭제',id,'small')+'</div>';
                }).join('');
            }
            if(!state.saved.length && !state.takes.length && !opts.bookmarks.length)html+='<p>☆을 눌러 마음에 드는 해설을 보관하세요.</p>';
        }
        result.innerHTML=html||'<p>검색 결과가 없어요.</p>';
    }
    function settingsPanel() {
        const select=(key,title,pairs)=>'<label class="setting">'+title+'<select data-key="'+key+'">'+pairs.map(([value,text])=>
            '<option value="'+esc(value)+'" '+(String(opts[key])===String(value)?'selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
        const toggle=(key,title)=>'<label class="setting">'+title+'<input type="checkbox" data-key="'+key+'" '+(opts[key]?'checked':'')+'></label>';
        const range=(key,title,min,max)=>'<label class="setting"><span>'+title+' <output>'+opts[key]+'</output></span><input type="range" min="'+min+'" max="'+max+'" value="'+opts[key]+'" data-key="'+key+'"></label>';
        const pp=profiles(context()).map(p=>[p.id,p.name]);
        if(opts.profile && !pp.some(p=>p[0]===opts.profile))pp.push([opts.profile,opts.profile+' (기존 선택)']);
        return '<div class="kicker">HOT MIC　/　3.0.0</div><div class="grid">'+themes.map(([title,bg,ink,sub,accent],i)=>
            '<button data-act="theme" data-arg="'+themeNames[i]+'" style="background:'+bg+';color:'+ink+'" class="'+(opts.theme===themeNames[i]?'sel':'')+'"><span style="color:'+accent+'">●　'+title+'</span><small style="color:'+sub+'">HOT MIC　/　0'+(i+1)+'</small></button>').join('')+'</div>'+
            range('opacity','불투명도',30,100)+toggle('auto','새 답변 자동 해설')+
            select('profile','연결 프로필',[['','현재 연결'],...pp])+
            toggle('fallback','프로필 실패 시 현재 연결로 재시도')+
            '<small>재시도 시 현재 연결에도 대화가 전달되고 추가 비용이 들 수 있어요.</small>'+
            select('tokens','별도 프로필 응답 한도',[2048,4096,8192,16384].map(v=>[v,v]))+
            select('context','대화 범위',[['current','현재만'],['recent5','최근 5턴'],['smart','스마트 · 관련 과거 장면'],['all','전체에서 선별 · 확장']])+
            toggle('memory','독립 기억 · 최근 해설 및 고정')+
            '<small>이 브라우저에 방별로 저장해요. 끄면 기억의 사용과 추가 저장이 멈춥니다. 원문 범위는 위 설정을 따라요.</small>'+
            select('tone','분위기',[['auto','자동 판단'],...['유쾌하게','따뜻하게','냉소적으로','진지하게','감성적으로','분석적으로'].map(v=>[v,v])])+
            select('length','분량',[['short','간결'],['normal','보통'],['long','장문'],['max','MAX · 특집']])+
            select('preset','구성',[['all','전체 4개'],['broadcast','속마음과 본문'],['fact','팩트체크만'],['interview','인터뷰만']])+
            select('language','언어',[['ko','한국어'],['en','English']])+
            toggle('autoscroll','자막 자동 스크롤')+range('scrollSpeed','자막 속도',15,90)+range('fxFrequency','자막 이모지 %',0,100)+
            '<div class="box small">REC는 관찰 시간 표시예요. 실제 마이크에 접근하지 않아요. 프로필의 중단은 요청 취소를 시도하고, 현재 연결은 응답을 폐기해요.</div>'+
            button('resetIcon','아이콘 위치 초기화')+' '+button('disable','확장 끄기');
    }

    function stopPlayer() {
        clearInterval(playTimer);
        playTimer=null;
        const play=root.querySelector('[data-act=play]');
        if(play) play.innerHTML=ic('play',true);
    }
    function seek(t) {
        if(!player || !$('seek'))return stopPlayer();
        const end=Number($('seek').getAttribute('max'));
        const time=Math.max(0,Math.min(end,t));
        $('seek').value=time;
        $('time').textContent=mmss(time)+' / '+mmss(end);
        $('subtitle').textContent=player.cuts.filter(c=>c.sec<=time).at(-1)?.caption||'';
        if(time>=end)stopPlayer();
    }
    function play(b) {
        if(playTimer)return stopPlayer();
        if(Number($('seek').value)>=Number($('seek').getAttribute('max'))) seek(0);
        b.innerHTML=ic('pause',true);
        playTimer=setInterval(()=>seek(Number($('seek').value)+1),1000);
    }
    function enable(v) {
        opts.enabled=v;
        if(v)opts.state='ticker';
        session.reconfigure();save();fit();
    }
    function choose(m,s) {
        opts.mode=m;opts.sub=s;save();
        show('live');update('state');
        notify('선택 완료 · ↻ 또는 다음 답변부터 적용');
    }
    function getCollection(k) {return k==='legacy'?opts.bookmarks:session.data.state[k];}
    function exportSaved() {
        const json=JSON.stringify({version:3,saved:session.data.state.saved,legacy:opts.bookmarks},null,2);
        const a=document.createElement('a');
        a.download='Hot-Mic-bookmarks.json';
        a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
    }
    async function copy() {
        const take=page==='read'?archiveTake:session.data.current;
        if(!take)return;
        try { await navigator.clipboard.writeText(plain(take));notify('해설을 복사했어요.'); }
        catch {notify('복사 권한이 없어요. 본문을 길게 눌러 선택해 주세요.');}
    }

    root.addEventListener('click',e=>{
        const b=e.target.closest('[data-act]');
        if(!b)return;
        e.stopPropagation();
        const {act:a,arg:x}=b.dataset;
        if(suppress&&b.id==='micro'){suppress=false;return;}
        const {generating,ready,state}=session.data;
        if(['modes','styles','settings','saved','memory','live'].includes(a))return show(a);
        if(a==='mode') {
            if(x!==opts.mode || opts.sub==='*') { opts.mode=x;opts.sub='random';save();update('state'); }
            return show('styles');
        }
        if(a==='choose')return choose(allStyles.find(s=>s.id===x)?.mode || opts.mode,x);
        if(a==='dice') {
            const other=allStyles.filter(s=>s.id!==opts.sub);
            const style=other[Math.floor(Math.random()*other.length)];
            return choose(style.mode,style.id);
        }
        if(a==='refresh' || (a==='line'&&generating)) {
            if(generating)return session.stop();
            if(state.paused)return notify('REC를 눌러 먼저 재개하세요.');
            if(!ready)return notify('채팅방을 먼저 열어 주세요.');
            show('live');session.enqueue(true);return;
        }
        if(a==='rec') {
            if(!ready)return notify('채팅방을 먼저 열어 주세요.');
            session.pause();return;
        }
        if(a==='max'){opts.fullscreen=!opts.fullscreen;changeState('panel');}
        if(a==='fold')changeState('ticker');
        if(a==='close')changeState('icon');
        if(a==='line'||a==='expand'){changeState('panel');show('live');}
        if(a==='star')notify(session.bookmark()?'★ 이 방의 보관함에 저장했어요.':session.data.current?'이미 저장한 해설이에요.':'저장할 해설이 없어요.');
        if(a==='star'){update('state');if(page==='saved')list();}
        if(a==='jump'){const el=body.querySelectorAll('section')[Number(x)];if(el)body.scrollTop=el.offsetTop;}
        if(a==='theme'){opts.theme=x;applyTheme();save();show('settings');}
        if(a==='disable')enable(false);
        if(a==='resetIcon'){opts.iconPos=null;$('micro').classList.remove('pinned');save();notify('위치를 초기화했어요.');}
        if(a==='pin'){session.togglePin(x);list();}
        if(a==='forget'&&window.confirm('이 방의 관찰 기록과 고정을 지울까요? 별표와 RP는 유지돼요.'))session.clear();
        if(a==='read'||a==='delete'){
            const [kind,index]=x.split(':');
            const items=getCollection(kind);
            const t=items[index];
            if(!t)return;
            if(a==='read'){
                archiveTake=kind==='legacy'?{...t.data,mode:t.mode,sub:t.subLabel,clock:t.time}:t;
                show('read');
            }else if(window.confirm('선택한 기록을 지울까요?')) {
                items.splice(Number(index),1);
                if(kind==='legacy')save();
                else session.checkpoint();
                list();update('state');
            }
        }
        if(a==='copy')void copy();
        if(a==='export')exportSaved();
        if(a==='play')play(b);
        if(a==='seek'){stopPlayer();seek(Number(x));$('video').scrollIntoView({block:'nearest'});}
        if(a==='like'){
            const on=b.classList.toggle('red');
            b.innerHTML=ic('like',on)+(player.comments[Number(x)].likes+Number(on)).toLocaleString();
        }
    });

    root.addEventListener('input',e=>{
        const el=e.target;
        if(el.id==='find')list();
        if(el.id==='seek')seek(Number(el.value));
        if(el.type==='range'&&el.dataset.key){
            el.parentElement.querySelector('output').textContent=el.value;
            if(el.dataset.key==='opacity')shell.style.setProperty('--alpha',el.value+'%');
        }
    });
    root.addEventListener('change',e=>{
        const el=e.target,k=el.dataset.key;
        if(el.id==='sort')$('threads').innerHTML=threads(player,el.selectedIndex===1);
        if(!k||!Object.hasOwn(opts,k))return;
        opts[k]=el.type==='checkbox'?el.checked:(el.type==='range'||k==='tokens')?Number(el.value):el.value;
        if(['memory','auto','profile','context','fallback'].includes(k))session.reconfigure();
        save();update('state');
    });
    root.addEventListener('keydown',e=>e.stopPropagation());
    body.addEventListener('scroll',()=>{
        if(body.hidden||!body.clientHeight)return;
        let n=0;
        [...body.querySelectorAll('section')].forEach((s,i)=>{if(s.offsetTop<=body.scrollTop+20)n=i;});
        if(body.scrollTop+body.clientHeight>=body.scrollHeight-2)n=nav.children.length-1;
        [...nav.children].forEach((b,i)=>b.classList.toggle('active',i===n));
    });
    const micro=$('micro');
    micro.addEventListener('pointerdown',e=>{
        suppress=false;
        drag=[e.clientX,e.clientY];
        micro.setPointerCapture(e.pointerId);
    });
    micro.addEventListener('pointermove',e=>{
        if(!drag||Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY)<6)return;
        suppress=true;
        opts.iconPos={x:e.clientX-25,y:e.clientY-25};
        fit();
    });
    micro.addEventListener('lostpointercapture',()=>{drag=null;if(suppress)save();});
    function install() {
        const menu=document.getElementById('extensionsMenu');
        const target=document.getElementById('extensions_settings2')||document.getElementById('extensions_settings');
        if(menu&&!document.getElementById('hotmic-wand-item')){
            const el=document.createElement('button');
            el.id='hotmic-wand-item';el.type='button';
            el.className='list-group-item flex-container flexGap5 interactable';
            el.textContent='🎙 Hot Mic · '+(opts.enabled?'켜짐':'꺼짐');
            el.onclick=()=>enable(!opts.enabled);
            menu.appendChild(el);
        }
        if(target&&!document.getElementById('hotmic-settings')){
            const el=document.createElement('div');
            el.className='extension_settings';el.id='hotmic-settings';
            el.innerHTML='<div class="hm-controls"><label><input type="checkbox" data-hotmic-switch> 🎙 Hot Mic 3.0.0</label><button type="button" class="menu_button">스튜디오 설정</button></div>';
            const checkbox=el.querySelector('input');
            checkbox.checked=opts.enabled;
            checkbox.onchange=()=>enable(checkbox.checked);
            el.querySelector('button').onclick=()=>{enable(true);changeState('panel');show('settings');};
            target.appendChild(el);
        }
    }
    window.addEventListener('resize',fit);
    window.visualViewport?.addEventListener('resize',fit);
    window.visualViewport?.addEventListener('scroll',fit);
    const form=document.getElementById('send_form');
    if(form && window.ResizeObserver)new ResizeObserver(fit).observe(form);
    sheet.onload=()=>{fit();refreshPreview();};
    sheet.onerror=()=>{host.hidden=true;window.toastr?.error('Hot Mic 화면 파일을 불러오지 못했어요. 확장 업데이트 후 새로고침해 주세요.');};
    setInterval(()=>{if(!host.hidden)tick();},500);
    fit();update('mount');
    return {notify,update,install};
}
