import zipfile,re,json,collections
import sys
# uso: python gerar-cartas.py <cardsfolder.zip do Proliferate> <cardnames-pt-BR.txt do Forge> <pasta ptbr>
R,PT,SAI=sys.argv[1:4]
pt={}
for l in open(PT,encoding='utf-8'):
    p=l.rstrip('\r\n').split('|'); pt[p[0]]=p[1:]
pt['Plains']=['Planície','Terreno Básico — Planície','']; pt['Swamp']=['Pântano','Terreno Básico — Pântano','']
for k in ('Forest','Island','Mountain'): pt[k][1]=pt[k][1].replace(' - ',' — ')
BAS={'Plains':'{W}','Island':'{U}','Swamp':'{B}','Mountain':'{R}','Forest':'{G}'}
for k,v in BAS.items(): pt[k][2]='({T}: Adicione '+v+'.)'
cards=[] # (name,type,oracle,other)
zz=zipfile.ZipFile(R)
for n in zz.namelist():
    if not n.endswith('.txt'): continue
    s=zz.read(n).decode('utf-8','replace').replace('\r','')
    fs=[]
    for face in re.split(r'^ALTERNATE\s*$',s,flags=re.M):
        g=lambda k:(re.search(rf'^{k}:(.*)$',face,re.M) or [0,''])[1].strip()
        if g('Name'): fs.append([g('Name'),g('Types'),g('Oracle')])
    for i,f in enumerate(fs):
        o=fs[1-i][0] if len(fs)==2 and fs[1-i][0]!=f[0] else ''
        cards.append((*f,o))
split=lambda t:[x.strip() for x in t.replace('\\n','\n').split('\n') if x.strip()]
def norm(t,name):
    t=t.replace('CARDNAME',name).replace('−','-').replace('’',"'")
    names=[name]
    if ', ' in name: names.append(name.split(', ')[0])
    for n in names:
        if len(n)>2: t=re.sub(r'(?<!\w)'+re.escape(n)+r'(?!\w)','~',t)
    return t
sig=lambda t:(collections.Counter(re.findall(r'\{[^}]+\}',t)),collections.Counter(re.findall(r'\d+',re.sub(r'\{[^}]+\}','',t))))
mem=collections.defaultdict(collections.Counter); types=collections.defaultdict(collections.Counter)
bad=0
for n,ty,o,_ in cards:
    p=pt.get(n)
    if not p: continue
    if p[1]: types[ty.replace(' - ',' ')][p[1]]+=1
    if not p[2] or not o: continue
    a,b=split(o),split(p[2])
    if len(a)!=len(b): continue
    for x,y in zip(a,b):
        x=norm(x,n); y=norm(y,p[0].replace('’',"'"))
        # nome antigo da carta dentro do texto em pt: contagem de ~ diferente = descarta
        if x.count('~')!=y.count('~') or sig(x)!=sig(y): bad+=1; continue
        mem[x][y]+=1
best={}
for x,c in mem.items():
    y,k=c.most_common(1)[0]
    if k/sum(c.values())>=.4 or k>=3: best[x]=y
low={k.lower():v for k,v in best.items()}
def line(x):
    if x in best: return best[x]
    if x.lower() in low: return low[x.lower()]
    parts=re.split(r'[,;] ',x)
    if len(parts)>1 and all(len(q.split())<=3 for q in parts):
        r=[low.get(q.lower()) for q in parts]
        if all(r): return ', '.join([r[0]]+[q[0].lower()+q[1:] for q in r[1:]])
    m=re.match(r'^(.*?) (\([^()]*\))$',x)         # sem o texto de lembrete
    if m and m[1] in best: return best[m[1]]
    return None
MAIN={'Creature':'Criatura','Artifact':'Artefato','Enchantment':'Encantamento','Land':'Terreno','Instant':'Mágica Instantânea','Sorcery':'Feitiço','Planeswalker':'Planeswalker','Battle':'Batalha','Kindred':'Afinidade','Tribal':'Tribal'}
SUPER={'Legendary':'Lendári','Basic':'Básic','Snow':'da Neve','World':'Global'}
subs=collections.defaultdict(collections.Counter)
for k,c in types.items():
    w=[x for x in k.split() if x not in MAIN and x not in SUPER]
    for v,n in c.items():
        q=v.split(' — ')
        if len(q)==2 and len(w)==1: subs[w[0]][q[1]]+=n
def typ(t):
    ws=t.split(); m=[x for x in ws if x in MAIN]; s=[x for x in ws if x in SUPER]; o=[x for x in ws if x not in MAIN and x not in SUPER]
    if not m: return ''
    a=['Criatura']+[MAIN[x] for x in m if x!='Creature'] if 'Creature' in m else [MAIN[x] for x in m]
    fem=a[0] in('Criatura','Mágica Instantânea','Batalha','Afinidade')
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
out={}; st=collections.Counter()
for n,ty,o,oth in cards:
    p=pt.get(n) or ['','','']
    a=split(o); e=[p[0] if p[0]!=n else '',p[1] or (types[ty].most_common(1)[0][0] if types.get(ty) else typ(ty))]
    full=split(p[2]) if p[2] else []
    if n in BAS or not a: e+=['o',p[2].replace('\\n','\n')]; st['oficial']+=1
    elif full and len(full)!=len(a) and sig(o)==sig(p[2]): e+=['o','\n'.join(full)]; st['oficial (linhas diferentes)']+=1
    else:
        # linha a linha: a oficial, se os números batem com o inglês de hoje; senão a mesma frase de outra carta; senão inglês
        ls=[];ok=0
        for i,x in enumerate(a):
            y=full[i] if len(full)==len(a) and sig(full[i])==sig(x) else None
            if not y:
                r=line(norm(x,n)); y=r.replace('~',p[0] or n) if r else None
            if y: ok+=1; ls.append(y)
            else: ls.append('\u0001'+x.replace('CARDNAME',n))
        k=('o' if full else 'm') if ok==len(a) else 'p' if ok else 'n'
        st[k]+=1; e+=[k,'\n'.join(ls)]
    e+=[oth,' '.join(H(x.replace('CARDNAME',n),n) for x in a)]
    out[n]=e
print(st,'mem',len(best),'descartadas',bad,'total',len(out))
json.dump(out,open(SAI+'/cartas.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
json.dump({'linhas':{k:c.most_common(1)[0][0] for k,c in types.items()},'tipos':MAIN,'hab':{k.lower():v for k,v in best.items() if len(k.split())<=3 and not re.search(r'[~{\d.(]',k)},'sub':{k:c.most_common(1)[0][0] for k,c in subs.items()}},open(SAI+'/tipos.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
import random; random.seed(3)
for k in 'mp':
    for n in random.sample([n for n in out if out[n][2]==k],12): print(k,n,out[n][1:])
pts=collections.Counter()
for n,ty,o,_ in cards:
    p=pt.get(n)
    if p and p[2] and o: pts[sig(o)==sig(p[2])]+=1
print('numeros batem',pts)
