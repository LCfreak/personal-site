---
title: Language-Fair LLM Serving
kind: Research
status: Manuscript in preparation
order: 1
summary: Tokenizer fertility inflates per-request KV-cache memory, so a fixed token budget compares languages at different memory. Across six languages and two models, merging loses to eviction at equal memory in 10/10 language-model cells.
---

## Problem

Subword tokenizers emit 2.5 to 7.5x more tokens for the same sentence in Nepali, Hindi, Bengali, Tamil or Amharic than in English. Tokenizer fertility therefore inflates per-request KV-cache memory, and an equal-token KV-cache budget is not an equal-memory budget.

## What I measured

Scored measurements of twelve eviction and merge policies on six languages (English, Nepali, Hindi, Bengali, Tamil, Amharic) and two models (Llama-3.2-1B, Qwen2.5-3B), 36,072 in total, with budgets set by memory rather than by token count.

## Protocol

- Hardware: Kaggle 2x T4. Models: Llama-3.2-1B (fp32) and Qwen2.5-3B (fp16).
- Harness: PyTorch prefill-and-score (uncompressed prefill, layer-wise KV compression, continuation scoring), with a self-test parity gate.
- Policies: twelve eviction and merge policies.
- Validation: matches Hugging Face reference logits to 2e-7 maximum absolute error.
- Comparison: at equal memory, with Holm-corrected tests across language-model cells.

## Findings

<div class="table-scroll">

| Finding | Number |
| --- | --- |
| At equal memory, merging loses to eviction in every language-model cell (Holm-corrected) | 10/10 cells, max p = 0.023 |
| Amharic: most expensive language under Llama, cheapest under Qwen | 7.5x vs 4.0x |
| English compressed at a fixed 1,024-entry budget | never |
| Tamil and Amharic fully compressed at a fixed 1,024-entry budget | up to 60/60 documents |

</div>

Fertility is a property of tokenizer and language jointly, which is why the Amharic figure differs between the two models. The standard control is confounded: equal memory, not a fixed budget, is the only fair cross-language comparison.

**Exploratory (hypothesis only).** Word-aligned SnapKV pools attention across subword boundaries to evict whole words: 8/8 Nepali needle recall versus 6/8 for token-level SnapKV at 80% compression. With n = 8 this is underpowered at p = 0.5, so it is reported as a hypothesis.

## Limits

The study covers two models and six languages. Whether the results hold for other model families, tokenizers or languages is not tested here. The manuscript is in preparation and has not been peer reviewed.

## What is next

Finish the manuscript. Code: [github.com/LCfreak/llm-inference-test](https://github.com/LCfreak/llm-inference-test).

<!-- EDIT: add the policy list and a preprint link when they exist. -->
