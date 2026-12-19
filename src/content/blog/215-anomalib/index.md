---
title: What Is Anomaly Detection for Visual Inspection? Finding Defects You Have Never Photographed, with Anomalib
subtitle: Three model families trained on good parts only, tested on chips, capsules and cashews, and run on a laptop GPU and an Intel NPU
date: '2026-12-03'
article_no: 215
category: AI & Computer Vision
pillar: perception
tags:
- anomaly-detection
- computer-vision
- visual-inspection
- openvino
- edge-ai
summary: Anomaly detection learns what a good part looks like and flags anything that doesn't fit, so you can start without a library of defect photos. We trained three Anomalib models on good images of circuit boards, capsule...
medium_url: 'https://just-merwan.medium.com/what-is-anomaly-detection-for-visual-inspection-b6626b22573c'
canonical: ''
hero: ./assets/fig-heat-capsules.png
hero_alt: 'Twenty capsules on a tray, one of them deformed. Left: the photo. Right: PatchCore''s anomaly map, brightest exactly on the odd capsule; the cyan line is the human annotation (own render [20]; VisA image, Zou et al., CC BY 4.0 [5][6])'
---

> **TLDR**: Anomaly detection learns what a *good* part looks like and flags anything that doesn't fit, so you can start without a library of defect photos. We trained three Anomalib models on good images of circuit boards, capsules and cashews: the best separated good from bad well on two products (AUROC 0.95–0.97, on a scale where 0.5 is a coin toss and 1.0 is perfect), yet catching 95 % of the defects still meant flagging 18–28 % of the good parts on those two, and nearly all of them on capsules. Of the two models we tried on the Intel NPU, only one ran, and it is the most accurate on just one product. Decide how many false alarms your line can live with before you pick a model: that number, not the benchmark score, is the spec.

Hey there, picture a tray of twenty capsules sliding under a camera. Nineteen are fine. One is deformed, in a way nobody photographed while the model was being built. The screen lights up on exactly that capsule.

That is the promise of anomaly detection, and in 2022 I wrote an introduction to it [16]. Four years later the tools have matured, so this article is the hands-on follow-up. Three things are covered: first, what anomaly detection is and the three main ways to do it, each with an Anomalib model and its PROS and CONS; second, what happened when we ran all three on public industrial images, read the way an operator would read them; and third, what it takes to run them on an edge device, and when not to use them at all.

If some of these words are new, here is all you need:

* **Anomaly detection**: a model that learns only from normal (good) examples and gives every new image an *anomaly score*: how far it is from normal. A threshold on that score decides "good" or "flag it".
* **Anomaly map**: the same score per pixel, shown as a heat map, so you see *where* the model thinks the problem is.
* **AUROC**: a score between 0.5 (coin toss) and 1.0 (perfect) that says how well the anomaly score separates good from bad images, over all possible thresholds. Useful to compare models, useless as an operating point.
* **False alarm**: a good part flagged as bad. **Miss**: a bad part let through.
* **Pretrained features**: a network trained on millions of everyday photos turns each small patch of an image into a list of numbers (a feature vector); similar-looking patches get similar numbers. All three models below build on this.
* **OpenVINO, NPU**: Intel's toolkit to run models fast on Intel hardware, and the low-power AI accelerator built into recent Intel laptop chips.
* **FP16, INT8**: storing a model's numbers in 16-bit floats or 8-bit integers instead of 32-bit floats; smaller and faster, with a possible loss of accuracy you have to measure.

## What anomaly detection is, and what changed since 2022

A supervised defect detector needs many labelled examples of every defect type. Anomaly detection turns the problem around: it learns the normal appearance from good parts only, then scores how far a new image is from it [10]. The PatchCore authors call this the "cold-start" problem: fit a model using non-defective images only [10].

![The Anomalib logo ([Anomalib on GitHub](https://github.com/open-edge-platform/anomalib), trademark of the project, shown for identification [1])](./assets/img-anomalib.png)

The library we used is Anomalib, now under the Open Edge Platform organisation on GitHub and licensed Apache-2.0 [1]. Its documentation lists 34 image models [4]. You train with `engine.fit`, predict with `engine.predict`, and most models export to OpenVINO for Intel hardware [1]. Two recent releases matter if you upgrade: version 2.7.0 (6 October 2026) removed the legacy ONNX exporter, raised the minimum PyTorch version to 2.10.0 and made checkpoint loading default to `weights_only=True`, so some old checkpoints won't load without a one-time migration [2]; version 2.7.1 (17 November 2026) fixed data-loading and sampling edge cases and temporarily disabled the automatic MVTec downloads because the upstream links return errors [3].

## Why "good parts only" matters

Defects are rare, and the ones you will see tomorrow may not look like the ones you saw last month. Even the public dataset we used, VisA, the largest of its kind when it was released, holds 9,621 normal images against 1,200 anomalous ones over 12 objects [5].

![VisA: normal versus defect images per category. Every category has about 5 to 10 times more good images than bad ones (own chart [20]; data: VisA, CC BY 4.0 [5][6])](./assets/fig-why.png)

On a real line the ratio is usually far more extreme. The industrial surveys name it as the first reason this family of methods exists: labelled defects are scarce or absent [14][15].

## Approach 1: remember the good patches (PatchCore)

**How it works.** A network pretrained on everyday photos turns each small patch of every good image into a feature vector. PatchCore keeps a representative subset of those vectors in a *memory bank*. For a new image, each patch is compared with its nearest neighbour in the bank; a patch far from anything seen before gets a high score [10].

![PatchCore in one picture: good images → patch features → memory bank; a new patch is scored by its distance to the nearest stored patch (own diagram, based on the paper's description [10])](./assets/fig-method-patchcore.png)

**Example:** Roth et al., *Towards Total Recall in Industrial Anomaly Detection*, CVPR 2022 [10].

**PROS**

* No gradient training: it "fits" by collecting features, so a model exists in minutes.
* Strong accuracy and good maps in our test (below).
* The authors report that it matches earlier methods while using only a fraction of the normal training images [10].

**CONS**

* The memory bank grows with the data. On our 8 GB laptop GPU, the 854-image board set ran out of memory at full precision; we stored the bank in half precision (float16) to fit, for all PatchCore runs.
* Slow on small accelerators: it never compiled on the Intel NPU in our test (below).

## Approach 2: model each position (PaDiM)

**How it works.** PaDiM also uses pretrained patch features, but instead of storing them it fits one Gaussian distribution per image position: the mean and spread of what "normal" looks like at that spot. A new patch is scored by how unlikely it is under the distribution for its position [11].

![PaDiM: one Gaussian per image position, fitted on good images; a patch far from its position's distribution scores high (own diagram [11])](./assets/fig-method-padim.png)

**Example:** Defard et al., *PaDiM: a Patch Distribution Modeling Framework for Anomaly Detection and Localization*, ICPR 2020 workshops [11].

**PROS**

* The fastest to fit: 4 to 6 seconds per product in our test.
* Small and simple.

**CONS**

* It assumes the part sits in roughly the same place in every image; scattered objects, like loose capsules on a tray, break that assumption.
* The weakest of the three in our test.

## Approach 3: a student that can't copy the teacher (EfficientAD)

**How it works.** A pretrained *teacher* network describes each image. A small *student* network is trained, on good images only, to predict the teacher's description. On a defect, the student fails to predict it, and that disagreement is the anomaly score. A training penalty keeps the student from imitating the teacher on unusual inputs, and an autoencoder looks at the whole image to catch wrong combinations of normal parts [12].

![EfficientAD: teacher and student see the same image; where the student can't match the teacher, the part is anomalous (own diagram [12])](./assets/fig-method-efficientad.png)

**Example:** Batzner, Heckler, König, *EfficientAD: Accurate Visual Anomaly Detection at Millisecond-Level Latencies* [12]; the authors report about 2 ms per image on a modern GPU [12].

**PROS**

* Built for speed, and the one of our two exported models that ran on the NPU in our test.
* Tiny memory footprint at inference.

**CONS**

* Long training: 70,000 steps with a batch size of one, 1.2 to 2.5 hours per product on our GPU.
* Its training penalty uses an extra set of everyday images (Imagenette, a 1.5 GB subset of ImageNet), downloaded at training time.

## Our test: chips, capsules and cashews

**Setup.** Anomalib 2.7.1 on an RTX 4070 laptop GPU (8 GB), in a container [20]. Data: three VisA categories from three sectors: `pcb1` (electronics, a printed circuit board), `capsules` (pharma) and `cashew` (food) [5]. Every model was trained on good images only (854, 492 and 400 of them), with the owners' split; all images were resized to 256 × 256, every model's default input size. Each test set holds 90 defect images and 50 to 100 good ones.

Here is the core of what we ran, trimmed from our run script (the full scripts are in the gist [20]). The folder layout is the usual one for anomaly datasets: good images to learn from, test images of both kinds, and optional defect masks.

```python
from anomalib.data import Folder
from anomalib.deploy import CompressionType, ExportType
from anomalib.engine import Engine
from anomalib.models import Patchcore
from torchvision.transforms.v2 import Resize

data = Folder(
    name="pcb1",
    root="datasets/pcb1",
    normal_dir="train/good",        # the only images the model learns from
    abnormal_dir="test/bad",        # defects: used for testing, never for training
    normal_test_dir="test/good",
    mask_dir="ground_truth/bad",    # pixel masks, needed for the pixel-level score
    augmentations=Resize((256, 256)),
)
model = Patchcore(precision="float16")   # half-precision memory bank, to fit an 8 GB GPU
engine = Engine(accelerator="gpu", devices=1)

engine.fit(model=model, datamodule=data)  # for PatchCore, "training" = filling the memory bank
batches = engine.predict(model=model, datamodule=data, return_predictions=True)
print(batches[0].pred_score[:4])          # one anomaly score per image

engine.export(                            # OpenVINO model for CPU / iGPU / NPU
    model=model,
    export_type=ExportType.OPENVINO,
    export_root="export/pcb1",
    input_size=(256, 256),
    compression_type=CompressionType.FP16,  # CompressionType.INT8_PTQ for INT8 (needs datamodule=data)
)
```

What we changed from Anomalib's defaults, so you can judge the numbers: PatchCore's memory bank in half precision (to fit 8 GB); EfficientAD with a batch size of one (Anomalib requires it) and 70,000 training steps (the paper's setting); Anomalib's own post-processing switched off, with every metric computed from the raw scores.

A note on licences, because it decided the dataset. The VisA owners publish the data under CC BY 4.0 [6][7]. Anomalib's own VisA page says CC BY-NC-SA 4.0 [8]; we followed the owners. The classic benchmark, MVTec AD, is CC BY-NC-SA 4.0, and its page states that commercial use is not allowed [9]. The metal-parts dataset MPDD, the closest to my own sector, carries the same non-commercial licence in its owners' repository [22]. So: no MVTec and no MPDD images in this article.

**How well does the score separate good from bad?** Image AUROC per model and product [20]:

| Product (N good / defect) | PatchCore | PaDiM | EfficientAD |
| --- | --- | --- | --- |
| pcb1, electronics (100 / 90) | 0.927 | 0.806 | **0.953** |
| capsules, pharma (60 / 90) | **0.737** | 0.636 | 0.633 |
| cashew, food (50 / 90) | **0.970** | 0.852 | 0.927 |

![Image AUROC per model and product (own chart [20]; data: VisA, CC BY 4.0)](./assets/fig-auroc.png)

PatchCore is the best on average, EfficientAD wins on the circuit board, and PaDiM trails everywhere. The pixel-level scores tell a second story: they stay between 0.94 and 0.997 for every model and product, capsules included [20]. The maps point at the right place far more reliably than the single image score decides "good or bad". Capsules are hard for all three. Our reading, not something we tested further: twenty loose, glossy capsules in a different arrangement on every tray give the models a lot of "normal" variation to learn, which is exactly what PaDiM's fixed-position assumption can't handle.

The maps are where the method convinces people. On the board and the cashew, the brightest region sits on the annotated defect:

![PatchCore on a circuit board: the anomaly map peaks on the annotated defect (cyan) (own render [20]; VisA image, Zou et al., CC BY 4.0 [5][6])](./assets/fig-heat-pcb1.png)

![PatchCore on a cashew: the map concentrates around the annotated defect in the centre (own render [20]; VisA image, Zou et al., CC BY 4.0 [5][6])](./assets/fig-heat-cashew.png)

## Read it like an operator

AUROC averages over every possible threshold. A line runs at one. So the question an operator asks is: *if I want to catch 95 % of the defects, how many good parts get flagged?* [20] One caution before the table: these operating points are read off the test set itself, the best case, as if you had known the right threshold in advance. The "handful of defects" test right after it is the honest version.

| Product (N good / defect) | Model | False alarms per 1,000 good parts at 95 % of defects caught | at 99 % |
| --- | --- | --- | --- |
| pcb1 (100 / 90) | PatchCore | 250 (25 of 100) | 380 (38 of 100) |
| pcb1 (100 / 90) | EfficientAD | 280 (28 of 100) | 430 (43 of 100) |
| pcb1 (100 / 90) | PaDiM | 610 (61 of 100) | 710 (71 of 100) |
| capsules (60 / 90) | EfficientAD | 867 (52 of 60) | 1,000 (60 of 60) |
| capsules (60 / 90) | PaDiM | 883 (53 of 60) | 983 (59 of 60) |
| capsules (60 / 90) | PatchCore | 933 (56 of 60) | 983 (59 of 60) |
| cashew (50 / 90) | PatchCore | 180 (9 of 50) | 420 (21 of 50) |
| cashew (50 / 90) | EfficientAD | 480 (24 of 50) | 920 (46 of 50) |
| cashew (50 / 90) | PaDiM | 800 (40 of 50) | 840 (42 of 50) |

![False alarms per 1,000 good parts against the share of defects caught, per product and model. Dotted lines at 95 % and 99 % (own chart [20]; data: VisA, CC BY 4.0)](./assets/fig-false-alarms.png)

Even the best combinations flag roughly one good part in four to six to catch 95 % of the defects, and the price climbs steeply for the last few percent. A model with an AUROC of 0.97 (PatchCore on cashews) still stops the line for about every fifth or sixth good part at that setting. That is why the false-alarm budget has to come first. And with 50 to 100 good test images, one extra false alarm moves these rates by 10 to 20 per 1,000: read them as a range, not as a third digit.

**With a handful of defects.** In practice you rarely have *zero* bad parts; you have a few. We kept 10 defect images per product aside and set the threshold so that all 10 are caught, then measured on the test set [20]:

| Product (test N good / defect) | Model | Good parts flagged | Defects missed |
| --- | --- | --- | --- |
| pcb1 (100 / 90) | PatchCore | 17 of 100 | 15 of 90 |
| pcb1 (100 / 90) | EfficientAD | 32 of 100 | 2 of 90 |
| pcb1 (100 / 90) | PaDiM | 69 of 100 | 3 of 90 |
| capsules (60 / 90) | EfficientAD | 46 of 60 | 13 of 90 |
| capsules (60 / 90) | PatchCore | 55 of 60 | 5 of 90 |
| capsules (60 / 90) | PaDiM | 58 of 60 | 2 of 90 |
| cashew (50 / 90) | PaDiM | 23 of 50 | 10 of 90 |
| cashew (50 / 90) | PatchCore | 28 of 50 | 0 of 90 |
| cashew (50 / 90) | EfficientAD | 34 of 50 | 2 of 90 |

Ten defects are enough to place a threshold, not to place it well. Every number here comes from one run per setting, with one random split, so treat a difference of a few parts as noise: depending on the model, it lands between "flags 17 of 100 good boards" and "flags 58 of 60 good trays". Use the few bad parts you have to *set and check* the threshold, then keep collecting.

**How many good images do you need?** PatchCore on the circuit board, same test set [20]:

| Good training images | Image AUROC | False alarms per 1,000 at 95 % caught (N = 100 good) |
| --- | --- | --- |
| 10 | 0.897 | 340 |
| 50 | 0.898 | 380 |
| 854 | 0.927 | 250 |

![PatchCore on pcb1 with 10, 50 and 854 good training images (own chart [20]; data: VisA, CC BY 4.0)](./assets/fig-efficiency.png)

Ten good images already give most of the AUROC; the false alarms improve more slowly (the 50-image run even scored slightly worse than the 10-image one, which is within the noise of 100 test images). That is the practical meaning of "cold start": you can have a first model on day one, then improve it as good parts pile up.

## On the edge: laptop GPU, CPU, iGPU and NPU

We exported the two strongest models on the circuit board to OpenVINO, in FP16 and in INT8 (Anomalib's post-training quantisation, calibrated on the training images), and measured the median time per image, one image at a time, on the Intel Core Ultra 9 185H in the same machine: CPU, integrated Arc GPU and NPU [20]. We compared OpenVINO toolkits for vision models on the same box in an earlier test [17].

| Model | RTX 4070 (PyTorch) | CPU FP16 | CPU INT8 | iGPU FP16 | iGPU INT8 | NPU FP16 | NPU INT8 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PatchCore | 30.6 ms | 461.1 ms | 204.4 ms | 261.4 ms | 639.1 ms | no result | no result |
| EfficientAD | 7.3 ms | 76.6 ms | 21.2 ms | 11.8 ms | 8.3 ms | 26.8 ms | 16.3 ms |

![Median latency per image for PatchCore and EfficientAD on each device (own chart [20])](./assets/fig-latency.png)

Three things to know before you copy these numbers:

* **PatchCore did not compile on the NPU**, in either precision, within ten minutes, and the tool printed no error. Our guess, not verified: its nearest-neighbour search over a large memory bank is a poor fit for an accelerator built for network layers, while EfficientAD is a plain convolutional network. The NPU itself computes in FP16 and accepts INT8 models [19].
* **INT8 accuracy was not re-measured.** The speed-ups are real; whether the scores still separate good from bad as well after INT8 is a separate check you must do on your own data before you rely on it.
* **INT8 isn't always faster.** PatchCore in INT8 was slower than FP16 on the iGPU in our run (639 vs 261 ms).

So the trade-off on a small device is real: the model that runs well on the NPU (EfficientAD) is not the most accurate on two of our three products (PatchCore).

## Which one to pick

1. **Agree the false-alarm budget with the line first**: how many good parts per shift can be stopped and checked. That number is the spec.
2. **Start with PatchCore** if you have a GPU or a strong CPU: no training loop, best on average in our test, good maps.
3. **Pick EfficientAD** when latency or a small accelerator decides: of the two models we tried on the NPU, it was the only one that ran, at 16–27 ms per image.
4. **Keep PaDiM for quick baselines** on well-aligned parts: a model in seconds.
5. **Use your few defects to set and check the threshold**, then size a pilot on the line with the rule of three (next section) before you promise any reliability figure.

## What about "one in a million"?

A common request is a reliability figure: one failure in a million. Here is what a test like ours can and can't say about that. With zero failures in *n* independent trials, the most you can claim at 95 % confidence is a failure rate below about 3/*n*, the "rule of three" [21] (I used the same rule in the responsible-AI article [18]). Our largest good test set has 100 images, so even with zero false alarms we could only claim "below about 3 %". Backing "one in a million" takes about three million failure-free, independent parts. A public benchmark can't get there; a long trial on the line can, and it should be planned as one.

## When not to use it

These are the limits the research community reports, beyond what our own test showed:

* **Logical defects.** A missing part, a part in the wrong place, the wrong number of items: each local patch still looks normal. The MVTec LOCO benchmark was built for this case and showed that existing methods do not perform well on such logical anomalies [13]. EfficientAD's whole-image autoencoder is one answer to it [12].
* **Changing conditions.** Variability in lighting, camera angle and the environment can change how a product looks enough to trigger false alarms; robustness under these changes is listed as a core challenge [14]. Train on the conditions you will run in.
* **Parts that vary a lot by design.** If "normal" covers many shapes or arrangements, there is a lot to learn and little to separate, as the capsules showed in our test.
* **Plenty of labelled defects.** If you already have many examples of every defect type that matters, a supervised detector is the more direct tool. Anomaly detection's advantage is that it doesn't need them, and that advantage is gone [14][15].

## Key Take-Aways

After reading this article you should be able to answer for yourself, and why not explain to others, the following:

* What anomaly detection learns from (good parts only), and the three main ways to do it: a memory bank, a distribution per position, a student and a teacher.
* Why an AUROC of 0.97 can still mean one good part in five gets flagged, and why the false-alarm budget has to be set before the model is chosen.
* How to use a handful of defects: to set and check the threshold, not to train.
* Why the model that runs on an NPU may not be the most accurate one, and why INT8 accuracy needs its own check.
* When to choose something else: logical defects, unstable conditions, highly variable parts, or plenty of labelled defects.

As always to end this article, here is the "***Quote of the Article***":

> **"Being able to spot defective parts is a critical component in large-scale industrial manufacturing."** — Karsten Roth et al., *Towards Total Recall in Industrial Anomaly Detection* [10]

Spotting them is the easy half. Deciding how many good parts you're willing to stop for is the decision only your line can make.

Cheers

Merwansky

## Sources

1. Anomalib, GitHub repository (Open Edge Platform), Apache-2.0. https://github.com/open-edge-platform/anomalib
2. Anomalib, *Release Anomalib Library v2.7.0*, GitHub, 2026-10-06. https://github.com/open-edge-platform/anomalib/releases/tag/lib/v2.7.0
3. Anomalib, *Release Anomalib Library v2.7.1*, GitHub, 2026-11-17. https://github.com/open-edge-platform/anomalib/releases/tag/lib/v2.7.1
4. Anomalib documentation, *Image models*. https://anomalib.readthedocs.io/en/latest/markdown/guides/reference/models/image/index.html
5. Y. Zou, J. Jeong, L. Pemula, D. Zhang, O. Dabeer, *SPot-the-Difference Self-Supervised Pre-training for Anomaly Detection and Segmentation*, ECCV 2022 (VisA dataset). https://arxiv.org/abs/2207.14315
6. Amazon Science, *spot-diff* repository (VisA dataset licence: CC BY 4.0). https://github.com/amazon-science/spot-diff
7. Registry of Open Data on AWS, *Visual Anomaly (VisA)* (licence CC BY 4.0). https://registry.opendata.aws/visa/
8. Anomalib documentation, *VisA Data*. https://anomalib.readthedocs.io/en/latest/markdown/guides/reference/data/image/visa.html
9. MVTec, *The MVTec anomaly detection dataset (MVTec AD)*. https://www.mvtec.com/company/research/datasets/mvtec-ad
10. K. Roth, L. Pemula, J. Zepeda, B. Schölkopf, T. Brox, P. Gehler, *Towards Total Recall in Industrial Anomaly Detection*, CVPR 2022, pp. 14318–14328. https://openaccess.thecvf.com/content/CVPR2022/html/Roth_Towards_Total_Recall_in_Industrial_Anomaly_Detection_CVPR_2022_paper.html
11. T. Defard, A. Setkov, A. Loesch, R. Audigier, *PaDiM: a Patch Distribution Modeling Framework for Anomaly Detection and Localization*, ICPR 2020 International Workshops (LNCS 12664). https://arxiv.org/abs/2011.08785
12. K. Batzner, L. Heckler, R. König, *EfficientAD: Accurate Visual Anomaly Detection at Millisecond-Level Latencies*, arXiv 2303.14535. https://arxiv.org/abs/2303.14535
13. P. Bergmann, K. Batzner, M. Fauser, D. Sattlegger, C. Steger, *Beyond Dents and Scratches: Logical Constraints in Unsupervised Anomaly Detection and Localization*, IJCV 2022 (MVTec LOCO AD). https://www.mvtec.com/company/research/datasets/mvtec-loco
14. Z. Li, Y. Yan, X. Wang, Y. Ge, L. Meng, *A survey of deep learning for industrial visual anomaly detection*, Artificial Intelligence Review 58:279, 2025. https://link.springer.com/article/10.1007/s10462-025-11287-7
15. J. Liu, G. Xie, J. Wang, S. Li, C. Wang, F. Zheng, Y. Jin, *Deep Industrial Image Anomaly Detection: A Survey*, Machine Intelligence Research 21(1):104–135, 2024. https://arxiv.org/abs/2301.11514
16. *What is Anomaly Detection in Computer Vision?* https://medium.com/@just-merwan/what-is-anomaly-detection-in-computer-vision-b7745624b0e1
17. *TensorRT or OpenVINO? One Vision Model, NVIDIA and Intel Hardware, Measured*. https://just-merwan.medium.com/tensorrt-or-openvino-one-vision-model-nvidia-and-intel-hardware-measured-cb671cdf906a
18. *Responsible AI in Practice: Debugging a Vision Model for Errors, Fairness and Explainability*. https://just-merwan.medium.com/responsible-ai-in-practice-debugging-a-vision-model-for-errors-fairness-and-explainability-38eb69c2ee3c
19. OpenVINO documentation, *NPU Device*. https://docs.openvino.ai/2026/openvino-workflow/running-inference/inference-devices-and-modes/npu-device.html
20. Own experiment for this article: Anomalib 2.7.1, PyTorch 2.14.1, OpenVINO 2026.4.1 on VisA `pcb1`, `capsules`, `cashew`; scripts, split and results as a public GitHub gist: https://gist.github.com/Merwanski/6eaa598eeea9271cf9dd94874a8d05f6
21. J. A. Hanley, A. Lippman-Hand, *If nothing goes wrong, is everything all right? Interpreting zero numerators*, JAMA 249(13):1743–1745, 1983. https://pubmed.ncbi.nlm.nih.gov/6827763/
22. S. Jezek et al., *Metal Parts Defect Detection Dataset (MPDD)*, repository and licence. https://github.com/stepanje/MPDD

_Accessed 2026-11-30._
