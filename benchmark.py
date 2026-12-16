"""Rebuild the comparison data. Run with Python, NumPy and scikit-learn."""
import json
from pathlib import Path
import numpy as np
import sklearn
from sklearn.datasets import load_iris, load_wine, load_digits
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier, NearestCentroid
from sklearn.naive_bayes import GaussianNB
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from threadpoolctl import threadpool_limits

def build(loader):
    X,y=loader(return_X_y=True)
    fold=np.empty(len(y),dtype=int)
    for label in np.unique(y):
        ix=np.flatnonzero(y==label)
        fold[ix]=np.arange(len(ix))%5
    result={'fold':fold.tolist()}
    for scaled in [False,True]:
        models=[KNeighborsClassifier(k,algorithm="brute") for k in (1,5,11,25)]
        models.extend([NearestCentroid(),GaussianNB(),LogisticRegression(max_iter=10000),
                       SVC(kernel='rbf',gamma='scale'),DecisionTreeClassifier(max_depth=5,random_state=461),
                       RandomForestClassifier(n_estimators=80,random_state=461)])
        out=[]
        for clf in models:
            pred=np.full(len(y),-1)
            for j in range(5):
                test=fold==j
                pipe=make_pipeline(StandardScaler() if scaled else 'passthrough',clf)
                pipe.fit(X[~test],y[~test])
                pred[test]=pipe.predict(X[test])
            assert np.all(pred>=0)
            out.append(''.join(map(str,pred)))
        result['scaled' if scaled else 'raw']=out
    return result

if __name__=='__main__':
    print(sklearn.__version__,np.__version__)
    with threadpool_limits(limits=1):
        bundle=[build(f) for f in [load_iris,load_wine,load_digits]]
    Path('predictions.json').write_text(json.dumps(bundle,separators=(',',':')))
