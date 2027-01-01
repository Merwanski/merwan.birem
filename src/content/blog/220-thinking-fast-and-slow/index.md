---
title: 'Thinking, Fast and Slow: You Answered an Easier Question'
subtitle: '“Book’s Resume” series: what Daniel Kahneman''s book teaches engineers about their own judgment, and which parts have not aged well'
date: '2027-01-01'
article_no: 220
category: Book Resume
pillar: growth
tags:
- book-summary
- decision-making
- cognitive-bias
- engineering-leadership
- critical-thinking
summary: Your mind has a fast part that answers immediately and a slow part that is supposed to check, but the slow part is lazy. When a question is hard, the fast part often answers an easier one, and you don't notice the swa...
medium_url: 'https://just-merwan.medium.com/thinking-fast-and-slow-you-answered-an-easier-question-94296d0eb339'
canonical: ''
hero: ./assets/cover.png
hero_alt: Two rods of exactly the same length. The fins make the lower one look longer, and knowing it doesn't help (own render of the Müller-Lyer illusion, which the book uses in chapter 1)
---

> **TLDR**: Your mind has a fast part that answers immediately and a slow part that is supposed to check, but the slow part is lazy. When a question is hard, the fast part often answers an easier one, and you don't notice the swap. You can't switch it off. You can learn where it goes wrong (estimates, first impressions, risk, sunk costs) and put a small procedure there. Some of the experiments in the book did not survive later replications, so this article says which chapters to read with care.

Hey, book readers and lovers… and also curious ones. Look at the two rods in the picture above. Which one is longer?

The lower one, obviously. Except that they are the same length. Take a ruler if you like. Now look again: you *know* they are equal, and the lower one still looks longer.

That small annoyance is the whole book in one picture. ***Thinking, Fast and Slow*** by Daniel Kahneman [1] argues that your judgment has illusions too, that they feel just as real, and that knowing about them does not make them go away. I finished it in October 2024 and marked more than 300 passages on my Kobo. This article is built from those highlights [2]: the book in 3 sentences, the ideas grouped for people who build things, what later research says about the experiments, and a short list of habits to borrow.

## 🚀 The Book in 3 Sentences

1. Your thinking runs on two modes: System 1 is fast, automatic and always on; System 2 is slow, takes effort, and accepts most of what System 1 suggests [1, ch. 1].
2. System 1 builds the best story it can from whatever information is at hand, and your confidence follows how well the story hangs together, not how much evidence is behind it [1, ch. 7].
3. You can't retrain System 1 much, but you can recognise the situations where it fails and use a procedure there instead: a checklist, a base rate, an outside view, a second framing [1, ch. 21, 23, 34, Conclusions].

![The whole book on one page (own diagram, after [1])](./assets/visuals/mindmap-wide.png)

## 🎨 Impressions

5 stars, because it was an eye-opener. The book points to something that is obvious once it is stated, and yet we have never really thought about it, nor learned it in school.

## 🤔 Who Should Read It?

Anyone who estimates, reviews, hires, or decides with incomplete information. In engineering that covers project leads, architects, people who sit in design reviews, and anyone who has to judge whether a model or a robot is ready to leave the lab.

It is a long book (around 500 pages). If you only have a weekend, start with Part 1 for the two systems and Part 3 on overconfidence. If you decide about budgets or risk, add Part 4. Read chapters 3 and 4 with the section "What has not aged well" next to you.

## ☘️ How the Book Changed Me

I started to pause and reflect more, and to ask myself which of the two systems was triggered first. To be honest, I think I stopped doing that a few months ago. Writing this article reminded me of it, and I will come back to it.

## ✍️ My Top 3 Quotes

1. "[…] we can be blind to the obvious, and we are also blind to our blindness." [1, ch. 1]
2. "A reliable way to make people believe in falsehoods is frequent repetition, because familiarity is not easily distinguished from truth." [1, ch. 5]
3. "Nothing in life is as important as you think it is when you are thinking about it." [1, ch. 38]

## 📒 Key Ideas

![Reading slowly is System 2 work (photo by Oleg Zarevennyi on Unsplash)](./assets/photo-reading.jpg)

### 1. A fast system, and a lazy one that should check it

System 1 reads faces, finishes sentences, drives on an empty road. System 2 fills in tax forms and compares two washing machines. Both are active whenever you are awake, but System 2 idles in "a comfortable low-effort mode" [1, ch. 1] and mostly signs off what System 1 hands over.

Kahneman's favourite test is a small puzzle. A bat and a ball cost $1.10 together, and the bat costs one dollar more than the ball. How much is the ball? [1, ch. 3] If "10 cents" came to mind, that was System 1. The ball costs 5 cents (0.05 + 1.05 = 1.10). The interesting part is not the wrong answer but the missing check, which would have taken a few seconds.

The book is fair to System 1. It is behind a lot of our errors, "but it is also the origin of most of what we do right" [1, Conclusions]. You could not cross a street without it.

### 2. The swap: answering an easier question

When a question is hard and no answer comes quickly, System 1 finds a related question that is easier and answers that one. Kahneman calls it *substitution* [1, ch. 9]. The swap is silent. You feel that you have answered the question you were asked.

![Asked versus answered: engineering questions and the easier question that can replace them (own diagram with illustrative examples, after the idea of substitution in [1, ch. 9])](./assets/fig-swap.png)

The questions in the figure are illustrations, not examples from the book, but one of them may sound familiar. "Is this model ready for production?" is hard: it needs a test set that looks like production, failure cases, and an idea of what a mistake costs. "Did the demo look good?" is easy. If nobody says out loud which of the two is being answered, the meeting ends with the wrong decision and a good feeling.

### 3. What you see is all there is

![What you see is all there is, and the road goes on (photo by Tomas Hudolin on Unsplash)](./assets/photo-fog.jpg)

Kahneman has an ugly abbreviation for the engine behind this: WYSIATI, "what you see is all there is" [1, ch. 7]. System 1 doesn't flag missing information. It works with what is there. "It is the consistency of the information that matters for a good story, not its completeness" [1, ch. 7]. In one experiment, people who heard only one side of a case were *more* confident than people who heard both [1, ch. 7].

Two consequences are worth remembering in a review:

* **Halo effect.** If you like one thing about a person or a design, you tend to like the rest, including the parts you have not looked at [1, ch. 7].
* **Detail sounds like truth.** Kahneman warns forecasters that "adding detail to scenarios makes them more persuasive, but less likely to come true" [1, ch. 15]. A roadmap with twelve precise milestones feels safer than one with three. It has more ways to fail.

The fix in the book is simple: before a group discusses an issue, everybody writes down their position in a few lines [1, ch. 7]. Otherwise the first and loudest voices pull the others behind them, and five opinions become one.

### 4. Numbers that pull, and numbers we skip

We like causes and stories, and we are poor at statistics. Four traps from my highlights:

* **Anchoring.** Any number on the table pulls the estimate towards it, even a random one [1, ch. 11]. If a negotiation starts with an absurd figure, the advice is not to counter it but to refuse to continue with that number on the table [1, ch. 11]. The same goes for "I guess two weeks?" at the start of a planning meeting.
* **Availability.** We judge how frequent something is by how easily examples come to mind, and news and emotions decide what comes to mind [1, ch. 12–13].
* **Ignored base rates.** With details about one individual case, people forget the statistics of the group the case belongs to [1, ch. 14, 23].
* **Regression to the mean.** An extreme result is usually followed by a more ordinary one, with no cause at all [1, ch. 17]. After a terrible week a team tends to improve whether you shouted or not, so shouting looks effective. In machine learning terms: the best of fifty training runs will, on average, look a little worse on new data.

Kahneman puts the role of luck in two lines [1, ch. 17]:

> success = talent + luck
>
> great success = a little more talent + a lot of luck

### 5. When can you trust your gut?

Chapter 22 comes out of a collaboration with Gary Klein, who studies how firefighters and other professionals make good decisions in seconds. He and Kahneman started from opposite sides and agreed on the conditions [1, ch. 22]. Intuition is recognition: the situation gives a cue, the cue calls up something from memory. So it can only be good if there was something stable to learn, and a chance to learn it.

![Two questions before you trust an intuition: is the environment regular, and did the person get enough practice with fast feedback? (own diagram, after [1, ch. 21–23])](./assets/fig-gut.png)

The rule to remember: "intuition cannot be trusted in the absence of stable regularities in the environment" [1, ch. 22]. A technician who has listened to the same type of gearbox for years, and is told each time what was really broken, passes both tests. A forecast of the market for a product that doesn't exist yet passes neither. And don't use confidence as evidence: it tells you the story is coherent, not that it is true [1, ch. 20, 22].

Where intuition fails the test, simple rules do surprisingly well, because they are consistent [1, ch. 21–22]. The book's hiring recipe is a good example: choose about six independent traits, write factual questions for each, score each from 1 to 5, and do that before you form an overall view [1, ch. 21].

### 6. The outside view, or why projects run late

![Rail projects: the plan always looks this straight (photo by Jake Weirick on Unsplash)](./assets/photo-rails.jpg)

When we plan, we look at our own case: our team, our plan, our good reasons. Kahneman calls this the inside view. The outside view asks a colder question: how did projects like this one end for other people? [1, ch. 23]

The example I marked is about rail projects. Planners overestimated the number of passengers by 106 % on average, and costs overran by 45 %. The evidence kept piling up, and the experts did not rely on it any more than before [1, ch. 23].

The habit is cheap: before you estimate from the inside, find three to five comparable projects, write down how long they really took, and start from there. Then adjust for what is special about yours, less than you would like to.

### 7. Losses weigh more than gains

Part 4 is the work behind the Nobel Prize that Kahneman received in 2002, done with Amos Tversky, who had died in 1996 [1, Introduction]. Its core: we judge outcomes as gains or losses from a reference point, not as absolute states, and losses loom larger than gains [1, ch. 26]. Much of daily project life follows from that:

* **Status quo.** The disadvantages of a change feel bigger than its advantages, so we stay where we are [1, ch. 27].
* **Goals are reference points.** Missing a target hurts more than beating it pleases [1, ch. 28].
* **Sunk costs.** We keep investing in a losing project because closing it means admitting the loss. Boards sometimes replace a CEO for this reason: the new one is not necessarily better, but doesn't carry the old mental accounts [1, ch. 32].
* **Framing.** A 90 % survival rate reassures; a 10 % mortality rate, the same fact, does not [1, ch. 7, 34]. "The model is right 98 % of the time" and "it makes 20 mistakes per 1,000 parts" work the same way. Show both.

### 8. Two selves

![The remembering self keeps the album (photo by Laura Fuhrman on Unsplash)](./assets/photo-album.jpg)

The last part leaves projects behind. There is an *experiencing self* that lives the moment and a *remembering self* that keeps the story and takes the decisions [1, ch. 35]. The remembering self is a poor accountant: it mostly ignores how long something lasted and judges by the peak and the end [1, ch. 35]. "Tastes and decisions are shaped by memories, and the memories can be wrong" [1, ch. 35].

It also explains why a new car, a new title or a new house changes daily happiness less than we expect: after a while we stop thinking about it [1, ch. 38].

## ⚠️ What Has Not Aged Well

![Old experiments deserve a second look (photo by Philippe BONTEMPS on Unsplash)](./assets/photo-microscope.jpg)

The book came out in 2011. Since then psychology has repeated many of its classic experiments with larger samples, and not all of them held. Several of these passages are among my own highlights, so this section corrects them too.

| In the book | What came later |
| --- | --- |
| **Priming** (ch. 4): people who read words about old age walk more slowly | A 2012 replication with automatic timing found no effect; it showed up only when the experimenters *expected* slow walking [3] |
| **Willpower runs out** (ch. 3, "ego depletion") | 23 labs and 2,141 participants in 2016: an effect close to zero (d = 0.04, confidence interval includes zero) [4] |
| **The marshmallow test** (ch. 3): children who wait do better later | A 2018 replication: the link was half the original size, and shrank by two thirds once family background and early ability were taken into account [5]. A later analysis of the same data was less negative [6], so the debate is open |
| **Hungry judges** (ch. 3): tired and hungry judges tend to deny parole | A 2016 simulation shows that the way cases are scheduled can explain a good part of the pattern [7] |

Kahneman's own reaction belongs in the summary. In 2017, answering a blog post that took the priming chapter apart, he wrote: "What the blog gets absolutely right is that I placed too much faith in underpowered studies" [8]. The author of the chapter on trusting small samples [1, ch. 10] had done exactly that, and he said so in public.

Other parts stand firmly. A 2020 study with 4,098 people in 19 countries repeated the main experiment behind prospect theory and reported a 90 % replication rate, with some effects weaker than in 1979 [9]. Anchoring also came out strongly in a project that repeated 13 classic effects across many labs [10]. So the reading rule is: trust Part 4 and anchoring, and handle priming and willpower with care.

## 🧰 Five Habits to Borrow

You can't retrain System 1; even Kahneman says his own intuition stayed as prone to overconfidence as before he studied it [1, Conclusions]. What you can change is the procedure around it.

1. **Name the question.** Before a decision, write the question on the board. At the end, ask: is that the question we answered? [1, ch. 9]
2. **Write first, talk second.** Two lines per person before the discussion starts [1, ch. 7].
3. **Start with the outside view.** Three comparable projects and their real durations, then your own estimate [1, ch. 23].
4. **Score, then judge.** A few independent criteria, scored one at a time, overall impression last. The book does it for hiring [1, ch. 21]; choosing a supplier or a model has the same structure.
5. **Say it the other way round.** Turn the success rate into a failure rate, the gain into a loss, and see if you still agree with yourself [1, ch. 34].

![Five habits before you decide, on one card to keep (own diagram, after [1, ch. 1, 7, 9, 21, 23, 34])](./assets/fig-habits.png)

Don't do this for every email. Keep it for decisions where the stakes are high, which is also the book's advice [1, ch. 1].

## Key Take-Aways

After reading this article you should be able to answer for yourself, and why not explain to others, the following:

* What System 1 and System 2 are, and why the second one rarely checks the first.
* What substitution is, and how to catch your team answering an easier question.
* When an expert's intuition deserves trust: a regular environment, plus practice with fast feedback.
* Why the outside view gives better estimates than your own plan.
* Which famous experiments in the book did not hold up, and which did.

As always to end this article, here is the "***Quote of the Article***":

> **"The premise of this book is that it is easier to recognize other people's mistakes than our own."** — Daniel Kahneman [1, ch. 1]

So lend your colleagues your eyes, and borrow theirs. In your next review, ask one person to do nothing but check which question is being answered.

Cheers

Merwansky

---

## Sources

1. Daniel Kahneman, *Thinking, Fast and Slow*, Farrar, Straus and Giroux, New York, 2011 (paperback 2013, ISBN 978-0-374-53355-7). https://academic.macmillan.com/academictrade/9780374533557/thinkingfastandslow (cited by chapter; e-book pages differ per device)
2. My own Kobo highlights of [1], exported December 2026.
3. S. Doyen, O. Klein, C.-L. Pichon, A. Cleeremans, *Behavioral Priming: It's All in the Mind, but Whose Mind?*, PLoS ONE 7(1): e29081, 2012. https://doi.org/10.1371/journal.pone.0029081
4. M. S. Hagger, N. L. D. Chatzisarantis et al., *A Multilab Preregistered Replication of the Ego-Depletion Effect*, Perspectives on Psychological Science 11(4), 546–573, 2016. https://doi.org/10.1177/1745691616652873
5. T. W. Watts, G. J. Duncan, H. Quan, *Revisiting the Marshmallow Test: A Conceptual Replication Investigating Links Between Early Delay of Gratification and Later Outcomes*, Psychological Science 29(7), 1159–1177, 2018. https://doi.org/10.1177/0956797618761661
6. L. E. Michaelson, Y. Munakata, *Same Data Set, Different Conclusions: Preschool Delay of Gratification Predicts Later Behavioral Outcomes in a Preregistered Study*, Psychological Science 31(2), 193–201, 2020. https://doi.org/10.1177/0956797619896270
7. A. Glöckner, *The irrational hungry judge effect revisited: Simulations reveal that the magnitude of the effect is overestimated*, Judgment and Decision Making 11(6), 601–610, 2016. https://dlab.sauder.ubc.ca/sjdm/journal/16/16823/jdm16823.html
8. A. McCook, *"I placed too much faith in underpowered studies:" Nobel Prize winner admits mistakes*, Retraction Watch, 20 February 2017. https://retractionwatch.com/2017/02/20/placed-much-faith-underpowered-studies-nobel-prize-winner-admits-mistakes/
9. *Global Study Confirms Influential Theory Behind Loss Aversion*, Columbia University Mailman School of Public Health, 2020, on K. Ruggeri et al., *Replicating patterns of prospect theory for decision under risk*, Nature Human Behaviour, 2020. https://www.publichealth.columbia.edu/public-health-now/news/global-study-confirms-influential-theory-behind-loss-aversion
10. R. A. Klein et al., *Investigating Variation in Replicability: A "Many Labs" Replication Project*, Social Psychology, 2014. https://doi.org/10.1027/1864-9335/a000178

_Accessed 2026-12-31._

**Photos**, all free to use under the [Unsplash License](https://unsplash.com/license): [reading](https://unsplash.com/photos/person-reading-book-by-desk-lamp-TislfTYCUVQ) by [Oleg Zarevennyi](https://unsplash.com/@olegolegoleg), [foggy road](https://unsplash.com/photos/a-foggy-road-with-trees-on-both-sides-FrPAfdyANj8) by [Tomas Hudolin](https://unsplash.com/@tomashudolin), [rails](https://unsplash.com/photos/brown-train-rail-under-blue-sky-during-daytime-krsmsfjjGgg) by [Jake Weirick](https://unsplash.com/@weirick), [photo album](https://unsplash.com/photos/person-opening-photo-album-displaying-grayscale-photos-73OJLcahQHg) by [Laura Fuhrman](https://unsplash.com/@lauracathleen), [microscope](https://unsplash.com/photos/antique-microscope-and-wooden-box-on-a-table-CzrgXZEhg_M) by [Philippe BONTEMPS](https://unsplash.com/@philippeb).
