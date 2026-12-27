# Step 2 of the holiday demo: the browser sometimes leaves a part of one picture empty. Such a picture differs from both of its neighbors
# while they are alike. It is replaced by the one before it. Needs numpy and Pillow.
import shutil
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image

def small(path):
    with Image.open(path) as i:
        i.draft("RGB", (244, 500)); return np.asarray(i.convert("RGB").resize((26, 54), Image.BOX), dtype=float)
for clip in ("christmas", "party"):
    files = sorted((Path(__file__).parent / "art/demo" / clip).glob("*.jpg"))
    with ThreadPoolExecutor(4) as pool: seen = np.stack(list(pool.map(small, files)))
    far = lambda a, b: np.sort(np.abs(seen[a] - seen[b]).mean(axis=2).ravel())[-40:].mean()  # The 40 places that differ most.
    fixed = []
    for n in range(1, len(files) - 1):
        if min(far(n, n - 1), far(n, n + 1)) > 8 and far(n - 1, n + 1) < .85 * min(far(n, n - 1), far(n, n + 1)):
            shutil.copy(files[n - 1], files[n]); seen[n] = seen[n - 1]; fixed.append(n)
    print(clip, "replaced", fixed)
