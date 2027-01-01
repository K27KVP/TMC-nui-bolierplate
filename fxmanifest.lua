fx_version 'cerulean'
game 'gta5'

name 'tmc-nui-boilerplate'
ui_page 'html/index.html'

files {
    'html/index.html',
    'html/config.json',
    'html/main.js',
    'html/styles.css',
    'html/assets/*',
    'html/NOTICE.txt',
    'html/*.LEGAL.txt'
}

client_script 'client.lua'
client_script 'kuzzle/client.js'
server_script 'kuzzle/server.js'
