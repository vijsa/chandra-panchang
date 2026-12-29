"""Build Chandra's local birthplace search index from GeoNames cities500.zip and admin1CodesASCII.txt."""
import collections, json, pathlib, sys, unicodedata, zipfile
def norm(s):
    return ' '.join(''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if not unicodedata.combining(c) and c.isascii()).replace('-', ' ').replace("'", '').split())
def bucket(s):
    return s[0] if s and s[0] in 'abcdefghijklmnopqrstuvwxyz' else 'other'
def main(zip_path, admin_path, output):
    output=pathlib.Path(output); output.mkdir(parents=True,exist_ok=True)
    admin={}
    for line in pathlib.Path(admin_path).read_text(encoding='utf-8').splitlines():
        f=line.split('\t'); admin[f[0]]=f[1]
    groups=collections.defaultdict(list)
    count=0
    with zipfile.ZipFile(zip_path) as z, z.open('cities500.txt') as src:
        for raw in src:
            f=raw.decode('utf-8').rstrip('\n').split('\t')
            if len(f)!=19 or not f[17] or abs(float(f[4]))>=89: continue
            name,ascii_name=f[1:3]
            aliases={norm(name),norm(ascii_name)}
            for alias in f[3].split(','):
                # Retain Latin-script search aliases, including historical spellings.
                if alias and all(c.isascii() or 'LATIN' in unicodedata.name(c,'') or unicodedata.combining(c) for c in alias):
                    a=norm(alias)
                    if 2<=len(a)<=70 and any(c.isalpha() for c in a): aliases.add(a)
            aliases.discard('')
            if not aliases: continue
            state=admin.get(f[8]+'.'+f[10],'')
            common=[int(f[0]),name,state,f[8],round(float(f[4]),5),round(float(f[5]),5),f[17],int(f[14] or 0)]
            by_bucket=collections.defaultdict(list)
            for a in sorted(aliases): by_bucket[bucket(a)].append(a)
            for b, keys in by_bucket.items(): groups[b].append(common+[keys])
            count+=1
    for b, rows in groups.items():
        (output/(b+'.json')).write_text(json.dumps(rows,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    print(f'{count:,} places across {len(groups)} index files')
if __name__=='__main__': main(*sys.argv[1:])
