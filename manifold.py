from sklearn.manifold import Isomap,LocallyLinearEmbedding
from sklearn.datasets import make_swiss_roll
import numpy as np,json
x,t=make_swiss_roll(340,random_state=461)
x/=6
u,s,v=np.linalg.svd(x-x.mean(0),full_matrices=False)
D={'roll':x,'color':t,'MDS':u[:,:2]*s[:2]}
for k in [7,12,20]:
 D['Isomap'+str(k)]=Isomap(n_neighbors=k).fit_transform(x)
 D['LLE'+str(k)]=LocallyLinearEmbedding(n_neighbors=k,random_state=461).fit_transform(x)
json.dump({k:v.round(6).tolist() for k,v in D.items()},open('roll.json','w'))
