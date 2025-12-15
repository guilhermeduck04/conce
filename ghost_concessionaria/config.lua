Config = {}

-- Configurações Gerais
Config.InteractionType = "keyboard" -- "target" ou "keyboard" (tecla E)
Config.OpenKey = 38 -- Tecla E (se InteractionType for 'keyboard')
Config.DistanceToOpen = 2.0 -- Distância para aparecer o texto ou target

-- Configuração do Blip (Ícone no Mapa)
Config.Blip = {
    enabled = true,
    coords = vector3(-33.85, -1102.26, 26.42), -- Exemplo: PDM (Simeon)
    sprite = 225,
    color = 3,
    scale = 0.8,
    name = "Concessionária"
}

-- Locais de Acesso (Onde o menu abre)
Config.Locations = {
    vector3(-33.85, -1102.26, 26.42), -- Balcão da PDM
    -- Adicione mais coordenadas se quiser
}

-- Configuração do Target (Se InteractionType = "target")
Config.TargetSystem = "ox_target" -- "ox_target" ou "qb-target" (exemplo)

-- Veículos (Links de imagem limpos)
Config.Vehicles = {
    { 
        id = 1, 
        name = "zentorno", 
        label = "Pegassi Zentorno", 
        price = 750000, 
        category = "Esportivos", 
        speed = 95, 
        handling = 85, 
        stock = 5, 
        image = "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=1000", 
        description = "Performance híbrida." 
    },
    { 
        id = 2, 
        name = "adder", 
        label = "Truffade Adder", 
        price = 1000000, 
        category = "Luxo", 
        speed = 98, 
        handling = 70, 
        stock = 2, 
        image = "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=1000", 
        description = "Símbolo de status." 
    },
    { 
        id = 3, 
        name = "sanchez", 
        label = "Maibatsu Sanchez", 
        price = 15000, 
        category = "Motos", 
        speed = 60, 
        handling = 90, 
        stock = 20, 
        image = "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&q=80&w=1000", 
        description = "Rainha da terra." 
    },
    { 
        id = 4, 
        name = "baller", 
        label = "Gallivanter Baller", 
        price = 85000, 
        category = "SUVs", 
        speed = 65, 
        handling = 75, 
        stock = 12, 
        image = "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000", 
        description = "Conforto para a família." 
    },
}