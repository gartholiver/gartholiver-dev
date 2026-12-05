---
type: essay
title: What a year of shipping with AI taught me
date: 2026-11-28
description: Less magic than the demos, more useful than the sceptics think. Notes from twelve months of building with AI in the loop.
tags: [ai, software]
---

A year ago I started building with an AI assistant open next to my editor. I expected a faster way to type. What I got was a different way to work, with its own habits, its own failure modes and a few surprises I did not see coming. This is a plain-language account of what held up, what did not, and what I would tell a friend who is just starting.

## The demos lie, a little

Every demo of AI-assisted building follows the same arc. Someone types a sentence, a working app appears, and the audience gasps. I have seen it dozens of times, and I have also tried to reproduce it on real projects, with real users, real deadlines and real mess. The honest summary is that the demo is true and also misleading. The first eighty percent really does arrive at astonishing speed. The last twenty percent takes about as long as it always did.

That last stretch is where all the judgment lives. Does this handle an empty list? What happens when two people click at once? Will the next person to touch this code understand it? An assistant can help with each of these questions, but it will not raise them unless you do. It answers what you ask, confidently, and it is happy to build the wrong thing very quickly if you describe the wrong thing clearly.

So the first lesson of the year was about expectations. Treat the assistant like a fast, well-read colleague who has never seen your project before. Brilliant on general knowledge, eager to please, and entirely dependent on the context you hand over. When I stopped expecting magic and started expecting a good first draft, my frustration dropped and my output went up.

There is a quieter lesson hiding in here too. Speed changes what is worth doing. Tasks that used to sit on my list for months, like tidying a config, writing the boring test, or renaming a confusing concept across forty files, became cheap enough to just do. The result is a codebase that is a little cleaner than it would have been, not because I became more disciplined, but because discipline got cheaper.

Cost is the other thing nobody mentions in the demos. Not money, though that adds up, but attention. Every response is something to read, judge and either accept or send back, and reading is tiring in a way that typing is not. On days when I tried to do everything through the assistant, I finished with a strange kind of fatigue, as if I had spent eight hours editing someone else's work. Which, in fairness, I had. I now work in shorter bursts, step away between them, and save the demanding review for the morning, when I am sharp enough to notice what is off.

## What the work actually looks like now

My days changed shape more than my output did. I spend less time typing and more time reading, deciding and describing. A typical session starts with me writing a few paragraphs about what I want, including what I do not want. Then I read what comes back, line by line, the way you would review a colleague's pull request. Then I push back, ask why it chose one approach over another, and send it away to try again.

Reading turned out to be the real skill. It is easy to accept a change because it looks plausible and the tests pass. It is harder to ask whether the tests are testing the right thing. I now treat any suggestion I cannot explain in one sentence as unfinished. If I cannot say what a block of code is for, it does not go in, no matter how neatly it was written.

A few habits made the biggest difference:

- Write down the goal and the constraints before asking for anything.
- Ask for a plan first, and read it before any code appears.
- Keep each request small enough that I can review the result in a few minutes.
- Run the code myself, every time, instead of trusting a summary of what it does.
- Commit often, so a bad turn is one command away from being undone.

None of these are clever. Most of them are what a careful engineer would do anyway. The assistant just makes the cost of skipping them visible much faster, because it can produce a thousand lines of subtly wrong code before lunch.

Pairing this way also made me a better explainer. To get a good answer, I have to describe the problem precisely, and describing it precisely often reveals the answer before I press send. Plenty of times I have typed out a long, careful question, realised halfway through what was wrong, and deleted it. The old rubber duck on the desk has been replaced by something that occasionally talks back, but the benefit is the same.

I also learned to write instructions the way I would write them for a new teammate. Short, specific, with an example. Something like the snippet below, which is the kind of standing instruction I keep close at hand:

```ts title="prompt.ts"
export const systemPrompt = 'You are a careful reviewer. Point out bugs, not style.';
```

A single line like that, repeated across sessions, quietly shaped a lot of the feedback I got. Telling the assistant what kind of help I wanted mattered more than almost any technical trick. When I asked for a review of style, I got a lecture on naming. When I asked for bugs, I got a short, useful list.

## Where it goes wrong

The failures follow patterns, and once you know the patterns they get easier to catch. The most common one is the confident invention. Ask about a library function that does not exist and you may well be handed a perfectly formatted example of calling it. The code looks right, the explanation sounds right, and only running it reveals the problem. This is why I keep the official documentation open, for example [the Astro docs](https://docs.astro.build/), and check anything that matters against the source rather than against my assistant's memory.

The second pattern is drift. In a long conversation, early decisions quietly fade. A naming convention agreed in the first hour gets ignored in the third. A constraint I stated once, like "no new dependencies", is forgotten after a dozen exchanges. I now restate the important rules whenever I start a new chunk of work, and I keep them in a short file the assistant reads at the start of every session.

The third pattern is subtler: agreeable mistakes. If I propose a flawed approach, the assistant will often help me build it, politely, without mentioning that there is a simpler way. Early on, I mistook that politeness for validation. Now I explicitly ask for objections. "What is the strongest argument against doing it this way?" is one of the most valuable questions I ask, and the answers have saved me from several expensive detours.

> The tool is very good at answering the question you asked. It is much less good at telling you that you asked the wrong one.

That sentence sits on a sticky note above my desk. It is not a complaint, because a good human colleague is not always going to catch that either. It is a reminder that responsibility for the direction of the work does not move. I can hand over typing, searching and a surprising amount of thinking, but I cannot hand over ownership of the result. If something I shipped is wrong, it is wrong because I accepted it.

Security deserves its own mention. Generated code can quietly include habits you would never knowingly adopt: secrets pasted into examples, permissive settings left switched on, input trusted when it should be checked. I read anything that touches authentication, payments or personal data twice, and I never paste real credentials into a chat window, however convenient it would be.

It also helps to be kind to your future self. I leave short comments explaining why a decision was made, not just what the code does, because the assistant's output often looks equally confident whether the reasoning behind it was sound or shaky. Six months from now, the why is what I will need. The what, I can always read.

Teams add another layer. When one person works this way, the main risk is their own carelessness. When a whole team does, the risk is that nobody quite knows who understands which part of the system. We agreed on a simple rule: whoever merges a change must be able to explain it to the rest of the group without notes. It sounds strict, and it slows us down slightly, but it has kept our shared understanding intact, and it makes the assistant's help feel like a boost to the team instead of a replacement for thinking.

## What I would tell a friend

If you are curious about building with AI but nervous about where to start, here is the advice I wish I had a year ago. Start with something small that you care about and that cannot hurt anyone if it breaks. A personal tool, a little website, a script that renames your photos. The stakes are low, the feedback is quick, and you will learn the rhythm of working this way without a deadline breathing down your neck.

Do not skip learning the basics. This is the claim I feel most strongly about. The people who get the most from these tools are the ones who already understand what good looks like, because they can tell when the assistant has gone astray. If you are new to programming, use the assistant as a patient tutor: ask it to explain every line, ask for the same idea two different ways, and then try to rewrite it yourself from memory. That path is slower than letting it write everything, and it is the only one that leaves you with skills you keep.

Be generous with your own judgment, too. There will be moments when the assistant is confident and you are unsure, and it is tempting to defer. Resist that. Your uncertainty is information. Go and look, run the experiment, read the documentation, ask a person. More than once, the thing that felt like a vague worry turned out to be a real bug.

Finally, keep some of the craft for yourself. I still write certain things by hand, on purpose, the way some people still cook from scratch even though takeaway exists. Not because it is more efficient, but because it keeps my understanding sharp and because I enjoy it. The best version of this new way of working, I think, is not one where the machine does everything. It is one where I spend my attention on the parts that deserve it, and let the rest be fast.

One last piece of practical advice concerns learning in public. Whenever I figured out something that worked, I wrote it down, either as a note or a longer write-up on this blog. Explaining a technique to an imaginary reader exposed gaps in my understanding faster than any amount of practice. If you are going to spend a year working this way, keep a record. You will be surprised how much changes, and how quickly you forget what it used to feel like.

A year in, I am more optimistic than I was and also more careful. The tools are genuinely useful, the hype is genuinely exaggerated, and the gap between the two is where all the interesting work now happens. I am looking forward to seeing what the next twelve months teach me, and I will write it down here when I do.
