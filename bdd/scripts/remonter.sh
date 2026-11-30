#!/bin/sh
# ===========================================================================
# Remonte la base à partir des fichiers SQL du dépôt.
#
# L'ordre n'est pas alphabétique, il suit les dépendances :
#
#   1. users/          rôles PostgreSQL — tout le reste leur donne des droits
#   2. schema.sql      schémas, extensions, types
#   3. dbo/function/   les tables s'en servent pour leurs triggers
#   4. dbo/tables/     structure
#   5. dbo/views/      lisent les tables
#   6. dbo/procedure/  écrivent dans les tables
#   7. seed.sql        compte d'amorçage
#
# Idempotent : chaque fichier est écrit en CREATE ... IF NOT EXISTS ou
# CREATE OR REPLACE, le script peut donc être rejoué sans dommage.
#
# Usage :
#   ./remonter.sh              depuis l'hôte, via docker compose
#   make db-remonter           équivalent
# ===========================================================================
set -eu

RACINE="$(cd "$(dirname "$0")/.." && pwd)"
BASE="${POSTGRES_DB:-abvance}"
UTILISATEUR="${POSTGRES_USER:-abvance}"

ADMIN_EMAIL="${ABVANCE_ADMIN_EMAIL:-admin@abvance.local}"
ADMIN_NOM="${ABVANCE_ADMIN_NOM:-Administrateur}"
ADMIN_MOT_DE_PASSE="${ABVANCE_ADMIN_MOTDEPASSE:-}"

if [ -z "$ADMIN_MOT_DE_PASSE" ]; then
    echo "✗ ABVANCE_ADMIN_MOTDEPASSE n'est pas défini."
    echo "  Renseignez-le dans .env : aucun mot de passe par défaut n'est prévu,"
    echo "  une valeur connue d'avance serait une porte ouverte sur toute instance."
    exit 2
fi

# ON_ERROR_STOP : sans lui, psql continue après une erreur et laisse une base
# à moitié construite, ce qui est bien pire qu'un échec net.
executer() {
    echo "  → ${1#"$RACINE"/}"
    psql --username "$UTILISATEUR" --dbname "$BASE" \
         --set ON_ERROR_STOP=1 --quiet \
         --file "$1"
}

# Joue tous les .sql d'un dossier, par ordre alphabétique. Un dossier absent
# ou vide n'est pas une erreur : tous les schémas n'ont pas de vues.
executer_dossier() {
    dossier="$1"
    [ -d "$dossier" ] || return 0

    for fichier in "$dossier"/*.sql; do
        [ -e "$fichier" ] || return 0
        executer "$fichier"
    done
}

echo "Remontée de la base « $BASE »"
echo ""

echo "1. Rôles PostgreSQL"
executer_dossier "$RACINE/users"

echo "2. Schémas, extensions, types"
executer "$RACINE/abvance/schema.sql"

# Chaque schéma est un dossier sous abvance/. En ajouter un (audit,
# referentiel…) ne demande aucune modification de ce script.
for schema in "$RACINE"/abvance/*/; do
    nom_schema="$(basename "$schema")"
    echo "3. Schéma « $nom_schema »"

    echo "   fonctions"
    executer_dossier "$schema/function"
    echo "   tables"
    executer_dossier "$schema/tables"
    echo "   vues"
    executer_dossier "$schema/views"
    echo "   procédures"
    executer_dossier "$schema/procedure"
done

echo "4. Compte d'amorçage"
psql --username "$UTILISATEUR" --dbname "$BASE" \
     --set ON_ERROR_STOP=1 --quiet \
     --set admin_email="$ADMIN_EMAIL" \
     --set admin_nom="$ADMIN_NOM" \
     --set admin_mot_de_passe="$ADMIN_MOT_DE_PASSE" \
     --file "$RACINE/abvance/seed.sql"

echo ""
echo "✓ Base remontée. Compte : $ADMIN_EMAIL"
