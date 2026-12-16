# The Learning Curve
Sania Irshad · MATH 461 · BS Mathematics VII · BZU Multan

Open index.html in a recent browser. All data and scripts are embedded. For GitHub Pages place index.html, stockout.html and README.md in the repository root and publish the main branch root.

## Live demo
1. Start with kNN. Move the query, pin the metrics and change k. Discuss votes and distance.
2. Use the gallery to rotate the regression plane. Step through optimization and compare MSE.
3. Compare Wine with and without scaling on the same fold. Repeat with Iris and Digits. The nearest centroid uses one mean per class. kNN stores all training examples.
4. Open Semester project. Try petal lengths and widths of 1.4 and 0.2 cm, then 5 and 1.8 cm. Explain why the held-out result stays fixed.
5. Open the alert audit. High accuracy can coexist with many missed stockouts.

## Reproduction and scope
The department's MATH461_Interactive_Lab.html supplies the teaching modules and synthetic demonstrations. ChatGPT adapted that base and generated the extra tools, project, exercises and design. The face scanner uses a synthetic score. It does not recognize real faces. Python examples are for separate execution.

Data are bundled in db from sklearn.datasets load_iris, load_wine and load_digits in source order. See Datasets & credits for attribution, UCI links and CSV export. fit() partitions each class by row index within class modulo five. The flower project reserves fold zero. Four inner folds on 120 training rows select k among 1, 3, 5 and 9 by mean accuracy. Ties retain smaller k. Expected k = 1, 29/30 correct. This small ordered test is not evidence of performance on other species.

## Before submission
Confirm permission to redistribute the department template. Add your roll number to the submission, describe your own verified contributions and disclose AI assistance. Test navigation, downloads, 3D, zoom and parameter changes on your phone and presentation computer. Submit both public URLs.

## Seven-day warehouse demonstration
Keep stockout.html next to index.html. This separately runnable demonstration uses seeded synthetic data, trains a logistic classifier in your browser and compares alert costs against an on-time inventory rule. Inspect the 1,800 rows with Download all scenarios. Rebuild labels by adding a shipment on day plus actual_delay, subtracting each day's sales and checking whether the running balance becomes negative. Never use the actual delay or future sales as input features.

The original supply chain repository is separate at https://github.com/Sania1125/supply-chain-stockout-risk-pipeline . Its model and results are independent of this simulation.
