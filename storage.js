import { blank } from './context.js?v=3.0.3';

function open() {
    return new Promise((resolve,reject)=>{
        const task=indexedDB.open('hot-mic-private-v3',1);
        task.onupgradeneeded=()=>task.result.createObjectStore('rooms');
        task.onerror=task.onblocked=()=>reject(new Error('IndexedDB unavailable'));
        task.onsuccess=()=>resolve(task.result);
    });
}
// An unresponsive IndexedDB must not strand the recorder in its loading state.
// After a timeout use only RAM, so a late read cannot replace saved records.
function bounded(task, ms) {
    let timer;
    const limit=new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(new Error('Storage timed out')),ms);
    });
    return Promise.race([task,limit]).finally(()=>clearTimeout(timer));
}
export function createStore(warn, timeout=4000) {
    const fallback=new Map();
    let db, offline=false;
    async function access(id, value) {
        if (!id) return blank();
        if(value) fallback.set(id,value);
        if(!offline) {
            try {
                const conn=await (db || (db=bounded(open(),timeout)));
                if(offline)return fallback.get(id) || blank();
                const transaction=new Promise((resolve,reject)=>{
                    const tx=conn.transaction('rooms',value?'readwrite':'readonly');
                    const table=tx.objectStore('rooms');
                    const r=value?table.put(value,id):table.get(id);
                    tx.oncomplete=()=>resolve(r.result);
                    tx.onabort=tx.onerror=()=>reject(tx.error);
                });
                if(!value) return (await bounded(transaction,timeout)) || blank();
                await transaction;
                if(fallback.get(id)===value) fallback.delete(id);
                return;
            } catch { if(!offline){offline=true; warn();} }
        }
        return fallback.get(id) || blank();
    }
    return { read:id=>access(id), write:(id,value)=>access(id,value) };
}
