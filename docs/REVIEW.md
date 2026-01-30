# Review Notes

## Findings
- 中 `cli.ts:234`：`--query` 只保留最后一个同名参数，多值参数（如 `expand[]`) 会被覆盖，无法完整传给 Access API。
- 低 `unifi-access-tool.ts:194`：每次请求都设置 `NODE_TLS_REJECT_UNAUTHORIZED=0` 为进程级别，Clawdbot 常驻时会影响其他请求的 TLS 安全性。
- 低 `SKILL.md:4`：frontmatter 含 `metadata` 字段，若按 Codex Skill 规范打包，可能被校验器拒绝（只允许 `name`/`description`）。

## Assumptions
- Clawdbot 为常驻进程（用户确认）。

## Change Summary
- 仅记录审查结果，无代码修改。
