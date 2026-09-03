#!/bin/bash

echo "Iniciando o script de pós-instalação do Fedora (GNOME)..."

# 1. Atualização do Sistema
echo "--> Atualizando o sistema base..."
sudo dnf upgrade --refresh -y

# 2. RPM Fusion e Drivers NVIDIA
echo "--> Configurando RPM Fusion e instalando drivers NVIDIA..."
sudo dnf install -y https://mirrors.rpmfusion.org/free/fedora/rpmfusion-free-release-$(rpm -E %fedora).noarch.rpm https://mirrors.rpmfusion.org/nonfree/fedora/rpmfusion-nonfree-release-$(rpm -E %fedora).noarch.rpm
sudo dnf install -y akmod-nvidia xorg-x11-drv-nvidia-cuda

# 3. Codecs de Mídia
echo "--> Instalando codecs de mídia..."
sudo dnf group install multimedia --setopt=install_weak_deps=False --exclude=PackageKit-gstreamer-plugin -y
sudo dnf group install sound-and-video -y

# 4. VS Code e Git (Git adicionado para baixar temas depois)
echo "--> Instalando ferramentas de desenvolvimento (VS Code e Git)..."
sudo dnf install -y git
sudo rpm --import https://packages.microsoft.com/keys/microsoft.asc
sudo sh -c 'echo -e "[code]\nname=Visual Studio Code\nbaseurl=https://packages.microsoft.com/yumrepos/vscode\nenabled=1\ngpgcheck=1\ngpgkey=https://packages.microsoft.com/keys/microsoft.asc" > /etc/yum.repos.d/vscode.repo'
sudo dnf install -y code

# 5. Steam, Discord e Ajustes GNOME
echo "--> Instalando Steam, Discord e GNOME Tweaks..."
sudo dnf install -y steam discord gnome-tweaks

# 6. Removendo Pré-instalados (Debloat)
echo "--> Removendo aplicativos nativos sem uso..."
sudo dnf remove -y gnome-tour gnome-maps gnome-weather gnome-contacts gnome-clocks yelp

# 7. Flatpaks (Teams, Extension Manager e Blackbox Terminal)
echo "--> Configurando Flathub e instalando Flatpaks..."
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
flatpak install flathub com.github.IsmaelMartinez.teams_for_linux -y
flatpak install flathub com.mattjakeman.ExtensionManager -y
flatpak install flathub com.raggesilver.BlackBox -y

# 8. Tema de Ícones Tela Circle
echo "--> Baixando e instalando o pacote de ícones Tela Circle (Dark)..."
# Clona o repositório em uma pasta temporária, instala e depois apaga o instalador
git clone https://github.com/vinceliuice/Tela-circle-icon-theme.git /tmp/tela-circle
/tmp/tela-circle/install.sh -c dark
rm -rf /tmp/tela-circle

# 9. Miniconda
echo "--> Instalando e configurando o Miniconda (Conda)..."
mkdir -p ~/miniconda3
wget https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh -O ~/miniconda3/miniconda.sh
bash ~/miniconda3/miniconda.sh -b -u -p ~/miniconda3
rm ~/miniconda3/miniconda.sh
~/miniconda3/bin/conda init bash
~/miniconda3/bin/conda config --set auto_activate_base false

# 10. Configurações de Energia e Interface
echo "--> Ajustando energia e interface (Botões de minimizar)..."
powerprofilesctl set performance

gsettings set org.gnome.desktop.wm.preferences button-layout ':minimize,maximize,close'
gsettings set org.gnome.shell.extensions.dash-to-dock click-action 'minimize' 2>/dev/null || echo "Aviso: Configure o clique para minimizar graficamente."

# Aplica o tema de ícones automaticamente via terminal
gsettings set org.gnome.desktop.interface icon-theme 'Tela-circle-dark'

echo "===================================================================="
echo "Instalação concluída! Reinicie o computador para aplicar os drivers."
echo "===================================================================="
