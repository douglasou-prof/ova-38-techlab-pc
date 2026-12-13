export type OvaConfig = {
  numero: number
  slug: string
  titulo: string
  tituloCurto: string
  subtitulo: string
  disciplina: string
  disciplinasVinculadas: string[]
  descricao: string
  objetivos: string[]
  publico: string
  dificuldade: string
  tempo: string
  categoria: string
  autor: {
    nome: string
    cargo: string
    instituicao: string
    campus: string
  }
  ano: number
  licencaConteudo: string
  licencaCodigo: string
  repoUrl: string
  urlPublicada: string
}

export const ovaConfig: OvaConfig = {
  numero: 38,
  slug: 'ova-38-techlab-pc',
  titulo: 'Bancada TechLab — Monte, ligue e diagnostique o PC',
  tituloCurto: 'Bancada TechLab',
  subtitulo:
    'Monte o PC peça por peça, passe pelo POST e pela BIOS e resolva ordens de serviço de diagnóstico.',
  disciplina: 'Manutenção e Arquitetura de Computadores',
  disciplinasVinculadas: [
    'Manutenção e Arquitetura de Computadores',
    'Sistemas Operacionais',
    'Redes de Computadores',
  ],
  descricao:
    'Simulador integrador de bancada em que o estudante monta um computador com validação de compatibilidade e ordem lógica, liga a máquina para observar o POST e configurar a BIOS e, em seguida, atende dez ordens de serviço de diagnóstico com inspeção, dicas escalonadas e animações de reparo.',
  objetivos: [
    'Selecionar componentes compatíveis com a placa-mãe e com o uso pretendido.',
    'Executar a montagem na ordem lógica, aplicando pasta térmica e cuidados antiestáticos.',
    'Interpretar sintomas de POST, bipes e mensagens de tela para localizar falhas.',
    'Configurar ordem de boot, perfil de memória e opções de firmware na BIOS/UEFI.',
    'Aplicar um roteiro de diagnóstico e justificar a ação corretiva escolhida.',
  ],
  publico: 'Estudantes dos cursos de informática',
  dificuldade: 'Avançada',
  tempo: '30 a 45 minutos',
  categoria: 'Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)',
  autor: {
    nome: 'Douglas Barbosa Sousa',
    cargo: 'Docente EBTT',
    instituicao: 'Instituto Federal do Paraná (IFPR)',
    campus: 'Campus Assis Chateaubriand',
  },
  ano: 2026,
  licencaConteudo: 'Creative Commons CC BY-NC-SA 4.0',
  licencaCodigo: 'MIT',
  repoUrl: 'https://github.com/douglasou-prof/ova-38-techlab-pc',
  urlPublicada: 'https://ova-38-techlab-pc.vercel.app',
}
