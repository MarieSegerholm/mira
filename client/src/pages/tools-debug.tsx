// ENKEL DEBUG VERSION AV TOOLS PAGE
export default function ToolsDebugPage() {
  console.log('🚨 DEBUG TOOLS PAGE LOADING');
  
  return (
    <div className="min-h-screen bg-red-100">
      <div className="container mx-auto px-4 py-6">
        
        {/* TEST HEADER */}
        <div className="bg-yellow-300 p-8 rounded mb-6">
          <h1 className="text-4xl font-bold text-red-600 mb-4">
            🚨 TOOLS DEBUG SIDA
          </h1>
          <p className="text-xl">
            Om du ser denna text fungerar routing till tools-sidan!
          </p>
          <p className="text-lg mt-2">
            URL: {typeof window !== 'undefined' ? window.location.pathname : 'unknown'}
          </p>
        </div>

        {/* PLANERINGSMALLAR - SUPER SYNLIGA */}
        <div className="bg-green-200 border-8 border-green-600 p-8 rounded-xl mb-6">
          <h2 className="text-4xl font-bold text-green-800 mb-6 text-center">
            📋 PLANERINGSMALLAR FÖR ADHD
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <a 
              href="/verktyg/veckoschema.html" 
              download="veckoschema.html"
              className="block bg-white p-8 rounded-lg border-4 border-blue-500 hover:bg-blue-50 text-center"
            >
              <div className="text-6xl mb-4">📅</div>
              <h3 className="text-2xl font-bold mb-2">Veckoschema</h3>
              <div className="bg-blue-500 text-white p-3 rounded font-bold">
                ⬇ LADDA NER
              </div>
            </a>
            
            <a 
              href="/verktyg/dagplanner.html" 
              download="dagplanner.html"
              className="block bg-white p-8 rounded-lg border-4 border-green-500 hover:bg-green-50 text-center"
            >
              <div className="text-6xl mb-4">🗒️</div>
              <h3 className="text-2xl font-bold mb-2">Dagplanner</h3>
              <div className="bg-green-500 text-white p-3 rounded font-bold">
                ⬇ LADDA NER
              </div>
            </a>
            
            <a 
              href="/verktyg/budget.html" 
              download="budget.html"
              className="block bg-white p-8 rounded-lg border-4 border-orange-500 hover:bg-orange-50 text-center"
            >
              <div className="text-6xl mb-4">💰</div>
              <h3 className="text-2xl font-bold mb-2">Budget</h3>
              <div className="bg-orange-500 text-white p-3 rounded font-bold">
                ⬇ LADDA NER
              </div>
            </a>
          </div>
          
          <div className="mt-8 bg-green-100 p-4 rounded text-center">
            <h3 className="text-2xl font-bold text-green-800">
              ✅ PLANERINGSMALLAR SYNS HÄR!
            </h3>
          </div>
        </div>

      </div>
    </div>
  );
}