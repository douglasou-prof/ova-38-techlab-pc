# IFPR HardLab — Monte, ligue e diagnostique o PC

**OVA 38** · Objeto Virtual de Aprendizagem para os cursos de informática do IFPR — Campus Assis Chateaubriand.

Aplicação web gratuita e aberta em que o estudante monta um computador peça por peça, liga a máquina para interpretar o POST, configura a BIOS/UEFI e atende dez ordens de serviço de diagnóstico técnico. Cada decisão recebe retorno imediato, e o relatório final pode ser impresso para compor a avaliação da aula.

- **Publicado em:** https://ova-38-techlab-pc.vercel.app
- **Repositório:** https://github.com/douglasou-prof/ova-38-techlab-pc
- **Autor:** Douglas Barbosa Sousa — Docente EBTT, Instituto Federal do Paraná (IFPR), Campus Assis Chateaubriand
- **Ano:** 2026 · **Dificuldade:** avançada · **Duração sugerida:** 30 a 45 minutos

![Tela inicial do IFPR HardLab](capturas/01-home.png)

## O que o estudante faz

O percurso tem três módulos encadeados. No **Módulo A — Bancada de montagem**, o estudante escolhe entre processadores Intel e AMD, memórias DDR4 e DDR5, coolers, SSDs, placas de vídeo e fontes de 500 W e 650 W. A bancada recusa encaixes incompatíveis com explicação técnica, como o Ryzen AM4 no soquete LGA1700, a DDR5 no slot DDR4 e o cabo ATX sem fonte instalada. A montagem precisa seguir a ordem lógica: pulseira antiestática, CPU, pasta térmica, cooler, memória, armazenamento, vídeo, fonte, cabos e painel frontal. Uma vista 3D opcional, carregada sob demanda, ajuda a visualizar o gabinete.

![Bancada com o PC montado](capturas/03-montagem-completa.png)

No **Módulo B — POST e BIOS**, o teste de bancada mostra o que foi reconhecido e quais bipes o firmware emite. O estudante precisa corrigir o que impede o POST e, na sequência, configurar a ordem de boot, o perfil XMP/EXPO, o Secure Boot e a curva da ventoinha. A BIOS só libera a oficina quando o SSD com sistema é o primeiro dispositivo de boot.

![POST concluído com sucesso](capturas/04-post.png)

![Configuração da BIOS/UEFI](capturas/05-bios.png)

No **Módulo C — Oficina de diagnóstico**, dez clientes chegam com relatos diferentes: PC sem vídeo, desligamento após dois minutos, fonte morta, `No Bootable Device`, três bipes curtos, reinício sob carga, tela azul `MEMORY_MANAGEMENT`, HD com clique, USB frontal inoperante e data que volta para 2010. Em cada caso, o estudante lê o relato e os sintomas, realiza até seis inspeções gratuitas, pode revelar até três dicas com desconto progressivo e escolhe uma entre seis ou sete ações de reparo. A ação correta dispara uma animação SVG do reparo e libera a explicação técnica e a lição para a bancada.

![Oficina de diagnóstico](capturas/07-oficina.png)

![Animação de reparo com explicação técnica](capturas/08-reparo.png)

## Como usar em sala

O OVA foi pensado para uma aula de 50 minutos. Uma condução possível é projetar a montagem por 10 minutos, mostrando um erro proposital de soquete ou de memória e pedindo que a turma explique por que o encaixe foi recusado. Depois, cada estudante monta, liga e configura a BIOS individualmente por 20 a 25 minutos, anotando a ordem de boot escolhida e o motivo de ativar o XMP. Na oficina, as duplas alternam entre quem lê o relato e quem diagnostica, e só trocam de papel depois de justificar a causa provável. O fechamento compara dois relatórios impressos e discute quais inspeções evitaram trocas desnecessárias de peça.

O **modo professor** não grava ranking e serve para demonstrar o percurso no projetor. O botão **Professor** no topo abre um painel com o relatório da sessão, sugestão de condução, critérios observáveis, exportação do ranking em JSON e limpeza dos dados do navegador.

![Relatório final da sessão](capturas/09-resultado.png)

## Pontuação e feedback

A pontuação máxima é de **1.820 pontos**: 620 pontos pela montagem (todas as peças, incluindo os componentes opcionais, mais 70 pontos de boas práticas com pulseira, chave Phillips e pasta térmica), 200 pontos pela BIOS e 1.000 pontos pelos dez casos. Cada encaixe correto é multiplicado pelo multiplicador atual, que começa em 1,0 e cai 0,1 a cada erro, até o mínimo de 0,5. Na oficina, cada caso vale até 100 pontos; as dicas descontam 15, 25 e 35 pontos, cada erro desconta 30, cada melhora parcial desconta 10 e o tempo desconta até 20. Um caso resolvido nunca vale menos de 20 pontos.

Na montagem, o botão **Preciso de ajuda** oferece duas saídas para quem travar. A **dica orientada** custa 20 pontos, mostra a peça certa, seleciona a ferramenta e destaca o encaixe por alguns segundos. A **resolução assistida** custa 50 pontos e executa a etapa pelo estudante, mas os pontos daquela etapa não são creditados. As duas aparecem no registro da bancada e no relatório final.

As patentes são **Estagiário** (a partir de 0), **Técnico Júnior** (500), **Técnico Sênior** (1.100) e **Especialista** (1.500). O relatório final detalha a pontuação por módulo, o desempenho caso a caso, a patente alcançada, a posição no ranking e a distância até a próxima patente. O botão **Imprimir relatório** usa os estilos de impressão da aplicação.

O ranking é um **Top 10 local**, guardado no `localStorage` do navegador com a chave `techlab-pc-38-ranking-v1`. Cada nome normalizado ocupa uma linha e mantém a melhor pontuação; em caso de empate, vale o menor tempo. Tentativas abaixo do recorde apenas incrementam o contador. O ranking pode ser exportado e importado em JSON para consolidar resultados entre máquinas.

## Acessibilidade e privacidade

A interface usa contraste alto sobre fundo escuro, foco visível, rótulos ARIA nos controles principais, botões com `aria-pressed` e textos alternativos nas ilustrações. Os sons de bipe, clique e ventoinha são sintetizados pela Web Audio API e podem ser silenciados pelo botão de volume no HUD. A navegação é responsiva e funciona em telas de 390 px de largura.

Não há backend, banco de dados, rastreamento ou envio de dados. Nome, turma, pontuação e ranking permanecem no navegador do estudante. Em laboratório compartilhado, o professor deve limpar o ranking ao final da turma pelo painel de gestão. O nome completo serve apenas para identificar o recorde local; a lista exibe o primeiro nome com a inicial do sobrenome.

## Tecnologias

A aplicação usa React 19, TypeScript em modo estrito, Vite 8, Tailwind CSS 3, Zustand 5, Lucide e Three.js 0.180. O núcleo do jogo é 2.5D em SVG; a vista 3D é um chunk separado, carregado apenas quando o estudante abre o gabinete em 3D, sem React Three Fiber e sem sombras. Os sons são gerados por osciladores da Web Audio API. Os testes usam Vitest com ambiente jsdom.

| Módulo | Responsabilidade |
| --- | --- |
| `src/data/hardware.ts` | Peças, slots, ferramentas, etapas e constantes elétricas |
| `src/data/cases.ts` | Dez casos com inspeções, ações, dicas e animações |
| `src/data/bios.ts` | Estado da BIOS e avaliação por item |
| `src/lib/compatibility.ts` | Regras de encaixe, ordem lógica e avaliação da montagem |
| `src/lib/scoring.ts` | Patentes, pontuação de caso e formatação |
| `src/lib/ranking.ts` | Ranking Top 10 local, recordes e importação/exportação |
| `src/lib/audio.ts` | Bipes e efeitos sintetizados |
| `src/store/useGameStore.ts` | Estado global e ações do jogo |
| `src/components/` | Telas, bancada SVG, vista 3D e modais |

## Como rodar localmente

Requisitos: Node.js 20 ou superior e npm.

```bash
git clone https://github.com/douglasou-prof/ova-38-techlab-pc.git
cd ova-38-techlab-pc
npm install
npm run dev
```

O servidor de desenvolvimento abre em `http://localhost:5173`. Para gerar a versão de produção e pré-visualizá-la:

```bash
npm run build
npm run preview
```

Para executar os testes automatizados:

```bash
npm test
```

A suíte tem 44 testes e cobre compatibilidade de peças, avaliação da BIOS, pontuação, ranking, ajudas de montagem e o fluxo integrado da sessão, da montagem ao relatório final.

## Publicação

O projeto é um site estático. O build gera a pasta `dist`, publicada na Vercel com o preset de Vite. Não há variáveis de ambiente obrigatórias. O repositório é público e cada push na branch principal pode disparar um novo deploy automático quando o projeto estiver conectado ao GitHub na Vercel.

## Estrutura do repositório

```text
.
├── capturas/              # capturas usadas neste README
├── public/                # favicon
├── scripts/               # captura automatizada das telas (Playwright)
├── src/
│   ├── components/        # telas e componentes
│   ├── data/              # hardware, casos e BIOS
│   ├── lib/               # compatibilidade, pontuação, ranking e áudio
│   ├── store/             # estado global
│   ├── tests/             # testes Vitest
│   ├── App.tsx
│   ├── main.tsx
│   └── ova.config.ts      # metadados do OVA
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Autoria e licenças

Produção didático-tecnológica individual de **Douglas Barbosa Sousa**, Docente EBTT do Instituto Federal do Paraná (IFPR), Campus Assis Chateaubriand, no âmbito do Relatório de Atividades do Docente (RAD) e do processo de Reconhecimento de Saberes e Competências (RSC) III, processo SEI 23411.011169/2026-04.

O conteúdo textual, os casos, as ilustrações e as animações foram produzidos para este OVA e são distribuídos sob **Creative Commons CC BY-NC-SA 4.0**. O código-fonte é distribuído sob **licença MIT**. Consulte o arquivo [LICENSE](LICENSE).

## Citação sugerida

SOUSA, Douglas Barbosa. **IFPR HardLab — Monte, ligue e diagnostique o PC**. OVA 38. Assis Chateaubriand: IFPR, 2026. Disponível em: https://ova-38-techlab-pc.vercel.app. Acesso em: [data].
