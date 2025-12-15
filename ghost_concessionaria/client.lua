local Tunnel = module("vrp","lib/Tunnel")
local Proxy = module("vrp","lib/Proxy")
vRP = Proxy.getInterface("vRP")

local menuOpen = false

--------------------------------------------------------------------------------
-- SISTEMA DE INTERAÇÃO
--------------------------------------------------------------------------------

-- Função para abrir o menu
function OpenConceMenu()
    if menuOpen then return end
    SetNuiFocus(true, true)
    menuOpen = true
    TriggerServerEvent('vrp_concessionaria:requestData')
end

-- Thread Principal (Monitora Tecla E e Markers)
Citizen.CreateThread(function()
    if Config.InteractionType == "target" then return end -- Se for target, essa thread não precisa rodar loop visual

    while true do
        local idle = 1000
        local ped = PlayerPedId()
        local pCoords = GetEntityCoords(ped)

        for _, coords in pairs(Config.Locations) do
            local dist = #(pCoords - coords)
            if dist < 5.0 then
                idle = 0
                DrawMarker(21, coords.x, coords.y, coords.z - 0.6, 0, 0, 0, 0, 180.0, 0, 0.6, 0.6, 0.6, 255, 255, 255, 200, true, true, 2, false, false, false, false)
                
                if dist < Config.DistanceToOpen then
                    -- Texto flutuante simples ou NotifyPush
                    BeginTextCommandDisplayHelp("STRING")
                    AddTextComponentSubstringPlayerName("Pressione ~INPUT_PICKUP~ para acessar a ~p~Concessionária")
                    EndTextCommandDisplayHelp(0, false, true, -1)

                    if IsControlJustPressed(0, Config.OpenKey) then
                        OpenConceMenu()
                    end
                end
            end
        end
        Citizen.Wait(idle)
    end
end)

-- Configuração do Target (ox_target exemplo)
Citizen.CreateThread(function()
    if Config.InteractionType ~= "target" then return end

    -- Aguarda o recurso de target iniciar se necessário
    Citizen.Wait(1000)

    for i, coords in ipairs(Config.Locations) do
        -- Exemplo para ox_target
        if GetResourceState('ox_target') == 'started' then
            exports.ox_target:addSphereZone({
                coords = coords,
                radius = 1.5,
                debug = false,
                options = {
                    {
                        name = 'open_conce',
                        icon = 'fa-solid fa-car',
                        label = 'Acessar Concessionária',
                        onSelect = function()
                            OpenConceMenu()
                        end
                    }
                }
            })
        end
        -- Se usar outro target (qb-target, etc), adicione aqui a lógica
    end
end)

-- Criar Blips no Mapa
Citizen.CreateThread(function()
    if Config.Blip.enabled then
        local blip = AddBlipForCoord(Config.Blip.coords)
        SetBlipSprite(blip, Config.Blip.sprite)
        SetBlipDisplay(blip, 4)
        SetBlipScale(blip, Config.Blip.scale)
        SetBlipColour(blip, Config.Blip.color)
        SetBlipAsShortRange(blip, true)
        BeginTextCommandSetBlipName("STRING")
        AddTextComponentString(Config.Blip.name)
        EndTextCommandSetBlipName(blip)
    end
end)

--------------------------------------------------------------------------------
-- EVENTOS E CALLBACKS NUI
--------------------------------------------------------------------------------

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

-- Evento de Atualização de Saldo
RegisterNetEvent('vrp_concessionaria:updateBalance')
AddEventHandler('vrp_concessionaria:updateBalance', function(newBalance)
    SendNUIMessage({
        action = 'updateBalance',
        data = { balance = newBalance }
    })
end)

-- Evento de Notificação (Repassa Notify do Lua pro JS)
RegisterNetEvent('Notify') -- Padrão vRP às vezes é triggerClientEvent("Notify")
AddEventHandler('Notify', function(type, msg)
    -- Traduz tipos do vRP para tipos do React se necessário
    local nuiType = "info"
    if type == "sucesso" then nuiType = "success" end
    if type == "negado" or type == "erro" then nuiType = "error" end
    
    SendNUIMessage({
        action = 'notify',
        data = {
            title = (type == "sucesso" and "Sucesso" or "Aviso"),
            msg = msg,
            type = nuiType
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

-- Callback: Test Drive
RegisterNUICallback('testDrive', function(data, cb)
    -- Aqui você pode implementar a lógica de spawnar carro temporário
    TriggerEvent("Notify", "aviso", "Test drive em breve.") 
    cb('ok')
end)