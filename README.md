# s.ai

> Descubra em segundos onde sua turma está travando — e o que revisar.

Projeto do **Hack Brasil 2026** — trilha **Acesso à educação**.

Plataforma para professores do ensino médio público (foco em ENEM). O professor envia seus materiais de apoio, a IA gera questões a partir deles e, com as respostas dos alunos, o sistema mostra **onde estão as lacunas** de cada aluno e da turma — e o que revisar para cobri-las.

## Para avaliadores

- **Demo online:** https://s-ai-phi.vercel.app
- **Professora:** `professora@demo.s-ai.dev`. A senha não fica no repositório (quem a tem pode gastar a cota de IA).
- **Aluno:** `ana@demo.s-ai.dev` (2ºA) ou `rafael@demo.s-ai.dev` (3ºB). A senha dos alunos fictícios está em [`scripts/seed.mjs`](scripts/seed.mjs). Também dá para criar uma conta em `/cadastro` com o código de convite da turma.
- Todos os dados da demo são fictícios.

**Roteiro de 5 minutos**

1. **Professora → Diagnóstico → 2ºA.** O mapa tópico × aluno mostra a lacuna em *Segunda Lei (F = m·a)*, o equívoco mais frequente ("multiplica a força pela massa em vez de dividir") e o resumo do que revisar. Na 3ºB, a lacuna é outra: *Ação e Reação*.
2. **Gerar reforço** na lacuna: a IA cria uma atividade cujos distratores testam os equívocos daquela turma.
3. **Atividades → uma atividade → Mesa de revisão:** as dissertativas corrigidas pela IA, em pílulas por critério. Um clique troca *atendido → parcial → não atendido* e a nota se recalcula na hora, sem chamar a IA.
4. **Aluno (Ana):** resultado com feedback e o trecho do material a revisar, o plano "Revise primeiro" e o reforço.

## Como funciona

1. **Professor** cria turmas e compartilha um código de convite com os alunos.
2. Envia **materiais de apoio** (PDF com texto ou texto colado); a IA sugere os tópicos e a disciplina, e o professor confirma.
3. A IA gera **questões**: múltipla escolha, com cada alternativa errada ligada a um equívoco, e dissertativas com rubrica. O professor revisa, ajusta e publica a **atividade**, e pode duplicá-la para turmas paralelas.
4. **Aluno** responde pelo celular, com rascunho salvo no aparelho, e, depois de enviar tudo, recebe **feedback** personalizado, apontando o trecho do material a revisar.
5. Professor vê o **diagnóstico**: mapa de domínio por tópico × aluno, lacunas, equívocos mais frequentes e um resumo da IA com o que revisar. Exporta em CSV, copia para o WhatsApp ou imprime em PDF.
6. **Age sobre a lacuna:** com um clique, a IA gera uma **atividade de reforço** cujos distratores testam os equívocos daquela turma.
7. **Acompanha** a evolução do domínio a cada atividade (o reforço fechou a lacuna?) e o detalhe de cada aluno.
8. **Revisão por disciplina (ENEM):** o aluno vê o domínio agrupado por disciplina e recebe um plano "Revise primeiro" com link para a página do material onde mais errou.

### Notas assistidas: a IA sugere, a professora decide

As dissertativas são corrigidas por **rubrica em blocos** ("pílulas"): critérios positivos com peso (+50%, +30%…) e penalidades (desconto ou teto de nota).

- **Regras da prova**, declaradas antes da correção: aceitar erro em cascata (ECF), aceitar método equivalente, focar no conceito (ignorar ortografia) e proibir método não ensinado. Podem ser salvas como padrão da professora por disciplina.
- **Calibração:** antes de publicar, a IA gera respostas simuladas (forte, média e fraca) para a professora conferir se a rubrica está no rigor certo.
- **Trava de revisão (opcional):** as objetivas saem na hora, mas a nota da dissertativa só chega ao aluno depois que a professora libera.
- **Mesa de revisão:** respostas agrupadas por questão e priorizadas por baixa confiança, erro em cascata e sinais de colagem de texto. A professora alterna pílulas, comenta, libera ou tira a entrega do Diagnóstico.
- Os critérios não atingidos entram no Diagnóstico junto com os equívocos das objetivas.

## Como a IA é usada — e onde não é

| Etapa | Quem faz |
|---|---|
| Tópicos, questões, distratores e rubricas | IA (Gemini), a partir dos trechos do material recuperados por busca vetorial (pgvector) |
| Correção da dissertativa | A IA só diz se cada critério foi atendido e cita a evidência no texto do aluno. **A nota é calculada por um motor determinístico** ([`src/lib/nota-rubrica.ts`](src/lib/nota-rubrica.ts), com testes) |
| Diagnóstico: domínio, lacunas, equívocos | **Sem IA:** agregação em SQL ([migration](supabase/migrations/20261126203000_rubrica_v2_telemetria_diagnostico_rpc.sql)) |
| Resumo do diagnóstico e feedback do aluno | IA narra os números já calculados. Se a cota acabar, o feedback tem plano B sem IA |
| Nota final | A professora pode ajustar qualquer critério; o ajuste prevalece sobre a IA |

Se a IA citar uma evidência que não existe na resposta do aluno, a confiança da correção cai e a resposta sobe na fila da mesa de revisão.

## Stack

Next.js 16 (App Router, Server Actions) + TypeScript · Supabase (Postgres com RLS, Auth, pgvector) · Gemini API (geração e embeddings) · Vercel

## Rodando localmente

Requer Node 20+ e um projeto Supabase.

```bash
npm install
cp .env.example .env.local     # preencha as chaves e SEED_PROFESSOR_PASSWORD (ver docs/DEPLOY.md)
npm run seed                   # professora, turmas e alunos fictícios
npm run seed:diagnostico       # 25 alunos e entregas simuladas com lacunas
npm run seed:reforco           # reforço fictício na 2ºA, para a evolução no tempo
npm run seed:matematica        # segunda disciplina (Matemática) na demonstração
npm run seed:dissertativas     # rubricas v2, trava de revisão e entregas dissertativas simuladas
npm run dev                    # http://localhost:3000
npm test                       # testes do motor de notas
```

O schema está em `supabase/migrations/` e precisa estar aplicado no projeto, em ordem.

## Documentação

- [Escopo](docs/ESCOPO.md) — regras do produto, fora do escopo, cronograma
- [Glossário do domínio](CONTEXT.md)
- [Decisões de arquitetura](docs/adr/)
- [Deploy](docs/DEPLOY.md) — variáveis, banco, cron e riscos conhecidos
- [PRODUCT.md](PRODUCT.md) e [DESIGN.md](DESIGN.md) — contexto do produto e sistema visual

## Limites conhecidos

- Materiais: só PDF com texto e texto colado (sem OCR, vídeo ou links).
- A cota gratuita da Gemini API limita a IA; o feedback do aluno tem plano B sem IA.
- A professora tem uma conta única de demonstração (sem cadastro de novas professoras).
- A trava de revisão esconde a nota na interface do aluno; a regra equivalente no banco (RLS) ainda não foi feita.
