import json,base64,io,re,sys
from PIL import Image
Q=40
def flat(line):
    o=[];p=None
    for c in line:
        a=[round(c[0]*Q),round(c[1]*Q)]
        if a!=p:o+=a;p=a
    return o
def polys(fn):
    out=[]
    for f in json.load(open(fn))['features']:
        g=f['geometry'];ps=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
        for poly in ps:
            rs=[flat(r) for r in poly];rs=[r for r in rs if len(r)>=6]
            if rs:out.append(rs)
    return out
riv=[]
for f in json.load(open('data/ne_10m_rivers_lake_centerlines.geojson'))['features']:
    mz=f['properties'].get('min_zoom')
    if mz is None or mz>6.5:continue
    g=f['geometry'];ls=g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]
    for l in ls:
        r=flat(l)
        if len(r)>=4:riv.append([round(mz*10)]+r)
J=lambda x:json.dumps(x,separators=(',',':'))
im=Image.open('data/shadedrelief.jpg').convert('RGB').resize((4096,2048),Image.LANCZOS)
b=io.BytesIO();im.save(b,'JPEG',quality=80,optimize=True)
t=open('src/earth.template.html').read().replace('__LAND__',J(polys('data/ne_50m_land.geojson'))).replace('__LAKES__',J(polys('data/ne_50m_lakes.geojson'))).replace('__RIV__',J(riv)).replace('__RELIEF__','data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode())
open('dist/earth.html','w').write(t);print(len(t))
open('dist/_check.js','w').write(re.findall(r'<script>(.*?)</script>',t,re.S)[-1])
