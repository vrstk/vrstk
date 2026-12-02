from pathlib import Path
from fontTools.ttLib import TTFont
import json
root = Path("website-v1/assets/fonts")
required = set(map(ord,"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюя—«»"))
results=[]
for face,weight in [("Regular",400),("Medium",500),("SemiBold",600),("Bold",700),("ExtraBold",800)]:
    f=TTFont(root/f"FiraSans-{face}.woff2")
    names=[f["name"].getDebugName(i) or "" for i in [1,2,4,16,17]]
    assert any("Fira Sans" in n for n in names), names
    assert f["OS/2"].usWeightClass==weight,(face,f["OS/2"].usWeightClass)
    cmap=f.getBestCmap()
    missing=required-set(cmap)
    assert not missing,(face,sorted(missing))
    results.append(dict(face=face,weight=weight,names=names,glyphs=len(cmap),ruble=ord("₽") in cmap,arrow=ord("→") in cmap))
f=TTFont(root/"FiraCode-Variable.ttf")
assert any("Fira Code" in (f["name"].getDebugName(i) or "") for i in (1,4,16))
assert any(a.axisTag=="wght" and a.minValue<=300 and a.maxValue>=700 for a in f["fvar"].axes)
print(json.dumps(results,ensure_ascii=False,indent=2))
