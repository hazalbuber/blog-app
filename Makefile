# Blog app — common commands. Run `make` or `make help` to list them.
# Note: recipe lines must start with a TAB, not spaces.

COMPOSE      := docker compose -f docker-compose.yml
COMPOSE_DEV  := docker compose -f docker-compose.yml -f docker-compose.dev.yml

.DEFAULT_GOAL := help
.PHONY: help dev dev-build up rebuild prod build down logs ps clean \
        test test-backend test-frontend

help: ## List available commands
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'

# ---------- Docker ----------

dev: ## Start the dev stack (hot reload) in the foreground
	$(COMPOSE_DEV) up --build

up: ## Start the dev stack (hot reload) in the background
	$(COMPOSE_DEV) up -d

rebuild: ## Rebuild dev images and start (after package.json / Dockerfile changes)
	$(COMPOSE_DEV) up -d --build

prod: ## Build and start the production stack in the background
	$(COMPOSE) up -d --build

build: ## Build the production images only
	$(COMPOSE) build

down: ## Stop and remove containers (volumes are kept)
	$(COMPOSE_DEV) down

logs: ## Follow logs of all services
	$(COMPOSE) logs -f

ps: ## Show running services
	$(COMPOSE) ps

clean: ## Stop everything AND delete volumes (database + uploads are lost!)
	$(COMPOSE_DEV) down -v


# ---------- Tests ----------

test: test-backend test-frontend ## Run all unit tests

test-backend: ## Run backend unit tests
	cd backend && bun test

test-frontend: ## Run frontend unit tests
	cd frontend && bun test