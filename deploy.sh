#!/usr/bin/env bash
# Publica o Mão Firme na VPS (Docker, porta 8085 só em 127.0.0.1).
# Uso: VPS=ubuntu@IP SSH_KEY=caminho/da/chave ./deploy.sh
# Não toca em /home/ubuntu/consultorfin nem na porta 8000.
set -euo pipefail

: "${VPS:?defina VPS=usuario@host}"
DEST="${DEST:-/opt/mao-firme}"
PORTA=8085
SSH_OPTS="${SSH_KEY:+-i $SSH_KEY} ${SSH_EXTRA:-}"

# Confere que todo arquivo do cache (sw.js) e todo import existe aqui. Evita publicar
# pela metade quando o OneDrive ainda não terminou de sincronizar.
ARQUIVOS=$(node tools/conferir.mjs) || { echo "Abortado: sincronize a pasta (OneDrive) e tente de novo." >&2; exit 1; }
echo "Conferidos: $(echo $ARQUIVOS | wc -w) arquivos."

npm test --silent

# Cópia publicada com endereços versionados (o Cloudflare guarda JS/CSS por 4 h).
node tools/versionar.mjs

ssh $SSH_OPTS "$VPS" "set -e
  if [ ! -d '$DEST' ] && ss -ltn | grep -q ':$PORTA '; then
    echo 'ERRO: porta $PORTA já está em uso por outro serviço' >&2; exit 1
  fi
  sudo mkdir -p '$DEST' && sudo chown \"\$USER\" '$DEST'"

tar --exclude=node_modules --exclude=.git --exclude=tests --exclude='*.md' \
  -czf - -C .build public -C .. nginx.conf docker-compose.yml \
  | ssh $SSH_OPTS "$VPS" "tar -xzf - -C '$DEST'"

ssh $SSH_OPTS "$VPS" "set -e
  cd '$DEST' && docker compose up -d
  # o tar recria o nginx.conf e o contêiner continua preso ao arquivo antigo: se mudou,
  # valida o novo num contêiner temporário e só então reinicia
  if ! docker compose exec -T mao-firme cat /etc/nginx/conf.d/default.conf | cmp -s - nginx.conf; then
    docker compose run --rm --no-deps -T mao-firme nginx -t
    docker compose restart mao-firme
  fi
  sleep 2
  curl -fsS -o /dev/null -w 'HTTP %{http_code}\n' http://127.0.0.1:$PORTA/
  for f in $ARQUIVOS; do
    curl -fsS -o /dev/null http://127.0.0.1:$PORTA/\$f || { echo \"ERRO: \$f não responde 200\" >&2; exit 1; }
  done
  echo 'Todos os arquivos respondem 200.'"

echo "No ar em 127.0.0.1:$PORTA. Falta o hostname no Cloudflare Tunnel (treino.<domínio> -> http://127.0.0.1:$PORTA)."
