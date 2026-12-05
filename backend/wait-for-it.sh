#!/usr/bin/env bash
# Espera a que el host y puerto estén disponibles

host="$1"
shift
cmd="$@"

until nc -z "$host" 3306; do
  echo "Esperando a MySQL ($host:3306)..."
  sleep 1
done

exec $cmd
