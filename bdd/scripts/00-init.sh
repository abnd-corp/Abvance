#!/bin/sh
# ===========================================================================
# Lancé automatiquement par l'image PostgreSQL au tout premier démarrage,
# quand le volume de données est vide (/docker-entrypoint-initdb.d).
#
# Se contente d'appeler remonter.sh : la logique de remontée est écrite une
# seule fois, et vaut aussi bien pour l'initialisation que pour un rejeu
# manuel (`make db-remonter`).
# ===========================================================================
set -eu

exec /bdd/scripts/remonter.sh
