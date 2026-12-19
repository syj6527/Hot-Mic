export function pickPreviewEmojis(data, s) {
    const base = Math.max(0, Math.min(100, s.fxFrequency || 0));
    if (base === 0 || data.quiet) return '';

    const mode = data.mode;
    if (/슬픔|애도|비극|상실|눈물|추모|grief|sorrow|sadness/i.test(data.mood)) return '';
    const text = [data.inner, data.director, data.fact, data.interview, data.preview]
        .filter(Boolean).join(' ');

    const triggers = {
        docu:    ['멸종', '희귀', '최초', '관찰 사상', '경이', '드뭅', '유일'],
        sports:  ['골', '득점', '역전', '실패', '성공', '대기록', '승부', '결정', '!'],
        variety: ['치트키', '결국', '하고 싶은 말', '들켰', '실패', '폭로', '???', 'ㅋㅋ'],
        court:   ['혐의', '증거', '유죄', '체포', '구속', '범행', '자백', '기소'],
        guide:   ['보상', '히든', '플래그', '달성', '레벨업', '엔딩', '클리어', '획득'],
        wiki:    ['사건', '논란', '최초', '대표적', '평가', '의의', '여파'],
        news:    ['속보', '단독', '충격', '비상', '파장', '논란', '확인', '포착'],
        bible:   ['태초', '보라', '이르시되', '하더라', '하니라', '거인', '신들', '인과'],
        community: ['실화', '박제', 'ㅋㅋ', '레전드', '떡밥', '미쳤다', '결혼하자'],
        scp:     ['SCP', 'CLASSIFIED', '기밀', 'REDACTED', '작전', '소견', '말소'],
        radio:   ['사연', '신청곡', '문자', '고백', '오늘 밤', '청취자', '♪', '여러분', '보내주'],
    };
    const hits = (triggers[mode] || []).filter(k => text.includes(k)).length;
    const boosted = Math.min(100, base + hits * 18);

    if (Math.random() * 100 >= boosted) return '';

    const pool = pickEmojis(mode, text);
    // 1~2개 골라서 반환
    const n = Math.random() < 0.4 ? 2 : 1;
    let out = '';
    for (let i = 0; i < n; i++) out += pool[Math.floor(Math.random() * pool.length)];
    return out;
}

// 모드별 기본 이모지 풀 (다양하게)
const FX_SETS = {
    horror: { emojis: ['👁️','🕯️','📼'] }, movie: { emojis: ['🎬','🎞️'] },
    private: { emojis: ['💌','🪶'] }, office: { emojis: ['📂','📋'] },
    fiction: { emojis: ['📖','✒️'] }, market: { emojis: ['🛒','🛍️'] },
    academic: { emojis: ['🔬','📑'] }, dating: { emojis: ['🎙️','✨'] },
    offrec: { emojis: ['🎙️','🎧'] },
    docu:    { emojis: ['📹', '🔬', '🦒', '🐾', '🧬', '🌿', '🔭', '📋', '🦔', '🐧'] },
    sports:  { emojis: ['⚽', '🥅', '🏟️', '📣', '🏆', '🚩', '🥏', '🎽', '🏅', '📊'] },
    variety: { emojis: ['🎉', '✨', '🎊', '💥', '😂', '🤡', '💢', '❗', '🫣', '👀', '💀', '🙈'] },
    court:   { emojis: ['⚖️', '🚨', '👮', '🔍', '📁', '🔒', '📜', '🚓', '🕵️', '⛓️'] },
    guide:   { emojis: ['🎮', '🕹️', '🏆', '⭐', '💎', '🗝️', '📈', '🎯', '🔓', '👾'] },
    wiki:    { emojis: ['📚', '📖', '🔖', '📐', '🏛️', '📰', '✍️', '🗂️', '🧾', '📌'] },
    news:    { emojis: ['📰', '🚨', '📺', '🎙️', '📡', '❗', '🗞️', '📢', '⚡', '🔴'] },
    bible:   { emojis: ['📖', '✝️', '🕊️', '🙏', '⛪', '📜', '☸️', '🏛️', '⚡', '🐉'] },
    community: { emojis: ['💬', '🔥', '📱', '😂', '👀', '💀', '🗣️', '❤️', '📸', '⭐'] },
    scp:     { emojis: ['🗂️', '🔒', '⚠️', '📋', '⬛', '🚧', '🪖', '🩺', '🔬', '🗄️'] },
    radio:   { emojis: ['📻', '🎵', '💌', '📮', '🎙️', '✨', '🌙', '☕', '📞', '🎶'] },
    backstage: { emojis: ['🎥', '🎬', '🎞️', '😂', '🤣', '🙈', '💥', '❌', '🔁', '👀'] },
};

// 해설 내용에 맞는 이모지를 골라준다 (내용 인식)
const FX_KEYWORDS = [
    [/사랑|좋아|설레|두근|애정|키스|연인|심쿵/, ['💗', '💓', '😳', '🫶', '💘']],
    [/화|분노|짜증|빡|열받|폭발|성질/, ['💢', '😡', '🔥', '💥']],
    [/거짓|뻥|구라|시치미|들켰|발뺌/, ['🤥', '👃', '🚨', '❌']],
    [/질투|샘|시기/, ['😤', '🍋', '👿']],
    [/슬프|눈물|울|우울|상처/, ['😢', '💧', '🥲']],
    [/돈|비싼|가격|결제|플렉스|쇼핑/, ['💸', '💰', '🤑']],
    [/먹|밥|음식|배고|요리|식사/, ['🍚', '🍳', '🥢', '😋']],
    [/술|취|맥주|소주/, ['🍺', '🍻', '🥴']],
    [/잠|졸|피곤|침대|자고/, ['😴', '💤', '🛏️']],
    [/무서|공포|섬뜩|소름|음침/, ['😨', '🫥', '🕷️', '🌑']],
    [/완벽|소유|집착|독점|내 거/, ['🔒', '👑', '🩸', '🫦']],
    [/근육|운동|힘|강한|싸움/, ['💪', '🥊', '⚡']],
];

function pickEmojis(mode, text) {
    if (text) {
        for (const [re, emojis] of FX_KEYWORDS) {
            if (re.test(text)) return emojis;
        }
    }
    return FX_SETS[mode]?.emojis || FX_SETS.variety.emojis;
}

