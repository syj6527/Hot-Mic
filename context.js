// All positions are original chat indices. Never attach metadata to SillyTavern messages.
export function roomId(ctx, account) {
    const id = ctx.chatId ?? ctx.getCurrentChatId?.();
    if (!id) return null;
    const group = ctx.groupId != null && ctx.groupId !== '';
    const owner = group ? ctx.groupId : (ctx.characters?.[ctx.characterId]?.avatar ?? ctx.characterId);
    if (owner == null) return null;
    return JSON.stringify([account, group ? 'group' : 'character', String(owner), String(id)]);
}

// Fast non-secret revision marker. An edit invalidates that message and the entire suffix.
function revision(str, a, b) {
    for (let i = 0; i < str.length; i++) {
        const code = str.charCodeAt(i);
        a = Math.imul(a ^ code, 16777619);
        b = Math.imul(b + code, 65599) | 0;
    }
    return [a, b];
}
export function snapshot(ctx) {
    const rows = [];
    let a = 2166136261, b = 5381;
    for (const [i, m] of (ctx.chat || []).entries()) {
        if (!m || m.is_system || typeof m.mes !== 'string' || !m.mes.trim()) continue;
        const who = String(m.name || (m.is_user ? ctx.name1 : ctx.name2) || (m.is_user ? 'User' : 'AI'));
        [a,b] = revision(JSON.stringify([i, !!m.is_user, who, m.swipe_id ?? 0, m.mes]), a, b);
        rows.push({ i, who, user: !!m.is_user, text: m.mes, rev: i+'-'+(a>>>0).toString(36)+'-'+(b>>>0).toString(36) });
    }
    return rows;
}
export function latest(rows) {
    for(let i=rows.length-1;i>=0;i--) if(!rows[i].user)return rows[i];
    return undefined;
}
export const blank = () => ({ duration: 0, takes: [], pins: [], saved: [] });
export function reconcile(state, rows) {
    const current = new Set(rows.map(r => r.rev));
    state.takes = state.takes.filter(t => current.has(t.rev));
    state.pins = state.pins.filter(id => current.has(id));
    // Explicit bookmarks are snapshots for reading only, never fed back to generation.
}
export function trimText(text, max) {
    if (text.length <= max) return text;
    const n = Math.floor((max-4)*.32);
    return text.slice(0,n) + ' … ' + text.slice(-(max-n-4));
}
const stopWords = new Set('the and she his her was with that this for from you had not him into but they said there have are out what when then were just would their about again 나는 그는 그녀 그리고 하지만 그가 있는 없는 내가 그의 그녀의'.split(' '));
function words(t) {
    const out = new Set();
    for (const word of t.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) || []) {
        if (stopWords.has(word) || /^[a-z]{2}$/.test(word)) continue;
        out.add(word);
        if (/^[가-힣]{3,}$/.test(word)) out.add(word.slice(0,2));
    }
    return out;
}
function selectPast(rows, now, pins, room) {
    const query = words(now);
    const docs = rows.map(r => {
        const terms = [...words(r.text)].filter(x => query.has(x));
        return { r, terms };
    });
    const df = new Map();
    for (const doc of docs) for (const x of doc.terms) df.set(x, (df.get(x)||0)+1);
    for (const d of docs) {
        d.score = pins.includes(d.r.rev) ? 10000 : 0;
        let best = 0;
        for (const x of d.terms) {
            const weight = Math.log(1 + rows.length / df.get(x)) * Math.min(x.length, 8);
            d.score += weight;
            if (weight > best) { d.match = x; best = weight; }
        }
    }
    const out = [];
    for (const {r, score, match} of docs.sort((a,b) => b.score-a.score || b.r.i-a.r.i)) {
        if (score <= 0 || room < 120 || out.length >= 10) break;
        const n = Math.min(room, 1100);
        const at = match ? r.text.toLowerCase().indexOf(match) : -1;
        const start = Math.max(0,Math.min(at - Math.floor(n/2), r.text.length - n));
        const excerpt = at >= 0 ? r.text.slice(start, start+n) : trimText(r.text,n);
        out.push({ ...r, text: excerpt });
        room -= excerpt.length;
    }
    return out;
}

export function collect(ctx, rows, opts, state) {
    const target = latest(rows);
    if (!target) return null;
    const before = rows.filter(r => r.i < target.i);
    const n = opts.context === 'all' ? 42000 : 20500;
    const last = { ...target, text:trimText(target.text, Math.floor(n*.56)) };
    let budget = n - last.text.length;
    const relevant = ['smart','all'].includes(opts.context);
    const recent = [];
    const reserve = relevant && before.length > 9 ? Math.min(5600, Math.floor(budget*.4)) : 0;
    if (opts.context !== 'current') {
        const limit = opts.context === 'all' ? 60 : 9;
        for (const r of before.slice(-limit).reverse()) {
            if (budget - reserve < 150) break;
            const text = trimText(r.text, Math.min(budget-reserve, recent.length < 2 ? 3200 : 1450));
            recent.push({ ...r, text });
            budget -= text.length;
        }
    }
    const old = relevant ? selectPast(before.slice(0, before.length-recent.length),
        last.text+' '+(recent[0]?.text || ''), opts.memory ? state.pins : [], budget) : [];
    const sources = [...old,...recent,last].sort((a,b)=>a.i-b.i);
    const names = new Set(sources.map(m=>m.who));
    const group = ctx.groups?.find(g => String(g.id) === String(ctx.groupId));
    const actors = group ? (ctx.characters||[]).filter(c => c && group.members?.includes(c.avatar) && names.has(c.name))
        : [ctx.characters?.[ctx.characterId]].filter(Boolean);
    const cast = actors.sort((x,y)=>Number(y.name===last.who)-Number(x.name===last.who)).slice(0,5).map(c => ({
        name:c.name, description:trimText(String(c.description || c.data?.description || ''),1200),
        personality:trimText(String(c.personality || c.data?.personality || ''),600),
        voice: trimText(String(c.mes_example || c.data?.mes_example || ''),350),
    }));
    const passages = sources.map(r=>({ id:r.i+1, speaker:r.who, role:r.user?'user':'character', text:r.text }));
    return { target, passages, cast };
}
