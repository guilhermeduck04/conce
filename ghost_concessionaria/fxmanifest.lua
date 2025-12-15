fx_version 'cerulean'
game 'gta5'

description 'Concessionária Moderna NUI'
version '1.0.0'

ui_page 'web/index.html'

files {
    'web/index.html',
    'web/assets/**'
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