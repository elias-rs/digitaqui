import { api, noPrograma } from '../nucleo/ponte.js';
import { maquina, abre, sessao } from '../nucleo/loja.js';
import { vai } from '../nucleo/app.js';
import { Comum } from '../nucleo/comum.js';
import { toca } from '../nucleo/som.js';

const MODOS = ['basico', 'basico', 'infantil', 'expert'],
  ROT = { basico: 'Básico', infantil: 'Infantil', expert: 'Expert' },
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
    return this.tenta(async () => {
      this.setState({ nota: 'Procurando...' });
      try {
        const r = await api('atualizar');
        this.setState({ nota: r.nova ? 'Há uma versão nova: ' + r.versao + '.' : 'Você já tem a versão mais nova.', pagina: !!r.nova });
      } catch (e) {
        this.setState({ nota: e.message });
      }
    });
  }
  renderVals() {
    const s = this.state,
      L = maquina.perfis || [],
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
      pagina: !!s.pagina,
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
      modos: ['Nunca digitei', 'Básico', 'Infantil', 'Expert'].map((nome, i) => ({
        nome,
        on: s.modo === i,
        pegar: () => this.setState({ modo: i })
      }))
    };
  }
}
