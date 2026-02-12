import { Navegations, Inicio } from "../components/Navegations";

export function HomePage() {
    return ( 
        <div>
            <header>
                <h1 className="titu">Bienvenidos a Officium</h1>
            </header>
            <h1 className="sub"></h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <p className="text">
                    Es una plataforma de búsqueda de empleo en línea, principalmente enfocada en el mercado laboral venezolano.</p>
                    <p className="text">Ofrece miles de ofertas laborales en diversos sectores como tecnología, finanzas, salud y más. Los usuarios pueden filtrar 
                    por descripción, cargo e incluso por empresa.
                </p>
                <img src="/src/imagen/base.jpeg" alt="gi" style={{ width: '300px', height: 'auto' }} />
            </div>
            <p className="q" style={{display: 'flex'}}>
                <img src="/src/imagen/b.png" style={{ width: '300px', height: 'auto' }}/>
                Gratuito para usuarios, interfaz intuitiva y util para tu dia a dia usando programas como "React y Vite"
                <img  src="/src/imagen/github.png"  style={{ width: '300px', height: 'auto' }}/>
                <p className="q" style={{display: 'flex'}}>
                Django Rest-Framework, TailwindCSS y librerias como Chart.js 
            </p>
            <img src="/src/imagen/a.jpeg" style={{ width: '300px', height: 'auto' }} />
            </p>
            
            {/* Contenedor para botones lado a lado */}
            <div style={{ display: 'flex', gap: '10px', alignSelf:'center' }}>
                <Navegations />
                <Inicio />
            </div>
        </div>
     );
}