MemoLab local AI diagnostic update

1. Open https://github.com/rafavagyan2014-a11y/MemoLab/upload/main
2. Upload memo-plus.js from this folder (replace the same file).
3. Commit changes. Render will redeploy automatically if connected.
4. Open https://memolab.onrender.com/?view=ai and refresh Ctrl+F5.
5. Press the new button "Ստուգել ԱԲ-ի հասանելիությունը".
6. If WebGPU adapter is ready, press "Միացնել իրական ԱԲ-ն". The model downloads locally on the first run.

Costs: no paid API. WebGPU compatible device necessary; Qwen2.5 0.5B approx 945 MB VRAM.
Privacy: local inference; external CDN and model files download on first load.
The script cannot make every PC or phone support local AI.
