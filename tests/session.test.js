import test from 'node:test';
import assert from 'node:assert/strict';
import { allStyles, modes, pickStyle } from '../catalog.js';
import { roomId, snapshot, collect, blank, reconcile } from '../context.js';
import { settings, createSession } from '../controller.js';
import { promptFor, parseTake, request } from '../engine.js';
import { feature, plain, sections, themes } from '../view.js';
import { pickPreviewEmojis } from '../effects.js';

const reply={inner:'A',director:'Line 1\nLine 2',interview:'Q&A',fact:'C',preview:'D',refs:[1,2,888]};
function mock(){
    return {
        chatId:'test',characterId:0,characters:[{avatar:'a.png',name:'A'}],
        chat:[{mes:'before',name:'U',is_user:true},{mes:'after',name:'A'}],
        generateRaw:async()=>JSON.stringify(reply),
    };
}
function harness(ctx=mock()) {
    const opts=settings({});
    let time=0,inUse=false;
    const db=new Map();
    const s=createSession({context:()=>ctx,user:()=>1,busy:()=>inUse,opts,changed:()=>{},
        store:{read:id=>structuredClone(db.get(id)||blank()),write:(id,x)=>db.set(id,structuredClone(x))},
        now:()=>time});
    return {s,ctx,opts,tick:n=>time+=n,busy:x=>inUse=x};
}
test('21 modes, 176 unique named styles, 59 legacy styles and 41 groups',()=>{
    assert.equal(modes.length,21);
    assert.equal(allStyles.length,176);
    assert.equal(themes.length,7);
    assert.equal(new Set(allStyles.map(s=>s.id)).size,176);
    const old=allStyles.filter(s=>s.group);
    assert.equal(old.length,59);
    assert.equal(new Set(old.map(s=>s.mode+s.group)).size,41);
    assert.equal(pickStyle({mode:'community',sub:'youtube'},[]).name,'유튜브');
    const first=pickStyle({mode:'docu',sub:'nature'},[],()=>0);
    assert.notEqual(pickStyle({mode:'docu',sub:'nature'},[{style:first.id}],()=>0),first);
    assert.equal(pickStyle({sub:'*'},[],()=>.9999).mode,'offrec');
});
test('all styles produce their own prompts, four sections, no hard-coded RP and no injected markup',()=>{
    const ctx=mock(),opts=settings({}),scene=collect(ctx,snapshot(ctx),opts,blank());
    const prompts=new Set();
    for(const style of allStyles) {
        assert.ok(style.prompt.length>20,style.name);
        const p=promptFor(scene,opts,style,[]);
        assert.ok(p.includes(style.name));
        assert.match(p,/데드팬 코미디/);
        assert(!p.includes('undefined'));
        assert.doesNotMatch(p,/써니|킬리언|밴스|나이트폴/);
        prompts.add(p);
        const take=parseTake({...reply,director:'<script>\n<img onerror=1>'},scene,opts,style);
        assert.equal(sections(take).length,4);
        assert.doesNotMatch(feature(take),/<script>|<img/);
        assert.deepEqual(take.refs,[1,2]);
    }
    assert.equal(prompts.size,176);
});
test('only the former automatic default changes on upgrade, and the current tone controls the next request',async()=>{
    assert.equal(settings({'hot-mic':{tone:'auto'}}).tone,'deadpan');
    const {s,ctx,opts}=harness();
    ctx.chat[1].mes='This is an emergency.';
    const prompts=[];
    ctx.generateRaw=async p=>{prompts.push(p.prompt);return JSON.stringify(reply)};
    await s.enter();
    for(const tone of ['deadpan','진지하게','scene','유쾌하게','감성적으로','분석적으로','냉소적으로','따뜻하게']) {
        if(prompts.length)opts.tone=tone;
        assert.equal(settings({'hot-mic':opts}).tone,tone);
        s.enqueue(true);await s.run();
        const prompt=prompts.at(-1);
        assert(prompt.includes('This is an emergency.'));
        assert.equal(prompt.includes('데드팬 코미디'),tone==='deadpan');
        assert.equal(prompt.includes('맥락에 맞춤'),tone==='scene');
    }
    assert.equal(prompts.length,8);
});
test('solo interview uses one guest and a separate hot mic line, including safe copy and old text fallback',()=>{
    const ctx=mock(),opts=settings({}),scene=collect(ctx,snapshot(ctx),opts,blank());
    const style=allStyles.find(s=>s.id==='dating/개인 인터뷰실');
    const director={title:'Q',guest:'<A>',exchanges:[{question:'왜요?',answer:'그냥.'},{question:'정말요?',answer:'네.'}]};
    const t=parseTake({director,interview:'(작게) 끝났나?',quiet:true},scene,opts,style);
    assert.equal(t.director,'Q\n제작진: 왜요?\n<A>: 그냥.\n제작진: 정말요?\n<A>: 네.');
    assert.equal(sections(t)[0].label,'인터뷰실');
    assert.doesNotMatch(feature(t),/<A>/);
    assert.match(plain(t),/끝났나/);
    assert.equal(pickPreviewEmojis(t,{fxFrequency:100}),'');
    assert.equal(parseTake(reply,scene,opts,style).director,reply.director);
    assert.equal(parseTake({interview:'한마디'},scene,{...opts,preset:'interview'},style).interview,'한마디');
});
test('long RP retrieval includes relevant older detail, latest only once, no hidden or unrelated chat',()=>{
    const ctx=mock(),opts=settings({});
    ctx.chat[0].mes='A'.repeat(3100)+' 중간에 숨긴 사탕 '+ 'B'.repeat(2500);
    ctx.chat.push(...Array.from({length:75},(_,i)=>({name:'J',mes:'일과 '+i})));
    ctx.chat.push({name:'S',mes:'사탕 포장지를 만진다.'},{is_system:true,mes:'hidden'});
    const rows=snapshot(ctx);
    const get=()=>collect(ctx,rows,opts,blank()).passages;
    assert.match(get()[0].text,/중간에 숨긴 사탕/);
    assert.equal(get().filter(p=>p.speaker==='S').length,1);
    assert(!JSON.stringify(get()).includes('hidden'));
    opts.context='recent5';assert.equal(get().length,10);
    opts.context='current';assert.equal(get().length,1);
});
test('same chat name scoped by account, group and character',()=>{
    const ctx=mock();
    const ids=[roomId(ctx,1),roomId(ctx,2),roomId({...ctx,groupId:0},1),roomId({...ctx,characters:[{avatar:'b.png'}]},1)];
    assert.equal(new Set(ids).size,4);
    assert.equal(roomId({...ctx,chatId:null},1),null);
});
test('split Korean prose is repaired for new takes, archived display and copying without joining speakers',()=>{
    const inner='[선장]\r\n더럽고 눅 \r\n\r\n 눅한 이 배 밑바닥. 이 이해가 맞나?\n\n[항해사]\n바닥이 촉 촉해졌\n습니다.';
    const expected='[선장]\n더럽고 눅눅한 이 배 밑바닥. 이 이해가 맞나?\n\n[항해사]\n바닥이 촉촉해졌습니다.';
    const saved=Object.freeze({inner,mode:'docu'});
    assert.equal(plain(saved),expected);
    assert(sections(saved)[0].html.includes(expected));
    assert.equal(saved.inner,inner);
    const ctx=mock(),opts=settings({}),scene=collect(ctx,snapshot(ctx),opts,blank());
    assert.equal(parseTake({inner},scene,opts,allStyles[0]).inner,expected);
});
test('tales render and copy complete paragraphs, including dialogue, and accept older strings',()=>{
    const ctx=mock(),opts=settings({}),scene=collect(ctx,snapshot(ctx),opts,blank());
    const director={title:'제목: 어디 갔을까?',paragraphs:['바닥을 더듬었어요.\n손에 뭐가 걸렸지요.','“이건 누구 거니?”','<표식>이 보였어요.']};
    for(const id of ['fiction/동화','fiction/전래동화']) {
        const style=allStyles.find(s=>s.id===id);
        const take=parseTake({director},scene,opts,style);
        const html=feature(take);
        assert.match(html,/<h2>어디 갔을까\?<\/h2>/);
        assert.equal(html.match(/<p>/g).length,3);
        assert.match(html,/&lt;표식&gt;/);
        assert.equal(take.director,'어디 갔을까?\n\n바닥을 더듬었어요. 손에 뭐가 걸렸지요.\n\n“이건 누구 거니?”\n\n<표식>이 보였어요.');
        assert.equal(plain({...take,preview:''}),take.director);
        const old={mode:'fiction',sub:style.name,director:'제목: 작은 빛\n빛이 났어요.\n아이가 뒤돌았어요.\n“어디 있니?”'};
        assert.match(feature(old),/<h2>작은 빛<\/h2><p>빛이 났어요. 아이가 뒤돌았어요.<\/p><p>“어디 있니\?”<\/p>/);
        assert.throws(()=>parseTake({inner:'A',director:{title:'제목',paragraphs:[]}},scene,opts,style),/동화 본문/);
        assert.equal(parseTake({fact:'사실'},scene,{...opts,preset:'fact'},style).fact,'사실');
    }
});
test('verse keeps authored line breaks and formatted records retain their own fields',()=>{
    const ctx=mock(),opts=settings({}),scene=collect(ctx,snapshot(ctx),opts,blank());
    for(const id of ['fiction/현대시','fiction/서사시','horror/복원된 녹취록']) {
        const style=allStyles.find(s=>s.id===id);
        const director='시계\n똑\n똑한 시계\n\n한 번 더';
        const take=parseTake({director},scene,opts,style);
        assert.equal(take.director,director);
        assert(plain(take).endsWith(director));
        assert(!feature(take).includes('book tale'));
    }
});
test('edits, deletions, swipe and branch invalidate only divergent revisions',()=>{
    const ctx=mock();ctx.chat.push({mes:'z',swipe_id:1});
    const rows=snapshot(ctx);
    for (const alt of [[...ctx.chat.slice(0,2),{mes:'z',swipe_id:0}], ctx.chat.slice(0,2),[...ctx.chat.slice(0,2),{mes:'q'}]]) {
        const state={takes:rows.map(r=>({rev:r.rev})),pins:rows.map(r=>r.rev),saved:[1]};
        reconcile(state,snapshot({...ctx,chat:alt}));
        assert.equal(state.takes.length,2);assert.equal(state.pins.length,2);assert.deepEqual(state.saved,[1]);
    }
});
test('YouTube chapters, parent/reply data, JSON recovery, malformed model output',()=>{
    const opts=settings({}),ctx=mock(),scene=collect(ctx,snapshot(ctx),opts,blank());
    const yt=allStyles.find(s=>s.name==='유튜브');
    const raw={...reply,video:{title:'<script>',cuts:[{sec:12,caption:'B'},{sec:1,caption:'A'}],
        comments:[{text:'one',at:12,replies:[{text:'<img>'}]},{text:'two',at:5}]}};
    const t=parseTake('prefix '+JSON.stringify(raw)+' suffix',scene,opts,yt);
    assert.equal(t.video.cuts[0].sec,0);assert.equal(t.video.comments[1].at,null);
    assert.match(feature(t),/data-arg="12"/);assert.doesNotMatch(feature(t),/<img>|<script>/);
    assert.match(plain(t),/one/);
    assert.throws(()=>parseTake('not JSON',scene,opts,yt));
    assert.throws(()=>parseTake('{}',scene,opts,yt));
    for(const [preset,count] of [['fact',1],['interview',1],['broadcast',2]]) {
        opts.preset=preset;assert.equal(sections(parseTake(raw,scene,opts,yt)).length,count);
    }
});
test('no unsolicited fallback or extra retries on failure or cancellation',async()=>{
    let raw=0,sends=0;
    const ctx={extensionSettings:{connectionManager:{profiles:[{name:'P',id:'1'}]}},
        ConnectionManagerRequestService:{sendRequest:async()=>{sends++;throw Error('mock');}},
        generateRaw:async()=>{raw++;return 'ok';}};
    const ac=new AbortController(),opts={profile:'P'};
    await assert.rejects(request(ctx,opts,'x',ac.signal));
    assert.equal(raw,0);assert.equal(sends,1);
    opts.fallback=true;
    await request(ctx,opts,'x',ac.signal);assert.equal(raw,1);
    ac.abort();await assert.rejects(request(ctx,opts,'x',ac.signal));assert.equal(raw,1);
});
test('settings and bookmarks survive migration, generator leaves RP untouched; room clock persists',async()=>{
    const legacy={bookmarks:[{id:'a'}],theme:'sepia',mode:'wiki',context:'recent5'};
    assert.equal(settings({'hot-mic':legacy}).theme,'parchment');
    assert.equal(legacy.bookmarks[0].id,'a');
    const {s,ctx,tick}=harness();
    ctx.chat.forEach(Object.freeze);Object.freeze(ctx.chat);
    const original=JSON.stringify(ctx);
    await s.enter();tick(369000);assert.equal(s.stamp(),'00:06:09');
    s.pause();tick(4000);assert.equal(s.stamp(),'00:06:09');
    s.pause();tick(1000);s.enqueue();await s.run();
    assert.equal(s.data.current.clock,'00:06:10');
    assert(s.bookmark());assert(!s.bookmark());
    assert.equal(JSON.stringify(ctx),original);
    ctx.chatId='other';await s.enter();assert.equal(s.stamp(),'00:00:00');
    assert.equal(s.data.current,null);assert.equal(s.data.state.saved.length,0);
    ctx.chatId='test';await s.enter();assert.equal(s.stamp(),'00:06:10');assert.equal(s.data.current.preview,'D');
    s.clear();assert.equal(s.data.state.takes.length,0);assert.equal(s.data.state.saved.length,1);
    s.stop();
});
test('a response cannot cross chats or survive an in-flight swipe',async()=>{
    for(const switchRoom of [true,false]){
        const {s,ctx}=harness();
        let release;
        ctx.generateRaw=()=>new Promise(r=>release=r);
        await s.enter();s.enqueue();const pending=s.run();
        if(switchRoom){ctx.chatId='two';await s.enter();}
        else ctx.chat.at(-1).mes='new version';
        release(JSON.stringify(reply));await pending;
        assert.equal(s.data.current,null);assert.equal(s.data.state.takes.length,0);
        s.stop();
    }
});
test('queue defers during RP, updates to newest reply, does not regenerate duplicates',async()=>{
    const {s,ctx,busy}=harness();let calls=0;
    ctx.generateRaw=async()=>{calls++;return JSON.stringify(reply)};
    await s.enter();busy(true);s.enqueue();await s.run();assert.equal(calls,0);
    ctx.chat.push({name:'B',mes:'now'});busy(false);await s.run();assert.equal(s.data.current.source,3);
    s.enqueue();await s.run();assert.equal(calls,1);s.stop();
});
test('manual requests can be stopped during debounce and RP wait without sending',async()=>{
    const {s,ctx,busy}=harness();
    let calls=0;
    ctx.generateRaw=async()=>{calls++;return JSON.stringify(reply)};
    await s.enter();
    s.enqueue(true);
    assert(s.data.generating);
    s.stop();await s.run();
    assert(!s.data.generating);
    busy(true);s.enqueue(true);await s.run();
    assert(s.data.waitingForRP);
    assert(s.data.generating);
    s.stop();busy(false);await s.run();
    assert(!s.data.waitingForRP && !s.data.generating);
    assert.equal(calls,0);
    s.enqueue(true);await s.run();
    assert.equal(calls,1);
    assert(!s.data.generating);
});
test('regeneration keeps the take timestamp and room clock distinct through cancel and failure',async()=>{
    const {s,ctx,tick}=harness();
    await s.enter();tick(2540000);
    s.enqueue(true);await s.run();
    const original=s.data.current;
    assert.equal(original.clock,'00:42:20');
    tick(177000);
    let resolve;
    ctx.generateRaw=()=>new Promise(r=>resolve=r);
    s.enqueue(true);const request=s.run();
    assert.equal(s.stamp(),'00:45:17');
    assert(s.data.activeStyle && s.data.generating);
    tick(2000);s.stop();
    assert.equal(s.data.activeStyle,null);
    assert(!s.data.generating);
    resolve(JSON.stringify({...reply,preview:'late'}));await request;
    ctx.generateRaw=async()=>{throw Error('test failure')};
    s.enqueue(true);await s.run();
    assert(s.data.error && !s.data.generating);
    assert.equal(s.data.current,original);
    assert.equal(s.data.current.clock,'00:42:20');
    assert.equal(s.stamp(),'00:45:19');
    assert.equal(s.data.state.takes.length,1);
});
test('memory off never sends old jokes and excludes saved fiction',async()=>{
    const {s,ctx,opts}=harness();await s.enter();s.enqueue();await s.run();s.bookmark();
    s.data.state.takes[0].preview='FICTION';
    opts.memory=false;
    let prompt;
    ctx.generateRaw=async p=>{prompt=p.prompt;return JSON.stringify(reply)};
    s.enqueue(true);await s.run();assert(!prompt.includes('FICTION'));assert.equal(s.data.state.takes.length,1);s.stop();
});
test('model formatting errors can recover without changing quoted punctuation',()=>{
    const ctx=mock(),opts=settings({}),scene=collect(ctx,snapshot(ctx),opts,blank());
    const raw='\x60\x60\x60json\n{"director":"first\nsecond,}","mood":"ok",}\n\x60\x60\x60';
    const t=parseTake(raw,scene,opts,allStyles[0]);
    assert.equal(t.director,'first\nsecond,}');
});
test('group sheet selects current speakers, pinned items and hidden messages obey limits',()=>{
    const ctx=mock(),opts=settings({}),state=blank();
    ctx.groupId='g';
    ctx.groups=[{id:'g',members:['a.png','b.png','c.png']}];
    ctx.characters.push({avatar:'b.png',name:'B'},{avatar:'c.png',name:'C'});
    ctx.chat.push(...Array.from({length:100},()=>({name:'B',mes:'a day'})),{name:'A',mes:'last'});
    const rows=snapshot(ctx);state.pins.push(rows[0].rev);
    const scene=collect(ctx,rows,opts,state);
    assert.equal(scene.passages[0].id,1);
    assert.deepEqual(scene.cast.map(m=>m.name),['A','B']);
    opts.memory=false;assert.notEqual(collect(ctx,rows,opts,state).passages[0].id,1);
});
test('cancelled generation does not overwrite a later response',async()=>{
    const {s,ctx}=harness();
    let finish;
    ctx.generateRaw=()=>new Promise(r=>finish=r);
    await s.enter();s.enqueue(true);const a=s.run();s.stop();
    ctx.generateRaw=async()=>JSON.stringify({...reply,preview:'newest'});
    s.enqueue(true);await s.run();
    finish(JSON.stringify(reply));await a;
    assert.equal(s.data.current.preview,'newest');assert.equal(s.data.state.takes.length,1);
    s.stop();
});
test('received while an earlier generation is in flight schedules the newest turn',async()=>{
    const {s,ctx}=harness();let finish;
    ctx.generateRaw=()=>new Promise(r=>finish=r);
    await s.enter();s.enqueue();const a=s.run();
    ctx.chat.push({name:'B',mes:'another reply'});s.enqueue();
    finish(JSON.stringify(reply));await a;
    ctx.generateRaw=async()=>JSON.stringify({...reply,preview:'newest'});await s.run();
    assert.equal(s.data.current.source,3);assert.equal(s.data.state.takes.length,1);s.stop();
});
test('raw, profile and fallback keep literal macro markers as JSON data',async()=>{
    const ctx=mock(),opts=settings({}),ac=new AbortController(),sent=[];
    ctx.chat[1].mes='One {{char}} and {{user}}';
    ctx.characters[0].description='{{char}} keeps receipts.';
    ctx.generateRaw=async p=>{sent.push(p.prompt);return 'ok'};
    ctx.extensionSettings={connectionManager:{profiles:[{id:'id1',name:'Test'}]}};
    ctx.ConnectionManagerRequestService={sendRequest:async(_id,msg)=>{sent.push(msg[0].content);return {content:'ok'}}};
    const scene=collect(ctx,snapshot(ctx),opts,blank());
    const prompt=promptFor(scene,opts,allStyles[0],[parseTake({...reply,preview:'{{user}}',angle:'{{char}}'},scene,opts,allStyles[0])]);
    await request(ctx,opts,prompt,ac.signal);
    opts.profile='id1';
    await request(ctx,opts,prompt,ac.signal);
    opts.fallback=true;opts.profile='missing';
    await request(ctx,opts,prompt,ac.signal);
    assert.equal(sent.length,3);
    for(const p of sent){
        assert.equal(p.includes('{{'),false);
        const data=JSON.parse(p.split('자료 JSON: ')[1]);
        assert.deepEqual(data.passages,scene.passages);
        assert.deepEqual(data.cast,scene.cast);
    }
});
test('narrowing to recent/current excludes previews created from wider chat history',()=>{
    const ctx=mock(),opts=settings({}),scene=collect(ctx,snapshot(ctx),opts,blank());
    const history=[parseTake({...reply,preview:'PREVIOUS-SUMMARY',angle:'OLD-ANGLE'},scene,opts,allStyles[0])];
    for(const k of ['current','recent5','smart','all']){
        opts.context=k;
        assert.equal(promptFor(scene,opts,allStyles[0],history).includes('PREVIOUS-SUMMARY'),['smart','all'].includes(k));
    }
});
test('settings and opening a room are free of generation, even for a first greeting',async()=>{
    const {ctx,s}=harness();
    let calls=0;
    ctx.chat=[{name:'A',mes:'Hello'}];
    ctx.generateRaw=async()=>{calls++;return JSON.stringify(reply)};
    await s.enter();s.reconfigure();await s.run();
    assert.equal(calls,0);
    s.enqueue(true);await s.run();
    assert.equal(calls,1);
    s.stop();
});
test('an unavailable browser database falls back to RAM and does not block the panel',async()=>{
    const {createStore}=await import('../storage.js');
    const descriptor=Object.getOwnPropertyDescriptor(globalThis,'indexedDB');
    let warnings=0;
    try {
        Object.defineProperty(globalThis,'indexedDB',{configurable:true,value:{open:()=>({})}});
        const db=createStore(()=>warnings++,20);
        assert.deepEqual(await db.read('a'),blank());
        await db.write('a',{...blank(),duration:55});
        assert.equal((await db.read('a')).duration,55);
        assert.deepEqual(await db.read('b'),blank());
        assert.equal(warnings,1);
    } finally {
        if(descriptor)Object.defineProperty(globalThis,'indexedDB',descriptor);
        else delete globalThis.indexedDB;
    }
});

const getStyle=id=>allStyles.find(s=>s.id===id);
const family=getStyle('variety/육아 예능'), tape=getStyle('horror/아날로그 호러');
const vcr={title:'약속',footage:'<img>를 꺼낸다.',caption:'먼저 웃은 쪽',guardian:'A',question:'언제 주셨어요?',reply:'방금요.',tip:'약속을 먼저 확인해요.'};
const recording={title:'<script> 4번',frames:['00:00','00:05','00:12'].map((time,i)=>({time,picture:'화면'+i,sound:'소리'+i}))};
const schema=p=>JSON.parse(p.split('JSON 객체 하나만 반환: ')[1].split('\n')[0]);

test('all 176 styles send only their selected brief, only for presets that request the main feature',()=>{
    const ctx=mock(),opts=settings({}),scene=collect(ctx,snapshot(ctx),opts,blank());
    assert.equal(new Set(allStyles.map(s=>s.prompt)).size,176);
    for(const s of allStyles) {
        for(const preset of ['all','broadcast','fact','interview']) {
            const p=promptFor(scene,{...opts,preset},s,[]);
            const body=['all','broadcast'].includes(preset);
            assert.equal(p.includes(s.prompt),body,s.id);
            assert.equal('director' in schema(p),body,s.id);
            assert.equal('video' in schema(p),body && s.id==='community/유튜브',s.id);
            assert.equal(p.split('director 전용 지시: ').length,body?2:1);
            assert.deepEqual(JSON.parse(p.split('자료 JSON: ')[1]).passages,scene.passages);
        }
    }
});
test('synthetic history is restricted to one edition, preset and exact style before applying the cap',()=>{
    const ctx=mock(),opts=settings({}),scene=collect(ctx,snapshot(ctx),opts,blank());
    const same=parseTake({...reply,preview:'MATCH',angle:'ANGLE-A'},scene,opts,family);
    const excluded=[tape.id,'variety/서바이벌',undefined].map(style=>({...same,style}));
    excluded.push({...same,edition:undefined},{...same,preset:'interview'});
    const other=excluded.map(t=>({...t,preview:'EXCLUDED',angle:'EXCLUDED'}));
    const history=[...other,...other,...Array.from({length:9},(_,i)=>({...same,preview:'MATCH'+i}))];
    const p=promptFor(scene,opts,family,history);
    assert.doesNotMatch(p,/EXCLUDED|MATCH7/);
    assert.match(p,/MATCH6/);
    assert.doesNotMatch(promptFor(scene,{...opts,memory:false},family,history),/MATCH|EXCLUDED/);
});
test('one RP scene can switch from family TV to tape to story without carrying over the previous script',async()=>{
    const {ctx,s,opts}=harness(),raw=structuredClone(ctx.chat),requests=[];
    await s.enter();
    for(const [style,director] of [[family,vcr],[tape,recording],[getStyle('fiction/동화'),{title:'별',paragraphs:['별이 떴어요.']}]]) {
        opts.mode=style.mode;opts.sub=style.id;
        ctx.generateRaw=async({prompt})=>{
            requests.push(prompt);
            return JSON.stringify({director,preview:'PREVIOUS-'+style.name,angle:'PREVIOUS-'+style.id});
        };
        s.enqueue(true);await s.run();
        assert.equal(s.data.current.style,style.id);
        assert.equal(s.data.error,'');
    }
    assert.equal(requests.length,3);
    for(const p of requests) assert.doesNotMatch(p,/PREVIOUS-/);
    assert.ok(schema(requests[0]).director.guardian);
    assert.ok(schema(requests[1]).director.frames);
    assert.ok(schema(requests[2]).director.paragraphs);
    assert.doesNotMatch(requests[1],/교육방송|육아|보호자/);
    assert.match(requests[1],/본문과 미리보기는 끝까지 무섭게/);
    assert.doesNotMatch(requests[2],/테이프|육아|보호자|아날로그/);
    assert.deepEqual(ctx.chat,raw);
    s.stop();
});
test('family and analog scripts render and copy in sequence, reject missing content, and read legacy text',()=>{
    const ctx=mock(),opts=settings({}),scene=collect(ctx,snapshot(ctx),opts,blank());
    for(const [style,director,label] of [[family,vcr,'육아 관찰실'],[tape,recording,'녹화본']]) {
        const t=parseTake({director},scene,opts,style);
        assert.equal(sections(t)[0].label,label);
        assert.doesNotMatch(feature(t),/<script>|<img>/);
        assert.ok(plain(t).endsWith(t.director));
        assert.equal(parseTake(reply,scene,opts,style).director,reply.director);
        assert.throws(()=>parseTake({inner:'x',director:{}},scene,opts,style));
        assert.equal(parseTake({fact:'ok'},scene,{...opts,preset:'fact'},style).fact,'ok');
    }
    assert.match(feature(parseTake({director:vcr},scene,opts,family)),/VCR.*자막.*육아 전문가.*A:.*오늘의 제안/s);
    assert.match(feature(parseTake({director:recording},scene,opts,tape)),/VHS.*00:00.*소리0.*00:12.*소리2/s);
    assert.throws(()=>parseTake({director:{frames:recording.frames.toReversed()}},scene,opts,tape),/시간순/);
});
test('read-aloud tales have their own length and language without applying nursery prose to poetry',()=>{
    const ctx=mock(),opts=settings({}),scene=collect(ctx,snapshot(ctx),opts,blank());
    const story=getStyle('fiction/동화');
    for(const [length,words] of Object.entries({short:'4~5',normal:'6~9',long:'10~14',max:'15~20'})){
        const p=promptFor(scene,{...opts,length},story,[]);
        assert(p.includes(words+'문장'));
        assert.match(p,/5~8세.*그림동화/);
        assert.match(p,/했어요/);
    }
    assert.doesNotMatch(promptFor(scene,{...opts,language:'en'},story,[]),/했어요/);
    assert.match(promptFor(scene,opts,getStyle('fiction/전래동화'),[]),/구연체/);
    assert.doesNotMatch(promptFor(scene,opts,getStyle('fiction/현대시'),[]),/그림동화|paragraphs/);
});
