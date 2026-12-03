---
title: What Changed for AI Builders in November 2026?
subtitle: Five releases that matter if you run vision models or agents on your own hardware, and what to do about each one
date: '2026-11-29'
article_no: 214
category: AI & Computer Vision
pillar: ai-systems
tags:
- ai-news
- edge-ai
- computer-vision
- local-ai
- ai-agents
summary: November was a maintenance month, and that is why it matters if you run AI on your own hardware. JetPack 5 got its final release and Ollama dropped it a few weeks later, so a Jetson still on JetPack 5 should pin Ollam...
medium_url: https://just-merwan.medium.com/what-changed-for-ai-builders-in-november-2026-d441a831d1a4
canonical: ''
hero: ./assets/hero.jpg
hero_alt: An edge AI computer and a machine vision camera on a lab bench (image generated locally with FLUX.1 schnell)
---

> **TLDR**: November was a maintenance month, and that is why it matters if you run AI on your own hardware. JetPack 5 got its final release and Ollama dropped it a few weeks later, so a Jetson still on JetPack 5 should pin Ollama and plan the reflash. Ultralytics improved TensorRT INT8 exports and tiling, OpenCV 5.1 removed its classic DNN engine and gave the new one a CUDA backend, and PyTorch 2.15 dropped Python 3.10 while ExecuTorch reached microcontrollers. MCP, the protocol behind most agent tool connections, moved to a fixed six-month release cycle with a feature freeze in December.

Hey there, picture this. You open the release notes of a tool you pinned months ago, scroll past the model news, and find one plain line: "remove jetpack5 support" [2]. Nothing broke today. But the next time you update, your edge box falls off the supported list.

That is the kind of news this monthly edition is about. Not funding rounds, not the biggest model of the week, but the changes that decide what you can still run on the hardware you own. In February 2024 I wrote a "top 5 AI news of the week" [17]; this is the same idea with one filter: **does this change what I can run on my own box (a Jetson, a laptop GPU, a CPU or NPU), or how I build agents?**

In this article five things are covered, one per release: what shipped and when, what it changes for you, and what to do. At the end you will find a one-table summary and the one I would act on first.

If some of these names are new, here is all you need:

* **Jetson / JetPack**: NVIDIA's small computers for AI at the edge, and the software stack (Linux, CUDA, drivers) they run.
* **Ollama**: a tool that downloads and runs language models on your own machine.
* **TensorRT, INT8**: NVIDIA's engine that makes a trained model run fast; INT8 stores the numbers in 8 bits, faster and smaller, but the accuracy can drop.
* **Tiling**: cutting a large image into smaller pieces so small objects become big enough for the detector.
* **MCP (Model Context Protocol)**: the standard way for an AI assistant or agent to connect to tools and data.
* **ExecuTorch, Cortex-M**: PyTorch's runtime for phones and small devices, and a family of low-power microcontroller chips.

## 1. JetPack 5 reached end of life, and Ollama followed

**What shipped.** On 30 October 2026 NVIDIA released JetPack 5.1.8 with Jetson Linux R35.7 and called it the final release of the JetPack 5 series [1]. For Jetson AGX Orin, Orin NX and Orin Nano, NVIDIA now recommends JetPack 7.2.1 [1]. Existing applications keep working, but JetPack 5 devices will no longer get critical updates [1].

Three and a half weeks later, Ollama 0.40.18 (24 November) bumped its llama.cpp backend and, in the same pull request, removed JetPack 5 support [2][3]. The release notes don't say more than that one line, so the safe reading is: 0.40.17 is the last Ollama release that still carried JetPack 5 builds.

**What it changes for you.** If you run local models on an Orin that still has JetPack 5, an `ollama pull`-and-update habit will break your box sooner or later.

**What to do.**

* Pin the Ollama image tag (for example `ollama/ollama:0.40.17` or older) instead of `latest`, so a routine update can't remove GPU support.
* Plan the move to JetPack 7.2.1. It is a reflash, not an update: schedule the downtime, back up your data, models and container volumes first, and follow the flashing instructions NVIDIA links from the announcement [1].
* Jetsons in production, such as the crack-detection and logistics projects where TensorRT on Jetson went into my own work [7], are exactly the boxes that should not quietly fall off security updates. If one stays on JetPack 5, write that down as a decision, not a default.
* After the reflash, rebuild your TensorRT engines and re-run your accuracy checks: the CUDA and TensorRT versions change with JetPack.

[![A Jetson AGX Orin developer kit: the kind of board that now needs a JetPack decision. Click for NVIDIA's JetPack 5 end-of-life announcement (photo: Auledas, CC BY 4.0, Wikimedia Commons)](./assets/img1-jetson.jpg)](https://forums.developer.nvidia.com/t/announcing-end-of-life-for-nvidia-jetpack-5-with-the-release-of-jetpack-5-1-8/387451)

## 2. Ultralytics: more accurate TensorRT INT8 and more flexible tiling

**What shipped.** Ultralytics 8.4.217 (23 November) changed how TensorRT 11 INT8 exports are calibrated: ModelOpt's `entropy` method replaces `max` [5]. With 128 calibration images, accuracy improved on every model they tested, by up to 0.9 mAP50-95 points for detection, 1.9 for oriented boxes, 20 for segmentation and 30 for pose [5]. The same release lets training, validation and prediction use rectangular tiles with a configurable overlap [5].

**What it changes for you.** INT8 is where speed is cheap and accuracy is not guaranteed. In our TensorRT vs OpenVINO benchmark, INT8 was the one place where the numbers really moved, and we measured it instead of assuming it [7]. A better default calibration narrows that gap, mostly for pose and segmentation, much less for plain detection. Tiling is the classic fix for small objects in large images, the weak group our responsible-AI article found (small objects: 60 % recall against 94 % for large ones) [8]; drone surveys like the 77 photos in our Gaussian Splatting test are the typical case [18].

**What to do.**

* Re-export INT8 models with the new version and re-measure accuracy on your own validation set; the gains above are Ultralytics' numbers on their models, not yours.
* For large frames (aerial, inspection, high-resolution line cameras), try rectangular tiles that match the image's aspect ratio, with overlap so objects on tile borders aren't cut.
* The INT8 change is for TensorRT 11 exports [5]; check which TensorRT version your device has before expecting it.

[![Ultralytics logo. Click for the v8.4.217 release notes (logo: Ultralytics)](./assets/img2-ultralytics.png)](https://github.com/ultralytics/ultralytics/releases/tag/v8.4.217)

## 3. OpenCV 5.1: one DNN engine, now with CUDA

**What shipped.** OpenCV 5.1.0 was released on 6 November 2026 [9]. The headline is in the DNN module: the classic engine is removed and the new engine is the only one, now with a CUDA backend (per-operation executors, CUDA Graph replay) and optional cuDNN JIT support [10]. ONNX conformance went up to 83.9 % of the ONNX backend scoreboard, and the TFLite importer runs more models on the new engine, YOLO included [10]. Feature matching gets `cv::XFeat`, a learned detector and descriptor, and a DISK variant for the LightGlue matcher; the calib module accepts float64 points in `calibrateCamera` and exposes hand-eye calibration to Python [10].

**What it changes for you.** Code that asks for an engine by name breaks on upgrade: `ENGINE_CLASSIC` and `ENGINE_NEW` are gone, and `readNet*()` now takes `ENGINE_AUTO`, `ENGINE_OPENCV` or `ENGINE_ORT` [10]. On the other side, GPU inference through `cv::dnn` now runs on the new engine, so a model the old engine refused may load, and run on CUDA. Calibration settings are the quieter trap: numeric fisheye flags saved by 4.x are rejected with an error, and `CALIB_DISABLE_SCHUR_COMPLEMENT` has a new value [10]; our calibration article ran on 4.x [12].

**What to do.**

* Before upgrading, search your code for `ENGINE_CLASSIC` and `ENGINE_NEW` and switch to `ENGINE_AUTO`.
* Re-test the ONNX and TFLite models the old engine refused, on CPU and on CUDA, and compare the speed with what you use today (TensorRT, OpenVINO) before switching.
* If you store calibration flags as numbers or use fisheye models, re-run one calibration on 5.1 before trusting the old settings.
* If you calibrate a camera on a robot arm from Python, `calibrateHandEye` is now available there [10].

[![OpenCV logo. Click for the OpenCV 5.1.0 change log and migration notes (logo: OpenCV, public domain, Wikimedia Commons)](./assets/img3-opencv.png)](https://github.com/opencv/opencv/wiki/OpenCV-Change-Logs)

## 4. PyTorch 2.15 drops Python 3.10, ExecuTorch goes down to microcontrollers

**What shipped.** PyTorch 2.15.0 went generally available on 28 October 2026 [13]; the November newsletter collects what came with it [14]. Two things matter for small hardware. First, 2.15 drops Python 3.10 support [14]. Second, ExecuTorch, PyTorch's on-device runtime, has a Cortex-M backend with a core runtime under 20 KiB of flash; in the authors' tests four MLPerf Tiny models each ran in 21.5 ms or less on a single 400 MHz Cortex-M55 core [14].

**What it changes for you.** Older containers and images based on Python 3.10 won't get PyTorch 2.15; our own responsible-AI run used a Python 3.10 container, so it would need a newer base image to upgrade. On the other side of the scale, the same toolchain that trains your model can now deploy small models to microcontroller-class sensors, without switching to a separate framework.

**What to do.**

* Before upgrading, check the Python version in your base images and CI.
* If you have a sensor node with a Cortex-M class chip, ExecuTorch is now worth a test for small classifiers; start from the ExecuTorch documentation on the PyTorch site [14].

[![PyTorch logo. Click for the PyTorch November 2026 newsletter (logo: PyTorch, BSD, Wikimedia Commons)](./assets/img4-pytorch.png)](https://pytorch.org/newsletter/november-2026/)

## 5. MCP moves to a fixed six-month release cycle

**What shipped.** On 11 November the Model Context Protocol maintainers announced a regular release cycle: a new specification every six months, generally on the last Tuesday of March and September, with the next one, `2027-03-30`, targeted for 30 March 2027 [16]. Before each release there is a soft freeze 2.5 months out (no new features), Tier 1 SDK betas 1.5 months out, and a hard freeze a month out; a proposal that isn't ready moves to the next release instead of delaying the spec [16].

**What it changes for you.** Nothing breaks: existing clients and servers need no changes, and versions stay dated [16]. What changes is planning. If you build MCP servers for your own tools (a lab database, a test bench, an n8n flow), you now know when to test: the SDK betas, around mid-February for the March release by our count from the post's offsets, are the window to find bugs while they can still be fixed [16].

**What to do.**

* Put the soft freeze (about mid-December) and the beta window in your calendar if you want a feature in the March spec.
* When the betas land, run them against the servers you already have, before the hard freeze.

[![How MCP connects: a host runs one MCP client per server, each over its own transport. Click for the release-cycle announcement (diagram: MCP developers, MIT, Wikimedia Commons)](./assets/img5-mcp.png)](https://blog.modelcontextprotocol.io/posts/mcp-release-cycle/)

## The month in one table

| Release | Date | Runs on | Licence | Do this |
| --- | --- | --- | --- | --- |
| JetPack 5.1.8 (final) + Ollama 0.40.18 drops JetPack 5 | 30 Oct / 24 Nov | Jetson | NVIDIA / MIT [4] | Pin Ollama, plan the reflash to JetPack 7.2.1 |
| Ultralytics 8.4.217 | 23 Nov | GPU, Jetson (TensorRT 11), CPU | AGPL-3.0 or Enterprise [6] | Re-export INT8 and re-measure; try rectangular tiles |
| OpenCV 5.1.0 | 6 Nov | CPU, NVIDIA GPU (CUDA backend) | Apache 2.0 [11] | Replace `ENGINE_CLASSIC`/`ENGINE_NEW`; re-test ONNX models on CPU and CUDA |
| PyTorch 2.15 + ExecuTorch Cortex-M | 28 Oct | GPU to microcontroller | BSD-style [15] | Check Python ≥ 3.11 in images; test ExecuTorch on small sensors |
| MCP six-month release cycle | 11 Nov | wherever your agent runs | open spec | Note the December soft freeze and the February betas |

## What I'd act on first

The JetPack 5 item. It is the only one on the list that can take a working box off support without you changing anything, and it hits devices that are deployed and easy to forget. With no more security fixes and no more Ollama builds for JetPack 5, the reflash stops being an "only if it blocks something" task: if you have such a box, give it a date.

## Key Take-Aways

After reading this article you should be able to answer for yourself, and why not explain to others, the following:

* Why a Jetson on JetPack 5 should pin its Ollama version now, and what the move to JetPack 7.2.1 involves.
* Why a better INT8 default still needs your own accuracy check, and when tiling helps.
* What breaks in OpenCV 5.1's DNN module, and what it now runs on the GPU.
* Which base images PyTorch 2.15 leaves behind, and what ExecuTorch now reaches.
* When to test MCP SDK betas if you build your own servers.

As always to end this article, here is the "***Quote of the Article***":

> **"Release early. Release often. And listen to your customers."** — Eric S. Raymond, *The Cathedral and the Bazaar*

Every project in this list releases often. The listening part is yours: read the one line in the release notes that touches your hardware, before the update does it for you.

Cheers

Merwansky

---

## Sources

1. NVIDIA Developer Forums, *Announcing End of Life for NVIDIA JetPack 5 with the release of JetPack 5.1.8*, 2026-10-30. https://forums.developer.nvidia.com/t/announcing-end-of-life-for-nvidia-jetpack-5-with-the-release-of-jetpack-5-1-8/387451
2. Ollama, *Release v0.40.18*, GitHub, 2026-11-24. https://github.com/ollama/ollama/releases/tag/v0.40.18
3. Ollama, *llama.cpp: version bump b12651 + remove jetpack5 support*, pull request #19865, merged 2026-11-24. https://github.com/ollama/ollama/pull/19865
4. Ollama repository (MIT license), GitHub. https://github.com/ollama/ollama
5. Ultralytics, *Ultralytics YOLO v8.4.217* (release archive of the GitHub release), Zenodo, 2026-11-23. https://zenodo.org/records/24480322
6. Ultralytics, *Licensing*. https://www.ultralytics.com/license
7. *TensorRT or OpenVINO? One Vision Model, NVIDIA and Intel Hardware, Measured*. https://just-merwan.medium.com/tensorrt-or-openvino-one-vision-model-nvidia-and-intel-hardware-measured-cb671cdf906a
8. *Responsible AI in Practice: Debugging a Vision Model for Errors, Fairness and Explainability*. https://just-merwan.medium.com/responsible-ai-in-practice-debugging-a-vision-model-for-errors-fairness-and-explainability-38eb69c2ee3c
9. OpenCV, *Release 5.1.0*, GitHub, 2026-11-06. https://github.com/opencv/opencv/releases/tag/5.1.0
10. OpenCV, *OpenCV Change Logs*, section version:5.1.0 and its migration notes, GitHub wiki, accessed 2026-11-28. https://github.com/opencv/opencv/wiki/OpenCV-Change-Logs
11. OpenCV, *License*. https://opencv.org/license/
12. *What Is Camera Calibration? Intrinsics, Extrinsics and the Photos That Make or Break It*. https://just-merwan.medium.com/what-is-camera-calibration-intrinsics-extrinsics-and-the-photos-that-make-or-break-it-39d96dfe36f9
13. PyTorch Developer Mailing List, *PyTorch 2.15.0 General Availability*, 2026-10-28. https://dev-discuss.pytorch.org/c/release-announcements/27
14. PyTorch Foundation, *November 2026 newsletter*, 2026-11-17. https://pytorch.org/newsletter/november-2026/
15. PyTorch repository (BSD-style license), GitHub. https://github.com/pytorch/pytorch
16. D. Delimarsky, D. Soria Parra, *A More Predictable Release Cycle for MCP*, Model Context Protocol blog, 2026-11-11. https://blog.modelcontextprotocol.io/posts/mcp-release-cycle/
17. *The Top 5 AI News Stories of the Week: A Deep Dive into the Latest Innovations*. https://medium.com/@just-merwan/the-top-5-ai-news-stories-of-the-week-a-deep-dive-into-the-latest-innovations-f674d5321450
18. *What Is Gaussian Splatting? From Drone Photos to a 3D Scene*. https://just-merwan.medium.com/what-is-gaussian-splatting-from-drone-photos-to-a-3d-scene-4906075351e6

_Accessed 2026-11-26._
