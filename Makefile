# ---------------------------------------------------------------------------
# abvance — point d'entrée unique.
#
# Tout passe par Docker : rien à installer sur la machine à part Docker
# et make. `make` seul affiche l'aide.
# ---------------------------------------------------------------------------

SHELL := /bin/bash
.DEFAULT_GOAL := help

COMPOSE := docker compose
URL_FRONT := http://localhost:5173

.PHONY: help install up down restart build rebuild deps logs ps shell open \
        db-remonter db-reset psql typecheck clean

help: ## Affiche cette aide
	@echo ""
	@echo "  abvance — commandes disponibles"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
		| awk 'BEGIN {FS = ":.*?## "}; {printf "    \033[36m%-13s\033[0m %s\n", $$1, $$2}'
	@echo ""

## ---------------------------------------------------------------------------
## Cycle de vie
## ---------------------------------------------------------------------------

install: ## Première installation : .env avec secrets générés, puis images
	@if [ ! -f .env ]; then \
		cp .env.example .env; \
		jwt=$$(openssl rand -hex 32); \
		mdp=$$(openssl rand -base64 18 | tr -d '/+=' | head -c 20); \
		sed -i "s|^JWT_SECRET=.*|JWT_SECRET=$$jwt|" .env; \
		sed -i "s|^ABVANCE_ADMIN_MOTDEPASSE=.*|ABVANCE_ADMIN_MOTDEPASSE=$$mdp|" .env; \
		echo ""; \
		echo "  ✓ .env créé"; \
		echo ""; \
		echo "  ┌─────────────────────────────────────────────┐"; \
		echo "  │  Compte administrateur                      │"; \
		echo "  │  admin@abvance.local                        │"; \
		printf  "  │  %-42s │\n" "$$mdp"; \
		echo "  └─────────────────────────────────────────────┘"; \
		echo ""; \
		echo "  Ce mot de passe est aussi dans .env (hors git)."; \
	else \
		echo "  • .env existe déjà, laissé en l'état"; \
	fi
	@$(COMPOSE) build
	@echo ""
	@echo "  ✓ Prêt. Lancer : make up"

up: ## Démarre la stack
	@$(COMPOSE) up -d
	@echo ""
	@echo "  Front  $(URL_FRONT)"
	@echo "  API    http://localhost:3000"
	@echo ""

down: ## Arrête la stack
	@$(COMPOSE) down

restart: ## Redémarre la stack
	@$(COMPOSE) restart

build: ## Construit les images
	@$(COMPOSE) build

rebuild: ## Reconstruit les images sans cache
	@$(COMPOSE) build --no-cache

deps: ## À lancer après tout ajout de dépendance dans un package.json
	@$(COMPOSE) up -d --build --force-recreate --renew-anon-volumes
	@echo ""
	@echo "  ✓ dépendances réinstallées"

## ---------------------------------------------------------------------------
## Base de données
## ---------------------------------------------------------------------------

db-remonter: ## Rejoue tous les scripts SQL (idempotent, ne perd rien)
	@$(COMPOSE) exec -e ABVANCE_ADMIN_MOTDEPASSE="$$(grep ^ABVANCE_ADMIN_MOTDEPASSE .env | cut -d= -f2-)" \
		bdd /bdd/scripts/remonter.sh

db-reset: ## Détruit la base et la remonte de zéro (DONNÉES PERDUES)
	@$(COMPOSE) rm -sf bdd
	@docker volume rm -f abvance_bdd_data
	@$(COMPOSE) up -d bdd
	@echo "  Attente de la base…"
	@until $(COMPOSE) exec -T bdd pg_isready -U $${POSTGRES_USER:-abvance} >/dev/null 2>&1; do sleep 1; done
	@$(COMPOSE) up -d
	@echo "  ✓ base repartie de zéro"

psql: ## Ouvre une session psql
	@$(COMPOSE) exec bdd psql -U $${POSTGRES_USER:-abvance} -d $${POSTGRES_DB:-abvance}

## ---------------------------------------------------------------------------
## Observation
## ---------------------------------------------------------------------------

logs: ## Suit les logs (make logs s=back pour un seul service)
	@$(COMPOSE) logs -f --tail=100 $(s)

ps: ## État des conteneurs
	@$(COMPOSE) ps

shell: ## Ouvre un shell dans un service (make shell s=back)
	@$(COMPOSE) exec $${s:-front} sh

typecheck: ## Vérifie les types du front et du back
	@$(COMPOSE) exec front npx vue-tsc --noEmit && echo "  ✓ front"
	@$(COMPOSE) exec back npx tsc --noEmit && echo "  ✓ back"

open: ## Ouvre le front dans le navigateur
	@echo ""
	@echo "  Navigateur intégré à VS Code :"
	@echo "    Ctrl+Shift+P  →  Run Task  →  abvance : ouvrir le front"
	@echo ""
	@xdg-open "$(URL_FRONT)" >/dev/null 2>&1 \
		|| echo "  Ouvrir manuellement : $(URL_FRONT)"

## ---------------------------------------------------------------------------
## Nettoyage
## ---------------------------------------------------------------------------

clean: ## Arrête tout et supprime volumes et images du projet
	@$(COMPOSE) down -v --rmi local --remove-orphans
