# Repository instructions

## Pull request publishing (required)

Before creating any pull request, use the local PR publishing script. Do not install or rely on an Agent Skill, create PRs directly with `gh pr create`, or bypass validation through a GitHub API/connector when local execution is available.

1. Generate the body from the canonical template: `npm run --silent pr -- --template > /tmp/astral-pr.md`.
2. Fill all sections in Traditional Chinese unless the user requests another language. Use a compact diagram, diff sketch, tree or short explanation for Summary; record actual Before/After evidence and explain any unverified checks; assess Door and Blast Radius.
3. Run relevant checks (see README), commit the changes, and push the feature branch.
4. Publish using `npm run pr -- --title "type: description" --body-file /tmp/astral-pr.md`. To validate only, use `npm run pr -- --check --body-file /tmp/astral-pr.md`.

Do not claim that a test passed unless it actually ran successfully. If local shell or GitHub CLI is unavailable, report that the required publishing script cannot be executed rather than silently bypassing it.

The PR format is adapted from [Matt Pocock's PR skill](https://github.com/mattpocock/skills/tree/main/skills/engineering/pr); the canonical template is `.github/pull_request_template.md`.
