; Instalador do Windows (Inno Setup 6). Instala só para o usuário atual, sem pedir administrador.
; Uso: ISCC /DVersao=0.1.0 pacotes\windows.iss
[Setup]
AppId={{6B0B6C0E-3C1B-4F0D-9E57-0D3D11A6D1A7}
AppName=Dedilha
AppVersion={#Versao}
AppPublisher=elias-rs
AppPublisherURL=https://github.com/elias-rs/dedilha
DefaultDirName={autopf}\Dedilha
DisableProgramGroupPage=yes
DisableDirPage=yes
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
LicenseFile=..\LICENSE
SetupIconFile=..\icones\dedilha.ico
UninstallDisplayIcon={app}\dedilha.exe
OutputDir=..\entrega
OutputBaseFilename=Dedilha-{#Versao}-Windows-instalador
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes

[Languages]
Name: "pt"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"

[Tasks]
Name: "atalho"; Description: "Criar atalho na área de trabalho"

[Files]
Source: "..\target\release\dedilha.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\LICENSE"; DestDir: "{app}"; DestName: "LICENSE.txt"
Source: "..\ui\fontes\LICENCA-*.txt"; DestDir: "{app}\licencas"

[Icons]
Name: "{autoprograms}\Dedilha"; Filename: "{app}\dedilha.exe"
Name: "{autodesktop}\Dedilha"; Filename: "{app}\dedilha.exe"; Tasks: atalho

[Run]
Filename: "{app}\dedilha.exe"; Description: "Abrir o Dedilha"; Flags: nowait postinstall skipifsilent

; Desinstalar não apaga os perfis: eles ficam em %LOCALAPPDATA%\Dedilha.
