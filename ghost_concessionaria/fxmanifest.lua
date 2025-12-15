fx_version 'cerulean'
game 'gta5'

description 'Concessionária Moderna NUI'
version '1.0.0'

ui_page 'web/build/index.html' -- Caminho para o build do React

files {
    'web/build/index.html',
    'web/build/assets/**' -- Ou onde o Vite/React gera os assets
}

client_scripts {
    'config.lua',
    'client.lua'
}

server_scripts {
    '@vrp/lib/utils.lua',
    'config.lua',
    'server.lua'
}

-- Dependência opcional se usar target
dependencies {
	'vrp',
    -- 'ox_target' -- Descomente se for usar ox_target
}