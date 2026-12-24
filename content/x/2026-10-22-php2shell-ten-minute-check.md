---
status: pending
platform: x
topic: tech-ai-startups
created: 2026-10-22
source: https://www.wiz.io/blog/php2shell-php-rce ; https://openai.com/index/coordinated-disclosure-of-critical-vulnerabilities ; https://blog.cloudflare.com/php-vulnerabilities-waf-protection/ ; https://watchtowr.com/intelligence/php-cve-2026-109618-faq/
---
If you run a WordPress site, check this today.

php2shell (CVE-2026-109618 and -109619) is in the PHP runtime, not in your plugins. Updating a plugin does not fix it.

1. Find your PHP version (WordPress: Tools > Site Health > Info).
2. Fixed versions: 8.5.12, 8.4.27, 8.3.36, 8.2.35. PHP 5 has no patch.
3. On managed hosting, ask the host if they have applied it. Some already have.

A WAF helps for now. It is not the fix.
