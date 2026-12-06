---
type: essay
title: Now Is the Best Time to Learn to Code (Again)
date: 2026-12-05
description: Twelve years into a dev career, I read a video title as "worst time to be a developer". Here's how AI became a new home for my love of clean, reusable code.
tags: [ai, software]
---

Was going to name this "hello world", but that felt a bit trite. Consider this the first post in a series about how I actually use AI as a developer.

I personally wouldn't describe myself as an "AI Expert". I learned to program in my early twenties while working a random SEO job in college. Twelve years later, I've found myself in a senior developer role with a diverse career spanning UI/UX designer, lead front-end engineer, and senior full-stack developer.

Early on, I was extremely excited when PHP 7 came out. Return types, scalar type hints, and a massive speed boost finally made object-oriented PHP feel modern. I loved configuring a front-end build script that checked all of the boxes. Intuitive scripts in my `package.json` were peak.

As the years passed, I learned about common scaffolding and all the nice out-of-the-box conveniences that come with various libraries and frameworks to make life easier. Eventually, I got to the point where some of my old tooling obsessions were feeling redundant and uninteresting. No looking back (foreshadowing).

AI started catching my current company's eye a few years ago. By then, I had developed a passion for writing clean, scalable, and most importantly – reusable – code. So I admittedly wasn't thrilled about the idea that a chatbot was coming to make my passions a thing of the past.

Last year, a Web Dev Simplified video titled ["Now Is The Best Time To Learn To Code"](https://www.youtube.com/watch?v=9xzqqZMXjjg) caught my eye. I'd been writing code for over a decade, but I read the title as *"Is Now The Worst Time To Be A Developer?"* It's a slightly different title.

What was interesting was that the speaker didn't cover the usual topics, like which JavaScript/TypeScript framework I should be using or which new Node.js CMS was on the rise that month. He talked about how he was initially resistant and didn't trust using AI for his work. He went on to talk about how it's here and it works.

I tensed up at that point in the video. He wasn't saying what I wanted to hear. But he was making a lot of good points. I'm a list guy:

- I couldn't help but notice that AI was making headlines, and it did appear to be here for the foreseeable future.
- Other developers were already starting to rely on it. We noticed that our competitors and clients were using it, and we felt the pressure.
- To stay relevant in a fast-paced industry, you must adapt. Noted.

The next part is what got me. He kept making the point that AI isn't a replacement for developers – it's a new tool. When Grace Hopper built one of the first compilers in the 1950s, people brushed it off; computers did arithmetic, they didn't write programs. Sound familiar? Major changes are scary.

---

This is starting to feel like a journal entry, so I'll make a confession.

Truth is, I'd already been dabbling for a while, just in a pretty primitive way. I'd bounce between free accounts on ChatGPT, Claude, Gemini, and Copilot, attach whatever files I was working on, and ask for cleanup and refactors. From there, I started using Copilot in VS Code and Cursor to build WordPress plugins and manage theme code. About six months in, I convinced my work to pay for a ChatGPT subscription. Then that video came along and pushed me from dabbling to all in, and I spent the next year or so coding with Codex. I didn't know it, but that was just the tip of the iceberg.

After that, I made the switch to Claude and got access to all the new, exciting models. I even created my own series of Figma skills, Claude skills, workflows, and scripts to build and manage my websites. Everything runs from a designated repo with hard-defined rules and guards to ensure it all follows my self-imposed protocols. Funny enough, the chatbot I was afraid would make my passions a thing of the past ended up giving them a new home. Clean, reusable, well-structured – it's the same obsession, just pointed at AI.

If anything, AI needs that structure more than I do. It can't magically make abstract concepts a reality on its own... not yet, at least. It takes an understanding of how context management works. When AI doesn't have the information it needs, it fills in the gaps with assumptions, and that's where you get what's commonly referred to as a "hallucination": AI confidently stating something that just isn't true. The more you teach it, the less it has to assume.

> I had a professor say, "You know what happens when you assume? You make an ass out of you (u) and me."

It's a corny joke but it feels like it really applies here. Every assumption is a gamble, and you don't want your code built on a coin flip.

So why does AI assume so much? It learned from a massive snapshot of the internet, but it knows nothing about *your* project, your preferences, or anything that happened after its training cutoff. Some tools can search the web to fill the gaps, but not everything on the internet is true or up to date. So we can't rely on AI to know all of the answers.

Teaching your preferred LLM everything it **needs** to know to make the right decisions seems to be the key to success. (By "teaching," I really mean giving it context: rules, docs, examples. The model itself doesn't change.) Better input, better output. Do it in phases – not all at once – and you'll see a huge difference. That's a whole topic on its own, so I've written a separate post about prompt engineering.

Anyway, this post wasn't meant to be a beginner's guide. But you could think of this series as a casual beginner's guide, I suppose.

**Bottom line:** If you're still on the fence about LLMs in 2026, you're missing out. I've found a lot to nerd out about, and you can build the things you want faster and at better quality. It's a bold claim, but I believe it.
