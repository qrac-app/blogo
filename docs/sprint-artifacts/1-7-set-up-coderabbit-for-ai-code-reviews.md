# Story 1.7: Set Up CodeRabbit for AI Code Reviews

Status: drafted

## Story

As a **developer**,  
I want **CodeRabbit integrated for automated code reviews**,  
so that **code quality is maintained automatically on pull requests**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | CodeRabbit GitHub app installed on repository | App visible in GitHub → Settings → Integrations |
| AC-2 | .coderabbit.yaml configuration file created | File exists in repo root |
| AC-3 | CodeRabbit reviews PRs automatically | Create test PR, verify review comment |
| AC-4 | Review completes within 2 minutes | Time from PR creation to first comment |

## Tasks / Subtasks

- [ ] **Task 1: Install CodeRabbit GitHub App**
  - [ ] Visit https://github.com/apps/coderabbit-ai
  - [ ] Click "Install"
  - [ ] Select repository (blogo)
  - [ ] Grant required permissions

- [ ] **Task 2: Create Configuration File**
  - [ ] Create `.coderabbit.yaml` in repo root:
    ```yaml
    language: "en-US"
    reviews:
      auto_review:
        enabled: true
      check_for:
        - unused_variables
        - console_logs
        - missing_types
        - security_issues
    ```

- [ ] **Task 3: Test with Sample PR**
  - [ ] Create branch with intentional code smell
  - [ ] Open PR
  - [ ] Verify CodeRabbit reviews within 2 minutes
  - [ ] Fix issues, verify review updates

## Dev Notes

### Architecture Context

CodeRabbit provides AI-powered code reviews focusing on:
- TypeScript type safety
- Security vulnerabilities
- Code quality patterns

[Source: docs/architecture.md#ADR-007]

### References

- [Epic 1: Story 1.7](../epics.md#Story-17)
- [CodeRabbit Documentation](https://coderabbit.ai/docs)

## Dev Agent Record

_To be filled during implementation_

---

**Change Log**: 2025-11-14 - Initial creation (SM agent)
