// Tabelas aleatórias e de preços do sistema base do Mausritter.
// Mausritter © Isaac Williams (Losing Games), texto sob licença CC-BY 4.0.
//
// As fichas das criaturas ficam em bestiary.ts; a tabela de encontros usa essa lista.
//
// Tabelas sem `revisar` e com "Tabela da casa" na nota não são do livro: foram criadas para este app.
//
// `revisar: true` marca tabelas reconstruídas de memória e traduzidas livremente.
// Confira com o livro em português e remova a marca depois de corrigir.

import type { DiceKey } from '../lib/dice';
import { BESTIARY } from './bestiary';

export interface TableRow {
  /** Resultado do dado: número exato ou faixa [min, max]. */
  k: number | [number, number];
  cols: string[];
  /** Criatura do bestiário: o nome vira link para a carta, e rolar esta linha abre a carta. */
  criaturaId?: string;
}

export interface RandomTable {
  id: string;
  titulo: string;
  dado: DiceKey;
  colunas: string[];
  linhas: TableRow[];
  /** Rola um dado separado para cada coluna (ex.: nome de taverna, ganchos). */
  porColuna?: boolean;
  nota?: string;
  revisar?: boolean;
}

export interface TableGroup {
  id: string;
  titulo: string;
  tabelas: RandomTable[];
}

export interface PriceTable {
  id: string;
  titulo: string;
  colunas: string[];
  linhas: string[][];
  nota?: string;
  revisar?: boolean;
}

/** Linhas numeradas de 1..n a partir de uma lista. */
const seq = (...rows: (string | string[])[]): TableRow[] =>
  rows.map((r, i) => ({ k: i + 1, cols: Array.isArray(r) ? r : [r] }));

/** Linhas para tabelas com várias colunas roladas separadamente. */
const columns = (...cols: string[][]): TableRow[] =>
  cols[0].map((_, i) => ({ k: i + 1, cols: cols.map((c) => c[i]) }));


/** Linha da tabela de encontros a partir de uma criatura do bestiário. */
const encounter = (k: TableRow['k'], id: string): TableRow => {
  const c = BESTIARY.find((x) => x.id === id);
  if (!c) throw new Error(`Criatura desconhecida: ${id}`);
  return { k, cols: [c.nome, `${c.variacoes.titulo} (d6)`], criaturaId: c.id };
};

const FAVORAVEL = 'Favorável';
const DESFAVORAVEL = 'Desfavorável';

// ---------------------------------------------------------------------------

export const RANDOM_TABLES: TableGroup[] = [
  {
    id: 'personagem',
    titulo: 'Criação de personagem',
    tabelas: [
      {
        id: 'signo',
        titulo: 'Signo',
        dado: 'd6',
        colunas: ['Signo', 'Disposição'],
        linhas: seq(
          ['Estrela', 'Corajoso / Covarde'],
          ['Roda', 'Trabalhador / Sem imaginação'],
          ['Bolota', 'Curioso / Teimoso'],
          ['Tempestade', 'Generoso / Irado'],
          ['Lua', 'Sábio / Misterioso'],
          ['Mãe', 'Acolhedor / Preocupado'],
        ),
      },
      {
        id: 'pelagem',
        titulo: 'Pelagem',
        dado: 'd6',
        porColuna: true,
        colunas: ['Cor', 'Padrão'],
        linhas: columns(
          ['Chocolate', 'Preto', 'Branco', 'Castanho-claro', 'Cinza', 'Azul'],
          ['Sólido', 'Tigrado', 'Malhado', 'Listrado', 'Marmorizado', 'Salpicado'],
        ),
      },
      {
        id: 'visual',
        titulo: 'Visual (detalhe físico)',
        dado: 'd66',
        colunas: ['Detalhe'],
        linhas: [
          ['Corpo cheio de cicatrizes', 'Corpo corpulento', 'Corpo esquelético', 'Corpo esguio', 'Corpo minúsculo', 'Corpo massivo'],
          ['Pintura de guerra', 'Roupas estrangeiras', 'Roupas elegantes', 'Roupas remendadas', 'Roupas da moda', 'Roupas encardidas'],
          ['Orelha faltando', 'Rosto encaroçado', 'Rosto belo', 'Rosto redondo', 'Rosto delicado', 'Rosto alongado'],
          ['Pelo bem cuidado', 'Dreadlocks', 'Pelo tingido', 'Pelo raspado', 'Pelo crespo', 'Pelo sedoso'],
          ['Olhos negros como a noite', 'Tapa-olho', 'Olhos vermelho-sangue', 'Olhos sábios', 'Olhos afiados', 'Olhos luminosos'],
          ['Cauda cortada', 'Cauda de chicote', 'Cauda com tufo', 'Cauda curta', 'Cauda preênsil', 'Cauda enrolada'],
        ].flatMap((row, t) => row.map((txt, u) => ({ k: (t + 1) * 10 + (u + 1), cols: [txt] }))),
      },
      {
        id: 'antecedentes',
        titulo: 'Antecedentes',
        dado: 'd66',
        colunas: ['Antecedente', 'Item A', 'Item B'],
        nota:
          'Dezena = PR inicial (d6), unidade = Grãos iniciais (d6). Se o maior atributo for 9 ou menos, role outro antecedente e pegue o Item A; se for 7 ou menos, pegue os dois.',
        linhas: (
          [
            [11, 'Cobaia', 'Feitiço: Míssil Mágico', 'Casaco de chumbo (Armadura Pesada)'],
            [12, 'Coletor de cozinha', 'Escudo e gibão (Armadura Leve)', 'Panelas'],
            [13, 'Morador de gaiola', 'Feitiço: Ser Compreendido', 'Garrafa de leite'],
            [14, 'Bruxa da sebe', 'Feitiço: Curar', 'Vareta de incenso'],
            [15, 'Coureiro', 'Escudo e gibão (Armadura Leve)', 'Tesoura'],
            [16, 'Valentão de rua', 'Adaga (Leve, d6)', 'Frasco de café'],
            [21, 'Sacerdote mendicante', 'Feitiço: Restaurar', 'Símbolo sagrado'],
            [22, 'Pastor de besouros', 'Contratado: Besouro leal', 'Vara, 15 cm'],
            [23, 'Cervejeiro', 'Contratado: Tocheiro bêbado', 'Barrilete de cerveja'],
            [24, 'Rato pescador', 'Rede', 'Agulha (Leve, d6)'],
            [25, 'Ferreiro', 'Martelo (Média, d6/d8)', 'Lima de metal'],
            [26, 'Aramista', 'Arame, carretel', 'Lanterna Elétrica'],
            [31, 'Lenhador', 'Machado (Média, d6/d8)', 'Barbante, rolo'],
            [32, 'Cultista morcego', 'Feitiço: Escuridão', 'Saco de dentes de morcego'],
            [33, 'Mineiro de estanho', 'Picareta (Média, d6/d8)', 'Lanterna'],
            [34, 'Catador de lixo', 'Gancho de lixo (Pesada, d10)', 'Espelho'],
            [35, 'Andarilho de muros', 'Anzol', 'Linha, carretel'],
            [36, 'Mercador', 'Contratado: Rato de carga', 'Promissória de 20 grãos de um nobre'],
            [41, 'Tripulante de jangada', 'Martelo (Média, d6/d8)', 'Estacas de madeira'],
            [42, 'Domador de minhocas', 'Vara, 15 cm', 'Sabão'],
            [43, 'Cavaleiro de pardal', 'Anzol', 'Óculos de proteção'],
            [44, 'Guia de esgoto', 'Lima de metal', 'Linha, carretel'],
            [45, 'Guarda de prisão', 'Corrente, 15 cm', 'Lança (Pesada, d10)'],
            [46, 'Fungicultor', 'Cogumelo seco (como ração)', 'Máscara contra esporos'],
            [51, 'Construtor de represas', 'Pá', 'Estacas de madeira'],
            [52, 'Cartógrafo', 'Pena e tinta', 'Bússola'],
            [53, 'Ladrão de armadilhas', 'Bloco de queijo', 'Cola'],
            [54, 'Vagabundo', 'Barraca', 'Mapa do tesouro, duvidoso'],
            [55, 'Agricultor de grãos', 'Lança (Pesada, d10)', 'Apito'],
            [56, 'Mensageiro', 'Saco de dormir', 'Documentos, lacrados'],
            [61, 'Trovador', 'Instrumento musical', 'Kit de disfarce'],
            [62, 'Apostador', 'Dados viciados', 'Espelho'],
            [63, 'Extrator de seiva', 'Balde', 'Estacas de madeira'],
            [64, 'Apicultor', 'Pote de mel', 'Rede'],
            [65, 'Bibliotecário', 'Fragmento de um livro antigo', 'Pena e tinta'],
            [66, 'Nobre empobrecido', 'Chapéu de feltro', 'Perfume'],
          ] as [number, string, string, string][]
        ).map(([k, ...cols]) => ({ k, cols })),
      },
      {
        id: 'pnj-nome',
        titulo: 'Nome do PNJ',
        dado: 'd12',
        porColuna: true,
        colunas: ['Nome', 'Sobrenome'],
        nota: 'Tabela da casa. Role um d12 para cada coluna.',
        linhas: columns(
          ['Alecrim', 'Avelã', 'Bolota', 'Camomila', 'Centeio', 'Junco', 'Lavanda', 'Malva', 'Musgo', 'Sálvia', 'Tomilho', 'Urtiga'],
          [
            'Pé-de-Trigo',
            'Rabo-Torto',
            'Orelhalonga',
            'Bigode-Ralo',
            'Pata-Leve',
            'Raiz-Funda',
            'da Sebe',
            'do Moinho',
            'Queijeiro',
            'Cascabranca',
            'Barbassuja',
            'Fundo-do-Poço',
          ],
        ),
      },
      {
        id: 'pnj-desejos',
        titulo: 'Desejos do PNJ',
        dado: 'd8',
        colunas: ['Desejo', 'Como aparece', 'Para os ratos'],
        nota: 'Tabela da casa. 1–4 favoráveis aos ratos, 5–8 desfavoráveis.',
        linhas: seq(
          ['Amizade', 'Anda sozinho há tempo demais; ajuda quem o tratar como amigo', FAVORAVEL],
          ['Segurança', 'Pagaria bem para alguém escoltar sua família até um lugar seguro', FAVORAVEL],
          ['Conhecimento', 'Troca segredos da região por histórias das aventuras dos ratos', FAVORAVEL],
          ['Proteger', 'Quer defender o povoado de uma ameaça e aceita qualquer aliado', FAVORAVEL],
          ['Riqueza', 'Está atrás do mesmo tesouro que os ratos', DESFAVORAVEL],
          ['Poder', 'Quer mandar no povoado e vê forasteiros como ameaça', DESFAVORAVEL],
          ['Vingança', 'Culpa um dos ratos, ou alguém próximo a eles, por uma perda antiga', DESFAVORAVEL],
          ['Escapar', 'Foge de uma dívida perigosa e entrega os ratos se isso o salvar', DESFAVORAVEL],
        ),
      },
      {
        id: 'pnj-relacoes',
        titulo: 'Relações locais do PNJ',
        dado: 'd8',
        colunas: ['Relação', 'Na comunidade', 'Para os ratos'],
        nota: 'Tabela da casa. 1–4 favoráveis aos ratos, 5–8 desfavoráveis.',
        linhas: seq(
          ['Querido', 'Todos confiam nele; ser visto ao seu lado abre portas', FAVORAVEL],
          ['Bem relacionado', 'O líder local lhe deve um favor; pode conseguir uma audiência', FAVORAVEL],
          ['Guia', 'Conhece cada trilha e túnel da região e mostra atalhos a quem o ajuda', FAVORAVEL],
          ['Prestativo', 'É o curandeiro ou o ferreiro do lugar e atende os ratos a preço justo', FAVORAVEL],
          ['Endividado', 'Deve grãos a ratazanas bandidas, que vigiam quem fala com ele', DESFAVORAVEL],
          ['Rival', 'Inimigo jurado do burgomestre; quem anda com ele perde favores', DESFAVORAVEL],
          ['Informante', 'Servo secreto de um gato-lorde: conta tudo o que ouve', DESFAVORAVEL],
          ['Malvisto', 'Acusado de um crime antigo; o povoado desconfia de quem o defende', DESFAVORAVEL],
        ),
      },
    ],
  },
  {
    id: 'clima',
    titulo: 'Clima e estações',
    tabelas: [
      {
        id: 'clima',
        titulo: 'Clima',
        dado: '2d6',
        colunas: ['Primavera', 'Verão', 'Outono', 'Inverno'],
        nota: '* Clima ruim: faça um Teste de FOR a cada vigília de viagem ou receba Exausto.',
        revisar: true,
        linhas: [
          { k: 2, cols: ['Tempestade de chuva*', 'Tempestade com trovões*', 'Ventania*', 'Nevasca*'] },
          { k: [3, 5], cols: ['Garoa', 'Muito quente*', 'Chuva forte*', 'Chuva congelada*'] },
          { k: [6, 8], cols: ['Nublado', 'Céu limpo, agradável', 'Fresco e seco', 'Frio cortante*'] },
          { k: [9, 11], cols: ['Claro e ensolarado', 'Brisa fresca', 'Chuvisco esparso', 'Nublado'] },
          { k: 12, cols: ['Limpo e morno', 'Quente e abafado*', 'Limpo e ameno', 'Limpo e gelado'] },
        ],
      },
      {
        id: 'eventos-sazonais',
        titulo: 'Eventos sazonais',
        dado: 'd6',
        colunas: ['Primavera', 'Verão', 'Outono', 'Inverno'],
        revisar: true,
        linhas: seq(
          ['Enchente: rios transbordam e as terras baixas ficam alagadas', 'Incêndio na mata: fumaça no horizonte, animais fugindo', 'Festival da colheita em um assentamento próximo', 'Nevasca prende todos dentro das tocas por dias'],
          ['Ovos eclodem: pássaros famintos caçam com mais ousadia', 'Seca: poças e riachos secam, a água vira disputa', 'Cogumelos brotam por toda parte, alguns estranhos', 'Comida acaba: um assentamento pede ajuda'],
          ['Caravana mercante chega de terras distantes', 'Enxame de insetos atravessa a região', 'Folhas caem e escondem trilhas e entradas', 'Lago congela, abrindo caminho para lugares antes isolados'],
          ['Nuvem de pólen cobre o campo', 'Tempestade de verão derruba uma árvore antiga', 'Animais grandes se preparam para hibernar', 'Um predador faminto se aproxima dos assentamentos'],
          ['Época de cortejo: festas, bailes e rivalidades', 'Humanos fazem piquenique e deixam restos (e perigos)', 'Ventania espalha sementes e destroços', 'Festival do meio do inverno, com fogueiras e presentes'],
          ['Algo antigo desperta depois do inverno', 'Noites curtas: vaga-lumes e magia no ar', 'Neblina densa por dias', 'Degelo revela algo enterrado sob a neve'],
        ),
      },
    ],
  },
  {
    id: 'assentamentos',
    titulo: 'Assentamentos',
    tabelas: [
      {
        id: 'tamanho',
        titulo: 'Tamanho do assentamento',
        dado: 'menor de 2d6',
        colunas: ['Tamanho', 'População'],
        linhas: seq(
          ['Fazenda / solar', '1–3 famílias'],
          ['Encruzilhada', '3–5 famílias'],
          ['Lugarejo', '50–150 ratos'],
          ['Vila', '150–300 ratos'],
          ['Cidade', '300–1.000 ratos'],
          ['Cidade grande', '1.000+ ratos'],
        ),
      },
      {
        id: 'governo',
        titulo: 'Governo',
        dado: '2d6',
        colunas: ['Governo'],
        nota: 'Pelo livro: d6 + tamanho do assentamento. Aqui o botão rola 2d6 como aproximação.',
        linhas: [
          { k: [2, 3], cols: ['Guiado pelos anciãos do vilarejo'] },
          { k: [4, 5], cols: ['Administrado por um cavaleiro ou lorde menor'] },
          { k: [6, 7], cols: ['Organizado por um comitê de guilda'] },
          { k: [8, 9], cols: ['Assentamento livre governado por um conselho de burgueses'] },
          { k: [10, 11], cols: ['Casa de um nobre importante'] },
          { k: 12, cols: ['Sede de poder baronial'] },
        ],
      },
      {
        id: 'detalhe-assentamento',
        titulo: 'Detalhe do assentamento',
        dado: 'd20',
        colunas: ['Detalhe'],
        revisar: true,
        linhas: seq(
          'Labirinto de muralhas defensivas de madeira',
          'Pedras antigas erguidas no centro',
          'Construído dentro das raízes de uma grande árvore',
          'Moinho movido por uma enorme roda d’água',
          'Escavado em uma única toca, funda e estreita',
          'Jardins elaborados cuidados por todos',
          'Ratos usam chapéus característicos',
          'Estátua de um herói do passado',
          'Pontes de corda ligam casas em galhos',
          'Construído sobre palafitas acima da água',
          'Ruínas humanas usadas como abrigo',
          'Mercado barulhento todos os dias',
          'Templo dedicado a um santo rato',
          'Celeiro enorme e vigiado',
          'Ninguém sai depois do anoitecer',
          'Comida muito temperada e bebida forte',
          'Paredes cobertas de pinturas e mosaicos',
          'Visitantes são tratados com desconfiança',
          'Festival acontecendo neste exato momento',
          'Abandonado pela metade, casas vazias',
        ),
      },
      {
        id: 'industria',
        titulo: 'Indústria',
        dado: 'd20',
        colunas: ['Indústria'],
        revisar: true,
        linhas: seq(
          'Agricultores e trabalhadores do campo',
          'Lenhadores e carpinteiros',
          'Pescadores',
          'Mineiros e escavadores',
          'Ferreiros e armeiros',
          'Tecelões e alfaiates',
          'Cervejeiros e destiladores',
          'Padeiros e queijeiros',
          'Apicultores',
          'Coletores de fungos',
          'Mercadores e comerciantes',
          'Artesãos de vidro e cerâmica',
          'Curtidores e coureiros',
          'Construtores de barcos',
          'Criadores de besouros',
          'Escribas e estudiosos',
          'Catadores de tesouros humanos',
          'Guardas e mercenários',
          'Herbalistas e curandeiros',
          'Bruxos e alquimistas',
        ),
      },
      {
        id: 'evento-assentamento',
        titulo: 'Evento no assentamento',
        dado: 'd20',
        colunas: ['Evento'],
        revisar: true,
        linhas: seq(
          'Desastre: todos se preparam para partir',
          'Preparativos para um festival',
          'Caravana de visitantes chegando',
          'Casamento entre famílias importantes',
          'Briga entre duas famílias',
          'Doença misteriosa se espalha',
          'Um nobre visita com sua comitiva',
          'Roubo no celeiro, suspeitas por toda parte',
          'Eleição ou disputa pelo poder',
          'Ratos desaparecendo à noite',
          'Competição ou torneio',
          'Construção de algo grande',
          'Funeral de alguém querido',
          'Profeta pregando na praça',
          'Escassez de algo essencial',
          'Criatura vista nos arredores',
          'Greve dos trabalhadores',
          'Estrangeiros pedindo abrigo',
          'Descoberta de algo enterrado',
          'Julgamento público',
        ),
      },
      {
        id: 'nome-taverna',
        titulo: 'Nome da taverna',
        dado: 'd12',
        porColuna: true,
        colunas: ['Primeira parte', 'Segunda parte'],
        nota: 'Combine como “O/A [segunda] [primeira]”, ex.: O Besouro Branco.',
        linhas: columns(
          ['Branco', 'Verde', 'Preto', 'Vermelho', 'Prateado', 'Torto', 'Amigável', 'Escondido', 'Astuto', 'de Vidro', 'Espinhoso', 'Quebrado'],
          ['Besouro', 'Raposa', 'Cunha', 'Grão', 'Rato', 'Queijo', 'Águia', 'Minhoca', 'Abelha', 'Lanterna', 'Rosa', 'Cavaleiro'],
        ),
      },
      {
        id: 'especialidade-taverna',
        titulo: 'Especialidade da taverna',
        dado: 'd12',
        colunas: ['Especialidade'],
        revisar: true,
        linhas: seq(
          'Castanhas assadas',
          'Torta de amora',
          'Sopa de cevada picante',
          'Pão de mel',
          'Queijo defumado',
          'Ensopado de cogumelos',
          'Hidromel de flores',
          'Sementes de girassol tostadas',
          'Bolinhos de milho',
          'Peixinho frito',
          'Chá de ervas silvestres',
          'Pudim de bolota',
        ),
      },
    ],
  },
  {
    id: 'exploracao',
    titulo: 'Exploração e aventuras',
    tabelas: [
      {
        id: 'marcos',
        titulo: 'Marcos do hex',
        dado: 'd12',
        colunas: ['Campo', 'Floresta', 'Rio', 'Cidade humana'],
        revisar: true,
        linhas: seq(
          ['Pedra enorme coberta de musgo', 'Árvore oca gigantesca', 'Ponte de galhos caídos', 'Bota velha abandonada'],
          ['Cerca de arame enferrujada', 'Anel de cogumelos', 'Moinho em ruínas', 'Bueiro com grade solta'],
          ['Espantalho', 'Ninho de pássaro caído', 'Barco humano naufragado', 'Lata de lixo tombada'],
          ['Formigueiro gigante', 'Toca de coelho abandonada', 'Represa de castor', 'Jardim de quintal'],
          ['Poço seco', 'Tronco apodrecido', 'Ilhota de juncos', 'Galpão de ferramentas'],
          ['Carroça quebrada', 'Clareira com flores raras', 'Cachoeira pequena', 'Muro de tijolos rachado'],
          ['Colmeia selvagem', 'Teia enorme entre árvores', 'Caniço de pescador esquecido', 'Garagem escura'],
          ['Trilha de trator', 'Árvore atingida por raio', 'Moinho d’água', 'Cano de esgoto'],
          ['Campo de girassóis', 'Riacho subterrâneo', 'Pedras de travessia', 'Porão com janela quebrada'],
          ['Cerca viva densa', 'Ruína de pedra coberta de hera', 'Margem lamacenta com pegadas', 'Varal de roupas'],
          ['Ninho de cobra abandonado', 'Árvore com portinha', 'Ponte humana de madeira', 'Casa de passarinho'],
          ['Monte de feno', 'Poça de lama funda', 'Ilha com um salgueiro', 'Brinquedo esquecido no gramado'],
        ),
      },
      {
        id: 'ganchos',
        titulo: 'Ganchos de aventura',
        dado: 'd6',
        porColuna: true,
        colunas: ['Quem', 'Problema', 'Complicação'],
        revisar: true,
        linhas: columns(
          ['Um nobre rato', 'Um velho fazendeiro', 'Uma bruxa da sebe', 'Um mercador', 'Uma criança', 'Um cavaleiro ferido'],
          ['perdeu algo valioso', 'está sendo ameaçado', 'quer chegar a um lugar perigoso', 'precisa de um item raro', 'foi enganado', 'desapareceu'],
          ['mas está mentindo', 'e o tempo é curto', 'e há um rival no caminho', 'mas a recompensa é falsa', 'e o clima vai piorar', 'e há magia envolvida'],
        ),
      },
      {
        id: 'local-aventura',
        titulo: 'Local de aventura',
        dado: 'd12',
        porColuna: true,
        colunas: ['Construção', 'O que aconteceu', 'Segredo escondido'],
        nota: 'Habitantes e criaturas ficam no projeto de NPCs.',
        revisar: true,
        linhas: columns(
          ['Toca de ratos antiga', 'Templo esquecido', 'Mina de estanho', 'Porão humano', 'Ninho abandonado', 'Fortaleza de cavaleiros', 'Moinho', 'Torre de bruxo', 'Celeiro', 'Caverna natural', 'Esgoto', 'Casa de bonecas'],
          ['Inundado', 'Desmoronou', 'Foi saqueado', 'Amaldiçoado', 'Tomado por fungos', 'Incendiado', 'Abandonado às pressas', 'Invadido', 'Congelado no tempo', 'Coberto de teias', 'Selado por magia', 'Ainda em uso'],
          ['Tabuleta de feitiço', 'Passagem secreta', 'Tesouro de um nobre', 'Mapa para outro lugar', 'Prisioneiro', 'Arma mágica', 'Diário com segredos', 'Altar ativo', 'Ovo de algo grande', 'Saída para o mundo humano', 'Fonte de água pura', 'Nada: era uma armadilha'],
        ),
      },
      {
        id: 'encontros-criaturas',
        titulo: 'Encontros com criaturas',
        dado: 'd12',
        colunas: ['Criatura', 'Role também'],
        nota: "Tabela da casa com as criaturas do livro; ratos têm o dobro de chance. As fichas completas estão em NPC's e criaturas.",
        linhas: [
          encounter([1, 2], 'rato'),
          encounter(3, 'ratazana'),
          encounter(4, 'sapo'),
          encounter(5, 'centopeia'),
          encounter(6, 'aranha'),
          encounter(7, 'cobra'),
          encounter(8, 'corvo'),
          encounter(9, 'fada'),
          encounter(10, 'coruja'),
          encounter(11, 'gato'),
          encounter(12, 'fantasma'),
        ],
      },
      {
        id: 'reacao',
        titulo: 'Reação',
        dado: '2d6',
        colunas: ['Reação'],
        nota: 'Para quando os ratos encontram alguém e a reação não é óbvia.',
        linhas: [
          { k: 2, cols: ['Hostil'] },
          { k: [3, 5], cols: ['Antipático'] },
          { k: [6, 8], cols: ['Incerto'] },
          { k: [9, 11], cols: ['Disposto a conversar'] },
          { k: 12, cols: ['Prestativo'] },
        ],
      },
    ],
  },
  {
    id: 'tesouro',
    titulo: 'Tesouro e magia',
    tabelas: [
      {
        id: 'tesouro',
        titulo: 'Tesouro',
        dado: 'd20',
        colunas: ['Tesouro'],
        revisar: true,
        linhas: [
          { k: 1, cols: ['Espada mágica'] },
          { k: 2, cols: ['Tabuleta de feitiço (role em Feitiços)'] },
          { k: 3, cols: ['Bugiganga encantada'] },
          { k: 4, cols: ['Tesouro valioso: vale d6 × 100 grãos'] },
          { k: 5, cols: ['Tesouro volumoso: ocupa 2 espaços, vale d6 × 50 grãos'] },
          { k: 6, cols: ['Tesouro incomum: só interessa a um comprador específico'] },
          { k: [7, 9], cols: ['Item útil (ferramenta, arma ou equipamento)'] },
          { k: [10, 14], cols: ['Bolsa com d6 × 10 grãos'] },
          { k: [15, 18], cols: ['Bolsa com d6 × 5 grãos'] },
          { k: [19, 20], cols: ['Nada de valor… ou é o que parece'] },
        ],
      },
      {
        id: 'feiticos',
        titulo: 'Feitiços',
        dado: 'd20',
        colunas: ['Feitiço'],
        nota: 'Só os feitiços que pude confirmar. Complete a lista com o livro; 15–20 = role de novo.',
        revisar: true,
        linhas: [
          ...seq(
            'Bola de Fogo',
            'Curar',
            'Míssil Mágico',
            'Medo',
            'Escuridão',
            'Restaurar',
            'Ser Compreendido',
            'Besouro Fantasma',
            'Luz',
            'Anel Invisível',
            'Arrombar',
            'Crescer',
            'Invisibilidade',
            'Erva-de-gato',
          ),
          { k: [15, 20], cols: ['Role de novo'] },
        ],
      },
    ],
  },
];

// ---------------------------------------------------------------------------

export const PRICE_TABLES: PriceTable[] = [
  {
    id: 'armas',
    titulo: 'Armas',
    colunas: ['Tipo', 'Exemplos', 'Dano', 'Espaços', 'Preço'],
    linhas: [
      ['Improvisada', 'galho, pedra, ferramenta', 'd6', '1', '—'],
      ['Leve', 'agulha, adaga', 'd6', '1', '10 g'],
      ['Média', 'espada, machado, maça', 'd6 (1 pata) / d8 (2 patas)', '1', '20 g'],
      ['Pesada', 'lança, martelo de guerra, gancho', 'd10', '2 (as duas patas)', '40 g'],
      ['Leve à distância', 'funda', 'd6', '1', '10 g'],
      ['Pesada à distância', 'arco', 'd8', '2 (as duas patas)', '40 g'],
    ],
  },
  {
    id: 'municao',
    titulo: 'Munição',
    colunas: ['Item', 'Usos', 'Preço'],
    revisar: true,
    linhas: [
      ['Pedras (bolsa)', '3', '1 g'],
      ['Flechas (aljava)', '3', '10 g'],
    ],
  },
  {
    id: 'armaduras',
    titulo: 'Armaduras',
    colunas: ['Tipo', 'Exemplo', 'Defesa', 'Espaços', 'Preço'],
    linhas: [
      ['Leve', 'escudo e gibão', '1 def', '2 (pata + corpo)', '150 g'],
      ['Pesada', 'peitoral e elmo', '1 def', '2 (os dois de corpo)', '500 g'],
    ],
  },
  {
    id: 'equipamentos',
    titulo: 'Equipamentos essenciais',
    colunas: ['Item', 'Usos', 'Preço'],
    revisar: true,
    linhas: [
      ['Tochas', '3', '10 g'],
      ['Lanterna', '3', '50 g'],
      ['Lanterna elétrica', '6', '200 g'],
      ['Rações', '3', '5 g'],
      ['Bolsa de grãos (guarda até 250)', '—', '—'],
    ],
  },
  {
    id: 'contratados',
    titulo: 'Contratados',
    colunas: ['Contratado', 'Disponíveis', 'Diária'],
    nota: 'Role o dado de disponíveis para saber quantos há no assentamento.',
    linhas: [
      ['Tocheiro', 'd6', '1 g'],
      ['Trabalhador', 'd6', '2 g'],
      ['Escavador de túneis', 'd4', '5 g'],
      ['Armeiro / ferreiro', 'd2', '8 g'],
      ['Guia local', 'd4', '10 g'],
      ['Rato de armas', 'd6', '10 g'],
      ['Erudito', 'd2', '20 g'],
      ['Cavaleiro', 'd3', '25 g'],
      ['Intérprete', 'd2', '30 g'],
    ],
  },
];

export function findTable(id: string): RandomTable | undefined {
  for (const g of RANDOM_TABLES) {
    const t = g.tabelas.find((x) => x.id === id);
    if (t) return t;
  }
  return undefined;
}

export function rowFor(table: RandomTable, value: number): TableRow | undefined {
  return table.linhas.find((r) => (Array.isArray(r.k) ? value >= r.k[0] && value <= r.k[1] : r.k === value));
}

export function formatKey(k: TableRow['k']): string {
  return Array.isArray(k) ? `${k[0]}–${k[1]}` : String(k);
}
