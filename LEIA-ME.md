# Projeto ENEM 2027 — PWA

Arquivos: `index.html`, `manifest.json`, `service-worker.js`, ícones SVG, painel original atualizado e `supabase.sql`.

## Hospedagem

Suba todos os arquivos mantendo-os na mesma pasta. No GitHub Pages, publique a branch/pasta `outputs` (ou copie o conteúdo para a raiz do repositório) e abra a URL HTTPS publicada. No Vercel, importe o repositório e use essa pasta como diretório publicado. O service worker requer HTTPS (localhost também funciona durante desenvolvimento).

## Instalar no Android

Abra a URL HTTPS no Chrome, toque no menu ⋮ e escolha **Instalar app** ou **Adicionar à tela inicial**. Abra o ícone instalado para iniciar em modo standalone. O service worker guarda a página, o manifesto e os ícones para abrir offline após a primeira visita.

## Supabase

Execute `supabase.sql` no SQL Editor. No painel do app, informe a URL do projeto, a chave pública (`sb_publishable_...`) e um `sync_code` aleatório privado com pelo menos 32 caracteres. Use os mesmos três valores no PC e no celular. A chave pública é enviada no cabeçalho `apikey`; não use a chave secreta. O código pessoal funciona como credencial bearer: quem obtiver esse código poderá ler e substituir o estado sincronizado. Na v26, os minutos de estudo são somados por dia. As primeiras 1, 2, 3 e 4 horas valem 1, 3, 6 e 10 Brini Points. Com saldo de abertura de −30 ou menos, os ganhos novos valem o dobro. Em dias sem estudo, os descontos aumentam de 2 em 2, começando em −4 se o saldo de abertura for +30 ou maior, ou em −2 nos demais casos. Estudar pelo menos 2 horas reinicia a sequência. O saldo anterior à migração é preservado. Editar ou excluir sessões recalcula os dias afetados. No histórico, **Editar** e **Excluir** corrigem sessões e o XP associado; se houver sessões diferentes, **Sincronizar agora** pergunta qual cópia manter; **Baixar da nuvem** aplica a cópia remota diretamente no aparelho. O app permanece local se os campos ficarem vazios.
