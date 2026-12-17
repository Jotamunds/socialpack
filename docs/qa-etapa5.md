# Etapa 5 — validação final de formatos

Data: 17/12/2026. Escopo: concluir a validação das etapas 1–4, sem ampliar o catálogo nem iniciar novos módulos.

## Matriz local

Perfis fictícios: Pet Jardim QA (paleta clara) e Oficina Horizonte QA (paleta escura), com logo e Instagram de teste. O gerador real selecionou o conteúdo, os layouts e as URLs. O renderizador real Satori + Resvg recebeu fotos geométricas sintéticas e logos de teste para tornar a execução reproduzível, independente de rede e sem uso de cotas ou dados reais.

| Formato | Dimensões PNG | Pet shop | Oficina |
| --- | --- | --- | --- |
| Quadrado | 1080 × 1080 | 7/7 | 7/7 |
| Feed 4:5 | 1080 × 1350 | 7/7 | 7/7 |
| Feed 3:4 | 1080 × 1440 | 7/7 | 7/7 |
| Stories | 1080 × 1920 | 7/7 | 7/7 |

Resultado após as correções: **56/56** PNGs com dimensões esperadas, amostras de rodapé opacas, sete identidades de layout, sete templates e sete URLs de fotos distintas por pacote; textos obrigatórios preenchidos sem placeholders pendentes. Revisão visual das oito grades de prévias: o defeito de canvas incompleto nos Stories não se repetiu. Alguns modelos mantêm áreas de respiro e textos menores; o teste não comprova legibilidade universal ou ausência de corte para todo texto personalizado.

## Correções

- O seletor não usa mais layouts quadrados legados L0–L6 em Stories (já os excluía dos feeds verticais). Quadrados continuam usando os layouts existentes.
- Em prévias/regenerações de registros verticais antigos com layout fixo quadrado, utiliza uma composição de campanha responsiva. PNGs já persistidos não são migrados nem sobrescritos.
- No layout de campanha editorial (Ledger), a faixa lateral não intercepta mais o texto e a cor de marca do título e do contato é ajustada para contraste sobre o papel.
- Fotos/logos remotos: mantém timeout durante a leitura do corpo; rejeita páginas HTML de erro e conteúdos sem assinatura de imagem reconhecível. Falha da foto usa o padrão existente e falha de logo usa monograma. Testes simulam 403, HTML 200, MIME de PNG com conteúdo inválido e PNG válido.

## Reproduzir

    npx tsx scripts/test-stage5-quality.ts ../socialpack-qa-etapa5
    npm run test:campaign-layouts
    npm run test:pack-uniqueness
    npm run templates:check
    npm run test:phase7
    npx tsc --noEmit

Todos os comandos acima passaram. O script produz somente arquivos locais PNG/JSON, sem criar empresas ou posts no Supabase.
ESLint dos cinco arquivos alterados/criados: zero erros, um aviso preexistente no generator.ts. O lint completo ainda aponta dois erros preexistentes de setState em efeito (AppearanceSelector e usePostsViewMode). Não foram alterados por estarem fora do escopo.

Build de produção local: Turbopack não resolveu a dependência Next.js instalada em uma junction externa ao repositório; uma segunda tentativa com webpack foi bloqueada pela rede sandbox ao baixar Inter/Playfair Display de Google Fonts. A validação integrada do build depende do Preview Vercel.

## Limites da validação

- Filtros de histórico, ZIP por formato e compatibilidade de metadados legados foram testados por unidade em test:campaign-layouts. O download individual, ZIP com legendas, preview/login e isolamento entre duas contas via Supabase/Vercel não foram exercitados ponta a ponta.
- A pertinência temática das fotos reais, a disponibilidade de todos os links externos, a legibilidade em aparelhos físicos e limites extremos de texto não foram comprovados pela matriz de fixtures.
- Não há migração de banco, alteração de cotas, criação de registros de QA em produção nem ampliação do catálogo. A curadoria adicional e a interface de edição ficam fora deste ciclo.

## Validação integrada — após merge do PR #52

Preview e produção Vercel com status READY. Commit de produção 53356a28ea84937605044da502d3543f4cc48b79. Após autorização do proprietário, foram criadas as empresas de teste Pet Jardim QA e Oficina Horizonte QA, com paletas clara/escura e o logotipo público do próprio SocialPack como fixture. Os campos de Instagram acabaram com valores de teste derivados da paleta (@F5D5C1 e @172435); não representam contatos reais.

Foram gerados exatamente oito pacotes reais, com fotos remotas, para a semana iniciada em 21/12/2026: 56/56 imagens carregadas no navegador, todas com largura natural 1080 e alturas 1080, 1350, 1440 ou 1920 conforme a tabela. A revisão visual confirmou sete artes distintas em cada pacote. Os Stories não apresentaram recorte para 1:1.

- Histórico: 28 artes por perfil; filtrado por formato e empresa, sete artes corretas. Prévia ampliada do Story abriu com legenda.
- PNG individual do primeiro post quadrado: 1080 × 1080.
- ZIP da geração quadrada: ZIP íntegro, sete PNGs 1080 × 1080 e legendas-da-semana.txt com sete entradas.
- ZIP filtrado de Stories no histórico: ZIP íntegro, sete PNGs 1080 × 1920 (o ZIP de histórico exporta imagens, não legendas).
- Logs Vercel da implantação de produção: nenhuma ocorrência error/fatal nos 15 minutos consultados.
- Limitações: não houve teste com uma segunda conta independente; os dados de QA continuam no histórico. Fotos coerentes com o nicho em geral, mas algumas não ilustram exatamente o serviço/texto; os mesmos bancos de fotos reaparecem entre pacotes. O formato 4:5 da oficina trouxe duas chamadas muito semelhantes sobre viagem. Algumas chamadas genéricas prometem mais detalhes do que o texto realmente informa. Essas questões são de curadoria e não foram expandidas neste ciclo.

### Ajuste final de QA observado na produção

As composições com listas convertiam indevidamente vírgulas e blocos de palavras em itens numerados. O ajuste preserva frases completas, sem inventar itens de preenchimento; quando há uma única frase, exibe um parágrafo em vez de uma lista falsa. O mosaico agora distribui seus blocos verticais segundo a altura real, evitando o rodapé preto excessivo em Stories. O script de QA valida duas frases problemáticas reais e três frases independentes, além da matriz de 56 imagens locais. PNGs já gerados não são retroativamente alterados.
