// Mechanical half of the content gate. Ported from brrainy-gtm
// (scripts/marketing/craft-audit.mjs, lib/hook-scorer.mjs, Humanizer fold-in,
// blader/humanizer v3.1.0 MIT) on 2026-10-14, trimmed to what a personal
// brand needs. The stealth denylist is NOT here: it lives in
// docs/me/denylist.json and is loaded by scripts/verify.mjs.

export const BANNED_VOCAB = [
  'revolutionary', 'game-changer', 'revolutionize', 'unleash', 'leverage', 'utilize',
  'synergy', 'innovative', 'deep dive', 'circle back', 'touch base', 'moving forward',
  'at the end of the day', 'in conclusion', "it's important to note", 'without further ado'
];

export const BANNED_PATTERNS = [
  /\b(it'?s not .{1,40}, it'?s )\b/i,
  /\b(isn'?t .{1,40}[,.!] it'?s )\b/i,
  /\bhere'?s the thing\b/i,
  /\bi'?ll be honest\b/i,
  /\blet that sink in\b/i,
  /\bhot take\b/i,
  /\bgame[- ]changer\b/i,
  /\blook no further\b/i,
  /\bin today'?s fast[- ]paced\b/i,
  /\bdelve\b/i,
  /this comprehensive guide/i,
  /it'?s worth noting that/i,
  /not .{1,30} but rather/i,
];

// AI writing tells. Errors are certain tells; warnings are craft smells.
export const AI_TELL_PATTERNS = [
  { type: 'chatbot-residue', severity: 'error',
    re: /\b(i hope this helps|of course!|certainly!|great question|you'?re absolutely right|would you like me to|here is a (draft|version|rewrite))/i,
    advice: 'Chatbot wrapper left in the text. Delete it.' },
  { type: 'knowledge-limit', severity: 'error',
    re: /\b(as of my last (training )?update|based on (the )?available information|not widely documented|it is believed that)\b/i,
    advice: 'Knowledge-limit disclaimer or guess. State what the source shows, or cut.' },
  { type: 'ai-vocabulary', severity: 'warning',
    re: /\b(additionally|crucial|pivotal|intricate|meticulous(ly)?|tapestry|testament|underscor(e|es|ed|ing)|garner(s|ed|ing)?|showcas(e|es|ed|ing)|vibrant|bolstered|enduring)\b/i,
    advice: 'Stock AI word. Use the plain word.' },
  { type: 'inflated-significance', severity: 'warning',
    re: /\b(stands? as a testament|plays? a (key|pivotal|crucial|vital) role|setting the stage for|evolving landscape|the future looks bright|exciting times ahead)\b/i,
    advice: 'Inflated significance. Keep the fact, drop the claim about what it means.' },
  { type: 'ing-rider', severity: 'warning',
    re: /,\s+(highlighting|underscoring|emphasizing|reflecting|symbolizing|showcasing)\b/i,
    advice: 'Shallow -ing rider bolted onto a fact. End the sentence on the fact.' },
  { type: 'borrowed-authority', severity: 'warning',
    re: /\b(experts (argue|say|agree)|industry reports (show|suggest)|some critics|several publications)\b/i,
    advice: 'Unnamed authority. Name the source or cut the claim.' },
  { type: 'copula-avoidance', severity: 'warning',
    re: /\b(serves as|stands as|functions as|operates as)\b/i,
    advice: 'Use "is" or "are".' },
  { type: 'dash-connector', severity: 'warning',
    re: /[\u2014\u2013]| -- /,
    advice: 'Em/en dash used as a connector. Use a period, comma, colon or parentheses.' },
  { type: 'curly-quotes', severity: 'warning',
    re: /[\u201C\u201D\u2018\u2019]/,
    advice: 'Curly quotation marks. Use straight quotes.' },
];

export const CLICHE_PATTERNS = [
  { name: 'cringe-opener', severity: 'error', re: /\b(let's talk about|have you ever wondered|what if i told you|in this (post|article)|let's dive in|picture this)\b/i },
  { name: 'engagement-bait', severity: 'error', re: /\b(agree\?|thoughts\?|what do you think\?|drop your thoughts|let me know in the comments|repost if|share if you agree|follow for more)\b/i },
  { name: 'fake-urgency', severity: 'error', re: /\b(limited (spots|time|seats)|only \d+ (spots|seats) left|offer ends|last chance)\b/i },
];

export const CRUTCH_ADVERBS = [
  'literally', 'actually', 'basically', 'simply', 'easily', 'truly', 'quickly',
  'seamlessly', 'definitely', 'honestly', 'totally', 'virtually', 'incredibly',
  'absolutely', 'obviously', 'clearly', 'merely'
];

// First-person achievement claims must trace to PERSONAL-TRUTH with an [A] tag.
export const BIO_CLAIM_PATTERN = /^\s*I\s+[^.\n]{0,120}\b(built|founded|co-founded|launched|led|won|scaled|grew|worked at|studied at|graduated)\b/i;
