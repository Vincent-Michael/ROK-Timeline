"""Extract native chronicles, English localization, rewards and item metadata.
Usage: python extract-pending-stories.py exceldata_1114.bin lc_kingdomwar_update.dat output_dir
No external dependencies. Does not infer calendar timings or enable stories.
"""
import hashlib, json, pathlib, struct, sys, zipfile, zlib
from collections import defaultdict

def decode_excel(path):
    p=path.read_bytes()
    magic,version,raw,compressed=struct.unpack_from('<4sIII',p)
    assert magic==b'XLSC' and version==3
    b=zlib.decompress(p[16:16+compressed]); assert len(b)==raw
    n=struct.unpack_from('<I',b)[0]; o=4; strings=[]
    for _ in range(n):
        length=struct.unpack_from('<H',b,o)[0]; o+=2
        strings.append(b[o:o+length].decode('utf8','replace')); o+=length
    o=16+compressed; count=struct.unpack_from('<I',p,o)[0]; o+=4; tables={}
    for _ in range(count):
        name,flag,r1,c1,r2,c2=struct.unpack_from('<IB4I',p,o); s=o+21
        ix=zlib.decompress(p[s:s+c1]); data=zlib.decompress(p[s+c1:s+c1+c2]); o=s+c1+c2
        assert (len(ix),len(data))==(r1,r2)
        tables[strings[name]]=(ix,data)
    def rows(name):
        ix,d=tables[name]; vals=[v[0] for v in struct.iter_unpack('<II',ix[4:])]
        n=struct.unpack_from('<I',d)[0]; cols=struct.unpack_from('<'+'I'*n,d,4)
        rc=struct.unpack_from('<I',d,4+4*n)[0]; off=8+4*n
        if not rc:return []
        width=(len(d)-off)//(rc*n); assert off+rc*n*width==len(d)
        fmt='<'+str(n)+{1:'B',2:'H',4:'I'}[width]
        return [{strings[c>>2]:strings[vals[v]] if c&3==2 else vals[v] for c,v in zip(cols,r)} for r in struct.iter_unpack(fmt,d[off:])]
    return rows

def decode_loc(path):
    def read(b):
        b=bytes(c^0x78 for c in b); o=2; result=[]
        while o+2<=len(b):
            n=struct.unpack_from('<H',b,o)[0]; o+=2
            if o+n>len(b):break
            result.append(b[o:o+n].decode('utf8','replace')); o+=n
        return result
    with zipfile.ZipFile(path) as z:
        data=dict(zip(read(z.read('kingdomwar.idx')),read(z.read('kingdomwar_en.bin'))))
    def tr(key):
        if not key:return None
        while key not in data and key.startswith('LC_KINGDOMWAR_'):key=key[len('LC_KINGDOMWAR_'):] 
        return data.get(key)
    return tr

def main(excel,loc,out):
    rows=decode_excel(excel); tr=decode_loc(loc); out.mkdir(parents=True,exist_ok=True)
    groups=defaultdict(list)
    for x in rows('rewards_Rewards'):groups[x['ID']].append(x)
    items={x['ID']:x for x in rows('items_items')}
    table='kingdom_evolution_LostLand'; current=rows(table); old=rows(table+'Old')
    for slug,schema,count,banner,card in [('strife-of-the-eight',215,26,'img_ServerBanner6.webp','KVKChooseScriptBG5.webp'),('king-of-the-nile',309,27,'img_ServerBanner10.webp','KVKChooseScriptBG9.webp')]:
        raw=sorted((x for x in current if x['Schema']==schema),key=lambda x:x['Order'])
        older=sorted((x for x in old if x['Schema']==schema),key=lambda x:x['Order'])
        assert [x['Order'] for x in raw]==list(range(1,count+1))
        chapters=[]; reward_ids=set()
        for x in raw:
            name,target,description=(tr(x[k]) for k in ('Title','Target','DES'))
            assert all((name,target,description)),x['ID']
            if x['Order']==1:target='A total of 20 alliance fortresses were built between all alliances in the Lost Kingdom.'
            reward_ids.add(x['Reward']); assert groups[x['Reward']]
            localized={k:{'key':v,'text':tr(v)} for k,v in x.items() if isinstance(v,str) and v.startswith('LC_')}
            assert all(v['text'] for k,v in localized.items() if k.startswith(('FunctionDesc','ExtraFunctionDesc'))),x['ID']
            chapters.append(dict(id=x['ID'],order=x['Order'],name=name,seconds=x['Expire'],target=target,description=description,rewardId=x['Reward'],localized=localized,native=x))
        rewards={i:groups[i] for i in sorted(reward_ids)}
        assert all(r['Type']==2 for g in rewards.values() for r in g)
        item_ids=sorted({r['SubType'] for g in rewards.values() for r in g}); assert all(i in items for i in item_ids)
        payload=dict(schema=schema,nativeTable=table,status='native-data-only',banner=banner,card=card,sources={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (excel,loc)},chapters=chapters,rewardGroups=rewards,rewardItems={i:items[i] for i in item_ids},oldTableChangedFields=sorted({k for x,y in zip(raw,older) for k in x if x[k]!=y.get(k)}))
        (out/(slug+'-native.json')).write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        print(slug,len(chapters),len(rewards),sum(len(g) for g in rewards.values()),len(item_ids),'chapter reward entries',sum(len(groups[c['rewardId']]) for c in chapters))

if __name__=='__main__':main(*(pathlib.Path(x) for x in sys.argv[1:]))
