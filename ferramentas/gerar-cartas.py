"""Gera cartas.json e tipos.json a partir dos arquivos do Forge (res/cardsfolder/cardsfolder.zip e res/languages/cardnames-pt-BR.txt).

Cada linha em português é conferida com o texto atual em inglês (números, símbolos, habilidades e termos de regra).
A linha que não bate é descartada: é melhor mostrar o inglês do que uma regra errada.
frases.tsv: traduções feitas à mão, "inglês minúsculo com ~ no lugar do nome|português". GPL-3.0-or-later.
"""
import zipfile,re,json,collections,sys,os
if len(sys.argv)<4: sys.exit('Uso: python gerar-cartas.py <cardsfolder.zip> <cardnames-pt-BR.txt> <pasta ptbr>')
R,PT,SAI=sys.argv[1:4]
AQUI=os.path.dirname(os.path.abspath(__file__))
C=collections.Counter
pt={}
for l in open(PT,encoding='utf-8'):
    p=l.rstrip('\r\n').split('|'); pt[p[0]]=(p[1:]+['','',''])[:3]
cards=[]; zz=zipfile.ZipFile(R)
for n in zz.namelist():
    if not n.endswith('.txt'): continue
    s=zz.read(n).decode('utf-8','replace').replace('\r',''); fs=[]
    for face in re.split(r'^ALTERNATE\s*$',s,flags=re.M):
        g=lambda k:(re.search(rf'^{k}:(.*)$',face,re.M) or [0,''])[1].strip()
        if g('Name'): fs.append([g('Name'),g('Types'),g('Oracle')])
    for i,f in enumerate(fs): cards.append((*f,fs[1-i][0] if len(fs)==2 and fs[1-i][0]!=f[0] else ''))
split=lambda t:[x.strip() for x in t.replace('\\n','\n').split('\n') if x.strip()]
semlem=lambda t:re.sub(r'\s*\([^)]*\)','',t).strip()

BAS={'Plains':'{W}','Island':'{U}','Swamp':'{B}','Mountain':'{R}','Forest':'{G}'}
pt['Plains']=['Planície','Terreno Básico — Planície','']; pt['Swamp']=['Pântano','Terreno Básico — Pântano','']
for k in ('Forest','Island','Mountain'): pt[k]=[pt[k][0],pt[k][1].replace(' - ',' — '),'']
for k,v in BAS.items(): pt[k][2]='({T}: Adicione '+v+'.)'
# ---- habilidades: nome oficial em português
KW={'Flying':'Voar','Trample':'Atropelar','Haste':'Ímpeto','Vigilance':'Vigilância','Deathtouch':'Toque mortífero','Lifelink':'Vínculo com a vida','First strike':'Iniciativa','Double strike':'Golpe duplo','Menace':'Ameaçar','Reach':'Alcance','Hexproof':'Resistência a magia','Indestructible':'Indestrutível','Defender':'Defensor','Flash':'Lampejo','Shroud':'Manto','Fear':'Amedrontar','Intimidate':'Intimidar','Prowess':'Destreza'}
# ---- português antigo -> termos que as cartas usam hoje
VJ={'a':'conjura','ar':'conjurar','ue':'conjure','uem':'conjurem','ou':'conjurou','asse':'conjurasse','ada':'conjurada','adas':'conjuradas','ado':'conjurado','ados':'conjurados','ando':'conjurando','arem':'conjurarem','am':'conjuram','á-la':'conjurá-la','á-lo':'conjurá-lo','á-las':'conjurá-las','á-los':'conjurá-los','ará':'conjurará'}
EX={'a':'exile','as':'exiles','e':'exila','em':'exilam','er':'exilar','ido':'exilado','ida':'exilada','idos':'exilados','idas':'exiladas','endo':'exilando','eu':'exilou','am':'exilem','erem':'exilarem','ê':'exilá'}
def caso(o,n): return n[0].upper()+n[1:] if o[0].isupper() else n
KWP='|'.join(sorted((v.lower() for v in KW.values()),key=len,reverse=True))+'|bloquear como se'
IMP={'Adiciona':('Adicione','Add'),'Destrói':('Destrua','Destroy'),'Devolve':('Devolva','Return'),'Previne':('Previna','Prevent'),'Regenera':('Regenere','Regenerate'),'Anula':('Anule','Counter'),'Vira':('Vire','Tap'),'Desvira':('Desvire','Untap'),'Exila':('Exile','Exile'),'Coloca':('Coloque','Put'),'Cria':('Crie','Create'),'Compra':('Compre','Draw')}
def moderno(y,x):
    e=x.lower()
    y=y.replace('&amp;','&').replace('  ',' ').replace(' .','.')
    y=re.sub(r'\bao invés d',r'em vez d',y); y=re.sub(r'\b([Aa])o invés\b',lambda m:caso(m[1],'em vez'),y)
    y=re.sub(r'(?: ?,)? (?:à|a|na|em)(?: sua)? (?:sua )?reserva(?:s)? de mana(?! d)',lambda m:'',y)
    y=re.sub(r"\b([Rr])emov(ido|ida|idos|idas|endo|erem|em|er|eu|am|as|a|e|ê)((?:-l?[oa]s?)?)\b([^.;:]{0,110}?),? d[eo] jogo\b",lambda m:caso(m[1],EX[m[2]])+m[3]+m[4],y)
    y=re.sub(r'\b([Cc])oloque em jogo ((?:virad\w+ )?)(?=(?:um|uma|dois|duas|três|quatro|cinco|seis|sete|oito|dez|X|\d+)\b[^.]{0,60}?\bfichas?\b)',lambda m:caso(m[1],'crie ')+m[2],y)
    y=re.sub(r'\b([Cc])oloque ((?:um|uma|dois|duas|três|quatro|cinco|seis|sete|oito|dez|X|\d+)\b[^.;]{0,120}?\bfichas?\b[^.;]{0,140}?) (?:em jogo|no campo de batalha)\b',lambda m:caso(m[1],'crie ')+m[2],y)
    if 'create' in e: y=re.sub(r'\bcoloca (?:em jogo|no campo de batalha) (?=(?:um|uma|dois|duas|três|X)\b[^.]{0,60}?\bfichas?\b)','cria ',y)
    m=re.search(r'add ((?:\{c\})+)',e)
    if m: y=re.sub(r'([Aa]dicione) \{%d\}'%(len(m[1])//3),lambda k:k[1]+' '+m[1].upper(),y)
    y=re.sub(r'\bem jogo\b','no campo de batalha',y)
    y=re.sub(r'\bcustos de mana convertidos\b','valores de mana',y); y=re.sub(r'\bcusto(s?) de mana convertido\b',lambda m:'valores de mana' if m[1] else 'valor de mana',y)
    y=re.sub(r'\b(com|sem) (?:a )?habilidade de (?='+KWP+')',r'\1 ',y); y=re.sub(r'\b(tem|têm|ganha|ganham|perde|perdem|tenha|tiver) a habilidade de (?='+KWP+')',r'\1 ',y)
    if re.search(r'\bcast',e) and not re.search(r'\bplay(?:s|ed|ing)?\b',e): y=re.sub(r'\b([Jj])og(á-las|á-los|á-la|á-lo|arem|asse|ados|adas|ando|ada|ado|ará|uem|ar|ue|ou|am|a)\b',lambda m:caso(m[1],VJ[m[2]]),y)
    else: y=re.sub(r'\b([Jj])og(ar|ue|ou|a|am|asse|arem|ada|adas)\b(?= (?:(?:uma|a|as|esta|estas|essa|aquela|sua|suas|outra|qualquer|cada|duas|sua próxima) )?mágicas?\b)',lambda m:caso(m[1],VJ[m[2]]),y)
    if 'any target' in e:
        y=re.sub(r'(?:à|a) criatura ou (?:ao |a |o |ou )?jogador alvo','a qualquer alvo',y); y=re.sub(r'(?:à|a) criatura alvo ou (?:ao )?jogador alvo','a qualquer alvo',y); y=re.sub(r'\bà criatura, ao jogador ou ao planeswalker alvo\b','a qualquer alvo',y)
    if 'player or planeswalker' in e and 'planeswalker' not in y: y=re.sub(r'\bjogador alvo\b','jogador ou planeswalker alvo',y,count=1)
    if 'opponent or planeswalker' in e and 'planeswalker' not in y: y=re.sub(r'\boponente alvo\b','oponente ou planeswalker alvo',y,count=1)
    if 'that player or a planeswalker that player controls' in e and 'planeswalker' not in y: y=re.sub(r'\bàquele jogador\b','àquele jogador ou a um planeswalker que ele controla',y,count=1)
    if re.search(r'\bdies\b|\bdie\b',e):
        y=re.sub(r'\b(?:for|fosse) colocad[oa]s? (?:n[oa]|em|em um|em seu) cemitério(?: de seu dono)? (?:vind[oa]s? d[oe]|a partir d[oe]|d[oe]) (?:campo de batalha|jogo)','morrer',y); y=re.sub(r'\bé colocad[oa] (?:n[oa]|em|em um) cemitério(?: de seu dono)? (?:vind[oa] d[oe]|a partir d[oe]|d[oe]) (?:campo de batalha|jogo)','morre',y)
    if re.search(r'each combat if able|this combat if able',e): y=re.sub(r'\b(ataca|atacam|bloqueia|bloqueiam)((?: \w+){0,2}?) (?:a cada|em cada|todo|cada) turno\b',r'\1\2 a cada combate',y)
    if 'at the beginning of the end step' in e or 'at the beginning of your end step' in e or 'at the beginning of the next end step' in e:
        t='da sua etapa final' if 'your end step' in e else 'da próxima etapa final' if 'next end step' in e else 'da etapa final'
        y=re.sub(r'\b([Nn])o final d(?:o|este|aquele|o seu|e seu) turno\b',lambda m:m[1]+'o início '+t,y,count=1)
    if 'at the beginning of each end step' in e: y=re.sub(r'\b([Nn])o final d(?:o|e cada) turno\b',lambda m:m[1]+'o início de cada etapa final',y,count=1)
    if 'activate only' in e:
        y=re.sub(r'\b(?:Use|Jogue|Ative) (?:esta|essa) habilidade (?:somente|apenas|só) ','Ative somente ',y)
        if 'as a sorcery' in e: y=re.sub(r'Ative somente (?:quando|a qualquer momento em que|no momento em que)[^.]*feitiço','Ative somente como um feitiço',y)
    if 'battlefield' in e: y=re.sub(r'\b(deix\w+) o jogo\b',r'\1 o campo de batalha',y); y=re.sub(r'\b(vind[oa]s?|a partir) do jogo\b',r'\1 do campo de batalha',y)
    y=re.sub(r'(\d) ?(?:VERT|\|) ',r'\1 | ',y); y=re.sub(r'(?<!\d)—(?=[^\s•\d])','— ',y); y=re.sub(r'(?<=[a-zà-ú])—','  —',y).replace('  —',' —')
    y=re.sub(r'^([+\-\u2212]?[\dX]+):',r'[\1]:',y) if re.match(r'^\[[+\-\u2212]?[\dX]+\]:',x) else y
    y=y.replace('−','-') if '[' in x[:2] else y
    # cartas antigas dizem "Destrói", "Adiciona"; as de hoje dizem "Destrua", "Adicione"
    y=re.sub(r'(^|: |\. )('+'|'.join(IMP)+r') (?=\w|\{|~)',lambda m:m[1]+IMP[m[2]][0]+' ' if re.search(r'(?:^|[:.] )'+IMP[m[2]][1]+r'\b',x) else m[0],y)
    return re.sub(r' {2,}',' ',y).strip()

def linhas(t,n_en):
    b=split(t)
    if len(b)>=n_en: return b
    j='\n'.join(b)
    j=re.sub(r'(?<=[.!)”"])(?=(?:[A-ZÀ-Ú“][a-zà-ú]|\{|[AÀOEU] ))','\n',j)
    j=re.sub(r'(?<=[a-zà-ú])(?=(?:Quando|Toda vez|No início|No final|Conforme|Enquanto|Se|Sempre que|Ao) )','\n',j)
    c=split(j); return c if len(c)==n_en else b

# ---- conferência: cada termo do inglês precisa ter o correspondente na linha em português
T={'target':r'alv[oa]','may':r'pod|poss|opcion|queira|quiser','each':r'cada|tod[oa]|ambos|qualquer|respectiv|A criatura|os jogadores|os oponentes','opponent':r'oponente','another':r'outr|que não seja|um (?:ao|do) outro|si\b','destroy':r'destru|destró','exile':r'exil|exíl|recapitul','sacrifice':r'sacrif','discard':r'descart','draw':r'compr|empat','graveyard':r'cemitério|recapitul|morr','library':r'grimório','hand':r'mão|mãos','counter target':r'anul','flying':r'voar|voador','trample':r'atropelar','haste':r'ímpeto','vigilance':r'vigilância','deathtouch':r'toque mort','lifelink':r'v[ií]nculo com a vida','first strike':r'iniciativa','double strike':r'golpe duplo','menace':r'ameaçar','reach':r'alcance','hexproof':r'resistência a magia|resistência à magia','indestructible':r'indestrut','defender':r'defensor','flash':r'lampejo|a qualquer momento','ward':r'salvaguarda','white':r'branc','blue':r'azu','black':r'pret','red':r'vermelh','green':r'verd','colorless':r'incolor|artefato','artifact':r'artefat|~','enchantment':r'encantamento|~','creature':r'criatura|~|eles|elas','land':r'terreno|jogar cards|~','planeswalker':r'planeswalker','instant':r'instantânea','sorcery':r'feitiço','token':r'ficha|cópia','untap':r'desvir','until end of turn':r'final do turno|fim do turno|neste turno|este turno|deste turno','two':r'\bdois\b|\bduas\b|2|dobr|ambos','three':r'três|3|tripl','four':r'quatro|4','five':r'cinco|5','life':r'vida','damage':r'dano','upkeep':r'manutenção','combat':r'combate|atacante|bloque','attack':r'atac|ataqu','block':r'bloque','return':r'devolv|volt|retorn','search':r'procur','shuffle':r'embaralh','copy':r'c[oó]pi','nontoken':r'ficha','nonland':r'terreno',"can't":r'não|nenhum|sem|só pode|somente|apenas|impossível','power':r'poder|\d/\d|X/X|energia|força','toughness':r'resistência|\d/\d|X/X','commander':r'comandante','scry':r'vidência','surveil':r'vigi|cemitério','x':r'\bX\b|quantidade|igual','enters':r'entr','dies':r'morr|cemitério','control':r'control|sob','mana value':r'valor(?:es)? de mana','equip':r'equipar|equipad','enchant':r'encant','proliferate':r'prolifer','investigate':r'investig'}
CK={k:(re.compile(r'(?<![\w-])'+k+(r'(?:s|es|ed|ing|ies|ped|ping)?' if k not in('x','may','two','three','four','five','until end of turn',"can't",'life','red') else '')+r"(?![\w'-])"),re.compile(v,re.I)) for k,v in T.items()}
EN=re.compile(r'\b(?:the|you|your|creature|target|battlefield|until|whenever|when|with|card|this|counter|draw|each|gain|damage)\b',re.I)
def falhas(x,y):
    e=semlem(x).lower(); y2=y
    if len(EN.findall(re.sub(r'~','',y)))>=2: return ['ingles']
    return [k for k,(r,p) in CK.items() if r.search(e) and not p.search(y2)]
nums=lambda t:(C(re.findall(r'\{[^}]+\}',semlem(t))),C(re.findall(r'\d+',re.sub(r'\{[^}]+\}','',semlem(t)))))
def norm(t,name):
    t=t.replace('CARDNAME',name).replace('−','-').replace('’',"'")
    ns=[name]+([name.split(', ')[0]] if ', ' in name else [])
    for n in ns:
        if len(n)>2: t=re.sub(r'(?<!\w)'+re.escape(n)+r'(?!\w)','~',t)
    return t
def kwline(x):
    q=[z.strip() for z in re.split(r'[,;]\s*',semlem(x))]
    v=[KW.get(z[:1].upper()+z[1:]) for z in q]
    return ', '.join([v[0]]+[z[0].lower()+z[1:] for z in v[1:]]) if all(v) else None

mem=collections.defaultdict(C); types=collections.defaultdict(C); boas={}; rej=C()
for n,ty,o,_ in cards:
    p=pt.get(n)
    if not p: continue
    if p[1]: types[ty.replace(' - ',' ')][p[1].replace(' - ',' — ')]+=1
    if not p[2] or not o: continue
    a=split(o); b=linhas(p[2],len(a)); res=[None]*len(a)
    if len(a)==len(b):
        for i,(x,y) in enumerate(zip(a,b)):
            y=moderno(y,x); k=kwline(x)
            if k and semlem(y).lower().rstrip('.')!=k.lower(): y=k; rej['habilidade refeita']+=1
            f=falhas(x.replace(n,'~'),y)
            if nums(x)!=nums(y): f=f+['numeros']
            if f: rej.update(f); rej['linhas']+=1; continue
            res[i]=y; nx,ny=norm(x,n),norm(y,p[0].replace('’',"'"))
            if nx.count('~')==ny.count('~'): mem[nx][ny]+=1
    else: rej['linhas nao alinham (cartas)']+=1
    boas[n]=(a,b,res)
best={}
for x,c in mem.items():
    y,k=c.most_common(1)[0]
    if k/sum(c.values())>=.34 or k>=3: best[x]=y
def maiusc(k):
    k=re.sub(r'\{[^}]*\}',lambda m:m[0].upper(),k); k=re.sub(r'(?<![\w])x(?![\w])','X',k)
    return re.sub(r'(^|: |— |• )([a-z])',lambda m:m[1]+m[2].upper(),k)
try: MAO=dict(l.rstrip('\n').split('|',1) for l in open(AQUI+'/frases.tsv',encoding='utf-8') if '|' in l)
except FileNotFoundError: MAO={}
MAO={k.lower():v for k,v in MAO.items()}
for k,v in MAO.items():
    best.setdefault(maiusc(k),v)
PFX=collections.defaultdict(C)     # nome de habilidade antes do travessao
for x,c in mem.items():
    m=re.match(r"^([A-Z][\w'’ -]{2,34}?) — ",x)
    if m:
        for y,k in c.items():
            q=re.match(r'^([^—{.:]{3,40}?) — ',y)
            if q: PFX[m[1]][q[1]]+=k
PFX={k:c.most_common(1)[0][0] for k,c in PFX.items()}
print('memoria',len(best),dict(rej.most_common(40)))

MAIN={'Creature':'Criatura','Artifact':'Artefato','Enchantment':'Encantamento','Land':'Terreno','Instant':'Mágica Instantânea','Sorcery':'Feitiço','Planeswalker':'Planeswalker','Battle':'Batalha','Kindred':'Tribal','Tribal':'Tribal'}
SUPER={'Legendary':'Lendári','Basic':'Básic','Snow':'da Neve','World':'Mundial'}
subs=collections.defaultdict(collections.Counter)
for k,c in types.items():
    w=[x for x in k.split() if x not in MAIN and x not in SUPER]
    for v,n in c.items():
        q=v.split(' — ')
        if len(q)==2 and len(w)==1: subs[w[0]][q[1]]+=n
# subtipos que o arquivo não ensina sozinho, com o nome usado nas cartas em português
for _l in 'Druid Druida|Hero Herói|Noble Nobre|Warlock Bruxo|Ally Aliado|Villain Vilão|Advisor Conselheiro|Pirate Pirata|Assassin Assassino|Monk Monge|Robot Robô|Archer Arqueiro|Citizen Cidadão|Detective Detetive|Rebel Rebelde|Scientist Cientista|Bard Bardo|Ranger Patrulheiro|Sorcerer Feiticeiro|Pilot Piloto|Room Sala|Peasant Camponês|Barbarian Bárbaro|Doctor Doutor|Alien Alienígena|Curse Maldição|Minion Lacaio|Performer Artista|Mount Montaria|Nomad Nômade|Spy Espião|Survivor Sobrevivente|Attraction Atração|Praetor Pretor|Toy Brinquedo|Symbiote Simbionte|Employee Funcionário|Guest Convidado|Sloth Preguiça|Clown Palhaço|Mystic Místico|Pangolin Pangolim|Cyborg Ciborgue|Android Androide|Rune Runa|Bison Bisão|Coward Covarde|Beaver Castor|Lobster Lagosta|Porcupine Porco-espinho|Weasel Doninha|Kangaroo Canguru|Wombat Vombate|Lemur Lêmure|Hedgehog Ouriço|Inquisitor Inquisidor|Flagbearer Porta-estandarte|Officer Oficial'.split('|'):
    _a,_b=_l.split(' ',1)
    if not subs.get(_a): subs[_a][_b]+=1

def typ(t):
    ws=t.split(); m=[x for x in ws if x in MAIN]; s=[x for x in ws if x in SUPER]; o=[x for x in ws if x not in MAIN and x not in SUPER]
    if not m: return ''
    a=['Criatura']+[MAIN[x] for x in m if x!='Creature'] if 'Creature' in m else [MAIN[x] for x in m]
    fem=a[0] in('Criatura','Mágica Instantânea','Batalha','-')
    a+=[SUPER[x]+('a' if fem else 'o') if x in('Legendary','Basic') else SUPER[x] for x in s]
    return ' '.join(a)+(' — '+' '.join(subs[x].most_common(1)[0][0] if subs.get(x) else x for x in o) if o else '')
THIS=re.compile(r'\bthis (spell|creature|land|artifact|enchantment|permanent|card|vehicle|aura|equipment|saga|planeswalker|token)\b')
def H(t,n):
    # o nome da carta e "this creature" contam como a mesma coisa: o texto do jogo e o da lista variam nisso
    for x in (n,n.split(', ')[0]):
        if len(x)>2: t=t.replace(x,'this card')
    t=THIS.sub('qq',t.lower())
    k=re.sub(r'[^a-z0-9]','',re.sub(r'\{[^}]*\}','',re.sub(r'\([^)]*\)','',t))) or re.sub(r'[^a-z0-9]','',re.sub(r'\{[^}]*\}','',t))
    h=2166136261
    for c in k: h=((h^ord(c))*16777619)&0xffffffff
    return '%08x'%h

# ---- frases de mesma estrutura: numeros, simbolos, habilidade, tipo de criatura e cor trocam de lugar
import itertools
hab={k.lower():v.lower() for k,v in KW.items()}
hab.pop('defender',None)
TIP={k:c.most_common(1)[0][0] for k,c in subs.items() if c.most_common(1)[0][1]>=3 and k[0].isupper()}
RK=re.compile(r'\b('+'|'.join(sorted(map(re.escape,hab),key=len,reverse=True))+r')\b')
RKP=re.compile(r'\b('+'|'.join(sorted({re.escape(v) for v in hab.values()},key=len,reverse=True))+r')\b')
RT=re.compile(r'(?<![\w-])('+'|'.join(sorted(map(re.escape,TIP),key=len,reverse=True))+r')(?![\w-])')
RTP=re.compile(r'(?<![\w-])('+'|'.join(sorted({re.escape(v) for v in TIP.values()},key=len,reverse=True))+r')(?![\w-])')
RN=re.compile(r'\{[^}]+\}(?:\{[^}]+\})*|(?<![\d/+\-X])[+-][\dX]+/[+-][\dX]+|(?<![\d/])[\dX]+/[\dX]+|(?<![\w/+\-{])(?:[2-9]|\d\d+)(?![\w/}])')
def molde(t,pt_):
    """(texto com lacunas, valores por tipo de lacuna); None se nao houver lacuna"""
    v={'N':[], 'K':[], 'T':[]}
    def g(k): 
        def f(m): v[k].append(m[0]); return '\x01'+k
        return f
    t=RN.sub(g('N'),t); t=(RKP if pt_ else RK).sub(g('K'),t); t=(RTP if pt_ else RT).sub(g('T'),t)
    return t,v
mol=collections.defaultdict(C)
for x,y in best.items():
    x0,y0=semlem(x),semlem(y)
    a,va=molde(x0,False); b,vb=molde(y0,True)
    if a==x0: continue
    eq={'N':va['N'],'K':[hab[z] for z in va['K']],'T':[TIP[z] for z in va['T']]}; ordem=[]; ok=True
    for k in 'NKT':
        if C(eq[k])!=C(vb[k]) or len(set(eq[k]))!=len(eq[k]): ok=False; break
        ordem.append(tuple(eq[k].index(z) for z in vb[k]))
    if ok: mol[a][(b,tuple(ordem))]+=1
def por_molde(x):
    x0=semlem(x); a,va=molde(x0,False)
    if a not in mol or a==x0: return None
    c=mol[a].most_common(2)
    if len(c)>1 and c[0][1]==c[1][1]: pass
    (b,ordem),_=c[0]
    eq={'N':va['N'],'K':[hab[z] for z in va['K']],'T':[TIP[z] for z in va['T']]}; it={k:iter([eq[k][i] for i in o]) for k,o in zip('NKT',ordem)}
    y=re.sub('\x01([NKT])',lambda m:next(it[m[1]]),b)
    return y if not falhas(x0,y) and nums(x0)==nums(y) else None
low={k.lower():v for k,v in best.items()}; sl={}
for k,v in best.items(): sl.setdefault(semlem(k).lower(),semlem(v))
def habs(x):
    q=re.split(r'[,;] ',semlem(x)); r=[MAO.get(z.lower()) or sl.get(z.lower()) for z in q]
    return ', '.join([r[0]]+[z[0].lower()+z[1:] for z in r[1:]]) if len(q)>1 and all(len(z.split())<=4 for z in q) and all(r) else None
QUEM={'creature':('criatura','f'),'land':('terreno','m'),'artifact':('artefato','m'),'enchantment':('encantamento','m'),'aura':('Aura','f'),'equipment':('Equipamento','m'),'vehicle':('Veículo','m'),'saga':('Saga','f'),'permanent':('permanente','f'),'spell':('mágica','f'),'card':('card','m'),'token':('ficha','f'),'class':('Classe','f'),'case':('Caso','m'),'planeswalker':('planeswalker','m'),'spacecraft':('Espaçonave','f')}
RQ=re.compile(r'\b[Tt]his ('+'|'.join(QUEM)+r')\b',re.I)
OUTRO=re.compile(r'\b(creatures?|cards?|players?|permanents?|spells?|lands?|artifacts?|enchantments?|tokens?|opponents?)\b',re.I)
def concorda(y,q,x):
    """~ vira "esta criatura" / "este terreno", com a concordancia certa"""
    nome,g=QUEM[q]; o=g=='m'; est='este' if o else 'esta'; alvo='o' if o else 'a'
    y=re.sub(r'(~(?: \w+){1,6}? )(virad|desvirad|bloquead|colocad|destruíd|exilad|anexad|sacrificad|apt|invertid|transformad|preparad|equipad|encantad)[oa]\b',lambda m:m[1]+m[2]+alvo,y)
    if not OUTRO.search(RQ.sub('',x)):
        y=re.sub(r'\b(n|sobre |a |del|d)el[ea]\b' if False else r'\b(nel|del|el)[ea]\b',lambda m:m[1]+('e' if o else 'a'),y)
        y=re.sub(r'(-l?)[oa]\b',lambda m:m[1]+alvo,y)
    y=re.sub(r'(^|[.:] |• |— |["“])~',lambda m:m[1]+est.capitalize()+' '+nome,y)
    y=re.sub(r'\b([Dd])e ~',lambda m:m[1]+est+' '+nome,y); y=re.sub(r'\b([Ee])m ~',lambda m:('N' if m[1]=='E' else 'n')+est+' '+nome,y)
    y=re.sub(r'\b(conjurar|sacrifique|sacrificar|Sacrifique|Exile|exile|Vire|Desvire) ~',lambda m:m[1]+' '+est+' '+nome,y)
    return y.replace('~',est+' '+nome)
def acha(x,fundo=0):
    r=acha1(x)
    if r or fundo or '~' in x: return r
    q=set(m.lower() for m in RQ.findall(x))
    if len(q)!=1: return None
    r=acha1(RQ.sub('~',x))
    return concorda(r,q.pop(),x) if r else None
def acha1(x):
    k=semlem(x).lower()
    for f in (lambda:best.get(x),lambda:low.get(x.lower()),lambda:MAO.get(k),lambda:sl.get(k),lambda:kwline(x),lambda:habs(x),lambda:por_molde(x),lambda:por_molde(maiusc(semlem(x)))):
        r=f()
        if r: return r
    m=re.match(r'^(• |[\w’\' -]{3,40} — |\d+[—-]?\d* \| |[IV, ]+ — )(.+)$',x)    # marcador ou nome de habilidade na frente
    if m:
        r=acha(m[2])
        if r and (m[1][0] in '•0123456789IV'): return m[1]+r
        if r and (MAO.get(m[1][:-3].lower()) or PFX.get(m[1][:-3])): return (MAO.get(m[1][:-3].lower()) or PFX[m[1][:-3]])+' — '+r
        if r and best.get(m[1].strip()): return best[m[1].strip()]+' '+r
    p=re.split(r'(?<=[.]) (?=[A-Z])',semlem(x))                                      # frase por frase
    if len(p)>1:
        r=[acha(z) for z in p]
        if all(r): return ' '.join(r)
    return None
out={}; st=C(); falta=C()
for n,ty,o,oth in cards:
    p=pt.get(n) or ['','','']; a=split(o); nome=p[0] if p[0] and p[0]!=n else ''
    t=types[ty].most_common(1)[0][0] if types.get(ty) else typ(ty)
    if n in BAS: k,tx='o',[p[2].replace('\\n','\n')]
    elif not a: k,tx='o',[]
    else:
        res=boas[n][2] if n in boas else [None]*len(a); tx=[]; ok=0
        for x,y in zip(a,res):
            if not y:
                r=acha(norm(x,n)); y=r.replace('~',nome or n) if r else None
                if not y: falta[norm(semlem(x),n)]+=1
            if y: ok+=1; tx.append(y)
            else: tx.append('\u0001'+x.replace('CARDNAME',n))
        k=('o' if p[2] else 'm') if ok==len(a) else 'p' if ok else 'n'
    st[k]+=1
    out[n]=[nome,t,k,'\n'.join(tx),oth,' '.join(H(x.replace('CARDNAME',n),n) for x in a)]
print('memoria',len(best),'moldes',len(mol)); print({k:(v,round(v*100/len(out),1)) for k,v in st.items()}, 'linhas que faltam',sum(falta.values()),'diferentes',len(falta))
json.dump(out,open(SAI+'/cartas.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
TJ={k:v for k,v in T.items()}
json.dump({'termos':[[r.pattern,p.pattern] for k,(r,p) in CK.items()],'linhas':{k:c.most_common(1)[0][0] for k,c in types.items()},'tipos':MAIN,'hab':{**{k:v for k,v in sl.items() if len(k.split())<=3 and not re.search(r'[~{\d.(]',k)},**{k.lower():v for k,v in KW.items()}},'sub':{k:c.most_common(1)[0][0] for k,c in subs.items()}},open(SAI+'/tipos.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))

