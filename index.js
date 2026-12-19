// Hot Mic 3.0.4 — read-only observer for SillyTavern
import { getContext, extension_settings } from '../../../extensions.js';
import * as ST from '../../../../script.js';
import * as user from '../../../user.js';
import { createSession, settings } from './controller.js?v=3.0.4';
import { createStore } from './storage.js?v=3.0.4';
import { mount } from './ui.js?v=3.0.4';

function init() {
    if(document.getElementById('hotmic-recorder')) return;
    const ctx=getContext();
    const opts=settings(extension_settings);
    const events=ctx.eventTypes || ctx.event_types || ST.event_types;
    const bus=ctx.eventSource || ST.eventSource;
    const save=()=> (getContext().saveSettingsDebounced || ST.saveSettingsDebounced)();
    let ui;
    const session=createSession({
        context:getContext,
        user:()=>user.getCurrentUserHandle?.() || user.currentUser?.handle || 'default-user',
        busy:()=>typeof ST.isGenerating==='function'?ST.isGenerating():!!ST.is_send_press,
        opts,
        store:createStore(()=>ui?.notify('저장소를 열지 못해 이번 세션에만 보관해요.')),
        changed:why=>ui?.update(why),
    });
    ui=mount(session,opts,getContext,save);
    const on=(type,fn)=>{if(events[type]) bus.on(events[type],fn);};
    on('CHAT_CHANGED',()=>{void session.enter();});
    on('MESSAGE_RECEIVED',(_id,type)=>{
        if(type!=='first_message')session.enqueue();
    });
    for(const event of ['MESSAGE_SWIPED','MESSAGE_EDITED','MESSAGE_UPDATED','MESSAGE_DELETED','MESSAGE_SWIPE_DELETED']){
        on(event,()=>{
            session.invalidate();
            if(event==='MESSAGE_SWIPED') session.enqueue();
        });
    }
    on('APP_READY',()=>{ui.install();void session.enter();});
    on('EXTENSION_SETTINGS_LOADED',ui.install);
    window.addEventListener('pagehide',session.checkpoint);
    document.addEventListener('visibilitychange',()=>{ if(document.hidden)session.checkpoint(); });
    setInterval(()=>{if(opts.enabled && !session.data.state.paused)session.checkpoint();},30000);
    ui.install();
    void session.enter();
    console.info('[Hot Mic] 3.0.4 · 21 modes / 176 styles');
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
else init();
