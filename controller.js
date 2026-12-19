import { blank, latest, roomId, snapshot, collect, reconcile } from './context.js?v=3.0.5';
import { byMode, pickStyle } from './catalog.js?v=3.0.5';
import { request, parseTake, promptFor } from './engine.js?v=3.0.5';
import { pickPreviewEmojis } from './effects.js?v=3.0.5';
import { stamp } from './view.js?v=3.0.5';

export function settings(target) {
    const s=target['hot-mic'] || (target['hot-mic']={});
    const defaults={
        enabled:true, state:'ticker', fullscreen:false, mode:'variety', sub:'random',
        context:'smart', profile:'', language:'ko', tone:'deadpan', length:'normal',
        preset:'all', autoscroll:true, scrollSpeed:40, opacity:97, theme:'wine',
        fxFrequency:30, bookmarks:[], memory:true, auto:true, fallback:false, tokens:8192,
    };
    for(const [k,v] of Object.entries(defaults)) if(s[k]===undefined) s[k]=v;
    // The former default was "auto". Opting into adaptive delivery now uses "scene".
    if(s.tone==='auto' || !s.tone) s.tone='deadpan';
    if(!Array.isArray(s.bookmarks)) s.bookmarks=[];
    if(s.theme==='midnight') s.theme='blue';
    if(s.theme==='sepia') s.theme='parchment';
    s.mode=byMode(s.mode).id;
    return s;
}

export function createSession({context, user, busy, opts, store, changed, now=Date.now}) {
    let key, epoch=0, ready=false, active=null, activeStyle=null, waiting=null, job=null;
    let state=blank(), rows=[], current=null, error='', began=null, queueCount=0;
    const id=()=>roomId(context(),user());
    function elapsed() { return state.duration + (began===null?0:Math.max(0,now()-began)); }
    function checkpoint() {
        if(!ready || !key) return;
        state.duration=elapsed();
        if(began!==null) began=now();
        return store.write(key, state);
    }
    function clock() {
        if(ready && opts.enabled && !state.paused) began=began ?? now();
        else if(began!==null) { state.duration=elapsed(); began=null; }
    }
    function cancel() {
        clearTimeout(waiting);
        waiting=null;
        queueCount=0;
        job=null;
        active?.abort();
        active=null;
        activeStyle=null;
    }
    function resetRows() {
        rows=snapshot(context());
        reconcile(state,rows);
        const end=latest(rows);
        if (current && current.rev!==end?.rev) current=null;
        if(opts.memory && !current && end) current=state.takes.find(t=>t.rev===end.rev)||null;
    }
    async function enter() {
        const ticket=++epoch;
        checkpoint();
        cancel();
        ready=false;
        began=null;
        rows=[];
        key=id();
        state=blank();
        current=null;
        error='';
        changed('room');
        if (!key) return;
        const loaded=await store.read(key);
        if(ticket!==epoch || key!==id()) return;
        state=loaded;
        ready=true;
        if(state.paused) job=null;
        resetRows();
        clock();
        changed('loaded');
        if(job) schedule();
    }
    function invalidate() {
        if(!ready || key!==id()) return;
        const old=latest(rows)?.rev;
        resetRows();
        if(old!==latest(rows)?.rev) {
            cancel();
            error='';
            checkpoint();
            changed('revision');
        }
    }
    function pause() {
        if(!ready) return;
        state.paused=!state.paused;
        if(state.paused) cancel();
        clock();
        checkpoint();
        changed('pause');
    }
    function reconfigure() {
        cancel();
        clock();
        error='';
        checkpoint();
        changed('options');
    }
    function schedule() {
        clearTimeout(waiting);
        waiting=setTimeout(run,320);
    }
    function enqueue(manual=false) {
        if(!opts.enabled || (!manual && !opts.auto)) return;
        if(!key || key!==id()) void enter();
        if(!key) { if(manual){ error='먼저 채팅방을 열어 주세요.'; changed('error'); } return; }
        if(state.paused) return;
        job={manual:manual||job?.manual||false};
        queueCount=0;
        schedule();
        // Present a cancellable screen immediately, including the debounce / RP wait.
        if(manual && !active) changed('queued');
    }
    async function run() {
        clearTimeout(waiting);
        if(!job || !ready || !opts.enabled || state.paused || active || key!==id()) return;
        if(busy()) {
            if(++queueCount<300) schedule();
            else { job=null; error='RP 응답을 기다리는 중 중단했어요. 다시 생성해 주세요.'; changed('error'); }
            if(queueCount===1 && job?.manual) changed('waiting');
            return;
        }
        const {manual}=job;
        job=null;
        const config={...opts};
        resetRows();
        const target=latest(rows);
        if(!target || (!manual && rows[rows.length-1]?.user)) {
            if(manual) {error='해설할 캐릭터 답변이 없어요.'; changed('error');}
            return;
        }
        if(!manual && current?.rev===target.rev) return;
        const token=epoch;
        const ac=new AbortController();
        active=ac;
        error='';
        const valid=()=>active===ac && !ac.signal.aborted && epoch===token && key===id()
            && latest(snapshot(context()))?.rev===target.rev;
        try {
            const scene=collect(context(),rows,config,state);
            const history=config.memory?state.takes:[];
            const style=pickStyle(config,history);
            activeStyle=style;
            changed('start');
            const prompt=promptFor(scene,config,style,history);
            const raw=await request(context(),config,prompt,ac.signal);
            if(!valid()) return;
            const take=parseTake(raw,scene,config,style);
            take.clock=stamp(elapsed()/1000);
            take.emoji=pickPreviewEmojis(take,config);
            take.source=scene.target.i+1;
            current=take;
            if(config.memory) {
                state.takes.unshift(take);
                state.takes.length=Math.min(40,state.takes.length);
                checkpoint();
            }
        } catch(e) {
            if(valid()) error=e?.message || '해설 생성 실패';
        } finally {
            if(active===ac) {
                active=null;
                activeStyle=null;
                changed('finish');
                if(job) schedule();
            }
        }
    }
    function stop() { cancel(); error=''; changed('stop'); }
    function clear() {
        cancel();
        state.takes=[];state.pins=[];current=null;error='';
        checkpoint();
        changed('clear');
    }
    function togglePin(rev) {
        if(!opts.memory || !rows.some(r=>r.rev===rev)) return;
        state.pins=state.pins.includes(rev)?state.pins.filter(r=>r!==rev):[rev,...state.pins].slice(0,30);
        checkpoint();
    }
    function bookmark() {
        if(!ready || !current || state.saved.some(t=>t.ts===current.ts)) return false;
        state.saved.unshift({...current,clock:stamp(elapsed()/1000)});
        state.saved=state.saved.slice(0,100);
        checkpoint();
        return true;
    }
    return {
        enter, enqueue, run, stop, checkpoint, pause, reconfigure, invalidate, clear, togglePin, bookmark,
        stamp:()=>stamp(elapsed()/1000),
        get data(){
            const pending=ready && !!job?.manual && !active;
            return {ready, loading:!!key&&!ready, state, rows, current, error,
                generating:!!active || pending, waitingForRP:pending && queueCount>0, activeStyle};
        },
    };
}
