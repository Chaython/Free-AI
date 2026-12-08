# Free AI — Chaython

A collection of userscripts that improve the experience of using AI chat websites, including automatic continuation after a response stops and retries for temporary capacity errors.

These scripts automate visible website controls. They do not provide paid access or bypass subscriptions, access controls, or service-side usage limits.

## Userscripts

| Script | Service | What it does | Install |
|---|---|---|---|
| [Chaython's ChatGPT Auto Continue](./Chaython%27s%20ChatGPT%20Auto%20Continue.user.js) | [ChatGPT](https://chatgpt.com/) | Clicks the visible **Continue** control when available; if it is absent and the answer appears cut off mid-thought, waits and submits `continue` in an empty composer. Limited to 8 attempts per response. | [![Install](https://img.shields.io/badge/Install-userscript-brightgreen?style=for-the-badge)](https://raw.githubusercontent.com/Chaython/Free-AI/main/Chaython%27s%20ChatGPT%20Auto%20Continue.user.js) |
| [Chaython's Claude Auto Continue](./Chaython%27s%20Claude%20Auto%20Continue.user.js) | [Claude](https://claude.ai/chat/) | Reads the reset time from Claude's free-usage pause banner, waits until that local time, then clicks **Continue** when the banner's button becomes enabled. | [![Install](https://img.shields.io/badge/Install-userscript-brightgreen?style=for-the-badge)](https://raw.githubusercontent.com/Chaython/Free-AI/main/Chaython%27s%20Claude%20Auto%20Continue.user.js) |
| [Chaython's Kimi K3 Auto Retry](./Chaython%27s%20Kimi%20K3%20Auto%20Retry) | [Kimi](https://www.kimi.ai/) | Detects Kimi's “Too many people are chatting with Kimi” dialog, dismisses it, and retries the captured prompt. | [![Install](https://img.shields.io/badge/Install-userscript-brightgreen?style=for-the-badge)](https://raw.githubusercontent.com/Chaython/Free-AI/main/Chaython%27s%20Kimi%20K3%20Auto%20Retry) |
| [Chaython's Z.ai Auto Retry](./Chaython%27s%20Z.ai%20Auto%20Retry.user.js) | [Z.ai](https://chat.z.ai/) | Detects a Z.ai capacity/overload warning, dismisses it, and retries the last prompt. | [![Install](https://img.shields.io/badge/Install-userscript-brightgreen?style=for-the-badge)](https://raw.githubusercontent.com/Chaython/Free-AI/main/Chaython%27s%20Z.ai%20Auto%20Retry.user.js) |

## Install

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/).
2. Open the script's **raw** GitHub URL, or install it from the userscript manager using the raw URL.
3. Review the script permissions and code, then confirm installation.
4. Visit the matching AI website.

Each script includes `@updateURL` and `@downloadURL` metadata pointing to its raw file in this repository, so Tampermonkey can check for updates.

## Safety and behavior

- ChatGPT Auto Continue clicks a visible Continue control when available. If none appears, it can submit `continue` after a response appears to stop mid-thought. The fallback waits 10 seconds, only uses an empty composer, and allows up to 8 continuation attempts per response.
- Claude Auto Continue only acts on Claude's usage-pause warning and its **Continue** button. It interprets the displayed reset time using the browser's local timezone; keep the Claude tab open, because browsers may throttle timers in background tabs.
- The Kimi and Z.ai scripts cap retries and avoid replacing a different draft where supported.
- Website interfaces can change, so selectors may need maintenance.
- These scripts cannot guarantee that a response will complete.
- Review userscript code before installing it, and only install scripts you trust.

## Other free AI services

These services were rechecked against provider documentation on **December 7, 2026**. This list deliberately separates free consumer apps from free developer/API endpoints: a free chat website does not imply free API access. Free access does **not** mean unlimited access; quotas, models, features, and availability can change by region, account, demand, and provider policy. Treat account dashboards and live model catalogs as authoritative.

| Service | Free-tier limitations and quota notes | Official links |
|---|---|---|
| [ChatGPT](https://chatgpt.com/) | Free consumer chat is available; everyday text chat is currently described as unlimited subject to safeguards. Tools such as uploads, image creation, data analysis, GPTs, and research have separate limits. This is **not** a free OpenAI API endpoint; API usage is billed separately. | [Free plan](https://chatgpt.com/plans/free/) · [Free-tier FAQ](https://help.openai.com/en/articles/9275245-chatgpt-s-free-tier-faq) |
| [Claude](https://claude.ai/chat/) | Free Claude web access has usage limits affected by conversation length, model, attachments, and tool use; the account displays the applicable reset time. Claude API access is separate and is not included with the free consumer plan. | [Plans](https://claude.com/pricing) · [Usage and length limits](https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work) |
| [Google Gemini](https://gemini.google.com/) | Free consumer-app usage is compute-based and varies with model, prompt complexity, conversation length, and features. The Gemini API has a separate developer free tier with its own eligible-model list and quotas. | [Usage limits and feature availability](https://support.google.com/gemini/answer/16275805) |
| [Microsoft Copilot](https://copilot.microsoft.com/) | Free consumer chat and web-grounded answers are available; image creation, voice, longer conversations, and other features are subject to capacity and regional/account availability. This row describes the consumer app, not a free developer API. | [Copilot free overview](https://support.microsoft.com/en-us/microsoft-365-copilot/what-s-the-difference-between-microsoft-copilot-free-and-copilot-in-microsoft-365) |
| [Perplexity](https://www.perplexity.ai/) | Free Standard includes practically unlimited basic searches, **3 Pro searches/day**, **1 Research query/month**, limited file uploads, and no advanced models or image generation. The consumer plan is separate from Perplexity API billing. | [Plan comparison](https://www.perplexity.ai/help-center/en/articles/11187416-which-perplexity-subscription-plan-is-right-for-you) |
| [DeepSeek Chat](https://chat.deepseek.com/) | Free web/app chat is available, but practical availability, speed, model selection, and account limits can vary. This is **not** a free DeepSeek API tier; API model usage is billed separately. NVIDIA-hosted DeepSeek models are a separate provider endpoint. | [DeepSeek](https://www.deepseek.com/) · [API pricing](https://api-docs.deepseek.com/quick_start/pricing/) |
| [Google AI Studio / Gemini API](https://aistudio.google.com/) | A genuine free API tier remains available for **eligible models only**; quotas are model- and project-specific (RPM, TPM, and RPD), and some current frontier models are excluded. Free-tier input/output may be used to improve Google products; paid-tier data is treated differently. Check the live model-specific limits before integrating. | [Official rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) · [Pricing and data use](https://ai.google.dev/gemini-api/docs/pricing) |
| [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) | Workers Free includes **10,000 Neurons/day**, resetting at 00:00 UTC. This is compute-based, not a fixed prompt count. Important exception: several frontier models in the current catalog require a paid Workers plan or prepaid AI Gateway credits, so not every listed model is usable from the free allocation. | [Pricing and daily allowance](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [Model catalog](https://developers.cloudflare.com/workers-ai/models/) |
| [Cohere API](https://dashboard.cohere.com/) | Trial API keys are free but evaluation-only and capped at **1,000 API calls/month**. Supported Chat models generally allow **20 requests/minute**; other endpoints have different limits (for example, Embed is measured in inputs/minute). Production keys are metered/paid, not an unlimited free tier. | [Official rate limits](https://docs.cohere.com/v2/docs/rate-limits) · [Trial key FAQ](https://docs.cohere.com/v2/docs/cohere-faqs) |
| [Mistral API / Studio](https://console.mistral.ai/) | **Not a general free API tier.** Mistral Free mode includes Vibe/Studio playground usage but no API allowance; API calls require pay-as-you-go credits or a plan that includes API usage. A few individual endpoints may be explicitly priced free (for example, Moderation or a Labs preview), but that does not make general chat completions free. | [Usage and rate limits](https://docs.mistral.ai/admin/billing-usage/usage-limits) · [API pricing](https://mistral.ai/pricing/api/) |
| [SiliconFlow](https://cloud.siliconflow.com/) | The public pricing page currently advertises **$1 in starter credits**. That is a one-time signup credit, not evidence of an ongoing free model quota. Model inference is otherwise priced per token/task; check the account console for any temporary model-specific promotions. | [Pricing and starter credits](https://www.siliconflow.com/pricing) · [Console](https://cloud.siliconflow.com/) |
| [LLM7.io](https://llm7.io/) | The provider currently publishes a free-token allowance of up to **100,000 tokens/day**, **250 requests/hour**, **60 requests/minute**, and **1 request/second**. Limits can be reduced without notice based on demand, capacity, fair use, and model availability. | [LLM7 API and current limits](https://llm7.io/) |
| [OpenCode Zen](https://opencode.ai/zen) | Offers selected free models or promotional endpoints at times, especially for coding workflows. The free lineup can be time-limited, so check the live model list rather than assuming permanent access. | [OpenCode Zen](https://opencode.ai/zen) · [Model list](https://opencode.ai/docs/zen/) |
| [NVIDIA Build — free model endpoints](https://build.nvidia.com/models) | The live catalog currently marks selected hosted models as **Free Endpoint** (the catalog showed 37 such entries when checked on December 7, 2026). Model availability changes frequently, and some entries can be previews or nearing deprecation. Limits are model-, account-, use-case-, and traffic-dependent; NVIDIA does not provide one dependable universal RPM/RPD ceiling for every free model. Requires an NVIDIA developer account/API key and is intended for prototyping/evaluation, not production. | [Live Free Endpoint catalog](https://build.nvidia.com/models) · [NVIDIA NIM access and account FAQ](https://forums.developer.nvidia.com/t/nim-question/364032) |
| [OpenRouter — free model aggregator](https://openrouter.ai/models?max_price=0) | Free model variants ending in `:free` are currently capped at **20 requests/minute and 50 requests/day**. The daily cap rises to **1,000/day** after the account has purchased at least $10 in credits (the threshold may display as $9 to account for top-up fees). Failed requests count toward the daily cap. The free lineup rotates; other $0-priced models may still have provider-specific limits or account requirements. | [Free models and current limits](https://openrouter.ai/collections/free-models) · [Pricing](https://openrouter.ai/pricing) |
| [GroqCloud](https://groq.com/) | Published limits are **per model and organization**; the first reached limit may be RPM, RPD, TPM, or TPD. The current table lists **openai/gpt-oss-120b at 30 RPM, 1,000 RPD, 8,000 TPM, and 200,000 TPD**. These are not universal across all models or organizations; check the live table and your account's Limits page. | [Available models](https://console.groq.com/docs/models) · [Official rate limits](https://console.groq.com/docs/rate-limits) |
| [Kimi](https://www.kimi.ai/) | Free access here refers to the Kimi consumer website. Agent, research, document, and coding features can have separate quotas or credit rules; no general free API allowance is claimed by this entry. | [Kimi Help Center](https://www.kimi.ai/help) · [Membership and usage rules](https://www.kimi.ai/help/membership/update-rules) |
| [Z.ai](https://chat.z.ai/) | Free access here refers to the consumer chat website. Model availability and request capacity can vary; busy periods may produce overload messages. No general free API allowance is claimed by this entry. | [Z.ai Chat](https://chat.z.ai/) |
| [Mistral Vibe](https://chat.mistral.ai/) | Mistral's free consumer/developer experience is now called **Vibe**. Free mode includes a Vibe allowance; Vibe Code Web documents **2 sessions/day for free users where that feature is enabled**. This allowance is separate from API usage, which is not included in Free mode. Free Vibe data may be used for model training by default unless you opt out. | [Vibe overview](https://docs.mistral.ai/vibe) · [Vibe Code Web limits](https://docs.mistral.ai/vibe/code/web/limits-and-lifecycle) · [Data-use settings](https://help.mistral.ai/en/articles/347617-do-you-use-my-user-data-to-train-your-artificial-intelligence-models) |
| [Grok by xAI](https://grok.com/) | Free consumer chat has usage/message limits, but xAI does not publish a dependable fixed daily message count; available quota and reset timing may vary. Some free accounts may see limited Grok Imagine access, but free video access and generation counts are not guaranteed. This is separate from xAI API pricing. | [Plans and pricing](https://x.ai/pricing) · [Grok help and usage](https://help.x.com/en/using-x/about-grok) |

### Common free-tier trade-offs

- **Message and time-window caps:** A service may stop responding until a quota resets, sometimes with a specific reset time and sometimes without one.
- **Model/API rate limits:** Hosted model APIs can cap requests per minute or day. A free endpoint may have separate limits per model, shared account limits, or temporary throttling.
- **Model restrictions:** The newest, strongest, or reasoning-focused models may have smaller quotas or require a paid plan.
- **Tool restrictions:** File uploads, image and video generation, deep research, web search, coding agents, and other tools may have separate caps.
- **Peak-time throttling:** A service may slow down, temporarily refuse requests, switch models, or show an overload/capacity warning.
- **Context and output limits:** Long conversations, large files, and lengthy responses consume more of the available allowance and may be cut off.
- **Regional and account differences:** Limits can depend on country, age, account status, staged rollouts, or provider policy. Providers can change limits without notice.

The entries above are a mixture of consumer apps and developer APIs, not a claim that every service provides a free API. Only rows explicitly describing a hosted API or endpoint should be treated as developer endpoints. Free offers can expire, and model-specific dashboards/catalogs override this snapshot. This repository's scripts only automate the specific visible controls described in the **Userscripts** table; they do not call these provider APIs or automate every service listed here.

## Support

Found a bug or a site UI change? Please [open a GitHub issue](https://github.com/Chaython/Free-AI/issues).

Maintained by [Chaython](https://github.com/Chaython).
