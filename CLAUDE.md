# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Rails 7.1 + React 18 SPA boilerplate ("Wheel" by BigBinary). The backend serves a single HTML page via `HomeController#index`, which bootstraps the React frontend. All data flows through a JSON API under `/api/v1/`.

## Common Commands

### Setup
```bash
./bin/setup                    # Install deps, create DB, seed data
```

### Development Servers
```bash
bin/rails s -p 3000            # Rails server only
yarn dev --host                # Vite dev server (hot reload)
bundle exec sidekiq -C config/sidekiq.yml  # Background jobs
# Or use foreman/overmind with Procfile.dev to run all at once
```

### Testing
```bash
bundle exec rails test                         # All tests
bundle exec rails test test/models             # Model tests
bundle exec rails test test/controllers        # Controller tests
bundle exec rails test test/models/user_test.rb       # Single file
bundle exec rails test test/models/user_test.rb:10    # Single test (line number)
COVERAGE=true bundle exec rails test           # With SimpleCov coverage
```

### Linting
```bash
bundle exec rubocop                            # Ruby lint
bundle exec rubocop -a                         # Ruby auto-fix
bundle exec erblint --lint-all --format compact  # ERB lint
yarn lint                                      # ESLint (JS/JSX)
yarn lint:fix                                  # ESLint auto-fix
```

### Database
```bash
bundle exec rails db:migrate
bundle exec rails db:seed
rake setup                     # Reset and populate sample data
```

### Build
```bash
node esbuild.config.js         # Production JS build
```

## Architecture

### Backend (Rails)
- **Authentication**: Devise + token-based API auth via `X-Auth-Token` and `X-Auth-Email` headers
- **API controllers**: `app/controllers/api/v1/` — all inherit concerns from `app/controllers/concerns/` (`Authenticable`, `ApiResponders`, `ApiRescuable`)
- **Routes**: Modular route files loaded from `config/routes/` (api.rb, sidekiq.rb, active_admin.rb)
- **Models**: `User` (Devise, has_many :notes) and `Note` (belongs_to :user) with UUID primary keys
- **Background jobs**: Sidekiq (`app/workers/`, `app/jobs/`)
- **Admin**: ActiveAdmin at `/admin`
- **Database**: PostgreSQL with UUID primary keys

### Frontend (React)
- **Entry point**: `app/javascript/packs/application.js` → `App.jsx`
- **Components**: `app/javascript/src/components/`
- **Routing**: React Router v5 with `PrivateRoute` guarding authenticated pages
- **State**: React Context (`app/javascript/src/contexts/` — auth.jsx, user.jsx)
- **API layer**: Axios with interceptors in `app/javascript/src/apis/axios.js`
- **UI library**: NeetoBUI (`@bigbinary/neetoui`)
- **Styling**: Tailwind CSS + SCSS
- **Form handling**: Formik + Yup validation

### Request Flow
1. All routes fall through to `HomeController#index` (SPA catch-all)
2. React app boots, checks auth context
3. API calls go to `/api/v1/*` with auth token headers
4. Controllers authenticate via `Authenticable` concern, respond with JSON

## Key Conventions
- Ruby version: 3.3.5, Node: 22.13, Yarn: 1.22.x
- Pre-commit hooks via Husky + lint-staged auto-run Prettier, ESLint, and RuboCop on staged files
- Test factories use FactoryBot (`test/factories/`)
- Default dev login: `oliver@example.com` / `welcome`
- CI runs on SemaphoreCI (`.semaphore/semaphore.yml`)
