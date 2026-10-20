#!/bin/bash

echo "==> 1. Atualizando pacotes e instalando dependências (incluindo GNOME Tweaks)..."
sudo dnf install -y gnome-tweaks curl wget unzip git

echo "==> 2. Baixando a versão mais recente do tema Orchis..."
curl -s https://api.github.com/repos/vinceliuice/Orchis-theme/releases/latest | grep "zipball_url" | cut -d '"' -f 4 | xargs wget -O orchis.zip

echo "==> 3. Extraindo o arquivo baixado..."
unzip -q orchis.zip

echo "==> 4. Entrando na pasta extraída e executando o instalador..."
cd vinceliuice-Orchis-theme-*

# Executa o script de instalação oficial
./install.sh

echo "==> 5. Aplicando o tema Orchis-Dark automaticamente..."
gsettings set org.gnome.desktop.interface gtk-theme "Orchis-Dark"

echo "==> 6. Limpando arquivos temporários..."
cd ..
rm -rf orchis.zip vinceliuice-Orchis-theme-*

echo "=== INSTALAÇÃO E APLICAÇÃO CONCLUÍDAS COM SUCESSO! ==="
