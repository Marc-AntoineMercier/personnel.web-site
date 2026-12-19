# Makefile - raccourcis pour le projet (npm + Vite + Solid 2.0)
# Fonctionne sous Git Bash, PowerShell et cmd (commandes portables).

NPM ?= npm
NPX ?= npx

.DEFAULT_GOAL := help

.PHONY: build-pages help install ci dev build preview serve test test-watch coverage \
        lint lint-fix typecheck check clean clean-all reinstall update outdated

help: ## Affiche cette aide
	@echo Commandes disponibles :
	@echo   make install     - Installe les dependances
	@echo   make ci          - Installation propre depuis package-lock.json
	@echo   make dev         - Lance le serveur de developpement Vite
	@echo   make build       - Construit le site statique dans dist/
	@echo   make build-pages - Build avec le chemin de base GitHub Pages
	@echo   make preview     - Build puis previsualise le site construit
	@echo   make serve       - Previsualise le dernier build sans rebuild
	@echo   make test        - Lance les tests une fois
	@echo   make test-watch  - Lance les tests en mode watch
	@echo   make coverage    - Lance les tests avec couverture
	@echo   make lint        - Analyse le code avec oxlint
	@echo   make lint-fix    - Corrige automatiquement avec oxlint
	@echo   make typecheck   - Verifie les types TypeScript
	@echo   make check       - lint + typecheck + test
	@echo   make clean       - Supprime dist/ et les caches
	@echo   make clean-all   - clean + supprime node_modules/
	@echo   make reinstall   - clean-all puis install
	@echo   make update      - Met a jour les dependances
	@echo   make outdated    - Liste les dependances obsoletes

# --- Dependances -------------------------------------------------------------

install:
	$(NPM) install

ci:
	$(NPM) ci

update:
	$(NPM) update

outdated:
	-$(NPM) outdated

# --- Developpement -----------------------------------------------------------

dev:
	$(NPM) run dev

build:
	$(NPM) run build

build-pages:
	node -e "process.env.BASE_PATH='/personnel.web-site/'; process.env.SITE_URL='https://marc-antoinemercier.github.io'; require('child_process').execSync('npm run build', {stdio:'inherit'})"

preview: build
	$(NPM) run serve

serve:
	$(NPM) run serve

# --- Qualite -----------------------------------------------------------------

test:
	$(NPX) vitest run

test-watch:
	$(NPM) run test

coverage:
	$(NPX) vitest run --coverage

lint:
	$(NPM) run lint

lint-fix:
	$(NPX) oxlint src tests --fix

typecheck:
	$(NPX) tsc --noEmit

check: lint typecheck test

# --- Nettoyage ---------------------------------------------------------------

clean:
	node -e "for (const d of ['dist','.output','.vinxi','node_modules/.vite','node_modules/.vitest']) require('fs').rmSync(d,{recursive:true,force:true})"

clean-all: clean
	node -e "require('fs').rmSync('node_modules',{recursive:true,force:true})"

reinstall: clean-all install
