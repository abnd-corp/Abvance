# ---------------------------------------------------------------------------
# Service `bdd` — PostgreSQL 18, image Alpine.
#
# Les scripts SQL ne sont pas copiés dans l'image : ils sont montés depuis le
# dépôt (voir compose.yaml), pour qu'une modification soit prise en compte
# sans reconstruire quoi que ce soit.
# ---------------------------------------------------------------------------

FROM postgres:18-alpine

# Messages du serveur en français.
ENV LANG=fr_FR.utf8

# Le script d'initialisation joué au premier démarrage. Le reste de bdd/ est
# monté en volume.
COPY scripts/00-init.sh /docker-entrypoint-initdb.d/00-init.sh

HEALTHCHECK --interval=5s --timeout=5s --start-period=15s --retries=10 \
    CMD pg_isready -U "${POSTGRES_USER:-abvance}" -d "${POSTGRES_DB:-abvance}" || exit 1
