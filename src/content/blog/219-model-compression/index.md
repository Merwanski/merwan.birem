---
title: What Is Model Compression? Pruning, Quantization and Distillation, Measured on One Model
subtitle: We shrank a ResNet-50 sixteen-fold for a laptop CPU and kept almost all of its accuracy, and found out which tricks don't help
date: '2026-12-19'
article_no: 216
category: AI & Computer Vision
pillar: toolbox
tags:
- model-compression
- quantization
- pruning
- edge-ai
- deep-learning
summary: Model compression makes a trained network smaller and faster so it fits the device it has to run on. On one ResNet-50 and one task, removing half of its channels and storing the rest in 8 bits made the file 16 times s...
medium_url: 'https://just-merwan.medium.com/what-is-model-compression-pruning-quantization-and-distillation-measured-on-one-model-8e9ff2071825'
canonical: ''
hero: ./assets/fig-three-methods.png
hero_alt: 'Three ways to shrink a model: pruning removes weights or whole channels, quantization stores each weight in 8 bits instead of 32, distillation trains a small model to copy a big one (own figure)'
---

> **TLDR**: Model compression makes a trained network smaller and faster so it fits the device it has to run on. On one ResNet-50 and one task, removing half of its channels and storing the rest in 8 bits made the file 16 times smaller (90 MB → 5.7 MB) and one image 10 times faster on a laptop CPU (15.8 → 1.5 ms), for half a point of accuracy (98.4 → 97.9 %). Zeroing half the weights changed neither size nor speed, and distillation gave no gain, because a plain small model was already as good as the big one. Measure a small model first: you may not need to compress the big one at all.

Hey there, picture a model that works. It runs on your desk GPU, the accuracy is fine, the demo went well. Then the deployment question arrives: the box on the line, on the drone or in the customer's cabinet has no big GPU, a few gigabytes of storage and a CPU that also has other jobs to do.

That is where model compression comes in. In this article three things are covered: what the three families of compression actually do, what each one bought us when we applied it to the same model, and which one to try first.

## What is model compression?

Model compression is the set of techniques that make a trained neural network smaller, faster or both, while keeping its accuracy as close as possible to the original. The classic paper on the topic, *Deep Compression* by Han, Mao and Dally, combined pruning, quantization and Huffman coding and reported networks 35 to 49 times smaller with no loss of accuracy on ImageNet [1].

Three families do most of the work in practice:

* **Pruning** removes parts of the network: single weights, or whole channels and filters.
* **Quantization** stores and computes weights (and activations) with fewer bits, typically 8-bit integers instead of 32-bit floats [3].
* **Distillation** trains a smaller *student* network to imitate a large *teacher* [2].

In an earlier benchmark article we already ran one of them, INT8 quantization, on TensorRT and OpenVINO [8]. This time we compare all three on the same model and the same data.

## Why it matters

A model on a device is limited by three budgets at once: storage (does it fit?), memory (does it load?) and compute (does it answer in time?). A ResNet-50 file is about 90 MB in 32-bit floats and needs about 4.1 billion multiply-accumulates (one multiplication plus one addition, the basic step of a neural network) per 224 × 224 image in our measurement [9]. On a GPU that is nothing; on a CPU it is where the time goes: 15.8 ms per image for the full model on our laptop CPU, against 1.5 ms after compression (below) [9].

Compression is also cheaper than the alternative. A bigger device costs money on every installation; compressing the model is a one-off job (each training run below took one to five minutes on a laptop GPU [9]).

## Our test

**Setup.** One task: EuroSAT, 27,000 Sentinel-2 satellite tiles of 10 land-use classes (forest, river, industrial, highway, and so on), released under the MIT licence [7]. Split 70/10/20 per class, so every number below is measured on the same 5,400 test images. The baseline is a ResNet-50 with ImageNet weights from torchvision [10], fine-tuned for 5 epochs: **98.39 %** test accuracy, 23.5 million parameters, 90 MB. Training on an RTX 4070 laptop GPU; CPU timing with OpenVINO 2026.4 on the Intel Core Ultra 9 185H of the same machine, batch 1, median of 200 runs [9].

**How to read the differences.** With 5,400 test images and accuracy near 98 %, differences under about 0.4 points are within the noise of a single run [9]. Every setting was run once.

## Family 1: Pruning

**How it works.** Pruning starts from the trained model and removes what contributes least. There are two very different kinds:

* **Unstructured pruning** sets individual weights to zero, usually the smallest ones. PyTorch does it with a mask over the weight tensor [6].
* **Structured pruning** removes whole channels or filters, so the layers themselves get narrower. The hard part is that removing an output channel in one layer forces you to remove the matching input in every layer that reads it; the DepGraph algorithm in the Torch-Pruning library (MIT licence) works out those dependencies automatically [4].

**What we found.** We tried both at 50 %:

| Setting | Accuracy | File | CPU latency |
| --- | --- | --- | --- |
| ResNet-50, original | 98.39 % | 90 MB | 15.8 ms |
| Half the weights set to zero (unstructured) | 98.43 % | 90 MB | — (same network) |
| Half the channels removed (structured), fine-tuned | 97.94 % | 23 MB | 5.0 ms |

The unstructured version kept its accuracy, and that is the trap: the file is exactly as big as before, and it runs exactly as fast on our GPU (3.4 vs 2.7 ms, i.e. no gain [9]). The zeros are still stored as 32-bit numbers and still multiplied. Compressed with zip, the file drops to 51 MB, which only helps for the download. A real speed-up from scattered zeros needs hardware or kernels built for sparse maths.

The structured version is a different network: 5.9 million parameters instead of 23.5 million, 1.1 instead of 4.1 billion multiply-accumulates, four times smaller and three times faster on the CPU. One detail surprised us: straight after the cut, before any retraining, it scored **11 %**, no better than guessing one of ten classes. Five epochs of fine-tuning brought it back to 97.9 % [9]. Structured pruning is not a button; it is a cut followed by a short retraining.

* **PROS:** structured pruning gives a smaller *and* faster model on any hardware; no special runtime needed.
* **CONS:** needs retraining (and the training data); unstructured pruning looks good on paper and changes nothing on a normal CPU or GPU.

## Family 2: Quantization

**How it works.** A trained network stores each weight as a 32-bit float. Quantization maps them to 8-bit integers with a scale factor per tensor or per channel, and runs the maths in integer arithmetic, which integer-capable hardware can do more efficiently than floating point [3]. *Post-training* quantization needs no retraining at all, only a small calibration set to measure the range of the activations: Intel's NNCF library (Apache-2.0) asks for about 300 samples [5].

**What we found.** INT8 post-training quantization with NNCF, calibrated on 300 training images:

| Model | FP32 accuracy | INT8 accuracy | File FP32 → INT8 | CPU FP32 → INT8 |
| --- | --- | --- | --- | --- |
| ResNet-50 | 98.39 % | 98.02 % | 90 → 23 MB | 15.8 → 5.0 ms |
| ResNet-50, channels removed | 97.94 % | 97.87 % | 23 → 5.7 MB | 5.0 → 1.5 ms |
| ResNet-18 (distilled, below) | 98.41 % | 98.35 % | 43 → 11 MB | 7.1 → 1.8 ms |

Four times smaller and three to four times faster every time, for at most 0.37 points, which is at the edge of this test set's noise [9]. No retraining, a few minutes on a laptop.

* **PROS:** the best effort-to-gain ratio of the three; no training data beyond a few hundred images; supported by every major runtime.
* **CONS:** accuracy can drop more on harder tasks or unusual layers, so always measure it on your own test set; in our earlier benchmark one TensorRT version refused to build an INT8 model at all [8].

## Family 3: Distillation

**How it works.** Hinton, Vinyals and Dean proposed training a small model on the *soft* outputs of a big one: instead of only the correct label, the student also learns how confident the teacher was about every other class, which carries more information per image [2]. We used the usual recipe: a temperature of 4 to soften the teacher's outputs and a 70/30 mix of teacher loss and label loss.

**What we found.**

| Model | Accuracy | Parameters | CPU latency (FP32) |
| --- | --- | --- | --- |
| ResNet-50 teacher | 98.39 % | 23.5 M | 15.8 ms |
| ResNet-18, trained on the labels alone | 98.48 % | 11.2 M | same network as below |
| ResNet-18, distilled from the ResNet-50 | 98.41 % | 11.2 M | 7.1 ms |

The distilled student is no better than the student trained alone, and both match the teacher [9]. Distillation has nothing to transfer when the small model already gets as close to perfect as the big one. On this task, the cheapest "compression" was to fine-tune a smaller architecture in the first place.

That does not make distillation useless. It earns its keep when there *is* a gap between the big and the small model, for example on harder tasks with many fine-grained classes. But it is the most expensive of the three (you train two networks), so test whether the gap exists before you pay for it.

* **PROS:** produces a genuinely smaller architecture; can recover accuracy the small model can't reach alone.
* **CONS:** two trainings and a teacher to keep; no gain when the small model is already good enough, as here.

## Combining them

The techniques stack. Our smallest model was the structured-pruned ResNet-50 quantized to INT8: **5.7 MB instead of 90 MB, 1.5 ms instead of 15.8 ms per image on the laptop CPU, 97.87 % instead of 98.39 %** [9]. The distilled ResNet-18 in INT8 was a close second at 11 MB and 1.8 ms, with slightly higher accuracy (98.35 %).

![Test accuracy against file size for every setting; the band marks the noise of the test set (own figure)](./assets/fig-tradeoff.png)

![Median CPU latency per image for every setting, with accuracy (own figure)](./assets/fig-latency.png)

Here is the core of what we ran, trimmed from our run script. `model`, `train` and `calibration_images` stand for your fine-tuned network, your training loop and a few hundred of your training images:

```python
import nncf, openvino as ov, torch, torch.nn.functional as F
import torch_pruning as tp

# 1. Structured pruning: remove 50 % of the channels, keep the classifier, then fine-tune
example = torch.randn(1, 3, 224, 224)
pruner = tp.pruner.MagnitudePruner(model, example, importance=tp.importance.MagnitudeImportance(p=1),
                                   pruning_ratio=0.5, ignored_layers=[model.fc])
pruner.step()                      # the network is now narrower; accuracy drops to ~chance until fine-tuned
train(model, epochs=5)             # your usual training loop

# 2. Post-training INT8: convert to OpenVINO, calibrate on ~300 training images
fp32 = ov.convert_model(model.eval(), example_input=example)
int8 = nncf.quantize(fp32, nncf.Dataset(calibration_images), subset_size=300)
ov.save_model(int8, "model_int8.xml")

# 3. Distillation loss (student vs teacher), temperature T, mix alpha
def kd_loss(student_logits, teacher_logits, labels, T=4.0, alpha=0.7):
    soft = F.kl_div(F.log_softmax(student_logits / T, 1), F.softmax(teacher_logits / T, 1),
                    reduction="batchmean") * T * T
    return alpha * soft + (1 - alpha) * F.cross_entropy(student_logits, labels)
```

`pruning_ratio=0.5` removes half the channels of every layer it touches; `ignored_layers=[model.fc]` keeps the 10 outputs; `subset_size=300` is the calibration size NNCF recommends [5]; `T` softens the teacher's probabilities so the student sees more than the top class [2].

## Which one to pick

1. **Measure a smaller architecture first.** Fine-tune a ResNet-18 (or the small version of whatever you use) on the same data. If it matches the big one, as here, you may be done.
2. **Then quantize to INT8.** It is the cheapest step: no retraining, four times smaller, three to four times faster on a CPU in our test. Check the accuracy on your own test set.
3. **Then structured pruning, if you still need more.** It needs retraining and the training data, and it stacks with INT8.
4. **Distillation when there is a gap** between big and small model that matters to you.
5. **Skip unstructured pruning** unless your hardware and runtime speed up sparse maths; on a normal CPU or GPU it changes nothing but the zip size.

## Limits of this test

* **An easy task.** EuroSAT at 98 % leaves little room; on a harder task the accuracy cost of every method will be larger, and distillation more likely to help.
* **One run per setting, one split.** Differences under about 0.4 points are noise [9].
* **One CPU.** Latency is the Core Ultra 9 185H with OpenVINO; a Jetson, a phone or an NPU will rank the variants differently. Batch size 1 only.
* **One recipe per method.** Other pruning criteria, quantization-aware training or longer distillation might do better.

## Key Take-Aways

* Model compression = pruning, quantization, distillation; they stack.
* INT8 post-training quantization gave 4× smaller and 3–4× faster for at most 0.4 points, with no retraining.
* Structured pruning plus INT8 gave 16× smaller and 10× faster for half a point, but only after retraining: straight after the cut the model was at chance.
* Zeroing weights (unstructured pruning) changed neither file size nor speed on normal hardware.
* Distillation only helps if the small model is worse than the big one; here it wasn't, so measure that first.

Cheers,
Merwansky

*If this helped, follow me for more on computer vision, edge AI and what it takes to ship them.*

## Sources

1. S. Han, H. Mao and W. J. Dally, "Deep Compression: Compressing Deep Neural Networks with Pruning, Trained Quantization and Huffman Coding", ICLR 2016. https://arxiv.org/abs/1510.00149
2. G. Hinton, O. Vinyals and J. Dean, "Distilling the Knowledge in a Neural Network", 2015. https://arxiv.org/abs/1503.02531
3. B. Jacob et al., "Quantization and Training of Neural Networks for Efficient Integer-Arithmetic-Only Inference", 2017. https://arxiv.org/abs/1712.05877
4. G. Fang, X. Ma, M. Song, M. B. Mi and X. Wang, "DepGraph: Towards Any Structural Pruning", CVPR 2023, https://arxiv.org/abs/2301.12900; Torch-Pruning (MIT): https://github.com/VainF/Torch-Pruning
5. NNCF, Neural Network Compression Framework (Apache-2.0), post-training quantization with ~300 calibration samples. https://github.com/openvinotoolkit/nncf
6. PyTorch, "Pruning Tutorial" (`torch.nn.utils.prune`, masks, `global_unstructured`). https://docs.pytorch.org/tutorials/intermediate/pruning_tutorial.html
7. P. Helber, B. Bischke, A. Dengel and D. Borth, "EuroSAT: A Novel Dataset and Deep Learning Benchmark for Land Use and Land Cover Classification", IEEE JSTARS, 2019; data (MIT licence): https://github.com/phelber/EuroSAT, https://zenodo.org/record/7711810
8. TensorRT or OpenVINO? One Vision Model, NVIDIA and Intel Hardware, Measured. https://just-merwan.medium.com/tensorrt-or-openvino-one-vision-model-nvidia-and-intel-hardware-measured-cb671cdf906a
9. Own experiment for this article (EuroSAT RGB, ResNet-50/18, Torch-Pruning 1.6.0, NNCF 3.4.0, OpenVINO 2026.4.1, PyTorch 2.14.1; RTX 4070 Laptop GPU, Core Ultra 9 185H), one run per setting, December 2026.
10. torchvision, ResNet-50 / ResNet-18 pretrained weights (IMAGENET1K_V2 / IMAGENET1K_V1; ResNet-50 page lists 4.09 GFLOPS). https://docs.pytorch.org/vision/stable/models/generated/torchvision.models.resnet50.html
