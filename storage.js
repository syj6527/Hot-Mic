import { blank } from './context.js';

function open() {
    return new Promise((resolve,reject)=>{
        const task=indexedDB.open('hot-mic-private-v3',1);
        task.onupgradeneeded=()=>task.result.createObjectStore('rooms');
        task.onerror=task.onblocked=()=>reject(new Error('IndexedDB unavailable'));
        task.onsuccess=()=>resolve(task.result);
    });
}
export function createStore(warn) {
    const fallback=new Map();
    let db, offline=false;
    async function access(id, value) {
        if (!id) return blank();
        if(value) fallback.set(id,value);
        if(!offline) {
            try {
                const conn=await (db ||= open());
                const data=await new Promise((resolve,reject)=>{
                    const tx=conn.transaction('rooms',value?'readwrite':'readonly');
                    const table=tx.objectStore('rooms');
                    const r=value?table.put(value,id):table.get(id);
                    tx.oncomplete=()=>resolve(r.result);
                    tx.onabort=tx.onerror=()=>reject(tx.error);
                });
                if(!value) return data || blank();
                if(fallback.get(id)===value) fallback.delete(id);
                return;
            } catch { offline=true; warn(); }
        }
        return fallback.get(id) || blank();
    }
    return { read:id=>access(id), write:(id,value)=>access(id,value) };
}
