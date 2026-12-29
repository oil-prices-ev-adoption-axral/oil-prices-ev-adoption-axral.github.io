# From Pump to Plug

Under what circumstances do oil price fluctuations promote electric vehicle adoption across US states?

Group website by AXRAL for BASC0005 Quantitative Methods 2, University College London, 2026–27.
Read it at https://oil-prices-ev-adoption-axral.github.io/

## Code

| Notebook | Method | Written by |
| --- | --- | --- |
| `code/spatial_analysis.ipynb` | Maps, spatial correlation and permutation test | Ruiqi |
| `code/kmeans_states.ipynb` | K-means clustering of the states | Zixuan |
| `code/regression.ipynb` | Fixed-effects regression and robustness checks | Xiaoyu |

To run a notebook, put the files it needs from `data/` in the same folder.

- The spatial notebook also needs `cb_2024_us_state_20m.zip` from the US Census Bureau (Cartographic Boundary Files).
- The regression notebook also reads `ev_registrations_2025_reference.csv`, which supplies only the 2025 point in Figure 1. It is not included here.

The sources of the data are listed in the Bibliography on the website.
