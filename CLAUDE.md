# CLAUDE.md - AI Assistant Guide

**Last Updated:** 2025-11-16
**Repository:** stanshih888/claude
**Status:** Initial Setup / Empty Repository

---

## Table of Contents

1. [Repository Overview](#repository-overview)
2. [Current State](#current-state)
3. [Development Workflow](#development-workflow)
4. [Git Conventions](#git-conventions)
5. [Code Organization Guidelines](#code-organization-guidelines)
6. [AI Assistant Best Practices](#ai-assistant-best-practices)
7. [Future Development Guidelines](#future-development-guidelines)

---

## Repository Overview

### Purpose
This repository is currently in its initial state and ready for project development. The specific purpose and technology stack should be determined based on project requirements.

### Key Information
- **Repository Name:** claude
- **Current Branch:** `claude/claude-md-mi11dnlsysv4zjaq-01Bc19zQ6rhC1G4qo3jFZgEv`
- **Remote:** `http://local_proxy@127.0.0.1:29001/git/stanshih888/claude`
- **Initial Commit:** 9d87fb0

---

## Current State

### Existing Files
```
/home/user/claude/
├── .git/           # Git repository metadata
├── README.md       # Minimal project title
└── CLAUDE.md       # This file - AI assistant guide
```

### What's Missing (To Be Added Based on Project Needs)
- Source code directories
- Configuration files (.gitignore, etc.)
- Dependency management files
- Testing infrastructure
- Build/deployment scripts
- Documentation
- CI/CD configuration

---

## Development Workflow

### Branch Strategy

**Feature Branches:**
- All development work happens on feature branches
- Branch naming convention: `claude/<descriptive-name>-<session-id>`
- Example: `claude/claude-md-mi11dnlsysv4zjaq-01Bc19zQ6rhC1G4qo3jFZgEv`

**Important Rules:**
1. NEVER push to main/master without explicit permission
2. Always develop on the designated feature branch
3. Create the branch locally if it doesn't exist yet
4. Use descriptive commit messages

### Git Operations Best Practices

**Pushing Changes:**
```bash
# Always use the -u flag with branch name
git push -u origin <branch-name>

# CRITICAL: Branch must start with 'claude/' and match session ID
# Retry up to 4 times with exponential backoff on network errors:
# - 1st retry: wait 2s
# - 2nd retry: wait 4s
# - 3rd retry: wait 8s
# - 4th retry: wait 16s
```

**Fetching/Pulling:**
```bash
# Prefer fetching specific branches
git fetch origin <branch-name>

# For pulls
git pull origin <branch-name>

# Apply same retry logic as pushing on network failures
```

**Committing:**
- Use clear, descriptive commit messages
- Focus on the "why" rather than just the "what"
- Keep commits atomic and focused
- Follow existing commit message style in the repository

---

## Git Conventions

### Commit Messages

**Format:**
```
<type>: <subject>

<optional body>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `style`: Code style changes (formatting, etc.)

**Examples:**
```
feat: add user authentication system

Implement JWT-based authentication with refresh tokens
and secure password hashing using bcrypt.

fix: resolve memory leak in data processing

The data processor was not releasing resources properly,
causing memory to grow over time.

docs: update CLAUDE.md with current repository state
```

### Files to Never Commit
- Credentials (.env, credentials.json, etc.)
- API keys or secrets
- Large binary files (unless necessary)
- Generated/compiled artifacts (add to .gitignore)
- IDE-specific files (add to .gitignore)

---

## Code Organization Guidelines

### Recommended Directory Structure

When adding code to this repository, follow these organizational principles:

```
/
├── .github/              # GitHub-specific files
│   ├── workflows/        # CI/CD workflows
│   └── ISSUE_TEMPLATE/   # Issue templates
├── docs/                 # Documentation
│   ├── architecture/     # Architecture docs
│   ├── api/             # API documentation
│   └── guides/          # User guides
├── src/                 # Source code
│   ├── core/            # Core functionality
│   ├── utils/           # Utility functions
│   └── ...              # Project-specific modules
├── tests/               # Test files
│   ├── unit/            # Unit tests
│   ├── integration/     # Integration tests
│   └── fixtures/        # Test fixtures
├── scripts/             # Build/deployment scripts
├── config/              # Configuration files
├── .gitignore          # Git ignore rules
├── README.md           # Project overview
├── CLAUDE.md           # This file
└── CONTRIBUTING.md     # Contribution guidelines
```

### File Naming Conventions

**To be established based on chosen technology stack:**
- Use consistent naming (camelCase, snake_case, kebab-case)
- Keep names descriptive but concise
- Follow language/framework conventions
- Use appropriate file extensions

---

## AI Assistant Best Practices

### Before Making Changes

1. **Understand Context**
   - Read relevant files completely before editing
   - Check git status to understand current state
   - Review recent commits for style guidance

2. **Plan Complex Tasks**
   - Use TodoWrite tool for multi-step tasks
   - Break down large tasks into smaller steps
   - Mark todos as in_progress before starting
   - Complete todos immediately after finishing

3. **Ask When Uncertain**
   - Clarify requirements before implementing
   - Confirm technology choices
   - Verify architectural decisions

### During Development

1. **Tool Usage**
   - Use specialized tools (Read, Edit, Write) instead of bash commands for file operations
   - Run independent commands in parallel when possible
   - Use Task tool for complex, multi-step operations
   - Prefer Edit over Write for existing files

2. **Code Quality**
   - Follow existing code style and patterns
   - Avoid security vulnerabilities (XSS, SQL injection, command injection, etc.)
   - Write clear, self-documenting code
   - Add comments for complex logic

3. **Testing**
   - Run tests before committing
   - Fix any failing tests
   - Add tests for new functionality
   - Ensure build passes

### After Changes

1. **Verification**
   - Review changes with git diff
   - Run tests and builds
   - Check for unintended side effects

2. **Documentation**
   - Update README if needed
   - Update this CLAUDE.md file when structure changes
   - Add inline documentation for complex code

3. **Git Operations**
   - Stage relevant files only
   - Write meaningful commit messages
   - Push to the correct branch
   - Verify push succeeded

---

## Future Development Guidelines

### When Initializing a Project

1. **Choose Technology Stack**
   - Determine programming language
   - Select framework/libraries
   - Choose testing framework
   - Select build tools

2. **Set Up Project Structure**
   - Create directory structure
   - Add .gitignore for chosen technology
   - Initialize dependency management
   - Set up testing infrastructure

3. **Configure Development Environment**
   - Add linting/formatting tools
   - Configure editor settings (.editorconfig)
   - Set up pre-commit hooks
   - Add CI/CD configuration

4. **Create Initial Documentation**
   - Expand README with:
     - Project description
     - Installation instructions
     - Usage examples
     - Development setup
   - Add CONTRIBUTING.md
   - Add LICENSE if applicable

### As the Codebase Grows

1. **Maintain This Document**
   - Update directory structure section
   - Document new conventions
   - Add architectural patterns used
   - Update best practices based on learnings

2. **Keep Documentation Current**
   - Update README with new features
   - Document API changes
   - Maintain architecture docs
   - Update examples

3. **Preserve Code Quality**
   - Follow established patterns
   - Maintain consistent style
   - Keep tests up to date
   - Refactor when needed

---

## Project-Specific Information

### Technology Stack
**To be determined** - Update this section when project is initialized:
- Language: _TBD_
- Framework: _TBD_
- Testing: _TBD_
- Build Tool: _TBD_

### Dependencies
**To be documented** - List key dependencies here once added:
- None yet

### Environment Variables
**To be documented** - List required environment variables:
- None yet

### Build Commands
**To be documented** - Add build/run commands:
```bash
# To be added
```

### Testing Commands
**To be documented** - Add test commands:
```bash
# To be added
```

---

## Key Architectural Patterns

**To be documented** - Document patterns as they are established:
- None yet - repository is in initial state

---

## Common Tasks Reference

### For AI Assistants Working with This Repository

**Starting a new task:**
```bash
# 1. Check current status
git status

# 2. Ensure on correct branch
git branch --show-current

# 3. Pull latest changes if needed
git pull origin <branch-name>

# 4. Use TodoWrite to plan the task
# 5. Begin implementation
```

**Committing changes:**
```bash
# 1. Review changes
git status
git diff

# 2. Stage files
git add <files>

# 3. Commit with message
git commit -m "type: descriptive message"

# 4. Push to branch
git push -u origin <branch-name>
```

**Creating a pull request:**
```bash
# 1. Ensure all changes are committed and pushed
# 2. Review the diff between base and current branch
git log <base-branch>..HEAD
git diff <base-branch>...HEAD

# 3. Create PR with gh CLI (if available) or ask user
```

---

## Maintenance

### Updating This Document

This CLAUDE.md file should be updated whenever:
- Project structure changes significantly
- New conventions are established
- Technology stack is added or changed
- New workflows are introduced
- Architectural patterns are established

**AI Assistants:** When making significant changes to the repository structure, please update relevant sections of this document.

---

## Questions or Issues

If you encounter issues or need clarification:
1. Review existing code and documentation
2. Check git history for context
3. Ask the user for clarification
4. Do not make assumptions about critical decisions

---

**Note:** This document is a living guide that should evolve with the codebase. Keep it current to help future AI assistants work effectively with this repository.
