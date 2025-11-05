# Contributing to Wed2Feed

Thank you for your interest in contributing to Wed2Feed! This document provides guidelines and information for contributors.

## Table of Contents
- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Documentation](#documentation)
- [Issue Reporting](#issue-reporting)

## Code of Conduct

This project follows a code of conduct to ensure a welcoming environment for all contributors. By participating, you agree to:

- Be respectful and inclusive
- Focus on constructive feedback
- Accept responsibility for mistakes
- Show empathy towards other contributors
- Help create a positive community

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally
3. **Set up development environment** (see [DEVELOPMENT_GUIDE.md](DEVELOPMENT_GUIDE.md))
4. **Create a feature branch** from `main`

## Development Workflow

### 1. Choose an Issue
- Check the [Issues](https://github.com/your-repo/issues) page
- Look for issues labeled `good first issue` or `help wanted`
- Comment on the issue to indicate you're working on it

### 2. Create a Branch
```bash
# Create and switch to a new branch
git checkout -b feature/your-feature-name
# or
git checkout -b fix/issue-number-description
```

### 3. Make Changes
- Write clear, focused commits
- Test your changes thoroughly
- Follow the coding standards below
- Update documentation as needed

### 4. Test Your Changes
```bash
# Run the development server
npm run dev

# Run linting
npm run lint

# Build the project
npm run build

# Run tests (when available)
npm test
```

### 5. Submit a Pull Request
- Push your branch to your fork
- Create a Pull Request against the `main` branch
- Fill out the PR template completely
- Link to any related issues

## Pull Request Process

### PR Requirements
- [ ] **Descriptive Title**: Clearly describe what the PR does
- [ ] **Issue Link**: Reference the issue number (e.g., "Fixes #123")
- [ ] **Description**: Explain the changes and why they're needed
- [ ] **Testing**: Describe how you tested the changes
- [ ] **Screenshots**: Include screenshots for UI changes
- [ ] **Breaking Changes**: Note any breaking changes

### PR Template
```markdown
## Description
Brief description of the changes made.

## Type of Change
- [ ] Bug fix (non-breaking change)
- [ ] New feature (non-breaking change)
- [ ] Breaking change
- [ ] Documentation update
- [ ] Refactoring

## Testing
Describe the testing performed:
- [ ] Unit tests pass
- [ ] Manual testing completed
- [ ] Cross-browser testing done

## Screenshots (if applicable)
Add screenshots of UI changes.

## Checklist
- [ ] My code follows the project's style guidelines
- [ ] I have performed a self-review of my own code
- [ ] I have commented my code, particularly in hard-to-understand areas
- [ ] My changes generate no new warnings
- [ ] I have added tests that prove my fix is effective
- [ ] New and existing unit tests pass
```

### Review Process
1. **Automated Checks**: CI/CD pipeline runs tests and linting
2. **Code Review**: At least one maintainer reviews the code
3. **Approval**: PR is approved and merged
4. **Deployment**: Changes are automatically deployed

## Coding Standards

### TypeScript/JavaScript
- Use TypeScript for all new code
- Follow ESLint configuration
- Use meaningful variable and function names
- Add JSDoc comments for complex functions
- Prefer `const` over `let`, avoid `var`

### React/Next.js
- Use functional components with hooks
- Follow the component structure in `src/components/`
- Use TypeScript interfaces for props
- Implement proper error boundaries
- Use Next.js App Router conventions

### Database/Prisma
- Follow existing schema patterns
- Add proper indexes for performance
- Use transactions for multi-step operations
- Validate data at the database level

### CSS/Tailwind
- Use Tailwind utility classes
- Follow mobile-first responsive design
- Use consistent spacing and colors
- Avoid custom CSS when possible

### Commit Messages
Follow conventional commit format:
```
type(scope): description

[optional body]

[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Testing
- `chore`: Maintenance

Examples:
```
feat: add donation acceptance notification
fix: resolve mobile layout issue on NGO dashboard
docs: update API documentation for notifications
```

## Testing

### Manual Testing
Before submitting a PR, test:
- [ ] All user roles (Donor, NGO, Admin)
- [ ] Different screen sizes
- [ ] Error scenarios
- [ ] Edge cases

### Automated Testing (Future)
```bash
# Run unit tests
npm run test

# Run integration tests
npm run test:integration

# Run end-to-end tests
npm run test:e2e
```

## Documentation

### Code Documentation
- Add JSDoc comments for functions and classes
- Document complex business logic
- Explain non-obvious code decisions

### API Documentation
- Update `API_DOCUMENTATION.md` for new endpoints
- Include request/response examples
- Document authentication requirements

### User Documentation
- Update README.md for new features
- Add screenshots for UI changes
- Update deployment guides if needed

## Issue Reporting

### Bug Reports
When reporting bugs, include:
- **Steps to reproduce**: Clear, numbered steps
- **Expected behavior**: What should happen
- **Actual behavior**: What actually happens
- **Environment**: Browser, OS, device
- **Screenshots**: If applicable
- **Console errors**: Browser console output

### Feature Requests
For new features, include:
- **Problem**: What's the problem you're trying to solve?
- **Solution**: Describe your proposed solution
- **Alternatives**: Any alternative solutions considered
- **Additional context**: Screenshots, mockups, or examples

### Issue Labels
- `bug`: Something isn't working
- `enhancement`: New feature or improvement
- `documentation`: Documentation updates needed
- `good first issue`: Suitable for newcomers
- `help wanted`: Community contribution welcome
- `question`: Further information needed

## Development Setup

See [DEVELOPMENT_GUIDE.md](DEVELOPMENT_GUIDE.md) for detailed setup instructions.

## Communication

- **Discussions**: Use GitHub Discussions for general questions
- **Issues**: Report bugs and request features
- **Pull Requests**: Submit code changes
- **Email**: Contact maintainers for sensitive matters

## Recognition

Contributors will be:
- Listed in the repository contributors
- Mentioned in release notes
- Recognized for significant contributions

## License

By contributing to Wed2Feed, you agree that your contributions will be licensed under the same license as the project (MIT License).

---

Thank you for contributing to Wed2Feed! Your efforts help reduce food waste and feed those in need. 🍽️❤️