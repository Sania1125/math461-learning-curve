# Fieldnotes | MATH 461
Sania Irshad · BS Mathematics VII · CASPAM, BZU Multan

[Open the course](https://sania1125.github.io/math461-learning-curve/)

Keep the HTML, CSS and JavaScript files together. Open the first in a modern browser or serve both from the root of GitHub Pages. The main experiments work offline without API keys. The original Streamlit project requires internet access.

## Four-minute demonstration
1. Unroll the Swiss roll. In topic 17, switch to 2D and compare LLE and Isomap with 7 and 20 neighbors. The retention score counts original five-nearest neighbors preserved among the new five, averaged over the first 20 anchors.
2. Open topic 9, pin the initial vote and move the query. Reset, step through the nearest points, then raise k. The running count changes while the full vote uses all k neighbors.
3. Open topic 11. Reset the regression plane, play and pause. The 2D view subtracts the second feature contribution from the target to show the same residuals as 3D.
4. Compare kNN with nearest centroid on Wine. Toggle standardization on the same fold. Discuss units and why one fold cannot establish a universal winner.
5. In Project, vary the petal measurements. Explain how the held-out score differs from the prediction for one flower. Open the warehouse demo and change the delivery day from 4 to 7. Explain the consequences of false alerts and missed shortages.

## Technical notes
The inline script in index.html contains the bundled data, model fitting, lesson records and UI. Start at route() for navigation, experiment() for numerical methods and paint() for projection. The simulations use seed 461. New sample increments it. Screens use synthetic 2D features unless a dataset is named. Reset rewinds the algorithm on the same sample. Pin result preserves a comparison during parameter changes.

Real datasets come from sklearn.datasets load_iris, load_wine and load_digits. Sources, attribution, CSV downloads and AI assistance are documented under Sources. The comparison uses every fifth sample within each class in source order. On Iris, reserve the first of every five, select k by four-fold validation on the remaining 120 and fit transformations inside each split. Expected k = 1 and 29/30 held-out predictions correct. Ordered folds may reflect collection order.

Run python manifold.py with NumPy and scikit-learn to reproduce roll.json. The bundled maps use these precomputed coordinates. The SVM uses finite pairwise dual optimization, the forest uses hard votes and the face scanner scores synthetic pixel tiles. These demonstrations do not establish production performance.

The warehouse model generates 1,800 synthetic scenarios, fits logistic regression on 1,200, selects a cost-sensitive threshold on 300 and evaluates on 300. Verify a label by adding the shipment on its actual delivery day and subtracting daily demand until any negative balance occurs. Recorded future demand and realized delays are excluded from model inputs. The [original supply chain repository](https://github.com/Sania1125/supply-chain-stockout-risk-pipeline) remains independent.

## Credits
The department rubric and sample informed the scope. ChatGPT generated the new interface, teaching content, simulation code and checks. Earlier AI-assisted data tools, exercises and the warehouse demonstration were retained. Sania selected the supply chain theme and requested a separate course design. Course instructor Prof. Dr. Imran Javaid.

## Numerical audit
Keep all JS and CSS files beside index.html. No Python service is needed for the user interface.

- benchmark.py uses Python 3.12, NumPy 2.3.5 and scikit-learn 1.8.0. Run with python benchmark.py to regenerate predictions.json. Each string holds one digit per original row. The order is kNN (1, 5, 11, 25), nearest centroid, Gaussian NB, logistic, RBF SVM, tree and forest. The array in evaluation.js contains this JSON. Training is offline. The page recomputes all metrics from predictions and class labels.
- evaluation.js implements the comparison and Iris audit. Class numbers start at zero. Macro scores are unweighted. For missing denominators the score is zero. The built-in Digits data include constant pixel columns. The nearest-centroid estimator can warn about zero within-class variation.
- reasoning.js and traces.js provide derivations, baseline differences, loss curves, tree diagrams and forest votes. In topic 13 the Radius lift kernel is the dot product of (x₁, x₂, (x₁²+x₂²)/2−1).
- practice.js processes local images with contrast features and nonmaximum suppression. Only use images you may process. The scanner does not establish a person's identity. Its scores are not calibrated. CSV processing selects one chronological numeric column, learns transformations on the first 80% rounded down and evaluates only observed test targets.
- case.js uses fixed seed 461 results from stockout.html. Recalculate cost as false positives plus the chosen miss cost times false negatives. The default is 4. A 20% cutoff gives 175 hits, 34 false alerts and one miss on 300 simulated test cases.

## Verification exercises
For topic 11 use the default seed and pin the result. Lower the learning rate from 0.09 to 0.01. At 35 steps test MSE rises from about 0.104 to 0.234. For the warehouse decision case, set the miss cost to 1. The scheduled plan wins at 24 versus 35. In Tools load a CSV of sales 10,20,…,100. A perfect linear trend should yield zero test MAE and forecast 110 next period.
