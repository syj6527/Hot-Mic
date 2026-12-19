// Installed synchronously inside the recorder shadow root. No second stylesheet request.
export const panelStyle = String.raw`
*{box-sizing:border-box}
button,select{font:inherit;color:inherit;cursor:pointer;background:none;border:0;padding:0;touch-action:manipulation}
button{display:inline-flex;align-items:center;justify-content:center;gap:5px}
button:active{transform:scale(.97)}
svg:not(.art){width:19px;height:19px;vertical-align:middle;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
b,strong{font-weight:700}
#shell{--bg:#fff;--ink:#282426;--sub:#736f70;--accent:#b23840;--box:#f8f6f5;--line:#eae6e4;--link:#1466a1;color:var(--ink);width:min(100%,510px);margin:auto;height:100vh;height:100dvh;display:flex;flex-direction:column;justify-content:flex-end;padding:10px 7px max(8px,env(safe-area-inset-bottom))}

main{background:var(--bg);border:1px solid #a66a6828;box-shadow:0 8px 40px #3b161326,0 1px 7px #5a242414;border-radius:20px;min-height:0;display:flex;flex-direction:column;overflow:hidden;flex:1}
header{padding:10px 16px 0}
.flex{display:flex;align-items:center;gap:9px}
.logo{font:900 15px monospace;letter-spacing:1.65px;white-space:nowrap}
.red{color:var(--accent)}
#rec{font:700 10px monospace;letter-spacing:1.2px;color:var(--accent)}
.dot{width:7px;height:7px;background:#ee464c;border-radius:50%;box-shadow:0 0 0 4px #ef3a4615}
#trace{flex:1;display:flex;align-items:center;gap:2px;height:20px;overflow:hidden}
#trace i{background:var(--accent);opacity:.6;flex:1;border-radius:3px;min-width:1px}
.running #trace i{animation:beat .6s infinite alternate}
.running .dot{animation:beat .8s infinite alternate}
@keyframes beat{from{transform:scaleY(.45);opacity:.4}
to{transform:scaleY(1);opacity:.92}
}
.square{width:32px;height:35px;flex-shrink:0;color:var(--sub)}
.opts{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 71px;gap:6px;margin:8px 0 6px}
select,.theme{min-width:0;background:var(--box);border-radius:8px;padding:7px 9px;font-size:12px;font-weight:600;line-height:1.55;border:1px solid var(--line)}
.theme{position:relative;display:flex;justify-content:center;align-items:center;gap:6px}
.theme select{position:absolute;inset:0;width:100%;opacity:0}
.theme i{width:12px;height:12px;border-radius:50%;background:var(--bg);border:1px solid #8888}
.theme:focus-within{outline:2px solid}

nav{display:flex;flex-shrink:0;justify-content:space-between;border-bottom:1px solid var(--line);padding:0 14px;gap:6px}
nav button{height:40px;font-size:12px;color:var(--sub);font-weight:600;padding:0 3px;border-bottom:2px solid transparent;white-space:nowrap}
.active{color:var(--accent);border-color:var(--accent)}

article{container-type:size;overflow:auto;scrollbar-width:thin;scrollbar-color:#cb757654 transparent;flex:1;overscroll-behavior:contain;scroll-padding:0;min-height:0}
section{margin:0 17px;padding:18px 0 22px;border-bottom:1px solid var(--line)}
section:last-child{padding-bottom:40px;min-height:100cqh}
p{margin:0 0 14px}
p:last-child{margin:0}
.kicker{font-size:12px;font-weight:750;letter-spacing:1.3px;color:var(--accent);margin-bottom:11px}
h2{font-size:20px;line-height:1.45;letter-spacing:-.65px;margin:6px 0 13px}
small,.small{font-size:12px;color:var(--sub)}
.name{font-size:13px;font-weight:750;display:flex;align-items:center;gap:8px;margin:10px 0 6px}
.name:not(:first-of-type){margin-top:20px}
.avatar{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font:700 14px Georgia;color:white;background:#523f42;flex-shrink:0}

#video{position:relative;aspect-ratio:1.92;overflow:hidden;border-radius:13px;background:#1d1b23;color:white;isolation:isolate}
.art{width:100%;height:100%;display:block;position:absolute;inset:0;z-index:-2}
#video:after{content:"";position:absolute;inset:0;background:linear-gradient(#0002,transparent 32%,#14121a0d 47%,#080811d9);z-index:-1}
.tag{position:absolute;top:12px;left:12px;font:bold 10px monospace;letter-spacing:1.6px;color:#fff5e6}
.tag em{background:#d53239;border-radius:4px;padding:4px 6px;margin-right:5px;font-style:normal}
#subtitle{position:absolute;bottom:36px;left:4%;right:4%;font-weight:700;font-size:clamp(13px,3.8vw,17px);text-align:center;text-shadow:0 2px 4px black;line-height:1.45}
#bar{position:absolute;bottom:1px;left:10px;right:14px;display:flex;align-items:center;gap:8px;font:11px monospace}
#bar button{height:34px;width:30px}
#bar input{min-width:0;flex:1;cursor:pointer;accent-color:#fb4649;height:4px;margin:0}
#yt{padding-top:14px}
.ytTitle{font-size:17px;letter-spacing:-.52px;line-height:1.5;margin:12px 0 4px}
.channel{margin-top:11px;gap:9px}
.channel b{font-size:13px}
.channel .avatar{background:#22202a;color:#f9cd8f;border:2px solid #d0b184}
.channel button{margin-left:auto;background:var(--box);padding:7px 12px;border-radius:22px;font-size:12px;font-weight:650}
.comments{border-top:1px solid var(--line);margin-top:15px;padding-top:14px}
.comments select{margin-left:auto;padding:4px 6px;font-size:11px}
.comment{display:flex;align-items:flex-start;gap:10px;margin-top:18px;line-height:1.58;font-size:14px}
.comment>div{min-width:0;flex:1}
.comment .small{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:11px;margin-bottom:5px}
.comment .small b{font-size:12px;color:var(--ink)}
.pin{font-size:11px;color:var(--sub);margin-bottom:4px}
.actions{gap:15px;margin:6px 0 0;color:var(--sub)}
.actions button,.replies{min-height:29px;font-size:12px}
.actions svg:not(.art){width:15px;height:15px}
.stamp,.replies{color:var(--link);font-weight:650}
.replies{font-size:13px}
.replies svg:not(.art){width:15px}
.answer{border-left:2px solid var(--line);padding-left:11px;font-size:13px;margin-top:7px}
.answer p{margin-bottom:9px}
.muted{color:var(--sub)}
.quote{border-left:3px solid var(--accent);padding-left:15px}
.paper{font:italic 16px/2 "Noto Serif CJK KR",Batang,serif}
.box{padding:15px;border-radius:11px;background:var(--box);margin:12px 0}
.row{display:grid;grid-template-columns:70px 1fr;gap:10px;padding:12px 0;border-bottom:1px solid var(--line)}
.row:last-child{border:0}
.row b{color:var(--accent);font-size:13px;padding-top:2px}
.big{font:700 28px Georgia;letter-spacing:.3px}
.mono{font:700 11px monospace;letter-spacing:1.2px}
.ticker{display:none;height:50px;border:1px solid #c9747577;border-radius:15px;box-shadow:0 4px 20px #44131518;background:var(--bg);padding:0 9px 0 14px}
.ticker #line{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:13px;text-align:left;display:block}
.mini main{display:none}
.mini .ticker{display:flex}
.mini .sample{display:block}
.sample{display:none;margin-bottom:auto;color:#474144;padding:45px 18px}
.foot{font-size:10.5px;text-align:center;color:#756d68;margin-top:7px}
.toast{position:fixed;bottom:46px;left:50%;transform:translateX(-50%);border-radius:25px;background:#242327ed;color:white;font-size:13px;white-space:nowrap;padding:8px 16px;z-index:2}
details summary{cursor:pointer;color:var(--accent);font-size:13px;margin-bottom:8px}
.paused #trace{opacity:.5}

@media(max-width:355px){header{padding:8px 11px 0}
nav{padding:0 8px}
nav button{font-size:11px}
section{margin:0 12px}
.opts{grid-template-columns:1fr 1fr 62px}
.flex{gap:6px}
.logo{font-size:13px}
.theme{padding:5px}
.comment{gap:7px}
.comment .avatar{width:27px;height:27px}
}

@media(prefers-reduced-motion:reduce){*{animation:none!important}
}


#shell{width:min(100%,540px);padding:12px 9px max(8px,env(safe-area-inset-bottom));--bg:#39232d;--ink:#fff0f5;--accent:#ff97ad;--sub:#d7b5c1;--box:#482e39;--line:#5b3e4a}

main{box-shadow:0 15px 65px #12081075,0 0 0 1px #ffffff13;border:1px solid #ffffff0a;border-radius:23px}

header{padding:0 18px 6px}
.handle{display:flex;width:100%;height:19px}
.handle:after{content:"";width:39px;height:3.5px;border-radius:5px;background:var(--sub);opacity:.35}

.logo{letter-spacing:1.85px;font:850 17px/1 system-ui,sans-serif;letter-spacing:1.8px}
#rec{letter-spacing:1.45px;font:700 12px system-ui,sans-serif;letter-spacing:1.2px;gap:6px;min-height:36px}
.dot{background:#ed4657;width:8px;height:8px;box-shadow:0 0 9px #f72a5066}

.tools{margin-left:auto;display:flex;gap:6px}
.tools .square{width:34px}
.tools svg:not(.art){width:20px;height:20px}

.transport{gap:14px;margin:7px 0 12px}

#trace{height:28px;gap:2px}
#trace i{background:var(--accent);animation:wave 1s ease-in-out infinite alternate;opacity:.87;min-width:0}
#clock{font:13px ui-monospace,monospace;letter-spacing:1.6px;color:var(--sub);font-variant-numeric:tabular-nums}
#rec .dot{animation:glow 1.5s infinite alternate}

@keyframes wave{0%{transform:scaleY(.33);opacity:.59}
40%{transform:scaleY(.82)}
100%{transform:scaleY(1)}
}
@keyframes glow{to{opacity:.48}
}

.hold #trace i,.hold #rec .dot{animation-play-state:paused!important;opacity:.36}
.hold #rec{color:var(--sub)}

#choices{display:grid;grid-template-columns:1fr 1.45fr 35px 34px;gap:7px}
#choices button{border:1px solid var(--line);border-radius:9px;min-height:36px;padding:0 9px;font-size:13px;font-weight:650;min-width:0;background:var(--box);justify-content:space-between}
#choices span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#choices button svg:not(.art){width:15px;height:15px;flex-shrink:0}
#choices #star,#choices #dice{justify-content:center;padding:0}
#choices #star svg,#choices #dice svg{width:17px;height:17px}

nav{padding:0 18px}
nav button{font-size:12px;height:37px}

section{margin:0 18px;padding-top:16px;line-height:1.83}

article{position:relative}
article section{min-height:100%}

#dock{display:flex;justify-content:space-around;gap:4px;align-items:center;flex-shrink:0;border-top:1px solid var(--line);padding:10px 3px 9px}

#dock button{flex-direction:column;flex:1;min-height:40px;color:var(--sub);font-size:11px;gap:2px}
#dock button.active{color:var(--accent);font-weight:700}
#dock svg:not(.art){width:20px;height:20px}

.foot{color:#d8c4ca;font-size:11px;letter-spacing:.1px}

#drawer{flex:1;overflow:auto;padding:10px 18px 20px;min-height:0}

[hidden]{display:none!important}

.grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.grid button,.item{border-radius:12px;padding:12px;background:var(--box);text-align:left;border:1px solid var(--line);display:flex;flex-direction:column;align-items:stretch;gap:5px;min-height:72px;font-weight:650;font-size:14px}
.grid .sel,.item.sel{color:var(--accent);border-color:var(--accent)}
.grid button small,.item small{font-size:11px;font-weight:500}
.grid em{font-size:10px;color:var(--accent);font-style:normal}
.item{width:100%;margin:0 0 8px;min-height:54px}
.drawerTop{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:4px 0 14px}
.drawerTop b{font-size:17px}
.filter{border:1px solid var(--line);background:var(--box);color:var(--ink);width:100%;padding:11px;border-radius:9px;font:inherit;font-size:14px;margin:0 0 14px}
.filter::placeholder{color:var(--sub)}
.drawerTop button{font-size:12px;min-height:32px;color:var(--accent)}
.drawerTop span{color:var(--sub);font:11px monospace}

#nextrow{display:flex;justify-content:space-between;color:var(--sub);font-size:12px;align-items:center;gap:5px;border-top:1px solid var(--line);margin-top:25px;padding-top:10px}
#nextrow button{min-height:38px}
#nextrow b{letter-spacing:1px;font:12px monospace}

.wide{width:min(100%,760px)!important;padding:0!important}
.wide main{border-radius:0}
.wide .foot{display:none}
.mini main{display:none}
.sample{color:#e7d7dc}
.micro{display:none;border-radius:50%;width:51px;height:51px;background:var(--bg);color:var(--accent);box-shadow:0 4px 22px #0003;align-self:flex-end;}
.iconic .ticker{display:none}
.iconic .micro{display:flex}

.artifact{padding:18px 17px;background:var(--box);border-radius:13px;overflow:hidden;position:relative}
.artifact h2{font-size:22px;letter-spacing:-.85px;line-height:1.5;margin:11px 0 16px}
.artifact .slug,.slug{font:700 10.5px/1.5 monospace;letter-spacing:1.7px;color:var(--accent)}
.artifact p{font-size:15px}
.artifact footer{font:11px/1.6 monospace;letter-spacing:1px;border-top:1px solid currentColor;margin-top:18px;padding-top:9px;opacity:.62}
.artifact .strip{height:8px;background:repeating-linear-gradient(105deg,currentColor 0 7px, transparent 7px 14px);opacity:.55;margin-bottom:14px}

.haunt{background:linear-gradient(100deg,#efe3cd,#faefd9 45%,#e7d8c0);color:#362a26;border-radius:4px;box-shadow:inset 0 0 30px #63352019;border:1px solid #b49d82;padding:19px;transform:rotate(-.12deg);margin:2px}
.haunt h2{text-align:center;border-top:3px double #675244;border-bottom:1px solid #675244;padding:9px 0;margin:12px 0 17px;letter-spacing:1.5px;font:700 21px/1.6 "Noto Serif CJK KR",serif}
.haunt .slug{color:#884238}
.haunt p,.letter p,.journal p{font:15px/1.91 "Noto Serif CJK KR",Batang,serif}
.haunt .last{color:#871f21;border-top:1px dashed #aa8c7a;padding-top:15px;font-weight:700;margin-bottom:0}
.seal{float:right;font-size:11px;color:#992e26;border:1.5px solid;padding:2px 7px;transform:rotate(5deg);letter-spacing:2px}

.cinema{background:#141416;color:#fff4e0;padding:0 0 16px}
.cinema p,.cinema h2,.cinema .slug{margin-left:16px;margin-right:16px}
.shot{position:relative;aspect-ratio:2.15;overflow:hidden;margin:0 0 16px;isolation:isolate}
.shot .art{z-index:0}
.shot:after{content:'HOT MIC   /   CINEMA';position:absolute;inset:auto 0 0;background:linear-gradient(transparent,#130d1ee6);font:italic 20px Georgia;text-align:center;padding:52px 0 17px;color:#ffecca;letter-spacing:2px}
.cinema .slug{color:#ffc983}

.letter{background:repeating-linear-gradient(transparent 0 30px,#a897780f 30px 31px),#f9f2df;color:#48362b;border-radius:3px;border-left:5px double #d0af8c}
.letter h2{font:italic 700 23px/1.5 serif}
.letter .slug{color:#945944}
.letter p:last-child{text-align:right}
.worker h2{font-size:20px}
.worker p{padding:10px 0;border-top:1px solid var(--line);margin:0}
.worker p:first-of-type{border:none}
.worker p b{font-size:12px;color:var(--accent);display:block;margin-bottom:5px}

.book{background:none;padding:0 6px;text-align:center}
.book h2{font:700 24px/1.55 serif;letter-spacing:2px}
.book p{font:16px/2.1 "Noto Serif CJK KR",serif;text-align:left}
.book:after{content:"❦";font-size:26px;color:var(--accent)}
.book.tale h2{font-size:22px;letter-spacing:-.35px;line-height:1.5;margin:12px 0 20px}
.book.tale p{line-height:1.92;letter-spacing:0;margin:0 0 .9em;word-break:keep-all;overflow-wrap:anywhere}

.receipt{background:#fffaf0;color:#322923;border-radius:0;border-bottom:4px dotted #938776}
.receipt .slug{color:#8d5a25}
.receipt h2{font-size:18px;border-bottom:1px dashed;padding-bottom:11px}
.barcode{height:26px;width:115px;margin:auto;background:repeating-linear-gradient(90deg,#433632 0 1px,transparent 1px 3px,#433632 3px 5px,transparent 5px 6px,#433632 6px 10px,transparent 10px 14px)}

.journal{background:var(--bg);border-top:5px double;border-bottom:1px solid;border-radius:0;padding:12px 2px}
.journal h2{font:700 22px/1.5 serif}
.journal .byline{font-size:12px;color:var(--sub);margin-bottom:14px;text-align:right}

.love{background:linear-gradient(135deg,#f7678712,transparent),var(--box)}
.love p{padding:2px 0 16px 16px;border-left:1px solid var(--accent);margin:0 0 0 4px;position:relative}
.love p:before{content:"";position:absolute;background:var(--accent);width:7px;height:7px;left:-4px;top:11px;border-radius:50%}

.log{padding:14px 0;background:none}
.log p{display:grid;grid-template-columns:54px 1fr;gap:7px;margin:0;padding:7px 0}
.log time{font:12px monospace;color:var(--accent);margin-top:6px}
.log p span{font-size:14px}
.log p.sound span{color:var(--sub)}

.court,.agency{border:1px solid var(--line);border-radius:3px}
.court h2,.survey h2{font-family:serif}
.agency .slug{border:1px solid;padding:4px 6px}
.field{background:none;padding:0}
.field p,.hymn p{font:italic 16px/2 "Noto Serif CJK KR",serif}
.match h2{border-bottom:3px solid var(--accent);padding-bottom:12px}
.match .slug,.game .slug{font-size:12px}
.game{border:2px solid var(--accent);border-radius:3px}
.game p:before{content:"▸ ";color:var(--accent)}
.wiki{padding:4px;background:none}
.wiki h2{border-bottom:1px solid var(--line);padding-bottom:12px}
.press{background:none;padding:0}
.press .slug{display:inline-block;background:#b22a35;padding:4px 8px;color:white}
.press h2{font-size:24px;letter-spacing:-.85px}
.fm .big{color:var(--accent)}
.bts{border-top:11px dashed var(--line);border-radius:0}
.hymn{text-align:center}
.hymn h2{font-family:serif}
.variety:not(.family) p:nth-child(even),.family .cue{font-weight:bold;color:var(--accent)}
.family .cue{border-left:3px solid var(--accent);padding-left:10px}
.haunt.tape{background:#242427;color:#f5f2e8;border-color:#555359;transform:none;color-scheme:dark}
.haunt.tape .seal,.haunt.tape .slug,.haunt.tape time{color:#ffaca4;border-color:currentColor}
.haunt.tape h2,.haunt.tape footer{border-color:#737177;color:inherit}
.haunt.tape p{font:inherit;line-height:1.7}
.haunt.tape .frame{margin-bottom:4px}
.haunt.tape time{display:block;font:600 13px/1.8 monospace;letter-spacing:1px}
.haunt.tape .audio{color:#cbc9c4;font-size:.92em;margin:0 0 16px}
.social p{padding:12px 0;border-bottom:1px solid var(--line)}
.fm p{font-size:15px;line-height:2}
.muted{color:var(--sub)}

@media(max-width:365px){header{padding:0 12px 4px}
#choices{grid-template-columns:1fr 1.3fr 32px 32px;gap:4px}
#choices button{padding:0 5px;font-size:12px}
.tools{gap:0}
#clock{font-size:12px}
nav{padding:0 10px}
section{margin:0 12px}
.logo{font-size:15px}
.haunt{padding:13px}
.artifact h2{font-size:19px}
.grid button{padding:9px;font-size:13px}
}

@media(max-height:600px){.handle,.foot{display:none}
header{padding-top:4px}
.transport{margin:2px 0 5px}
#dock{padding:4px}
#dock button{flex-direction:row;gap:4px;min-height:32px}
}

@media(prefers-reduced-motion:reduce){#trace i,#rec .dot{animation:none}
}

#choices button{min-height:39px}
.sample{line-height:1.88}
.shell #choices{min-width:0}

#trace i:nth-child(4n){opacity:.56}
#trace i:nth-child(7n+2){opacity:.4}

#trace i:nth-child(5n){height:25%!important}

#s1 .news{overflow-wrap:anywhere}
#s1{overflow-wrap:anywhere}

#s1 .case{font-size:14px}
.grid .sel,.item.sel{outline-offset:-2px}

#shell .drawerTop button{flex-shrink:0}

#shell.iconic .sample{display:block}

#clock{white-space:nowrap}

@media(max-width:360px){.tools .square{width:30px}
.tools{gap:1px}
#choices button svg:not(.art){width:13px}
#choices button{gap:3px}
.haunt h2{font-size:18px}
}

@media(max-height:520px){nav button,#choices button{height:30px;min-height:30px}
.transport{margin:0}
#trace{height:19px}
}

:host {
  font: 15px/1.72 system-ui,"Noto Sans KR","Noto Sans CJK KR",sans-serif;
  letter-spacing: -.25px;
  text-align: left;
  word-break: keep-all;
  overflow-wrap: anywhere;
  text-shadow:none;
}
#shell{
    margin:0 auto;
    width:min(100%,575px);
    position:absolute;
    left:0;right:0;
    bottom: var(--gap,64px);
    height:min(68vh,690px);
    height:min(68dvh,690px);
    max-height:calc(var(--available,100vh) - var(--gap,64px) - 6px);
    padding:4px 9px;
    pointer-events:none;
}
#shell.wide{height:100vh;height:100dvh;padding:2px 7px!important}
#shell.mini{height:auto}
#shell.wide main{border-radius:18px}
main,.ticker,.micro{pointer-events:auto;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
main,.ticker{background:var(--bg)}
@supports (background-color:color-mix(in srgb, red 95%, transparent)){
  main,.ticker{background:color-mix(in srgb,var(--bg) var(--alpha,96%),transparent)}
}
header,#dock,#nav{flex-shrink:0}
#body,#drawer{overscroll-behavior:contain;scrollbar-width:thin}
#body{user-select:text;-webkit-user-select:text}
#body section{min-height:0}
#body section:last-child{min-height:calc(100% - 8px)}
#drawer{padding-bottom:28px}
#choices{grid-template-columns:minmax(0,1fr) minmax(0,1.5fr) 33px 33px 33px}
#choices button{min-height:36px;padding:0 7px}
#choices .tool{justify-content:center;padding:0}
#choices .tool svg:not(.art){width:17px;height:17px}
#clock{font-size:14px}
#dock{padding:7px 1px 8px}
#dock button{font-size:11px}
#dock button b{font-size:11px;font-weight:550}
#trace i{animation-duration:var(--speed)}
.busy #trace i{animation-duration:calc(var(--speed) * .45)}
.hold .dot{background:var(--sub);box-shadow:none}
.ticker .live{flex-shrink:0;font:700 11px monospace;letter-spacing:1px}
.ticker #line{min-width:0;height:100%;line-height:45px;white-space:nowrap}
.ticker #line span{display:inline-block}
#shell .micro{position:relative;touch-action:none;user-select:none;-webkit-user-select:none}
.micro .dot{position:absolute;right:2px;top:4px}
#shell .micro.pinned{position:fixed}
.toast{position:absolute;bottom:12%;pointer-events:none;max-width:90%;white-space:normal;min-width:160px;text-align:center}
.setting{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:12px 0;gap:8px;font-size:13px}
.setting select,.setting input[type=range]{max-width:58%}
.setting input{accent-color:var(--accent);min-width:20px;min-height:20px}
.setting small{display:block}
select option{background:var(--bg);color:var(--ink)}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.btn{padding:8px 11px;border-radius:9px;border:1px solid var(--line);font-size:12px;min-height:38px;background:var(--box)}
.actions{flex-wrap:wrap;gap:7px}
.actions .btn{color:var(--ink)}
.statusbar{display:flex;gap:7px;align-items:center;justify-content:space-between;font-size:11px;color:var(--sub);margin-bottom:11px}
.statusbar .btn{font-size:11px;min-height:30px;padding:4px 8px}
.text{white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere}
#video{background:radial-gradient(ellipse at 90% 80%,#9e5f52 0%,#462538 50%,#191420);display:grid;place-items:center;min-height:175px}
#subtitle{font-size:15px;max-height:64%;overflow:auto}
#bar input{width:100%}
#video .tag{color:#fff4e6}
.shot{display:grid;place-items:center;background:linear-gradient(100deg,#55324a,#ad6956,#322234)}
.shot:after{content:'HOT MIC   /   CINEMA';font-size:14px}
.shot i{font:italic 38px Georgia;color:#ffffff80}
.item,.grid button{overflow-wrap:anywhere}
.item b{font-size:13px}
.item>small{line-height:1.65}
.haunt .last:first-of-type{border:none}
.haunt,.letter,.receipt{color-scheme:light}
pre{white-space:pre-wrap;font-size:13px}
@media(max-width:370px){
  #choices{grid-template-columns:minmax(0,1fr) minmax(0,1.22fr) 29px 29px 29px;gap:4px}
  #choices button{font-size:11px;padding:0 4px}
  #shell{padding:2px 5px}
  #dock button{font-size:10px}
}
@media(max-height:510px){
  #shell{height:100vh}
  .transport{margin:0}
  #choices button{min-height:29px}
  #dock button{font-size:0}
  #dock .active svg{color:var(--accent)}
}
@media(prefers-reduced-motion:reduce){#trace i,#rec .dot{animation:none!important}}
button:disabled{opacity:.4;cursor:default}
#body .statusbar{margin:14px 17px 0}
#body .refs{margin:0 16px 14px}
nav:empty{display:none}
.refs{color:var(--accent)}
#video:before{content:"";position:absolute;left:0;right:0;top:20%;height:48%;opacity:.22;background:repeating-linear-gradient(90deg,#ffe8e8 0 3px,transparent 3px 7px);clip-path:polygon(0 48%,11% 41%,21% 10%,30% 45%,42% 33%,56% 0,65% 45%,76% 11%,86% 38%,100% 48%,100% 50%,85% 62%,75% 91%,64% 54%,56% 100%,42% 69%,30% 55%,21% 90%,11% 60%,0 51%)}
#body .statusbar .btn{flex:none}


/* Flex gap isn't supported by some older mobile engines. */
@supports not (aspect-ratio:1 / 1){
  #rec,.ticker #line{margin-left:10px}
  #rec .dot,.ticker .live .dot{margin-right:6px}
  #clock{margin-left:12px}
  #trace i+i{margin-left:1.8px}
}
#shell #header,#shell .transport{min-width:0}
#trace{min-width:0}
#shell .ticker #line{text-align:left}
#shell .ticker #line span{max-width:none}
#shell main,#shell .ticker{color:var(--ink)}
#shell .tools{flex-shrink:0}
#shell .tools button{padding:0}
#shell header .logo{font-size:16px}
#shell #rec{white-space:nowrap}
#shell .grid button{line-height:1.45}
#shell .grid button small{margin:1px 0}
@media(max-width:345px){
 #shell header{padding:0 9px 5px}
 #shell .tools .square{width:28px}
 #shell header .logo{font-size:14px}
 #shell #rec{font-size:10px}
 #shell #choices button svg{width:13px}
}
/* Retain the recorder geometry even if the host has an older extension stylesheet. */
:host {position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;display:block;pointer-events:none;isolation:isolate;z-index:10050}
:host([hidden]){display:none!important}
#shell{box-sizing:border-box;max-width:100%;min-width:0}
#shell.wide{max-height:calc(var(--available,100vh) - var(--gap,64px) - 4px)}
#shell main{min-width:0}
#shell .ticker {min-height:44px;max-width:100%;flex-shrink:0}
#shell .ticker .live{min-height:38px}
#shell .ticker .square{height:42px}
#shell input[type=checkbox]{height:20px;width:20px;flex:none}
#drawer .setting{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);line-height:1.5;}
#drawer .setting select,#drawer .setting input[type=range]{width:100%;min-width:0;max-width:100%;height:38px;margin:0}
#drawer .setting input[type=checkbox]{justify-self:end}
#drawer small{display:block;margin:5px 0 8px;line-height:1.5}
#drawer .setting:has(input[type=checkbox]){grid-template-columns:minmax(0,1fr) auto}
#drawer .grid{grid-template-columns:repeat(2,minmax(0,1fr))}
#drawer .grid button{min-width:0}
#body>.box{margin:14px 16px}
#nav{overflow-x:auto;scrollbar-width:none}
#nav button{flex:none}
/* A single recording view under the live transport, in either panel size. */
#loading{flex:1 1 auto;min-height:0;display:flex;overflow:auto;overscroll-behavior:contain;padding:14px 16px 28px;text-align:center;border-top:1px solid var(--line)}
.loadingContent{margin:auto;min-width:0;width:100%;display:flex;flex-direction:column;align-items:center}
#loading .reels{display:block;width:134px;height:auto;color:var(--accent);margin-bottom:21px;stroke-width:1.4}
#loading .spool{transform-box:fill-box;transform-origin:center;animation:spinTape 3.6s linear infinite}
#loading g:last-child>.spool{animation-duration:2.6s}
@keyframes spinTape{to{transform:rotate(360deg)}}
#loadingTitle{font-size:18px;line-height:1.45;font-weight:720;letter-spacing:-.55px}
#loadingStyle{margin-top:5px;font-size:13px;line-height:1.6;color:var(--sub)}
#loading button{min-height:44px;padding:0 21px;margin-top:25px;border:1px solid var(--line);border-radius:24px;background:var(--box);font-size:13px;font-weight:650}
#loading button svg{width:16px;height:16px;color:var(--accent);margin-right:3px}
#shell [data-act=clock]{min-height:30px}
.toast{width:max-content;line-height:1.5}
@media(max-height:600px){
 #loading{padding:8px 10px}
 #loading .reels{width:94px;margin-bottom:10px}
 #loading button{margin-top:13px}
 #loadingTitle{font-size:16px}
}
@media(max-height:350px){
 #loading .reels{display:none}
}
@media(max-height:430px){
 #shell:not(.mini){height:100%;padding-block:2px}
 #shell header{padding-top:0}
 #shell #choices{margin:0}
 #shell #trace{height:15px}
 #shell #rec,#shell .tools .tool{min-height:26px;height:26px}
 #shell #dock{padding-block:1px}
 #shell #nav button{height:28px}
}
`;
