from pathlib import Path
p=Path('index.html');s=p.read_text(encoding='utf8')
def sub(a,b):
 global s
 assert a in s,a[:100]
 s=s.replace(a,b)
start=s.index('const QUEST_DAY_MS=')
pool_start=s.index('const QUEST_POOL=',start);pool_end=s.index('\n];',pool_start)+3
pool=s[pool_start:pool_end]
end=s.index('\nboot();',start)
s=s[:start]+Path('tmp/modes.js').read_text(encoding='utf8').replace('/*QUEST_POOL*/',pool)+s[end:]
sub('G={P,botReward:', 'G={P,matchId:Date.now().toString(36)+Math.random().toString(36).slice(2,8),questsEnabled:NET?!!NET.questsEnabled:!!MATCH_OPTIONS.quests,botReward:')
sub("pid:x.id}));start(L)", "pid:x.id,questLocks:x.questLocks||{}}));start(L)")
sub("host:acc.uid,t:Date.now()},lobby:","host:acc.uid,t:Date.now(),questsEnabled:!!MATCH_OPTIONS.quests},lobby:")
sub("host:acc.uid,t:Date.now(),q:1}","host:acc.uid,t:Date.now(),q:1,questsEnabled:!!Q.questsEnabled}")
sub("NET={host:1,code,conns:","NET={host:1,code,questsEnabled:!!MATCH_OPTIONS.quests,conns:")
sub("tr:acc.t||0});lobbyView()", "tr:acc.t||0,questLocks:localQuestLocks()});lobbyView()")
sub("id:c.peer});NET.conns", "id:c.peer,questLocks:cleanQuestLocks(m.questLocks)});NET.conns")
sub("const p=G&&G.P.find(x=>x.pid===c.peer);if(!p||!p.h)return;", "const p=G&&G.P.find(x=>x.pid===c.peer);if(!p||!p.h)return;\n if(m.t==='quest'){selectPlayerQuest(p,m.id);return}")
sub("questDay:G.questDay,questIds:G.questIds,P:", "questDay:G.questDay,questIds:G.questIds,questsEnabled:!!G.questsEnabled,questSelectionFinished:!!G.questSelectionFinished,matchId:G.matchId,P:")
sub("G={...o,P,questDay:", "G={...o,P,matchId:m.matchId||o.matchId,questsEnabled:!!m.questsEnabled,questSelectionFinished:!!m.questSelectionFinished,questWaiting:false,questDay:")
sub("if(m.left>0)timer(m.left,()=>", "if(m.left>0)timer(m.left,()=>")
sub("if(!s.exists()&&NET===n)netErr('The host closed the lobby.')", "if(!s.exists()&&NET===n)netErr('The host closed the lobby.');else if(s.exists()&&NET===n){NET.questsEnabled=!!s.val().questsEnabled;if(!G)lobbyView()}")
sub("Q={uid,t0:","Q={uid,questsEnabled:!!MATCH_OPTIONS.quests,t0:")
sub("qr.set({n:acc.n,a:acc.a,t:","qr.set({n:acc.n,a:acc.a,questsEnabled:!!Q.questsEnabled,t:")
sub("v&&v.t&&!Q.used[id]", "v&&v.t&&!Q.used[id]&&!!v.questsEnabled===!!Q.questsEnabled")
sub("c.id==='hof'?iconSVG('trophy',78)", "c.id==='hof'?`<span class=\"hall-emblem\"><img src=\"${BASE_CASTLE}\" alt=\"Royal hall\"><i>✦</i></span>`")
sub("if($('#quest-modal')){questDialogKey(e);return}","if($('#quest-modal')){questDialogKey(e);return}")
sub("const any=canPlace(m);return", "const any=canPlace(m);return")
sub('function peerGone(id){if(!NET||!NET.host)return;',"function peerGone(id){if(!NET||!NET.host)return;")
sub("p.h=0;p.n=p.n.replace", "p.h=0;if(G.phase==='quest'){autoSelectQuest(p);finishQuestSelection();return}p.n=p.n.replace")
sub('</style>',Path('tmp/modes.css').read_text(encoding='utf8')+'\n</style>')
p.write_text(s,encoding='utf8');print('Optional, personal, round-settled quest flow installed')
