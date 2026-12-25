#!/usr/bin/env node
// Points git at .githooks so the pre-push check runs in this clone. Hooks only work where installed.
import { execFileSync } from 'node:child_process';
execFileSync('git', ['config', 'core.hooksPath', '.githooks'], { stdio: 'inherit' });
console.log('core.hooksPath = .githooks. pre-push now runs the evals and the lane graph check. Bypass (owner only): git push --no-verify');
