---
status: pending
platform: linkedin
topic: tech-ai-startups
created: 2026-10-22
source: https://www.wiz.io/blog/php2shell-php-rce ; https://openai.com/index/coordinated-disclosure-of-critical-vulnerabilities ; https://blog.cloudflare.com/php-vulnerabilities-waf-protection/ ; https://watchtowr.com/intelligence/php-cve-2026-109618-faq/
---
Yesterday's PHP disclosure is the clearest example I have seen of what AI does to security.

Two flaws in the PHP engine itself (CVE-2026-109618 and -109619, CVSS 9.2). PHP runs almost 70% of websites, according to Cloudflare. Every version back to 5.4 is affected.

The part worth reading is how they were found. Wiz says the flaws had been in the codebase for more than a decade, and that proving them exploitable took a chain of steps at the edge of what human researchers could practically do. Frontier AI models lowered that barrier. OpenAI says Calif found one using its model, and that AI found these bugs before attackers did, which gave maintainers and providers time to prepare fixes before disclosure.

That head start is short. The details leaked before the planned release, Cloudflare saw attack traffic against its customers, and watchTowr reports exploitation in the wild from October 21.

OpenAI also says the same capability helps attackers build exploits faster, and expects findings like this to increase sharply. So the useful number for a small team is not how many bugs exist. It is how many hours pass between a fix being published and your servers running it.

If you run a WordPress site or any PHP app, the check takes ten minutes:
- Find your PHP version (in WordPress: Tools > Site Health > Info).
- Fixed releases are 8.5.12, 8.4.27, 8.3.36 and 8.2.35. PHP 5 has no patch.
- Plugin updates do not fix this. The runtime has to be updated, so on managed hosting ask your host whether they have applied it.
- A WAF is a stopgap, not the fix.

Sources: Wiz, OpenAI, Cloudflare, watchTowr. Links in the first comment.
