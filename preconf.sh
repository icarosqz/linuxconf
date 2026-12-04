#!/bin/bash

if [ ! -f /etc/os-release ]; then
    echo "Erro: Não foi possível detectar o sistema operacional (/etc/os-release não encontrado)."
    exit 1
fi

. /etc/os-release

if [ "$ID" = "fedora" ]; then
    DISTRO="fedora"
elif [ "$ID" = "ubuntu" ]; then
    DISTRO="ubuntu"
else
    echo "Erro: Distribuição '$ID' não suportada. Este script suporta apenas Ubuntu ou Fedora."
    exit 1
fi

echo "Iniciando o script de pós-instalação para ${NAME:-$DISTRO} (GNOME)..."

# 1. Atualização do Sistema
echo "--> Atualizando o sistema base..."
if [ "$DISTRO" = "fedora" ]; then
    sudo dnf upgrade --refresh -y
else
    sudo apt update && sudo apt upgrade -y
    sudo apt install -y wget curl git gpg ca-certificates apt-transport-https software-properties-common flatpak
fi

# 2. Repositórios e Drivers NVIDIA
echo "--> Configurando repositórios e instalando drivers NVIDIA..."
if [ "$DISTRO" = "fedora" ]; then
    sudo dnf install -y \
        "https://mirrors.rpmfusion.org/free/fedora/rpmfusion-free-release-$(rpm -E %fedora).noarch.rpm" \
        "https://mirrors.rpmfusion.org/nonfree/fedora/rpmfusion-nonfree-release-$(rpm -E %fedora).noarch.rpm"
    sudo dnf install -y akmod-nvidia xorg-x11-drv-nvidia-cuda
else
    sudo add-apt-repository -y universe
    sudo add-apt-repository -y multiverse
    sudo apt update
    sudo apt install -y ubuntu-drivers-common
    sudo ubuntu-drivers autoinstall
fi

# 3. Codecs de Mídia
echo "--> Instalando codecs de mídia..."
if [ "$DISTRO" = "fedora" ]; then
    sudo dnf group install multimedia --setopt=install_weak_deps=False --exclude=PackageKit-gstreamer-plugin -y
    sudo dnf group install sound-and-video -y
else
    sudo DEBIAN_FRONTEND=noninteractive apt install -y ubuntu-restricted-extras
fi

# 4. Verificação do Firefox (remover Flatpak/Snap e instalar .deb ou .rpm oficial)
echo "--> Verificando instalação do Firefox..."
FIREFOX_REMOVED=false

if command -v flatpak >/dev/null 2>&1 && flatpak list --app --columns=application 2>/dev/null | grep -qx "org.mozilla.firefox"; then
    echo "--> Firefox encontrado em Flatpak. Removendo..."
    flatpak uninstall -y org.mozilla.firefox
    FIREFOX_REMOVED=true
fi

if command -v snap >/dev/null 2>&1 && snap list firefox >/dev/null 2>&1; then
    echo "--> Firefox encontrado em Snap. Removendo..."
    sudo snap remove --purge firefox
    FIREFOX_REMOVED=true
fi

if [ "$FIREFOX_REMOVED" = true ] || ! command -v firefox >/dev/null 2>&1; then
    if [ "$DISTRO" = "ubuntu" ]; then
        echo "--> Instalando Firefox oficial (.deb) pelo repositório da Mozilla..."
        sudo apt remove -y firefox 2>/dev/null || true
        sudo install -d -m 0755 /etc/apt/keyrings
        wget -q https://packages.mozilla.org/apt/repo-signing-key.gpg -O- | sudo tee /etc/apt/keyrings/packages.mozilla.org.asc > /dev/null
        echo "deb [signed-by=/etc/apt/keyrings/packages.mozilla.org.asc] https://packages.mozilla.org/apt mozilla main" | sudo tee /etc/apt/sources.list.d/mozilla.list > /dev/null
        printf 'Package: *\nPin: origin packages.mozilla.org\nPin-Priority: 1001\n\nPackage: firefox*\nPin: release o=Ubuntu\nPin-Priority: -1\n' | sudo tee /etc/apt/preferences.d/mozilla > /dev/null
        sudo apt update
        sudo apt install -y firefox firefox-l10n-pt-br
    else
        echo "--> Instalando Firefox oficial (.rpm)..."
        sudo dnf install -y firefox
    fi
else
    echo "--> Firefox já está instalado em versão nativa (não é Flatpak nem Snap)."
fi

# 5. VS Code e Git
echo "--> Instalando ferramentas de desenvolvimento (VS Code e Git)..."
if [ "$DISTRO" = "fedora" ]; then
    sudo dnf install -y git wget curl
    sudo rpm --import https://packages.microsoft.com/keys/microsoft.asc
    sudo sh -c 'echo -e "[code]\nname=Visual Studio Code\nbaseurl=https://packages.microsoft.com/yumrepos/vscode\nenabled=1\ngpgcheck=1\ngpgkey=https://packages.microsoft.com/keys/microsoft.asc" > /etc/yum.repos.d/vscode.repo'
    sudo dnf install -y code
else
    sudo install -d -m 0755 /etc/apt/keyrings
    wget -qO- https://packages.microsoft.com/keys/microsoft.asc | gpg --dearmor | sudo tee /etc/apt/keyrings/packages.microsoft.gpg > /dev/null
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/packages.microsoft.gpg] https://packages.microsoft.com/repos/code stable main" | sudo tee /etc/apt/sources.list.d/vscode.list > /dev/null
    sudo apt update
    sudo apt install -y code
fi

# 6. Steam, Discord e Ajustes GNOME
echo "--> Instalando Steam, Discord e GNOME Tweaks..."
if [ "$DISTRO" = "fedora" ]; then
    sudo dnf install -y steam discord gnome-tweaks
else
    sudo dpkg --add-architecture i386
    sudo apt update
    sudo apt install -y steam gnome-tweaks
    wget -O /tmp/discord.deb "https://discord.com/api/download?platform=linux&format=deb"
    sudo apt install -y /tmp/discord.deb
    rm -f /tmp/discord.deb
fi

# 7. Removendo Pré-instalados (Debloat)
echo "--> Removendo aplicativos nativos sem uso..."
if [ "$DISTRO" = "fedora" ]; then
    sudo dnf remove -y gnome-tour gnome-maps gnome-weather gnome-contacts gnome-clocks yelp
else
    sudo apt purge -y gnome-tour gnome-maps gnome-weather gnome-contacts gnome-clocks yelp 2>/dev/null || true
    sudo apt autoremove -y
fi

# 8. Flatpaks (Teams, Extension Manager e Blackbox Terminal)
echo "--> Configurando Flathub e instalando Flatpaks..."
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
flatpak install flathub com.github.IsmaelMartinez.teams_for_linux -y
flatpak install flathub com.mattjakeman.ExtensionManager -y
flatpak install flathub com.raggesilver.BlackBox -y

# 9. Tema de Ícones Tela Circle
echo "--> Baixando e instalando o pacote de ícones Tela Circle (Dark)..."
rm -rf /tmp/tela-circle
git clone https://github.com/vinceliuice/Tela-circle-icon-theme.git /tmp/tela-circle
/tmp/tela-circle/install.sh -c dark
rm -rf /tmp/tela-circle

# 10. Miniconda
echo "--> Instalando e configurando o Miniconda (Conda)..."
mkdir -p ~/miniconda3
wget https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh -O ~/miniconda3/miniconda.sh
bash ~/miniconda3/miniconda.sh -b -u -p ~/miniconda3
rm -f ~/miniconda3/miniconda.sh
~/miniconda3/bin/conda init bash
~/miniconda3/bin/conda config --set auto_activate_base false

# 11. Configurações de Energia e Interface
echo "--> Ajustando energia e interface (Botões de minimizar)..."
powerprofilesctl set performance 2>/dev/null || echo "Aviso: Não foi possível definir o perfil de energia."

gsettings set org.gnome.desktop.wm.preferences button-layout ':minimize,maximize,close'
gsettings set org.gnome.shell.extensions.dash-to-dock click-action 'minimize' 2>/dev/null || echo "Aviso: Configure o clique para minimizar graficamente."

gsettings set org.gnome.desktop.interface icon-theme 'Tela-circle-dark'

echo "===================================================================="
echo "Instalação concluída! Reinicie o computador para aplicar os drivers."
echo "===================================================================="
