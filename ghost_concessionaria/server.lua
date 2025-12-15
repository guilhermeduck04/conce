local Tunnel = module("vrp","lib/Tunnel")
local Proxy = module("vrp","lib/Proxy")
vRP = Proxy.getInterface("vRP")
vRPclient = Tunnel.getInterface("vRP")

-- Query SQL
-- Importante: Certifique-se que sua tabela se chama 'vrp_user_vehicles'
-- e as colunas são 'user_id' e 'vehicle'.
vRP.prepare("vRP/add_vehicle", "INSERT IGNORE INTO vrp_user_vehicles(user_id,vehicle) VALUES(@user_id,@vehicle)")
vRP.prepare("vRP/get_vehicle", "SELECT vehicle FROM vrp_user_vehicles WHERE user_id = @user_id AND vehicle = @vehicle")

RegisterServerEvent('vrp_concessionaria:requestData')
AddEventHandler('vrp_concessionaria:requestData', function()
    local source = source
    local user_id = vRP.getUserId(source)
    if user_id then
        local identity = vRP.getUserIdentity(user_id)
        local money = vRP.getBankMoney(user_id) or vRP.getMoney(user_id)
        
        local playerData = {
            id = user_id,
            name = identity.name .. " " .. identity.firstname,
            balance = money
        }
        
        TriggerClientEvent('vrp_concessionaria:receiveData', source, playerData, Config.Vehicles)
    end
end)

RegisterServerEvent('vrp_concessionaria:buy')
AddEventHandler('vrp_concessionaria:buy', function(vehicleModel, price, vehicleLabel)
    local source = source
    local user_id = vRP.getUserId(source)
    
    if user_id then
        -- Verifica se já tem o veículo (Opcional, mas recomendado para evitar gastar dinheiro à toa)
        local rows = vRP.query("vRP/get_vehicle", { user_id = user_id, vehicle = vehicleModel })
        if #rows > 0 then
            TriggerClientEvent("Notify", source, "negado", "Você já possui este veículo.")
            return
        end

        if vRP.tryFullPayment(user_id, parseInt(price)) then
            vRP.execute("vRP/add_vehicle", {
                user_id = user_id,
                vehicle = vehicleModel
            })
            
            TriggerClientEvent("Notify", source, "sucesso", "Você comprou um " .. vehicleLabel .. "!")
            
            -- Atualiza o saldo na UI
            local newBalance = vRP.getBankMoney(user_id) or vRP.getMoney(user_id)
            TriggerClientEvent('vrp_concessionaria:updateBalance', source, newBalance)
        else
            TriggerClientEvent("Notify", source, "negado", "Dinheiro insuficiente.")
        end
    end
end)