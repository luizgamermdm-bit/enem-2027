# Catálogo curricular ENEM 2027

Este arquivo acompanha [`catalogo-conteudos-enem-2027.json`](catalogo-conteudos-enem-2027.json). É uma base de referência para revisão humana. Não foi importada para os dados pessoais do Planejamento.

## Como interpretar a base

- A Matriz de Referência do INEP explicita competências, habilidades e famílias amplas de objetos de conhecimento. O JSON separa essas famílias em `officialFamilies`.
- Os 113 registros detalhados são subdivisões pedagógicas. Eles organizam aquelas famílias em unidades que podem ser estudadas e retomadas; não afirmam que cada título é um tópico isolado exigido literalmente pelo INEP.
- `skillExamples` associa códigos H da matriz a exemplos gerais de aplicação. As descrições são paráfrases de trabalho, não transcrições oficiais nem promessa de que um assunto aparecerá em 2027.
- `priorityLevel` é uma sugestão editorial baseada em dependências e utilidade transversal. `alta` não significa frequência histórica comprovada.
- `prerequisiteIds` expressa uma rota útil, não uma ordem única. Um registro com lista vazia pode ser explorado sem esperar os demais; a lista completa está em `independentContents`.
- Todos os registros estão em `not-started`, com `evidence: []`. Só evidência do estudante pode justificar outro estado.

## Fontes

1. INEP/MEC, [Matrizes de Referência do Enem — publicação de 2026](https://download.inep.gov.br/enem/outros_documentos/enem_matriz_de_referencia_v1.pdf). Fonte principal para habilidades e famílias oficiais; a página do INEP identifica a publicação como edição de 2026.
2. MEC/CNE, [BNCC — Ensino Médio](https://www.gov.br/mec/pt-br/cne/bncc_ensino_medio.pdf). Referência complementar para competências e organização por áreas; não é cronograma de tópicos do Enem.
3. INEP, [provas e gabaritos do Enem 2025](https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos/2025). Consulta de cadernos oficiais para contextualizar formatos de aplicação. Não foi feita contagem de incidência por assunto.
4. INEP, [documentos da redação](https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/outros-documentos). Referência para a dimensão de redação e critérios publicados pelo Instituto.

## Cobertura

| Área / matéria cadastrada no app | Registros |
| --- | ---: |
| Matemática | 30 |
| Física | 11 |
| Química | 13 |
| Biologia | 11 |
| Linguagens | 18 |
| Inglês/Espanhol | 4 |
| História | 8 |
| Geografia | 8 |
| Filosofia | 5 |
| Sociologia | 5 |
| **Total** | **113** |

As quatro áreas somam Matemática (30), Ciências da Natureza (35), Linguagens (22) e Ciências Humanas e Sociais Aplicadas (26). Inglês/Espanhol está separado de Linguagens para coincidir com a matéria já aceita pelo app.

## Dependências e prioridade sugerida

As cadeias mais estruturadas incluem operações → frações → razão/proporção → proporcionalidade e porcentagem; álgebra → equações → funções; coordenadas/medidas → geometria; grandezas → cinemática → dinâmica → energia; matéria/átomos → ligações e reações → mol/estequiometria; leitura → gêneros/argumentação → redação. Ecologia, leitura inicial, cartografia, fontes históricas, artes e práticas corporais têm entradas independentes e podem ser escolhidas sem aguardar uma cadeia completa.

Foram marcados como prioridade alta sobretudo fundamentos que alimentam vários conteúdos, leitura e interpretação, argumentação, dados, ambiente/saúde, cidadania e trabalho. A classificação é uma recomendação para orientar a sequência; não foi calculada a partir de frequência de provas.

## Compatibilidade com `planning-v1.js`

O conteúdo de `contents` inclui os campos centrais que `PlanningV1.clean` aceita: `id`, `subject`, `title`, `description`, `prerequisiteIds`, `nextStep`, `priority`, `status` e `evidence`. A validação local confirmou 113 registros e preservou IDs e dependências ao passar os registros pelo normalizador.

O Planejamento v1 descarta metadados que não fazem parte do modelo pessoal, como `area`, `skillExamples`, `references`, `priorityLevel` e `sourceClassification`. Portanto, importar diretamente o catálogo perderia informação de revisão. O arquivo está separado de propósito; incorporação futura exigirá decidir como armazenar esses campos, sem fazer isso nesta etapa.

## Relação com o histórico pessoal

Não foi encontrado um backup real do estudante no projeto disponível para esta etapa. O arquivo de backup presente na pasta de testes é um fixture sintético de compatibilidade, não um histórico de estudo. Por isso não foi copiado progresso, não se inferiu domínio a partir de horas e nenhum conteúdo foi marcado em andamento ou concluído.

## Limitações e revisão humana

- O INEP publicou matrizes em 2026 e também noticiou diálogo sobre a reestruturação. Revalide os tópicos e códigos quando houver orientação final específica do Enem 2027.
- A Matriz agrupa muitos tópicos e não dá uma ordem universal entre eles. As dependências propostas são uma rota pedagógica ajustável.
- A matriz usa habilidades transversais; códigos H repetem-se em áreas diferentes. Cada objeto guarda `matrixArea` junto ao código para evitar ambiguidade.
- A opção de língua estrangeira depende da escolha entre inglês e espanhol do participante. Os quatro registros são compartilhados e devem ser filtrados/adaptados à língua escolhida.
- Revisar especialmente profundidade de História, Filosofia e Sociologia; recortes de literatura brasileira; o nível de trigonometria, probabilidade e química; e a correspondência entre habilidades H e cada subdivisão. Esses temas variam entre materiais didáticos e o recorte da prova.
- As provas de 2025 serviram como conferência de contexto, não como análise estatística de incidência. Nenhuma previsão de assuntos prováveis foi feita.
