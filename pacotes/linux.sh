#!/bin/bash
# Monta o .deb e o .tar.gz a partir de um executável já compilado para Linux.
# Uso: bash pacotes/linux.sh caminho/do/digitaqui
set -euo pipefail
BIN=$(realpath "$1")
cd "$(dirname "$0")/.."
V=$(sed -n 's/^version = "\(.*\)"/\1/p' Cargo.toml | head -1)
# A versão mais nova da libc que o executável usa
LIBC=$(grep -ao 'GLIBC_2\.[0-9]*' "$BIN" | sort -Vu | tail -1 | cut -d_ -f2)
mkdir -p entrega; SAIDA=$(realpath entrega)
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT

D=$T/deb; mkdir -p "$D/DEBIAN" "$D/usr/bin" "$D/usr/share/doc/digitaqui"
cp "$BIN" "$D/usr/bin/digitaqui"; cp -r linux/share "$D/usr/"
cat LICENSE ui/fontes/LICENCA-*.txt > "$D/usr/share/doc/digitaqui/copyright"
cat > "$D/DEBIAN/control" <<C
Package: digitaqui
Version: $V
Section: education
Priority: optional
Architecture: amd64
Depends: libc6 (>= $LIBC), libwebkit2gtk-4.1-0, libgtk-3-0t64 | libgtk-3-0
Recommends: xdg-utils
Installed-Size: $(du -sk "$D/usr" | cut -f1)
Maintainer: elias-rs <elias-rs@users.noreply.github.com>
Homepage: https://github.com/elias-rs/digitaqui
Description: Programa para aprender a digitar
 Lições do básico ao avançado, treino de documentos e jogos para crianças.
 Perfis locais com senha. Só usa a internet se alguém procurar atualização.
C
find "$D" -type d -exec chmod 755 {} +; find "$D" -type f -exec chmod 644 {} +; chmod 755 "$D/usr/bin/digitaqui"
dpkg-deb --root-owner-group --build "$D" "$T/d.deb" > /dev/null
cp "$T/d.deb" "$SAIDA/digitaqui_${V}_amd64.deb"

G=$T/digitaqui-$V; mkdir -p "$G"
cp "$BIN" "$G/digitaqui"; cp -r linux/share LICENSE "$G/"
cat > "$G/instalar.sh" <<'I'
#!/bin/bash
# Instala o Digitaqui só para o seu usuário. Precisa do WebKitGTK 4.1 do sistema.
set -e
cd "$(dirname "$0")"
install -Dm755 digitaqui ~/.local/bin/digitaqui
mkdir -p ~/.local/share; cp -r share/. ~/.local/share/
sed -i "s|^Exec=digitaqui|Exec=$HOME/.local/bin/digitaqui|" ~/.local/share/applications/digitaqui.desktop
PATH="$PATH:/sbin:/usr/sbin" ldconfig -p 2>/dev/null | grep -q 'libwebkit2gtk-4\.1\.so\.0' || echo "Falta o WebKitGTK 4.1. Instale com o gerenciador do seu sistema (Fedora: webkit2gtk4.1; Arch: webkit2gtk-4.1)."
echo "Pronto: procure por Digitaqui no menu."
I
chmod 755 "$G/digitaqui" "$G/instalar.sh"
tar -C "$T" --owner=0 --group=0 --numeric-owner -czf "$SAIDA/Digitaqui-$V-Linux.tar.gz" "digitaqui-$V"
ls -la "$SAIDA"
