import sys,re,json,os,subprocess,hashlib
def run(c,id):
    h='.cache/snippets/'+hashlib.md5(c.encode()).hexdigest(); os.makedirs('.cache/snippets',exist_ok=True)
    if not os.path.exists(h):
        r=subprocess.run([sys.executable,'-W','ignore','-c',c],capture_output=True,text=True,timeout=400,cwd='/tmp')
        if r.returncode: print('FAIL',id,r.stderr.strip().split('\n')[-1]); return 'FAILED'
        open(h,'w').write(r.stdout.rstrip()); print('   ',id,'->',r.stdout.strip().replace('\n',' / ')[:260])
    return open(h).read()
OUT='src/content/topics/'
J=lambda s: json.dumps(s,ensure_ascii=False)
def md(b): return '\n\n'.join(x.strip() for x in b.strip().split('\n\n'))
n=0
for f in sys.argv[1:]:
    for block in re.split(r'^@@ ',open(f).read(),flags=re.M)[1:]:
        head,rest=block.split('\n',1); id,title=[x.strip() for x in (head+'|').split('|')][:2]
        meta={}; parts=[]; cur=None; math=False; code=None; flow=[]; py=[]
        for ln in rest.split('\n'):
            if ln.startswith('```'):
                if code is None: code=[]
                else: py.append('\n'.join(code)); code=None
                continue
            if code is not None: code.append(ln); continue
            if math or ln.strip()=='$$':
                if ln.strip()=='$$': math=not math
                cur[1]+=ln+'\n'; continue
            if ln.startswith('F ') or ln.startswith('F? '): flow.append(ln[2:].strip() if ln[1]==' ' else '?'+ln[3:].strip()); continue
            m=re.match(r'(ask|sum|src|ex|fig): (.*)',ln)
            if m and cur is None: meta[m[1]]=m[2]; continue
            k=ln[:2]
            if k in('= ','! ','$ ','* ','+ ','? ','T ','h ','a ','M ') or ln in ('!','$'):
                cur=[ln[0],ln[2:]+'\n']; parts.append(cur)
            elif cur: cur[1]+=ln+'\n'
        rec=''
        if flow or py:
            rec=f'\n\n<Recipe steps={{{json.dumps(flow,ensure_ascii=False)}}}>\n\n'+''.join(f'```python\n{c}\n```\n\n```text\n{run(c,id)}\n```\n\n' for c in py)+'</Recipe>\n'
        if not meta and parts:   # extra blocks for an older lesson: insight, tools, words, tough questions
            q=OUT+id+'.mdx'; t=open(q).read(); g=lambda c:[p[1].strip() for p in parts if p[0]==c]
            t=re.sub(r'\n<Below>.*?</Below>\n','\n',t,flags=re.S); _,fm,body=t.split('---\n',2); fm=re.sub(r'^tough:\n(?:[ ].*\n)*','',fm,flags=re.M)+'tough:\n'; hs=0
            for c,b in [p for p in parts if p[0] in 'Tha']:
                b=b.strip()
                if c=='T': kind,x=b.split('\n',1); assert kind in('Maths','Why','Case'),(id,kind); fm+=f'  - kind: {kind}\n    q: {J(x.strip())}\n    hints:\n'; hs=0
                elif c=='h': fm+=f'      - {J(b)}\n'; hs+=1
                else: assert hs==3,(id,hs); fm+=f'    a: {J(b)}\n'
            add='\n<Below>\n\n<Insight>\n\n'+md(g('!')[0])+'\n\n</Insight>\n\n<Tools>\n\n## The tools you need\n\n'+md(g('$')[0])+'\n\n</Tools>\n\n<Terms>\n\n'+'\n'.join(f'<Note term={J(x.split(": ",1)[0])}>{x.split(": ",1)[1]}</Note>' for x in g('*'))+'\n\n</Terms>\n\n</Below>\n'
            i=body.find('<Recipe'); body=(body[:i].rstrip()+'\n'+add+'\n'+body[i:]) if i>=0 else body.rstrip()+'\n'+add
            open(q,'w').write('---\n'+fm+'---\n'+body); n+=1; continue
        if not meta:
            q=OUT+id+'.mdx'; t=open(q).read(); t=re.sub(r'\n*<Recipe .*?</Recipe>\n*','\n',t,flags=re.S).rstrip()+rec; open(q,'w').write(t); n+=1; continue
        for k in('ask','sum','fig'): assert k in meta,(id,k)
        g=lambda c:[p[1].strip() for p in parts if p[0]==c]
        fm=['---',f'title: {J(title)}',f'ask: {J(meta["ask"])}',f'summary: {J(meta["sum"])}','date: 2026-12-23','remember:']+[f'  - {J(x)}' for x in g('+')]
        for a,b in(('ex','example'),('src','source')):
            if a in meta: fm.append(f'{b}: {J(meta[a])}')
        fm.append('questions:')
        for x in g('?'):
            q,a=x.split('||'); fm+= [f'  - q: {J(q.strip())}',f'    a: {J(a.strip())}']
        T=[p for p in parts if p[0] in 'Tha']
        if T: fm.append('tough:')
        hs=0
        for c,b in T:
            b=b.strip()
            if c=='T':
                kind,q=b.split('\n',1); assert kind in('Maths','Why','Case'),(id,kind); fm+=[f'  - kind: {kind}',f'    q: {J(q.strip())}','    hints:']; hs=0
            elif c=='h': fm.append(f'      - {J(b)}'); hs+=1
            else: assert hs==3,(id,hs); fm.append(f'    a: {J(b)}')
        fm.append('---')
        body=[f'<Story fig="{meta["fig"]}">']
        for s in g('='):
            h,_,t=s.partition('\n'); h,_,d=h.partition(' | ')
            do={}
            for kv in filter(None,re.split(r',(?=\w+=|free)',d.strip())):
                if kv.strip()=='free': do['free']=1; continue
                k,v=kv.split('='); v=v.strip()
                try: v=float(v); v=int(v) if v==int(v) else v
                except: pass
                do[k.strip()]=v
            body.append(f'<Step do={{{json.dumps(do,ensure_ascii=False)}}}>\n\n### {h.strip()}\n\n{md(t)}\n\n</Step>')
        body.append('</Story>\n\n<Below>')
        if g('!'): body.append('<Insight>\n\n'+md(g('!')[0])+'\n\n</Insight>')
        maths=''.join(f'\n\n<Maths title={J(x.partition(chr(10))[0])}>\n\n{md(x.partition(chr(10))[2])}\n\n</Maths>' for x in g('M'))
        body.append('<Tools>\n\n## The tools you need\n\n'+md(g('$')[0])+maths+'\n\n</Tools>')
        if g('*'): body.append('<Terms>\n\n'+'\n'.join(f'<Note term={J(x.split(": ",1)[0])}>{x.split(": ",1)[1]}</Note>' for x in g('*'))+'\n\n</Terms>')
        body.append('</Below>')
        open(OUT+id+'.mdx','w').write('\n'.join(fm)+'\n\n'+'\n\n'.join(body)+(rec or '\n')); n+=1
print(n,'lessons')
