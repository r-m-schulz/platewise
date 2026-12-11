# D. Usability testing guide — Platewise Version 1

> **Ethics reminder.** Recruiting participants, obtaining informed consent, and
> collecting, storing and reporting any data must follow your university's
> research ethics requirements and any approval you need. Do not record names
> or identifying details in this document or in the public Git repository.
> Use participant codes (P1, P2 …). Remove this page's completed copies from
> the repository if they contain anything personal.

This guide is a template. **No sessions have been run and no responses exist yet.**

## 1. Session set-up (for the facilitator)

- Device: participant's own smartphone if possible, otherwise a phone you provide.
- Open the deployed link, or run `npm run dev -- --host` and use the network URL on the same Wi-Fi.
- Before each participant, open **Settings (gear icon) → Demo Data & Testing → Clear saved settings** (a reload alone no longer resets anything, because settings are saved in the browser). This gives every participant the same defaults and removes the previous participant's choices from the device.
- Duration: about 20 minutes. Think-aloud encouraged.
- Do not help unless the participant is stuck for more than about two minutes. Note when you do.

## 2. Neutral introduction (read aloud)

> "Thank you for taking part. This is an early prototype of an app that
> suggests recipes and builds a shopping list. It uses sample data, so prices
> and nutrition figures are rough examples, not real shop prices. I'm testing
> the app, not you. There are no right or wrong answers, and anything that is
> confusing is useful to hear about. Please say what you're thinking as you go.
> You can stop at any time."

## 3. Tasks

Read each task aloud. Don't name buttons or screens.

| Task | Wording given to the participant | What a successful completion looks like (facilitator only) |
|---|---|---|
| T1 | "Imagine you want high-protein meals and want to spend no more than about three euros per portion. Find a recipe you'd be happy to cook for two people." | Sets goal and budget, reaches the recipe list, opens a recipe. |
| T2 | "You've picked a recipe. Get a list of what you'd need to buy. Then, in the shop, tick off two things you've already put in your basket." | Creates the list from a recipe, ticks two items. |
| T3 | "A friend who avoids gluten is coming over. See what the app suggests for them, and tell me how confident you would feel cooking one of these for your friend." | Switches the goal to gluten-free. Notices or comments on the held-back recipes, the allergen information or the "check labels" message. |
| T4 (optional) | "Say you usually shop at the smaller, cheaper store. Check whether you could buy everything for your recipe there, and tell me what you would do about anything that's missing." | Changes the store, notices the availability information, and finds the "Before you go" items or the comparison with the other store. |

## 4. Follow-up questions (open-ended)

1. What did you expect the app to do before you started? How did that compare with what it did?
2. Tell me how you chose the recipe in task 1. What information did you use?
3. On the shopping list there were two different prices. What do you think each one means?
4. In task 3, what did you make of the recipes that were "held back"?
5. How much would you trust the prices and nutrition figures shown? What affects that?
5a. (If T4 was done) What did you understand by "Check in store" compared with "Unavailable"?
6. Was anything confusing, slow or surprising? Where?
7. Is there anything you looked for and couldn't find?
8. How, if at all, does this compare with how you currently decide what to cook and buy?

(Avoid leading questions such as "Wouldn't it be useful if …?". Note the participant's own words.)

## 5. Observation table

Copy one table per participant.

**Participant code:** ____ **Date:** ____ **Device / browser:** ____ **Facilitator:** ____

| Task | Completed? (yes / with help / no) | Time (approx.) | Path taken / hesitations | Errors or misunderstandings | Participant quotes (verbatim) |
|---|---|---|---|---|---|
| T1 | | | | | |
| T2 | | | | | |
| T3 | | | | | |
| T4 | | | | | |

## 6. Feedback record

**Answers to follow-up questions** (participant's words; mark paraphrases as such):

| Q | Response |
|---|---|
| 1 | |
| 2 | |
| 3 | |
| 4 | |
| 5 | |
| 6 | |
| 7 | |
| 8 | |

**Facilitator notes** (observations, not interpretations):

&nbsp;

**Issues noticed** (link each to evidence above; carry forward to the Version 2 template, E):

| Issue ID | Description | Task / question | Severity (your judgement) |
|---|---|---|---|
| | | | |
