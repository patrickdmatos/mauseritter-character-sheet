// Bestiário do Mausritter (versão zine em português, cap. 8 "Criaturas", págs. 22–24).
// Mausritter © Isaac Williams (Losing Games), texto sob licença CC-BY 4.0.
// Criaturas marcadas com `casa: true` (Besouro, Gigante sem pelo, Toupeira) são da casa, não do livro.
//
// Imagens: coloque o arquivo em client/public/criaturas/<id>.png (ou .jpg / .webp).

export interface Variation {
  nome: string;
  desc: string;
}

export interface Creature {
  id: string;
  nome: string;
  /** Linha de tipo da carta. Padrão: "Criatura". */
  tipo?: string;
  /** Criatura da casa (não está no livro). */
  casa?: boolean;
  /** Id da imagem em public/criaturas/ (padrão: o próprio id). */
  arte?: string;
  /** Selo no canto da arte (padrão: "Da casa" nas criaturas da casa). */
  selo?: string;
  /** Carta gerada a partir de um NPC da sessão: o verso mostra os detalhes, não uma tabela d6. */
  npcId?: string;
  pr: number;
  for: number;
  des: number;
  von: number;
  armadura?: number;
  /** Ataques, como no bloco de estatísticas do livro. */
  ataques: string;
  /** Substitui o Dano Crítico padrão. */
  critico?: string;
  /** Habilidades e observações especiais. */
  especial?: string[];
  /** Linha "Quer …" do livro (sem o "Quer"). */
  quer: string;
  /** Tabela d6 de variações da criatura. */
  variacoes: { titulo: string; itens: Variation[] };
}

export const BESTIARY: Creature[] = [
  {
    id: 'aranha',
    nome: 'Aranha',
    pr: 6,
    for: 8,
    des: 15,
    von: 10,
    armadura: 1,
    ataques: 'd6 picada venenosa (dano em DES em vez de FOR)',
    critico: 'carrega pra longe na teia',
    quer: 'alimentar seus bebês',
    variacoes: {
      titulo: 'Espécies de aranha',
      itens: [
        { nome: 'Viúva', desc: 'Marcas vermelho vivo; d10 picada' },
        { nome: 'Lobo', desc: 'Peluda; caça em grupos de d6 aranhas' },
        { nome: 'Pernuda', desc: 'Geralmente pacífica; anda sobre a água' },
        { nome: 'Arquiteta', desc: 'Tece túneis de teias confusos' },
        { nome: 'Interplanar', desc: 'Teletransporte (ação): até d6 x 25 cm' },
        { nome: 'Fantasma', desc: 'Só sofre dano de armas de prata ou mágicas' },
      ],
    },
  },
  {
    id: 'besouro',
    nome: 'Besouro',
    tipo: 'Inseto',
    casa: true,
    pr: 10,
    for: 14,
    des: 6,
    von: 4,
    armadura: 3,
    ataques: 'd8 mandíbula ou d12 investida (recarrega: não pode investir de novo na Rodada seguinte)',
    critico: 'vira o rato de costas e o prende sob o casco',
    especial: [
      'Casco duro: Armadura 3',
      'Domesticável: alimentado por uma semana, aceita sela ou carga',
    ],
    quer: 'comer, cavar e defender seu território',
    variacoes: {
      titulo: 'Besouros da campina',
      itens: [
        { nome: 'Rinoceronte', desc: 'Chifre enorme; a investida derruba o alvo' },
        { nome: 'Bombardeiro', desc: 'Jato fervente d10 (recarrega como a investida)' },
        { nome: 'Vaga-lume', desc: 'O abdômen brilha e ilumina como uma tocha' },
        { nome: 'Escaravelho', desc: 'Manso e forte; ótimo animal de carga' },
        { nome: 'Lucano', desc: 'Mandíbulas gigantes; d10 mordida' },
        { nome: 'Joaninha', desc: 'Pequena e dócil, 4 PR; fácil de domesticar' },
      ],
    },
  },
  {
    id: 'centopeia',
    nome: 'Centopeia',
    pr: 8,
    for: 10,
    des: 12,
    von: 8,
    armadura: 1,
    ataques: 'd6 picada venenosa (dano em DES em vez de FOR)',
    critico: 'veneno faz efeito, d12 dano em FOR',
    quer: 'vagar e devorar',
    variacoes: {
      titulo: 'Centopeias arrepiantes',
      itens: [
        { nome: 'Gigante', desc: 'Tamanho de cobra. 12 PR, FOR 15, Armadura 2' },
        { nome: 'Aquática', desc: "Arrasta a presa pra debaixo d'água" },
        { nome: 'Tigre', desc: 'Faixas amarelas e pretas; d8 picada' },
        { nome: 'Gulosa', desc: 'Sempre com fome, nunca para de crescer' },
        { nome: 'Velocista', desc: 'Uma iguaria, se você conseguir pegá-la' },
        { nome: 'Emplumada', desc: 'Pode planar distâncias curtas' },
      ],
    },
  },
  {
    id: 'cobra',
    nome: 'Cobra',
    pr: 12,
    for: 12,
    des: 10,
    von: 10,
    armadura: 2,
    ataques: 'd8 picada',
    critico: 'engole por inteiro; d4 dano em FOR por Rodada até ser resgatado ou escapar',
    quer: 'dormir sem ser perturbada',
    variacoes: {
      titulo: 'Cobras estranhas',
      itens: [
        { nome: 'Madeira', desc: 'Madeira esculpida, enfeitiçada para ganhar vida' },
        { nome: 'Sombra', desc: 'Sempre desliza pra fora da vista' },
        { nome: 'Osso', desc: 'Cobra-esqueleto ressuscitada dos mortos' },
        { nome: 'Enguia', desc: "Vive debaixo d'água. Cria ovos de cobra roubados" },
        { nome: 'Pergaminho', desc: 'Nasceu com um feitiço gravado nas escamas' },
        { nome: 'Draco', desc: 'Tem asas; cospe pequenas labaredas' },
      ],
    },
  },
  {
    id: 'coruja',
    nome: 'Coruja',
    pr: 15,
    for: 15,
    des: 15,
    von: 15,
    armadura: 1,
    ataques: 'd10 bicada',
    especial: ['Voa 3x a velocidade normal', 'Conhece dois feitiços'],
    quer: 'coletar conhecimento e feitiços raros',
    variacoes: {
      titulo: 'Corujas feiticeiras',
      itens: [
        { nome: 'Bezalel', desc: 'Constrói servos mecânicos' },
        { nome: 'Morgana', desc: 'Em aliança com um Reino das Fadas' },
        { nome: 'Próspero', desc: 'Cria servos quiméricos' },
        { nome: 'Gavião', desc: 'Pode assumir a forma de qualquer outro pássaro' },
        { nome: 'Corvelei', desc: 'Aprisiona fantasmas em feitiços' },
        { nome: 'Lechuza', desc: 'Bruxa humana presa em forma de coruja' },
      ],
    },
  },
  {
    id: 'corvo',
    nome: 'Corvo',
    pr: 12,
    for: 12,
    des: 15,
    von: 15,
    armadura: 1,
    ataques: 'd8 bicada',
    especial: ['Voa 3x a velocidade normal', 'Sabe duas músicas'],
    quer: 'proteger os lugares sagrados secretos de quem os ameaça',
    variacoes: {
      titulo: 'Músicas de corvo',
      itens: [
        { nome: 'Alvorecer', desc: 'Cria uma luz ofuscante' },
        { nome: 'Lamento', desc: 'Todos que ouvem devem fazer um Teste de VON ou ficam Amedrontados' },
        { nome: 'Visão', desc: 'Prevê vagamente um evento futuro' },
        { nome: 'Vento', desc: 'Lufada poderosa. Teste de FOR ou será derrubado' },
        { nome: 'Passado', desc: 'Vê um evento passado das criaturas presentes' },
        { nome: 'Verdade', desc: 'Quem ouve não pode mentir enquanto a música durar' },
      ],
    },
  },
  {
    id: 'fada',
    nome: 'Fada',
    pr: 6,
    for: 10,
    des: 15,
    von: 15,
    ataques: 'd8 espadim de prata',
    especial: ['Conhece um feitiço'],
    quer: 'promover os planos estranhos da Rainha das Fadas',
    variacoes: {
      titulo: 'Tarefas das fadas',
      itens: [
        { nome: 'Sequestrar', desc: 'bebês ratos, para criá-los como seus' },
        { nome: 'Dar presentes', desc: 'que causam inveja violenta' },
        { nome: 'Tocar música', desc: 'que enfeitiça os ratos a seu serviço' },
        { nome: 'Usar encantos', desc: 'para parecer um rato em perigo' },
        { nome: 'Apodrecer', desc: 'a comida em depósitos de inverno' },
        { nome: 'Enganar', desc: 'um povoado e tomar seus direitos' },
      ],
    },
  },
  {
    id: 'fantasma',
    nome: 'Fantasma',
    pr: 9,
    for: 5,
    des: 10,
    von: 10,
    ataques: 'poder fantasmagórico, d8 toque arrepiante (dano em VON)',
    critico: 'controla a criatura',
    especial: ['Só sofre dano de armas de prata ou mágicas'],
    quer: 'se libertar da dor que o liga ao reino mortal',
    variacoes: {
      titulo: 'Poderes fantasmagóricos',
      itens: [
        { nome: 'Cintilar', desc: 'Cria d3 ilusões de si mesmo' },
        { nome: 'Poltergeist', desc: 'Joga uma criatura/objeto para d6 x 15 cm' },
        { nome: 'Aprisionar', desc: 'Puxa uma criatura para o reino espiritual por uma Rodada' },
        { nome: 'Ruína', desc: 'Dá a Condição Amedrontado a uma criatura' },
        { nome: 'Podridão', desc: 'Estraga todas as rações de uma criatura' },
        { nome: 'Incorpóreo', desc: 'Entra na parede/chão, reaparece em outro lugar' },
      ],
    },
  },
  {
    id: 'gato',
    nome: 'Gato',
    pr: 15,
    for: 15,
    des: 15,
    von: 10,
    armadura: 1,
    ataques: 'd6 patada, d8 mordida',
    especial: ['Escala de Armada'],
    quer: 'ser servido. Se os ratos jurarem fidelidade e oferecerem suborno, talvez sejam poupados',
    variacoes: {
      titulo: 'Gatos-lordes',
      itens: [
        { nome: 'Baltazar', desc: 'Adora comer as melhores iguarias' },
        { nome: 'Melquior', desc: 'Ama ouro, joias e riqueza' },
        { nome: 'Salomão', desc: 'Faz jogos cruéis com prisioneiros' },
        { nome: 'Hamurábi', desc: 'Governa com lógica dura e inflexível' },
        { nome: 'Nefertiti', desc: 'Ama arte, poesia e coisas bonitas' },
        { nome: 'Zenóbia', desc: 'Formando um exército, quer governar' },
      ],
    },
  },
  {
    id: 'gigante',
    nome: 'Gigante sem pelo',
    tipo: 'Humano',
    casa: true,
    pr: 40,
    for: 20,
    des: 6,
    von: 12,
    armadura: 1,
    ataques: 'd12 pisão ou d10 vassourada (atinge todos os ratos num raio de 30 cm)',
    critico: 'agarra o rato e o prende num pote',
    especial: [
      'Escala de Armada, como o Gato, mas ainda maior',
      'Não entende os ratos: nenhuma comunicação é possível',
      'Raramente nota um rato que fica imóvel e quieto',
    ],
    quer: 'livrar a casa das pragas',
    variacoes: {
      titulo: 'Gigantes sem pelo',
      itens: [
        { nome: 'Fazendeiro', desc: 'Espalha armadilhas e cria um gato' },
        { nome: 'Criança', desc: 'Curiosa; quer um rato de estimação' },
        { nome: 'Cozinheira', desc: 'Grita e ataca com a vassoura, mas deixa migalhas' },
        { nome: 'Caçador de ratos', desc: 'Veneno, gaiolas e um cão farejador' },
        { nome: 'Velho do moinho', desc: 'Deixa comida de propósito; talvez saiba dos ratos' },
        { nome: 'Viajante', desc: 'Carroça cheia de cargas; leva ratos escondidos sem saber' },
      ],
    },
  },
  {
    id: 'rato',
    nome: 'Rato',
    pr: 3,
    for: 9,
    des: 9,
    von: 9,
    ataques: 'd6 espada ou d6 arco',
    quer: 'sentir-se seguro',
    variacoes: {
      titulo: 'Ratos aventureiros rivais',
      itens: [
        { nome: 'Cardo', desc: 'Cavaleiro desonrado, ainda arrogante' },
        { nome: 'Beladona', desc: 'Mago desequilibrado; procurando feitiços' },
        { nome: 'Fenogrão', desc: 'Tentando roubar o suficiente para comprar sua fazenda de volta' },
        { nome: 'Mandrágora', desc: 'Vigarista. Parece inofensivo' },
        { nome: 'Calêndula', desc: 'Adora fogo. Teme sua ausência' },
        { nome: 'Foila', desc: 'Rato enorme, exilado de uma terra distante' },
      ],
    },
  },
  {
    id: 'ratazana',
    nome: 'Ratazana',
    pr: 3,
    for: 12,
    des: 8,
    von: 8,
    ataques: 'd6 cutelo',
    quer: 'riqueza fácil; rouba dos fracos',
    variacoes: {
      titulo: 'Gangues de ratazanas',
      itens: [
        { nome: 'Mataratz', desc: 'Constroem armadilhas requintadas com sucata' },
        { nome: "Ratos d'água", desc: 'Mestres em navegação fluvial' },
        { nome: 'Ratos de Laboratório', desc: 'Aparência bizarra; habilidades mágicas inatas' },
        { nome: 'Cavaleiros do Lixo', desc: '1 armadura peitoral e elmo de sucata' },
        { nome: 'Ratalheiros', desc: 'Chapéus e ternos amarrotados' },
        { nome: 'Os Reis', desc: 'Caudas presas em um nó górdio' },
      ],
    },
  },
  {
    id: 'sapo',
    nome: 'Sapo',
    pr: 6,
    for: 12,
    des: 15,
    von: 8,
    armadura: 1,
    ataques: 'd10 lança ou d6 língua',
    critico: 'pula pra fora do alcance',
    especial: ['Sempre age primeiro, a menos que seja surpreendido', 'Salta 2x a velocidade normal'],
    quer: 'completar sua missão heroicamente',
    variacoes: {
      titulo: 'Sapos cavaleiros-errantes',
      itens: [
        { nome: 'Gual', desc: 'Forte, coração bom e mente simples' },
        { nome: 'Felipe', desc: 'Humano amaldiçoado, procurando uma cura' },
        { nome: 'Lurf', desc: 'Senso de honra doentio; surtos de raiva' },
        { nome: 'Slup', desc: 'Quer matar uma grande fera, não importa o custo' },
        { nome: 'Uuu', desc: 'Desesperado para provar sua força nas justas' },
        { nome: 'Puc', desc: 'Procurando a lendária Caneca da Verdade' },
      ],
    },
  },
  {
    id: 'toupeira',
    nome: 'Toupeira',
    tipo: 'Roedor',
    casa: true,
    pr: 6,
    for: 12,
    des: 8,
    von: 14,
    armadura: 1,
    ataques: 'd6 garras ou 2d6 mosquete de agulhas (recarregar leva uma ação)',
    especial: [
      'Cava um túnel do tamanho de um rato em uma Rodada',
      'Enxerga mal à luz do dia; no escuro sente as vibrações e nunca é surpreendida',
    ],
    quer: 'aprimorar suas invenções e testá-las em alguém',
    variacoes: {
      titulo: 'Toupeiras inventoras',
      itens: [
        { nome: 'Engenheira', desc: 'Pilota uma escavadeira a vapor barulhenta' },
        { nome: 'Alquimista', desc: 'Carrega d3 bombas de fumaça' },
        { nome: 'Cartógrafa', desc: 'Vende mapas dos túneis, nem sempre corretos' },
        { nome: 'Armeira', desc: 'Vende um mosquete de agulhas por um preço absurdo' },
        { nome: 'Professora', desc: 'Dirige uma academia subterrânea; procura cobaias' },
        { nome: 'Mineradora', desc: 'Achou um veio de gemas; pede escolta até a superfície' },
      ],
    },
  },
];

/** Regras gerais do capítulo de criaturas. */
export const CREATURE_RULES = {
  critico: 'Quando uma criatura apresenta Dano Crítico em seu bloco de estatísticas, esse efeito substitui o Dano Crítico padrão.',
  idioma: [
    'Outros ratos: podem se comunicar facilmente.',
    'Outros roedores: conseguem falar e se comunicar com alguma dificuldade e sotaques.',
    'Outros mamíferos: faça um Teste de VON para ver se a comunicação é possível.',
    'Caso contrário: não conseguem se comunicar diretamente.',
  ],
};
