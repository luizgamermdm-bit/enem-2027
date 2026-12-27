# Publicação

Quando o usuário pedir para publicar, siga esta ordem:

1. Execute `git push` normal.
2. Se a rede for bloqueada, peça aprovação ao usuário e execute o push fora do sandbox.
3. Se falhar, use Computer Use para publicar pelo PowerShell ou pelo GitHub no navegador.
4. Somente como última opção, pois consome créditos do usuário, use o app Antigravity, pela janela aberta ou pelo ícone na área de trabalho, e peça para fazer `git push` desta pasta.

Nunca use `push --force`, apague commits ou salve senha ou token. Se o remoto estiver à frente, avise o usuário antes de mesclar. Se algo falhar, informe o erro exato.

## Como abrir o Antigravity

A abertura foi testada em 26/12/2026. O Windows registra o app como `electron.app.Antigravity`. Para abrir sem publicar nada, use:

```powershell
Start-Process explorer.exe -ArgumentList 'shell:AppsFolder\electron.app.Antigravity' -WindowStyle Hidden
```

O executável instalado foi identificado em `C:\Users\luiz\AppData\Local\Programs\antigravity\Antigravity.exe`. Confira se a janela do Antigravity apareceu antes de continuar. Abrir o app por si só não autoriza publicar.

### Publicação pelo navegador

Se for necessário publicar pelo navegador, abra o “Antigravity”, onde o usuário informa que o projeto está salvo para publicação no GitHub. Adicione os arquivos locais necessários ao navegador para envio, pois ele não os lê automaticamente.

Quando for necessário usar o Antigravity, abra o app pelo método acima e procure o chat “Hi” do projeto ENEM 2027. Confirme que é o projeto correto antes de continuar. Use essa opção apenas como último recurso, conforme a ordem de publicação.

## Chrome para publicação

O usuário indica que o GitHub está conectado no perfil do Chrome “Luiz gamer MDM”, identificado pela foto do Goku. Ao publicar pelo navegador, procure esse perfil e confirme a conta GitHub do repositório. Se houver pedido de senha ou autenticação adicional, deixe o usuário concluir o login. Envie os arquivos locais necessários pelo formulário do GitHub.
