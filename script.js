document.addEventListener("DOMContentLoaded", () => {
    // 1. ESTADO GLOBAL DEL CARRITO (Persistente en localStorage)
    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

    function guardarCarrito() {
        localStorage.setItem("carrito", JSON.stringify(carrito));
        actualizarContador();
    }

    function actualizarContador() {
        const contadorCarrito = document.getElementById("contador-carrito");
        if (contadorCarrito) {
            const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
            contadorCarrito.textContent = totalItems;
        }
    }

    function agregarAlCarrito(producto) {
        const existente = carrito.find(item => item.id === producto.id);
        if (existente) {
            existente.cantidad++;
        } else {
            carrito.push({ ...producto, cantidad: 1 });
        }
        guardarCarrito();
        mostrarNotificacion(`"${producto.titulo}" agregada al carrito 🛒`);
    }

    // Mensaje no intrusivo en el DOM
    function mostrarNotificacion(mensaje) {
        let aviso = document.getElementById("notificacion-dom");
        if (!aviso) {
            aviso = document.createElement("div");
            aviso.id = "notificacion-dom";
            aviso.style.cssText = "position:fixed; bottom:20px; right:20px; background:#222; color:#fff; padding:12px 20px; border-radius:8px; z-index:1000; box-shadow:0 4px 10px rgba(0,0,0,0.3); font-family:inherit;";
            document.body.appendChild(aviso);
        }
        aviso.textContent = mensaje;
        aviso.style.display = "block";
        setTimeout(() => {
            aviso.style.display = "none";
        }, 2500);
    }

    actualizarContador();

    // 2. FETCH API: CARGAR PRODUCTOS DESDE productos.json
    const contenedorProductos = document.getElementById("contenedor-productos");

    const productosRespaldo = [
        {
            id: 1,
            titulo: "Remeras blancas",
            descripcion: "Remera blanca estampada",
            precio: 8000,
            imagen: "img/remera.jpg.jpeg",
            alt: "imagen remera blanca"
        },
        {
            id: 2,
            titulo: "Remeras grises",
            descripcion: "Remera gris estampada",
            precio: 9500,
            imagen: "img/remeragris.jpg.jpeg",
            alt: "imagen remera gris"
        },
        {
            id: 3,
            titulo: "Remeras negras",
            descripcion: "Remera negra estampada",
            precio: 11000,
            imagen: "img/remeranegra.jpg.png",
            alt: "imagen remera negra"
        }
    ];

    function dibujarProductos(lista) {
        if (!contenedorProductos) return;
        contenedorProductos.innerHTML = "";
        lista.forEach(prod => {
            const article = document.createElement("article");
            article.className = "card text-dark";
            article.innerHTML = `
                <img src="${prod.imagen}" alt="${prod.alt || prod.titulo}" width="300" />
                <h3>${prod.titulo}</h3>
                <p>${prod.descripcion}</p>
                <p class="precio">$${prod.precio}</p>
                <button class="btn btn-carrito bg-secondary text-dark">Agregar al carrito</button>
            `;

            const btn = article.querySelector(".btn-carrito");
            btn.addEventListener("click", () => {
                agregarAlCarrito({
                    id: `base-${prod.id}`,
                    titulo: prod.titulo,
                    precio: prod.precio,
                    imagen: prod.imagen
                });
            });

            contenedorProductos.appendChild(article);
        });
    }

    if (contenedorProductos) {
        const rutaJson = window.location.pathname.includes("/pages/") ? "../productos.json" : "./productos.json";

        fetch(rutaJson)
            .then(response => {
                if (!response.ok) throw new Error("Error al leer productos.json");
                return response.json();
            })
            .then(productos => dibujarProductos(productos))
            .catch(() => dibujarProductos(productosRespaldo));
    }


    // 3. PERSONALIZADOR DE REMERAS
    const colorSelect = document.getElementById("color-select");
    const inputTexto = document.getElementById("texto-remera");
    const talleSelect = document.getElementById("talle-select");
    const remeraVirtual = document.getElementById("remera-virtual");
    const estampaTexto = document.getElementById("estampa-texto");
    const btnAgregarPersonalizada = document.getElementById("btn-agregar-personalizada");

    if (colorSelect && remeraVirtual) {
        colorSelect.addEventListener("change", (e) => {
            const colorElegido = e.target.value;
            remeraVirtual.classList.remove("remera-blanca", "remera-gris", "remera-negra");
            if (colorElegido === "blanca") remeraVirtual.classList.add("remera-blanca");
            if (colorElegido === "gris") remeraVirtual.classList.add("remera-gris");
            if (colorElegido === "negra") remeraVirtual.classList.add("remera-negra");
        });
    }

    if (inputTexto && estampaTexto) {
        inputTexto.addEventListener("input", (e) => {
            const textoUsuario = e.target.value;
            estampaTexto.textContent = textoUsuario.trim() === "" ? "Tu Frase Aquí" : textoUsuario;
        });
    }

    if (btnAgregarPersonalizada) {
        btnAgregarPersonalizada.addEventListener("click", () => {
            const color = colorSelect ? colorSelect.value : "blanca";
            const talle = talleSelect ? talleSelect.value : "M";
            const frase = inputTexto && inputTexto.value.trim() !== "" ? inputTexto.value.trim() : "Sin frase";

            const preciosPorColor = { blanca: 8000, gris: 9500, negra: 11000 };
            const imagenesPorColor = {
                blanca: "img/remera.jpg.jpeg",
                gris: "img/remeragris.jpg.jpeg",
                negra: "img/remeranegra.jpg.png"
            };

            agregarAlCarrito({
                id: `pers-${color}-${talle}-${frase.toLowerCase()}`,
                titulo: `Remera ${color} personalizada (Talle ${talle}) - "${frase}"`,
                precio: preciosPorColor[color] || 9000,
                imagen: imagenesPorColor[color] || "img/remera.jpg.jpeg"
            });

            if (inputTexto) inputTexto.value = "";
            if (estampaTexto) estampaTexto.textContent = "Tu Frase Aquí";
        });
    }

    // 4. RENDERIZADO Y EDICIÓN DEL CARRITO EN pages/carrito.html
    const listaCarrito = document.getElementById("lista-carrito");
    const totalCarritoEl = document.getElementById("total-carrito");
    const btnVaciarCarrito = document.getElementById("btn-vaciar-carrito");
    const btnFinalizarCompra = document.getElementById("btn-finalizar-compra");

    function renderizarCarrito() {
        if (!listaCarrito) return;

        listaCarrito.innerHTML = "";
        if (carrito.length === 0) {
            listaCarrito.innerHTML = "<p>Tu carrito está vacío. ¡Volvé al inicio para elegir o diseñar tu remera!</p>";
            if (totalCarritoEl) totalCarritoEl.textContent = "$0";
            return;
        }

        let totalGeneral = 0;

        carrito.forEach((item, index) => {
            const subtotal = item.precio * item.cantidad;
            totalGeneral += subtotal;

            const rutaImg = item.imagen.startsWith("http") || item.imagen.startsWith("../")
                ? item.imagen
                : `../${item.imagen}`;

            const fila = document.createElement("article");
            fila.className = "item-carrito";
            fila.innerHTML = `
                <img src="${rutaImg}" alt="${item.titulo}" width="80">
                <div class="item-info">
                    <h3>${item.titulo}</h3>
                    <p>Precio unitario: $${item.precio}</p>
                    <p>Subtotal: <strong>$${subtotal}</strong></p>
                </div>
                <div class="item-controles">
                    <button type="button" class="btn-restar" aria-label="Restar cantidad">-</button>
                    <span>${item.cantidad}</span>
                    <button type="button" class="btn-sumar" aria-label="Sumar cantidad">+</button>
                    <button type="button" class="btn-eliminar" aria-label="Eliminar producto">Eliminar</button>
                </div>
            `;

            fila.querySelector(".btn-restar").addEventListener("click", () => {
                if (item.cantidad > 1) {
                    item.cantidad--;
                } else {
                    carrito.splice(index, 1);
                }
                guardarCarrito();
                renderizarCarrito();
            });

            fila.querySelector(".btn-sumar").addEventListener("click", () => {
                item.cantidad++;
                guardarCarrito();
                renderizarCarrito();
            });

            fila.querySelector(".btn-eliminar").addEventListener("click", () => {
                carrito.splice(index, 1);
                guardarCarrito();
                renderizarCarrito();
            });

            listaCarrito.appendChild(fila);
        });

        if (totalCarritoEl) {
            totalCarritoEl.textContent = `$${totalGeneral}`;
        }
    }

    if (listaCarrito) {
        renderizarCarrito();
    }}

    if (btnVaciarCarrito) {
        btnVaciarCarrito.addEventListener("click", () => {
            carrito = [];
            guardarCarrito();
            renderizarCarrito();
            mostrarNotificacion("Carrito vaciado.");
        });
    }

    if (btnFinalizarCompra) {
        btnFinalizarCompra.addEventListener("click", () => {
            if (carrito.length === 0) {
                mostrarNotificacion("El carrito está vacío.");
                return;
            }
            carrito = [];
            guardarCarrito();
            renderizarCarrito();
            mostrarNotificacion("¡Gracias por tu compra! Tu pedido está en preparación. 🎉");
        });
    }

    // 5. VALIDACIÓN DE FORMULARIO DE CONTACTO EN pages/contacto.html
    const formContacto = document.getElementById("form-contacto");
    if (formContacto) {
        formContacto.addEventListener("submit", (e) => {
            const nombre = document.getElementById("nombre").value.trim();
            const email = document.getElementById("email").value.trim();
const mensaje = document.getElementById("mensaje").value.trim();
const feedback = document.getElementById("mensaje-formulario");
const emailValido = /^[^\s@]+@[^\s@]+.[^\s@]+$/.test(email);
if (!nombre || !email || !mensaje) {
e.preventDefault();
if (feedback) {
feedback.textContent = "Por favor, completá todos los campos obligatorios.";
feedback.style.color = "red";
}
return;
}
if (!emailValido) {
e.preventDefault();
if (feedback) {
feedback.textContent = "Ingresá un formato de correo electrónico válido.";
feedback.style.color = "red";
}
return;
}
if (feedback) {
feedback.textContent = "Enviando mensaje...";
feedback.style.color = "green";
}
});
}
});
