# Auditoria pedagógica do catálogo ENEM 2027

## Escopo e conclusão

Auditoria do catálogo original `catalogo-conteudos-enem-2027.json`, sem importá-lo e sem alterar o aplicativo. A revisão gerou `catalogo-conteudos-enem-2027-revisado.json`; o original foi preservado.

O catálogo original cobria as quatro áreas como mapa inicial, mas não cobria com equilíbrio algumas famílias explicitadas pelo INEP. Havia lacunas em funções trigonométricas/ciclo, geometria analítica, estática e quantidade de movimento, gases e química nuclear, diversidade biológica, períodos históricos, entre outros. A associação de habilidades também precisava de precisão: vários registros tinham códigos H acompanhados pela mesma descrição genérica, sem explicar o que cada habilidade oficial significa.

## Cobertura e diferenças de quantidade

| Matéria | Original | Revisado | Diferença |
| --- | ---: | ---: | ---: |
| Matemática | 30 | 34 | +4 |
| Física | 11 | 14 | +3 |
| Química | 13 | 16 | +3 |
| Biologia | 11 | 16 | +5 |
| Linguagens | 18 | 19 | +1 |
| Inglês/Espanhol | 4 | 4 | 0 |
| História | 8 | 13 | +5 |
| Geografia | 8 | 10 | +2 |
| Filosofia | 5 | 7 | +2 |
| Sociologia | 5 | 6 | +1 |
| **Total** | **113** | **139** | **+26** |

As quatro áreas ficam com 34 conteúdos de Matemática, 46 de Ciências da Natureza, 23 de Linguagens e 36 de Ciências Humanas. A contagem serve para mostrar cobertura, não importância relativa nem proporção de questões na prova.

### Conteúdos adicionados

- **Matemática:** funções polinomiais e racionais; ciclo trigonométrico e funções trigonométricas; geometria analítica; simetria e transformações geométricas.
- **Física:** impulso, quantidade de movimento e movimento circular; equilíbrio, torque e rotação; radiação e física nuclear.
- **Química:** gases; transformações nucleares e radioatividade; polímeros e macromoléculas.
- **Biologia:** divisão celular e expressão gênica; sistemática e diversidade; reprodução e embriologia; fisiologia vegetal; imunologia.
- **Linguagens:** movimentos e formas da literatura brasileira.
- **História:** Antiguidade; sociedades medievais; mundo moderno e expansão atlântica; Brasil colonial; histórias africanas e diásporas.
- **Geografia:** território e regionalização do Brasil; recursos naturais, energia e conflitos socioambientais.
- **Filosofia:** tradições antiga/medieval e moderna/contemporânea.
- **Sociologia:** teorias e métodos sociológicos.

## Duplicação e fragmentação

Não encontrei IDs duplicados. Há interseções propositais entre Química, Biologia e Geografia em ambiente e recursos, e entre Literatura, Artes e História em cultura e patrimônio. Elas são ângulos diferentes de análise, não repetição integral do mesmo conteúdo.

Algumas subdivisões adjacentes podem ser combinadas conforme a preferência de estudo: razão/proporção e regra de três; os registros de funções; média e dispersão; literatura brasileira e movimentos literários. Mantive esses recortes porque permitem evidências e próximos passos diferentes. A revisão explicita a fronteira de funções polinomiais/racionais em relação a funções afim e quadrática.

## Pré-requisitos

O grafo revisado não tem ciclos nem referências quebradas. Mantém sequências úteis, por exemplo operações → frações → razão/proporção → proporcionalidade/porcentagem; álgebra → equações → funções; grandezas → movimento → dinâmica/energia; matéria → estrutura atômica → ligações/reações.

Na versão original, alguns vínculos podiam bloquear exploração de assuntos que não dependem universalmente daquele conteúdo. A revisão removeu os pré-requisitos obrigatórios de saúde e de química/ambiente, por serem contextualizáveis sem dominar previamente um único tópico. As dependências restantes continuam sendo propostas pedagógicas e não uma ordem universal. No Planejamento atual, um pré-requisito não consolidado ainda pode bloquear a recomendação automática daquele conteúdo; não alterei esse comportamento do app.

## Prioridades

No original, 66 de 113 conteúdos eram de prioridade alta, mas cada registro não explicava o motivo. No revisado, são 63 de 139. Cada conteúdo agora tem `priorityRationale`: alta quando sustenta outros tópicos no próprio grafo ou quando foi identificada como transversal; média para recortes mais delimitados. Esse critério é visível e reproduzível, mas continua sendo uma escolha pedagógica, não uma análise de frequência de questões.

## Fontes e distinção oficial/pedagógica

- A referência principal é a [Matriz de Referência do Enem publicada pelo INEP/MEC em 2026](https://download.inep.gov.br/enem/outros_documentos/enem_matriz_de_referencia_v1.pdf). O [portal do INEP](https://www.gov.br/inep/pt-br/centrais-de-conteudo/acervo-linha-editorial/publicacoes-institucionais/avaliacoes-e-exames-da-educacao-basica/matrizes-de-referencia-enem/) informa que a publicação reúne competências, habilidades e objetos de conhecimento. A revisão ampliou `officialFamilies` para refletir melhor as famílias de Matemática, Natureza e Linguagens e manteve a organização ampla de Humanas.
- A [BNCC do Ensino Médio](https://www.gov.br/mec/pt-br/cne/bncc_ensino_medio.pdf) orienta as competências e a organização por áreas. Não foi tratada como lista de assuntos de prova.
- As [provas e gabaritos oficiais do Enem 2025](https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos/2025) foram consideradas como contexto de aplicação, sem alegar análise estatística de incidência.
- A [página de documentos de redação do INEP](https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/outros-documentos) sustenta o recorte de redação.

Todos os 139 registros detalhados ficam classificados como `subdivisao_pedagogica`. A lista `officialFamilies` contém somente agrupamentos amplos da matriz. Em `skillExamples`, códigos H agora vêm com uma paráfrase da habilidade correspondente à área e com uma aplicação sugerida ao conteúdo. A ligação do código ao tópico é proposta pelo catálogo; não é uma afirmação do INEP de que aquele título é habilidade oficial isolada.

## Histórico do estudante

Não recebi um backup real nesta etapa e não encontrei um no projeto. O arquivo `tests/legacy-backup-fixture.json` é fictício e foi excluído dessa análise. Não houve personalização baseada em histórico. Todos os conteúdos revisados continuam `not-started`, com evidências vazias; não marquei nenhum como dominado ou concluído.

## Validação e limites

Validei 139 IDs únicos, estados iniciais, dependências existentes, ausência de ciclos, preenchimento das justificativas de prioridade e passagem dos conteúdos pelo normalizador `PlanningV1.clean`. O normalizador mantém os campos centrais, mas descarta metadados de auditoria como áreas, fontes, justificativas e paráfrases de habilidade; por isso o arquivo revisado não foi importado.

A revisão docente continua necessária para conferir cada associação tópico–habilidade, especialmente nos conteúdos de Filosofia, Sociologia, Literatura e nos recortes interdisciplinares. O catálogo não estima incidência e não substitui a documentação específica que o INEP possa publicar para o Enem 2027.
