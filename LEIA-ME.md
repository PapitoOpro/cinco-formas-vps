# Mão Firme: publicar na VPS

Site estático: não tem banco de dados, senha nem back-end. Os exemplos usam
`guitarra.seudominio.com.br`; troque pelo seu endereço.

## Opção A: com Docker

1. Copie esta pasta para a VPS, por exemplo em `/opt/mao-firme`.
2. Dentro dela, rode `docker compose up -d`.
3. Teste na própria VPS: `curl -I http://127.0.0.1:8085` deve responder `200`.
4. Aponte o seu proxy ou túnel (Nginx, Caddy, Traefik, Cloudflare Tunnel) para `http://127.0.0.1:8085`.
   A porta só atende dentro da VPS. Se a 8085 estiver em uso, troque no `docker-compose.yml`.
   Se o proxy também roda em Docker, coloque os dois na mesma rede e aponte para `mao-firme:80`.

## Opção B: com o Nginx já instalado

1. Copie a pasta `public` para `/var/www/mao-firme`.
2. Crie um site usando o `nginx.conf` como base, trocando `server_name` e `root`.
3. Rode `nginx -t` e depois `systemctl reload nginx`.

## Cloudflare

1. Crie o registro DNS do subdomínio, como você fez com os outros sistemas.
2. Confira se nenhuma regra do Cloudflare Access cobre o subdomínio (uma regra `*.seudominio` cobriria).
   Este site é público; os outros sistemas devem continuar protegidos.
3. O endereço precisa abrir em HTTPS. Sem isso, instalar no celular e usar offline não funcionam.

## Depois de publicar

- No celular, use "Adicionar à tela inicial" para instalar como aplicativo.
- No iPhone com iOS 17 ou mais novo, o som sai mesmo no modo silencioso. Em versões anteriores, desligue o modo silencioso.
- Para atualizar, troque os arquivos de `public`. O visitante recebe a versão nova ao recarregar.
