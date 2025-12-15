local Tunnel = module("vrp","lib/Tunnel")
local Proxy = module("vrp","lib/Proxy")
vRP = Proxy.getInterface("vRP")
vRPclient = Tunnel.getInterface("vRP")

-- Prepara a query para adicionar veículo (vRPex padrão)
-- Verifique se sua base usa 'vrp_user_vehicles' ou similar
vRP.prepare("vRP/add_vehicle", "INSERT IGNORE INTO vrp_user_vehicles(user_id,vehicle) VALUES(@user_id,@vehicle)")

-- Envia dados iniciais para o Client
RegisterServerEvent('vrp_concessionaria:requestData')
AddEventHandler('vrp_concessionaria:requestData', function()
    local source = source
    local user_id = vRP.getUserId(source)
    if user_id then
        local identity = vRP.getUserIdentity(user_id)
        local money = vRP.getBankMoney(user_id) -- ou getMoney
        
        local playerData = {
            id = user_id,
            name = identity.name .. " " .. identity.firstname,
            balance = money
        }
        
        -- Envia a config de veículos definida no config.lua
        TriggerClientEvent('vrp_concessionaria:receiveData', source, playerData, Config.Vehicles)
    end
end)

-- Processa a Compra
RegisterServerEvent('vrp_concessionaria:buy')
AddEventHandler('vrp_concessionaria:buy', function(vehicleModel, price, vehicleLabel)
    local source = source
    local user_id = vRP.getUserId(source)
    
    if user_id then
        -- Tenta pagamento
        if vRP.tryFullPayment(user_id, parseInt(price)) then
            
            -- Adiciona veículo na garagem
            vRP.execute("vRP/add_vehicle", {
                user_id = user_id,
                vehicle = vehicleModel
            })
            
            -- Notifica Sucesso na UI
            TriggerClientEvent("Notify", source, "sucesso", "Você comprou um " .. vehicleLabel .. "!")
            
            -- Atualiza o saldo na UI
            local newBalance = vRP.getBankMoney(user_id)
            TriggerClientEvent('vrp_concessionaria:updateBalance', source, newBalance)
            
        else
            -- Notifica Erro
            TriggerClientEvent("Notify", source, "negado", "Dinheiro insuficiente.")
        end
    end
end)
