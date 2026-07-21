# Contributing to Trading Mentor

Thanks for your interest! 🎉

## 🐛 Reporting Bugs
Open an issue with:
- Steps to reproduce
- Expected vs actual behaviour
- Screenshots / logs
- Environment (OS, Python/Node versions)

## 💡 Proposing Features
Open a discussion first — we'll iterate on the design before code.

## 🛠️ Development Setup
See [`docs/SETUP.md`](docs/SETUP.md).

## 📝 Coding Standards

### Backend (Python)
- **Ruff** for linting: `ruff check backend/app`
- **Type hints** on all public functions
- **Pytest** for tests: `pytest --cov=app`
- Follow PEP 8

### Frontend (TypeScript)
- **ESLint** enforced: `npm run lint`
- **Strict TypeScript** — no `any` unless justified
- Functional components + hooks
- Zustand for global state, React Query for server state

## 🔀 Pull Request Process
1. Fork → branch (`feat/xyz` or `fix/xyz`)
2. Commit with [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, etc.)
3. Ensure `pytest` and `npm run build` pass
4. Open PR against `master` with clear description
5. Wait for CI green ✅ + review

## 📜 License
By contributing, you agree that your contributions will be licensed under the MIT License.
