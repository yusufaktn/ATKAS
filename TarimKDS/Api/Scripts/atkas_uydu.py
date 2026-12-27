# ATKAS_PRO_9
"""ATKAS: real satellite observations, no fabricated fallback. stdout is JSON."""
import os, sys, json, math, base64, datetime as dt, time

class UserError(Exception): pass

def date_string(ms):
    return dt.datetime.fromtimestamp(ms/1000, dt.timezone.utc).isoformat().replace('+00:00','Z')

def finite(x): return isinstance(x,(int,float)) and not isinstance(x,bool) and math.isfinite(x)

def roundval(x): return round(x,4) if finite(x) else None

SOURCES={
 's2': ('Sentinel-2 L2A','COPERNICUS/S2_SR_HARMONIZED','Parsel',20,'https://developers.google.com/earth-engine/datasets/catalog/COPERNICUS_S2_SR_HARMONIZED'),
 's1': ('Sentinel-1 GRD','COPERNICUS/S1_GRD','Parsel',20,'https://developers.google.com/earth-engine/datasets/catalog/COPERNICUS_S1_GRD'),
 's3': ('Sentinel-3 SLSTR L2','sentinel-3-slstr-l2','Parsel merkezi çevresi (yaklaşık 10 × 10 km kutu)',1000,'https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/S3SLSTRL2.html'),
 'ls': ('Landsat 8–9 C2 L2','LANDSAT/LC08/C02/T1_L2 + LANDSAT/LC09/C02/T1_L2','Parsel',30,'https://developers.google.com/earth-engine/datasets/catalog/LANDSAT_LC08_C02_T1_L2'),
 'smap': ('SMAP L3','NASA/SMAP/SPL3SMP_E/006','20 km yarıçaplı çevre',9000,'https://developers.google.com/earth-engine/datasets/catalog/NASA_SMAP_SPL3SMP_E_006'),
 'modis': ('MODIS Terra','MODIS/061/MOD13Q1','5 km yarıçaplı çevre',250,'https://developers.google.com/earth-engine/datasets/catalog/MODIS_061_MOD13Q1'),
 'modist': ('MODIS Terra LST','MODIS/061/MOD11A2','5 km yarıçaplı çevre',1000,'https://developers.google.com/earth-engine/datasets/catalog/MODIS_061_MOD11A2')}

def base(sensor):
    name,collection,scope,scale,source=SOURCES[sensor]
    return dict(sensor=sensor,name=name,collection=collection,scope=scope,scale=scale,source=source,rows=[],notes=[],image=None)

def cdse_s3(coords,start,end):
    import requests
    out=base('s3')
    cid=os.environ.get('ATKAS_CDSE_CLIENT_ID'); sec=os.environ.get('ATKAS_CDSE_CLIENT_SECRET')
    if not cid or not sec: raise UserError('Sentinel-3 için Copernicus OAuth istemcisi gerekli: ATKAS_CDSE_CLIENT_ID ve ATKAS_CDSE_CLIENT_SECRET.')
    auth=requests.post('https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token',data={'grant_type':'client_credentials','client_id':cid,'client_secret':sec},timeout=25)
    if not auth.ok: raise UserError(f'Copernicus kimlik doğrulaması başarısız (HTTP {auth.status_code}).')
    token=auth.json()['access_token']
    lon=(min(x[0] for x in coords)+max(x[0] for x in coords))/2;lat=(min(x[1] for x in coords)+max(x[1] for x in coords))/2
    dx=5/(111.32*math.cos(math.radians(lat)));dy=5/111.32
    # Output grid approximately 1 km. Strict cloud screening; no fill values.
    evalscript='''//VERSION=3
function setup(){return {input:[{bands:["LST","LST_uncertainty","CLOUD","dataMask"],units:["KELVIN","KELVIN","DN","DN"]}],output:[{id:"default",bands:2,sampleType:"FLOAT32"},{id:"dataMask",bands:1}]};}
function evaluatePixel(s){let ok=s.dataMask===1 && s.CLOUD===0 && s.LST>200 && s.LST<360 && s.LST_uncertainty>=0 && s.LST_uncertainty<=5;return {default:[s.LST-273.15,s.LST_uncertainty],dataMask:[ok?1:0]};}'''
    body={'input':{'bounds':{'bbox':[lon-dx,lat-dy,lon+dx,lat+dy],'properties':{'crs':'http://www.opengis.net/def/crs/OGC/1.3/CRS84'}},'data':[{'type':'sentinel-3-slstr-l2','dataFilter':{'mosaickingOrder':'mostRecent','orbitDirection':'DESCENDING'}}]},'aggregation':{'timeRange':{'from':start+'T00:00:00Z','to':end+'T00:00:00Z'},'aggregationInterval':{'of':'P1D'},'width':10,'height':10,'evalscript':evalscript}}
    r=requests.post('https://sh.dataspace.copernicus.eu/statistics/v1',headers={'Authorization':'Bearer '+token},json=body,timeout=90)
    if not r.ok: raise UserError(f'Sentinel-3 istatistik servisi HTTP {r.status_code}. İstemci yetkisi, ürün erişimi ve kota kontrol edilmeli.')
    d=r.json()
    for item in d.get('data',[]):
        bands=item.get('outputs',{}).get('default',{}).get('bands',{}); a=bands.get('B0',{}).get('stats',{});b=bands.get('B1',{}).get('stats',{})
        n=a.get('sampleCount',0);v=n-a.get('noDataCount',n)
        if n and v>=5 and v/n>=0.5 and finite(a.get('mean')):
            out['rows'].append({'date':item['interval']['from'][:10],'coverage':round(100*v/n,1),'pixels':v,'values':{'LST_C':roundval(a.get('mean')),'LST_belirsizlik_K':roundval(b.get('mean'))},'id':'Günlük mozaik (UTC)'})
    out['rows'].sort(key=lambda x:x['date'],reverse=True)
    out['notes']=['Bölgesel gündüz yüzey sıcaklığı; hava sıcaklığı veya tek tarla sıcaklığı değildir. Kıyı ve karışık pikseller sonucu etkileyebilir.','Günlük mozaik; tam çekim saati gösterilmez. CLOUD=0, sıcaklık ve belirsizlik sınırları ile muhafazakâr eleme. Geçerli kapsama en az %50.']
    return out

def modeled_soil(ee, region, start, end):
    collection = 'NASA/SMAP/SPL4SMGP/008'
    result = base('smap')
    result.update(name='SMAP L4 · yüzey nemi model tahmini',collection=collection,scale=11000,
                  source='https://developers.google.com/earth-engine/datasets/catalog/NASA_SMAP_SPL4SMGP_008')
    result['notes']=['SMAP L3 için yeterli kaliteli gözlem alınamadı. L4, uydu ve kara yüzeyi modelinden elde edilen bölgesel tahmindir. Üst 5 cm için son 24 güne kadar günde bir örnek gösterilir.']
    images = (ee.ImageCollection(collection).filterDate(start,end)
              .filter(ee.Filter.calendarRange(6,8,'hour')).sort('system:time_start',False).limit(24))
    def measure(item):
        image=ee.Image(item)
        moisture=image.select('sm_surface')
        value=moisture.updateMask(moisture.gte(0).And(moisture.lte(0.9)))
        total=moisture.unmask(0,False).multiply(0).add(1).rename('all')
        stats=value.addBands(total).reduceRegion(
            reducer=ee.Reducer.mean().combine(ee.Reducer.count(),sharedInputs=True),
            geometry=region,scale=11000,maxPixels=200000)
        return ee.Feature(None,stats.set('ms',image.get('system:time_start')))
    for offset in range(0,24,6):
        features=ee.FeatureCollection(images.toList(6,offset).map(measure)).getInfo()['features']
        for feature in features:
            data=feature['properties']
            count=data.get('sm_surface_count',0)
            total=data.get('all_count',0)
            if count>=3 and total and count/total>=.7 and finite(data.get('sm_surface_mean')):
                stamp=date_string(data['ms'])
                result['rows'].append(dict(date=stamp,id=stamp,pixels=count,coverage=round(100*count/total,1),
                                           values={'Nem_m3_m3':roundval(data['sm_surface_mean'])}))
        if len(features)<6: break
    return result

def ee_analyze(sensor, coords,start,end):
    import ee
    import requests
    project=os.environ.get('ATKAS_EE_PROJECT','').strip()
    if not project: raise UserError('Earth Engine ayarlı değil. ATKAS_EE_PROJECT ve Google Earth Engine yetkilendirmesi gerekli.')
    try: ee.Initialize(project=project);ee.data.setDeadline(95000)
    except Exception: raise UserError('Earth Engine kimlik doğrulaması başarısız. Proje kaydı, API erişimi ve Google yetkilendirmesini kontrol edin.')
    out=base(sensor);scale=out['scale']; polygon=ee.Geometry.Polygon([coords],proj='EPSG:4326',geodesic=False)
    region=polygon
    if sensor in ('modis','modist','smap'): region=polygon.centroid(1).buffer(20000 if sensor=='smap' else 5000,100)
    def ratio(a,b): return a.subtract(b).divide(a.add(b)).updateMask(a.add(b).abs().gt(1e-6))
    def common(im, bands): return ee.Image.cat(*bands)
    def s2(im):
        scl=im.select('SCL'); valid=scl.eq(4).Or(scl.eq(5))
        a=im.select(['B2','B3','B4','B5','B8','B8A','B11']).multiply(.0001).updateMask(valid)
        blue,red,nir,rededge,nirn,swir=[a.select(x) for x in ['B2','B4','B8','B5','B8A','B11']]
        evi=nir.subtract(red).multiply(2.5).divide(nir.add(red.multiply(6)).subtract(blue.multiply(7.5)).add(1))
        evi=evi.updateMask(evi.gte(-1).And(evi.lte(1)))
        bsi=ratio(swir.add(red),nir.add(blue))
        return common(im,[ratio(nir,red).rename('NDVI'),ratio(nirn,swir).rename('NDMI'),ratio(nirn,rededge).rename('NDRE'),evi.rename('EVI'),bsi.rename('BSI')])
    def s1(im): return common(im,[im.select('VV'),im.select('VH')])
    def landsat(im):
        q=im.select('QA_PIXEL'); valid=q.bitwiseAnd(63).eq(0).And(im.select('QA_RADSAT').eq(0))
        r=im.select('SR_B4').multiply(.0000275).add(-.2);n=im.select('SR_B5').multiply(.0000275).add(-.2)
        v=ratio(n,r).updateMask(n.gte(0).And(r.gte(0))).rename('NDVI')
        t=im.select('ST_B10').multiply(.00341802).add(149).subtract(273.15).rename('LST_C')
        return common(im,[v,t]).updateMask(valid)
    def smap(im):
        b=im.select('soil_moisture_am');return common(im,[b.updateMask(im.select('retrieval_qual_flag_am').eq(0)).updateMask(b.gte(0).And(b.lte(1))).rename('Nem_m3_m3')])
    def modis(im):
        valid=im.select('SummaryQA').eq(0);return common(im,[im.select('NDVI').multiply(.0001),im.select('EVI').multiply(.0001)]).updateMask(valid)
    def modist(im):
        q=im.select('QC_Day');valid=q.bitwiseAnd(3).eq(0).And(q.rightShift(6).bitwiseAnd(3).eq(0));return common(im,[im.select('LST_Day_1km').multiply(.02).subtract(273.15).rename('LST_C')]).updateMask(valid)
    ids={'s2':['COPERNICUS/S2_SR_HARMONIZED'],'s1':['COPERNICUS/S1_GRD'],'ls':['LANDSAT/LC08/C02/T1_L2','LANDSAT/LC09/C02/T1_L2'],'smap':['NASA/SMAP/SPL3SMP_E/006'],'modis':['MODIS/061/MOD13Q1'],'modist':['MODIS/061/MOD11A2']}
    funcs={'s2':s2,'s1':s1,'ls':landsat,'smap':smap,'modis':modis,'modist':modist}
    metrics={'s2':['NDVI','NDMI','NDRE','EVI','BSI'],'s1':['VV','VH'],'ls':['NDVI','LST_C'],'smap':['Nem_m3_m3'],'modis':['NDVI','EVI'],'modist':['LST_C']}[sensor]
    col=ee.ImageCollection(ids[sensor][0]);
    for i in ids[sensor][1:]: col=col.merge(ee.ImageCollection(i))
    col=col.filterBounds(region).filterDate(start,end)
    if sensor=='s1':
        col=col.filter(ee.Filter.eq('instrumentMode','IW')).filter(ee.Filter.eq('orbitProperties_pass','DESCENDING')).filter(ee.Filter.listContains('transmitterReceiverPolarisation','VV')).filter(ee.Filter.listContains('transmitterReceiverPolarisation','VH')).filter(ee.Filter.eq('resolution_meters',10))
    if sensor=='ls': col=col.filter(ee.Filter.eq('PROCESSING_LEVEL','L2SP'))
    season = sensor=='s2' and (dt.date.fromisoformat(end)-dt.date.fromisoformat(start)).days > 90
    if season:
        # Sample the season rather than exhausting the quota on its final month.
        periods=[]
        begin=dt.date.fromisoformat(start)
        until=dt.date.fromisoformat(end)
        while begin<until:
            stop=min(begin+dt.timedelta(days=30),until)
            periods.append(col.filterDate(begin.isoformat(),stop.isoformat()).sort('CLOUDY_PIXEL_PERCENTAGE').limit(2))
            begin=stop
        recent=col.sort('system:time_start',False).limit(4)
        for period in periods: recent=recent.merge(period)
        col=ee.ImageCollection(recent.distinct(['system:time_start'])).sort('system:time_start',False)
    else:
        col=col.sort('system:time_start',False).limit(24)
    n=col.size().getInfo()
    if not n and sensor=='smap': return modeled_soil(ee,region,start,end)
    if not n: out['notes']=['Seçili dönemde bu veri koleksiyonunda görüntü bulunamadı.'];return out
    if sensor=='s1':
        orbit=ee.Image(col.first()).get('relativeOrbitNumber_start').getInfo();col=col.filter(ee.Filter.eq('relativeOrbitNumber_start',orbit));out['notes'].append('Karşılaştırma: DESCENDING, göreli yörünge '+str(orbit)+'. VV/VH dB; toprak nemi veya hastalık ölçümü değildir.')
    # Native-scale reductions; coarser indicators are never presented as parcel precision.
    # S2 all indices reported on a common 20 m grid; thumbnail also 20 m.
    # Landsat thermal measurements have native ~100 m resolution; reduce separately below.
    crs='EPSG:32635' if sensor in ('s2','s1','ls') else None
    def reduce(image,red,sc):
        kwargs=dict(reducer=red,geometry=region,scale=sc,maxPixels=2000000,tileScale=2)
        if crs: kwargs['crs']=crs
        return image.reduceRegion(**kwargs)
    totals={sc:reduce(ee.Image.constant(1).rename('n'),ee.Reducer.count(),sc).get('n',0) for sc in ([scale,100] if sensor=='ls' else [scale])} if crs else {}
    def row(im):
        im=ee.Image(im);processed=funcs[sensor](im)
        d=ee.Dictionary({})
        groups=[([m for m in metrics if m!='LST_C'],scale),(['LST_C'],100)] if sensor=='ls' else [(metrics,scale)]
        for bands,sc in groups:
            selected=processed.select(bands)
            counts=reduce(selected,ee.Reducer.mean().combine(ee.Reducer.count(),sharedInputs=True),sc)
            if crs: allcount=totals[sc]
            else:
                # Keep the native projection for the unmasked reference grid.
                orig=selected.select(0).unmask(0,False).multiply(0).add(1).rename('n');allcount=reduce(orig,ee.Reducer.count(),sc).get('n',0)
            for band in bands:
                d=d.combine(ee.Dictionary({band:counts.get(band+'_mean',-9999),band+'_n':counts.get(band+'_count',0),band+'_total':allcount}))
        return ee.Feature(None,d.set('date_ms',im.get('system:time_start')).set('id',im.get('system:index')))
    # Process bounded groups to reduce concurrent aggregation load.
    n=col.size().getInfo();features=[]
    for offset in range(0,n,6):
        features.extend(ee.FeatureCollection(col.toList(6,offset).map(row)).getInfo()['features'])
    seen=set()
    for f in features:
        p=f['properties']; day=date_string(p['date_ms'])[:10]; vals={};quality={}
        for band in metrics:
            total=p.get(band+'_total') or 0;count=p.get(band+'_n') or 0;fraction=count/total if total else 0
            minimum=5 if sensor!='smap' else 3
            if sensor=='ls' and band=='LST_C':minimum=5
            if count>=minimum and fraction>=.7 and finite(p.get(band)) and p[band]!=-9999:
                vals[band]=roundval(p[band]);quality[band]={'pixels':count,'coverage':round(min(1,fraction)*100,1)}
        if not vals or day in seen:continue
        seen.add(day);first=next(iter(quality.values()));out['rows'].append({'date':date_string(p['date_ms']),'id':p['id'],'values':vals,'quality':quality,'coverage':first['coverage'],'pixels':first['pixels']})
    out['rows'].sort(key=lambda r:r['date'],reverse=True)
    out['notes'].append('En yeni en fazla 24 aday sahne tarandı. Geçerli örnek kapsaması ≥%70; genellikle en az 5 piksel (SMAP 3). Boş değer hesaplanmaz. Tarihler UTC; MODIS tarihleri kompozit başlangıcıdır.')
    if season:
        out['notes'][-1]='Her 30 günlük dönemde bulut oranı en düşük iki aday ve son dört sahne tarandı. Açık hücre oranı en az %70 olan günler gösterilir.'
    if sensor=='s2':
        out['notes']+=['SCL 4/5: bitki ve çıplak zemin; bulut, gölge, kar, su ve belirsiz sınıflar dışarıda. NDVI/EVI yeşillik, NDMI su içeriği göstergesi, NDRE kırmızı kenar göstergesi, BSI açık zemin göstergesi; hiçbiri hastalık veya gübre dozu değildir.','Tüm sayısal karşılaştırmalar 20 m ortak ızgarada. Renkler indeks büyüklüğüdür, sağlık teşhisi değildir. Mevsim, ekim ve hasat değişimleri etkiler.']
        latest=next((r for r in out['rows'] if 'NDVI' in r['values']),None)
        def observation(record):
            millis = round(dt.datetime.fromisoformat(record['date'].replace('Z','+00:00')).timestamp()*1000)
            return s2(ee.Image(col.filter(ee.Filter.eq('system:time_start',millis)).first()))

        out['grids']=[]
        for record in out['rows'][:2]:
            try:
                indices=observation(record).select(['NDVI','NDRE','NDMI'])
                samples=ee.Image.pixelLonLat().select(['latitude','longitude']).addBands(indices).reduceRegion(
                    reducer=ee.Reducer.toList(5), geometry=region, crs=crs, scale=scale,
                    maxPixels=2000000, tileScale=2)
                cells=samples.get('list').getInfo() or []
                valid=[[round(x,6) for x in v] for v in cells if all(finite(x) for x in v)]
                if not valid: break
                out['grids'].append({'date':record['date'],'cells':valid})
            except Exception:
                out['notes'].append(record['date'][:10]+' için harita hücreleri alınamadı.')
                break
        if latest:
            try:
                im=observation(latest)
                # ATKAS: one georeferenced image on the same grid as the parcel summary.
                nd=im.select('NDVI').reproject(crs='EPSG:32635',scale=20).clip(region)
                zones=nd.gte(.2).add(nd.gte(.4)).add(nd.gte(.6)).toByte()
                xx,yy=zip(*coords)
                frame=ee.Geometry.Rectangle([min(xx),min(yy),max(xx),max(yy)],proj='EPSG:4326',geodesic=False)
                url=zones.getThumbURL({'region':frame,'dimensions':640,'format':'png','min':0,'max':3,'palette':['b83b35','e08b35','ebcc4b','167745'],'crs':'EPSG:3857'})
                out['map9']=True
                rr=requests.get(url,timeout=45);rr.raise_for_status()
                if len(rr.content)<2000000 and rr.content.startswith(b'\x89PNG\r\n\x1a\n'):out['image']='data:image/png;base64,'+base64.b64encode(rr.content).decode();out['imageDate']=latest['date']
            except Exception:out['notes'].append('NDVI görüntüsü alınamadı; sayısal kayıtlar korunuyor.')
    if sensor=='ls':out['notes'].append('NDVI 30 m; yüzey sıcaklığı yaklaşık 100 m doğal termal çözünürlüğe göre hesaplanır. Hava sıcaklığı değildir. Küçük tarlada termal veri çıkmayabilir.')
    if sensor=='smap' and not out['rows']:return modeled_soil(ee,region,start,end)
    if sensor=='smap':out['notes'].append('9 km bölgesel yüzey nemi, m³/m³; kök bölgesi veya tarlanın sulama ihtiyacı değildir. Kıyı/karışık pikselleri göz önünde bulundurun.')
    if sensor=='modis':out['notes'].append('250 m, 16 günlük bitki örtüsü kompoziti; yalnızca iyi kalite. Bölgesel yeşillik göstergesidir, tek başına kuraklık tanısı değildir.')
    if sensor=='modist':out['notes'].append('1 km, 8 günlük gündüz yüzey sıcaklığı kompoziti; hava sıcaklığı değil. QC_Day iyi kalite ve LST hata sınıfı ≤1 K.')
    return out


def archive_s3(coords, start, end):
    """Daytime Sentinel-3 LST observations from the public Planetary Computer archive."""
    import requests
    import netCDF4
    import numpy as np
    from concurrent.futures import ThreadPoolExecutor
    from urllib.parse import urlsplit

    out = base('s3')
    collection = 'sentinel-3-slstr-lst-l2-netcdf'
    out.update(collection=collection, source='https://planetarycomputer.microsoft.com/dataset/'+collection)
    lon = round((min(p[0] for p in coords)+max(p[0] for p in coords))/2, 3)
    lat = round((min(p[1] for p in coords)+max(p[1] for p in coords))/2, 3)
    dx = 5/(111.32*math.cos(math.radians(lat)))
    dy = 5/111.32
    api = 'https://planetarycomputer.microsoft.com/api/'
    params = dict(collections=collection, bbox=f'{lon-dx},{lat-dy},{lon+dx},{lat+dy}',
                  datetime=start+'T00:00:00Z/'+end+'T00:00:00Z', limit=100)
    response = requests.get(api+'stac/v1/search',params=params,timeout=15)
    response.raise_for_status()
    scenes = [f for f in response.json()['features']
              if f['properties'].get('sat:orbit_state')=='descending'
              and start<=f['properties']['datetime'][:10]<end]
    scenes.sort(key=lambda f:f['properties']['datetime'],reverse=True)

    def fetch(href):
        def allowed(url):
            parts = urlsplit(url)
            return parts.scheme=='https' and parts.hostname=='sentinel3euwest.blob.core.windows.net'
        if not allowed(href): raise UserError('Uydu arşiv adresi tanınmadı.')
        signed = requests.get(api+'sas/v1/sign',params={'href':href},timeout=8)
        signed.raise_for_status()
        url = signed.json()['href']
        if not allowed(url): raise UserError('Uydu dosya adresi doğrulanamadı.')
        res = requests.get(url,timeout=14,allow_redirects=False)
        res.raise_for_status()
        return res.content

    failures = 0
    deadline = time.monotonic()+68
    with ThreadPoolExecutor(max_workers=3) as pool:
        for scene in scenes[:6]:
            if time.monotonic()>deadline:
                out['notes'].append('Süre sınırında tamamlanan gözlemler gösteriliyor.')
                break
            stamp = scene['properties']['datetime']
            if any(row['date'][:10]==stamp[:10] for row in out['rows']): continue
            try:
                files = [scene['assets'][k]['href'] for k in ('slstr-geodetic-in','slstr-flags-in','lst-in')]
                geo,flags,temps = pool.map(fetch,files)
                with netCDF4.Dataset('geo',memory=geo) as ds:
                    y,x = ds['latitude_in'][:],ds['longitude_in'][:]
                    area = ((np.abs(y-lat)<=dy)&(np.abs(x-lon)<=dx)).filled(False)
                total = int(area.sum())
                if total<50: continue
                with netCDF4.Dataset('flags',memory=flags) as ds:
                    band = ds['confidence_in']
                    mask = dict(zip(band.flag_meanings.split(),band.flag_masks))
                    flags = band[:][area].filled(0)
                    clear = (flags & mask['summary_cloud']==0) & (flags & mask['snow']==0)
                    land = (flags & mask['land']!=0) & (flags & mask['day']!=0)
                with netCDF4.Dataset('lst',memory=temps) as ds:
                    kelvin = ds['LST'][:][area].filled(np.nan)
                    error = ds['LST_uncertainty'][:][area].filled(np.nan)
                    good = (ds['exception'][:][area].filled(1)==0)
                valid = clear & land & good & (kelvin>200) & (kelvin<360) & (error>=0) & (error<=5)
                count = int(valid.sum())
                if count<total*.5: continue
                values = dict(LST_C=round(float(kelvin[valid].mean())-273.15,3),
                              LST_belirsizlik_K=round(float(error[valid].mean()),3))
                out['rows'].append(dict(id=scene['id'],date=stamp,pixels=count,
                                        coverage=round(100*count/total,1),values=values))
            except (requests.RequestException, OSError, KeyError, ValueError, RuntimeError):
                failures += 1
    if scenes and failures and not out['rows'] and failures==min(len(scenes),6):
        raise UserError('Sentinel-3 arşivinden sıcaklık verisi okunamadı. Daha sonra yeniden deneyin.')
    out['notes']+=['Microsoft Planetary Computer üzerinden en yeni altı gündüz sahnesi taranır. Yaklaşık 10 × 10 km çevrede bulut ve kar elenir. En az %50 geçerli kapsama aranır.']
    if failures: out['notes'].append('Bazı görüntüler arşivden alınamadı.')
    return out

def main():
    d=json.load(sys.stdin);sensor=d['sensor'];coords=d['coords'];end=d['end'];start=d['start']
    if sensor not in SOURCES:raise UserError('Uydu seçimi geçersiz.')
    if sensor=='s3':
        if os.getenv('ATKAS_CDSE_CLIENT_ID') and os.getenv('ATKAS_CDSE_CLIENT_SECRET'):
            return cdse_s3(coords,start,end)
        return archive_s3(coords,start,end)
    return ee_analyze(sensor,coords,start,end)

if __name__=='__main__':
    try: result=main();print(json.dumps({'ok':True,'data':result},ensure_ascii=True,allow_nan=False))
    except UserError as e:print(json.dumps({'ok':False,'error':str(e)},ensure_ascii=True))
    except ModuleNotFoundError:print(json.dumps({'ok':False,'error':'Uydu işlemcisi için gerekli Python paketleri eksik. Kurulum kılavuzunu uygulayın.'},ensure_ascii=True))
    except Exception as e:
        # Do not emit tokens, credentials, or provider request details to browser/log.
        print(json.dumps({'ok':False,'error':'Uydu sorgusu tamamlanamadı. Veri servisi, proje yetkisi veya kota kontrol edilmeli. ('+type(e).__name__+')'},ensure_ascii=True))
