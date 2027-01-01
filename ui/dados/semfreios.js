// Sem freios: as lições de 151 em diante. Os textos não têm fim; aqui ficam as listas e a conta da dificuldade.
import { PALAVRAS } from './palavras.js';

const t = s => s.trim().split(/\s+/);
const COMUNS = t(`de que não para com uma por mais como mas foi ao ele das tem seu sua ou ser quando muito nos já está também só pelo pela até isso ela entre depois sem mesmo aos quem nas me esse eles você essa num nem suas meu minha numa havia seja qual nós lhe deles essas esses pelas este tempo casa dia vida mundo onde fazer pode ainda sobre todos antes parte cada agora coisa lugar trabalho grande pessoas novo primeiro melhor sempre outro`);
const LONGAS = t(`desenvolvimento responsabilidade comunicação extraordinário conhecimento aproximadamente característica oportunidade investimento transformação sustentabilidade independentemente administração reconhecimento possibilidade universidade especialmente representante internacional aprendizagem acontecimento multiplicação equilibradamente cumplicidade eletricidade funcionamento planejamento relacionamento laboratório bibliotecário cinematográfico constitucional contemporâneo descobrimento engarrafamento espontaneamente fortalecimento hospitalidade imprescindível imperceptível jurisprudência maravilhosamente metropolitano obrigatoriamente paralelepípedo perseverança produtividade quinquagésimo recomendação simultaneamente tranquilidade ultrapassagem verdadeiramente xilogravura zoneamento arquipélago comprometimento descentralização`);
const ACENTOS = t(`coração maçã pão irmãos avó avô lâmpada pássaro ônibus música céu chapéu café você três atenção razão balões órgão ímã história memória fácil difícil útil açúcar cabeça força criança dança laço poço pescoço açaí saída país baú ciúme saúde juízes raízes herói troféu papéis anéis lençóis também além parabéns ninguém às àquela câmera tênis pêssego econômico político público máquina hífen júri bênção vírus lápis tórax fênix`);
const DUPLAS = t(`galinha coelho chuva ninho folha milho chave montanha trabalho carrinho passarinho queijo guerra guitarra esquilo quilo sangue aquilo carroça cachorro garrafa ferro pássaro assado massa osso classe discussão cresceu nascer piscina exceção excelente psicologia pneu ritmo advogado objeto abdome técnico pacto apto obturação substância transporte instrumento perspectiva construção abstrato subterrâneo oftalmologista`);
const NOMES = t(`Ana Bruno Carla Diego Elisa Felipe Gabriela Heitor Isabela João Karina Lucas Mariana Nilo Olga Paulo Quitéria Rafael Sofia Tiago Úrsula Vítor Wagner Ximena Yara Zeca Salvador Recife Belém Manaus Brasília Curitiba Goiás Bahia Ceará Paraná Amazonas Brasil Chile Japão Egito Marte Vênus Saturno Netuno`);
const TRAVA = [
  'o rato roeu a roupa do rei de Roma',
  'três pratos de trigo para três tigres tristes',
  'a aranha arranha a rã e a rã arranha a aranha',
  'o sabiá não sabia que o sábio sabia que o sabiá não sabia assobiar',
  'o doce perguntou para o doce qual é o doce mais doce',
  'num ninho de mafagafos há sete mafagafinhos',
  'o peito do pé de Pedro é preto',
  'a babá boba bebeu o leite do bebê',
  'o tempo perguntou para o tempo quanto tempo o tempo tem',
  'se o bispo de Constantinopla a quisesse desconstantinopolizar',
  'fala arara loura que a arara loura falará',
  'chega de cheiro de cera suja',
  'o pinto pia e a pia pinga',
  'a chave do chefe Chaves está no chaveiro'
];
const PROF = t(`contrato cláusula fatura orçamento cronograma relatório auditoria protocolo diretoria assinatura faturamento inventário fornecedor licitação procuração balancete contabilidade estoque logística patrimônio parecer jurídico requerimento memorando ofício portaria edital cobrança inadimplência tributário autenticação criptografia servidor planilha diagnóstico prontuário metodologia bibliografia indicadores conformidade`);
const TURMA = t(`Cacau Tito Marina Joca Lili Pipo Nino Mimi Duda Bia Bento Nina Tuca Rita Nico Lelê Bip João Filó Pitanga`);
const BRINCAR = t(`bola pipa pião corda dado balanço boneca carrinho peteca bicicleta patins piscina parque recreio lanche bolo sorvete pipoca chocolate biscoito gelatina brigadeiro escola amigo turma festa balão foguete robô planeta estrela cometa dragão castelo pirata tesouro princesa mágico circo palhaço dinossauro tubarão golfinho tartaruga girafa elefante macaco leão tigre pinguim borboleta joaninha abelha formiga cachorro gatinho coelho passarinho`);

const n = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const um = a => a[Math.floor(Math.random() * a.length)];
const NUM = crianca =>
  crianca
    ? um([() => n(2, 9), () => n(10, 99), () => n(2, 9) + 'h', () => n(1, 28) + '/' + n(1, 12)])()
    : um([() => n(10, 999), () => n(6, 23) + 'h' + um(['15', '30', '45']), () => n(1, 28) + '/' + doisD(n(1, 12)) + '/20' + n(20, 29), () => n(2, 99) + '%', () => n(1, 9) + '.' + n(100, 999), () => n(2, 90) + ',' + n(10, 99)])();
const conta = () => {
  const a = n(2, 9),
    b = n(2, 9);
  return a + '+' + b + '=' + (a + b);
};
const doisD = x => String(x).padStart(2, '0');
const SINAL = crianca => {
  const p = um(crianca ? BRINCAR : COMUNS.concat(PALAVRAS).filter(x => x.length > 2));
  return um(
    crianca
      ? [p + '!', p + '?', p + ',', p + '.', '"' + p + '"', p + '...']
      : ['(' + p + ')', '"' + p + '"', p + ';', p + ':', '#' + n(1, 99), 'R$' + n(2, 90) + ',90', p + '/' + um(COMUNS), '[' + n(1, 40) + ']', p + '@exemplo.org', conta(), p + '-' + n(1, 9), p + '!', p + '?']
  );
};
// Dez pistas em rodízio. f: quanto da velocidade cheia a pista aguenta, porque nem toda palavra é igual
export const PISTAS = [
  { nome: 'Arrancada', oq: 'Palavras curtas e conhecidas, uma atrás da outra', f: 1.05 },
  { nome: 'Palavras gigantes', oq: 'Respire fundo: elas são compridas', f: 0.92 },
  { nome: 'Chuva de acentos', oq: 'Til, agudo, circunflexo e cedilha sem parar', f: 0.88 },
  { nome: 'Números na pista', oq: 'Horas, datas e contas no meio do caminho', f: 0.82 },
  { nome: 'Letras grudadas', oq: 'LH, NH, RR, SS e outras duplas difíceis', f: 0.94 },
  { nome: 'Nomes próprios', oq: 'Uma maiúscula a cada curva', f: 0.88 },
  { nome: 'Trava-dedos', oq: 'Trava-línguas inteiros, sem pausa', f: 0.96 },
  { nome: 'Sinais trocados', oq: 'Aspas, parênteses e o que mais aparecer', f: 0.76 },
  { nome: 'Vento contra', oq: 'A pista acelera e freia sozinha', f: 0.94, vento: true },
  { nome: 'Insana', oq: 'Tudo misturado, mais depressa', f: 0.98, insana: true }
];
export const pista = k => PISTAS[(k - 151) % 10];
export const centena = k => (k < 200 ? 0 : Math.floor(k / 100) - 1);
// A velocidade sobe a cada centena, cada vez menos, e nunca passa do teto. Como bastam 70% de acertos,
// o ritmo real exigido no teto é de 31 (Infantil), 69 (Básico) e 87 (Expert) palavras por minuto.
const FAIXA = { infantil: [18, 44], jovem: [46, 92], basico: [52, 98], expert: [74, 124] };
export function velocidade(modo, k) {
  const [a, b] = FAIXA[modo],
    e = centena(k),
    q = e ? (k % 100) / 100 : (k - 151) / 49;
  return Math.round((b - (b - a) * Math.exp(-0.42 * (e + 0.35 * q))) * pista(k).f);
}
export const duracao = (modo, k) => (modo === 'infantil' ? [45, 60] : [60, 75, 90])[Math.min(centena(k), modo === 'infantil' ? 1 : 2)];

// Uma fonte de palavras que não acaba e não repete as últimas
export function fonte(modo, k) {
  const cr = modo === 'infantil',
    base = cr ? PALAVRAS.filter(p => p.length < 9).concat(BRINCAR) : modo === 'expert' ? COMUNS.concat(PROF, LONGAS) : COMUNS.concat(PALAVRAS),
    ult = [];
  let fila = [];
  const de = L => {
    let p,
      q = 0;
    do p = um(L);
    while (ult.includes(p) && ++q < 20);
    return p;
  };
  const F = [
    () => de(cr ? PALAVRAS.filter(p => p.length < 7) : COMUNS),
    () => de(cr ? BRINCAR.filter(p => p.length > 6) : LONGAS),
    () => de(cr ? ACENTOS.filter(p => p.length < 8) : ACENTOS),
    () => (Math.random() < 0.42 ? NUM(cr) : de(base)),
    () => de(cr ? DUPLAS.filter(p => p.length < 10) : DUPLAS),
    () => (Math.random() < 0.6 ? de(cr ? TURMA : NOMES) : de(cr ? BRINCAR : COMUNS)),
    () => {
      if (!fila.length) fila = de(TRAVA).split(' ');
      return fila.shift();
    },
    () => (Math.random() < 0.5 ? SINAL(cr) : de(base)),
    () => de(base),
    () => F[um([0, 1, 2, 3, 4, 5, 7])]()
  ];
  return () => {
    const p = String(F[(k - 151) % 10]());
    ult.push(p);
    if (ult.length > 18) ult.shift();
    return p;
  };
}
