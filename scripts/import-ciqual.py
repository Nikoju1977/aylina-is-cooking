"""Convert the official pinned workbook to a compact, attributed food catalog."""
import hashlib, json, pathlib, re, urllib.request, zipfile, io, xml.etree.ElementTree as ET
URL = 'https://entrepot.recherche.data.gouv.fr/api/access/datafile/:persistentId?persistentId=doi:10.57745/RPWYZD'
MD5 = '0d9758ce23f3f13dd63a005bc1bb4f2c'
NS = {'x':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
def norm(s): return re.sub(r'\s+', '', str(s)).lower()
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
    result=convert(raw)
    path=pathlib.Path('data/ciqual-2025.json');path.parent.mkdir(exist_ok=True)
    path.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
    print('CIQUAL_IMPORT',len(result['foods']),'rows;',sum(f[2] is not None for f in result['foods']),'known carbohydrate values; source checksum verified')
