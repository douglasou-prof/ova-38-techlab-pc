export type BeepCode = 'none' | 'ok' | 'ram' | 'gpu' | 'cpu'

export type CaseSymptom = {
  power: 'on' | 'off'
  fans: boolean
  leds: boolean
  video: boolean
  beeps: BeepCode
  temperature: 'normal' | 'hot'
  noise?: string
  message: string
}

export type Inspection = {
  id: string
  label: string
  result: string
  icon: string
}

export type ActionOutcome = 'success' | 'partial' | 'fail'

export type AnimationKind =
  | 'ram-clean'
  | 'thermal-paste'
  | 'psu-swap'
  | 'sata-reconnect'
  | 'ram-swap'
  | 'psu-upgrade'
  | 'gpu-reseat'
  | 'disk-swap'
  | 'usb-header'
  | 'cmos-battery'

export type CaseAction = {
  id: string
  label: string
  outcome: ActionOutcome
  message: string
  animation: AnimationKind
}

export type TroubleshootingCase = {
  id: string
  numero: number
  titulo: string
  area: string
  cliente: string
  relato: string
  dificuldade: 'Introdutória' | 'Intermediária' | 'Avançada'
  sintomas: CaseSymptom
  inspecoes: Inspection[]
  acoes: CaseAction[]
  correta: string
  dicas: [string, string, string]
  explicacao: string
  licao: string
  animation: AnimationKind
}

export const CASES: TroubleshootingCase[] = [
  {
    id: 'ram-oxidada',
    numero: 1,
    titulo: 'Liga, mas não dá vídeo',
    area: 'Memória',
    cliente: 'Secretaria do campus',
    relato:
      'O computador da secretaria liga, os coolers giram e os LEDs acendem, mas o monitor fica em "sem sinal". Já testei outro cabo HDMI e nada. Preciso entregar os relatórios hoje.',
    dificuldade: 'Intermediária',
    sintomas: {
      power: 'on',
      fans: true,
      leds: true,
      video: false,
      beeps: 'none',
      temperature: 'normal',
      message: 'Coolers e LEDs funcionando. Monitor sem sinal e nenhum bipe.',
    },
    inspecoes: [
      {
        id: 'abrir',
        label: 'Abrir o gabinete e observar',
        result: 'Poeira moderada; ventoinhas e LEDs funcionando; placa-mãe sem sinais de queimado.',
        icon: 'eye',
      },
      {
        id: 'cabo-video',
        label: 'Conferir o cabo de vídeo',
        result: 'HDMI conectado na saída da GPU e no monitor. Trocar o cabo não altera o sintoma.',
        icon: 'cable',
      },
      {
        id: 'ram-contatos',
        label: 'Remover os pentes de RAM e inspecionar os contatos',
        result: 'Contatos dourados escurecidos, com oxidação esverdeada nas bordas.',
        icon: 'memory',
      },
      {
        id: 'um-pente',
        label: 'Testar um pente por vez em slots diferentes',
        result: 'O mesmo sintoma nos dois slots: sem vídeo e sem bipes.',
        icon: 'search',
      },
      {
        id: 'fonte',
        label: 'Medir as tensões da fonte',
        result: '12 V, 5 V e 3,3 V dentro da tolerância.',
        icon: 'power',
      },
      {
        id: 'beeps',
        label: 'Observar o speaker e os bipes',
        result: 'Nenhum bipe: o POST nem chega à etapa de aviso sonoro.',
        icon: 'fan',
      },
    ],
    acoes: [
      {
        id: 'limpar-ram',
        label: 'Limpar os contatos da RAM com álcool isopropílico e reencaixar',
        outcome: 'success',
        message:
          'Contatos limpos, pentes reencaixados até o clique. O PC dá vídeo, completa o POST e entra no sistema.',
        animation: 'ram-clean',
      },
      {
        id: 'reencaixar',
        label: 'Apenas reencaixar os pentes sem limpar',
        outcome: 'partial',
        message:
          'O PC liga às vezes, mas o defeito volta quando a oxidação piora. O contato continua instável.',
        animation: 'ram-clean',
      },
      {
        id: 'trocar-fonte',
        label: 'Substituir a fonte de alimentação',
        outcome: 'fail',
        message: 'A fonte nova foi instalada, mas o sintoma continua: sem vídeo e sem bipes.',
        animation: 'psu-swap',
      },
      {
        id: 'trocar-placa',
        label: 'Substituir a placa-mãe',
        outcome: 'fail',
        message: 'A placa nova repete o problema; os pentes oxidados continuam sendo a causa.',
        animation: 'gpu-reseat',
      },
      {
        id: 'pasta',
        label: 'Reaplicar pasta térmica',
        outcome: 'fail',
        message: 'A temperatura não era o problema. O PC continua sem vídeo.',
        animation: 'thermal-paste',
      },
      {
        id: 'cabo',
        label: 'Trocar o cabo HDMI',
        outcome: 'fail',
        message: 'O cabo novo não resolve. O sinal não chega porque o POST não inicializa a memória.',
        animation: 'sata-reconnect',
      },
      {
        id: 'bios',
        label: 'Atualizar a BIOS',
        outcome: 'fail',
        message: 'A atualização não corrige o contato oxidado. O sintoma permanece.',
        animation: 'cmos-battery',
      },
    ],
    correta: 'limpar-ram',
    dicas: [
      'O PC liga, os coolers giram e os LEDs acendem, mas não há vídeo nem bipes. Comece pelos componentes que o POST testa primeiro: memória e vídeo.',
      'Remova os pentes e observe os contatos dourados contra a luz. Compare os dois pentes.',
      'A oxidação nos contatos da RAM impede a leitura da SPD. Limpe com álcool isopropílico, seque e reencaixe até o clique.',
    ],
    explicacao:
      'A camada de óxido aumenta a resistência de contato e corrompe a leitura da memória pelo POST. A limpeza com álcool isopropílico remove a camada sem danificar os contatos.',
    licao: 'Antes de trocar peças caras, inspecione contatos e conexões. O teste mais barato vem primeiro.',
    animation: 'ram-clean',
  },
  {
    id: 'pasta-ressecada',
    numero: 2,
    titulo: 'Desliga sozinho após dois minutos',
    area: 'Refrigeração',
    cliente: 'Laboratório de informática 2',
    relato:
      'A máquina liga e entra no Windows, mas depois de dois minutos usando o navegador ela desliga sozinha, sem tela azul. Já formatei e o problema voltou.',
    dificuldade: 'Intermediária',
    sintomas: {
      power: 'on',
      fans: true,
      leds: true,
      video: true,
      beeps: 'ok',
      temperature: 'hot',
      message: 'Liga e entra no sistema; após dois minutos de uso, desliga sem bugcheck.',
    },
    inspecoes: [
      {
        id: 'cooler',
        label: 'Abrir o gabinete e observar o cooler',
        result: 'O cooler está com uma folga de 1 mm em um dos lados; os parafusos foram apertados de forma desigual.',
        icon: 'fan',
      },
      {
        id: 'pasta',
        label: 'Remover o cooler e olhar a pasta',
        result: 'Pasta ressecada, rachada e com falhas; quase não cobre a CPU.',
        icon: 'paste',
      },
      {
        id: 'temperatura',
        label: 'Monitorar a temperatura na BIOS',
        result: '95 °C em idle; sobe para 100 °C em carga.',
        icon: 'temperature',
      },
      {
        id: 'fonte',
        label: 'Conferir a fonte sob carga',
        result: '12 V estável em 12,05 V; sem queda.',
        icon: 'power',
      },
      {
        id: 'eventos',
        label: 'Checar o Visualizador de Eventos',
        result: 'Evento 41 (desligamento inesperado), sem bugcheck. Não há registro de tela azul.',
        icon: 'search',
      },
      {
        id: 'memtest',
        label: 'Testar a RAM',
        result: 'MemTest sem erros em dois ciclos.',
        icon: 'memory',
      },
    ],
    acoes: [
      {
        id: 'pasta-nova',
        label: 'Limpar a pasta antiga, aplicar nova e reencaixar o cooler em cruz',
        outcome: 'success',
        message:
          'Pasta antiga removida com álcool isopropílico, camada fina aplicada e cooler apertado em cruz. A temperatura cai para 68 °C em carga e o PC não desliga mais.',
        animation: 'thermal-paste',
      },
      {
        id: 'apertar',
        label: 'Apenas apertar o cooler sem trocar a pasta',
        outcome: 'partial',
        message:
          'A temperatura melhora um pouco, mas ainda chega a 92 °C em carga e o desligamento volta.',
        animation: 'thermal-paste',
      },
      {
        id: 'trocar-fonte',
        label: 'Substituir a fonte de alimentação',
        outcome: 'fail',
        message: 'A fonte nova não altera o desligamento; a temperatura continua acima de 95 °C.',
        animation: 'psu-swap',
      },
      {
        id: 'trocar-ram',
        label: 'Substituir a memória RAM',
        outcome: 'fail',
        message: 'O MemTest já estava limpo. O PC continua desligando por temperatura.',
        animation: 'ram-swap',
      },
      {
        id: 'formatar',
        label: 'Formatar o Windows novamente',
        outcome: 'fail',
        message: 'O sistema foi reinstalado, mas o desligamento é físico e volta em carga.',
        animation: 'disk-swap',
      },
      {
        id: 'driver',
        label: 'Atualizar o driver de vídeo',
        outcome: 'fail',
        message: 'O driver novo não interfere na proteção térmica da CPU.',
        animation: 'gpu-reseat',
      },
      {
        id: 'trocar-placa',
        label: 'Substituir a placa-mãe',
        outcome: 'fail',
        message: 'A placa nova lê a mesma temperatura alta: o problema é o contato térmico.',
        animation: 'gpu-reseat',
      },
    ],
    correta: 'pasta-nova',
    dicas: [
      'O desligamento acontece sempre depois de alguns minutos de carga, sem tela azul. Isso sugere proteção térmica, não falha de software.',
      'Abra o gabinete e verifique se o cooler está bem assentado. Retire-o e observe a pasta.',
      'A pasta está ressecada e o cooler está mal encaixado. Limpe, aplique uma camada fina e aperte em cruz.',
    ],
    explicacao:
      'Com a pasta ressecada e o cooler torto, a resistência térmica sobe; a CPU atinge o TJmax e a placa-mãe corta a energia para protegê-la.',
    licao:
      'Desligamento após alguns minutos de uso é sintoma térmico clássico. Verifique pasta, encaixe e fluxo de ar antes de trocar peças.',
    animation: 'thermal-paste',
  },
  {
    id: 'fonte-morta',
    numero: 3,
    titulo: 'Não liga nada',
    area: 'Alimentação',
    cliente: 'Coordenação de curso',
    relato:
      'O PC não liga de jeito nenhum: nenhum LED, nenhuma ventoinha. Já troquei a tomada e o cabo de força, mas nada acontece.',
    dificuldade: 'Intermediária',
    sintomas: {
      power: 'off',
      fans: false,
      leds: false,
      video: false,
      beeps: 'none',
      temperature: 'normal',
      message: 'Sem LEDs, sem ventoinhas e sem imagem. O botão Power não produz nenhuma reação.',
    },
    inspecoes: [
      {
        id: 'tomada',
        label: 'Conferir a tomada e o cabo de força',
        result: 'A tomada funciona com outro equipamento; o cabo está firmemente encaixado.',
        icon: 'power',
      },
      {
        id: 'chave',
        label: 'Conferir a chave 110/220 V',
        result: 'Na posição correta para a rede local (220 V).',
        icon: 'search',
      },
      {
        id: 'clipe',
        label: 'Testar a fonte com o clipe (PS-ON verde ao terra)',
        result: 'A ventoinha não gira e não há tensão nas saídas.',
        icon: 'power',
      },
      {
        id: '5vsb',
        label: 'Medir o 5 VSB',
        result: '0 V: a fonte não entrega nem a tensão de stand-by.',
        icon: 'chip',
      },
      {
        id: 'painel',
        label: 'Conferir o cabo do painel frontal',
        result: 'POWER SW conectado no header F_PANEL.',
        icon: 'cable',
      },
      {
        id: 'outra-fonte',
        label: 'Testar a placa-mãe com outra fonte',
        result: 'A placa liga normalmente com uma fonte de teste.',
        icon: 'chip',
      },
    ],
    acoes: [
      {
        id: 'trocar-fonte-650',
        label: 'Substituir a fonte por uma 650 W 80 Plus Bronze',
        outcome: 'success',
        message:
          'Fonte nova instalada, cabos ATX e EPS reconectados. O PC liga, passa o POST e entra no sistema.',
        animation: 'psu-swap',
      },
      {
        id: 'reconectar-painel',
        label: 'Reconectar o cabo do painel frontal',
        outcome: 'fail',
        message: 'O cabo já estava conectado. O PC continua sem nenhuma reação.',
        animation: 'usb-header',
      },
      {
        id: 'trocar-placa',
        label: 'Substituir a placa-mãe',
        outcome: 'fail',
        message: 'A placa nova também não liga: a fonte não entrega 5 VSB.',
        animation: 'gpu-reseat',
      },
      {
        id: 'trocar-cpu',
        label: 'Substituir o processador',
        outcome: 'fail',
        message: 'Sem alimentação, o processador novo não muda nada.',
        animation: 'thermal-paste',
      },
      {
        id: 'trocar-cabo',
        label: 'Trocar o cabo de força',
        outcome: 'fail',
        message: 'O cabo novo é idêntico e o PC continua morto.',
        animation: 'psu-swap',
      },
      {
        id: 'limpar-ram',
        label: 'Limpar os contatos da RAM',
        outcome: 'fail',
        message: 'A limpeza não resolve porque o PC nem sai do estado desligado.',
        animation: 'ram-clean',
      },
    ],
    correta: 'trocar-fonte-650',
    dicas: [
      'Sem nenhum LED, o problema está antes do POST: alimentação ou botão Power.',
      'O cabo do painel está conectado e a tomada funciona. Faça o teste do clipe na fonte.',
      'A fonte não gira no teste do clipe e não entrega 5 VSB. Ela está morta: substitua por uma de 650 W.',
    ],
    explicacao:
      'O teste do clipe força a fonte a ligar sem a placa-mãe. Se a ventoinha não gira e não há 5 VSB, a fonte não está produzindo tensão.',
    licao:
      'Separe o problema em etapas: tomada, cabo, botão, fonte, placa. O teste do clipe elimina a placa-mãe da suspeita.',
    animation: 'psu-swap',
  },
  {
    id: 'no-bootable',
    numero: 4,
    titulo: 'No Bootable Device',
    area: 'Armazenamento',
    cliente: 'Sala dos professores',
    relato:
      'O computador liga, aparece o logo da placa e depois a mensagem "No Bootable Device — Insert boot disk and press any key". Antes funcionava normalmente.',
    dificuldade: 'Introdutória',
    sintomas: {
      power: 'on',
      fans: true,
      leds: true,
      video: true,
      beeps: 'ok',
      temperature: 'normal',
      message: 'POST OK; a tela mostra "No Bootable Device — Insert boot disk and press any key".',
    },
    inspecoes: [
      {
        id: 'bios-lista',
        label: 'Entrar na BIOS e ver os dispositivos',
        result: 'Nenhum SSD listado em SATA/NVMe.',
        icon: 'search',
      },
      {
        id: 'cabo-sata',
        label: 'Abrir o gabinete e conferir o cabo SATA',
        result: 'Cabo de dados solto na placa-mãe; a alimentação do SSD está conectada.',
        icon: 'cable',
      },
      {
        id: 'ordem',
        label: 'Conferir a ordem de boot',
        result: 'USB aparece primeiro; o SSD não aparece na lista.',
        icon: 'disk',
      },
      {
        id: 'outra-porta',
        label: 'Testar o cabo SATA em outra porta',
        result: 'Continua sem detectar o SSD.',
        icon: 'cable',
      },
      {
        id: 'encaixe',
        label: 'Conferir o encaixe do SSD na baia',
        result: 'SSD bem fixado e alimentado.',
        icon: 'disk',
      },
      {
        id: 'smart',
        label: 'Verificar o SMART do SSD em outro PC',
        result: 'SSD saudável, com todos os atributos dentro do normal.',
        icon: 'disk',
      },
    ],
    acoes: [
      {
        id: 'reconectar-sata',
        label: 'Reconectar o cabo SATA na placa-mãe e ajustar a ordem de boot',
        outcome: 'success',
        message:
          'Cabo de dados reconectado no SATA 0, SSD reconhecido e colocado como primeiro na ordem de boot. O Windows inicia.',
        animation: 'sata-reconnect',
      },
      {
        id: 'trocar-ssd',
        label: 'Substituir o SSD',
        outcome: 'fail',
        message: 'O SSD novo também não aparece: o cabo de dados continua solto.',
        animation: 'disk-swap',
      },
      {
        id: 'reinstalar',
        label: 'Reinstalar o Windows',
        outcome: 'fail',
        message: 'A instalação não encontra o disco. O problema é físico, não de sistema.',
        animation: 'disk-swap',
      },
      {
        id: 'trocar-fonte',
        label: 'Substituir a fonte',
        outcome: 'fail',
        message: 'A alimentação está correta. O SSD continua invisível para a BIOS.',
        animation: 'psu-swap',
      },
      {
        id: 'trocar-ram',
        label: 'Substituir a RAM',
        outcome: 'fail',
        message: 'O POST passa normalmente; a falha está na detecção do disco.',
        animation: 'ram-swap',
      },
      {
        id: 'atualizar-bios',
        label: 'Atualizar a BIOS',
        outcome: 'fail',
        message: 'A atualização não resolve um cabo de dados desconectado.',
        animation: 'cmos-battery',
      },
    ],
    correta: 'reconectar-sata',
    dicas: [
      'O POST passa, então CPU, RAM e vídeo estão funcionando. O problema está no armazenamento ou na ordem de boot.',
      'Entre na BIOS e veja se o SSD aparece na lista de dispositivos. Depois, confira o cabo SATA.',
      'O cabo de dados está solto na placa-mãe. Reconecte e coloque o SSD como primeiro na ordem de boot.',
    ],
    explicacao:
      'Sem o cabo de dados, a controladora SATA não detecta o SSD; a BIOS não encontra um gerenciador de boot e exibe a mensagem.',
    licao:
      'Mensagens de boot falam de detecção e ordem. Verifique cabo, alimentação e lista de dispositivos antes de reinstalar o sistema.',
    animation: 'sata-reconnect',
  },
  {
    id: 'bipes-ram',
    numero: 5,
    titulo: 'Três bipes curtos',
    area: 'Memória',
    cliente: 'Aluno do curso técnico',
    relato:
      'O PC faz três bipes curtos e não aparece imagem. Já apertei o cabo de vídeo e nada. O speaker está conectado.',
    dificuldade: 'Intermediária',
    sintomas: {
      power: 'on',
      fans: true,
      leds: true,
      video: false,
      beeps: 'ram',
      temperature: 'normal',
      message: 'Três bipes curtos e pausa; nenhuma imagem no monitor.',
    },
    inspecoes: [
      {
        id: 'contar',
        label: 'Ouvir e contar os bipes',
        result: 'Três bipes curtos e pausa: padrão AMI para falha nos primeiros 64 KB de memória.',
        icon: 'fan',
      },
      {
        id: 'reencaixar',
        label: 'Remover e reencaixar os pentes',
        result: 'Os três bipes continuam.',
        icon: 'memory',
      },
      {
        id: 'isolar',
        label: 'Testar um pente por vez',
        result: 'Com o pente B2 sozinho, o PC dá vídeo; com o A2, três bipes.',
        icon: 'search',
      },
      {
        id: 'contatos',
        label: 'Inspecionar os contatos do pente A2',
        result: 'Um contato riscado e outro escurecido.',
        icon: 'memory',
      },
      {
        id: 'gpu',
        label: 'Testar a GPU em outro PC',
        result: 'A GPU funciona normalmente.',
        icon: 'gpu',
      },
      {
        id: 'fonte',
        label: 'Medir as tensões da fonte',
        result: 'Tensões normais em 12 V, 5 V e 3,3 V.',
        icon: 'power',
      },
    ],
    acoes: [
      {
        id: 'trocar-pente',
        label: 'Substituir o pente A2 com defeito',
        outcome: 'success',
        message:
          'Pente defeituoso removido, pente novo no A2 e B2 mantido. O PC dá vídeo e completa o POST em dual channel.',
        animation: 'ram-swap',
      },
      {
        id: 'reencaixar-gpu',
        label: 'Reencaixar a placa de vídeo',
        outcome: 'fail',
        message: 'A GPU já estava bem encaixada. Os três bipes continuam.',
        animation: 'gpu-reseat',
      },
      {
        id: 'trocar-fonte',
        label: 'Substituir a fonte',
        outcome: 'fail',
        message: 'As tensões estavam normais; o problema é o pente de memória.',
        animation: 'psu-swap',
      },
      {
        id: 'trocar-placa',
        label: 'Substituir a placa-mãe',
        outcome: 'fail',
        message: 'A placa nova repete os três bipes com o mesmo pente defeituoso.',
        animation: 'gpu-reseat',
      },
      {
        id: 'limpar-cooler',
        label: 'Limpar o cooler',
        outcome: 'fail',
        message: 'A temperatura não interfere no código de bipes.',
        animation: 'thermal-paste',
      },
      {
        id: 'trocar-cabo',
        label: 'Trocar o cabo de vídeo',
        outcome: 'fail',
        message: 'O cabo novo não resolve: o POST para antes de inicializar o vídeo.',
        animation: 'sata-reconnect',
      },
    ],
    correta: 'trocar-pente',
    dicas: [
      'Três bipes curtos são um código de POST. Consulte a tabela do fabricante antes de trocar peças.',
      'Teste um pente por vez e em slots diferentes para isolar o componente.',
      'O pente do slot A2 está com contato danificado. Substitua-o e mantenha o B2.',
    ],
    explicacao:
      'No padrão AMI, três bipes curtos indicam falha na memória base. Um dos pentes não responde à leitura da SPD.',
    licao:
      'Bipes são um diagnóstico, não um ruído. A tabela do BIOS e o teste de isolamento reduzem o tempo de reparo.',
    animation: 'ram-swap',
  },
  {
    id: 'fonte-fraca',
    numero: 6,
    titulo: 'Reinicia em loop sob carga',
    area: 'Alimentação',
    cliente: 'Laboratório de games',
    relato:
      'A máquina liga e funciona no navegador. Quando abro um jogo ou renderizo um vídeo, ela reinicia sozinha e fica em loop. Já troquei a pasta térmica.',
    dificuldade: 'Avançada',
    sintomas: {
      power: 'on',
      fans: true,
      leds: true,
      video: true,
      beeps: 'ok',
      temperature: 'normal',
      message: 'Liga e funciona em tarefas leves; ao abrir um jogo ou renderizar, reinicia em loop.',
    },
    inspecoes: [
      {
        id: 'etiqueta',
        label: 'Abrir o gabinete e ler a etiqueta da fonte',
        result: 'Fonte 500 W, 80 Plus White, uma linha 12 V.',
        icon: 'power',
      },
      {
        id: 'consumo',
        label: 'Somar o consumo dos componentes',
        result: 'CPU 125 W + GPU 220 W + placa e periféricos 90 W = 435 W; picos da GPU chegam a 300 W.',
        icon: 'chip',
      },
      {
        id: '12v',
        label: 'Medir a linha 12 V sob carga',
        result: 'Cai para 11,2 V e a fonte desarma.',
        icon: 'power',
      },
      {
        id: 'espacadores',
        label: 'Conferir os espaçadores da placa-mãe',
        result: 'Todos instalados, sem parafuso solto.',
        icon: 'chip',
      },
      {
        id: 'sem-gpu',
        label: 'Testar sem a placa de vídeo',
        result: 'Estável, sem reinício, mas sem aceleração gráfica.',
        icon: 'gpu',
      },
      {
        id: 'temperatura',
        label: 'Checar a temperatura da CPU',
        result: '78 °C sob carga, dentro do limite.',
        icon: 'temperature',
      },
    ],
    acoes: [
      {
        id: 'fonte-650',
        label: 'Substituir a fonte por 650 W 80 Plus Bronze',
        outcome: 'success',
        message:
          'Fonte de 650 W instalada. Sob carga, a linha 12 V fica em 12,1 V, o teste de estresse passa por 15 minutos e o PC não reinicia.',
        animation: 'psu-upgrade',
      },
      {
        id: 'remover-espacadores',
        label: 'Remover os espaçadores da placa-mãe',
        outcome: 'fail',
        message: 'Os espaçadores estavam corretos. Sem eles, a placa fica sem fixação e o sintoma continua.',
        animation: 'gpu-reseat',
      },
      {
        id: 'trocar-ram',
        label: 'Substituir a RAM',
        outcome: 'fail',
        message: 'A memória não é a causa: o reinício acontece no pico de consumo da GPU.',
        animation: 'ram-swap',
      },
      {
        id: 'trocar-placa',
        label: 'Substituir a placa-mãe',
        outcome: 'fail',
        message: 'A placa nova repete o desarme da fonte sob carga.',
        animation: 'gpu-reseat',
      },
      {
        id: 'bios',
        label: 'Atualizar a BIOS',
        outcome: 'fail',
        message: 'A BIOS nova não aumenta a potência da fonte.',
        animation: 'cmos-battery',
      },
      {
        id: 'formatar',
        label: 'Formatar o Windows',
        outcome: 'fail',
        message: 'O problema é elétrico: o sistema não controla a proteção da fonte.',
        animation: 'disk-swap',
      },
    ],
    correta: 'fonte-650',
    dicas: [
      'O PC só reinicia sob carga. Isso aponta para alimentação ou temperatura, não para o sistema operacional.',
      'Leia a etiqueta da fonte e some o consumo da CPU e da GPU.',
      'A fonte de 500 W fica no limite com picos de 300 W da GPU. Troque por 650 W.',
    ],
    explicacao:
      'A fonte opera perto de 100% e o pico transitório da GPU aciona a proteção OCP/OPP. Sem folga, o sistema reinicia.',
    licao:
      'Potência não é só somar TDP: picos transitórios e eficiência exigem folga de 20% a 30%.',
    animation: 'psu-upgrade',
  },
  {
    id: 'bsod-memoria',
    numero: 7,
    titulo: 'Tela azul aleatória',
    area: 'Memória',
    cliente: 'Biblioteca',
    relato:
      'O PC funciona, mas de vez em quando aparece tela azul com MEMORY_MANAGEMENT e ele reinicia. Já atualizei todos os drivers.',
    dificuldade: 'Avançada',
    sintomas: {
      power: 'on',
      fans: true,
      leds: true,
      video: true,
      beeps: 'ok',
      temperature: 'normal',
      message: 'Tela azul aleatória com MEMORY_MANAGEMENT; às vezes reinicia sozinho.',
    },
    inspecoes: [
      {
        id: 'codigo',
        label: 'Anotar o código da tela azul',
        result: 'MEMORY_MANAGEMENT e IRQL_NOT_LESS_OR_EQUAL.',
        icon: 'search',
      },
      {
        id: 'memtest',
        label: 'Rodar o MemTest86 por um ciclo',
        result: 'Mais de 2.000 erros no pente B2.',
        icon: 'memory',
      },
      {
        id: 'drivers',
        label: 'Conferir os drivers',
        result: 'Todos atualizados; o problema continua.',
        icon: 'chip',
      },
      {
        id: 'temperatura',
        label: 'Verificar a temperatura',
        result: 'CPU e GPU normais.',
        icon: 'temperature',
      },
      {
        id: 'ssd',
        label: 'Testar o SSD',
        result: 'SMART saudável.',
        icon: 'disk',
      },
      {
        id: 'fonte',
        label: 'Conferir a fonte',
        result: '12 V estável.',
        icon: 'power',
      },
    ],
    acoes: [
      {
        id: 'trocar-pente',
        label: 'Substituir o pente B2 com defeito',
        outcome: 'success',
        message:
          'Pente B2 substituído. O MemTest passa por quatro ciclos sem erros e o sistema fica estável por uma semana de uso.',
        animation: 'ram-swap',
      },
      {
        id: 'driver',
        label: 'Atualizar o driver de vídeo',
        outcome: 'fail',
        message: 'O driver já estava atualizado. A tela azul volta com o mesmo código.',
        animation: 'gpu-reseat',
      },
      {
        id: 'formatar',
        label: 'Formatar o Windows',
        outcome: 'fail',
        message: 'A instalação limpa não corrige o pente com milhares de erros.',
        animation: 'disk-swap',
      },
      {
        id: 'trocar-fonte',
        label: 'Substituir a fonte',
        outcome: 'fail',
        message: 'A fonte está estável; o problema está na memória.',
        animation: 'psu-swap',
      },
      {
        id: 'trocar-ssd',
        label: 'Substituir o SSD',
        outcome: 'fail',
        message: 'O SMART do SSD está saudável. A tela azul continua.',
        animation: 'disk-swap',
      },
      {
        id: 'registro',
        label: 'Limpar o registro do Windows',
        outcome: 'fail',
        message: 'O registro não causa erros de hardware. O MemTest continua acusando o pente B2.',
        animation: 'cmos-battery',
      },
    ],
    correta: 'trocar-pente',
    dicas: [
      'Tela azul aleatória pode ser software, mas o código aponta para memória. Comece pelo teste de hardware.',
      'Rode o MemTest86 e observe se os erros se concentram em um pente.',
      'O pente B2 apresenta milhares de erros. Substitua-o antes de mexer no sistema.',
    ],
    explicacao:
      'Erros de memória corrompem estruturas do kernel e geram bugchecks aleatórios. O MemTest isola o pente defeituoso.',
    licao: 'Antes de formatar, teste RAM e disco. Formatar não conserta hardware defeituoso.',
    animation: 'ram-swap',
  },
  {
    id: 'hd-clique',
    numero: 8,
    titulo: 'HD com clique e lentidão',
    area: 'Armazenamento',
    cliente: 'Arquivo escolar',
    relato:
      'O Windows demora minutos para iniciar e o HD faz um clique-clique. Quando abre arquivos grandes, o PC trava.',
    dificuldade: 'Intermediária',
    sintomas: {
      power: 'on',
      fans: true,
      leds: true,
      video: true,
      beeps: 'ok',
      temperature: 'normal',
      noise: 'clique rítmico',
      message: 'Windows demora minutos para iniciar; o HD faz clique-clique; travamentos ao abrir arquivos.',
    },
    inspecoes: [
      {
        id: 'ouvir',
        label: 'Ouvir o HD',
        result: 'Clique rítmico seguido de pausa: ruído de cabeça de leitura.',
        icon: 'disk',
      },
      {
        id: 'smart',
        label: 'Ler o SMART',
        result: 'Setores realocados acima de 400; status "Risco".',
        icon: 'search',
      },
      {
        id: 'cabo',
        label: 'Testar o cabo SATA',
        result: 'Cabo e porta OK.',
        icon: 'cable',
      },
      {
        id: 'ram',
        label: 'Testar a RAM',
        result: 'Sem erros.',
        icon: 'memory',
      },
      {
        id: 'fonte',
        label: 'Conferir a fonte',
        result: 'Tensões normais.',
        icon: 'power',
      },
      {
        id: 'eventos',
        label: 'Verificar a fila de eventos',
        result: 'Erros de I/O repetidos no disco.',
        icon: 'search',
      },
    ],
    acoes: [
      {
        id: 'backup-ssd',
        label: 'Fazer backup e substituir o HD por um SSD',
        outcome: 'success',
        message:
          'Backup feito com o disco ainda legível, SSD instalado e sistema restaurado. O boot cai de 4 minutos para 12 segundos e o ruído desaparece.',
        animation: 'disk-swap',
      },
      {
        id: 'desfragmentar',
        label: 'Desfragmentar o HD',
        outcome: 'fail',
        message: 'A desfragmentação força ainda mais a cabeça de leitura e o disco piora.',
        animation: 'disk-swap',
      },
      {
        id: 'cabo',
        label: 'Trocar o cabo SATA',
        outcome: 'fail',
        message: 'O cabo está OK. O clique continua e o SMART segue com setores realocados.',
        animation: 'sata-reconnect',
      },
      {
        id: 'formatar',
        label: 'Formatar o HD',
        outcome: 'fail',
        message: 'A formatação não corrige falha mecânica e pode perder os arquivos.',
        animation: 'disk-swap',
      },
      {
        id: 'fonte',
        label: 'Substituir a fonte',
        outcome: 'fail',
        message: 'As tensões estão normais; o defeito é interno ao disco.',
        animation: 'psu-swap',
      },
      {
        id: 'bios',
        label: 'Atualizar a BIOS',
        outcome: 'fail',
        message: 'A BIOS não interfere no ruído mecânico do disco.',
        animation: 'cmos-battery',
      },
    ],
    correta: 'backup-ssd',
    dicas: [
      'Clique rítmico é ruído mecânico. Antes de qualquer teste destrutivo, faça backup.',
      'Leia o SMART e procure setores realocados e erros de I/O.',
      'O disco está falhando mecanicamente. Clone ou restaure o backup em um SSD novo.',
    ],
    explicacao:
      'A cabeça de leitura não consegue posicionar-se de forma estável; setores são realocados e o sistema trava em I/O.',
    licao: 'Ruído de clique é sinal de falha iminente. Backup primeiro, diagnóstico depois.',
    animation: 'disk-swap',
  },
  {
    id: 'usb-frontal',
    numero: 9,
    titulo: 'USB frontal não funciona',
    area: 'Periféricos',
    cliente: 'Recepção',
    relato:
      'O PC liga e funciona. As portas USB de trás leem o pendrive, mas as da frente não reconhecem nada.',
    dificuldade: 'Introdutória',
    sintomas: {
      power: 'on',
      fans: true,
      leds: true,
      video: true,
      beeps: 'ok',
      temperature: 'normal',
      message: 'O PC liga e funciona; as portas USB traseiras leem o pendrive, mas as frontais não.',
    },
    inspecoes: [
      {
        id: 'traseiras',
        label: 'Testar as portas traseiras',
        result: 'Pendrive reconhecido normalmente.',
        icon: 'usb',
      },
      {
        id: 'frontais',
        label: 'Testar as portas frontais com outro dispositivo',
        result: 'Nenhum dispositivo é reconhecido.',
        icon: 'usb',
      },
      {
        id: 'cabo',
        label: 'Abrir o gabinete e seguir o cabo USB frontal',
        result: 'Conector F_USB solto na placa-mãe.',
        icon: 'cable',
      },
      {
        id: 'gerenciador',
        label: 'Conferir o Gerenciador de Dispositivos',
        result: 'Controladora USB sem erro.',
        icon: 'chip',
      },
      {
        id: 'pendrive',
        label: 'Testar o pendrive em outro PC',
        result: 'Pendrive OK.',
        icon: 'usb',
      },
      {
        id: 'alimentacao',
        label: 'Verificar a alimentação do gabinete',
        result: 'Cabo de áudio e USB compartilham o mesmo feixe; o USB está desconectado.',
        icon: 'power',
      },
    ],
    acoes: [
      {
        id: 'reconectar-usb',
        label: 'Reconectar o cabo USB frontal no header F_USB',
        outcome: 'success',
        message:
          'Conector F_USB reconectado no header da placa-mãe. As portas frontais voltam a reconhecer o pendrive.',
        animation: 'usb-header',
      },
      {
        id: 'trocar-placa',
        label: 'Substituir a placa-mãe',
        outcome: 'fail',
        message: 'A placa nova tem o mesmo header. O cabo continua desconectado.',
        animation: 'gpu-reseat',
      },
      {
        id: 'reinstalar',
        label: 'Reinstalar o Windows',
        outcome: 'fail',
        message: 'O driver está OK; o problema é o cabo interno.',
        animation: 'disk-swap',
      },
      {
        id: 'trocar-fonte',
        label: 'Substituir a fonte',
        outcome: 'fail',
        message: 'A fonte não alimenta diretamente as portas frontais.',
        animation: 'psu-swap',
      },
      {
        id: 'bios',
        label: 'Atualizar a BIOS',
        outcome: 'fail',
        message: 'A atualização não conecta o cabo físico.',
        animation: 'cmos-battery',
      },
      {
        id: 'pendrive',
        label: 'Trocar o pendrive',
        outcome: 'fail',
        message: 'O pendrive funciona nas portas traseiras. O problema está no caminho até as frontais.',
        animation: 'usb-header',
      },
    ],
    correta: 'reconectar-usb',
    dicas: [
      'Se as portas traseiras funcionam, a controladora e o driver estão OK. O problema está no caminho até as frontais.',
      'Abra o gabinete e siga o cabo que sai do painel frontal até a placa-mãe.',
      'O conector F_USB está solto. Reconecte no header marcado USB 3.0/2.0.',
    ],
    explicacao:
      'As portas frontais dependem do cabo interno que liga o painel ao header da placa-mãe. Sem ele, só as traseiras funcionam.',
    licao: 'Divida o problema por caminho: dispositivo, porta, cabo interno, header, controladora.',
    animation: 'usb-header',
  },
  {
    id: 'bateria-cmos',
    numero: 10,
    titulo: 'Data e hora erradas a cada boot',
    area: 'Placa-mãe',
    cliente: 'Direção',
    relato:
      'Toda vez que ligo o computador, a data está em 2010 e a BIOS perde a ordem de boot. Já troquei a fonte.',
    dificuldade: 'Intermediária',
    sintomas: {
      power: 'on',
      fans: true,
      leds: true,
      video: true,
      beeps: 'ok',
      temperature: 'normal',
      message: 'A cada desligamento, a data volta para 2010 e a BIOS perde a ordem de boot.',
    },
    inspecoes: [
      {
        id: 'data',
        label: 'Ver a data no Windows',
        result: '01/01/2010; ao ajustar, volta a errar no próximo boot.',
        icon: 'search',
      },
      {
        id: 'bios',
        label: 'Entrar na BIOS e observar as configurações',
        result: 'XMP, ordem de boot e hora voltaram ao padrão.',
        icon: 'chip',
      },
      {
        id: 'bateria',
        label: 'Medir a bateria CMOS com o multímetro',
        result: '2,1 V (o esperado é cerca de 3,0 V).',
        icon: 'battery',
      },
      {
        id: 'soquete',
        label: 'Conferir o contato do soquete da bateria',
        result: 'Contato limpo e firme.',
        icon: 'battery',
      },
      {
        id: 'fonte',
        label: 'Medir a fonte',
        result: '5 VSB presente e estável.',
        icon: 'power',
      },
      {
        id: 'outra-bateria',
        label: 'Testar a placa com outra bateria',
        result: 'Data e configurações se mantêm.',
        icon: 'battery',
      },
    ],
    acoes: [
      {
        id: 'trocar-bateria',
        label: 'Trocar a bateria CR2032 e reconfigurar a BIOS',
        outcome: 'success',
        message:
          'Bateria nova de 3,0 V instalada. Hora, XMP e ordem de boot configurados e salvos; a data se mantém após desligar da tomada.',
        animation: 'cmos-battery',
      },
      {
        id: 'trocar-fonte',
        label: 'Substituir a fonte',
        outcome: 'fail',
        message: 'O 5 VSB já estava estável. A data continua zerando.',
        animation: 'psu-swap',
      },
      {
        id: 'trocar-placa',
        label: 'Substituir a placa-mãe',
        outcome: 'fail',
        message: 'A placa nova funciona, mas a bateria velha continua com 2,1 V.',
        animation: 'gpu-reseat',
      },
      {
        id: 'windows',
        label: 'Atualizar o Windows',
        outcome: 'fail',
        message: 'O sistema operacional não mantém a hora com o PC desligado.',
        animation: 'disk-swap',
      },
      {
        id: 'ram',
        label: 'Substituir a RAM',
        outcome: 'fail',
        message: 'A memória não tem relação com o RTC da placa-mãe.',
        animation: 'ram-swap',
      },
      {
        id: 'formatar',
        label: 'Formatar o PC',
        outcome: 'fail',
        message: 'A formatação não repõe a tensão da bateria.',
        animation: 'disk-swap',
      },
    ],
    correta: 'trocar-bateria',
    dicas: [
      'Perder hora e configurações a cada desligamento aponta para a memória que mantém o RTC.',
      'Meça a bateria CR2032: abaixo de 2,5 V ela não sustenta a CMOS.',
      'Troque a bateria, ajuste a hora, o XMP e a ordem de boot e salve.',
    ],
    explicacao:
      'A bateria mantém o RTC e a CMOS quando o PC está desligado. Com 2,1 V, a tensão não sustenta a memória e as configurações voltam ao padrão.',
    licao: 'Sintomas de "esquece tudo" no boot são bateria ou 5 VSB. Meça antes de trocar a placa.',
    animation: 'cmos-battery',
  },
]

export const CASE_BY_ID = Object.fromEntries(CASES.map((item) => [item.id, item])) as Record<
  string,
  TroubleshootingCase
>

export const CASE_POINTS = 100
export const HINT_PENALTY = [15, 25, 35] as const
export const WRONG_ACTION_PENALTY = 30
export const PARTIAL_PENALTY = 10
export const MAX_CASE_SCORE = CASES.length * CASE_POINTS
