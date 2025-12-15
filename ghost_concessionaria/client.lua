local Tunnel = module("vrp","lib/Tunnel")
local Proxy = module("vrp","lib/Proxy")
vRP = Proxy.getInterface("vRP")

local menuOpen = false

-- Evento para abrir o tablet (pode ser bindado ou marcador)
RegisterNetEvent('vrp_concessionaria:open')
AddEventHandler('vrp_concessionaria:open', function()
    SetNuiFocus(true, true)
    menuOpen = true
    
    -- Pede dados do jogador e veículos para o servidor antes de abrir
    TriggerServerEvent('vrp_concessionaria:requestData')
end)

-- Recebe dados do servidor e abre a UI
RegisterNetEvent('vrp_concessionaria:receiveData')
AddEventHandler('vrp_concessionaria:receiveData', function(playerData, vehicleList)
    SendNUIMessage({
        action = 'open',
        data = {
            player = playerData,
            vehicles = vehicleList
        }
    })
end)

-- Callback: Fechar
RegisterNUICallback('close', function(data, cb)
    SetNuiFocus(false, false)
    menuOpen = false
    cb('ok')
end)

-- Callback: Comprar Veículo
RegisterNUICallback('buyVehicle', function(data, cb)
    TriggerServerEvent('vrp_concessionaria:buy', data.vehicleModel, data.price, data.vehicleLabel)
    cb('ok')
end)

-- Callback: Test Drive (Opcional)
RegisterNUICallback('testDrive', function(data, cb)
    TriggerServerEvent('vrp_concessionaria:testDrive', data.vehicleModel)
    cb('ok')
end)

-- Comando de teste (delete em produção ou use apenas para admins)
RegisterCommand('conce', function()
    TriggerEvent('vrp_concessionaria:open')
end)