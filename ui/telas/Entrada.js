import { api, noPrograma } from '../nucleo/ponte.js';
import { maquina, abre, sessao, despeja } from '../nucleo/loja.js';
import { vai } from '../nucleo/app.js';
import { Comum } from '../nucleo/comum.js';
import { toca } from '../nucleo/som.js';

const MODOS = ['basico', 'basico', 'infantil', 'jovem', 'expert'],
  ROT = { basico: 'Básico', infantil: 'Infantil', jovem: 'Jovem', expert: 'Expert' },
  CORES = ['f5', 'f2e', 'f4', 'f3', 'f2d', 'f1'];
const campo = id => (document.getElementById(id) || {}).value || '';
export default class Entrada extends Comum {
  constructor(p) {
    super(p);
    this.state = { tela: 'lista', sel: 0, modo: 1, erro: '', ocupado: false, codigo: '', nota: '', ap: this.lerAp(p) };
    this.foco = el => {
      if (el) setTimeout(() => el.isConnected && el.focus(), 80);
    };
  }
  cor() {
    return 'n0';
  }
  // Um pedido por vez. O erro aparece na própria tela.
  async tenta(f) {
    if (this.state.ocupado) return;
    this.setState({ ocupado: true, erro: '' });
    try {
      await f();
    } catch (e) {
      toca('erro');
      this.setState({ erro: e.message || String(e) });
    }
    this.setState({ ocupado: false });
  }
  entra(p, dados, tela) {
    abre(p, dados);
    toca('sequencia');
    sessao.removeItem('digitaqui-aba');
    vai(tela || 'Trilha');
  }
  quem() {
    return maquina.perfis[this.state.sel];
  }
  abrir() {
    return this.tenta(async () => {
      const p = this.quem(),
        r = await api('entrar', { id: p.id, senha: campo('senha') });
      this.entra(p, r.dados);
    });
  }
  criar() {
    return this.tenta(async () => {
      const apelido = campo('apelido').trim(),
        senha = campo('s1');
      if (!apelido) throw new Error('Escolha um apelido.');
      if (senha !== campo('s2')) throw new Error('As duas senhas estão diferentes.');
      const modo = MODOS[this.state.modo],
        r = await api('criar', { apelido, senha, modo });
      this.p = { id: r.id, apelido, modo };
      maquina.perfis.push(this.p);
      await api('entrar', { id: r.id, senha });
      this.destino = this.state.modo === 0 ? 'PrimeirosPassos' : 'Trilha';
      this.dados = null;
      this.setState({ tela: 'codigo', codigo: r.codigo });
    });
  }
  recuperar() {
    return this.tenta(async () => {
      const p = this.quem(),
        nova = campo('n1');
      if (nova !== campo('n2')) throw new Error('As duas senhas estão diferentes.');
      const r = await api('recuperar', { id: p.id, codigo: campo('cod'), nova });
      this.dados = (await api('entrar', { id: p.id, senha: nova })).dados;
      this.p = p;
      this.destino = 'Trilha';
      this.setState({ tela: 'codigo', codigo: r.codigo });
    });
  }
  apagar() {
    return this.tenta(async () => {
      const p = this.quem();
      await api('apagar', { id: p.id, senha: campo('sa') });
      maquina.perfis = maquina.perfis.filter(x => x !== p);
      this.setState({ tela: 'lista', sel: 0 });
    });
  }
  atualizar() {
    // Com uma atualização em andamento ou pronta, não há o que procurar
    if (maquina.nova && maquina.nova.fase !== 'ha') return;
    return this.tenta(async () => {
      this.setState({ nota: 'Procurando...' });
      try {
        const r = await api('atualizar');
        this.nova(r.nova ? { fase: 'ha', versao: r.versao, jeito: r.jeito } : null);
        this.setState({ nota: r.nova ? '' : 'Você já tem a versão mais nova.' });
        if (r.nova) toca('sequencia');
      } catch (e) {
        this.setState({ nota: e.message });
      }
    });
  }
  // Fica na memória do programa: o aviso continua aqui se a pessoa entrar em um perfil e voltar
  nova(m) {
    maquina.nova = m && Object.assign({}, maquina.nova, m);
    this.setState({ nova: maquina.nova });
  }
  async instalar() {
    this.nova({ fase: 'baixa', andou: 0, erro: '' });
    window.__andamento = p => {
      if (maquina.nova && maquina.nova.fase === 'baixa') this.nova({ andou: p });
    };
    try {
      const r = await api('instalar');
      this.nova({ fase: 'pronta', versao: r.versao });
      toca('conclui');
    } catch (e) {
      this.nova({ fase: 'ha', erro: e.message });
      toca('erro');
    }
  }
  reiniciar() {
    return this.tenta(async () => {
      await despeja();
      await api('reiniciar');
    });
  }
  renderVals() {
    const s = this.state,
      L = maquina.perfis || [],
      N = s.nova || maquina.nova,
      ir = (tela, m) => () => this.setState(Object.assign({ tela, erro: '' }, m));
    const perfis = L.map((p, i) => ({
        l: p.apelido.slice(0, 1).toUpperCase(),
        nome: p.apelido,
        onde: ROT[p.modo],
        c: 'foto ' + CORES[i % 6],
        abrir: ir('senha', { sel: i })
      })),
      enter = f => e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          f();
        }
      };
    return {
      ...this.valsAp(),
      teclas: 'DIGITAQUI'.split('').map((l, i) => ({ l, c: 'tecla ' + ['f5', 'f4', 'f2e', 'f3', 'f2d', 'f4', 'f5', 'f2e', 'f3'][i] })),
      perfis,
      temPerfis: L.length > 0,
      saudacao: L.length ? 'Quem vai digitar?' : 'Boas-vindas ao Digitaqui',
      sel: perfis[s.sel] || {},
      foco: this.foco,
      erro: s.erro,
      codigo: s.codigo,
      rotE: s.ocupado ? 'Um instante...' : 'Entrar',
      rotC: s.ocupado ? 'Um instante...' : 'Criar perfil',
      nota: s.nota,
      temNova: !!N,
      novaPronta: !!N && N.fase === 'pronta',
      novaBaixa: !!N && N.fase === 'baixa',
      novaHa: !!N && N.fase === 'ha' && N.jeito !== 'pagina',
      novaPagina: !!N && N.fase === 'ha' && (N.jeito === 'pagina' || !!N.erro),
      novaT: !N
        ? ''
        : N.fase === 'pronta'
          ? 'Atualização pronta'
          : N.fase === 'baixa'
            ? 'Atualizando para a versão ' + N.versao
            : 'Versão ' + N.versao + ' disponível',
      novaS: !N
        ? ''
        : N.fase === 'pronta'
          ? 'Reinicie o Digitaqui para usar a versão ' + N.versao + '. Os perfis e o progresso continuam.'
          : N.fase === 'baixa'
            ? N.andou < 100
              ? 'Baixando, ' + (N.andou || 0) + '%'
              : N.jeito === 'pacote'
                ? 'Digite a senha do administrador na janela do sistema.'
                : 'Conferindo e instalando...'
            : N.erro ||
              (N.jeito === 'pagina'
                ? 'O programa foi instalado para todos neste computador. Só o administrador pode atualizar, pela página de download.'
                : N.jeito === 'pacote'
                  ? 'O sistema vai pedir a senha do administrador.'
                  : 'Leva menos de um minuto, sem sair do programa.'),
      novaErro: !!N && !!N.erro,
      novaSem: !!N && !N.erro,
      novaW: (N ? N.andou || 0 : 0) + '%',
      instalar: () => this.instalar(),
      reiniciar: () => this.reiniciar(),
      versao: maquina.versao,
      lista: s.tela === 'lista',
      senha: s.tela === 'senha',
      novo: s.tela === 'novo',
      recup: s.tela === 'recuperar',
      apaga: s.tela === 'apagar',
      mostraC: s.tela === 'codigo',
      irNovo: ir('novo'),
      voltar: ir('lista'),
      irRecup: ir('recuperar'),
      irApaga: ir('apagar'),
      voltaSenha: ir('senha'),
      abrir: () => this.abrir(),
      criar: () => this.criar(),
      recuperar: () => this.recuperar(),
      apagar: () => this.apagar(),
      anotei: () => this.entra(this.p, this.dados, this.destino),
      visitar: () => this.entra({ modo: 'basico' }, null),
      atualizar: () => this.atualizar(),
      abrirPagina: () => api('pagina'),
      teclaE: enter(() => this.abrir()),
      teclaC: enter(() => this.criar()),
      teclaR: enter(() => this.recuperar()),
      aviso: noPrograma ? '' : 'Modo de ensaio: nada será gravado.',
      modos: ['Nunca digitei', 'Básico', 'Infantil', 'Jovem', 'Expert'].map((nome, i) => ({
        nome,
        on: s.modo === i,
        pegar: () => this.setState({ modo: i })
      }))
    };
  }
}
