// Used only for Hot Mic output, never for source chat, character sheets or verse.
export function isTale(t) {
    const id=t.style || t.id;
    return t.mode==='fiction' && (id==='fiction/동화' || id==='fiction/전래동화' ||
        (!id && ['동화','전래동화'].includes(t.sub)));
}

export function prose(value) {
    if(typeof value!=='string') return '';
    return value.replace(/\r\n?|\u2028|\u2029/g,'\n')
        .replace(/([가-힣])[\u200b\ufeff]+(?=[가-힣])/g,'$1')
        .replace(/[ \t\u00a0]+/g,' ').replace(/ *\n */g,'\n')
        // A split reduplicated adjective, e.g. 촉 + 촉한. Keep ambiguous word boundaries.
        .replace(/(^|[^가-힣])([가-힣])[ \n]+\2(?=하[다게고지며니던면여]|한(?:$|[^가-힣])|했|해졌)/g,'$1$2$2')
        .replace(/([가-힣])\n+(습니다|습니까|였어요|었어요|았어요|거든요|잖아요|입니다|이에요)(?=$|[^\w가-힣])/g,'$1$2')
        .replace(/([가-힣]) +([,.!?…])/g,'$1$2')
        .replace(/\n{3,}/g,'\n\n').trim();
}

// Persist the same plain-text format as earlier takes, with one blank line
// between prose paragraphs. A string response is also valid for older models.
export function taleParts(value) {
    let title='', paragraphs=[];
    if(typeof value==='string') {
        const lines=prose(value).split('\n');
        if(lines.length>1 && lines[0].length<=90 &&
            (lines[1]==='' || /^(?:제목|title)\s*[:：]/i.test(lines[0]) || !/[.!?…。！？”’"']$/.test(lines[0]))) {
            title=lines.shift();
        }
        let block='';
        const flush=()=>{if(block) paragraphs.push(block);block='';};
        for(const line of lines) {
            if(!line) { flush();continue; }
            if(/^[“‘"'「『]/.test(line)) { flush();paragraphs.push(line);continue; }
            if(block.length>=150 && /[.!?。！？]$/.test(block)) flush();
            block+=(block?' ':'')+line;
        }
        flush();
    } else {
        title=prose(value?.title);
        const items=Array.isArray(value)?value:value?.paragraphs;
        if(Array.isArray(items)) paragraphs=items.map(prose).filter(Boolean).map(p=>p.replace(/\n+/g,' '));
        else if(typeof items==='string') paragraphs=prose(items).split(/\n+/).filter(Boolean);
    }
    title=title.replace(/^(?:제목|title)\s*[:：]\s*/i,'').replace(/\n+/g,' ');
    return {title, paragraphs};
}

export function taleText(value) {
    const {title,paragraphs}=taleParts(value);
    return paragraphs.length ? [title,...paragraphs].filter(Boolean).join('\n\n') : '';
}
