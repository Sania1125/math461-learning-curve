"""Check stored out-of-fold codes against source labels and report pooled metrics."""
import json
from pathlib import Path
import numpy as np
from sklearn.datasets import load_iris, load_wine, load_digits
from sklearn.metrics import accuracy_score, precision_recall_fscore_support
root = Path(__file__).resolve().parent
stored = json.loads((root/'evaluation.js').read_text().split('const predictions=')[1].split(';')[0])
rebuilt = Path('predictions.json')
if rebuilt.exists():
    assert stored == json.loads(rebuilt.read_text()), 'Rebuild differs. Check versions and settings.'
for loader, bundle in zip((load_iris, load_wine, load_digits), stored, strict=True):
    _, y = loader(return_X_y=True)
    assert len(bundle['fold']) == len(y)
    for c in np.unique(y):
        assert np.array_equal(np.array(bundle['fold'])[y == c], np.arange(sum(y==c)) % 5)
    for key in ['scaled','raw']:
        assert len(bundle[key])==10
        for i,codes in enumerate(bundle[key]):
            p = np.array(list(codes), dtype=int)
            assert len(y)==len(p) and set(p)<=set(y)
            precision,recall,f1,_ = precision_recall_fscore_support(y,p,average='macro',zero_division=0)
            print(loader.__name__,key,i,*(round(x*100,2) for x in (accuracy_score(y,p),precision,recall,f1)))
