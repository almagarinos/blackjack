/* Variables globales */
let mazo, puntosCrupier, puntosJugador, manoCrupier, manoJugador;

// (ENG) Clubs, Diamonds, Hearts, Spades | (ESP) Tréboles, Diamantes, Corazones, Picas
const palos = ['C','D','H','S'];
// (ENG) Ace, Jack, Queen, King | (ESP) As, Jota, Reina, Rey
const asYfiguras = ['A','J','Q','K'];
// Número de barajas usadas en el mazo. Lo habitual son seis.
const numBarajas = 6;

// Contenido dinámico
const recuentoPuntos = document.querySelectorAll('span');
const divCartasCrupier = document.querySelector('#cartasCrupier');
const divCartasJugador = document.querySelector('#cartasJugador');
const dialogInfo = document.querySelector('#dialogoInfo');
const txtResumen = document.querySelector('#textoResumen');
const txtResultado = document.querySelector('#textoResultado');
const txtDetalles = document.querySelector('#textoDetalles');

// Botones de la aplicación
const btnResultado = document.querySelector('#botonResultado');
const btnReglas = document.querySelector('#botonReglas');
const btnTutorial = document.querySelector('#botonTutorial');
const btnNuevo = document.querySelector('#botonNuevo');
const btnPedir = document.querySelector('#botonPedir');
const btnParar = document.querySelector('#botonParar');
const btnContinuar = document.querySelector('#botonContinuar');


/* Se inicializa la aplicación permitiendo solamente pulsar el botón "Nuevo juego" */
btnPedir.disabled = true;
btnParar.disabled = true;


/* Funciones de la aplicación */
// Se crea el mazo con la nomenclatura que tienen las imágenes de las cartas
const crearMazo = () => {
    // Mazo de tantas barajas como se haya indicado
    for( let b = 1; b <= numBarajas; b++ ) {

        // Una baraja completa, con todos sus palos
        for( let palo of palos ) {

            // Cartas con índices del 2 al 10
            for( let i = 2; i <= 10; i++ ) {
                mazo.push( i + palo );
            }

            // Cartas con índices de ases y figuras
            for( let ayf of asYfiguras ) {
                mazo.push( ayf + palo );
            }
        }
    }

    // Se baraja el mazo con la función shuffle de underscore-min.js
    mazo = _.shuffle( mazo );
    return mazo;
}


const obtenerCarta = () => {
    if ( mazo.length === 0 ) {
        throw 'El mazo no tiene cartas.';
    }
    return mazo.pop();
}


// De momento supone que los ases sólo valen 11 puntos. Todas las figuras valen 10 puntos.
const puntuarCarta = ( carta ) => {
    const indiceCarta = carta.substring(0, carta.length - 1);
    return ( isNaN( indiceCarta ) ) ? 
            ( indiceCarta === 'A' ) ? 11 : 10 // Valor de todos los índices que no son números
            : indiceCarta * 1; // Todos los demás índices, del 2 al 10, tienen su mismo valor
}


const contarAses = ( manoCartas ) => {
    let numAses = 0;
    for( let posCarta = 0; posCarta < manoCartas.length; posCarta++ ) {
        if (manoCartas[posCarta].substring(0,1) === 'A') {
            numAses++;
        }
    }
    return numAses;
}


// Contempla que los ases pueden valer 1, es decir, 10 puntos menos que el valor inicial de 11.
const calcularRestaPorAses = ( manoCartas ) => {
    let numAses = contarAses(manoCartas);
    let duplaDeRestos;
    if ( numAses > 0) {
        // Dos opciones: todos los ases excepto uno pasan a valer 10 puntos menos, o bien todos ellos.
        duplaDeRestos = [(numAses - 1) * 10, numAses * 10];
    } else {
        // Si no hay ases, no hay nada que restar. Esto evita errores al superar 21 puntos sin ases.
        duplaDeRestos = [0,0];
    }
    return duplaDeRestos;
}


const calcularPuntosDeMano = ( manoCartas ) => {
    let puntosIniciales = 0;
    let puntosFinales;
    let duplaParaRestar = calcularRestaPorAses( manoCartas );

    for( let posCarta = 0; posCarta < manoCartas.length; posCarta++ ) {
        // Todavía se supone que los ases sólo valen 11 puntos
        puntosIniciales = puntosIniciales + puntuarCarta( manoCartas[posCarta] );
    }

    // Se decide cuándo los ases valen 11 o 1, y cuántos de ellos cambian de valor.
    if( puntosIniciales <= 21) { // Este caso solamente se da con un solo as, si lo hay.
        // Se mantiene el valor de 11 puntos del as, si lo hay.
        puntosFinales = puntosIniciales;
    } else if ( puntosIniciales - duplaParaRestar[0] <= 21) {
        // Todos los ases excepto uno pasan a valer 10 puntos menos, si los hay.
        puntosFinales = puntosIniciales - duplaParaRestar[0];
    } else {
        // Todos los ases sin excepción pasan a valer 10 puntos menos, si los hay.
        puntosFinales = puntosIniciales - duplaParaRestar[1];
    }

    return puntosFinales;
}


const mostrarCarta = ( deQuien ) => {
    const carta = obtenerCarta();
    const imgCarta = document.createElement('img');
    imgCarta.src = `assets/img/${ carta }.png`;
    imgCarta.classList.add('img-carta');

    if (deQuien == "del crupier") {
        divCartasCrupier.append( imgCarta );
        manoCrupier.push( carta );
        // Si se excede del ancho, se desplaza hasta la última carta
        divCartasCrupier.scrollTo({
            left: divCartasCrupier.scrollWidth,
            behavior: 'smooth'
        });
        puntosCrupier = calcularPuntosDeMano( manoCrupier );
        recuentoPuntos[0].innerText = puntosCrupier;

    } else if (deQuien == "del jugador") {
        divCartasJugador.append( imgCarta );
        manoJugador.push( carta );
        // Si se excede del ancho, se desplaza hasta la última carta
        divCartasJugador.scrollTo({
            left: divCartasJugador.scrollWidth,
            behavior: 'smooth'
        });
        puntosJugador = calcularPuntosDeMano( manoJugador );
        recuentoPuntos[1].innerText = puntosJugador;

    } else {
        throw 'Indique la persona a quien pertenece la carta que desea mostrar.';
    }
}


const convertirMano = ( manoCartas ) => {
    let manoConvertida;

    // Junta en un string el array de cartas
    manoConvertida = manoCartas.join(' · ').toString();

    // Se convierten los palos en sus símbolos y se ajustan sus tamaños
    manoConvertida = manoConvertida.replaceAll("C","<small>♣️</small>");
    manoConvertida = manoConvertida.replaceAll("D","<small>♦️</small>");
    manoConvertida = manoConvertida.replaceAll("H","<small>♥️</small>");
    manoConvertida = manoConvertida.replaceAll("S","<small>♠️</small>");

    return manoConvertida;
}


const traducirBooleano = ( booleano ) => {
    return booleano ? "Sí" : "No";
}


const evaluarMarcador = () => {
    let resultado,
        manoCrupierDetalle,
        manoJugadorDetalle,
        bjCrupierTraducido,
        bjJugadorTraducido;

    let bjJugador = false,
        bjCrupier = false,
        hayEmpate = false,
        jugadorGana = false;
        resumen = "usted pierde 👎";

    if (puntosJugador == 21 && manoJugador.length == 2) {
        bjJugador = true;
        console.info('El jugador tiene blackjack: 21 puntos con 2 cartas.');
    }

    if (puntosCrupier == 21 && manoCrupier.length == 2) {
        bjCrupier = true;
        console.info('El crupier tiene blackjack: 21 puntos con 2 cartas.');
    }

    if( puntosJugador === puntosCrupier ) {
        if (puntosJugador == 21) {
            if ( bjJugador && bjCrupier ) {
                resultado = 'Ambos jugadores tienen blackjack.';
                hayEmpate = true;
                resumen = "hay empate 🤝";
            } else if ( bjJugador && !bjCrupier ) {
                resultado = 'Usted tiene blackjack, no hay empate.';
                jugadorGana = true;
                resumen = "¡usted gana! 👍";
            } else if ( !bjJugador && bjCrupier ) {
                resultado = 'El crupier tiene blackjack, no hay empate.';
            } else {
                resultado = 'Ambos tienen 21 puntos, sin blackjack.';
                hayEmpate = true;
                resumen = "hay empate 🤝";
            }
        } else {
            resultado = `Ambos jugadores tienen ${ puntosJugador } puntos.`;
            hayEmpate = true;
            resumen = "hay empate 🤝";
        }
    } else if ( puntosJugador > 21 ) {
        resultado = 'Usted supera los 21 puntos en su mano.';
    } else if( puntosCrupier > 21 ) {
        resultado = 'La mano del crupier supera los 21 puntos.';
        jugadorGana = true;
        resumen = "¡usted gana! 👍";
    } else if( puntosJugador > puntosCrupier ) {
        resultado = '¡Usted tiene la mejor mano de cartas!';
        jugadorGana = true;
        resumen = "¡usted gana! 👍";
    } else {
        resultado = 'El crupier tiene la mejor mano de cartas.';
    }

    txtResumen.innerHTML = resumen;
    txtResultado.innerHTML = resultado;
    txtDetalles.innerHTML = "";
    
    manoCrupierDetalle = convertirMano(manoCrupier);
    manoJugadorDetalle = convertirMano(manoJugador);
    bjCrupierTraducido = traducirBooleano(bjCrupier);
    bjJugadorTraducido = traducirBooleano(bjJugador);

    txtDetalles.innerHTML += `<tr>
                                <td>Mano</td>
                                <td>${manoCrupierDetalle}</td>
                                <td>${manoJugadorDetalle}</td>
                            </tr>`;

    txtDetalles.innerHTML += `<tr>
                                <td>Puntos</td>
                                <td>${puntosCrupier}</td>
                                <td>${puntosJugador}</td>
                            </tr>`;

    txtDetalles.innerHTML += `<tr>
                                <td>Blackjack</td>
                                <td>${bjCrupierTraducido}</td>
                                <td>${bjJugadorTraducido}</td>
                            </tr>`;

    dialogInfo.showModal();

    // En una futura versión de la app, los siguientes datos se podrían almacenar en un historial
    console.table ({
                        "Mano del crupier"      :manoCrupier.join('-'),
                        "Mano del jugador"      :manoJugador.join('-'),
                        "Puntos del crupier"    :puntosCrupier,
                        "Puntos del jugador"    :puntosJugador,
                        "Blackjack del crupier" :bjCrupier,
                        "Blackjack del jugador" :bjJugador,
                        "¿Hubo un empate?"      :hayEmpate,
                        "¿Ganó el jugador?"     :jugadorGana
                    });

    console.info('RESULTADO:', resultado);

    btnNuevo.disabled = false;
}


const turnoCrupier = () => {
    // Subimos hasta arriba para ver bien las cartas del crupier, útil para mobile
    setTimeout(() => {
        window.scrollTo({top: 0, behavior: 'smooth'});
    }, 10); // Tiempo a iPhone para procesar el clic del botón antes de hacer scroll, es un bug de iOS

    btnPedir.disabled = true;
    btnParar.disabled = true;

    do {
        mostrarCarta( "del crupier" );
    } while ( puntosJugador <= 21 && puntosCrupier < 17);

    setTimeout(() => {
        evaluarMarcador();
    }, 1000 );
}


/* Gestión de eventos de botones */
btnResultado.addEventListener('click', () => {
    dialogInfo.showModal();
});


btnContinuar.addEventListener('click', () => {
    dialogInfo.close();
});


btnParar.addEventListener('click', () => {
    turnoCrupier();
});


btnPedir.addEventListener('click', () => {
    mostrarCarta( "del jugador" );
    if ( puntosJugador >= 21 ) {
        turnoCrupier();
    }
});


btnNuevo.addEventListener('click', () => {
    console.clear();

    btnNuevo.disabled = true;
    btnPedir.disabled = true;
    btnParar.disabled = true;

    // Se inicializa el mazo vacío
    mazo = [];

    // Se completa el mazo ya barajado
    mazo = crearMazo();

    // Descomentando las dos siguientes líneas se pueden hacer pruebas forzando casuísticas
    // mazo = ['8C','7H','6C','AD','5H','QS'];
    // console.table( mazo );

    // Se vacían las manos de cartas
    manoCrupier = [];
    manoJugador = [];

    // Se ponen a ceros los puntos
    puntosCrupier = 0;
    puntosJugador = 0;
    
    // Se ponen a cero los marcadores
    recuentoPuntos[0].innerText = 0;
    recuentoPuntos[1].innerText = 0;

    // Se inicializan vacías las manos de cartas mostradas en el tapete
    divCartasCrupier.innerHTML = '';
    divCartasJugador.innerHTML = '';

    setTimeout(() => {
        // Primero se le da una carta al jugador
        mostrarCarta( "del jugador" );
    }, 500 );

    setTimeout(() => {
        // A continuación se le da otra al crupier
        mostrarCarta( "del crupier" );
    }, 1000 );

    setTimeout(() => {
        // Por último, se le da una segunda carta al jugador y ya es su turno, según el estilo europeo
        mostrarCarta( "del jugador" );

        // Si el jugador obtiene un blackjack, ya no habla y se le pasa el turno al crupier
        if ( puntosJugador === 21 ) {
            turnoCrupier();
        // Si no lo obtiene, entonces el jugador elige si pedir carta o plantarse
        } else {
            btnPedir.disabled = false;
            btnParar.disabled = false;
        }
    }, 1500 );
});


/* Gestión de teclas asignadas a botones como accesos directos, con atención al estado del dialog */
window.addEventListener('keyup', (event) => {
    if ( !dialogInfo.open ) {
        if (event.key === 'e' || event.key === 'E') {
            btnResultado.click();
        }
        if (event.key === 'r' || event.key === 'R') {
            btnReglas.click();
        }
        if (event.key === 't' || event.key === 'T') {
            btnTutorial.click();
        }
        if (event.key === 'n' || event.key === 'N' || event.key === '1' || event.key === 'ArrowLeft') {
            btnNuevo.click();
        }
        if (event.key === 'c' || event.key === 'C' || event.key === '2' || event.key === 'ArrowDown') {
            btnPedir.click();
        }
        if (event.key === 'p' || event.key === 'P' || event.key === '3' || event.key === 'ArrowRight') {
            btnParar.click();
        }
    } else {
        if (event.key === 'o' || event.key === 'O' || event.key === '5' || event.key === 'ArrowUp') {
            btnContinuar.click();
        }
    }
});