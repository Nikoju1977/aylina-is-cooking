"""Convert the official pinned workbook to a compact, attributed food catalog."""
import hashlib, json, pathlib, re, urllib.request, zipfile, io, unicodedata, xml.etree.ElementTree as ET
URL = 'https://entrepot.recherche.data.gouv.fr/api/access/datafile/:persistentId?persistentId=doi:10.57745/RPWYZD'
MD5 = '0d9758ce23f3f13dd63a005bc1bb4f2c'
NS = {'x':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
def norm(s): return re.sub(r'\s+', '', ''.join(c for c in unicodedata.normalize('NFD',str(s)) if not unicodedata.combining(c))).lower()
def number(s):
    # Unknown, trace and qualified values must never be converted to zero.
    s=str(s).strip().replace(',', '.')
    if not re.fullmatch(r'\d+(?:\.\d+)?',s): return None
    v=float(s)
    return v if 0<=v<=100 else None
def convert(raw):
    assert hashlib.md5(raw).hexdigest()==MD5, 'Unexpected source checksum'
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        strings=[]
        if 'xl/sharedStrings.xml' in z.namelist():
            strings=[''.join(t.text or '' for t in si.findall('.//x:t',NS)) for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('x:si',NS)]
        for filename in sorted(n for n in z.namelist() if re.fullmatch(r'xl/worksheets/sheet\d+\.xml',n)):
            records=[]
            for row in ET.fromstring(z.read(filename)).findall('.//x:row',NS):
                rec={}
                for c in row.findall('x:c',NS):
                    col=re.match(r'[A-Z]+',c.attrib['r']).group()
                    v=c.find('x:v',NS)
                    value=v.text if v is not None else ''
                    if c.get('t')=='s': value=strings[int(value)]
                    elif c.get('t')=='inlineStr': value=''.join(t.text or '' for t in c.findall('.//x:t',NS))
                    rec[col]=value
                records.append(rec)
            for i,rec in enumerate(records[:20]):
                cols={norm(v):k for k,v in rec.items()}
                code=cols.get('alim_code')
                name=cols.get('alim_nom_fr')
                carbs=next((k for v,k in cols.items() if v.startswith('glucides(') and '100g' in v),None)
                sugars=next((k for v,k in cols.items() if v.startswith('sucres(') and '100g' in v),None)
                if not all((code,name,carbs,sugars)): continue
                foods=[]
                for r in records[i+1:]:
                    ident=str(r.get(code,'')).strip(); title=str(r.get(name,'')).strip()
                    if not ident.isdigit() or not title: continue
                    a,b=number(r.get(carbs,'')),number(r.get(sugars,''))
                    foods.append([ident,title,a,b if a is not None and b is not None and b<=a else None])
                if len(foods)==3484 and len({f[0] for f in foods})==3484:
                    return {'source':'Anses. 2025. Table de composition nutritionnelle des aliments Ciqual 2025','doi':'10.57745/RDMHWY','license':'Etalab 2.0','sourceMd5':MD5,'unit':'g/100 g','fields':['id','name','carbs','sugars'],'foods':foods}
    raise ValueError('No valid 3484-row worksheet found; headers or schema changed')
if __name__=='__main__':
    with urllib.request.urlopen(URL,timeout=60) as response: raw=response.read(5_000_000)
    assert hashlib.md5(raw).hexdigest()==MD5
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        strings=[]
        if 'xl/sharedStrings.xml' in z.namelist():
            strings=[''.join(t.text or '' for t in si.findall('.//x:t',NS)) for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('x:si',NS)]
        for filename in sorted(n for n in z.namelist() if re.fullmatch(r'xl/worksheets/sheet\d+\.xml',n)):
            records=[]
            for row in ET.fromstring(z.read(filename)).findall('.//x:row',NS):
                rec={}
                for c in row.findall('x:c',NS):
                    col=re.match(r'[A-Z]+',c.attrib['r']).group();v=c.find('x:v',NS)
                    value=v.text if v is not None else ''
                    if c.get('t')=='s': value=strings[int(value)]
                    elif c.get('t')=='inlineStr': value=''.join(t.text or '' for t in c.findall('.//x:t',NS))
                    rec[col]=value
                records.append(rec)
            for i,rec in enumerate(records[:20]):
                cols={norm(v):k for k,v in rec.items()}
                if 'alim_code' not in cols or 'alim_nom_fr' not in cols: continue
                print('OFFICIAL_HEADERS',json.dumps(rec,ensure_ascii=False))
                def pick(pred):
                    matches=[k for v,k in cols.items() if pred(v)]
                    if len(matches)!=1: raise ValueError('Ambiguous or missing nutrient column: '+str(matches))
                    return matches[0]
                keys=[
                    pick(lambda v:v.startswith('energie,reglementue') and 'kcal' in v),
                    pick(lambda v:v.startswith('proteines,nxfacteurdejones') and '100g' in v),
                    pick(lambda v:v.startswith('lipides(') and '100g' in v),
                    pick(lambda v:v.startswith('fibresalimentaires(') and '100g' in v),
                    pick(lambda v:v.startswith('selchloruredesodium(') and '100g' in v),
                ]
                def val(s,limit):
                    s=str(s).strip().replace(',','.')
                    if not re.fullmatch(r'\d+(?:\.\d+)?',s): return None
                    n=float(s);return n if 0<=n<=limit else None
                foods={}
                for row in records[i+1:]:
                    ident=str(row.get(cols['alim_code'],'')).strip()
                    if not ident.isdigit():continue
                    assert ident not in foods
                    foods[ident]=[val(row.get(k,''),1000 if j==0 else 100) for j,k in enumerate(keys)]
                original=json.loads(pathlib.Path('data/ciqual-2025.json').read_text())
                assert set(foods)=={f[0] for f in original['foods']}
                result={'doi':'10.57745/RDMHWY','sourceMd5':MD5,'license':'Etalab 2.0','fields':['kcal','protein','fat','fiber','salt'],'basis':'100 g','foods':foods}
                pathlib.Path('data/ciqual-nutrients.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
                print('NUTRIENTS_IMPORT',len(foods),[sum(v[j] is not None for v in foods.values()) for j in range(5)])
                raise SystemExit(0)
    raise ValueError('Official headers not found')
