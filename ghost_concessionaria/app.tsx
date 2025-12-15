import React, { useState, useEffect, useCallback } from 'react';
import { 
  Car, 
  ShoppingCart, 
  Search, 
  Gauge, 
  Zap, 
  Shield, 
  Briefcase, 
  X, 
  CheckCircle,
  Menu,
  User,
  CreditCard,
  MapPin
} from 'lucide-react';

// --- Utilitários de NUI ---
// Função segura para pegar o nome do resource (evita erro fora do jogo)
const getResourceName = () => (window).GetParentResourceName ? (window).GetParentResourceName() : 'vrp_concessionaria';

// Função genérica para postar dados para o Client LUA
const fetchNui = async (eventName, data = {}) => {
  try {
    const resp = await fetch(`https://${getResourceName()}/${eventName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify(data),
    });
    return await resp.json();
  } catch (err) {
    // Retorna mock se estiver fora do jogo para testes
    console.log(`NUI Fetch Error or Browser Mode: ${eventName}`, data);
    return { status: 'ok' }; 
  }
};

// --- Dados Simulados para Teste no Navegador ---
const MOCK_VEHICLES = [
  { id: 1, name: "zentorno", label: "Pegassi Zentorno", price: 750000, category: "Esportivos", speed: 95, handling: 85, stock: 5, image: "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=1000", description: "O máximo em performance híbrida italiana." },
  { id: 2, name: "adder", label: "Truffade Adder", price: 1000000, category: "Luxo", speed: 98, handling: 70, stock: 2, image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=1000", description: "Símbolo de status e velocidade bruta." },
  { id: 3, name: "sanchez", label: "Maibatsu Sanchez", price: 15000, category: "Motos", speed: 60, handling: 90, stock: 20, image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&q=80&w=1000", description: "A rainha da terra e das trilhas." },
  { id: 4, name: "baller", label: "Gallivanter Baller", price: 85000, category: "SUVs", speed: 65, handling: 75, stock: 12, image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000", description: "Conforto para a família, potência para a fuga." },
  { id: 5, name: "kamacho", label: "Canis Kamacho", price: 120000, category: "Off-road", speed: 70, handling: 80, stock: 8, image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=1000", description: "Não precisa de estradas para onde vamos." },
];

const CATEGORIES = ["Todos", "Esportivos", "SUVs", "Motos", "Off-road", "Luxo"];

export default function ConcessionariaApp() {
  const [visible, setVisible] = useState(true); // Começa true para ver no Canvas, no jogo começa false
  const [activeTab, setActiveTab] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Estado que virá do Lua
  const [vehicles, setVehicles] = useState(MOCK_VEHICLES);
  const [playerData, setPlayerData] = useState({ name: "Cidadão", balance: 0, id: 0 });

  // Listener NUI (Mensagens do Lua -> JS)
  useEffect(() => {
    const handleNuiMessage = (event) => {
      const { action, data } = event.data;

      if (action === 'open') {
        setVisible(true);
        if (data.vehicles) setVehicles(data.vehicles);
        if (data.player) setPlayerData(data.player);
      } else if (action === 'close') {
        setVisible(false);
      } else if (action === 'updateBalance') {
        setPlayerData(prev => ({ ...prev, balance: data.balance }));
      } else if (action === 'notify') {
        showNotification(data.title, data.msg, data.type);
      }
    };

    window.addEventListener('message', handleNuiMessage);
    
    // Handler para fechar com ESC
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('message', handleNuiMessage);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleClose = useCallback(() => {
    setVisible(false);
    fetchNui('close');
  }, []);

  const handleBuy = async (vehicle) => {
    // Verificação frontend rápida (opcional, o server valida de novo)
    if (playerData.balance < vehicle.price) {
      showNotification("Erro", "Saldo insuficiente.", "error");
      return;
    }

    setLoading(true);
    
    // Envia para o Client Lua
    fetchNui('buyVehicle', { 
      vehicleModel: vehicle.name, 
      price: vehicle.price,
      vehicleLabel: vehicle.label
    });

    // O Lua deve responder com uma mensagem NUI de sucesso ou erro
    // Mas para UX, limpamos o loading após um tempo se não houver resposta imediata
    setTimeout(() => {
      setLoading(false);
      setSelectedVehicle(null);
    }, 1000);
  };

  const handleTestDrive = (vehicle) => {
    setLoading(true);
    fetchNui('testDrive', { vehicleModel: vehicle.name });
    setTimeout(() => {
      setLoading(false);
      showNotification("Test Drive", `Solicitação enviada. Aguarde...`, "info");
    }, 500);
  };

  const showNotification = (title, msg, type) => {
    setNotification({ title, msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Filtro de Veículos
  const filteredVehicles = vehicles.filter(v => {
    const matchesCategory = selectedCategory === "Todos" || v.category === selectedCategory;
    const matchesSearch = v.label.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (!visible) return null;

  return (
    <div className="flex items-center justify-center min-h-screen bg-transparent font-sans text-white p-4 overflow-hidden selection:bg-purple-500 selection:text-white">
      
      {/* Container Principal "Tablet" */}
      <div className="relative w-full max-w-6xl h-[85vh] bg-[#0f0f13] rounded-3xl shadow-2xl border border-gray-800 flex overflow-hidden backdrop-blur-xl animate-in zoom-in-95 duration-300">
        
        {/* Botão Fechar no Canto do Tablet */}
        <button onClick={handleClose} className="absolute top-4 right-4 z-50 p-2 bg-gray-800/50 hover:bg-red-500 rounded-full text-white transition-colors">
          <X size={20} />
        </button>

        {/* Sidebar de Navegação */}
        <aside className="w-24 bg-[#141418] border-r border-gray-800 flex flex-col items-center py-8 gap-8 z-20">
          <div className="p-3 bg-purple-600 rounded-xl shadow-lg shadow-purple-900/50 mb-4">
            <Car size={32} className="text-white" />
          </div>

          <nav className="flex flex-col gap-6 w-full items-center">
            <NavButton icon={<Briefcase />} active={activeTab === 'home'} onClick={() => setActiveTab('home')} label="Início" />
            <NavButton icon={<ShoppingCart />} active={activeTab === 'catalog'} onClick={() => setActiveTab('catalog')} label="Loja" />
            <NavButton icon={<User />} active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} label="Perfil" />
          </nav>

          <div className="mt-auto mb-4">
             <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-gray-700 to-gray-600 flex items-center justify-center text-xs font-bold border border-gray-500">
               ID:{playerData.id}
             </div>
          </div>
        </aside>

        {/* Conteúdo Principal */}
        <main className="flex-1 relative flex flex-col">
          
          {/* Header Superior */}
          <header className="h-20 px-8 flex items-center justify-between bg-[#141418]/50 backdrop-blur-sm border-b border-gray-800 z-10">
            <div>
              <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                Premium Motors
              </h1>
              <p className="text-xs text-gray-500">O melhor para você, {playerData.name}.</p>
            </div>
            
            <div className="flex items-center gap-6 mr-10">
              <div className="flex items-center gap-3 bg-gray-800/50 px-4 py-2 rounded-full border border-gray-700">
                <CreditCard size={18} className="text-green-400" />
                <span className="font-mono text-green-400 font-bold">$ {playerData.balance ? playerData.balance.toLocaleString('pt-BR') : '0'}</span>
              </div>
            </div>
          </header>

          {/* Área de Conteúdo Scrollável */}
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar relative">
            
            {activeTab === 'home' && (
              <DashboardView setActiveTab={setActiveTab} />
            )}

            {activeTab === 'catalog' && (
              <div className="space-y-6">
                {/* Barra de Filtros */}
                <div className="flex flex-wrap items-center gap-4 justify-between">
                  <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                          selectedCategory === cat 
                          ? 'bg-white text-black shadow-lg shadow-white/10' 
                          : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  
                  <div className="relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-purple-400 transition-colors" size={18} />
                    <input 
                      type="text" 
                      placeholder="Buscar veículo..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="bg-gray-800/50 border border-gray-700 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 w-64 transition-all"
                    />
                  </div>
                </div>

                {/* Grid de Veículos */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 pb-20">
                  {filteredVehicles.map(vehicle => (
                    <VehicleCard 
                      key={vehicle.id} 
                      vehicle={vehicle} 
                      onClick={() => setSelectedVehicle(vehicle)} 
                    />
                  ))}
                  {filteredVehicles.length === 0 && (
                    <div className="col-span-full py-20 text-center text-gray-500">
                      Nenhum veículo encontrado nesta categoria.
                    </div>
                  )}
                </div>
              </div>
            )}

             {activeTab === 'profile' && (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-4">
                <User size={64} />
                <h2 className="text-xl">Perfil do Cliente</h2>
                <div className="bg-gray-800 p-6 rounded-xl w-full max-w-md space-y-2">
                   <div className="flex justify-between border-b border-gray-700 pb-2">
                     <span>Nome:</span> <span className="text-white">{playerData.name}</span>
                   </div>
                   <div className="flex justify-between border-b border-gray-700 pb-2">
                     <span>Passaporte:</span> <span className="text-white">{playerData.id}</span>
                   </div>
                   <div className="flex justify-between">
                     <span>Saldo Bancário:</span> <span className="text-green-400">$ {playerData.balance ? playerData.balance.toLocaleString('pt-BR') : '0'}</span>
                   </div>
                </div>
              </div>
            )}
          </div>

          {/* Modal de Detalhes do Veículo */}
          {selectedVehicle && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
              <div className="bg-[#141418] w-full max-w-4xl h-[90%] rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-2xl border border-gray-700 relative">
                
                <button 
                  onClick={() => setSelectedVehicle(null)}
                  className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-red-500/80 rounded-full text-white transition-colors backdrop-blur-sm"
                >
                  <X size={24} />
                </button>

                {/* Coluna Imagem */}
                <div className="w-full md:w-2/3 h-1/2 md:h-full relative group">
                  <img 
                    src={selectedVehicle.image} 
                    alt={selectedVehicle.label} 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141418] via-transparent to-transparent opacity-90" />
                  <div className="absolute bottom-8 left-8">
                    <h2 className="text-4xl font-bold uppercase tracking-wider">{selectedVehicle.label}</h2>
                    <p className="text-purple-400 font-medium text-lg">{selectedVehicle.category}</p>
                  </div>
                </div>

                {/* Coluna Informações */}
                <div className="w-full md:w-1/3 p-8 flex flex-col justify-between bg-gradient-to-b from-[#1a1a20] to-[#141418]">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-gray-400 text-sm uppercase tracking-widest mb-1">Preço</h3>
                      <div className="text-3xl font-bold text-green-400">$ {selectedVehicle.price.toLocaleString('pt-BR')}</div>
                    </div>

                    <div>
                      <h3 className="text-gray-400 text-sm uppercase tracking-widest mb-3">Especificações</h3>
                      <div className="space-y-4">
                        <StatBar icon={<Gauge size={16} />} label="Velocidade" value={selectedVehicle.speed} />
                        <StatBar icon={<Zap size={16} />} label="Aceleração" value={selectedVehicle.handling} />
                        <StatBar icon={<Shield size={16} />} label="Resistência" value={80} />
                      </div>
                    </div>

                    <div className="bg-gray-800/30 p-4 rounded-xl border border-gray-700">
                       <p className="text-gray-300 text-sm italic">"{selectedVehicle.description}"</p>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-400">
                       <div className={`w-2 h-2 rounded-full ${selectedVehicle.stock > 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                       {selectedVehicle.stock > 0 ? `Em Estoque (${selectedVehicle.stock})` : 'Esgotado'}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 mt-4">
                    <button 
                      onClick={() => handleTestDrive(selectedVehicle)}
                      disabled={loading}
                      className="w-full py-3 rounded-xl border border-gray-600 text-gray-300 font-bold hover:bg-gray-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <MapPin size={18} /> Test Drive
                    </button>
                    <button 
                      onClick={() => handleBuy(selectedVehicle)}
                      disabled={loading || selectedVehicle.stock === 0}
                      className="w-full py-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold shadow-lg shadow-purple-900/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <CreditCard size={18} /> Comprar Agora
                        </>
                      )}
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

        </main>

        {/* Notificações (Toast) */}
        {notification && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[60] animate-in slide-in-from-top-4 fade-in duration-300">
            <div className={`px-6 py-3 rounded-lg shadow-2xl flex items-center gap-3 border ${
              notification.type === 'error' ? 'bg-red-500/90 border-red-400 text-white' : 
              notification.type === 'success' ? 'bg-green-500/90 border-green-400 text-white' :
              'bg-blue-500/90 border-blue-400 text-white'
            }`}>
              {notification.type === 'success' ? <CheckCircle size={20} /> : <Zap size={20} />}
              <div>
                <p className="font-bold text-sm">{notification.title}</p>
                <p className="text-xs opacity-90">{notification.msg}</p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// --- Sub-Componentes (Mantidos Iguais) ---

function NavButton({ icon, active, onClick, label }) {
  return (
    <button 
      onClick={onClick}
      className={`group relative p-4 rounded-xl transition-all duration-300 ${
        active 
          ? 'text-white bg-gray-800 shadow-inner' 
          : 'text-gray-500 hover:text-purple-400 hover:bg-gray-800/50'
      }`}
    >
      {icon}
      <span className="absolute left-14 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 border border-gray-700">
        {label}
      </span>
      {active && <div className="absolute left-0 top-2 bottom-2 w-1 bg-purple-500 rounded-r-full" />}
    </button>
  );
}

function DashboardView({ setActiveTab }) {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Banner Promocional */}
      <div className="w-full h-64 rounded-3xl overflow-hidden relative shadow-2xl group cursor-pointer" onClick={() => setActiveTab('catalog')}>
        <img src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80&w=1500" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Banner" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-transparent flex flex-col justify-center px-12">
          <span className="text-purple-400 font-bold tracking-widest text-sm mb-2">NOVA CHEGADA</span>
          <h2 className="text-5xl font-bold text-white mb-4 max-w-md leading-tight">Domine as ruas de Los Santos.</h2>
          <button className="bg-white text-black px-6 py-2 rounded-full font-bold w-fit hover:bg-purple-500 hover:text-white transition-colors">
            Ver Ofertas
          </button>
        </div>
      </div>

      <h3 className="text-xl font-bold text-white mb-4">Destaques da Semana</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <CategoryCard label="Esportivos" image="https://images.unsplash.com/photo-1614200179396-2bdb77ebf8b3?auto=format&fit=crop&q=80&w=400" />
        <CategoryCard label="Luxo" image="https://images.unsplash.com/photo-1566008885218-90abf9200ddb?auto=format&fit=crop&q=80&w=400" />
        <CategoryCard label="Motos" image="https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&q=80&w=400" />
        <CategoryCard label="Off-road" image="https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=400" />
      </div>
    </div>
  );
}

function CategoryCard({ label, image }) {
  return (
    <div className="h-32 rounded-2xl overflow-hidden relative cursor-pointer group border border-gray-800">
      <img src={image} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-300" alt={label} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent flex items-end p-4">
        <span className="font-bold text-lg">{label}</span>
      </div>
    </div>
  )
}

function VehicleCard({ vehicle, onClick }) {
  return (
    <div 
      onClick={onClick}
      className="bg-[#1a1a20] rounded-2xl p-4 cursor-pointer hover:-translate-y-2 transition-transform duration-300 border border-gray-800 hover:border-purple-500/50 group"
    >
      <div className="h-40 rounded-xl overflow-hidden mb-4 relative bg-gray-900">
        <img src={vehicle.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={vehicle.label} />
        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-md text-xs font-bold text-white border border-gray-700">
          {vehicle.category}
        </div>
      </div>
      <div className="flex justify-between items-start mb-2">
        <div>
           <h3 className="font-bold text-lg text-gray-100 group-hover:text-purple-400 transition-colors">{vehicle.label}</h3>
           <span className="text-xs text-gray-500">{vehicle.name}</span>
        </div>
      </div>
      <div className="flex justify-between items-end mt-4">
         <span className="text-green-400 font-mono font-bold text-lg">$ {vehicle.price.toLocaleString('pt-BR')}</span>
         <button className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 group-hover:bg-purple-600 group-hover:text-white transition-colors">
            <ShoppingCart size={14} />
         </button>
      </div>
    </div>
  );
}

function StatBar({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
      <div className="text-gray-500 w-6">{icon}</div>
      <div className="flex-1">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-400">{label}</span>
          <span className="text-gray-500">{value}%</span>
        </div>
        <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
          <div className="h-full bg-purple-500 rounded-full" style={{ width: `${value}%` }} />
        </div>
      </div>
    </div>
  );
}