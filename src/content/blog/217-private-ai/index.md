---
title: 'How to Run Private AI on Your Own Box: Dictation, Web Search and a Coding Agent, Tested'
subtitle: 'faster-whisper, SearXNG and OpenCode with local Qwen3 and Qwen4 models on a laptop GPU and a Jetson: what works offline, how fast, and where it still fails'
date: '2026-12-31'
article_no: 217
category: AI & Computer Vision
pillar: ai-systems
tags:
- local-llm
- privacy
- speech-recognition
- ai-agents
- self-hosted
summary: 'Three everyday AI tools can run on your own hardware today, and we measured how well. Local dictation is solved for clean speech: faster-whisper transcribed speech with about 4 % of words wrong, faster than real time ...'
medium_url: 'https://just-merwan.medium.com/how-to-run-private-ai-on-your-own-box-dictation-web-search-and-a-coding-agent-tested-837df5a5c8f1'
canonical: ''
hero: ./assets/cover.png
hero_alt: 'A small AI computer sealed under a glass bell jar: the model stays at home (AI-generated image, FLUX.1 schnell)'
---

> **TLDR**: Three everyday AI tools can run on your own hardware today, and we measured how well. Local dictation is solved for clean speech: faster-whisper transcribed speech with about 4 % of words wrong, faster than real time even on a laptop CPU. Private web search with SearXNG and a local model turned confident wrong answers into "I don't know" or right ones, but a wrong answer can still come with a citation, so the links need a click. A local coding agent (OpenCode) with Qwen3 8B or 14B solved 2 of 4 small tasks, failing in the agent loop (stopping early, talking instead of editing); the newer Qwen4-35B-A3B solved both of its tasks, even running on the Jetson's CPU. And the cloud agents everyone talks about (Claude Code, Codex, Skydive) are the same idea with the model somewhere else; local still wins when the data can't leave or there is no network.

Hey there, picture yourself dictating notes after a design review: customer name, unreleased product, a defect rate nobody outside the room should hear. The dictation app sends every word to someone else's server. So does the chatbot you then ask to summarise it, and the coding assistant you use to script the follow-up.

For a lot of engineering work that is fine. For some of it, it isn't. In my Jetson article I already ran local language models for this studio [8], and in another I showed how to keep a cloud coding assistant in a Docker sandbox [9]. This article is the next step: can the *assistants themselves* run at home, and how good are they?

In this article three things are covered: local dictation, private web search, and an offline coding agent, each tested on the same two machines with the numbers and the failures.

I haven't used Qwen3 or Qwen4 on an industrial case yet. My tests so far were local, on my laptop: checking performance and running small tasks.

## What "private" means here

Everything runs on two machines on my home network, in containers, with nothing installed on the hosts:

* a mini-PC with an **RTX 4070 laptop GPU (8 GB) and an Intel Core Ultra 9 185H**, which runs the tools;
* a **Jetson AGX Orin 64 GB**, which serves the language models with Ollama (MIT licence, OpenAI-compatible API) [6]: Qwen3 8B and 14B [7], and Qwen4-35B-A3B, a mixture-of-experts model with 35B parameters of which 3B are active per token [12]; all three released under Apache-2.0.

![Three AI tools on two machines at home: dictation, search and a coding agent on a laptop-GPU box, the language model on a Jetson; only search queries leave the network (own figure)](./assets/fig-private-box.png)

After the one-time model download, audio, code and questions to the model never leave the network. The one exception is web search: the search engine has to receive the query. More on that below.

## Tool 1: Local dictation with faster-whisper

**How it works.** OpenAI's Whisper models turn speech into text. faster-whisper (MIT) re-implements them on the CTranslate2 inference engine and claims up to 4 times the speed of the original for the same accuracy, on GPU or CPU, with optional 8-bit weights [1]. My earlier Whisper tutorial [10] used the original package; this is the faster route.

**Our test.** 100 sentences from LibriSpeech test-clean, read audiobook speech under CC BY 4.0 [2]: 12.3 minutes in total. Two models (`small` and `large-v3-turbo`), each on the GPU in 16-bit and on the CPU in 8-bit. We counted the share of words wrong (word error rate) after lower-casing and removing punctuation, and the processing time per minute of audio [11].

![Seconds of processing per minute of speech and share of words wrong, for two Whisper models on GPU and CPU (own figure)](./assets/fig-dictation.png)

| Model | Device | Words wrong | Seconds per minute of speech |
| --- | --- | --- | --- |
| small | GPU (FP16) | 4.6 % | 2.2 |
| small | CPU (INT8) | 4.6 % | 8.3 |
| large-v3-turbo | GPU (FP16) | 4.0 % | 3.7 |
| large-v3-turbo | CPU (INT8) | 4.2 % | 29.8 |

Every setting runs faster than real time, the laptop CPU included. The bigger model makes slightly fewer mistakes, 0.4 to 0.6 points fewer words wrong; on 100 sentences that is a small difference [11]. The typical error is a rare name: "Britannula" came out as "Britain-Ula".

* **PROS:** about 4 % of words wrong on clean speech; runs on a CPU; no audio leaves the machine.
* **CONS:** clean read speech is the easy case; meetings with cross-talk, accents and jargon will do worse (not tested here); you still need a small app around it for push-to-talk.

## Tool 2: Private web search with SearXNG and a local model

**How it works.** SearXNG (AGPL-3.0) is a self-hosted *metasearch* engine: it sends your query to several search engines, merges the results and returns them, and states that users are "neither tracked nor profiled" [3]. The engines still see the query, but not your cookies, account or search history. We put a local model on top: it reads the top five results and answers with numbered citations.

**Our test.** Five questions whose answers we had checked by hand for earlier articles (a dataset licence, a Python version, a release number, an EU AI Act date, another dataset licence), asked to two local models, Qwen3 14B and Qwen4-35B-A3B: once on their own, once with the same SearXNG results (run on 21 December) [11]. Greedy decoding (temperature 0) so the answers repeat; the Qwen team recommends sampling, so this is a conservative setting [7].

| Question | Qwen3 14B alone | Qwen4 alone | Qwen3 14B with search | Qwen4 with search |
| --- | --- | --- | --- | --- |
| Licence of the VisA dataset | right | unsure, wrong guess | right, cited | wrong, cited an old docs page |
| Python version of JetPack 5 | right | right | right, cited | right, cited |
| Latest Anomalib release | wrong (an old version, "knowledge cutoff July 2024") | "not sure", check PyPI | "not in the results" | "not in the results" |
| EU AI Act high-risk date after the Digital Omnibus | wrong ("2025") | "not confident" | right (2 December 2027), cited | right, cited the European Commission |
| Licence of the EuroSAT dataset | wrong | unsure, wrong guess | "not in the results" | "not in the results" |

![The Qwen4 search run: alone, the model says it is not confident about the AI Act date; with SearXNG results it gives 2 December 2027 and cites the European Commission (own capture of the run output)](./assets/run-qwen4-search.png)

Alone, Qwen3 14B never said "I don't know": three confident wrong answers, the same pattern as in a first run on 5 December. Qwen4 flagged every answer it was unsure of: one right, two "not sure", two guesses it called guesses. With search the two were close. Qwen3 14B got three right and said "not in the results" twice; Qwen4 got two right, two "not in the results", and one wrong answer that quoted its source faithfully: an old Anomalib documentation page gives VisA a non-commercial licence, while the owners' own licence file says CC BY 4.0. In the 5 December run, with that day's results, Qwen3 14B made the opposite mistake: a wrong EuroSAT licence citing a page that did not say that. Searching for the VisA licence also returned visa.com, and the first hit for the EuroSAT licence in a test query was the licence of *Eurostat*, a different organisation: the search side is as much a source of error as the model [11].

* **PROS:** answers about recent events become possible; the "I don't know" rate goes up, which is what you want; your identity stays home.
* **CONS:** five questions is an anecdote, not a benchmark; the citation does not guarantee the claim, so click it; the queries themselves still leave your network.

## Tool 3: An offline coding agent with OpenCode

**How it works.** OpenCode (MIT; the project formerly at `sst/opencode`) is a terminal coding agent: it reads files, edits them and runs commands in a loop until the task is done [4]. It can use any OpenAI-compatible endpoint, including a local Ollama server [5]. I ran it in a container, the same sandbox habit as in my earlier article [9].

**Our test.** Two small Python tasks with failing tests: implement a `slugify` function from a stub (4 tests), and find a bug in a CSV summing function (3 tests). Each model got one prompt per task, no help, up to 15 minutes. Pass means all tests green afterwards [11].

| Task | Qwen3 8B | Qwen3 14B | Qwen4-35B-A3B (CPU) |
| --- | --- | --- | --- |
| Implement `slugify` (4 tests) | **passed**, 7.3 min | failed: read the tests, then stopped without editing | **passed**, 7.2 min |
| Fix the CSV bug (3 tests) | failed: explained a fix in chat, never applied it | **passed**, 4.6 min | **passed**, 4.7 min |

Qwen3 got two out of four, and its failures are the interesting part. Both happened before any code was tested: the models failed at being *agents*. The 14B model read the test file and ended its turn. The 8B model wrote a fix in the chat ("Run the tests again to confirm…") instead of calling the edit tool, and its suggested fix also missed the empty-cell case. In its successful `slugify` run, the same model hit an edit error ("Could not find oldString") along the way and recovered [11].

Qwen4 passed both, and it ran the whole loop itself: read the code and the tests, wrote the file, ran pytest, and when `python` was not found it tried `python3` [11]. Its CSV fix also handles the empty cell.

![Qwen4 in OpenCode: reads slug.py and the tests, writes the file, runs pytest, recovers from "python: command not found" with python3, 4 tests passed (own capture of the run output)](./assets/run-qwen4-agent.png)

Two catches. Qwen4 needs Ollama 0.40.21 or newer, and the current release no longer ships the GPU libraries for our Jetson's JetPack 5, so Qwen4 ran on the Jetson's CPU; the minutes above are CPU minutes, about the same as Qwen3 on the GPU [11]. And its first attempt failed in 20 seconds: a CPU-only Ollama server defaults to a 4,096-token context, too short for OpenCode's instructions; at 32,768 tokens it worked. With one run per task this ranks nothing; it shows where to look: the read-edit-test loop, and a context window long enough for the agent.

* **PROS:** your code never leaves the machine; small, well-tested tasks can work; free to run all day.
* **CONS:** toy tasks, one run each; minutes per task on a Jetson; you have to watch it, so it saves typing, not attention.

## What about Claude Code, Codex and Skydive? (checked 21 December 2026)

You may be asking: why bother with a slow local agent when the big ones ship every week? Fair question, because the pace is real. Claude Code's changelog lists nine versions between 10 and 18 December alone, and since 16 December it runs up to 64 subagents at once [13]. On 14 December OpenAI launched Skydive, an agent in the ChatGPT desktop app that sees your screen, listens to you and clicks and types across your apps [14].

**How they compare to what we tested.** Claude Code, Codex and OpenCode are all *harnesses*: the loop that reads files, edits them and runs the tests, the same read-edit-test loop our local models dropped out of. The big difference is where the model runs. Claude Code and Codex normally call the provider's models in the cloud, and Skydive sends what is on your screen to them [14]. In our setup the model sits on a Jetson in the house.

That line is getting blurry. Codex runs against a local Ollama or LM Studio server when you pass `--oss` [15], and since Ollama v0.14 (January 2026) its server speaks the Anthropic Messages API, so Claude Code can drive a local model too; Ollama recommends at least a 32K-token context [16], the same lesson as our 4,096-token failure. So the question is less "which tool?" and more "which model, and where does it run?".

**Why would anyone still go local?**

* **Data that may not leave.** Customer names, unreleased designs, defect rates, source code under an NDA. A screen agent sees *everything* on the screen, not just the file you meant to share.
* **No network.** A factory floor, a test track, a drone in the field: an agent that needs the cloud stops where the Wi-Fi stops.
* **Control.** A local model only changes when you pull a new one, so a script that worked last month works the same way today. Our runs repeat at temperature 0.
* **No meter.** Once the box is paid for, a run costs electricity, not a subscription tier.

**Why you might not.** The cloud agents run far bigger models, faster, with long context and a polished workflow; for a large refactor on code that may leave the building, that is the better tool. We did not measure them here. A sensible split: one harness, a local model for the sensitive repository, a cloud model for the rest.

## Which one to set up first

1. **Dictation, today.** It is the most mature of the three: accurate on clean speech, fast even on a CPU.
2. **Private search, as a starting point, not an oracle.** Use it for "what's new" questions and always click the cited link.
3. **The coding agent, for small, test-covered chores.** Give it tests, check the diff, and expect to restart it.

## Limits of this test

* **Small samples.** 100 sentences, 5 questions, 6 agent runs. The dictation numbers are solid; the other two are anecdotes that show *how* things fail.
* **Clean audio.** LibriSpeech is read speech; real meetings are harder.
* **Three models, one runtime.** Qwen4-35B-A3B (released 3 December 2026 [12]) ran on the Jetson's CPU only, because the Ollama version it needs no longer supports JetPack 5 GPUs; on a newer JetPack or a desktop GPU it should run faster. We did not test Qwen3 32B or other agent tools.

## Key Take-Aways

* Local dictation is solved for clean speech: about 4 % of words wrong, faster than real time even on a laptop CPU.
* A local model plus SearXNG traded confident wrong answers for "I don't know" or right ones; Qwen4 hedges even without search. A citation is not proof: click it and check who wrote the page.
* A local coding agent with Qwen3 solved 2 of 4 small tasks, failing in the agent loop (stopping, talking instead of editing); Qwen4-35B-A3B solved both, on a CPU, once the context was long enough.
* Claude Code, Codex and Skydive are the same agent loop with the model in the cloud; Codex and Claude Code can now drive a local model too. Go local when the data can't leave, there is no network, or you want the model to stay the same.
* Start with dictation, add private search, keep the coding agent for small tasks with tests.

Cheers,
Merwansky

*If this helped, follow me for more on AI systems, edge hardware and what it takes to ship them.*

## Sources

1. faster-whisper (SYSTRAN, MIT), "up to 4 times faster than openai/whisper for the same accuracy", GPU and CPU, 8-bit quantization; v1.2.1. https://github.com/SYSTRAN/faster-whisper
2. V. Panayotov, G. Chen, D. Povey and S. Khudanpur, "LibriSpeech: an ASR corpus based on public domain audio books", ICASSP 2015; data CC BY 4.0. https://www.openslr.org/12
3. SearXNG (AGPL-3.0), "Users are neither tracked nor profiled". https://github.com/searxng/searxng
4. OpenCode (MIT), terminal coding agent; npm `@opencode/cli`, v2.4.5 in our test (v2.6.6 current on 2026-12-21). https://github.com/anomalyco/opencode
5. OpenCode documentation, providers (Ollama, OpenAI-compatible endpoints). https://opencode.ai/docs/providers/
6. Ollama (MIT), local model server with an OpenAI-compatible API; v0.40.2 in our test (v0.40.25 current on 2026-12-21). https://github.com/ollama/ollama
7. Qwen team, Qwen3-14B model card (Apache-2.0; thinking and non-thinking modes, recommended sampling). https://huggingface.co/Qwen/Qwen3-14B
8. I Built My Content Studio on a Jetson: n8n, Playwright and Local LLMs in 40 Minutes. https://just-merwan.medium.com/i-built-my-content-studio-on-a-jetson-n8n-playwright-and-local-llms-in-40-minutes-bdb5dde543c3
9. Run AI Code Assistants Safely: The Docker Sandbox Security Method for Claude, Cursor & More. https://medium.com/@just-merwan/run-ai-code-assistants-safely-the-docker-sandbox-security-method-for-claude-cursor-more-cdefa0f7f09b
10. How to Use AI to Transcribe Audio to Text Using the Whisper Tool. https://medium.com/@just-merwan/how-to-use-ai-to-transcribe-audio-to-text-using-the-whisper-tool-5c6a1afdf6d0
11. Own experiment for this article (faster-whisper 1.2.1, SearXNG image of 2026-12-04, OpenCode 2.4.5, Ollama 0.40.2 with Qwen3 8B/14B; re-run 2026-12-21 with Ollama 0.40.25 and Qwen4-35B-A3B on the CPU, SearXNG image of 2026-12-20, Qwen3 14B search as a same-day control); scripts, tasks and results as a public GitHub gist: https://gist.github.com/Merwanski/356e25a0fbf992fa61ff724a1067dc4a
12. Qwen team, Qwen4-35B-A3B model card (Apache-2.0; 35B parameters, 3B activated; released 2026-12-03). https://huggingface.co/Qwen/Qwen4-35B-A3B
13. Claude Code changelog, versions 2.1.345 (10 December 2026) to 2.1.353 (18 December 2026); v2.1.349: subagent limit 20 → 64. https://code.claude.com/docs/en/changelog
14. CNBC, "OpenAI rolls out Skydive, lets users control computer by talking to it", 14 December 2026. https://www.cnbc.com/2026/12/14/openai-rolls-out-skydive-lets-users-control-computer-by-talking-to-it.html
15. OpenAI, Codex advanced configuration: "Codex can run against a local 'open source' provider such as Ollama or LM Studio when you pass `--oss`". https://learn.chatgpt.com/docs/config-file/config-advanced
16. Ollama blog, "Claude Code with Anthropic API compatibility", 16 January 2026 (v0.14.0+, at least 32K tokens context recommended). https://ollama.com/blog/claude
