# Contributing to MediTest

Thank you for considering contributing to MediTest. Following these guidelines helps keep the repository clean, consistent, and easy to maintain.

## Getting Started

1. Fork the repository and clone your fork locally.
2. Follow the installation steps in [README.md](README.md) to set up PHP, Composer, Node.js, and your database.
3. Create a new branch from `main` for your change:

   ```bash
   git checkout -b feat/short-description
   ```

## Development Guidelines

- **Never commit secrets**: Do not commit `.env`, API keys, tokens, or database credentials. Keep `.env.example` updated with empty placeholders whenever you add a new environment variable.
- **Follow existing conventions**: Organize controllers and Inertia pages by user role, matching the current structure.
- **Remove debug code**: Avoid leaving `dd()`, `var_dump()`, `print_r()`, or unnecessary `console.log()` statements in committed code.
- **Keep commits focused**: Write clear, concise commit messages describing why the change was made.

## Code Quality Checks

Before opening a pull request, run the relevant checks:

```bash
php artisan test
./vendor/bin/pint --test
npm run types
npm run format:check
npm run build
```

## Submitting a Pull Request

1. Push your branch to your fork.
2. Open a pull request against `main` with a clear summary of your changes and any setup notes (such as new migrations or `.env` keys).
3. Address review feedback and ensure CI checks pass.
