# Projeto ENEM 2027 — PWA de estudos

O projeto é uma PWA sem etapa de compilação. `index.html` contém o painel e os fluxos de registro. Os módulos carregados pela página cuidam de XP e marcos (`study-v28.js`), do modelo de conteúdos (`planning-v1.js`), de atividades e minutos (`activity-v33.js`, `study-ui-v28.js`), do histórico mensal (`month-history-v30.js`) e dos indicadores de área (`design-v31.js`).

## Registrar e acompanhar sessões

Uma sessão pode ter várias matérias e atividades, com minutos distribuídos e editáveis. O tempo da sessão é contado uma vez nos resumos. O XP automático soma `minutos da atividade ÷ 60 × peso`, arredonda ao final e aceita correção manual. Pesos por hora: aula/conteúdo novo 15, exercícios 20, revisão 15, redação 40, simulado 60, correção 10, leitura/resumo 10 e anotações 10.

As sessões aparecem no histórico por mês, podem ser buscadas, editadas ou excluídas. O XP acumulado é permanente: corrigir ou excluir uma sessão não reduz XP já concedido. Marcos semanais: 3h +20 XP, 6h +40 XP e 10h +100 XP, reiniciando na segunda. Marcos totais: 10h +100, 25h +150, 50h +250 e 100h +400 XP. Marcos totais atingidos antes da ativação do controle são marcados sem pagamento retroativo. O XP de marcos já creditado não é retirado após editar sessões.

## Planejamento

A área Planejamento mantém um cardápio de conteúdos flexível, sem calendário por matéria. Cada conteúdo registra matéria, título, descrição, pré-requisitos, estado de aprendizagem, dificuldade, próximo passo, evidências e sessões vinculadas. Estados: Não iniciado, Em andamento, Praticando, Consolidado e Revisão pendente.

Sessões podem ser associadas a um conteúdo, mas não alteram o estado de aprendizagem. O estudante registra uma evidência (explicação, anotação, exercícios, correção, revisão ou redação) e escolhe explicitamente o estado observado. As recomendações apresentam Prioridade, Continuidade e Livre escolha; conteúdos com pré-requisitos ainda não consolidados ficam visíveis em uma lista de bloqueados. Conteúdos antigos não são convertidos automaticamente em progresso. Arquivos de backup antigos continuam válidos: se não tiverem o campo `planning`, ele começa vazio.

Planejamento não dá XP, não reduz XP e não cria penalidades por metas não cumpridas. O sistema atual de Brini Points fica separado: os ganhos progressivos por horas completas (1, 3, 6, 10, 15...) e a sequência de descontos de dias sem estudo continuam como estavam; Raid Days podem dobrar os ganhos elegíveis até 2x. A primeira semana de Raid é 28/12/2026 a 03/01/2027; depois, o sorteio ocorre por semana de segunda a domingo. Com saldo de abertura semanal de −16 ou menor, são dois Raid Days; com −15 ou maior, um.

O catálogo curricular revisado está em `catalogo-conteudos-enem-2027-revisado.json`. Ao carregar, o Planejamento adiciona automaticamente os conteúdos ausentes e salva uma cópia local anterior. O cadastro manual fica recolhido. A seção oferece filtros de área, matéria, estado, bloqueio e busca. A importação não infere estado a partir das sessões e não envia dados à nuvem. Após aplicar o catálogo, a sincronização automática fica pausada até o usuário escolher **Sincronizar agora**. O botão **Atualizar catálogo** permite reaplicar o catálogo e baixar uma cópia anterior. Conteúdos importados guardam versão e valores de catálogo usados; em atualizações futuras, os campos ainda não editados podem atualizar, e edições pessoais são preservadas e mostradas para decisão. Correspondências com cadastros pessoais são vinculadas sem trocar o estado, evidências, sessões ou campos pessoais.

## Dados, backup e sincronização

O estado local fica em `localStorage` na chave `projeto_enem_2027_eras_v1`. O botão Exportar gera JSON completo; importar um backup antigo é compatível com os campos novos. O app também mantém uma cópia local antes de substituir dados durante a sincronização.

A nuvem é opcional. Para sincronizar entre aparelhos, execute `supabase.sql` no SQL Editor do Supabase e configure a URL, a chave pública `sb_publishable_...` e um `sync_code` aleatório privado de pelo menos 32 caracteres. Use os mesmos valores em cada aparelho. Não use a chave secreta do Supabase. O `sync_code` dá acesso aos dados; não o compartilhe. O planejamento é incluído no backup e na assinatura/mesclagem da sincronização.

## Testes

Com Node.js instalado, rode `node --test tests/*.test.cjs`. Os testes cobrem XP, atividades, histórico mensal, Brini Points, Raid Days, planejamento, recomendações, pré-requisitos e reconciliação do catálogo. `tests/mobile-v30.html` e `tests/mobile-preview-v31.html` são páginas de verificação visual.

## Publicação e instalação

Publique os arquivos da pasta na raiz do GitHub Pages. O Service Worker (`service-worker.js`) atualiza o cache quando a versão muda. Para instalar no Android, abra o endereço HTTPS no Chrome e escolha **Instalar app** ou **Adicionar à tela inicial**. Após atualizar a PWA, recarregue o app para ativar os novos arquivos. O app também abre offline depois da primeira visita.
