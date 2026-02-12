import { Link } from "react-router-dom";

export function Navegations() {
    return ( 
        <div>
            
        <Link to= "/register"> <button className="o">Registrate</button></Link>
        
        </div>
     );
}

export function Inicio() {
    return ( 
        <div>
            <Link to= "/login"><button className="o"> Iniciar sesion </button></Link>
        </div>
     );
}



export function Home(
){
    return(
        <div>
            <Link to= "/home"><h1>Home</h1></Link>
        </div>
    )
}

export function Create(){
    return(
        <div>
            <Link to="/postings/new"><button className="o">Crear Publicacion</button></Link>
            
            
        </div>
    )
}

export function Aplicat() {
    return ( 

        <div>
        <Link to="/postings/list/application"><button className="o">Ver Aplicaciones </button></Link>
        </div>
     );
}

export function Listpubli() {
    return ( 
        <div>
        <Link to="/postings/list"><button className="o">Mis publicaciones</button></Link>
        </div>
     );
}





export function Jobs(){
    return(
        <div>
            <Link to="/postings"><h1>Buscar Trabajo</h1></Link>
            
        </div>

    )

}
export function Aplicar(){
    return (
    <div>
    <Link to="/myapplications"><h1>Mis aplicaciones</h1></Link>
    </div>
    )
}

export function Perfill(){
    return(
        <div>
            <Link to="/profile/:id"><h1>ir a Perfil</h1></Link>
        </div>
    )

}



export function ApplyJob(){
    return(
        <div>
           <Link to="/applications"><h1>Aplicar a un trabajo</h1></Link> 
        </div>
    )

}

