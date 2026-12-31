<img src="icones/digitaqui-128.png" alt="" width="96">

# Digitaqui

Programa livre para aprender a digitar com todos os dedos, para **Windows** e **Linux**.
Feito em Rust, em português, sem anúncios e sem conta na internet.

![Trilha do modo Básico](docs/trilha.png)

## O que tem

- **Básico:** 150 sessões, da posição dos dedos até textos com acento, número e símbolo. As mãos na tela mostram o dedo de cada tecla.
- **Expert:** 150 sessões de digitação de documentos, com o modelo ao lado e os atalhos usados em editores de texto.
- **Infantil:** trilha própria de 50 lições, das primeiras letras a pequenas histórias, com 6 personagens, 4 minigames que acompanham o nível da criança e textos que não se repetem. As 150 sessões do Básico também abrem com os personagens.
- **Modo descontraído:** palavras soltas, sem acento nem pontuação.
- **Primeiros passos** para quem nunca digitou, **teste de nível** para quem já digita e **reforço** das teclas mais erradas.
- Reconhece o teclado (ABNT2, americano, americano internacional e português de Portugal).
- **Som** em tudo: teclas, acertos, erros, botões, conclusões e jogos. O botão ao lado de Aparência silencia (ou **F8**), e dá para ajustar o volume ou desligar só o som das teclas.
- Quatro visuais: Vidro, Líquido, Expressivo e **Leve**, que é escolhido sozinho em computadores modestos.

| Lição | Expert |
| --- | --- |
| ![Lição com as mãos sobre o teclado](docs/licao.png) | ![Treino de documento](docs/expert.png) |

## Instalar

Baixe na [página de versões](https://github.com/elias-rs/digitaqui/releases/latest):

- **Windows 10 e 11 (64 bits):** `Digitaqui-…-Windows-instalador.exe`, ou o `avulso.exe`, que abre sem instalar. Usa o WebView2, que já vem no Windows 11 e na maioria dos computadores com Windows 10.
- **Debian, Ubuntu e Mint:** `digitaqui_…_amd64.deb`.
- **Outros Linux:** `Digitaqui-…-Linux.tar.gz`, com o `instalar.sh` dentro. Precisa do WebKitGTK 4.1.

## Privacidade e segurança

Pensado também para computadores de uso público.

- O perfil pede só um apelido e uma senha. Nada de e-mail, nome completo ou idade.
- O progresso fica no computador, cifrado. Sem a senha ou o código de recuperação, ninguém o lê, nem nós.
- O programa **não usa a internet**. A exceção é o botão “Procurar atualização”, que pergunta ao GitHub qual é a última versão. Se houver uma, ele baixa, confere a soma SHA-256 e troca o programa só depois que alguém aperta “Atualizar agora”. Nada acontece sozinho.
- Quem entra como visitante não deixa nada gravado.

O apelido e o modo do perfil ficam visíveis na tela de entrada, então prefira um apelido que não identifique você. Mais detalhes em [PRIVACIDADE.md](PRIVACIDADE.md) e [SECURITY.md](SECURITY.md).

## Limites desta versão

- As telas usam o componente web do sistema. O executável é pequeno, mas no nosso teste no Linux o programa ocupou perto de 400 MB de memória, somando os processos do WebKitGTK.
- Foi testado em Linux e Windows 11 virtuais. Ainda faltam testes em computadores antigos de verdade e com turmas de alunos.
- O executável do Windows não tem assinatura digital, e o sistema pode avisar que ele é desconhecido.

## Compilar

Precisa do [Rust](https://rustup.rs). No Debian ou Ubuntu, instale também `libwebkit2gtk-4.1-dev`.

```sh
cargo run --release -p digitaqui
cargo test --workspace
```

| Pasta | O que é |
| --- | --- |
| `crates/nucleo` | Perfis, senhas, cifra, detecção do computador e consulta de versão |
| `crates/programa` | A janela e a conversa entre as telas e o núcleo |
| `ui` | Telas, lições e jogos. Vão dentro do executável |
| `pacotes` | Montagem dos pacotes de Linux e Windows |

Quer ajudar? Veja [CONTRIBUTING.md](CONTRIBUTING.md).

## Licença

[MIT](LICENSE). As fontes Atkinson Hyperlegible Mono, Carlito e Quicksand têm licença OFL, guardada em `ui/fontes`.
Microsoft Office é marca da Microsoft. Este projeto não tem ligação com ela.
